import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ShieldAlert,
  Building2,
  Activity,
  CheckCircle2,
  Trash2,
  ShieldCheck,
} from 'lucide-react';
import { SaffronBrand } from '../components/SaffronBrand';
import { RescueStage } from '../types';
import { formatSupabaseError, getSupabaseClient } from '../lib/supabaseClient';
import { APP_ENV } from '../config/env';

interface AdminPageProps {
  stage: RescueStage;
  flaggedReason?: string;
  onBack: () => void;
}

interface ReportItem {
  id: string;
  listing_id: string;
  reason: string;
  status: string;
  created_at: string;
}

interface HubItem {
  id: string;
  name: string;
  area: string;
  address: string;
  verified: boolean;
}

export const AdminPage: React.FC<AdminPageProps> = ({ stage, flaggedReason, onBack }) => {
  const isLive = Boolean(APP_ENV.hasSupabaseConfig && getSupabaseClient());
  const [tab, setTab] = useState<'reports' | 'hubs' | 'privacy'>('reports');
  const [reports, setReports] = useState<ReportItem[]>(() =>
    stage === 'flagged'
      ? [
          {
            id: 'demo-rpt-1',
            listing_id: 'RES-2026-081',
            reason: flaggedReason || 'Safety concern reported',
            status: 'open',
            created_at: new Date().toISOString(),
          },
        ]
      : []
  );
  const [hubs, setHubs] = useState<HubItem[]>([
    {
      id: 'demo-hub-1',
      name: 'Sevana Hall',
      area: 'Moratuwa',
      address: 'Katubedda Junction, Moratuwa',
      verified: true,
    },
    {
      id: 'demo-hub-2',
      name: 'Lake Rd Hall',
      area: 'Ratmalana',
      address: 'Lake Rd, Ratmalana',
      verified: false,
    },
  ]);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const client = getSupabaseClient();
    if (!isLive || !client) return;

    client
      .from('safety_reports')
      .select('id, listing_id, reason, status, created_at')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) {
          setNotice(`Error loading reports: ${formatSupabaseError(error, 'Permission denied.')}`);
          return;
        }
        if (data) setReports(data as ReportItem[]);
      });

    client
      .from('hubs')
      .select('id, name, area, address, verified')
      .order('name', { ascending: true })
      .then(({ data, error }) => {
        if (error) {
          setNotice(`Error loading hubs: ${formatSupabaseError(error, 'Permission denied.')}`);
          return;
        }
        if (data) setHubs(data as HubItem[]);
      });
  }, [isLive]);

  const resolveReport = async (id: string, restore: boolean) => {
    const client = getSupabaseClient();
    if (isLive && client && !id.startsWith('demo-')) {
      const { error } = await client.rpc('admin_review_safety_report', {
        p_report_id: id,
        p_status: restore ? 'dismissed' : 'resolved',
        p_restore_listing: restore,
      });
      if (error) {
        setNotice(`Error: ${formatSupabaseError(error, 'Could not update safety report.')}`);
        return;
      }
    }
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: restore ? 'dismissed' : 'resolved' } : r))
    );
    setNotice(restore ? 'Report dismissed and listing restored.' : 'Report marked resolved.');
  };

  const toggleHubVerified = async (hubId: string, nextVerified: boolean) => {
    const client = getSupabaseClient();
    if (isLive && client && !hubId.startsWith('demo-')) {
      const { error } = await client.rpc('admin_set_hub_verified', {
        p_hub_id: hubId,
        p_verified: nextVerified,
      });
      if (error) {
        setNotice(`Error: ${formatSupabaseError(error, 'Could not update hub status.')}`);
        return;
      }
    }
    setHubs((prev) => prev.map((h) => (h.id === hubId ? { ...h, verified: nextVerified } : h)));
    setNotice(nextVerified ? 'Hub approved for live rescues.' : 'Hub paused.');
  };

  const runPdpaCleanup = async () => {
    const client = getSupabaseClient();
    if (isLive && client) {
      const { error } = await client.rpc('cleanup_inactive_data', { p_days: 30 });
      if (error) {
        setNotice(
          error.code === '42501'
            ? 'Cleanup RPC is restricted to scheduled cron / Supabase SQL Editor for safety.'
            : `Error: ${formatSupabaseError(error, 'Could not run cleanup.')}`
        );
        return;
      }
    }
    setNotice('30-day inactive location & contact cleanup completed.');
  };

  const openReportsCount = reports.filter((r) => r.status === 'open').length;
  const pendingHubsCount = hubs.filter((h) => !h.verified).length;

  return (
    <div className="min-h-screen w-full flex flex-col bg-gradient-to-br from-[#FFFBF4] via-[#FAF7F2] to-[#EFF5F0] dark:from-black dark:via-[#0D0B09] dark:to-[#121612] text-stone-900 dark:text-stone-100 px-4 sm:px-8 lg:px-12 py-6 space-y-6">
      <header className="w-full flex items-center justify-between gap-3">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 pl-2.5 pr-4 py-2 rounded-2xl bg-white/80 dark:bg-stone-950/70 border border-stone-200/80 dark:border-white/15 backdrop-blur-xl shadow-md"
        >
          <ArrowLeft className="w-4 h-4 text-stone-500" />
          <SaffronBrand size="sm" />
        </button>
        <span className="px-3.5 py-1.5 rounded-full text-xs font-bold bg-stone-900 text-white dark:bg-amber-500 dark:text-stone-950">
          Admin · {isLive ? 'Live DB' : 'Demo'}
        </span>
      </header>

      <main className="flex-1 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Operations Console
            </h1>
            <p className="text-sm text-stone-600 dark:text-stone-400">
              Moderation, hub verification, and PDPA data hygiene.
            </p>
          </div>
          <div className="inline-flex rounded-2xl p-1 bg-white/80 dark:bg-stone-950/70 border border-stone-200/80 dark:border-white/15">
            {(
              [
                { id: 'reports', label: `Reports (${openReportsCount})` },
                { id: 'hubs', label: `Hubs (${pendingHubsCount} pending)` },
                { id: 'privacy', label: 'PDPA' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                  tab === t.id
                    ? 'bg-stone-900 text-white dark:bg-amber-500 dark:text-stone-950'
                    : 'text-stone-600 dark:text-stone-300'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {notice && (
          <div className="rounded-2xl bg-emerald-500/15 border border-emerald-500/30 px-4 py-2.5 text-xs font-bold text-emerald-900 dark:text-emerald-200">
            {notice}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-3xl bg-white/80 dark:bg-stone-950/65 backdrop-blur-xl border border-stone-200/80 dark:border-white/12 p-5 flex items-center gap-3.5 shadow-lg">
            <Activity className="w-6 h-6 text-emerald-600" />
            <div>
              <div className="text-[11px] font-bold text-stone-500 dark:text-stone-400">
                Active Stage
              </div>
              <div className="text-lg font-extrabold capitalize">{stage.replace('_', ' ')}</div>
            </div>
          </div>
          <div className="rounded-3xl bg-white/80 dark:bg-stone-950/65 backdrop-blur-xl border border-stone-200/80 dark:border-white/12 p-5 flex items-center gap-3.5 shadow-lg">
            <ShieldAlert className="w-6 h-6 text-red-600" />
            <div>
              <div className="text-[11px] font-bold text-stone-500 dark:text-stone-400">
                Open Reports
              </div>
              <div className="text-lg font-extrabold">{openReportsCount}</div>
            </div>
          </div>
          <div className="rounded-3xl bg-white/80 dark:bg-stone-950/65 backdrop-blur-xl border border-stone-200/80 dark:border-white/12 p-5 flex items-center gap-3.5 shadow-lg">
            <Building2 className="w-6 h-6 text-amber-600" />
            <div>
              <div className="text-[11px] font-bold text-stone-500 dark:text-stone-400">
                Verified Hubs
              </div>
              <div className="text-lg font-extrabold">
                {hubs.filter((h) => h.verified).length} / {hubs.length}
              </div>
            </div>
          </div>
        </div>

        {tab === 'reports' && (
          <div className="space-y-3">
            {reports.length === 0 ? (
              <div className="rounded-3xl bg-white/80 dark:bg-stone-950/65 border border-stone-200/80 dark:border-white/12 p-8 text-center text-sm text-stone-500">
                No safety reports right now.
              </div>
            ) : (
              reports.map((rpt) => (
                <div
                  key={rpt.id}
                  className="rounded-3xl bg-white/80 dark:bg-stone-950/65 border border-stone-200/80 dark:border-white/12 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold uppercase px-2 py-0.5 rounded-full bg-red-500/15 text-red-700 dark:text-red-300">
                        {rpt.status}
                      </span>
                      <span className="text-xs font-mono text-stone-500">{rpt.listing_id}</span>
                    </div>
                    <div className="text-sm font-bold">{rpt.reason}</div>
                  </div>
                  {rpt.status === 'open' && (
                    <div className="flex gap-2 shrink-0">
                      <button
                        onClick={() => resolveReport(rpt.id, false)}
                        className="px-4 py-2 rounded-xl bg-stone-900 text-white dark:bg-stone-700 text-xs font-bold"
                      >
                        Resolve
                      </button>
                      <button
                        onClick={() => resolveReport(rpt.id, true)}
                        className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold"
                      >
                        Dismiss &amp; Restore
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'hubs' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {hubs.map((hub) => (
              <div
                key={hub.id}
                className="rounded-3xl bg-white/80 dark:bg-stone-950/65 border border-stone-200/80 dark:border-white/12 p-6 flex items-center justify-between gap-4 shadow-lg"
              >
                <div>
                  <div className="text-base font-extrabold">{hub.name}</div>
                  <div className="text-xs text-stone-500 dark:text-stone-400">
                    {hub.address} · {hub.area}
                  </div>
                </div>
                <button
                  onClick={() => toggleHubVerified(hub.id, !hub.verified)}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                    hub.verified
                      ? 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 border border-emerald-500/30'
                      : 'bg-amber-600 hover:bg-amber-700 text-white'
                  }`}
                >
                  {hub.verified ? 'Verified ✓' : 'Approve Hub'}
                </button>
              </div>
            ))}
          </div>
        )}

        {tab === 'privacy' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-3xl bg-white/80 dark:bg-stone-950/65 border border-stone-200/80 dark:border-white/12 p-6 space-y-3 shadow-lg">
              <div className="flex items-center gap-2 text-sm font-extrabold">
                <ShieldCheck className="w-5 h-5 text-emerald-600" /> PDPA No. 9 of 2022 Controls
              </div>
              <ul className="space-y-2 text-xs text-stone-600 dark:text-stone-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  Explicit consent timestamp stored on onboarding
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  Hashed phone numbers on SMS reservations (SHA-256)
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  Self-service data deletion RPC (`delete_my_account_data`)
                </li>
              </ul>
            </div>

            <div className="rounded-3xl bg-white/80 dark:bg-stone-950/65 border border-stone-200/80 dark:border-white/12 p-6 flex flex-col justify-between gap-4 shadow-lg">
              <div className="space-y-1">
                <div className="text-sm font-extrabold">30-Day Inactive Data Cleanup</div>
                <p className="text-xs text-stone-600 dark:text-stone-300">
                  Clears saved exact/approx locations and reservation contact hashes older than 30 days.
                </p>
              </div>
              <button
                onClick={runPdpaCleanup}
                className="w-full py-3 rounded-2xl bg-stone-900 hover:bg-stone-800 dark:bg-amber-600 dark:hover:bg-amber-500 text-white text-xs font-extrabold inline-flex items-center justify-center gap-2"
              >
                <Trash2 className="w-4 h-4" /> Run 30-Day Cleanup Now
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
