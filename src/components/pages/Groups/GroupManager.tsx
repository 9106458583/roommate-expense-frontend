import { useState } from 'react';
import { Plus, Pencil, Trash2, Users2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';
import { createGroup, updateGroup, deleteGroup } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import type { Group, Roommate } from '@/types';

interface GroupManagerProps {
    groups: Group[];
    roommates: Roommate[];
    onUpdate: () => void;
}

export function GroupManager({ groups, roommates, onUpdate }: GroupManagerProps) {
    const { profile } = useAuth();
    const isAdmin = profile?.role === 'admin';

    const [addOpen, setAddOpen] = useState(false);
    const [editOpen, setEditOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
    const [groupName, setGroupName] = useState('');
    const [memberIds, setMemberIds] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    const resetForm = () => {
        setGroupName('');
        setMemberIds([]);
        setSelectedGroup(null);
    };

    const toggleMember = (id: string) => {
        setMemberIds(prev =>
            prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]
        );
    };

    const handleCreate = async () => {
        if (!groupName.trim()) {
            toast({ title: 'Error', description: 'Group name is required.', variant: 'destructive' });
            return;
        }
        if (memberIds.length === 0) {
            toast({ title: 'Error', description: 'Select at least one member.', variant: 'destructive' });
            return;
        }
        setIsLoading(true);
        try {
            await createGroup(groupName.trim(), memberIds);
            toast({ title: 'Success', description: `Group "${groupName.trim()}" created.` });
            setAddOpen(false);
            resetForm();
            onUpdate();
        } catch (err) {
            toast({ title: 'Error', description: err instanceof Error ? err.message : 'Failed to create group.', variant: 'destructive' });
        } finally {
            setIsLoading(false);
        }
    };

    const handleEdit = async () => {
        if (!selectedGroup) return;
        if (!groupName.trim()) {
            toast({ title: 'Error', description: 'Group name is required.', variant: 'destructive' });
            return;
        }
        if (memberIds.length === 0) {
            toast({ title: 'Error', description: 'Select at least one member.', variant: 'destructive' });
            return;
        }
        setIsLoading(true);
        try {
            await updateGroup(selectedGroup.id, groupName.trim(), memberIds);
            toast({ title: 'Success', description: `Group "${groupName.trim()}" updated.` });
            setEditOpen(false);
            resetForm();
            onUpdate();
        } catch (err) {
            toast({ title: 'Error', description: err instanceof Error ? err.message : 'Failed to update group.', variant: 'destructive' });
        } finally {
            setIsLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!selectedGroup) return;
        setIsLoading(true);
        try {
            await deleteGroup(selectedGroup.id);
            toast({ title: 'Success', description: `Group "${selectedGroup.name}" deleted.` });
            setDeleteOpen(false);
            resetForm();
            onUpdate();
        } catch (err) {
            toast({ title: 'Error', description: 'Failed to delete group.', variant: 'destructive' });
        } finally {
            setIsLoading(false);
        }
    };

    const openEdit = (group: Group) => {
        setSelectedGroup(group);
        setGroupName(group.name);
        setMemberIds(group.member_ids);
        setEditOpen(true);
    };

    const openDelete = (group: Group) => {
        setSelectedGroup(group);
        setDeleteOpen(true);
    };

    const getMemberName = (id: string) =>
        roommates.find(r => r.id === id)?.name ?? 'Unknown';

    if (!isAdmin) return null; // Only admin can manage groups

    return (
        <>
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between">
                        <div>
                            <CardTitle className="flex items-center gap-2">
                                <Users2 className="h-5 w-5" />
                                Manage Groups
                            </CardTitle>
                            <CardDescription>
                                Create groups to split expenses easily.
                            </CardDescription>
                        </div>
                        <Button onClick={() => { resetForm(); setAddOpen(true); }}>
                            <Plus className="h-4 w-4 mr-2" />
                            New Group
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    {groups.length === 0 ? (
                        <p className="text-sm text-muted-foreground text-center py-6">
                            No groups yet. Create one to use it in expense splits.
                        </p>
                    ) : (
                        <div className="space-y-2">
                            {groups.map(group => {
                                const memberBadges = group.member_ids.map(id => (
                                    <Badge key={id} variant="secondary" className="text-xs bg-green-100 text-green-800 border-green-200">
                                        {getMemberName(id)}
                                    </Badge>
                                ));
                                return (
                                    <div
                                        key={group.id}
                                        className="flex items-start justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
                                    >
                                        <div className="space-y-1">
                                            <div className="font-medium">{group.name}</div>
                                            <div className="flex flex-wrap gap-1 mt-1">{memberBadges}</div>
                                        </div>
                                        <div className="flex gap-1 ml-2 shrink-0">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => openEdit(group)}
                                                className="h-8 w-8 p-0 hover:bg-blue-100 hover:text-blue-700"
                                            >
                                                <Pencil className="h-4 w-4" />
                                            </Button>
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => openDelete(group)}
                                                className="h-8 w-8 p-0 hover:bg-red-100 hover:text-red-700"
                                            >
                                                <Trash2 className="h-4 w-4 text-destructive" />
                                            </Button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Create Group Dialog */}
            <Dialog open={addOpen} onOpenChange={v => { setAddOpen(v); if (!v) resetForm(); }}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>New Group</DialogTitle>
                        <DialogDescription>Give the group a name and select its members.</DialogDescription>
                    </DialogHeader>
                    <GroupForm
                        groupName={groupName}
                        onGroupNameChange={setGroupName}
                        memberIds={memberIds}
                        onToggleMember={toggleMember}
                        roommates={roommates}
                    />
                    <DialogFooter>
                        <Button variant="outline" onClick={() => { setAddOpen(false); resetForm(); }}>
                            Cancel
                        </Button>
                        <Button onClick={handleCreate} disabled={isLoading}>
                            {isLoading ? 'Creating...' : 'Create Group'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Edit Group Dialog */}
            <Dialog open={editOpen} onOpenChange={v => { setEditOpen(v); if (!v) resetForm(); }}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Edit Group</DialogTitle>
                        <DialogDescription>Update group name or members.</DialogDescription>
                    </DialogHeader>
                    <GroupForm
                        groupName={groupName}
                        onGroupNameChange={setGroupName}
                        memberIds={memberIds}
                        onToggleMember={toggleMember}
                        roommates={roommates}
                    />
                    <DialogFooter>
                        <Button variant="outline" onClick={() => { setEditOpen(false); resetForm(); }}>
                            Cancel
                        </Button>
                        <Button onClick={handleEdit} disabled={isLoading}>
                            {isLoading ? 'Saving...' : 'Save Changes'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Delete Confirmation */}
            <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Group</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete <strong>{selectedGroup?.name}</strong>?
                            This won't affect existing expenses.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => { setDeleteOpen(false); resetForm(); }}>
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleDelete}
                            disabled={isLoading}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            {isLoading ? 'Deleting...' : 'Delete'}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
}

// ── Internal reusable form ──────────────────────────────────────────────────
interface GroupFormProps {
    groupName: string;
    onGroupNameChange: (v: string) => void;
    memberIds: string[];
    onToggleMember: (id: string) => void;
    roommates: Roommate[];
}

function GroupForm({ groupName, onGroupNameChange, memberIds, onToggleMember, roommates }: GroupFormProps) {
    return (
        <div className="space-y-4 py-2">
            <div className="space-y-2">
                <Label htmlFor="group-name">Group Name</Label>
                <Input
                    id="group-name"
                    value={groupName}
                    onChange={e => onGroupNameChange(e.target.value)}
                    placeholder="e.g. Kitchen Team"
                />
            </div>
            <div className="space-y-2">
                <Label>Members</Label>
                <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                    {roommates.map(r => (
                        <div key={r.id} className="flex items-center space-x-2">
                            <Checkbox
                                id={`grp-member-${r.id}`}
                                checked={memberIds.includes(r.id)}
                                onCheckedChange={() => onToggleMember(r.id)}
                            />
                            <Label htmlFor={`grp-member-${r.id}`} className="font-normal cursor-pointer">
                                {r.name}
                            </Label>
                        </div>
                    ))}
                </div>
                {memberIds.length > 0 && (
                    <p className="text-xs text-muted-foreground">{memberIds.length} member{memberIds.length > 1 ? 's' : ''} selected</p>
                )}
            </div>
        </div>
    );
}
