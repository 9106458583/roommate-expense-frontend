import type { RoommateBalance, Settlement } from '@/types';

/**
 * Calculate optimized settlement transactions to minimize the number of payments
 * Uses a greedy algorithm to match creditors with debtors
 */
export const calculateSettlements = (balances: RoommateBalance[]): Settlement[] => {
  // Separate creditors (positive balance) and debtors (negative balance)
  const creditors = balances
    .filter(b => b.balance > 0.01) // Small threshold to avoid floating point issues
    .map(b => ({ ...b }))
    .sort((a, b) => b.balance - a.balance);

  const debtors = balances
    .filter(b => b.balance < -0.01)
    .map(b => ({ ...b }))
    .sort((a, b) => a.balance - b.balance);

  const settlements: Settlement[] = [];

  let i = 0; // creditor index
  let j = 0; // debtor index

  while (i < creditors.length && j < debtors.length) {
    const creditor = creditors[i];
    const debtor = debtors[j];

    // Amount to settle is the minimum of what creditor is owed and what debtor owes
    const amount = Math.min(creditor.balance, Math.abs(debtor.balance));

    settlements.push({
      from_id: debtor.roommate_id,
      from_name: debtor.roommate_name,
      to_id: creditor.roommate_id,
      to_name: creditor.roommate_name,
      amount: Math.round(amount * 100) / 100 // Round to 2 decimal places
    });

    // Update balances
    creditor.balance -= amount;
    debtor.balance += amount;

    // Move to next creditor or debtor if balance is settled
    if (creditor.balance < 0.01) i++;
    if (Math.abs(debtor.balance) < 0.01) j++;
  }

  return settlements;
};

/**
 * Calculate pairwise settlements directly from expenses and roommates.
 * This preserves who owes whom per expense (useful if you want direct reimbursements
 * instead of an optimized minimal-payment set).
 */
export const calculateSettlementsFromExpenses = (
  roommates: { id: string; name: string }[],
  expenses: { payer_id: string; amount: number; participants: string[] | null }[]
): Settlement[] => {
  const ids = roommates.map(r => r.id);

  // pairDebts[a][b] = amount a owes to b
  const pairDebts: Record<string, Record<string, number>> = {};
  for (const id of ids) pairDebts[id] = {};

  for (const e of expenses) {
    const participantIds = e.participants && e.participants.length > 0 ? e.participants : ids;
    if (participantIds.length === 0) continue;
    const share = Number(e.amount) / participantIds.length;

    for (const p of participantIds) {
      if (p === e.payer_id) continue;
      pairDebts[p][e.payer_id] = (pairDebts[p][e.payer_id] || 0) + share;
    }
  }

  const settlements: Settlement[] = [];

  // Net pairwise debts: for each unordered pair (a,b), compute net a->b
  for (let i = 0; i < ids.length; i++) {
    for (let j = i + 1; j < ids.length; j++) {
      const a = ids[i];
      const b = ids[j];
      const aOwesB = pairDebts[a][b] || 0;
      const bOwesA = pairDebts[b][a] || 0;
      const net = Math.round((aOwesB - bOwesA) * 100) / 100;
      if (net > 0.009) {
        const aName = roommates.find(r => r.id === a)?.name || a;
        const bName = roommates.find(r => r.id === b)?.name || b;
        settlements.push({ from_id: a, from_name: aName, to_id: b, to_name: bName, amount: net });
      } else if (net < -0.009) {
        const aName = roommates.find(r => r.id === a)?.name || a;
        const bName = roommates.find(r => r.id === b)?.name || b;
        settlements.push({ from_id: b, from_name: bName, to_id: a, to_name: aName, amount: Math.round(-net * 100) / 100 });
      }
    }
  }

  return settlements;
};

/**
 * Calculate balances for each roommate from a list of expenses.
 */
export const calculateBalancesFromExpenses = (
  roommates: { id: string; name: string }[],
  expenses: { payer_id: string; amount: number; participants: string[] | null }[]
): RoommateBalance[] => {
  return roommates.map(roommate => {
    const totalPaid = expenses
      .filter(e => e.payer_id === roommate.id)
      .reduce((sum, e) => sum + Number(e.amount), 0);
    const roundedPaid = Math.round(totalPaid * 100) / 100;

    const totalOwed = expenses.reduce((sum, e) => {
      const participantIds = (e.participants && e.participants.length > 0)
        ? e.participants
        : roommates.map(r => r.id);

      if (participantIds.length === 0) return sum;

      if (participantIds.includes(roommate.id)) {
        return sum + Number(e.amount) / participantIds.length;
      }

      return sum;
    }, 0);

    const roundedOwed = Math.round(totalOwed * 100) / 100;
    const balance = Math.round((roundedPaid - roundedOwed) * 100) / 100;

    return {
      roommate_id: roommate.id,
      roommate_name: roommate.name,
      total_paid: totalPaid,
      total_owed: totalOwed,
      balance: balance
    };
  });
};
