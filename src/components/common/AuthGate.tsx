"use client";

import { Suspense, type ReactNode } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { LoginForm } from "@/components/auth/LoginForm";
import { AppLayout } from "@/components/common/AppLayout";
import { ExpenseDataProvider } from "@/contexts/ExpenseDataContext";

export function AuthGate({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">Loading...</div>
    );
  }

  if (!user) {
    return <LoginForm />;
  }

  return (
    <ExpenseDataProvider>
      <AppLayout>
        <Suspense
          fallback={
            <div className="flex justify-center items-center h-full min-h-[50vh]">
              Loading...
            </div>
          }
        >
          {children}
        </Suspense>
      </AppLayout>
    </ExpenseDataProvider>
  );
}
