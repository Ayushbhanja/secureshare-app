import { useState, useRef } from 'react';
import {
  FileText,
  Upload,
  ScanSearch,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Ban,
  CheckCircle2,
  Copy,
  Check,
  Download,
  Loader2,
  X,
  Sparkles,
  Clock,
  Share2,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import CreateShareModal from '../../components/shares/CreateShareModal';
import { scanService } from '../../services/scanService';
import { extractApiError } from '../../services/apiClient';

const ALLOWED_EXTENSIONS = [
  '.txt',
  '.csv',
  '.json',
  '.log',
  '.md',
  '.env',
  '.xml',
  '.yml',
  '.yaml',
  '.sql',
  '.ini',
  '.conf',
  '.js',
  '.ts',
  '.py',
];

const SAMPLE_SENSITIVE = `# Staging deployment config
APP_ENV=staging
SUPPORT_EMAIL=ops-lead@secureshare.io
EMERGENCY_PHONE=+91 9876543210
AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
STRIPE_BILLING_CARD=4242-4242-4242-4242
db_password=SuperSecretPass!99`;

const SAMPLE_CLEAN = `Release Notes v2.4.0
- Improved dashboard performance and table filtering.
- Updated documentation for quarterly security review.
- No credentials or customer records included.`;

function RiskBadge({ level }) {
  const styles = {
    safe: 'bg-teal-50 text-teal-700 border-teal-200',
    low: 'bg-sky-50 text-sky-700 border-sky-200',
    medium: 'bg-amber-50 text-amber-700 border-amber-200',
    high: 'bg-orange-50 text-orange-700 border-orange-200',
    critical: 'bg-rose-50 text-rose-700 border-rose-200',
  };
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase tracking-wide border ${
        styles[level] || styles.safe
      }`}
    >
      {level}
    </span>
  );
}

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

export default function ScannerPage() {
  const fileInputRef = useRef(null);

  const [mode, setMode] = useState('text'); // 'text' | 'file'
  const [textInput, setTextInput] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [autoRedact, setAutoRedact] = useState(true);
  const [isScanning, setIsScanning] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [scanResult, setScanResult] = useState(null);
  const [copied, setCopied] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);

  const handleFileChange = (file) => {
    setErrorMsg('');
    if (!file) return;

    const ext = file.name.includes('.')
      ? `.${file.name.split('.').pop().toLowerCase()}`
      : '';

    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      setErrorMsg(
        `Unsupported extension "${ext || 'none'}". Supported: ${ALLOWED_EXTENSIONS.join(', ')}`,
      );
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrorMsg('File exceeds the 5 MB upload limit.');
      return;
    }

    setSelectedFile(file);
  };

  const handleRunScan = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (mode === 'text' && !textInput.trim()) {
      setErrorMsg('Please paste or enter text content to scan.');
      return;
    }
    if (mode === 'file' && !selectedFile) {
      setErrorMsg('Please select a file to scan.');
      return;
    }

    setIsScanning(true);
    try {
      const result =
        mode === 'text'
          ? await scanService.scanText({ text: textInput, autoRedact })
          : await scanService.scanFile({ file: selectedFile, autoRedact });

      setScanResult(result);
    } catch (error) {
      const parsed = extractApiError(error, 'Scan failed. Please try again.');
      setErrorMsg(parsed.message);
    } finally {
      setIsScanning(false);
    }
  };

  const handleCopyMasked = async () => {
    if (!scanResult?.maskedText) return;
    await navigator.clipboard.writeText(scanResult.maskedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadMasked = () => {
    if (!scanResult?.maskedText) return;
    const blob = new Blob([scanResult.maskedText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `redacted-${scanResult.fileMetadata?.originalName || 'payload.txt'}`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Intelligent DLP Scanner
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Inspect text or files for PII, Luhn-verified cards, API keys, and passwords before
              sharing.
            </p>
          </div>

          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 self-start">
            <button
              type="button"
              onClick={() => {
                setMode('text');
                setErrorMsg('');
              }}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                mode === 'text' ? 'bg-navy-900 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              Paste Text
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('file');
                setErrorMsg('');
              }}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                mode === 'file' ? 'bg-navy-900 text-white' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Upload className="h-3.5 w-3.5" />
              Upload File
            </button>
          </div>
        </div>

        {errorMsg && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
          >
            <ShieldAlert className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="grid lg:grid-cols-12 gap-6">
          {/* Input Form Panel */}
          <form
            onSubmit={handleRunScan}
            className="lg:col-span-6 rounded-xl bg-white border border-slate-200 p-6 flex flex-col justify-between space-y-5"
          >
            <div className="space-y-4">
              {mode === 'text' ? (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="dlp-text-input"
                      className="text-sm font-semibold text-slate-900"
                    >
                      Source Text Payload
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setTextInput(SAMPLE_SENSITIVE);
                          setErrorMsg('');
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-teal-50 hover:bg-teal-100 text-teal-700 text-xs font-medium transition-colors"
                      >
                        <Sparkles className="h-3 w-3" />
                        Sample Secrets
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setTextInput(SAMPLE_CLEAN);
                          setErrorMsg('');
                        }}
                        className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium transition-colors"
                      >
                        Sample Clean
                      </button>
                    </div>
                  </div>

                  <textarea
                    id="dlp-text-input"
                    rows={11}
                    disabled={isScanning}
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder="Paste configuration files, logs, emails, or text snippets to scan..."
                    className="w-full rounded-xl border border-slate-300 bg-slate-50/50 p-4 font-mono text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-500/20 transition-all"
                  />
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>{textInput.length.toLocaleString()} / 200,000 characters</span>
                    {textInput && (
                      <button
                        type="button"
                        onClick={() => setTextInput('')}
                        className="text-slate-500 hover:text-slate-800"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </>
              ) : (
                <div className="space-y-3">
                  <span className="block text-sm font-semibold text-slate-900">
                    Upload Document for Inspection
                  </span>

                  <div
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      handleFileChange(e.dataTransfer.files?.[0]);
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    className="cursor-pointer rounded-xl border-2 border-dashed border-slate-300 hover:border-teal-500 bg-slate-50/70 hover:bg-teal-50/30 p-8 text-center transition-colors"
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept={ALLOWED_EXTENSIONS.join(',')}
                      className="hidden"
                      onChange={(e) => handleFileChange(e.target.files?.[0])}
                    />
                    <div className="mx-auto h-12 w-12 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center mb-3">
                      <Upload className="h-6 w-6 text-teal-600" />
                    </div>
                    <p className="text-sm font-semibold text-slate-800">
                      Click to browse or drag &amp; drop a file
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Supports .txt, .csv, .json, .env, .log, .md, .yml, .sql, .py, .js (max 5 MB)
                    </p>
                  </div>

                  {selectedFile && (
                    <div className="flex items-center justify-between rounded-lg border border-teal-200 bg-teal-50/60 px-4 py-2.5 text-sm">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileText className="h-4 w-4 text-teal-700 shrink-0" />
                        <span className="font-medium text-slate-900 truncate">
                          {selectedFile.name}
                        </span>
                        <span className="text-xs text-slate-500 shrink-0">
                          ({(selectedFile.size / 1024).toFixed(1)} KB)
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedFile(null)}
                        className="p-1 text-slate-500 hover:text-rose-600"
                        aria-label="Remove selected file"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={autoRedact}
                  onChange={(e) => setAutoRedact(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                />
                Auto-redact medium-risk detections
              </label>

              <button
                type="submit"
                disabled={isScanning}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-teal-600 hover:bg-teal-700 disabled:bg-teal-600/60 disabled:cursor-not-allowed text-white text-sm font-semibold shadow-xs transition-colors"
              >
                {isScanning ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Scanning...
                  </>
                ) : (
                  <>
                    <ScanSearch className="h-4 w-4" />
                    Run DLP Scan
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Results Panel */}
          <div className="lg:col-span-6 rounded-xl bg-white border border-slate-200 p-6 flex flex-col">
            {!scanResult ? (
              <div className="my-auto py-14 text-center space-y-3">
                <div className="mx-auto h-12 w-12 rounded-xl bg-slate-100 flex items-center justify-center">
                  <ShieldCheck className="h-6 w-6 text-slate-400" />
                </div>
                <h3 className="text-base font-semibold text-slate-900">Ready to Inspect</h3>
                <p className="text-sm text-slate-500 max-w-sm mx-auto">
                  Submit text or upload a file to view its risk score, detected threats, and
                  sanitized masked output.
                </p>
              </div>
            ) : (
              <div className="space-y-5">
                {/* Summary Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200">
                  <div className="flex items-center gap-3">
                    <div
                      className={`h-12 w-12 rounded-xl flex items-center justify-center font-bold text-lg ${
                        scanResult.riskScore >= 60
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : scanResult.riskScore >= 30
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-teal-50 text-teal-700 border border-teal-200'
                      }`}
                    >
                      {scanResult.riskScore}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">
                          Risk Score: {scanResult.riskScore}/100
                        </span>
                        <RiskBadge level={scanResult.riskLevel} />
                      </div>
                      <p className="text-xs text-slate-500 mt-1 flex items-center gap-2">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {scanResult.processingTimeMs} ms
                        </span>
                        <span>&bull;</span>
                        <span>{scanResult.findings.length} finding(s)</span>
                      </p>
                    </div>
                  </div>
                  <VerdictBadge verdict={scanResult.verdict} />
                </div>

                {/* Masked Output Preview */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Sanitized / Masked Output
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleCopyMasked}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700"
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
                      <button
                        type="button"
                        onClick={handleDownloadMasked}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Download
                      </button>
                      <button
                        type="button"
                        onClick={() => setShareModalOpen(true)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-teal-600 hover:bg-teal-700 text-xs font-semibold text-white"
                      >
                        <Share2 className="h-3.5 w-3.5" />
                        Share Link
                      </button>
                    </div>
                  </div>

                  <pre className="rounded-xl bg-navy-900 text-slate-100 p-4 font-mono text-xs overflow-x-auto max-h-56 leading-relaxed whitespace-pre-wrap break-words">
                    {scanResult.maskedText}
                  </pre>
                </div>

                {/* Content Hash */}
                <p className="text-[11px] font-mono text-slate-400 truncate">
                  SHA-256: {scanResult.contentHash}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Findings Table */}
        {scanResult && (
          <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-semibold text-slate-900">
                Detected Findings ({scanResult.findings.length})
              </h3>
              <span className="text-xs text-slate-500">
                Raw sensitive values are masked prior to storage
              </span>
            </div>

            {scanResult.findings.length === 0 ? (
              <div className="p-8 text-center text-sm text-slate-500">
                No sensitive patterns or high-entropy secrets were detected in this payload.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <th className="py-3 px-6">Rule ID</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Severity</th>
                      <th className="py-3 px-4">Masked Excerpt</th>
                      <th className="py-3 px-4">Confidence</th>
                      <th className="py-3 px-6 text-right">Line</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {scanResult.findings.map((finding, idx) => (
                      <tr key={`${finding.ruleId}-${idx}`} className="hover:bg-slate-50/70">
                        <td className="py-3 px-6 font-mono text-xs font-semibold text-slate-800">
                          {finding.ruleId}
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[11px]">
                            {finding.category}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <RiskBadge level={finding.severity} />
                        </td>
                        <td className="py-3 px-4 font-mono text-xs text-slate-700">
                          {finding.maskedMatch}
                        </td>
                        <td className="py-3 px-4 text-xs font-medium text-slate-600">
                          {finding.confidenceScore}%
                        </td>
                        <td className="py-3 px-6 text-right font-mono text-xs text-slate-500">
                          L{finding.location?.line || 1}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
      {shareModalOpen && scanResult && (
        <CreateShareModal
          scan={scanResult}
          onClose={() => setShareModalOpen(false)}
        />
      )}
    </DashboardLayout>
  );
}
