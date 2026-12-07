import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ScanSearch,
  ShieldAlert,
  FileLock2,
  Gauge,
  TrendingUp,
  ArrowUpRight,
  FileText,
  Code2,
  CheckCircle2,
  AlertTriangle,
  Ban,
  ShieldCheck,
  SlidersHorizontal,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { useAuth } from '../../hooks/useAuth';
import { dashboardService } from '../../services/dashboardService';
import { scanService } from '../../services/scanService';
import { settingsService } from '../../services/settingsService';
import { extractApiError } from '../../services/apiClient';

const CATEGORY_COLORS = {
  CREDENTIALS: 'bg-rose-500',
  PII: 'bg-teal-600',
  FINANCIAL: 'bg-amber-500',
  HIGH_ENTROPY: 'bg-navy-800',
  CONFIDENTIAL_KEYWORD: 'bg-slate-600',
};

const CATEGORY_LABELS = {
  CREDENTIALS: 'Credentials & API Keys',
  PII: 'PII (Emails / Phones)',
  FINANCIAL: 'Financial (Luhn Cards)',
  HIGH_ENTROPY: 'High-Entropy Tokens',
  CONFIDENTIAL_KEYWORD: 'Confidential Keywords',
};

function VerdictBadge({ verdict }) {
  if (verdict === 'blocked') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
        <Ban className="h-3 w-3" />
        Blocked
      </span>
    );
  }
  if (verdict === 'redacted' || verdict === 'flagged') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
        <AlertTriangle className="h-3 w-3" />
        {verdict === 'redacted' ? 'Redacted' : 'Flagged'}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-teal-50 text-teal-700 border border-teal-200">
      <CheckCircle2 className="h-3 w-3" />
      Allowed
    </span>
  );
}

