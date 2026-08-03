import type { Roommate, Expense, ExpenseWithPayer, RoommateBalance, Group } from '@/types';

// Prefer `API_BASE_URL` (now exposed via vite.config envPrefix) for client-side code.
// Fall back to `VITE_API_URL` or other env vars, then localhost for local dev.
const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';

const api = (path: string, opts?: RequestInit) => {
  const token = localStorage.getItem('auth_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...(opts?.headers || {})
  };

  return fetch(`${API_BASE}/api/${path}`, { ...opts, headers }).then(async res => {
    const text = await res.text();
    const content = text ? (() => { try { return JSON.parse(text); } catch { return text; } })() : null;
    if (!res.ok) {
      const message = typeof content === 'string' ? content : (content?.message || JSON.stringify(content) || res.statusText);
      throw new Error(message);
    }
    return content;
  });
};

// Roommate operations
export const getRoommates = async (): Promise<Roommate[]> => {
  return (await api('roommates')) || [];
};

export const createRoommate = async (name: string, upi_id?: string | null): Promise<Roommate> => {
  return await api('roommates', { method: 'POST', body: JSON.stringify({ name, upi_id }), headers: { 'Content-Type': 'application/json' } });
};

export const updateRoommate = async (id: string, name: string, upi_id?: string | null): Promise<Roommate> => {
  return await api(`roommates/${id}`, { method: 'PUT', body: JSON.stringify({ name, upi_id }), headers: { 'Content-Type': 'application/json' } });
};

export const deleteRoommate = async (id: string, password?: string): Promise<void> => {
  await api(`roommates/${id}`, { method: 'DELETE', body: JSON.stringify({ password }), headers: { 'Content-Type': 'application/json' } });
};



// Group operations (admin create/update/delete; all users can read)
export const getGroups = async (): Promise<Group[]> => {
  return (await api('groups')) || [];
};

export const createGroup = async (name: string, member_ids: string[]): Promise<Group> => {
  return await api('groups', { method: 'POST', body: JSON.stringify({ name, member_ids }) });
};

export const updateGroup = async (id: string, name: string, member_ids: string[]): Promise<Group> => {
  return await api(`groups/${id}`, { method: 'PUT', body: JSON.stringify({ name, member_ids }) });
};

export const deleteGroup = async (id: string): Promise<void> => {
  await api(`groups/${id}`, { method: 'DELETE' });
};

// User management (admin only)
export interface UserRecord {
  id: string;
  username: string;
  role: 'admin' | 'user';
  permissions?: Record<string, boolean> | null;
  created_at: string;
}

export const getUsers = async (): Promise<UserRecord[]> => {
  return (await api('users')) || [];
};

export const createUserByAdmin = async (data: { username: string; password?: string; role: 'admin' | 'user' }): Promise<UserRecord> => {
  return await api('users', { method: 'POST', body: JSON.stringify(data) });
};

export const updateUserBasic = async (id: string, updates: { username?: string; password?: string }): Promise<UserRecord> => {
  return await api(`users/${id}`, { method: 'PATCH', body: JSON.stringify(updates) });
};

export const updateUserRole = async (id: string, role: 'admin' | 'user'): Promise<UserRecord> => {
  return await api(`users/${id}/role`, { method: 'PATCH', body: JSON.stringify({ role }) });
};

export const updateUserPermissions = async (id: string, permissions: Record<string, boolean>): Promise<UserRecord> => {
  return await api(`users/${id}/permissions`, { method: 'PATCH', body: JSON.stringify({ permissions }) });
};

export const deleteUser = async (id: string): Promise<void> => {
  await api(`users/${id}`, { method: 'DELETE' });
};


// Expense operations
export const getExpenses = async (): Promise<ExpenseWithPayer[]> => {
  return (await api('expenses')) || [];
};

export const getExpensesByDateRange = async (startDate: string, endDate: string): Promise<ExpenseWithPayer[]> => {
  const query = new URLSearchParams();
  if (startDate) query.set('start', startDate);
  if (endDate) query.set('end', endDate);
  return (await api(`expenses?${query.toString()}`)) || [];
};

export const getExpensesByPayer = async (payerId: string): Promise<ExpenseWithPayer[]> => {
  return (await api(`expenses?payerId=${encodeURIComponent(payerId)}`)) || [];
};

export const createExpense = async (expense: { date: string; payer_id: string; amount: number; description: string; participants?: string[] | null; }): Promise<Expense> => {
  return await api('expenses', { method: 'POST', body: JSON.stringify(expense), headers: { 'Content-Type': 'application/json' } });
};

export const updateExpense = async (id: string, updates: Partial<Expense>): Promise<Expense> => {
  return await api(`expenses/${id}`, { method: 'PUT', body: JSON.stringify(updates), headers: { 'Content-Type': 'application/json' } });
};

export const deleteExpense = async (id: string): Promise<void> => {
  await api(`expenses/${id}`, { method: 'DELETE' });
};

// Delete all expenses - Admin only
export const deleteAllExpenses = async (): Promise<{ message: string; deletedCount: number }> => {
  return await api('expenses', { method: 'DELETE' });
};

// Delete all expenses for a specific month - Admin only
// yearMonth format: "YYYY-MM"  e.g. "2026-02"
export const deleteExpensesByMonth = async (yearMonth: string): Promise<{ deletedCount: number; month: string }> => {
  return await api(`expenses/month/${encodeURIComponent(yearMonth)}`, { method: 'DELETE' });
};

// One-time migration: backfill null-participant expenses with current roommate IDs — Admin only
export const migrateParticipants = async (): Promise<{ message: string; updatedCount: number; roommateIds: string[] }> => {
  return await api('expenses/migrate-participants', { method: 'POST' });
};


// Balance calculations
export const calculateBalances = async (): Promise<RoommateBalance[]> => {
  const [roommates, expenses] = await Promise.all([
    getRoommates(),
    getExpenses()
  ]);

  // Calculate balances for each roommate
  const balances: RoommateBalance[] = roommates.map(roommate => {
    // Calculate total paid by this roommate
    const totalPaid = expenses
      .filter(e => e.payer_id === roommate.id)
      .reduce((sum, e) => sum + Number(e.amount), 0);
    const roundedPaid = Math.round(totalPaid * 100) / 100;

    // Calculate total owed (share of expenses they participated in)
    const totalOwed = expenses.reduce((sum, e) => {
      // Determine actual participant IDs for this expense.
      // If `participants` is null or empty, treat it as all roommates participating.
      const participantIds = (e.participants && e.participants.length > 0)
        ? e.participants
        : roommates.map(r => r.id);

      if (participantIds.length === 0) return sum;

      // If this roommate is one of the participants, they owe their share.
      if (participantIds.includes(roommate.id)) {
        return sum + Number(e.amount) / participantIds.length;
      }

      return sum;
    }, 0);

    const roundedOwed = Math.round(totalOwed * 100) / 100;

    // Balance = what they paid - what they owe (rounded to cents)
    const balance = Math.round((roundedPaid - roundedOwed) * 100) / 100;

    return {
      roommate_id: roommate.id,
      roommate_name: roommate.name,
      total_paid: totalPaid,
      total_owed: totalOwed,
      balance: balance
    };
  });

  return balances;
};
