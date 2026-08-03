import { useState, useEffect, useCallback } from 'react';
import { ShieldCheck, ShieldOff, Users, RefreshCw, UserPlus, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Loader } from '@/components/ui/loader';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from '@/hooks/use-toast';
import { getUsers, updateUserRole, updateUserPermissions, createUserByAdmin, updateUserBasic, deleteUser, type UserRecord } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';

// Permissions that are enforced on the server (read is always allowed)
const PERMISSION_GROUPS = [
    {
        resource: 'Expenses',
        permissions: [
            { key: 'expenses_add', label: 'Add' },
            { key: 'expenses_edit', label: 'Edit' },
            { key: 'expenses_delete', label: 'Delete' },
        ],
    },
    {
        resource: 'Roommates',
        permissions: [
            { key: 'roommates_add', label: 'Add' },
            { key: 'roommates_edit', label: 'Edit' },
        ],
    },
];

const PermissionItem = ({ user, perms, perm, handleToggle }: any) => {
    return (
        <div className="flex items-center gap-2">
            <Switch
                id={`${user.id}-${perm.key}`}
                checked={perms[perm.key] === true}
                onCheckedChange={(v) => handleToggle(user, perm.key, v)}
                className="scale-75 origin-left"
            />
            <Label htmlFor={`${user.id}-${perm.key}`} className="text-xs font-normal cursor-pointer">
                {perm.label}
            </Label>
        </div>
    );
};

const PermissionGroup = ({ user, perms, group, handleToggle }: any) => {
    return (
        <div className="min-w-[140px]">
            <p className="text-xs font-semibold text-muted-foreground mb-2">{group.resource}</p>
            <div className="space-y-1.5">
                {group.permissions.map((perm: any) => (
                    <PermissionItem
                        key={`${group.resource}-${perm.key}`}
                        user={user}
                        perms={perms}
                        resourceName={group.resource}
                        perm={perm}
                        handleToggle={handleToggle}
                    />
                ))}
            </div>
        </div>
    );
};

import { UserFormDialog } from './UserFormDialog';

const UserCard = ({ user, profile, updatingId, handleRoleChange, handlePermissionToggle, onEdit, onDelete }: any) => {
    const isSelf = profile?.id === user.id;
    const isUpdating = updatingId === user.id;
    const isAdmin = user.role === 'admin';
    const perms = (user.permissions as Record<string, boolean>) || {};

    const formatDate = (d: string) =>
        new Date(d).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });

    return (
        <div className={`border rounded-lg overflow-hidden ${isSelf ? 'border-green-300 bg-green-50' : 'border-border'}`}>
            <div className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${isAdmin ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                        {user.username.charAt(0).toUpperCase()}
                    </div>
                    <div>
                        <div className="flex items-center gap-1.5">
                            <span className="font-medium text-sm">{user.username}</span>
                            {isSelf && <span className="text-xs text-muted-foreground">(you)</span>}
                        </div>
                        <div className="text-xs text-muted-foreground">Joined {formatDate(user.created_at)}</div>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <Badge variant="secondary" className={isAdmin ? 'bg-green-100 text-green-800 border-green-200' : 'bg-gray-100 text-gray-600 border-gray-200'}>
                        {isAdmin ? 'Admin' : 'User'}
                    </Badge>
                    {!isSelf && (
                        isAdmin ? (
                            <Button variant="outline" size="sm" onClick={() => handleRoleChange(user, 'user')} disabled={isUpdating} className="gap-1.5 text-orange-700 border-orange-300 hover:bg-orange-50">
                                <ShieldOff className="h-3.5 w-3.5" />
                                {isUpdating ? 'Saving…' : 'Make User'}
                            </Button>
                        ) : (
                            <Button variant="outline" size="sm" onClick={() => handleRoleChange(user, 'admin')} disabled={isUpdating} className="gap-1.5 text-green-700 border-green-300 hover:bg-green-50">
                                <ShieldCheck className="h-3.5 w-3.5" />
                                {isUpdating ? 'Saving…' : 'Make Admin'}
                            </Button>
                        )
                    )}
                    {!isSelf && (
                        <div className="flex items-center gap-1 border-l pl-2 ml-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-50" onClick={() => onEdit(user)} disabled={isUpdating}>
                                <Pencil className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={() => onDelete(user)} disabled={isUpdating}>
                                <Trash2 className="h-4 w-4" />
                            </Button>
                        </div>
                    )}
                </div>
            </div>

            {!isAdmin && !isSelf && (
                <div className="border-t px-4 py-3 bg-muted/20">
                    <div className="flex flex-wrap gap-6">
                        {PERMISSION_GROUPS.map((group) => (
                            <PermissionGroup
                                key={group.resource}
                                user={user}
                                perms={perms}
                                group={group}
                                handleToggle={handlePermissionToggle}
                            />
                        ))}
                    </div>
                </div>
            )}
            {isAdmin && (
                <div className="border-t px-4 py-2 bg-muted/10 text-xs text-muted-foreground">
                    Admin — full access to everything
                </div>
            )}
            {isSelf && !isAdmin && (
                <div className="border-t px-4 py-2 bg-green-50 text-xs text-muted-foreground">
                    Your own permissions (view-only)
                </div>
            )}
        </div>
    );
};

