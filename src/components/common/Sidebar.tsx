"use client";
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { LogOut, LayoutDashboard, Receipt, CircleDollarSign, Users, ArrowRightLeft, UserCog } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Expenses', path: '/expenses', icon: Receipt },
    { name: 'Balances', path: '/balances', icon: CircleDollarSign },
    { name: 'Settlements', path: '/settlements', icon: ArrowRightLeft },
    { name: 'Roommates', path: '/roommates', icon: Users },
    { name: 'Users & Permissions', path: '/users', icon: UserCog, adminOnly: true },
];

export function Sidebar() {
    const { profile, signOut } = useAuth();
    const pathname = usePathname();

    const handleSignOut = async () => {
        await signOut();
    };

    const getInitials = (name?: string) => {
        if (!name) return 'U';
        return name.substring(0, 2).toUpperCase();
    };

    return (
        <aside className="hidden md:flex flex-col w-64 h-screen border-r bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0">

            {/* Brand & Logo */}
            <div className="h-28 flex items-center justify-center px-6 border-b">
                <Link href="/" className="flex items-center justify-center transition-opacity hover:opacity-80 pt-2">
                    <img src="/logo.svg" alt="SPLIT Logo" className="h-20 w-auto drop-shadow-md" />
                </Link>
            </div>

            {/* Navigation Links */}
            <div className="flex-1 overflow-auto py-6 px-4">
                <nav className="flex flex-col gap-2">
                    {navItems.map((item) => {
                        if (item.adminOnly && profile?.role !== 'admin') {
                            return null;
                        }

                        const isActive = pathname === item.path;
                        const Icon = item.icon;

                        return (
                            <Link
                                key={item.path}
                                href={item.path}
                                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all
                  ${isActive
                                        ? 'bg-green-100 text-green-800 shadow-sm'
                                        : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'
                                    }
                `}
                            >
                                <Icon className={`h-4 w-4 ${isActive ? 'text-green-700' : ''}`} />
                                {item.name}
                            </Link>
                        );
                    })}
                </nav>
            </div>

            {/* User Profile & Actions */}
            {profile && (
                <div className="mt-auto p-4 border-t">
                    <div className="flex flex-col gap-4">
                        <div className="flex items-center gap-3 px-2">
                            <Avatar className="h-10 w-10 border border-green-100">
                                <AvatarFallback className="bg-green-100 text-green-700 font-semibold">
                                    {getInitials(profile.username)}
                                </AvatarFallback>
                            </Avatar>
                            <div className="flex flex-col overflow-hidden">
                                <span className="text-sm font-semibold truncate">{profile.username}</span>
                                {profile.role === 'admin' ? (
                                    <Badge variant="secondary" className="w-fit text-[10px] h-4 mt-0.5 px-1 bg-green-100 text-green-800 border-none">
                                        Admin
                                    </Badge>
                                ) : (
                                    <span className="text-xs text-muted-foreground truncate">User Account</span>
                                )}
                            </div>
                        </div>

                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                className="w-full gap-2 text-muted-foreground hover:text-red-600 hover:bg-red-50 hover:border-red-200 transition-colors"
                                onClick={handleSignOut}
                            >
                                <LogOut className="h-4 w-4" />
                                Sign Out
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </aside>
    );
}

