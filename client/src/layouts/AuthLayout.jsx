import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, EyeOff, ArrowLeft, CheckCircle2 } from 'lucide-react';

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen grid lg:grid-cols-12 bg-white">
      {/* Left Brand / Security Context Panel (Dark Navy + Teal) */}
      <aside className="hidden lg:flex lg:col-span-5 bg-navy-900 text-white flex-col justify-between p-10 relative overflow-hidden">
        {/* Subtle decorative radial accent */}
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-80 w-80 rounded-full bg-teal-500/15 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-teal-600/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10">
          <Link to="/" className="inline-flex items-center gap-2.5 group">
            <div className="h-10 w-10 rounded-xl bg-teal-500/15 border border-teal-400/30 flex items-center justify-center">
              <ShieldCheck className="h-6 w-6 text-teal-400" />
            </div>
            <div>
              <span className="text-xl font-bold tracking-tight text-white">SecureShare</span>
              <span className="block text-[11px] font-medium uppercase tracking-widest text-teal-400">
                Intelligent DLP
              </span>
            </div>
          </Link>

          <div className="mt-14 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-navy-800 border border-navy-700 px-3 py-1 text-xs font-medium text-teal-300">
              <span className="h-1.5 w-1.5 rounded-full bg-teal-400" />
              Zero Plaintext Secret Storage
            </div>
            <h2 className="text-3xl font-bold leading-tight tracking-tight">
              Stop sensitive data leaks before they happen.
            </h2>
            <p className="text-slate-300 text-sm leading-relaxed max-w-md">
              Inspect text and documents with multi-layer regex, Luhn checksums, and Shannon
              entropy analysis—then auto-redact secrets for safe collaboration.
            </p>
          </div>

          <div className="mt-10 space-y-4">
            {[
              {
                icon: Lock,
                title: 'Multi-Layer Threat Detection',
                desc: 'Detects PII, financial cards, API tokens, and private keys.',
              },
              {
                icon: EyeOff,
                title: 'Automated Redaction Engine',
                desc: 'Generates sanitized outputs and time-bound SecureShare links.',
              },
              {
                icon: CheckCircle2,
                title: 'Full Audit & Compliance Trail',
                desc: 'Every policy violation is logged for real-time security triage.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 rounded-xl bg-navy-800/70 border border-navy-700/80 p-3.5"
                >
                  <div className="mt-0.5 h-8 w-8 shrink-0 rounded-lg bg-teal-500/15 flex items-center justify-center">
                    <Icon className="h-4 w-4 text-teal-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative z-10 pt-8 border-t border-navy-800 flex items-center justify-between text-xs text-slate-400">
          <span>SecureShare DLP Platform</span>
          <span className="font-mono text-teal-400/90">TLS • RBAC • SHA-256</span>
        </div>
      </aside>

      {/* Right Form Panel (White Background) */}
      <main className="lg:col-span-7 flex flex-col justify-between px-6 py-8 sm:px-12 lg:px-16 bg-white">
        <div className="flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-teal-700 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>

          <Link to="/" className="lg:hidden inline-flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-teal-600" />
            <span className="font-bold text-slate-900">SecureShare</span>
          </Link>
        </div>

        <div className="w-full max-w-md mx-auto my-auto py-8">
          <div className="mb-7">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
              {title}
            </h1>
            <p className="mt-2 text-sm text-slate-600">{subtitle}</p>
          </div>

          {children}
        </div>

        <p className="text-center text-xs text-slate-400">
          Protected by SecureShare Policy Engine &bull; Demo UI Preview Mode
        </p>
      </main>
    </div>
  );
}
