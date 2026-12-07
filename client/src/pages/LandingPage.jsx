import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  ArrowRight,
  ScanSearch,
  Cpu,
  EyeOff,
  Share2,
  ShieldAlert,
  FileCheck2,
  Lock,
  CheckCircle2,
  Sparkles,
  Terminal,
} from 'lucide-react';

const FEATURES = [
  {
    icon: ScanSearch,
    title: 'Multi-Layer Pattern & Luhn Engine',
    description:
      'Detects Aadhaar, PAN, SSN, emails, and credit cards validated with Luhn checksums to eliminate random-number false positives.',
  },
  {
    icon: Cpu,
    title: 'Shannon Entropy Secret Detection',
    description:
      'Identifies unknown API tokens, bearer keys, and hardcoded secrets that traditional fixed regex rules miss.',
  },
  {
    icon: EyeOff,
    title: 'Automated Content Redaction',
    description:
      'Masks sensitive spans with category-aware placeholders so teams can collaborate without exposing raw credentials.',
  },
  {
    icon: Share2,
    title: 'Time-Bound SecureShare Links',
    description:
      'Generate expiring, audit-tracked share links strictly from sanitized content—never from unredacted high-risk payloads.',
  },
  {
    icon: ShieldAlert,
    title: 'SIEM-Style Security Event Triage',
    description:
      'Every blocked violation and high-risk upload triggers an immutable SecurityEvent for rapid analyst investigation.',
  },
  {
    icon: FileCheck2,
    title: 'Zero Plaintext Secret Storage',
    description:
      'Original secrets are never written to MongoDB. Only SHA-256 content hashes, masked snippets, and offsets are stored.',
  },
];

