export class ApiError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields || {};
  }
}

export async function api(path, options = {}) {
  const { body, headers, ...rest } = options;
  let res;

  try {
    res = await fetch(`/api${path}`, {
      credentials: 'include',
      headers: {
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
      ...rest,
    });
  } catch {
    throw new ApiError(0, 'Cannot reach the server. Check that it is running.');
  }

  if (res.status === 204) return null;

  let data = null;
  try {
    data = await res.json();
  } catch {
    // Non-JSON response (e.g. proxy error when server is down)
  }

  if (!res.ok) {
    const err = data?.error;
    const message =
      err?.message ||
      (res.status >= 500
        ? 'Server error. Please try again.'
        : 'Request failed.');
    throw new ApiError(res.status, message, err?.fields);
  }

  return data;
}
