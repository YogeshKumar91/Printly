async function request(path, options = {}) {
  const response = await fetch(`/api/auth${path}`, {
    ...options,
    credentials: 'same-origin',
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers
    }
  });

  if (response.status === 204) return null;
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.error || 'The authentication request failed.');
    error.status = response.status;
    throw error;
  }
  return data;
}

export async function registerAccount(details) {
  return (await request('/register', {
    method: 'POST',
    body: JSON.stringify(details)
  })).user;
}

export async function loginAccount(details) {
  return (await request('/login', {
    method: 'POST',
    body: JSON.stringify(details)
  })).user;
}

export async function getCurrentAccount() {
  try {
    return (await request('/me')).user;
  } catch (error) {
    if (error.status === 401) return null;
    throw error;
  }
}

export function logoutAccount() {
  return request('/logout', { method: 'POST' });
}
