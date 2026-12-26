import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';

const PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];

export default function CreateTicketPage() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    title:       '',
    description: '',
    priority:    'MEDIUM',
    categoryId:  '',
  });
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    api.get('/categories').then(setCategories).catch(() => {});
  }, []);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setFieldErrors((prev) => ({ ...prev, [e.target.name]: undefined }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setLoading(true);
    try {
      const ticket = await api.post('/tickets', {
        title:       form.title,
        description: form.description,
        priority:    form.priority,
        categoryId:  form.categoryId,
      });
      navigate(`/tickets/${ticket.id}`);
    } catch (err) {
      if (err.data?.fieldErrors) {
        const fe = {};
        err.data.fieldErrors.forEach(({ field, message }) => {
          fe[field] = message;
        });
        setFieldErrors(fe);
      } else {
        setError(err.data?.message ?? 'Something went wrong.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl space-y-5">
      <h1 className="text-xl font-semibold text-slate-800">New Ticket</h1>

      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
              {error}
            </div>
          )}

          {/* Title */}
          <Field label="Title" error={fieldErrors.title}>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              maxLength={200}
              placeholder="Brief summary of the issue"
              className={inputClass(fieldErrors.title)}
            />
          </Field>

          {/* Description */}
          <Field label="Description" error={fieldErrors.description}>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              required
              rows={5}
              placeholder="Describe the issue in detail…"
              className={inputClass(fieldErrors.description)}
            />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            {/* Category */}
            <Field label="Category" error={fieldErrors.categoryId}>
              <select
                name="categoryId"
                value={form.categoryId}
                onChange={handleChange}
                required
                className={inputClass(fieldErrors.categoryId)}
              >
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </Field>

            {/* Priority */}
            <Field label="Priority" error={fieldErrors.priority}>
              <select
                name="priority"
                value={form.priority}
                onChange={handleChange}
                className={inputClass(fieldErrors.priority)}
              >
                {PRIORITIES.map((p) => (
                  <option key={p} value={p}>{p.charAt(0) + p.slice(1).toLowerCase()}</option>
                ))}
              </select>
            </Field>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/tickets')}
              className="text-sm font-medium text-slate-600 hover:text-slate-800 px-4 py-2
                         border border-slate-300 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700
                         disabled:opacity-60 px-4 py-2 rounded-lg transition-colors"
            >
              {loading ? 'Submitting…' : 'Submit Ticket'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, error, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-slate-700 mb-1">{label}</label>
      {children}
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  );
}

function inputClass(error) {
  return [
    'w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2',
    error
      ? 'border-red-400 focus:ring-red-400'
      : 'border-slate-300 focus:ring-indigo-500',
  ].join(' ');
}
