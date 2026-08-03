"use client";
import { useState } from 'react';
import { Pencil, Plus, Trash2, Users } from 'lucide-react';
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
import { toast } from '@/hooks/use-toast';
import { createRoommate, updateRoommate, deleteRoommate } from '@/services/api';
import { useAuth } from '@/contexts/AuthContext';
import type { Roommate } from '@/types';

interface RoommateManagerProps {
  roommates: Roommate[];
  onUpdate: () => void;
}

export function RoommateManager({ roommates, onUpdate }: RoommateManagerProps) {
  const { can, profile } = useAuth();
  const isAdmin = profile?.role === 'admin';
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedRoommate, setSelectedRoommate] = useState<Roommate | null>(null);
  const [deletePassword, setDeletePassword] = useState('');
  const [newName, setNewName] = useState('');
  const [newUpi, setNewUpi] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleAddRoommate = async () => {
    if (!newName.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter a name',
        variant: 'destructive',
      });
      return;
    }
    if (!newUpi.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter a UPI ID (required)',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    try {
      await createRoommate(newName.trim(), newUpi.trim());
      toast({
        title: 'Success',
        description: 'Roommate added successfully',
      });
      setIsAddDialogOpen(false);
      setNewName('');
      setNewUpi('');
      onUpdate();

    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to add roommate',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditRoommate = async () => {
    if (!selectedRoommate || !newName.trim()) {
      toast({
        title: 'Error',
        description: 'Please enter a name',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);
    try {
      // Only admins can update the UPI ID
      await updateRoommate(selectedRoommate.id, newName.trim(), isAdmin ? newUpi.trim() : undefined);
      toast({
        title: 'Success',
        description: 'Roommate updated successfully',
      });
      setIsEditDialogOpen(false);
      setSelectedRoommate(null);
      setNewName('');
      setNewUpi('');
      onUpdate();

    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update roommate name',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteRoommate = async () => {
    if (!selectedRoommate) return;

    setIsLoading(true);
    try {
      await deleteRoommate(selectedRoommate.id, deletePassword);
      toast({
        title: 'Success',
        description: 'Roommate deleted successfully',
      });
      setIsDeleteDialogOpen(false);
      setSelectedRoommate(null);
      setDeletePassword('');
      onUpdate();

    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to delete roommate. They may have associated expenses.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const openEditDialog = (roommate: Roommate) => {
    setSelectedRoommate(roommate);
    setNewName(roommate.name);
    // only admins can edit UPI ID
    setNewUpi(isAdmin ? (roommate as any).upi_id || '' : '');
    setIsEditDialogOpen(true);
  };

  const openDeleteDialog = (roommate: Roommate) => {
    setSelectedRoommate(roommate);
    setIsDeleteDialogOpen(true);
  };

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Manage Roommates
              </CardTitle>
              <CardDescription>Add, edit, or remove roommates</CardDescription>
            </div>
            {can('roommates_add') && (
              <Button onClick={() => setIsAddDialogOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add Roommate
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {roommates.map((roommate) => (
              <div
                key={roommate.id}
                className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 transition-colors"
              >
                <div>
                  <div className="font-medium">{roommate.name}</div>
                  {(
                    (roommate as any).upi_id
                  ) && (
                      <div className="text-xs text-muted-foreground">{(roommate as any).upi_id}</div>
                    )}
                </div>
                <div className="flex gap-2">
                  {can('roommates_edit') && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openEditDialog(roommate)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                  )}
                  {can('roommates_delete') && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => openDeleteDialog(roommate)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Add Roommate Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Roommate</DialogTitle>
            <DialogDescription>
              Enter the name of the new roommate
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="new-name">Name</Label>
              <Input
                id="new-name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Enter name"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleAddRoommate();
                  }
                }}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-upi">UPI ID (required)</Label>
              <Input
                id="new-upi"
                value={newUpi}
                onChange={(e) => setNewUpi(e.target.value)}
                placeholder="example@upi"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleAddRoommate();
                  }
                }}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsAddDialogOpen(false);
                setNewName('');
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleAddRoommate} disabled={isLoading}>
              {isLoading ? 'Adding...' : 'Add Roommate'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Roommate Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Roommate Name</DialogTitle>
            <DialogDescription>
              Update the name for {selectedRoommate?.name}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="edit-name">Name</Label>
              <Input
                id="edit-name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Enter new name"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleEditRoommate();
                  }
                }}
              />
            </div>
            {isAdmin && (
              <div className="space-y-2">
                <Label htmlFor="edit-upi">UPI ID</Label>
                <Input
                  id="edit-upi"
                  value={newUpi}
                  onChange={(e) => setNewUpi(e.target.value)}
                  placeholder="example@upi"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleEditRoommate();
                    }
                  }}
                />
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsEditDialogOpen(false);
                setSelectedRoommate(null);
                setNewName('');
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleEditRoommate} disabled={isLoading}>
              {isLoading ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete {selectedRoommate?.name}. This action cannot be undone.
              Note: You cannot delete a roommate who has associated expenses.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <div className="flex w-full items-center gap-3">
              <div className="flex-1">
                <label htmlFor="delete-password" className="sr-only">Admin Password</label>
                <Input id="delete-password" type="password" value={deletePassword} onChange={(e) => setDeletePassword(e.target.value)} placeholder="Admin password" aria-label="Admin password" />
              </div>
              <div className="flex items-center gap-2">
                <AlertDialogCancel
                  onClick={() => {
                    setIsDeleteDialogOpen(false);
                    setSelectedRoommate(null);
                    setDeletePassword('');
                  }}
                  className="h-10 min-w-[88px]"
                >
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleDeleteRoommate}
                  disabled={isLoading}
                  className="h-10 min-w-[88px] bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  {isLoading ? 'Deleting...' : 'Delete'}
                </AlertDialogAction>
              </div>
            </div>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

