import type { Roommate, ExpenseWithPayer, RoommateBalance } from '@/types';
import { calculateSettlementsFromExpenses } from './settlements';

/**
 * Get start and end date (YYYY-MM-DD) for a month key (YYYY-MM).
 */
export function getMonthDateRange(monthKey: string): { start: string; end: string } {
  const [y, m] = monthKey.split('-').map(Number);
  const start = `${monthKey}-01`;
  const lastDay = new Date(y, m, 0).getDate();
  const end = `${monthKey}-${String(lastDay).padStart(2, '0')}`;
  return { start, end };
}

/**
 * Compute balances for a given set of expenses and roommates (same logic as API calculateBalances).
 */
export function computeBalancesFromExpenses(
  roommates: Roommate[],
  expenses: { payer_id: string; amount: number; participants: string[] | null }[]
): RoommateBalance[] {
  return roommates.map((roommate) => {
    const totalPaid = expenses
      .filter((e) => e.payer_id === roommate.id)
      .reduce((sum, e) => sum + Number(e.amount), 0);
    const roundedPaid = Math.round(totalPaid * 100) / 100;

    const totalOwed = expenses.reduce((sum, e) => {
      const participantIds =
        e.participants && e.participants.length > 0
          ? e.participants
          : roommates.map((r) => r.id);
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
      total_paid: roundedPaid,
      total_owed: roundedOwed,
      balance,
    };
  });
}

export interface MonthReportData {
  monthKey: string;
  monthLabel: string;
  expenses: ExpenseWithPayer[];
  totalAmount: number;
  balances: RoommateBalance[];
  settlements: ReturnType<typeof calculateSettlementsFromExpenses>;
  averagePerPerson: number;
}

/**
 * Build month report data: expenses for the month, totals, balances, and settlements.
 */
export function buildMonthReportData(
  roommates: Roommate[],
  expenses: ExpenseWithPayer[],
  monthKey: string
): MonthReportData {
  const filtered =
    monthKey === 'all'
      ? expenses
      : expenses.filter((e) => e.date?.slice(0, 7) === monthKey);

  const totalAmount = filtered.reduce((sum, e) => sum + Number(e.amount), 0);
  const averagePerPerson =
    roommates.length > 0 ? totalAmount / roommates.length : 0;

  const balances = computeBalancesFromExpenses(
    roommates,
    filtered.map((e) => ({
      payer_id: e.payer_id,
      amount: Number(e.amount),
      participants: e.participants,
    }))
  );

  const settlements = calculateSettlementsFromExpenses(
    roommates,
    filtered.map((e) => ({
      payer_id: e.payer_id,
      amount: Number(e.amount),
      participants: e.participants,
    }))
  );

  const monthLabel =
    monthKey === 'all'
      ? 'All months'
      : (() => {
          const [year, month] = monthKey.split('-');
          return new Date(
            Number(year),
            Number(month) - 1,
            1
          ).toLocaleString(undefined, { month: 'long', year: 'numeric' });
        })();

  return {
    monthKey,
    monthLabel,
    expenses: filtered,
    totalAmount,
    balances,
    settlements,
    averagePerPerson,
  };
}
