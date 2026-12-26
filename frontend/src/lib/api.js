/**
 * Thin wrapper around fetch that:
 *  - always sends cookies (credentials: 'include')
 *  - reads the XSRF-TOKEN cookie and echoes it as X-XSRF-TOKEN on
 *    state-changing requests (POST / PUT / PATCH / DELETE)
 */

const BASE = '/api';

function getCookie(name) {
  const match = document.cookie
    .split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith(name + '='));
  return match ? decodeURIComponent(match.split('=')[1]) : null;
}

async function request(method, path, body) {
  const headers = { 'Content-Type': 'application/json' };

  const upper = method.toUpperCase();
  if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(upper)) {
    const token = getCookie('XSRF-TOKEN');
    if (token) headers['X-XSRF-TOKEN'] = token;
  }

  const res = await fetch(`${BASE}${path}`, {
    method: upper,
    credentials: 'include',
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 204) return null;

  // Only parse JSON when the server actually sends it.
  // Spring Security error responses can be HTML/redirects.
  const contentType = res.headers.get('content-type') ?? '';
  const isJson = contentType.includes('application/json');
  const data = isJson ? await res.json() : null;

  if (!res.ok) {
    const err = new Error(data?.message ?? `HTTP ${res.status}`);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

export const api = {
  get:    (path)        => request('GET',    path),
  post:   (path, body)  => request('POST',   path, body),
  put:    (path, body)  => request('PUT',    path, body),
  patch:  (path, body)  => request('PATCH',  path, body),
  delete: (path)        => request('DELETE', path),
};

/** Call once before the first login to seed the XSRF-TOKEN cookie. */
export async function fetchCsrf() {
  await fetch(`${BASE}/auth/csrf`, { credentials: 'include' });
  // Small yield so the browser processes the Set-Cookie header
  await new Promise((r) => setTimeout(r, 50));
}
