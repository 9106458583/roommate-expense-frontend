"use client";
import { useState } from "react";
import { RoommateManager } from "./RoommateManager";
import { GroupManager } from "../Groups/GroupManager";
import { useExpenseData } from "@/contexts/ExpenseDataContext";
import { useAuth } from "@/contexts/AuthContext";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { migrateParticipants } from "@/services/api";
import { useToast } from "@/hooks/use-toast";

export function RoommatesPage() {
    const { roommates, groups, loadData } = useExpenseData();
    const { profile } = useAuth();
    const { toast } = useToast();
    const [isMigrating, setIsMigrating] = useState(false);

    const handleMigrate = async () => {
        setIsMigrating(true);
        try {
            const result = await migrateParticipants();
            toast({
                title: "Migration Complete",
                description: result.message,
            });
            await loadData();
        } catch (error) {
            toast({
                title: "Migration Failed",
                description: error instanceof Error ? error.message : "Failed to run migration",
                variant: "destructive",
            });
        } finally {
            setIsMigrating(false);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 py-2">
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-foreground mb-1">Roommates &amp; Groups</h1>
                    <p className="text-muted-foreground">Manage the people and groups involved in expenses.</p>
                </div>
            </div>

            {profile?.role === 'admin' && (
                <GroupManager groups={groups} roommates={roommates} onUpdate={loadData} />
            )}

            <RoommateManager roommates={roommates} onUpdate={loadData} />

            {profile?.role === 'admin' && (
                <Card className="border-amber-200 bg-amber-50 mt-8">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-amber-800">
                            Fix Historical Expenses (Admin Only)
                        </CardTitle>
                        <CardDescription className="text-amber-700">
                            If you added a new member and they appeared in old expenses, run this
                            one-time fix. It assigns the exact members from the time each expense
                            was recorded and prevents future new members from being retroactively
                            included.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleMigrate}
                            disabled={isMigrating}
                            className="border-amber-400 text-amber-800 hover:bg-amber-100"
                        >
                            {isMigrating ? 'Fixing...' : 'Fix Old Expenses'}
                        </Button>
                    </CardContent>
                </Card>
            )}
        </div>
    );
}
