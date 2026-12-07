import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Share2,
  Copy,
  Check,
  ExternalLink,
  Ban,
  Trash2,
  Loader2,
  ShieldAlert,
  Plus,
  Clock,
  Eye,
  FileText,
  Code2,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import CreateShareModal from '../../components/shares/CreateShareModal';
import { shareService } from '../../services/shareService';
import { scanService } from '../../services/scanService';
import { extractApiError } from '../../services/apiClient';

function ShareStatusBadge({ status }) {
  const styles = {
    active: 'bg-teal-50 text-teal-700 border-teal-200',
    expired: 'bg-slate-100 text-slate-600 border-slate-200',
    revoked: 'bg-rose-50 text-rose-700 border-rose-200',
    exhausted: 'bg-amber-50 text-amber-700 border-amber-200',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wide border ${
        styles[status] || styles.expired
      }`}
    >
      {status}
    </span>
  );
}

export default function SharedLinksPage() {
  const [links, setLinks] = useState([]);
  const [recentScans, setRecentScans] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedId, setCopiedId] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [selectedScanForShare, setSelectedScanForShare] = useState(null);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const [sharesRes, scansRes] = await Promise.all([
        shareService.listShares({ page: 1, limit: 30 }),
        scanService.listScans({ page: 1, limit: 15 }),
      ]);
      setLinks(sharesRes.items || []);
      setRecentScans(scansRes.items || []);
    } catch (error) {
      setErrorMsg(extractApiError(error, 'Failed to load SecureShare links.').message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCopyUrl = async (link) => {
    const url = `${window.location.origin}/share/${link.token}`;
    await navigator.clipboard.writeText(url);
    setCopiedId(link._id);
    setTimeout(() => setCopiedId(''), 1800);
  };

  const handleRevoke = async (shareId) => {
    try {
      await shareService.revokeShare(shareId);
      loadData();
    } catch (error) {
      setErrorMsg(extractApiError(error, 'Failed to revoke share link.').message);
    }
  };

  const handleDelete = async (shareId) => {
    try {
      await shareService.deleteShare(shareId);
      loadData();
    } catch (error) {
      setErrorMsg(extractApiError(error, 'Failed to delete share link.').message);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              SecureShare Links
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Time-bound, view-capped sharing links that expose only sanitized/redacted content.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setPickerOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs sm:text-sm font-semibold shadow-xs transition-colors"
            >
              <Plus className="h-4 w-4" />
              New Share Link
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            <ShieldAlert className="h-4 w-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {pickerOpen && (
          <div className="rounded-xl bg-white border border-teal-200 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Select a Scanned Payload to Share
                </h3>
                <p className="text-xs text-slate-500">
                  Only the masked preview is shared externally; raw secrets remain stripped.
                </p>
              </div>
              <Link
                to="/dashboard/scanner"
                className="text-xs font-semibold text-teal-700 hover:underline"
              >
                Or run a new scan &rarr;
              </Link>
            </div>

            {recentScans.length === 0 ? (
              <p className="text-xs text-slate-500 py-3">
                No scans found yet. Run a scan in the DLP Scanner first.
              </p>
            ) : (
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-60 overflow-y-auto">
                {recentScans.map((scan) => (
                  <button
                    key={scan._id}
                    type="button"
                    onClick={() => {
                      setSelectedScanForShare(scan);
                      setPickerOpen(false);
                    }}
                    className="text-left rounded-lg border border-slate-200 hover:border-teal-500 hover:bg-teal-50/40 p-3 transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      {scan.sourceType === 'file' ? (
                        <FileText className="h-4 w-4 text-slate-500 shrink-0" />
                      ) : (
                        <Code2 className="h-4 w-4 text-slate-500 shrink-0" />
                      )}
                      <span className="text-xs font-semibold text-slate-900 truncate">
                        {scan.fileMetadata?.originalName || 'Text Payload'}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-slate-500">
                      Score: {scan.riskScore}/100 &bull; {scan.verdict} &bull;{' '}
                      {new Date(scan.createdAt).toLocaleDateString()}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
          {isLoading ? (
            <div className="p-12 flex flex-col items-center gap-2 text-sm text-slate-500">
              <Loader2 className="h-6 w-6 animate-spin text-teal-600" />
              Loading SecureShare links...
            </div>
          ) : links.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <div className="mx-auto h-12 w-12 rounded-xl bg-slate-100 flex items-center justify-center">
                <Share2 className="h-6 w-6 text-slate-400" />
              </div>
              <p className="text-sm font-semibold text-slate-800">No SecureShare links yet</p>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Create a sanitized share link from any completed scan to share masked outputs with
                automatic expiration and view caps.
              </p>
              <button
                type="button"
                onClick={() => setPickerOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold"
              >
                <Plus className="h-3.5 w-3.5" />
                Create Share Link
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-3 px-6">Label &amp; Source</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Views</th>
                    <th className="py-3 px-4">Expires</th>
                    <th className="py-3 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {links.map((link) => (
                    <tr key={link._id} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-6">
                        <p className="font-semibold text-slate-900">{link.label}</p>
                        <p className="text-xs text-slate-500 font-mono mt-0.5">
                          /share/{link.token.slice(0, 14)}... &bull; Risk:{' '}
                          {link.scanId?.riskScore ?? 0}/100
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <ShareStatusBadge status={link.status} />
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <Eye className="h-3.5 w-3.5 text-slate-400" />
                          {link.viewCount}
                          {link.maxViews ? ` / ${link.maxViews}` : ' (unlimited)'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-slate-400" />
                          {new Date(link.expiresAt).toLocaleString()}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleCopyUrl(link)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-teal-700 hover:bg-teal-50"
                            title="Copy public link"
                          >
                            {copiedId === link._id ? (
                              <Check className="h-4 w-4 text-teal-600" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                          </button>
                          <a
                            href={`/share/${link.token}`}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1.5 rounded-lg text-slate-500 hover:text-navy-900 hover:bg-slate-100"
                            title="Open public link"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                          {link.status === 'active' && (
                            <button
                              type="button"
                              onClick={() => handleRevoke(link._id)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-amber-700 hover:bg-amber-50"
                              title="Revoke link"
                            >
                              <Ban className="h-4 w-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDelete(link._id)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-700 hover:bg-rose-50"
                            title="Delete share record"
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
        </div>
      </div>

      {selectedScanForShare && (
        <CreateShareModal
          scan={selectedScanForShare}
          onClose={() => setSelectedScanForShare(null)}
          onCreated={() => loadData()}
        />
      )}
    </DashboardLayout>
  );
}
