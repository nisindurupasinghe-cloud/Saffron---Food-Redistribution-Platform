// Saffron Phase 6: Inbound SMS Webhook Edge Function (Supabase / Deno)
// Handles feature-phone replies (e.g. "1" to reserve) for Sri Lankan SMS gateways
// such as Notify.lk, Text.lk, Dialog eSMS, or Twilio.
//
// Deploy with:
//   supabase secrets set SMS_WEBHOOK_SECRET=your_random_secret
//   supabase functions deploy sms-webhook --no-verify-jwt
//
// Expected JSON or form body: { from: "+94771234567", text: "1", lang?: "si" | "ta" | "en" }

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-webhook-secret',
};

async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const hashBuffer = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function formatReply(lang: string, pin: string, hubName: string): string {
  if (lang === 'si') {
    return `වෙන් කළා. ඔබේ කේතය: ${pin}. ${hubName} හිදී මෙය පෙන්වන්න.`;
  }
  if (lang === 'ta') {
    return `பதிவு செய்யப்பட்டது. உங்கள் குறியீடு: ${pin}. ${hubName} இல் காட்டவும்.`;
  }
  return `Reserved! Your pickup PIN is ${pin}. Show it at ${hubName}.`;
}

function formatNoMeals(lang: string): string {
  if (lang === 'si') return 'දැනට වෙන් කළ හැකි ආහාර නොමැත. පසුව නැවත උත්සාහ කරන්න.';
  if (lang === 'ta') return 'தற்போது உணவு கிடைக்கவில்லை. பின்னர் முயற்சிக்கவும்.';
  return 'No surplus meals are open right now. Please check back later.';
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS });
  }

  try {
    // Optional shared-secret validation for gateway requests
    const expectedSecret = Deno.env.get('SMS_WEBHOOK_SECRET');
    if (expectedSecret) {
      const provided = req.headers.get('x-webhook-secret');
      if (provided !== expectedSecret) {
        return new Response(JSON.stringify({ error: 'Unauthorized webhook' }), {
          status: 401,
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
        });
      }
    }

    const contentType = req.headers.get('content-type') ?? '';
    let from = '';
    let text = '';
    let lang = 'si';

    if (contentType.includes('application/x-www-form-urlencoded')) {
      const form = await req.formData();
      from = String(form.get('from') ?? form.get('From') ?? '');
      text = String(form.get('text') ?? form.get('Body') ?? '');
      lang = String(form.get('lang') ?? 'si');
    } else {
      const body = await req.json();
      from = String(body.from ?? body.sender ?? '');
      text = String(body.text ?? body.message ?? '');
      lang = String(body.lang ?? 'si');
    }

    const normalizedText = text.trim().toUpperCase();
    if (!from || !['1', 'YES', 'RESERVE'].includes(normalizedText)) {
      const helpMsg =
        lang === 'ta'
          ? 'உணவை முன்பதிவு செய்ய 1 என அனுப்பவும். (Saffron)'
          : lang === 'en'
          ? 'Reply 1 to reserve tonight’s Community Table meal. (Saffron)'
          : 'අද රෑ ආහාර වේලක් වෙන් කරගැනීමට 1 යවන්න. (Saffron)';
      return new Response(JSON.stringify({ reply: helpMsg, reserved: false }), {
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!supabaseUrl || !serviceRoleKey) {
      throw new Error('Supabase environment secrets are not configured.');
    }

    const admin = createClient(supabaseUrl, serviceRoleKey);

    // Find earliest expiring open listing with remaining portions
    const { data: openListing, error: listErr } = await admin
      .from('public_listings_view')
      .select('id, hub_name, portions_remaining')
      .in('stage', ['posted', 'matched', 'picked_up', 'at_hub'])
      .gt('portions_remaining', 0)
      .order('handover_deadline', { ascending: true })
      .limit(1)
      .maybeSingle();

    if (listErr) throw listErr;
    if (!openListing) {
      return new Response(JSON.stringify({ reply: formatNoMeals(lang), reserved: false }), {
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
      });
    }

    // Store only a SHA-256 hash of the phone number (privacy-first)
    const contactHash = await sha256Hex(from.replace(/\D/g, ''));
    const { data: res, error: rpcErr } = await admin.rpc('reserve_community_meal', {
      p_listing_id: openListing.id,
      p_portions: 1,
      p_contact_hash: contactHash,
    });

    if (rpcErr) throw rpcErr;

    const reply = formatReply(lang, String(res.claim_pin), String(openListing.hub_name));
    return new Response(
      JSON.stringify({
        reserved: true,
        reservation_id: res.reservation_id,
        reply,
      }),
      { headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'SMS webhook error';
    return new Response(JSON.stringify({ error: message, reserved: false }), {
      status: 500,
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
    });
  }
});
