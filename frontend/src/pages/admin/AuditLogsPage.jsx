import React, { useState, useEffect } from 'react';
import { FileText, ShieldCheck, Search, Filter, Clock, User } from 'lucide-react';
import api from '../../services/api';
import Sidebar from '../../components/common/Sidebar';

const AuditLogsPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    const fetchAudit = async () => {
      try {
        setLoading(true);
        const res = await api.get('/reports/audit-logs');
        if (res.data.success) {
          setLogs(res.data.logs);
        }
      } catch (err) {
        console.error('Failed to load audit logs:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAudit();
  }, []);

  const filteredLogs = logs.filter((log) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      log.action.toLowerCase().includes(q) ||
      log.details.toLowerCase().includes(q) ||
      log.performedByName.toLowerCase().includes(q) ||
      log.entityId.toLowerCase().includes(q)
    );
  });

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-80px)] bg-slate-50">
      <Sidebar />

      <main className="flex-1 p-6 sm:p-8 space-y-6 overflow-y-auto">
        <div className="border-b border-slate-200 pb-5">
          <span className="text-xs font-extrabold text-brand-600 uppercase tracking-widest">
            Security & Governance (FR-08)
          </span>
          <h1 className="text-3xl font-black text-slate-900 mt-1">
            System Audit Activity Logs
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Immutable log trail capturing sensitive order status changes, price adjustments, driver assignments, and refunds.
          </p>
        </div>

        {/* Search */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search audit trail by action or user..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <p className="text-xs font-bold text-slate-500">
            Total Audit Records: <strong className="text-slate-900">{logs.length}</strong>
          </p>
        </div>

        {/* Logs Table */}
        <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-[11px] font-extrabold text-slate-500 uppercase tracking-wider border-b border-slate-100">
                  <th className="py-3 px-6">Timestamp</th>
                  <th className="py-3 px-6">Action Event</th>
                  <th className="py-3 px-6">Entity Target</th>
                  <th className="py-3 px-6">Actor (User & Role)</th>
                  <th className="py-3 px-6">Event Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                {loading ? (
                  <tr>
                    <td colSpan="5" className="py-12 text-center text-slate-400">
                      Loading audit records...
                    </td>
                  </tr>
                ) : filteredLogs.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-12 text-center text-slate-400">
                      No audit activity matching your filter.
                    </td>
                  </tr>
                ) : (
                  filteredLogs.map((log) => (
                    <tr key={log._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-6 whitespace-nowrap text-slate-500 text-[11px]">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="py-3.5 px-6 font-mono font-bold text-slate-900">
                        <span className="bg-slate-100 text-slate-800 px-2 py-0.5 rounded text-[11px]">
                          {log.action}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 font-semibold text-slate-700">
                        {log.entityType} ({log.entityId})
                      </td>
                      <td className="py-3.5 px-6">
                        <p className="font-bold text-slate-900">{log.performedByName}</p>
                        <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                          {log.performedByRole}
                        </span>
                      </td>
                      <td className="py-3.5 px-6 text-slate-600 max-w-md">
                        {log.details}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
};

export default AuditLogsPage;
