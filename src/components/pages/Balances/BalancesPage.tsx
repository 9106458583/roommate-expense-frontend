"use client";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BalanceCard } from "./BalanceCard";
import { useExpenseData } from "@/contexts/ExpenseDataContext";
import { calculateBalancesFromExpenses } from "@/lib/settlements";
import { useMonthFilter } from "@/hooks/use-month-filter";
import { formatMonthLabel } from "@/utils/formatMonth";

export function BalancesPage() {
    const { expenses, roommates } = useExpenseData();
    const { selectedMonth: balanceMonth, setSelectedMonth: setBalanceMonth, availableMonths: settlementMonths } = useMonthFilter(expenses);

    const expensesForBalances = balanceMonth === "all"
        ? expenses
        : expenses.filter((e) => e.date?.slice(0, 7) === balanceMonth);

    const displayBalances = calculateBalancesFromExpenses(
        roommates,
        expensesForBalances.map((e) => ({
            payer_id: e.payer_id,
            amount: Number(e.amount),
            participants: e.participants,
        }))
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-2">
                <div>
                    <h1 className="text-3xl font-bold text-foreground mb-1">Balances</h1>
                    <p className="text-muted-foreground">View how much each person paid and owes.</p>
                </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                <h2 className="text-lg font-semibold hidden sm:block">Balance Filters</h2>
                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                    <Select value={balanceMonth} onValueChange={setBalanceMonth}>
                        <SelectTrigger className="h-10 w-full sm:w-64">
                            <SelectValue placeholder="Select month" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All months</SelectItem>
                            {settlementMonths.map((monthKey) => (
                                <SelectItem key={monthKey} value={monthKey}>
                                    {formatMonthLabel(monthKey)}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {displayBalances.map((balance) => (
                    <BalanceCard key={`bal-${balance.roommate_id}`} balance={balance} />
                ))}
                {displayBalances.length === 0 && (
                    <p className="text-muted-foreground">No balances found for this month.</p>
                )}
            </div>
        </div>
    );
}
