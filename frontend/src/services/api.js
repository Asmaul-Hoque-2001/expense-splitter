import { demoStore } from './demoStore';

const DEMO_MODE_KEY = 'group_expense_demo_mode';

export class ApiError extends Error {
  constructor(message, { status = 500, isBackendUnavailable = false } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.isBackendUnavailable = isBackendUnavailable;
  }
}

export function isDemoMode() {
  return localStorage.getItem(DEMO_MODE_KEY) === 'true';
}

export function setDemoMode(enabled) {
  if (enabled) {
    localStorage.setItem(DEMO_MODE_KEY, 'true');
  } else {
    localStorage.removeItem(DEMO_MODE_KEY);
  }
}

async function request(path, { method = 'GET', body } = {}) {
  const options = {
    method,
    credentials: 'include',
    headers: {},
  };

  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json';
    options.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`/api/${path}`, options);
  } catch {
    throw new ApiError('Unable to reach the PHP backend server.', {
      status: 0,
      isBackendUnavailable: true,
    });
  }

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new ApiError('Backend server is not responding with JSON (check Apache/PHP & MySQL).', {
      status: response.status,
      isBackendUnavailable: true,
    });
  }

  const data = await response.json();
  if (!response.ok) {
    throw new ApiError(data.error || 'Request failed.', {
      status: response.status,
      isBackendUnavailable: response.status === 502 || response.status === 503 || response.status === 504,
    });
  }

  return data;
}

function runDemo(fn) {
  try {
    return Promise.resolve(fn());
  } catch (err) {
    return Promise.reject(new ApiError(err.message || 'Operation failed.', { status: 400 }));
  }
}

export const authApi = {
  me: () => (isDemoMode() ? runDemo(() => demoStore.getSessionUser()) : request('auth.php?action=me')),
  login: (payload) => (isDemoMode() ? runDemo(() => demoStore.login(payload)) : request('auth.php?action=login', { method: 'POST', body: payload })),
  register: (payload) => (isDemoMode() ? runDemo(() => demoStore.register(payload)) : request('auth.php?action=register', { method: 'POST', body: payload })),
  logout: () => (isDemoMode() ? runDemo(() => demoStore.logout()) : request('auth.php?action=logout', { method: 'POST' })),
  loginDemoQuick: () => {
    setDemoMode(true);
    return runDemo(() => demoStore.loginAsDefaultDemo());
  },
};

export const dashboardApi = {
  get: () => (isDemoMode() ? runDemo(() => demoStore.getDashboard()) : request('dashboard.php')),
};

export const eventsApi = {
  list: () => (isDemoMode() ? runDemo(() => demoStore.listEvents()) : request('events.php')),
  get: (id) => (isDemoMode() ? runDemo(() => demoStore.getEventDetails(id)) : request(`events.php?id=${id}`)),
  create: (payload) => (isDemoMode() ? runDemo(() => demoStore.createEvent(payload)) : request('events.php', { method: 'POST', body: payload })),
  update: (id, payload) => (isDemoMode() ? runDemo(() => demoStore.updateEvent(id, payload)) : request(`events.php?id=${id}`, { method: 'PUT', body: payload })),
  remove: (id) => (isDemoMode() ? runDemo(() => demoStore.deleteEvent(id)) : request(`events.php?id=${id}`, { method: 'DELETE' })),
};

export const participantsApi = {
  list: (eventId) => (isDemoMode() ? runDemo(() => demoStore.listParticipants(eventId)) : request(`participants.php?event_id=${eventId}`)),
  add: (eventId, payload) => (isDemoMode() ? runDemo(() => demoStore.addParticipant(eventId, payload)) : request(`participants.php?event_id=${eventId}`, { method: 'POST', body: payload })),
  remove: (eventId, participantId) => (isDemoMode() ? runDemo(() => demoStore.removeParticipant(eventId, participantId)) : request(`participants.php?event_id=${eventId}&id=${participantId}`, { method: 'DELETE' })),
};

export const expensesApi = {
  list: (eventId) => (isDemoMode() ? runDemo(() => demoStore.listExpenses(eventId)) : request(`expenses.php?event_id=${eventId}`)),
  get: (id) => (isDemoMode() ? runDemo(() => demoStore.getExpenseDetails(id)) : request(`expenses.php?id=${id}`)),
  create: (eventId, payload) => (isDemoMode() ? runDemo(() => demoStore.createExpense(eventId, payload)) : request(`expenses.php?event_id=${eventId}`, { method: 'POST', body: payload })),
  update: (id, payload) => (isDemoMode() ? runDemo(() => demoStore.updateExpense(id, payload)) : request(`expenses.php?id=${id}`, { method: 'PUT', body: payload })),
  remove: (id) => (isDemoMode() ? runDemo(() => demoStore.deleteExpense(id)) : request(`expenses.php?id=${id}`, { method: 'DELETE' })),
};

export const settlementApi = {
  get: (eventId) => (isDemoMode() ? runDemo(() => demoStore.getSettlement(eventId)) : request(`settlement.php?event_id=${eventId}`)),
};

export const profileApi = {
  update: (payload) => (isDemoMode() ? runDemo(() => demoStore.updateProfile(payload)) : request('profile.php', { method: 'PUT', body: payload })),
};
