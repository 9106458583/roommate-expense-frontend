const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';

type SignInResponse = {
  user?: any;
  token?: string;
  message?: string;
};

async function post(path: string, body: any) {
  const res = await fetch(`${API_BASE}/api/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) throw new Error(data?.message || res.statusText);
  return data;
}

async function get(path: string, token?: string) {
  const headers: Record<string, string> = {};
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}/api/${path}`, { headers });
  const text = await res.text();
  const data = text ? JSON.parse(text) : null;
  if (!res.ok) throw new Error(data?.message || res.statusText);
  return data;
}

export async function signIn(username: string, password: string): Promise<SignInResponse> {
  // Backend should accept username/password and return { user, token }
  return await post('auth/signin', { username, password });
}

export async function signUp(username: string, password: string): Promise<SignInResponse> {
  return await post('auth/signup', { username, password });
}

export async function signOut(token?: string): Promise<void> {
  try {
    await post('auth/signout', { token });
  } catch {
    // ignore
  }
}

export async function getSession(token?: string): Promise<any | null> {
  try {
    return await get('auth/session', token);
  } catch {
    return null;
  }
}

export async function getProfile(token?: string): Promise<any | null> {
  try {
    return await get('profile', token);
  } catch {
    return null;
  }
}

export async function resetPassword(username: string, newPassword: string): Promise<{ message: string }> {
  return await post('auth/reset-password', { username, newPassword });
}

export { API_BASE };
