"use client";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { FileSpreadsheet } from "lucide-react";
import { SettlementPanel } from "./SettlementPanel";
import { useExpenseData } from "@/contexts/ExpenseDataContext";
import { buildMonthReportData } from "@/lib/monthReport";
import { exportMonthToExcel } from "@/lib/exportMonthToExcel";
import { calculateSettlementsFromExpenses } from "@/lib/settlements";
import { useToast } from "@/hooks/use-toast";
import { useMonthFilter } from "@/hooks/use-month-filter";
import { formatMonthLabel } from "@/utils/formatMonth";

export function SettlementsPage() {
    const { expenses, roommates } = useExpenseData();
    const { selectedMonth: settlementMonth, setSelectedMonth: setSettlementMonth, availableMonths: settlementMonths } = useMonthFilter(expenses);
    const { toast } = useToast();

    const handleDownloadMonthReport = () => {
        const reportData = buildMonthReportData(roommates, expenses, settlementMonth);
        exportMonthToExcel(reportData);
        toast({
            title: "Report downloaded",
            description: `Excel report for ${reportData.monthLabel} has been downloaded.`,
        });
    };

    const expensesForSettlements = settlementMonth === "all"
        ? expenses
        : expenses.filter((e) => e.date?.slice(0, 7) === settlementMonth);

    const settlements = calculateSettlementsFromExpenses(
        roommates,
        expensesForSettlements.map((e) => ({
            payer_id: e.payer_id,
            amount: Number(e.amount),
            participants: e.participants,
        }))
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-2">
                <div>
                    <h1 className="text-3xl font-bold text-foreground mb-1">Settlements</h1>
                    <p className="text-muted-foreground">View optimized peer-to-peer payment recommendations.</p>
                </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
                <h2 className="text-lg font-semibold hidden sm:block">Settlement Filters</h2>
                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                    <Select value={settlementMonth} onValueChange={setSettlementMonth}>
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
                    <Button variant="outline" size="sm" className="gap-2 shrink-0 h-10" onClick={handleDownloadMonthReport}>
                        <FileSpreadsheet className="h-4 w-4" />
                        Download (Excel)
                    </Button>
                </div>
            </div>

            <SettlementPanel settlements={settlements} roommates={roommates} />
        </div>
    );
}
