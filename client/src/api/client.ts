export interface User {
  id: number;
  email: string;
  name: string;
  role: 'USER' | 'ADMIN';
  createdAt: string;
  updatedAt: string;
}

export interface Post {
  id: number;
  title: string;
  slug: string;
  content: string;
  published: boolean;
  authorId: number;
  author: Pick<User, 'id' | 'name' | 'email'>;
  createdAt: string;
  updatedAt: string;
}

export interface Event {
  id: number;
  title: string;
  description: string;
  startsAt: string;
  location: string;
  createdById: number;
  createdBy: Pick<User, 'id' | 'name' | 'email'>;
  createdAt: string;
  updatedAt: string;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const response = await fetch(path, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new ApiError(response.status, data.error ?? 'Request failed');
  }

  return data as T;
}

export const api = {
  auth: {
    register: (payload: { email: string; password: string; name: string }) =>
      request<{ user: User }>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    login: (payload: { email: string; password: string }) =>
      request<{ user: User }>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    logout: () =>
      request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),
    me: () => request<{ user: User }>('/api/auth/me'),
  },
  posts: {
    list: () => request<{ posts: Post[] }>('/api/posts'),
    get: (id: number) => request<{ post: Post }>(`/api/posts/${id}`),
    create: (payload: { title: string; content: string; published?: boolean }) =>
      request<{ post: Post }>('/api/posts', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    update: (id: number, payload: Partial<{ title: string; content: string; published: boolean }>) =>
      request<{ post: Post }>(`/api/posts/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
    remove: (id: number) =>
      request<{ ok: boolean }>(`/api/posts/${id}`, { method: 'DELETE' }),
  },
  events: {
    list: () => request<{ events: Event[] }>('/api/events'),
    get: (id: number) => request<{ event: Event }>(`/api/events/${id}`),
    create: (payload: { title: string; description: string; startsAt: string; location: string }) =>
      request<{ event: Event }>('/api/events', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    update: (id: number, payload: Partial<{ title: string; description: string; startsAt: string; location: string }>) =>
      request<{ event: Event }>(`/api/events/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      }),
    remove: (id: number) =>
      request<{ ok: boolean }>(`/api/events/${id}`, { method: 'DELETE' }),
  },
  admin: {
    users: () => request<{ users: User[] }>('/api/admin/users'),
    updateUserRole: (id: number, role: 'USER' | 'ADMIN') =>
      request<{ user: User }>(`/api/admin/users/${id}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role }),
      }),
    posts: () => request<{ posts: Post[] }>('/api/admin/posts'),
    events: () => request<{ events: Event[] }>('/api/admin/events'),
  },
};
