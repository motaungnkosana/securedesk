import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Send } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import Badge from '../components/Badge';
import {
  STATUS_LABEL, STATUS_COLOR,
  PRIORITY_LABEL, PRIORITY_COLOR,
} from '../lib/constants';

const STATUSES = ['OPEN', 'IN_PROGRESS', 'ON_HOLD', 'RESOLVED', 'CLOSED'];

export default function TicketDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { hasRole } = useAuth();

  const [ticket,   setTicket]   = useState(null);
  const [comments, setComments] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');

  const [commentText,    setCommentText]    = useState('');
  const [visibility,     setVisibility]     = useState('PUBLIC');
  const [postingComment, setPostingComment] = useState(false);

  const [updatingStatus, setUpdatingStatus] = useState(false);

  const canManage = hasRole('ADMIN') || hasRole('AGENT');

  useEffect(() => {
    Promise.all([
      api.get(`/tickets/${id}`),
      api.get(`/tickets/${id}/comments`),
    ])
      .then(([t, c]) => { setTicket(t); setComments(c); })
      .catch(() => setError('Could not load ticket.'))
      .finally(() => setLoading(false));
  }, [id]);

  async function handleStatusChange(e) {
    setUpdatingStatus(true);
    try {
      const updated = await api.patch(`/tickets/${id}/status`, { status: e.target.value });
      setTicket(updated);
    } catch {
      // keep existing
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function handleAddComment(e) {
    e.preventDefault();
    if (!commentText.trim()) return;
    setPostingComment(true);
    try {
      const comment = await api.post(`/tickets/${id}/comments`, {
        content: commentText,
        visibility,
      });
      setComments((prev) => [...prev, comment]);
      setCommentText('');
    } catch {
      // silent
    } finally {
      setPostingComment(false);
    }
  }

  if (loading) return <p className="text-sm text-slate-400 py-10 text-center">Loading…</p>;
  if (error)   return <p className="text-sm text-red-500 py-10 text-center">{error}</p>;
  if (!ticket) return null;

  return (
    <div className="max-w-3xl space-y-5">
      {/* Back */}
      <button
        onClick={() => navigate('/tickets')}
        className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition-colors"
      >
        <ArrowLeft size={15} /> Back to tickets
      </button>

      {/* Ticket header */}
      <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs text-slate-400 font-mono mb-1">#{ticket.ticketNumber}</p>
            <h1 className="text-lg font-semibold text-slate-800">{ticket.title}</h1>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Badge label={PRIORITY_LABEL[ticket.priority]} colorClass={PRIORITY_COLOR[ticket.priority]} />
            <Badge label={STATUS_LABEL[ticket.status]}     colorClass={STATUS_COLOR[ticket.status]} />
          </div>
        </div>

        <p className="text-sm text-slate-600 whitespace-pre-wrap">{ticket.description}</p>

        {/* Metadata grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2 border-t border-slate-100">
          <MetaItem label="Category"    value={ticket.category?.name ?? '—'} />
          <MetaItem
            label="Created by"
            value={ticket.createdBy
              ? `${ticket.createdBy.firstName} ${ticket.createdBy.lastName}`
              : '—'}
          />
          <MetaItem
            label="Assigned to"
            value={ticket.assignedTo
              ? `${ticket.assignedTo.firstName} ${ticket.assignedTo.lastName}`
              : 'Unassigned'}
          />
          <MetaItem
            label="Created"
            value={new Date(ticket.createdAt).toLocaleString()}
          />
        </div>

        {/* Status change (agents/admins only) */}
        {canManage && (
          <div className="flex items-center gap-3 pt-2 border-t border-slate-100">
            <label className="text-sm font-medium text-slate-600">Change status</label>
            <select
              value={ticket.status}
              onChange={handleStatusChange}
              disabled={updatingStatus}
              className="text-sm border border-slate-300 rounded-lg px-3 py-1.5 bg-white
                         focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-60"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>{STATUS_LABEL[s]}</option>
              ))}
            </select>
            {updatingStatus && (
              <span className="text-xs text-slate-400">Saving…</span>
            )}
          </div>
        )}
      </div>

      {/* Comments */}
      <div className="bg-white rounded-xl border border-slate-200">
        <div className="px-5 py-4 border-b border-slate-100">
          <h2 className="text-sm font-semibold text-slate-700">
            Comments ({comments.length})
          </h2>
        </div>

        {comments.length === 0 && (
          <p className="text-sm text-slate-400 px-5 py-6 text-center">No comments yet.</p>
        )}

        <ul className="divide-y divide-slate-100">
          {comments.map((c) => (
            <li key={c.id} className="px-5 py-4">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-slate-700">
                  {c.author?.firstName} {c.author?.lastName}
                </span>
                <div className="flex items-center gap-2">
                  {c.visibility === 'INTERNAL' && (
                    <span className="text-xs bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full font-medium">
                      Internal
                    </span>
                  )}
                  <span className="text-xs text-slate-400">
                    {new Date(c.createdAt).toLocaleString()}
                  </span>
                </div>
              </div>
              <p className="text-sm text-slate-600 whitespace-pre-wrap">{c.content}</p>
            </li>
          ))}
        </ul>

        {/* Add comment */}
        <div className="px-5 py-4 border-t border-slate-100">
          <form onSubmit={handleAddComment} className="space-y-3">
            <textarea
              rows={3}
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Write a comment…"
              className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm
                         focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <div className="flex items-center justify-between">
              {canManage ? (
                <div className="flex items-center gap-2">
                  <label className="text-xs text-slate-500 font-medium">Visibility</label>
                  <select
                    value={visibility}
                    onChange={(e) => setVisibility(e.target.value)}
                    className="text-xs border border-slate-300 rounded-md px-2 py-1 bg-white
                               focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  >
                    <option value="PUBLIC">Public</option>
                    <option value="INTERNAL">Internal</option>
                  </select>
                </div>
              ) : (
                <span />
              )}
              <button
                type="submit"
                disabled={postingComment || !commentText.trim()}
                className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700
                           disabled:opacity-60 text-white text-sm font-medium
                           px-4 py-2 rounded-lg transition-colors"
              >
                <Send size={13} />
                {postingComment ? 'Posting…' : 'Post'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

function MetaItem({ label, value }) {
  return (
    <div>
      <p className="text-xs text-slate-400 font-medium uppercase tracking-wide">{label}</p>
      <p className="text-sm text-slate-700 mt-0.5">{value}</p>
    </div>
  );
}
