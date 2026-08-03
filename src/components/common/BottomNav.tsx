"use client";
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { LogOut, LayoutDashboard, Menu, Receipt, CircleDollarSign, Users, ArrowRightLeft, UserCog } from 'lucide-react';
import Link from 'next/link';
import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from '@/components/ui/sheet';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { useState } from 'react';
import { usePathname } from 'next/navigation';

const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Expenses', path: '/expenses', icon: Receipt },
    { name: 'Balances', path: '/balances', icon: CircleDollarSign },
    { name: 'Settlements', path: '/settlements', icon: ArrowRightLeft },
];

export function BottomNav() {
    const { profile, signOut } = useAuth();
    const pathname = usePathname() ?? "";
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const handleSignOut = async () => {
        await signOut();
    };

    const getInitials = (name?: string) => {
        if (!name) return 'U';
        return name.substring(0, 2).toUpperCase();
    };

    if (!profile) return null;

    return (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 flex h-16 items-center justify-around border-t bg-background/90 backdrop-blur-lg pb-safe">

            {navItems.map((item) => {
                const isActive = pathname === item.path;
                const Icon = item.icon;

                return (
                    <Link
                        key={item.path}
                        href={item.path}
                        className={`flex flex-col items-center justify-center w-full h-full gap-1 transition-colors
            ${isActive ? 'text-green-600' : 'text-muted-foreground hover:text-foreground'}
          `}
                    >
                        <div className={`flex items-center justify-center rounded-full p-1.5 ${isActive ? 'bg-green-100/80 shadow-sm text-green-700' : ''}`}>
                            <Icon className="h-5 w-5" />
                        </div>
                        <span className="text-[10px] font-medium leading-none">{item.name}</span>
                    </Link>
                );
            })}

            {/* More Options / Profile Menu */}
            <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                <SheetTrigger asChild>
                    <button className="flex flex-col items-center justify-center w-full h-full gap-1 text-muted-foreground hover:text-foreground transition-colors">
                        <div className={`flex items-center justify-center rounded-full p-1.5 ${['/roommates', '/users'].includes(pathname) ? 'bg-green-100/80 shadow-sm text-green-700' : ''}`}>
                            <Menu className="h-5 w-5" />
                        </div>
                        <span className="text-[10px] font-medium leading-none">More</span>
                    </button>
                </SheetTrigger>
                <SheetContent side="bottom" className="h-[auto] max-h-[85vh] rounded-t-[1.5rem] px-4 pt-8 pb-10 sm:max-w-none overflow-y-auto">

                    <SheetHeader className="mb-6 space-y-0 text-left">
                        <SheetTitle className="flex items-center gap-4">
                            <Avatar className="h-14 w-14 border border-green-100 shadow-sm">
                                <AvatarFallback className="bg-green-100 text-green-700 text-xl font-semibold">
                                    {getInitials(profile.username)}
                                </AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col gap-1.5">
                                <span className="text-xl font-bold leading-none">{profile.username}</span>
                                {profile.role === 'admin' ? (
                                    <Badge variant="secondary" className="w-fit bg-green-100 text-green-800 hover:bg-green-100 px-2 py-0.5 text-xs border-none">
                                        Admin Account
                                    </Badge>
                                ) : (
                                    <span className="text-sm text-muted-foreground font-medium">User Account</span>
                                )}
                            </div>
                        </SheetTitle>
                    </SheetHeader>

                    <div className="flex flex-col gap-2 pt-2 pb-6 border-b mb-6">
                        <Link
                            href="/roommates"
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-accent transition-colors"
                        >
                            <Users className="h-5 w-5 text-green-600" />
                            <span className="text-base font-medium">Roommates & Groups</span>
                        </Link>

                        {profile?.role === 'admin' && (
                            <Link
                                href="/users"
                                onClick={() => setIsMobileMenuOpen(false)}
                                className="flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-accent transition-colors"
                            >
                                <UserCog className="h-5 w-5 text-primary" />
                                <span className="text-base font-medium">Users & Permissions</span>
                            </Link>
                        )}
                    </div>

                    <div className="flex flex-col gap-4">
                        <Button
                            variant="destructive"
                            className="w-full justify-start gap-3 h-12 rounded-xl text-base font-medium shadow-sm active:scale-[0.98] transition-all"
                            onClick={() => {
                                setIsMobileMenuOpen(false);
                                handleSignOut();
                            }}
                        >
                            <LogOut className="h-5 w-5" />
                            Sign Out
                        </Button>
                    </div>
                </SheetContent>
            </Sheet>
        </nav>
    );
}

