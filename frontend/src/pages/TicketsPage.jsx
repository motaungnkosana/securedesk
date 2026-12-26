import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Search } from 'lucide-react';
import { api } from '../lib/api';
import Badge from '../components/Badge';
import {
  STATUS_LABEL, STATUS_COLOR,
  PRIORITY_LABEL, PRIORITY_COLOR,
} from '../lib/constants';

const STATUSES  = ['', 'OPEN', 'IN_PROGRESS', 'ON_HOLD', 'RESOLVED', 'CLOSED'];
const PRIORITIES = ['', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

export default function TicketsPage() {
  const [tickets,  setTickets]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');
  const [search,   setSearch]   = useState('');
  const [status,   setStatus]   = useState('');
  const [priority, setPriority] = useState('');

  useEffect(() => {
    api.get('/tickets')
      .then(setTickets)
      .catch(() => setError('Could not load tickets.'))
      .finally(() => setLoading(false));
  }, []);

  const filtered = tickets.filter((t) => {
    const q = search.toLowerCase();
    const matchSearch =
      !q ||
      t.title.toLowerCase().includes(q) ||
      String(t.ticketNumber).includes(q);
    return (
      matchSearch &&
      (!status   || t.status   === status) &&
      (!priority || t.priority === priority)
    );
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-slate-800">Tickets</h1>
        <Link
          to="/tickets/new"
          className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700
                     text-white text-sm font-medium px-3 py-2 rounded-lg transition-colors"
        >
          <PlusCircle size={15} /> New Ticket
        </Link>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search by title or #"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg
                       focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
          />
        </div>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white
                     focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">All Statuses</option>
          {STATUSES.filter(Boolean).map((s) => (
            <option key={s} value={s}>{STATUS_LABEL[s]}</option>
          ))}
        </select>

        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white
                     focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="">All Priorities</option>
          {PRIORITIES.filter(Boolean).map((p) => (
            <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {loading && (
          <p className="text-sm text-slate-400 px-5 py-10 text-center">Loading…</p>
        )}
        {error && (
          <p className="text-sm text-red-500 px-5 py-10 text-center">{error}</p>
        )}

        {!loading && !error && filtered.length === 0 && (
          <p className="text-sm text-slate-400 px-5 py-10 text-center">
            No tickets match your filters.
          </p>
        )}

        {!loading && !error && filtered.length > 0 && (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 border-b border-slate-200">
              <tr>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide w-16">#</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Title</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden md:table-cell">Category</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Priority</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden lg:table-cell">Assigned To</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wide hidden lg:table-cell">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3 text-slate-400 font-mono text-xs">{t.ticketNumber}</td>
                  <td className="px-4 py-3">
                    <Link
                      to={`/tickets/${t.id}`}
                      className="font-medium text-slate-800 hover:text-indigo-600 transition-colors"
                    >
                      {t.title}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-slate-500 hidden md:table-cell">
                    {t.category?.name ?? '—'}
                  </td>
                  <td className="px-4 py-3">
                    <Badge label={PRIORITY_LABEL[t.priority]} colorClass={PRIORITY_COLOR[t.priority]} />
                  </td>
                  <td className="px-4 py-3">
                    <Badge label={STATUS_LABEL[t.status]} colorClass={STATUS_COLOR[t.status]} />
                  </td>
                  <td className="px-4 py-3 text-slate-500 hidden lg:table-cell">
                    {t.assignedTo
                      ? `${t.assignedTo.firstName} ${t.assignedTo.lastName}`
                      : <span className="text-slate-300">Unassigned</span>}
                  </td>
                  <td className="px-4 py-3 text-slate-400 hidden lg:table-cell">
                    {new Date(t.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