export function UserManager() {
    const { profile } = useAuth();
    const [users, setUsers] = useState<UserRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState<string | null>(null);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<UserRecord | null>(null);
    const [userToDelete, setUserToDelete] = useState<UserRecord | null>(null);

    const loadUsers = useCallback(async () => {
        setIsLoading(true);
        try {
            const data = await getUsers();
            setUsers(data);
        } catch {
            toast({ title: 'Error', description: 'Failed to load users.', variant: 'destructive' });
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => { loadUsers(); }, [loadUsers]);

    const handleRoleChange = async (user: UserRecord, newRole: 'admin' | 'user') => {
        setUpdatingId(user.id);
        try {
            const updated = await updateUserRole(user.id, newRole);
            setUsers(prev => prev.map(u => (u.id === updated.id ? updated : u)));
            toast({ title: 'Role Updated', description: `${user.username} is now ${newRole === 'admin' ? 'an Admin' : 'a User'}.` });
        } catch (err) {
            toast({ title: 'Error', description: err instanceof Error ? err.message : 'Failed to update role.', variant: 'destructive' });
        } finally {
            setUpdatingId(null);
        }
    };

    const handlePermissionToggle = async (user: UserRecord, permKey: string, value: boolean) => {
        const currentPerms = (user.permissions as Record<string, boolean>) || {};
        const newPerms = { ...currentPerms, [permKey]: value };
        // Optimistic update
        setUsers(prev => prev.map(u => u.id === user.id ? { ...u, permissions: newPerms } : u));
        try {
            const updated = await updateUserPermissions(user.id, newPerms);
            setUsers(prev => prev.map(u => u.id === updated.id ? updated : u));
        } catch {
            // Revert on failure
            setUsers(prev => prev.map(u => u.id === user.id ? { ...u, permissions: currentPerms } : u));
            toast({ title: 'Error', description: 'Failed to update permission.', variant: 'destructive' });
        }
    };

    const handleFormSubmit = async (data: { username: string; password?: string; role: 'admin' | 'user' }) => {
        if (editingUser) {
            const updated = await updateUserBasic(editingUser.id, { username: data.username, password: data.password });
            setUsers(prev => prev.map(u => (u.id === updated.id ? { ...u, ...updated } : u)));
            toast({ title: 'User Updated', description: `Successfully updated ${updated.username}.` });
        } else {
            const created = await createUserByAdmin(data);
            setUsers(prev => [...prev, created]);
            toast({ title: 'User Created', description: `Successfully added ${created.username}.` });
        }
    };

    const handleDeleteClick = (user: UserRecord) => {
        if (user.id === profile?.id) return;
        setUserToDelete(user);
    };

    const handleConfirmDelete = async () => {
        if (!userToDelete) return;

        setUpdatingId(userToDelete.id);
        try {
            await deleteUser(userToDelete.id);
            setUsers(prev => prev.filter(u => u.id !== userToDelete.id));
            toast({ title: 'User Deleted', description: `Successfully deleted ${userToDelete.username}.` });
        } catch (err) {
            toast({ title: 'Error', description: err instanceof Error ? err.message : 'Failed to delete user.', variant: 'destructive' });
        } finally {
            setUpdatingId(null);
            setUserToDelete(null);
        }
    };

    const openCreateForm = () => {
        setEditingUser(null);
        setIsFormOpen(true);
    };

    const openEditForm = (user: UserRecord) => {
        setEditingUser(user);
        setIsFormOpen(true);
    };

    return (
        <Card>
            <CardHeader>
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="flex items-center gap-2">
                            <Users className="h-5 w-5" />
                            User Management
                        </CardTitle>
                        <CardDescription>Manage roles and permissions for each user</CardDescription>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <Button onClick={openCreateForm} className="gap-2" size="sm">
                            <UserPlus className="h-4 w-4" />
                            Add User
                        </Button>
                        <Button variant="outline" size="sm" onClick={loadUsers} disabled={isLoading} className="gap-2">
                            <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                            Refresh
                        </Button>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                {isLoading ? (
                    <div className="flex justify-center py-8"><Loader size="lg" /></div>
                ) : users.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-6">No users found.</p>
                ) : (
                    <div className="space-y-3">
                        {users.map(user => (
                            <UserCard
                                key={user.id}
                                user={user}
                                profile={profile}
                                updatingId={updatingId}
                                handleRoleChange={handleRoleChange}
                                handlePermissionToggle={handlePermissionToggle}
                                onEdit={openEditForm}
                                onDelete={handleDeleteClick}
                            />
                        ))}
                    </div>
                )}
            </CardContent>

            <UserFormDialog
                isOpen={isFormOpen}
                onOpenChange={setIsFormOpen}
                user={editingUser}
                onSubmit={handleFormSubmit}
            />

            <AlertDialog open={!!userToDelete} onOpenChange={(open) => !open && setUserToDelete(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete the user
                            "{userToDelete?.username}" from the platform.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={updatingId === userToDelete?.id}>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={(e) => {
                                e.preventDefault();
                                handleConfirmDelete();
                            }}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                            disabled={updatingId === userToDelete?.id}
                        >
                            {updatingId === userToDelete?.id ? <Loader className="mr-2 h-4 w-4 animate-spin" /> : null}
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </Card>
    );
}
