import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { getRoommates, getExpenses, getGroups } from "@/services/api";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useLoading } from "@/contexts/loading-context";
import type { Roommate, ExpenseWithPayer, Group } from "@/types";

interface ExpenseDataContextType {
  roommates: Roommate[];
  groups: Group[];
  expenses: ExpenseWithPayer[];
  isLoading: boolean;
  loadData: () => Promise<void>;
  loadExpenses: () => Promise<void>;
  refreshTrigger: number;
  triggerRefresh: () => void;
}

const ExpenseDataContext = createContext<ExpenseDataContextType | undefined>(undefined);

export function ExpenseDataProvider({ children }: { children: ReactNode }) {
    const { toast } = useToast();
    const { setLoading } = useLoading();
    const { user } = useAuth();

    const [roommates, setRoommates] = useState<Roommate[]>([]);
    const [groups, setGroups] = useState<Group[]>([]);
    const [expenses, setExpenses] = useState<ExpenseWithPayer[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [refreshTrigger, setRefreshTrigger] = useState(0);

    const loadExpenses = async () => {
        try {
            const expensesData = await getExpenses();
            setExpenses(expensesData);
        } catch (error) {
            toast({
                title: "Error",
                description: error instanceof Error ? error.message : "Failed to load expenses",
                variant: "destructive",
            });
        }
    };

    const loadData = async () => {
        if (!user) return; // Only load data if authenticated
        try {
            setIsLoading(true);
            setLoading(true, "Loading dashboard data...");
            const [roommatesData, groupsData] = await Promise.all([
                getRoommates(),
                getGroups(),
            ]);
            setRoommates(roommatesData);
            setGroups(groupsData);
            await loadExpenses();
        } catch (error) {
            toast({
                title: "Error",
                description: error instanceof Error ? error.message : "Failed to load data",
                variant: "destructive",
            });
        } finally {
            setIsLoading(false);
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [user]); // Reload when user changes

    const triggerRefresh = () => {
        setRefreshTrigger((prev) => prev + 1);
    };

  return (
    <ExpenseDataContext.Provider
            value={{
                roommates,
                groups,
                expenses,
                isLoading,
                loadData,
                loadExpenses,
                refreshTrigger,
                triggerRefresh,
            }}
    >
            {children}
    </ExpenseDataContext.Provider>
  );
}

export function useExpenseData() {
  const context = useContext(ExpenseDataContext);
  if (context === undefined) {
    throw new Error("useExpenseData must be used within an ExpenseDataProvider");
  }
  return context;
}
