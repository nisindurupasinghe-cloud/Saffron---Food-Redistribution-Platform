// Saffron Phase 5: Optional Vision AI Photo Pre-Fill Edge Function (Supabase / Deno)
// IMPORTANT: AI only suggests editable listing chips; food safety times and blocking rules
// remain strictly deterministic inside `create_safe_listing` (0003_atomic_rpcs.sql).
//
// Deploy with:
//   supabase secrets set GEMINI_API_KEY=your_key_here
//   supabase functions deploy analyze-food-photo

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface AiPhotoSuggestion {
  title: string;
  category: 'cooked' | 'sealed' | 'produce' | 'high_risk';
  portions: number;
  dietary: ('Veg' | 'Halal' | 'Soft food' | 'Dairy-free')[];
  confidenceNote: string;
}

const FALLBACK: AiPhotoSuggestion = {
  title: 'Rice & curry (cooked)',
  category: 'cooked',
  portions: 10,
  dietary: ['Veg'],
  confidenceNote: 'Fallback suggestion — please review and edit chips.',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS });
  }

  try {
    const apiKey = Deno.env.get('GEMINI_API_KEY');
    if (!apiKey) {
      return new Response(JSON.stringify({ ...FALLBACK, mode: 'fallback_no_key' }), {
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
      });
    }

    const { imageBase64, mimeType = 'image/jpeg' } = await req.json();
    if (!imageBase64 || typeof imageBase64 !== 'string') {
      return new Response(JSON.stringify({ error: 'imageBase64 is required' }), {
        status: 400,
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
      });
    }

    const prompt =
      'Identify this food surplus photo for a Sri Lankan food redistribution app. ' +
      'Respond strictly as JSON with keys: title (short string), ' +
      'category ("cooked" | "sealed" | "produce" | "high_risk" - use high_risk for raw meat, raw fish, or opened dairy), ' +
      'portions (integer 2..60), dietary (array subset of ["Veg","Halal","Soft food","Dairy-free"]), ' +
      'confidenceNote (short 1-line string).';

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                { inline_data: { mime_type: mimeType, data: imageBase64 } },
              ],
            },
          ],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      }
    );

    if (!response.ok) {
      return new Response(JSON.stringify({ ...FALLBACK, mode: 'fallback_upstream' }), {
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
      });
    }

    const data = await response.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? '{}';
    const parsed = JSON.parse(rawText);

    const validCategories = ['cooked', 'sealed', 'produce', 'high_risk'];
    const validDietary = ['Veg', 'Halal', 'Soft food', 'Dairy-free'];

    const suggestion: AiPhotoSuggestion = {
      title: typeof parsed.title === 'string' && parsed.title.trim() ? parsed.title.trim() : FALLBACK.title,
      category: validCategories.includes(parsed.category) ? parsed.category : 'cooked',
      portions: Math.min(60, Math.max(2, Number(parsed.portions) || 10)),
      dietary: Array.isArray(parsed.dietary)
        ? parsed.dietary.filter((t: string) => validDietary.includes(t))
        : ['Veg'],
      confidenceNote:
        typeof parsed.confidenceNote === 'string'
          ? parsed.confidenceNote
          : 'AI suggestion — edit any chip if needed.',
    };

    return new Response(JSON.stringify({ ...suggestion, mode: 'ai' }), {
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
    });
  } catch {
    return new Response(JSON.stringify({ ...FALLBACK, mode: 'fallback_error' }), {
      headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
    });
  }
});
