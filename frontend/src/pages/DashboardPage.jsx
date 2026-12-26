import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Ticket, Clock, CheckCircle, AlertCircle, TrendingUp } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import Badge from '../components/Badge';
import { STATUS_LABEL, STATUS_COLOR, PRIORITY_COLOR, PRIORITY_LABEL } from '../lib/constants';

function StatCard({ icon: Icon, label, value, colorClass }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 flex items-center gap-4">
      <div className={`p-3 rounded-lg ${colorClass}`}>
        <Icon size={20} />
      </div>
      <div>
        <p className="text-sm text-slate-500">{label}</p>
        <p className="text-2xl font-semibold text-slate-800">{value}</p>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    api.get('/tickets')
      .then(setTickets)
      .catch(() => setError('Could not load tickets.'))
      .finally(() => setLoading(false));
  }, []);

  const counts = tickets.reduce(
    (acc, t) => {
      acc[t.status] = (acc[t.status] ?? 0) + 1;
      return acc;
    },
    {}
  );

  const recent = [...tickets]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-semibold text-slate-800">
          Welcome back, {user?.firstName}
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Here's what's happening today.
        </p>
      </div>

      {/* Stats */}
      {!loading && !error && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon={Ticket}
            label="Open"
            value={counts.OPEN ?? 0}
            colorClass="bg-blue-50 text-blue-600"
          />
          <StatCard
            icon={TrendingUp}
            label="In Progress"
            value={counts.IN_PROGRESS ?? 0}
            colorClass="bg-yellow-50 text-yellow-600"
          />
          <StatCard
            icon={Clock}
            label="On Hold"
            value={counts.ON_HOLD ?? 0}
            colorClass="bg-orange-50 text-orange-600"
          />
          <StatCard
            icon={CheckCircle}
            label="Resolved"
            value={(counts.RESOLVED ?? 0) + (counts.CLOSED ?? 0)}
            colorClass="bg-green-50 text-green-600"
          />
        </div>
      )}

      {/* Recent tickets */}
      <div className="bg-white rounded-xl border border-slate-200">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <h2 className="text-sm font-semibold text-slate-700">Recent Tickets</h2>
          <Link
            to="/tickets"
            className="text-xs text-indigo-600 hover:underline font-medium"
          >
            View all
          </Link>
        </div>

        {loading && (
          <p className="text-sm text-slate-400 px-5 py-8 text-center">Loading…</p>
        )}
        {error && (
          <p className="text-sm text-red-500 px-5 py-8 text-center">{error}</p>
        )}

        {!loading && !error && recent.length === 0 && (
          <p className="text-sm text-slate-400 px-5 py-8 text-center">
            No tickets yet.{' '}
            <Link to="/tickets/new" className="text-indigo-600 hover:underline">
              Create one
            </Link>
          </p>
        )}

        {!loading && !error && recent.length > 0 && (
          <ul className="divide-y divide-slate-100">
            {recent.map((t) => (
              <li key={t.id}>
                <Link
                  to={`/tickets/${t.id}`}
                  className="flex items-center justify-between px-5 py-3 hover:bg-slate-50 transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-800 truncate">
                      <span className="text-slate-400 mr-2">#{t.ticketNumber}</span>
                      {t.title}
                    </p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {t.category?.name} · {new Date(t.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 ml-4 shrink-0">
                    <Badge
                      label={PRIORITY_LABEL[t.priority]}
                      colorClass={PRIORITY_COLOR[t.priority]}
                    />
                    <Badge
                      label={STATUS_LABEL[t.status]}
                      colorClass={STATUS_COLOR[t.status]}
                    />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
