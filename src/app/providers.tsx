"use client";

import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { ExpenseDataProvider } from '@/contexts/ExpenseDataContext';
import { LoadingProvider } from '@/contexts/loading-context';
import { AppLayout } from '@/components/common/AppLayout';
import { Toaster } from '@/components/ui/toaster';
import { LoginForm } from '@/components/auth/LoginForm';
import { ReactNode, Suspense } from 'react';

function AppContent({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="flex justify-center items-center min-h-screen">Loading...</div>;
  }

  if (!user) {
    return <LoginForm />;
  }

  return (
    <ExpenseDataProvider>
      <AppLayout>
        <Suspense fallback={<div className="flex flex-1 justify-center items-center min-h-[50vh]">Loading...</div>}>
          {children}
        </Suspense>
      </AppLayout>
    </ExpenseDataProvider>
  );
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <LoadingProvider>
      <AuthProvider>
        <AppContent>
          {children}
        </AppContent>
        <Toaster />
      </AuthProvider>
    </LoadingProvider>
  );
}
