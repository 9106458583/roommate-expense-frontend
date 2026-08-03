"use client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { DollarSign, Users, Receipt } from "lucide-react";
import { useExpenseData } from "@/contexts/ExpenseDataContext";
import { calculateSettlementsFromExpenses } from "@/lib/settlements";

export function DashboardPage() {
  const { roommates, expenses, isLoading } = useExpenseData();

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-12 w-64 mb-8 bg-muted" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Skeleton className="h-32 bg-muted" />
          <Skeleton className="h-32 bg-muted" />
          <Skeleton className="h-32 bg-muted" />
        </div>
      </div>
    );
  }

  const settlements = calculateSettlementsFromExpenses(
    roommates,
    expenses.map((e) => ({
      payer_id: e.payer_id,
      amount: Number(e.amount),
      participants: e.participants,
    }))
  );

  const totalExpenses = expenses.reduce((sum, e) => sum + Number(e.amount), 0);
  const averagePerPerson = totalExpenses / (roommates.length || 1);

  const recentExpenses = [...expenses]
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 4);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between py-2 gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-1">
            Dashboard Overview
          </h1>
          <p className="text-muted-foreground">
            Track and split expenses among {roommates.length} roommates
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              ₹{totalExpenses.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              From {expenses.length} transaction{expenses.length !== 1 ? "s" : ""}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Average Per Person</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              ₹{averagePerPerson.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Split equally among {roommates.length}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Settlements Needed</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-primary">
              {settlements.length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {settlements.length === 0 ? "All settled!" : "Payment(s) required"}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main section spans 2 columns on large screens */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Recent Expenses</CardTitle>
            </CardHeader>
            <CardContent className="px-0 sm:px-6">
              {recentExpenses.length === 0 ? (
                <div className="text-center py-6 text-muted-foreground">
                  <p className="text-sm">No expenses recorded yet.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="border-b bg-muted/50 hidden sm:table-header-group">
                      <tr>
                        <th className="px-4 py-3 font-medium text-left text-muted-foreground">Date</th>
                        <th className="px-4 py-3 font-medium text-left text-muted-foreground">Description</th>
                        <th className="px-4 py-3 font-medium text-left text-muted-foreground">Payer</th>
                        <th className="px-4 py-3 font-medium text-right text-muted-foreground">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {recentExpenses.map((expense) => (
                        <tr
                          key={expense.id}
                          className="hover:bg-muted/50 transition-colors flex flex-col sm:table-row py-3 sm:py-0"
                        >
                          {/* Mobile View */}
                          <td className="px-4 py-1 sm:hidden flex justify-between items-center text-xs text-muted-foreground">
                            <span>{formatDate(expense.date)}</span>
                            <span className="font-semibold text-green-600 text-sm">
                              ₹{Number(expense.amount).toFixed(2)}
                            </span>
                          </td>
                          <td className="px-4 py-1 sm:hidden text-foreground font-medium">
                            {expense.description}
                          </td>
                          <td className="px-4 py-1 sm:hidden text-xs text-muted-foreground pb-2">
                            Paid by {expense.payer_name}
                          </td>

                          {/* Desktop View */}
                          <td className="px-4 py-3 hidden sm:table-cell text-muted-foreground">
                            {formatDate(expense.date)}
                          </td>
                          <td className="px-4 py-3 hidden sm:table-cell font-medium">
                            {expense.description}
                          </td>
                          <td className="px-4 py-3 hidden sm:table-cell text-muted-foreground">
                            <div className="flex items-center gap-2">
                              <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                                <span className="text-xs font-medium text-primary">
                                  {expense.payer_name.charAt(0).toUpperCase()}
                                </span>
                              </div>
                              <span>{expense.payer_name}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 hidden sm:table-cell text-right font-semibold text-green-600">
                            ₹{Number(expense.amount).toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Sidebar section spans 1 column */}
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold mb-4 text-muted-foreground">Getting Started</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-4">
              <div className="p-4 rounded-xl border bg-card text-card-foreground shadow-sm flex flex-col items-start gap-2 h-full">
                <span className="text-sm font-medium">1. Add Roommates</span>
                <span className="text-xs text-muted-foreground">Add everyone splitting the bills</span>
              </div>
              <div className="p-4 rounded-xl border bg-card text-card-foreground shadow-sm flex flex-col items-start gap-2 h-full">
                <span className="text-sm font-medium">2. Create Groups</span>
                <span className="text-xs text-muted-foreground">Optional: Group users together</span>
              </div>
              <div className="p-4 rounded-xl border bg-card text-card-foreground shadow-sm flex flex-col items-start gap-2 h-full">
                <span className="text-sm font-medium">3. Add Expenses</span>
                <span className="text-xs text-muted-foreground">Log bills and select who pays</span>
              </div>
              <div className="p-4 rounded-xl border bg-card text-card-foreground shadow-sm flex flex-col items-start gap-2 h-full">
                <span className="text-sm font-medium">4. Settle Up</span>
                <span className="text-xs text-muted-foreground">Use Settlements to pay each other</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
