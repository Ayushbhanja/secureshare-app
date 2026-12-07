import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ShieldCheck,
  ShieldAlert,
  Copy,
  Check,
  Download,
  Clock,
  Eye,
  Loader2,
  Lock,
} from 'lucide-react';
import { shareService } from '../services/shareService';
import { extractApiError } from '../services/apiClient';

export default function PublicSharePage() {
  const { token } = useParams();
  const [payload, setPayload] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setIsLoading(true);
      setErrorMsg('');
      try {
        const data = await shareService.getPublicShare(token);
        if (active) setPayload(data);
      } catch (error) {
        if (active) {
          setErrorMsg(extractApiError(error, 'Unable to access this SecureShare link.').message);
        }
      } finally {
        if (active) setIsLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [token]);

  const handleCopy = async () => {
    if (!payload?.scan?.redactedPreview) return;
    await navigator.clipboard.writeText(payload.scan.redactedPreview);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    if (!payload?.scan?.redactedPreview) return;
    const blob = new Blob([payload.scan.redactedPreview], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sanitized-${payload.scan.fileName || 'payload.txt'}`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="h-16 bg-navy-900 border-b border-navy-800 px-6 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-lg bg-teal-500/15 border border-teal-400/30 flex items-center justify-center">
            <ShieldCheck className="h-5 w-5 text-teal-400" />
          </div>
          <div>
            <span className="text-base font-bold text-white leading-none block">SecureShare</span>
            <span className="text-[10px] font-semibold uppercase tracking-widest text-teal-400 mt-1 block">
              Verified Sanitized Share
            </span>
          </div>
        </Link>
        <Link
          to="/login"
          className="text-xs font-semibold text-slate-300 hover:text-white transition-colors"
        >
          Open Console &rarr;
        </Link>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 sm:py-12">
        {isLoading ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-14 flex flex-col items-center gap-3 text-slate-500">
            <Loader2 className="h-7 w-7 animate-spin text-teal-600" />
            <p className="text-sm font-medium">Verifying SecureShare link...</p>
          </div>
        ) : errorMsg ? (
          <div className="rounded-2xl bg-white border border-rose-200 p-10 text-center space-y-4">
            <div className="mx-auto h-12 w-12 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center">
              <ShieldAlert className="h-6 w-6 text-rose-600" />
            </div>
            <h1 className="text-xl font-bold text-slate-900">Link Unavailable</h1>
            <p className="text-sm text-slate-600 max-w-md mx-auto">{errorMsg}</p>
            <Link
              to="/"
              className="inline-flex items-center px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-xs font-semibold"
            >
              Back to SecureShare
            </Link>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="rounded-2xl bg-white border border-slate-200 p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-slate-100">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-teal-50 border border-teal-200 text-teal-700 text-[11px] font-semibold mb-2">
                    <Lock className="h-3 w-3" />
                    DLP Sanitized Payload
                  </div>
                  <h1 className="text-xl font-bold text-slate-900">{payload.label}</h1>
                  <p className="text-xs text-slate-500 mt-1">
                    Shared by {payload.sharedBy?.fullName} ({payload.sharedBy?.department})
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-teal-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy
                      </>
                    )}
                  </button>
                  {payload.allowDownload && (
                    <button
                      type="button"
                      onClick={handleDownload}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold"
                    >
                      <Download className="h-3.5 w-3.5" />
                      Download
                    </button>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  Expires {new Date(payload.expiresAt).toLocaleString()}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Eye className="h-3.5 w-3.5" />
                  Views: {payload.viewCount}
                  {payload.maxViews ? ` / ${payload.maxViews}` : ''}
                </span>
                <span>
                  Sensitive items masked: <strong>{payload.scan?.findingsCount ?? 0}</strong>
                </span>
              </div>

              <pre className="rounded-xl bg-navy-900 text-slate-100 p-5 font-mono text-xs sm:text-sm overflow-x-auto max-h-[480px] leading-relaxed whitespace-pre-wrap break-words">
                {payload.scan?.redactedPreview || 'No sanitized text available.'}
              </pre>

              <p className="text-[11px] font-mono text-slate-400 truncate">
                SHA-256 Integrity Digest: {payload.scan?.contentHash}
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
