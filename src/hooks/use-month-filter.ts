import { useState, useEffect } from "react";

export function useMonthFilter(expenses: { date?: string }[]) {
    const [selectedMonth, setSelectedMonth] = useState<string>("all");

    useEffect(() => {
        if (!expenses.length) return;
        const now = new Date();
        const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
        const hasCurrentMonthExpenses = expenses.some((e) => e.date?.slice(0, 7) === currentMonthKey);
        if (hasCurrentMonthExpenses) {
            setSelectedMonth((prev) => (prev === "all" ? currentMonthKey : prev));
        }
    }, [expenses]);

    const availableMonths = Array.from(
        new Set(expenses.map((e) => e.date?.slice(0, 7)).filter((v): v is string => !!v))
    ).sort();

    return {
        selectedMonth,
        setSelectedMonth,
        availableMonths,
    };
}