export default function UserDashboardPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const [timeframe, setTimeframe] = useState('7d');
  const [scope, setScope] = useState('me');
  const [summary, setSummary] = useState(null);
  const [trends, setTrends] = useState([]);
  const [categories, setCategories] = useState([]);
  const [recentScans, setRecentScans] = useState([]);
  const [policy, setPolicy] = useState({ blockThreshold: 60, redactThreshold: 30 });
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const loadDashboard = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg('');
    const days = timeframe === '30d' ? 30 : 7;
    const scopeParam = isAdmin ? scope : 'me';

    try {
      const [summaryData, trendsData, categoriesData, scansData, policyData] = await Promise.all([
        dashboardService.getSummary({ scope: scopeParam }),
        dashboardService.getTrends({ days, scope: scopeParam }),
        dashboardService.getCategories({ scope: scopeParam }),
        scanService.listScans({ page: 1, limit: 5 }),
        settingsService.getPolicy().catch(() => null),
      ]);

      setSummary(summaryData);
      setTrends(trendsData || []);
      setCategories(categoriesData || []);
      setRecentScans(scansData?.items || []);
      if (policyData) setPolicy(policyData);
    } catch (error) {
      setErrorMsg(extractApiError(error, 'Failed to load dashboard telemetry.').message);
    } finally {
      setIsLoading(false);
    }
  }, [timeframe, scope, isAdmin]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const firstName = (user?.fullName || 'there').split(' ')[0];

  const kpiCards = [
    {
      title: 'Total Scans',
      value: summary ? summary.totalScans.toLocaleString() : '—',
      trend: `${summary?.openAlerts ?? 0} open alert(s)`,
      subtext: 'Text & file inspections',
      icon: ScanSearch,
      iconBg: 'bg-teal-50 text-teal-600 border-teal-100',
    },
    {
      title: 'Threats Found',
      value: summary ? summary.threatsFound.toLocaleString() : '—',
      trend: `${summary?.criticalThreats ?? 0} Critical`,
      subtext: `${summary?.blockedCount ?? 0} blocked scans`,
      icon: ShieldAlert,
      iconBg: 'bg-rose-50 text-rose-600 border-rose-100',
    },
    {
      title: 'Payloads Redacted',
      value: summary ? summary.redactedCount.toLocaleString() : '—',
      trend: 'Auto-sanitized',
      subtext: 'Masked before sharing',
      icon: FileLock2,
      iconBg: 'bg-amber-50 text-amber-600 border-amber-100',
    },
    {
      title: 'Avg. Risk Score',
      value: summary ? `${summary.avgRiskScore} / 100` : '—',
      trend:
        (summary?.avgRiskScore || 0) >= policy.blockThreshold
          ? 'High Exposure'
          : (summary?.avgRiskScore || 0) >= policy.redactThreshold
            ? 'Moderate Exposure'
            : 'Low Exposure',
      subtext: `Block threshold: ${policy.blockThreshold}`,
      icon: Gauge,
      iconBg: 'bg-slate-100 text-navy-900 border-slate-200',
    },
  ];

  const maxDailyTotal = Math.max(...trends.map((t) => t.totalScans), 1);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Welcome back, {firstName}
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Live DLP scan posture, detected threats, and recent activity from MongoDB.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {isAdmin && (
              <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
                {[
                  { key: 'me', label: 'My Scope' },
                  { key: 'org', label: 'Org-Wide' },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setScope(opt.key)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                      scope === opt.key
                        ? 'bg-teal-600 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}

            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
              {[
                { key: '7d', label: 'Last 7 Days' },
                { key: '30d', label: 'Last 30 Days' },
              ].map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setTimeframe(opt.key)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                    timeframe === opt.key
                      ? 'bg-navy-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <Link
              to="/dashboard/scanner"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs sm:text-sm font-semibold shadow-xs transition-colors"
            >
              Run New Scan
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {errorMsg && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            <span className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-rose-600 shrink-0" />
              {errorMsg}
            </span>
            <button
              type="button"
              onClick={loadDashboard}
              className="inline-flex items-center gap-1 text-xs font-semibold underline hover:text-rose-950"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.title}
                className="rounded-xl bg-white border border-slate-200 p-5 shadow-2xs hover:border-teal-300 transition-colors"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                      {card.title}
                    </p>
                    <p className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                      {isLoading ? (
                        <span className="inline-block h-8 w-16 rounded bg-slate-100 animate-pulse" />
                      ) : (
                        card.value
                      )}
                    </p>
                  </div>
                  <div
                    className={`h-10 w-10 rounded-lg border flex items-center justify-center ${card.iconBg}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="font-semibold text-teal-700 inline-flex items-center gap-1">
                    <TrendingUp className="h-3.5 w-3.5" />
                    {card.trend}
                  </span>
                  <span className="text-slate-400">{card.subtext}</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Analytics Row */}
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 rounded-xl bg-white border border-slate-200 p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-6">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Scan &amp; Threat Detection Volume
                </h3>
                <p className="text-xs text-slate-500">
                  Daily telemetry over the past {timeframe === '30d' ? '30 days' : '7 days'}
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-navy-900" />
                  Total Scans
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-xs bg-teal-500" />
                  Scans with Threats
                </span>
              </div>
            </div>

            {isLoading ? (
              <div className="h-52 flex items-center justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-teal-600" />
              </div>
            ) : (
              <div className="h-52 flex items-end justify-between gap-1.5 sm:gap-3 pt-4 border-b border-slate-100 pb-3 overflow-x-auto">
                {trends.map((item) => {
                  const totalPct =
                    item.totalScans > 0
                      ? Math.max(8, Math.round((item.totalScans / maxDailyTotal) * 100))
                      : 4;
                  const threatPct =
                    item.threatsCount > 0
                      ? Math.max(8, Math.round((item.threatsCount / maxDailyTotal) * 100))
                      : 0;

                  return (
                    <div
                      key={item.date}
                      className="flex-1 min-w-[20px] flex flex-col items-center gap-2 h-full justify-end"
                    >
                      <div className="w-full max-w-[38px] flex items-end justify-center gap-1 h-40">
                        <div
                          style={{ height: `${totalPct}%` }}
                          className={`w-1/2 rounded-t-md transition-all ${
                            item.totalScans > 0 ? 'bg-navy-900' : 'bg-slate-200'
                          }`}
                          title={`${item.date}: ${item.totalScans} scan(s)`}
                        />
                        {threatPct > 0 && (
                          <div
                            style={{ height: `${threatPct}%` }}
                            className="w-1/2 rounded-t-md bg-teal-500 transition-all"
                            title={`${item.date}: ${item.threatsCount} scan(s) with findings`}
                          />
                        )}
                      </div>
                      <span className="text-[10px] sm:text-xs font-medium text-slate-500 truncate">
                        {item.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="lg:col-span-4 space-y-6">
            <div className="rounded-xl bg-white border border-slate-200 p-6">
              <h3 className="text-base font-semibold text-slate-900">Top Threat Categories</h3>
              <p className="text-xs text-slate-500 mt-0.5">Live breakdown across your scans</p>

              {isLoading ? (
                <div className="py-10 flex justify-center">
                  <Loader2 className="h-5 w-5 animate-spin text-teal-600" />
                </div>
              ) : categories.length === 0 ? (
                <p className="py-8 text-xs text-slate-400 text-center">
                  No sensitive findings recorded yet. Run a scan to populate category metrics.
                </p>
              ) : (
                <div className="mt-5 space-y-4">
                  {categories.map((cat) => (
                    <div key={cat.category}>
                      <div className="flex items-center justify-between text-xs mb-1.5">
                        <span className="font-medium text-slate-700">
                          {CATEGORY_LABELS[cat.category] || cat.category}
                        </span>
                        <span className="font-semibold text-slate-900">
                          {cat.count} ({cat.percentage}%)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          style={{ width: `${cat.percentage}%` }}
                          className={`h-full rounded-full ${
                            CATEGORY_COLORS[cat.category] || 'bg-teal-600'
                          }`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-xl bg-navy-900 text-white p-5 border border-navy-800">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4 text-teal-400" />
                  <h3 className="text-sm font-semibold">Active DLP Guardrails</h3>
                </div>
                <ShieldCheck className="h-4 w-4 text-teal-400" />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2.5 text-xs">
                <div className="rounded-lg bg-navy-800/80 p-2.5 border border-navy-700">
                  <span className="text-slate-400 block">Block Threshold</span>
                  <span className="font-semibold text-white mt-0.5 block">
                    Score &ge; {policy.blockThreshold}
                  </span>
                </div>
                <div className="rounded-lg bg-navy-800/80 p-2.5 border border-navy-700">
                  <span className="text-slate-400 block">Auto-Redact</span>
                  <span className="font-semibold text-teal-400 mt-0.5 block">
                    Score &ge; {policy.redactThreshold}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Scans Table */}
        <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Recent Scan Activity</h3>
              <p className="text-xs text-slate-500">Your latest inspections stored in MongoDB</p>
            </div>
            <Link
              to="/dashboard/history"
              className="text-xs font-semibold text-teal-600 hover:text-teal-700 inline-flex items-center gap-1"
            >
              View All
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {isLoading ? (
            <div className="p-10 flex justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-teal-600" />
            </div>
          ) : recentScans.length === 0 ? (
            <div className="p-10 text-center space-y-3">
              <p className="text-sm text-slate-600">You haven&apos;t run any DLP scans yet.</p>
              <Link
                to="/dashboard/scanner"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold"
              >
                Open DLP Scanner
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-6">Payload / File</th>
                    <th className="py-3 px-4">Detections</th>
                    <th className="py-3 px-4">Risk Score</th>
                    <th className="py-3 px-4">Verdict</th>
                    <th className="py-3 px-6 text-right">Scanned</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {recentScans.map((scan) => {
                    const uniqueCats = [...new Set((scan.findings || []).map((f) => f.category))];
                    return (
                      <tr key={scan._id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3.5 px-6">
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center shrink-0">
                              {scan.sourceType === 'file' ? (
                                <FileText className="h-4 w-4" />
                              ) : (
                                <Code2 className="h-4 w-4" />
                              )}
                            </div>
                            <div>
                              <p className="font-medium text-slate-900">
                                {scan.fileMetadata?.originalName || 'Raw Text Snippet'}
                              </p>
                              <p className="text-xs font-mono text-slate-400">
                                {scan.contentLength.toLocaleString()} chars
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          {uniqueCats.length > 0 ? (
                            <div className="flex flex-wrap gap-1.5">
                              {uniqueCats.map((cat) => (
                                <span
                                  key={cat}
                                  className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[11px] font-medium"
                                >
                                  {cat}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400">No sensitive data</span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-20 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                              <div
                                style={{ width: `${scan.riskScore}%` }}
                                className={`h-full rounded-full ${
                                  scan.riskScore >= 60
                                    ? 'bg-rose-500'
                                    : scan.riskScore >= 30
                                      ? 'bg-amber-500'
                                      : 'bg-teal-600'
                                }`}
                              />
                            </div>
                            <span className="text-xs font-semibold text-slate-700">
                              {scan.riskScore}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4">
                          <VerdictBadge verdict={scan.verdict} />
                        </td>
                        <td className="py-3.5 px-6 text-right text-xs text-slate-500">
                          {new Date(scan.createdAt).toLocaleString()}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
