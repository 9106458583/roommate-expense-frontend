"use client";
import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { ExpenseForm } from "./ExpenseForm";
import { ExpenseList } from "./ExpenseList";
import { useExpenseData } from "@/contexts/ExpenseDataContext";
import type { ExpenseWithPayer, Expense } from "@/types";
import { useAuth } from "@/contexts/AuthContext";

export function ExpensesPage() {
    const { can } = useAuth();
    const { roommates, groups, loadExpenses, refreshTrigger, triggerRefresh } = useExpenseData();
    const [formOpen, setFormOpen] = useState(false);
    const [editingExpense, setEditingExpense] = useState<Expense | undefined>(undefined);

    const handleAddExpense = () => {
        setEditingExpense(undefined);
        setFormOpen(true);
    };

    const handleEditExpense = (expense: ExpenseWithPayer) => {
        setEditingExpense(expense);
        setFormOpen(true);
    };

    const handleFormSuccess = async () => {
        triggerRefresh();
        await loadExpenses();
    };

    const handleDeleteSuccess = async () => {
        triggerRefresh();
        await loadExpenses();
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-2">
                <div>
                    <h1 className="text-3xl font-bold text-foreground mb-1">Expenses</h1>
                    <p className="text-muted-foreground">Manage and track all recorded expenses</p>
                </div>
                {can('expenses_add') && (
                    <Button onClick={handleAddExpense} size="lg" className="gap-2">
                        <Plus className="h-5 w-5" />
                        Add Expense
                    </Button>
                )}
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Expense History</CardTitle>
                    <CardDescription>View all recorded transactions</CardDescription>
                </CardHeader>
                <CardContent>
                    <ExpenseList
                        roommates={roommates}
                        onEdit={handleEditExpense}
                        onDelete={handleDeleteSuccess}
                        refreshTrigger={refreshTrigger}
                    />
                </CardContent>
            </Card>

            <ExpenseForm
                open={formOpen}
                onOpenChange={setFormOpen}
                roommates={roommates}
                groups={groups}
                expense={editingExpense}
                onSuccess={handleFormSuccess}
            />
        </div>
    );
}