const PIPELINE_STEPS = [
  {
    step: '01',
    title: 'Ingest Text or Documents',
    desc: 'Paste text snippets or upload .txt, .json, .csv, .env, .pdf, and .docx files through strict MIME and size guards.',
  },
  {
    step: '02',
    title: 'Score Context & Entropy',
    desc: 'Combine regex matches, keyword proximity, and Shannon entropy into an explainable 0–100 risk score and policy verdict.',
  },
  {
    step: '03',
    title: 'Auto-Redact & Share Safely',
    desc: 'Block critical leaks automatically or issue a sanitized SecureShare link with full audit logging.',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Top Marketing Navbar */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-lg bg-navy-900 flex items-center justify-center shadow-xs">
              <ShieldCheck className="h-5 w-5 text-teal-400" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-navy-900">SecureShare</span>
              <span className="hidden sm:inline-block ml-2 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider rounded-full bg-teal-50 text-teal-700 border border-teal-200">
                DLP
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-teal-600 transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="hover:text-teal-600 transition-colors">
              How It Works
            </a>
            <Link to="/dashboard" className="hover:text-teal-600 transition-colors">
              Dashboard Preview
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="px-3.5 py-2 text-sm font-medium text-slate-700 hover:text-navy-900 transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold shadow-xs transition-colors"
            >
              Get Started
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-b from-slate-50/70 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-teal-50 border border-teal-200 px-3.5 py-1 text-xs font-semibold text-teal-700">
                <Sparkles className="h-3.5 w-3.5 text-teal-600" />
                Intelligent Data Loss Prevention Platform
              </div>

              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-navy-900 leading-[1.12]">
                Detect, Redact &amp; Share Sensitive Data{' '}
                <span className="text-teal-600">Without Risk.</span>
              </h1>

              <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
                SecureShare inspects outgoing text and documents in real time—catching PII,
                financial records, and leaked API secrets before they leave your organization.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm shadow-sm transition-colors"
                >
                  Get Started Free
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm transition-colors"
                >
                  View Dashboard UI
                </Link>
              </div>

              <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-teal-600" />
                  Luhn &amp; Regex Verified
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-teal-600" />
                  Shannon Entropy Engine
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-teal-600" />
                  Zero Plaintext Storage
                </span>
              </div>
            </div>

            {/* Right Interactive-Style DLP Inspection Mockup */}
            <div className="lg:col-span-6">
              <div className="rounded-2xl bg-navy-900 p-5 sm:p-6 shadow-xl border border-navy-800 text-slate-200">
                <div className="flex items-center justify-between pb-4 border-b border-navy-800">
                  <div className="flex items-center gap-2">
                    <Terminal className="h-4 w-4 text-teal-400" />
                    <span className="text-xs font-semibold tracking-wide uppercase text-slate-300">
                      Live DLP Inspection Preview
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/15 border border-rose-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-rose-300">
                    Risk Score: 86/100 • Blocked
                  </span>
                </div>

                {/* Sample Scanned Payload */}
                <div className="mt-4 rounded-xl bg-navy-950/80 border border-navy-800 p-4 font-mono text-xs space-y-2">
                  <p className="text-slate-400">// Outgoing snippet: deployment-notes.env</p>
                  <p className="text-slate-200">
                    AWS_ACCESS_KEY_ID=
                    <span className="bg-rose-500/20 text-rose-300 px-1.5 py-0.5 rounded">
                      [REDACTED:CREDENTIALS]
                    </span>
                  </p>
                  <p className="text-slate-200">
                    BILLING_CARD=
                    <span className="bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded">
                      4111-****-****-1111
                    </span>
                  </p>
                  <p className="text-slate-200">
                    USER_AADHAAR=
                    <span className="bg-teal-500/20 text-teal-300 px-1.5 py-0.5 rounded">
                      [REDACTED:PII]
                    </span>
                  </p>
                </div>

                {/* Findings Summary Chips */}
                <div className="mt-4 grid grid-cols-3 gap-3">
                  <div className="rounded-lg bg-navy-800/80 border border-navy-700 p-3">
                    <p className="text-[11px] text-slate-400">Findings</p>
                    <p className="text-lg font-bold text-white mt-0.5">3 Matches</p>
                  </div>
                  <div className="rounded-lg bg-navy-800/80 border border-navy-700 p-3">
                    <p className="text-[11px] text-slate-400">Entropy</p>
                    <p className="text-lg font-bold text-teal-400 mt-0.5">4.82 bits</p>
                  </div>
                  <div className="rounded-lg bg-navy-800/80 border border-navy-700 p-3">
                    <p className="text-[11px] text-slate-400">Action</p>
                    <p className="text-lg font-bold text-white mt-0.5">Auto-Redacted</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-14">
            <span className="text-xs font-semibold uppercase tracking-widest text-teal-600">
              Core Capabilities
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-navy-900">
              Built for Modern Data Security Teams
            </h2>
            <p className="mt-3 text-slate-600 text-sm sm:text-base">
              Every scan combines deterministic validation, statistical entropy, and policy-driven
              redaction in milliseconds.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="rounded-xl border border-slate-200 bg-white p-6 hover:border-teal-300 hover:shadow-md transition-all"
                >
                  <div className="h-11 w-11 rounded-lg bg-teal-50 border border-teal-100 flex items-center justify-center mb-4">
                    <Icon className="h-5 w-5 text-teal-600" />
                  </div>
                  <h3 className="text-base font-semibold text-navy-900">{feature.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-slate-50 border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center mb-14">
            <span className="text-xs font-semibold uppercase tracking-widest text-teal-600">
              Inspection Pipeline
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-navy-900">
              How SecureShare Protects Every Payload
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {PIPELINE_STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-xl bg-white border border-slate-200 p-6 relative"
              >
                <span className="font-mono text-xs font-bold text-teal-700 bg-teal-50 border border-teal-200 px-2.5 py-1 rounded-md">
                  STEP {item.step}
                </span>
                <h3 className="mt-4 text-lg font-semibold text-navy-900">{item.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="py-16 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-navy-900 px-6 py-12 sm:px-12 flex flex-col md:flex-row items-center justify-between gap-8 text-white">
            <div className="space-y-2 text-center md:text-left">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-teal-400">
                <Lock className="h-3.5 w-3.5" />
                Ready to Secure Your Workflow?
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Start scanning sensitive documents today.
              </h2>
              <p className="text-sm text-slate-300 max-w-lg">
                Create an account or jump straight into the dashboard UI preview to explore the
                SecureShare console.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                to="/register"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-teal-600 hover:bg-teal-500 text-white font-semibold text-sm transition-colors"
              >
                Get Started
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="px-5 py-3 rounded-lg border border-navy-600 hover:bg-navy-800 text-slate-200 font-semibold text-sm transition-colors"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-teal-600" />
            <span className="font-semibold text-slate-700">SecureShare DLP</span>
            <span>&bull; Intelligent Data Loss Prevention System</span>
          </div>
          <div className="flex items-center gap-5">
            <Link to="/login" className="hover:text-teal-600">
              Sign In
            </Link>
            <Link to="/register" className="hover:text-teal-600">
              Register
            </Link>
            <Link to="/dashboard" className="hover:text-teal-600">
              Dashboard
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
