import { useState } from 'react';
import { UserPlus, CheckCircle } from 'lucide-react';
import { api } from '../lib/api';

const ROLES = ['USER', 'AGENT', 'ADMIN'];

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

const EMPTY_FORM = {
  firstName: '',
  lastName:  '',
  email:     '',
  password:  '',
  role:      'USER',
};

export default function UsersPage() {
  const [form,        setForm]        = useState(EMPTY_FORM);
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [created,     setCreated]     = useState(null);

  function handleChange(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setFieldErrors((prev) => ({ ...prev, [e.target.name]: undefined }));
    setError('');
    setCreated(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setCreated(null);
    setLoading(true);
    try {
      const user = await api.post('/users', form);
      setCreated(user);
      setForm(EMPTY_FORM);
    } catch (err) {
      if (err.data?.fieldErrors) {
        const fe = {};
        err.data.fieldErrors.forEach(({ field, message }) => {
          fe[field] = message;
        });
        setFieldErrors(fe);
      } else {
        setError(err.data?.message ?? 'Failed to create user.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-xl space-y-5">
      <h1 className="text-xl font-semibold text-slate-800">Create User</h1>

      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex items-center gap-2 mb-5">
          <UserPlus size={18} className="text-indigo-500" />
          <h2 className="text-sm font-semibold text-slate-700">New account</h2>
        </div>

        {created && (
          <div className="flex items-center gap-2 bg-green-50 border border-green-200
                          text-green-700 text-sm rounded-lg px-4 py-3 mb-4">
            <CheckCircle size={15} />
            User <strong>{created.firstName} {created.lastName}</strong> created successfully.
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm
                          rounded-lg px-4 py-3 mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Field label="First name" error={fieldErrors.firstName}>
              <input
                name="firstName"
                value={form.firstName}
                onChange={handleChange}
                required
                maxLength={100}
                className={inputClass(fieldErrors.firstName)}
              />
            </Field>
            <Field label="Last name" error={fieldErrors.lastName}>
              <input
                name="lastName"
                value={form.lastName}
                onChange={handleChange}
                required
                maxLength={100}
                className={inputClass(fieldErrors.lastName)}
              />
            </Field>
          </div>

          <Field label="Email" error={fieldErrors.email}>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              required
              maxLength={254}
              className={inputClass(fieldErrors.email)}
            />
          </Field>

          <Field label="Password" error={fieldErrors.password}>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              required
              minLength={12}
              maxLength={72}
              placeholder="Min. 12 characters"
              className={inputClass(fieldErrors.password)}
            />
          </Field>

          <Field label="Role" error={fieldErrors.role}>
            <select
              name="role"
              value={form.role}
              onChange={handleChange}
              className={inputClass(fieldErrors.role)}
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>
                  {r.charAt(0) + r.slice(1).toLowerCase()}
                </option>
              ))}
            </select>
          </Field>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={loading}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60
                         text-white text-sm font-medium px-5 py-2.5 rounded-lg transition-colors"
            >
              {loading ? 'Creating…' : 'Create User'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
