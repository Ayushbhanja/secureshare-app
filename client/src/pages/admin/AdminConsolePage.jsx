import { useCallback, useEffect, useState } from 'react';
import {
  Users,
  ShieldAlert,
  Search,
  Loader2,
  UserX,
  UserCheck,
  Shield,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import DashboardLayout from '../../layouts/DashboardLayout';
import { useAuth } from '../../hooks/useAuth';
import { adminService } from '../../services/adminService';
import { extractApiError } from '../../services/apiClient';

function SeverityBadge({ severity }) {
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

export default function AdminConsolePage() {
  const { user: currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('users'); // 'users' | 'events'

  const [users, setUsers] = useState([]);
  const [userSearch, setUserSearch] = useState('');
  const [usersLoading, setUsersLoading] = useState(true);

  const [events, setEvents] = useState([]);
  const [eventFilter, setEventFilter] = useState('');
  const [eventsLoading, setEventsLoading] = useState(true);

  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const loadUsers = useCallback(async () => {
    setUsersLoading(true);
    setErrorMsg('');
    try {
      const params = { page: 1, limit: 30 };
      if (userSearch.trim()) params.search = userSearch.trim();
      const res = await adminService.listUsers(params);
      setUsers(res.items || []);
    } catch (error) {
      setErrorMsg(extractApiError(error, 'Failed to load organization users.').message);
    } finally {
      setUsersLoading(false);
    }
  }, [userSearch]);

  const loadEvents = useCallback(async () => {
    setEventsLoading(true);
    setErrorMsg('');
    try {
      const params = { page: 1, limit: 30 };
      if (eventFilter) params.resolutionStatus = eventFilter;
      const res = await adminService.listEvents(params);
      setEvents(res.items || []);
    } catch (error) {
      setErrorMsg(extractApiError(error, 'Failed to load security events.').message);
    } finally {
      setEventsLoading(false);
    }
  }, [eventFilter]);

  useEffect(() => {
    if (activeTab === 'users') loadUsers();
    else loadEvents();
  }, [activeTab, loadUsers, loadEvents]);

  const handleToggleStatus = async (targetUser) => {
    setStatusMsg('');
    setErrorMsg('');
    const nextStatus = targetUser.status === 'active' ? 'suspended' : 'active';
    try {
      await adminService.updateUserStatus(targetUser._id, nextStatus);
      setStatusMsg(`Updated ${targetUser.email} to ${nextStatus}.`);
      loadUsers();
    } catch (error) {
      setErrorMsg(extractApiError(error, 'Failed to update user status.').message);
    }
  };

  const handleToggleRole = async (targetUser) => {
    setStatusMsg('');
    setErrorMsg('');
    const nextRole = targetUser.role === 'admin' ? 'user' : 'admin';
    try {
      await adminService.updateUserRole(targetUser._id, nextRole);
      setStatusMsg(`Updated ${targetUser.email} role to ${nextRole}.`);
      loadUsers();
    } catch (error) {
      setErrorMsg(extractApiError(error, 'Failed to update user role.').message);
    }
  };

  const handleUpdateEvent = async (eventId, resolutionStatus) => {
    setStatusMsg('');
    setErrorMsg('');
    try {
      await adminService.updateEventResolution(eventId, { resolutionStatus });
      setStatusMsg(`Security event marked as ${resolutionStatus}.`);
      loadEvents();
    } catch (error) {
      setErrorMsg(extractApiError(error, 'Failed to update security event.').message);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">
              Admin Security Console
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Manage RBAC access, account status, and org-wide DLP security incident triage.
            </p>
          </div>

          <div className="inline-flex rounded-lg border border-slate-200 bg-white p-1 self-start">
            <button
              type="button"
              onClick={() => setActiveTab('users')}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                activeTab === 'users'
                  ? 'bg-navy-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              Users &amp; RBAC
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('events')}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                activeTab === 'events'
                  ? 'bg-navy-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldAlert className="h-3.5 w-3.5" />
              Incident Triage
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 shrink-0 text-rose-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        {statusMsg && (
          <div className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-800 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-teal-600" />
            <span>{statusMsg}</span>
          </div>
        )}

        {activeTab === 'users' ? (
          <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="relative w-full sm:w-72">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search name, email, department..."
                  className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-teal-600"
                />
              </div>
              <button
                type="button"
                onClick={loadUsers}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 self-start"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Refresh
              </button>
            </div>

            {usersLoading ? (
              <div className="p-12 flex justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-teal-600" />
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                      <th className="py-3 px-6">Member</th>
                      <th className="py-3 px-4">Department</th>
                      <th className="py-3 px-4">Role</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Scans</th>
                      <th className="py-3 px-6 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {users.map((u) => {
                      const isSelf = String(u._id) === String(currentUser?._id);
                      return (
                        <tr key={u._id} className="hover:bg-slate-50/70">
                          <td className="py-3.5 px-6">
                            <p className="font-semibold text-slate-900">{u.fullName}</p>
                            <p className="text-xs text-slate-500">{u.email}</p>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-600">{u.department}</td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[11px] font-semibold uppercase border ${
                                u.role === 'admin'
                                  ? 'bg-navy-900 text-white border-navy-900'
                                  : 'bg-slate-100 text-slate-700 border-slate-200'
                              }`}
                            >
                              {u.role}
                            </span>
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[11px] font-semibold uppercase border ${
                                u.status === 'active'
                                  ? 'bg-teal-50 text-teal-700 border-teal-200'
                                  : 'bg-rose-50 text-rose-700 border-rose-200'
                              }`}
                            >
                              {u.status}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 text-xs font-medium text-slate-700">
                            {u.scanCount ?? 0}
                          </td>
                          <td className="py-3.5 px-6 text-right">
                            {isSelf ? (
                              <span className="text-[11px] text-slate-400 font-medium">
                                Current Admin
                              </span>
                            ) : (
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleToggleRole(u)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700"
                                >
                                  <Shield className="h-3.5 w-3.5" />
                                  {u.role === 'admin' ? 'Demote' : 'Make Admin'}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleToggleStatus(u)}
                                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium border ${
                                    u.status === 'active'
                                      ? 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100'
                                      : 'border-teal-200 bg-teal-50 text-teal-700 hover:bg-teal-100'
                                  }`}
                                >
                                  {u.status === 'active' ? (
                                    <>
                                      <UserX className="h-3.5 w-3.5" />
                                      Suspend
                                    </>
                                  ) : (
                                    <>
                                      <UserCheck className="h-3.5 w-3.5" />
                                      Activate
                                    </>
                                  )}
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : (
          <div className="rounded-xl bg-white border border-slate-200 overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
              <select
                value={eventFilter}
                onChange={(e) => setEventFilter(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700"
              >
                <option value="">All Statuses</option>
                <option value="open">Open</option>
                <option value="investigating">Investigating</option>
                <option value="resolved">Resolved</option>
                <option value="false_positive">False Positive</option>
              </select>

              <button
                type="button"
                onClick={loadEvents}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Refresh
              </button>
            </div>

            {eventsLoading ? (
              <div className="p-12 flex justify-center">
                <Loader2 className="h-6 w-6 animate-spin text-teal-600" />
              </div>
            ) : events.length === 0 ? (
              <div className="p-12 text-center text-sm text-slate-500">
                No security events match this filter.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {events.map((ev) => (
                  <div
                    key={ev._id}
                    className="p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 hover:bg-slate-50/70"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <SeverityBadge severity={ev.severity} />
                        <span className="font-mono text-xs font-semibold text-slate-800">
                          {ev.eventType}
                        </span>
                        <span className="text-xs text-slate-500">by {ev.actorEmail}</span>
                      </div>
                      <p className="text-sm text-slate-700">{ev.summary}</p>
                      <p className="text-xs text-slate-400">
                        {new Date(ev.createdAt).toLocaleString()} &bull; IP: {ev.ipAddress}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={ev.resolutionStatus}
                        onChange={(e) => handleUpdateEvent(ev._id, e.target.value)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 focus:outline-none focus:border-teal-600"
                      >
                        <option value="open">Open</option>
                        <option value="investigating">Investigating</option>
                        <option value="resolved">Resolved</option>
                        <option value="false_positive">False Positive</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
