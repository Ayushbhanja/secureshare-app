import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Code2,
  Eye,
  Trash2,
  Loader2,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Ban,
  X,
  Plus,
  ChevronLeft,
  ChevronRight,
  Share2,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import CreateShareModal from '../../components/shares/CreateShareModal';
import { scanService } from '../../services/scanService';
import { extractApiError } from '../../services/apiClient';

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

export default function ScanHistoryPage() {
  const [scans, setScans] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [filters, setFilters] = useState({ page: 1, verdict: '', sourceType: '' });
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedScan, setSelectedScan] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [shareTargetScan, setShareTargetScan] = useState(null);

  const loadScans = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const params = { page: filters.page, limit: 10 };
      if (filters.verdict) params.verdict = filters.verdict;
      if (filters.sourceType) params.sourceType = filters.sourceType;

      const res = await scanService.listScans(params);
      setScans(res.items || []);
      setMeta(res.meta || { page: 1, totalPages: 1, total: 0 });
    } catch (error) {
      setErrorMsg(extractApiError(error, 'Failed to load scan history.').message);
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadScans();
  }, [loadScans]);

  const handleViewDetail = async (scanId) => {
    setDetailLoading(true);
    try {
      const detail = await scanService.getScanById(scanId);
      setSelectedScan(detail);
    } catch (error) {
      setErrorMsg(extractApiError(error, 'Unable to load scan details.').message);
    } finally {
      setDetailLoading(false);
    }
  };

  const handleDelete = async (scanId) => {
    try {
      await scanService.deleteScan(scanId);
      if (selectedScan?._id === scanId) setSelectedScan(null);
      loadScans();
    } catch (error) {
      setErrorMsg(extractApiError(error, 'Unable to delete scan.').message);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Scan History
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Audit trail of all text and document DLP inspections ({meta.total} total)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={filters.sourceType}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, sourceType: e.target.value, page: 1 }))
              }
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:border-teal-600"
            >
              <option value="">All Sources</option>
              <option value="text">Text Scans</option>
              <option value="file">File Scans</option>
            </select>

            <select
              value={filters.verdict}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, verdict: e.target.value, page: 1 }))
              }
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:outline-none focus:border-teal-600"
            >
              <option value="">All Verdicts</option>
              <option value="allowed">Allowed</option>
              <option value="redacted">Redacted</option>
              <option value="flagged">Flagged</option>
              <option value="blocked">Blocked</option>
            </select>

            <Link
              to="/dashboard/scanner"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold"
            >
              <Plus className="h-3.5 w-3.5" />
              New Scan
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
              onClick={loadScans}
              className="text-xs font-semibold underline hover:text-rose-950"
            >
              Retry
            </button>
          </div>
        )}

        <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
          {isLoading ? (
            <div className="p-12 flex flex-col items-center justify-center gap-2 text-slate-500 text-sm">
              <Loader2 className="h-6 w-6 animate-spin text-teal-600" />
              Loading scan records...
            </div>
          ) : scans.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <p className="text-sm font-medium text-slate-700">No scan records found.</p>
              <Link
                to="/dashboard/scanner"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold"
              >
                Run Your First Scan
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-6">Payload / File</th>
                    <th className="py-3 px-4">Findings</th>
                    <th className="py-3 px-4">Risk Score</th>
                    <th className="py-3 px-4">Verdict</th>
                    <th className="py-3 px-4">Scanned</th>
                    <th className="py-3 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {scans.map((scan) => (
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
                      <td className="py-3.5 px-4 text-xs text-slate-600">
                        {scan.findings?.length || 0} match(es)
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-slate-800">{scan.riskScore}/100</span>
                      </td>
                      <td className="py-3.5 px-4">
                        <VerdictBadge verdict={scan.verdict} />
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-500">
                        {new Date(scan.createdAt).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-6 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleViewDetail(scan._id)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-teal-700 hover:bg-teal-50"
                            title="Inspect scan detail"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setShareTargetScan(scan)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-navy-900 hover:bg-slate-100"
                            title="Create sanitized share link"
                          >
                            <Share2 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(scan._id)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-700 hover:bg-rose-50"
                            title="Delete scan"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {meta.totalPages > 1 && (
            <div className="px-6 py-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
              <span>
                Page {meta.page} of {meta.totalPages}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={meta.page <= 1}
                  onClick={() => setFilters((p) => ({ ...p, page: p.page - 1 }))}
                  className="p-1.5 rounded border border-slate-200 disabled:opacity-40 hover:bg-slate-50"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  disabled={meta.page >= meta.totalPages}
                  onClick={() => setFilters((p) => ({ ...p, page: p.page + 1 }))}
                  className="p-1.5 rounded border border-slate-200 disabled:opacity-40 hover:bg-slate-50"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Scan Detail Modal */}
      {(selectedScan || detailLoading) && (
        <div className="fixed inset-0 z-50 bg-navy-950/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-xl border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900">
                {detailLoading
                  ? 'Loading Scan Detail...'
                  : selectedScan?.fileMetadata?.originalName || 'Text Scan Detail'}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedScan(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {detailLoading ? (
              <div className="p-10 flex justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-teal-600" />
              </div>
            ) : (
              <div className="p-6 overflow-y-auto space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-mono text-slate-500">
                    SHA-256: {selectedScan.contentHash}
                  </span>
                  <VerdictBadge verdict={selectedScan.verdict} />
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                    Stored Masked Preview
                  </p>
                  <pre className="rounded-xl bg-navy-900 text-slate-100 p-4 font-mono text-xs whitespace-pre-wrap break-words max-h-56 overflow-y-auto">
                    {selectedScan.redactedPreview || 'No preview available.'}
                  </pre>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                    Findings ({selectedScan.findings?.length || 0})
                  </p>
                  {selectedScan.findings?.length ? (
                    <div className="space-y-2">
                      {selectedScan.findings.map((f, i) => (
                        <div
                          key={`${f.ruleId}-${i}`}
                          className="flex items-center justify-between rounded-lg border border-slate-200 px-3.5 py-2 text-xs"
                        >
                          <div>
                            <span className="font-mono font-semibold text-slate-900">
                              {f.ruleId}
                            </span>
                            <span className="ml-2 text-slate-500">L{f.location?.line || 1}</span>
                          </div>
                          <span className="font-mono text-slate-700">{f.maskedMatch}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500">No sensitive findings detected.</p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      {shareTargetScan && (
        <CreateShareModal
          scan={shareTargetScan}
          onClose={() => setShareTargetScan(null)}
        />
      )}
    </DashboardLayout>
  );
}
