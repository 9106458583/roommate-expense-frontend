"use client";
import { UserManager } from "./UserManager";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export function UsersPage() {
    const { profile } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (profile?.role !== 'admin') {
            router.replace("/");
        }
    }, [profile?.role, router]);

    if (profile?.role !== 'admin') {
        return null;
    }

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-2">
                <div>
                    <h1 className="text-3xl font-bold text-foreground mb-1">Users &amp; Permissions</h1>
                    <p className="text-muted-foreground">Manage user accounts and administrative roles.</p>
                </div>
            </div>

            <UserManager />
        </div>
    );
}
