import { Link } from 'react-router-dom';
import { ArrowLeft, Layers } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';

export default function PlaceholderModulePage({ title, description }) {
  return (
    <DashboardLayout>
      <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center max-w-2xl mx-auto mt-8">
        <div className="mx-auto h-12 w-12 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center mb-4">
          <Layers className="h-6 w-6 text-teal-600" />
        </div>
        <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider bg-slate-100 text-slate-600">
          Upcoming Phase
        </span>
        <h2 className="mt-3 text-xl font-bold text-slate-900">{title}</h2>
        <p className="mt-2 text-sm text-slate-600">{description}</p>
        <div className="mt-6">
          <Link
            to="/dashboard"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-navy-900 hover:bg-navy-800 text-white text-sm font-medium transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Return to Overview
          </Link>
        </div>
      </div>
    </DashboardLayout>
  );
}
