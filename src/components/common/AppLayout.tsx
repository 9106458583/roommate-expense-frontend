import { ReactNode } from 'react';
import { Sidebar } from './Sidebar';
import { BottomNav } from './BottomNav';

interface AppLayoutProps {
    children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
    return (
        <div className="flex flex-col md:flex-row h-[100dvh] w-full overflow-hidden bg-background">
            {/* Desktop Sidebar */}
            <Sidebar />

            {/* Mobile Top Header (Just Logo) */}
            <div className="md:hidden shrink-0 z-40 flex h-24 items-center justify-center border-b bg-background/80 px-4 backdrop-blur-md pt-2">
                <img src="/logo.svg" alt="SPLIT Logo" className="h-20 w-auto drop-shadow-sm" />
            </div>

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col relative overflow-y-auto pb-16 md:pb-0 scroll-smooth">
                <div className="container mx-auto max-w-7xl p-4 md:p-8 flex-1">
                    {children}
                </div>
            </main>

            {/* Mobile Bottom Navigation */}
            <BottomNav />
        </div>
    );
}
