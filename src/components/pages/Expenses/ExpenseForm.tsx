import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { DatePicker } from '@/components/ui/date-picker';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Badge } from '@/components/ui/badge';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { Roommate, Expense, Group } from '@/types';
import { calculateBalances, createExpense, updateExpense } from '@/services/api';
import { useToast } from '@/hooks/use-toast';

const expenseFormSchema = z.object({
  date: z.string().min(1, 'Date is required'),
  payer_id: z.string().min(1, 'Please select a payer'),
  amount: z.string().min(1, 'Amount is required').refine(
    (val) => !isNaN(Number(val)) && Number(val) > 0,
    'Amount must be a positive number'
  ),
  description: z.string().min(1, 'Description is required').max(200, 'Description is too long'),
});

type ExpenseFormValues = z.infer<typeof expenseFormSchema>;

interface ExpenseFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  roommates: Roommate[];
  groups?: Group[];
  expense?: Expense;
  onSuccess: () => void;
}

export function ExpenseForm({ open, onOpenChange, roommates, groups = [], expense, onSuccess }: ExpenseFormProps) {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [splitType, setSplitType] = useState<'all' | 'selected' | 'group'>('all');
  const [selectedParticipants, setSelectedParticipants] = useState<string[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');

  const form = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseFormSchema),
    defaultValues: {
      date: new Date().toISOString().split('T')[0],
      payer_id: '',
      amount: '',
      description: '',
    },
  });

  // Reset form when dialog opens/closes or expense changes
  useEffect(() => {
    if (open) {
      if (expense) {
        form.reset({
          date: expense.date,
          payer_id: expense.payer_id,
          amount: expense.amount.toString(),
          description: expense.description,
        });

        // Set split type and participants based on expense
        if (expense.participants && expense.participants.length > 0) {
          setSplitType('selected');
          setSelectedParticipants(expense.participants);
        } else {
          setSplitType('all');
          setSelectedParticipants([]);
        }
        setSelectedGroupId('');
      } else {
        form.reset({
          date: new Date().toISOString().split('T')[0],
          payer_id: '',
          amount: '',
          description: '',
        });
        setSplitType('all');
        setSelectedParticipants([]);
        setSelectedGroupId('');
      }
    }
  }, [open, expense, form]);

  const toggleParticipant = (roommateId: string) => {
    setSelectedParticipants(prev =>
      prev.includes(roommateId)
        ? prev.filter(id => id !== roommateId)
        : [...prev, roommateId]
    );
  };

  // When a group is chosen, auto-fill selected participants from that group
  const handleGroupSelect = (groupId: string) => {
    setSelectedGroupId(groupId);
    const group = groups.find(g => g.id === groupId);
    if (group) {
      setSelectedParticipants(group.member_ids);
    } else {
      setSelectedParticipants([]);
    }
  };

  const onSubmit = async (values: ExpenseFormValues) => {
    // Validate participants
    if (splitType === 'selected' && selectedParticipants.length === 0) {
      toast({ title: 'Error', description: 'Please select at least one participant', variant: 'destructive' });
      return;
    }
    if (splitType === 'group' && !selectedGroupId) {
      toast({ title: 'Error', description: 'Please select a group', variant: 'destructive' });
      return;
    }
    if (splitType === 'group' && selectedParticipants.length === 0) {
      toast({ title: 'Error', description: 'The selected group has no members', variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);
    try {
      const expenseData = {
        date: values.date,
        payer_id: values.payer_id,
        amount: Number(values.amount),
        description: values.description,
        // Always snapshot the exact participant IDs at save time.
        participants: splitType === 'all'
          ? roommates.map(r => r.id)
          : selectedParticipants,
      };

      if (expense) {
        await updateExpense(expense.id, expenseData);
        toast({ title: 'Success', description: 'Expense updated successfully' });
      } else {
        await createExpense(expenseData);
        toast({ title: 'Success', description: 'Expense added successfully' });
      }

      onSuccess();
      onOpenChange(false);
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to save expense',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const participantCount =
    splitType === 'all' ? roommates.length : selectedParticipants.length;
  const amount = form.watch('amount');
  const perPersonAmount =
    amount && !isNaN(Number(amount)) && participantCount > 0
      ? (Number(amount) / participantCount).toFixed(2)
      : '0.00';

  const selectedGroup = groups.find(g => g.id === selectedGroupId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{expense ? 'Edit Expense' : 'Add New Expense'}</DialogTitle>
          <DialogDescription>
            {expense ? 'Update the expense details below.' : 'Enter the details of the new expense.'}
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Date</FormLabel>
                  <FormControl>
                    <DatePicker
                      value={field.value}
                      onChange={(val) => field.onChange(val)}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="payer_id"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Payer</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select who paid" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {roommates.map((roommate) => (
                        <SelectItem key={roommate.id} value={roommate.id}>
                          {roommate.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="amount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Amount (₹)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Split Type Selection */}
            <div className="space-y-3">
              <Label>Split Between</Label>
              <RadioGroup value={splitType} onValueChange={(value: 'all' | 'selected' | 'group') => {
                setSplitType(value);
                if (value !== 'group') setSelectedGroupId('');
                if (value === 'all') setSelectedParticipants([]);
              }}>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="all" id="split-all" />
                  <Label htmlFor="split-all" className="font-normal cursor-pointer">
                    All roommates ({roommates.length} people)
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="selected" id="split-selected" />
                  <Label htmlFor="split-selected" className="font-normal cursor-pointer">
                    Selected people only
                  </Label>
                </div>
                {groups.length > 0 && (
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="group" id="split-group" />
                    <Label htmlFor="split-group" className="font-normal cursor-pointer">
                      Select a group
                    </Label>
                  </div>
                )}
              </RadioGroup>
            </div>

            {/* Group Selector */}
            {splitType === 'group' && (
              <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
                <Label htmlFor="group-select">Choose Group</Label>
                <Select value={selectedGroupId} onValueChange={handleGroupSelect}>
                  <SelectTrigger id="group-select">
                    <SelectValue placeholder="Select a group..." />
                  </SelectTrigger>
                  <SelectContent>
                    {groups.map(g => (
                      <SelectItem key={g.id} value={g.id}>
                        {g.name} ({g.member_ids.length} members)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {selectedGroup && (
                  <div className="flex flex-wrap gap-1 mt-1">
                    {selectedGroup.member_ids.map(id => {
                      const name = roommates.find(r => r.id === id)?.name ?? 'Unknown';
                      return (
                        <Badge key={id} variant="secondary" className="text-xs bg-green-100 text-green-800 border-green-200">
                          {name}
                        </Badge>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Manual Participant Selection */}
            {splitType === 'selected' && (
              <div className="space-y-3 p-4 border rounded-lg bg-muted/30">
                <Label>Select Participants</Label>
                <div className="space-y-2">
                  {roommates.map((roommate) => (
                    <div key={roommate.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`participant-${roommate.id}`}
                        checked={selectedParticipants.includes(roommate.id)}
                        onCheckedChange={() => toggleParticipant(roommate.id)}
                      />
                      <Label
                        htmlFor={`participant-${roommate.id}`}
                        className="font-normal cursor-pointer"
                      >
                        {roommate.name}
                      </Label>
                    </div>
                  ))}
                </div>
                {selectedParticipants.length > 0 && (
                  <p className="text-sm text-muted-foreground">
                    {selectedParticipants.length} {selectedParticipants.length === 1 ? 'person' : 'people'} selected
                  </p>
                )}
              </div>
            )}

            {/* Per Person Amount Display */}
            {amount && participantCount > 0 && (
              <div className="p-3 bg-primary/10 border border-primary/20 rounded-lg">
                <p className="text-sm font-medium">
                  Per person: <span className="text-lg text-green-600">₹{perPersonAmount}</span>
                  <span className="text-muted-foreground ml-2">
                    ({participantCount} {participantCount === 1 ? 'person' : 'people'})
                  </span>
                </p>
              </div>
            )}

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., Groceries from Walmart"
                      className="resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Saving...' : expense ? 'Update' : 'Add Expense'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
