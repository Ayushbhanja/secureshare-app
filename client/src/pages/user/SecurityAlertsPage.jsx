import { useCallback, useEffect, useState } from 'react';
import { ShieldAlert, Loader2, CheckCircle2, RefreshCw } from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { dashboardService } from '../../services/dashboardService';
import { extractApiError } from '../../services/apiClient';

function SeverityPill({ severity }) {
  const styles = {
    critical: 'bg-rose-50 text-rose-700 border-rose-200',
    high: 'bg-orange-50 text-orange-700 border-orange-200',
    medium: 'bg-amber-50 text-amber-700 border-amber-200',
    low: 'bg-sky-50 text-sky-700 border-sky-200',
    info: 'bg-slate-100 text-slate-700 border-slate-200',
  };
  return (
    <span
      className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase border ${
        styles[severity] || styles.info
      }`}
    >
      {severity}
    </span>
  );
}

export default function SecurityAlertsPage() {
  const [alerts, setAlerts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  const loadAlerts = useCallback(async () => {
    setIsLoading(true);
    setErrorMsg('');
    try {
      const data = await dashboardService.getRecentAlerts({ limit: 25 });
      setAlerts(data || []);
    } catch (error) {
      setErrorMsg(extractApiError(error, 'Failed to load security alerts.').message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAlerts();
  }, [loadAlerts]);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Security Alerts
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Immutable SecurityEvent audit log for flagged and blocked scans
            </p>
          </div>
          <button
            type="button"
            onClick={loadAlerts}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        </div>

        {errorMsg && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            <ShieldAlert className="h-4 w-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        <div className="rounded-xl bg-white border border-slate-200 divide-y divide-slate-100">
          {isLoading ? (
            <div className="p-12 flex flex-col items-center gap-2 text-sm text-slate-500">
              <Loader2 className="h-6 w-6 animate-spin text-teal-600" />
              Loading security events...
            </div>
          ) : alerts.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <CheckCircle2 className="h-8 w-8 text-teal-600 mx-auto" />
              <p className="text-sm font-semibold text-slate-800">No security alerts recorded</p>
              <p className="text-xs text-slate-500">
                High-risk or blocked DLP scan violations will appear here automatically.
              </p>
            </div>
          ) : (
            alerts.map((event) => (
              <div
                key={event._id}
                className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 hover:bg-slate-50/70"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <SeverityPill severity={event.severity} />
                    <span className="font-mono text-xs font-semibold text-slate-800">
                      {event.eventType}
                    </span>
                  </div>
                  <p className="text-sm text-slate-700">{event.summary}</p>
                </div>
                <div className="text-xs text-slate-400 shrink-0 sm:text-right">
                  <p>{new Date(event.createdAt).toLocaleString()}</p>
                  <p className="mt-0.5 capitalize font-medium text-slate-500">
                    Status: {event.resolutionStatus}
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
