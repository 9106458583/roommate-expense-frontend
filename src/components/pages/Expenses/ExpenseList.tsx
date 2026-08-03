import { useEffect, useState } from 'react';
import { ExpenseFilters, type ExpenseFilters as FilterType } from './ExpenseFilters';
import { getExpenses, getExpensesByDateRange, deleteAllExpenses, deleteExpensesByMonth } from '@/services/api';
import { Loader } from '@/components/ui/loader';
import { cn } from '@/lib/utils';

import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Badge } from '@/components/ui/badge';
import { Pencil, Trash2, Users, AlertTriangle, ArrowUpDown, ArrowUp, ArrowDown, CalendarX2 } from 'lucide-react';
import type { ExpenseWithPayer, Roommate } from '@/types';
import { deleteExpense } from '@/services/api';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/contexts/AuthContext';

interface ExpenseListProps {
  roommates: Roommate[];
  onEdit: (expense: ExpenseWithPayer) => void;
  onDelete: () => void;
  refreshTrigger?: number; // Add trigger to refresh data
};

export function ExpenseList({ roommates, onEdit, onDelete, refreshTrigger }: ExpenseListProps) {
  const { toast } = useToast();
  const { profile, can } = useAuth();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteAllDialogOpen, setDeleteAllDialogOpen] = useState(false);
  const [expenseToDelete, setExpenseToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDeletingAll, setIsDeletingAll] = useState(false);
  const [deleteMonthDialogOpen, setDeleteMonthDialogOpen] = useState(false);
  const [isDeletingMonth, setIsDeletingMonth] = useState(false);
  const [expenses, setExpenses] = useState<ExpenseWithPayer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filters, setFilters] = useState<FilterType>({ payerId: '', participantId: '', startDate: '', endDate: '', month: '' });
  const [currentPage, setCurrentPage] = useState(1);
  const [sortField, setSortField] = useState<string>('date');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // const handleDeleteAllClick = () => {
  //   setDeleteAllDialogOpen(true);
  // };

  const handleDeleteAllConfirm = async () => {
    setIsDeletingAll(true);
    try {
      const result = await deleteAllExpenses();
      toast({
        title: 'Success',
        description: `${result.deletedCount} expenses deleted successfully`,
      });
      onDelete();
      setDeleteAllDialogOpen(false);
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to delete all expenses',
        variant: 'destructive',
      });
    } finally {
      setIsDeletingAll(false);
    }
  };

  const handleDeleteMonthConfirm = async () => {
    if (!filters.month) return;
    setIsDeletingMonth(true);
    try {
      const result = await deleteExpensesByMonth(filters.month);
      toast({
        title: 'Success',
        description: `${result.deletedCount} expense${result.deletedCount !== 1 ? 's' : ''} deleted for ${getMonthLabel(filters.month)}`,
      });
      onDelete();
      setDeleteMonthDialogOpen(false);
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to delete month expenses',
        variant: 'destructive',
      });
    } finally {
      setIsDeletingMonth(false);
    }
  };

  // Helper: convert "2026-02" → "February 2026"
  const getMonthLabel = (yearMonth: string) => {
    const [year, month] = yearMonth.split('-').map(Number);
    return new Date(year, month - 1, 1).toLocaleString('en-US', { month: 'long', year: 'numeric' });
  };

  const handleDeleteClick = (expenseId: string) => {
    setExpenseToDelete(expenseId);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!expenseToDelete) return;

    setIsDeleting(true);
    try {
      await deleteExpense(expenseToDelete);
      toast({
        title: 'Success',
        description: 'Expense deleted successfully',
      });
      onDelete();
      setDeleteDialogOpen(false);
      setExpenseToDelete(null);
    } catch (error) {
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to delete expense',
        variant: 'destructive',
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const loadExpenses = async () => {
    setIsLoading(true);
    try {
      let baseExpenses: ExpenseWithPayer[];

      // First apply date filters via API (if any)
      if (filters.startDate && filters.endDate) {
        baseExpenses = await getExpensesByDateRange(filters.startDate, filters.endDate);
      } else if (filters.startDate) {
        baseExpenses = await getExpensesByDateRange(filters.startDate, '2099-12-31');
      } else if (filters.endDate) {
        baseExpenses = await getExpensesByDateRange('1970-01-01', filters.endDate);
      } else {
        baseExpenses = await getExpenses();
      }

      // Apply payer filter on the client
      let filteredExpenses =
        filters.payerId && filters.payerId !== 'all'
          ? baseExpenses.filter((e) => e.payer_id === filters.payerId)
          : baseExpenses;

      // Apply participant filter on the client
      if (filters.participantId && filters.participantId !== 'all') {
        filteredExpenses = filteredExpenses.filter((e) => {
          if (e.payer_id === filters.participantId) return true;
          if (!e.participants || e.participants.length === 0) return true;
          return e.participants.includes(filters.participantId);
        });
      }

      // Apply month filter on the client (format: "YYYY-MM")
      if (filters.month) {
        const [filterYear, filterMonth] = filters.month.split('-').map(Number);
        filteredExpenses = filteredExpenses.filter((e) => {
          const d = new Date(e.date);
          return d.getFullYear() === filterYear && d.getMonth() + 1 === filterMonth;
        });
      }

      setExpenses(filteredExpenses);
    } catch (error) {
      toast({ title: 'Error', description: error instanceof Error ? error.message : 'Failed to load expenses', variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadExpenses();
    setCurrentPage(1); // Reset to first page when filters change
  }, [filters, refreshTrigger]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatAmount = (amount: number) => {
    return `₹${amount.toFixed(2)}`;
  };

  const getParticipantCount = (expense: ExpenseWithPayer) => {
    if (!expense.participants || expense.participants.length === 0) {
      return roommates.length;
    }
    return expense.participants.length;
  };

  const getShareAmount = (expense: ExpenseWithPayer) => {
    const participantCount = getParticipantCount(expense);
    return expense.amount / participantCount;
  };

  const handleSort = (field: string) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const getSortIcon = (field: string) => {
    if (sortField !== field) return <ArrowUpDown className="h-4 w-4" />;
    return sortDirection === 'asc' ? <ArrowUp className="h-4 w-4" /> : <ArrowDown className="h-4 w-4" />;
  };

  const sortedExpenses = [...expenses].sort((a, b) => {
    let aValue: any, bValue: any;

    switch (sortField) {
      case 'date':
        aValue = new Date(a.date).getTime();
        bValue = new Date(b.date).getTime();
        break;
      case 'description':
        aValue = a.description.toLowerCase();
        bValue = b.description.toLowerCase();
        break;
      case 'payer':
        aValue = a.payer_name.toLowerCase();
        bValue = b.payer_name.toLowerCase();
        break;
      case 'amount':
        aValue = a.amount;
        bValue = b.amount;
        break;
      default:
        return 0;
    }

    if (sortDirection === 'asc') {
      return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
    } else {
      return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
    }
  });

  // Pagination calculations
  const totalPages = Math.ceil(sortedExpenses.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedExpenses = sortedExpenses.slice(startIndex, endIndex);

  // Reset to page 1 if current page exceeds total pages
  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(1);
    }
  }, [totalPages, currentPage]);

  const goToPage = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(page, totalPages)));
  };

  if (isLoading) {
    return (
      <>
        <div className="mb-4">
          <ExpenseFilters roommates={roommates} filters={filters} onFiltersChange={setFilters} />
        </div>
        <div className="flex justify-center items-center py-12">
          <Loader size="lg" />
        </div>
      </>
    );
  }

  return (
    <>
      <div className="mb-4">
        <ExpenseFilters roommates={roommates} filters={filters} onFiltersChange={setFilters} />
        {/* Admin: delete all expenses for the selected month */}
        {profile?.role === 'admin' && filters.month && (
          <div className="mt-3 flex justify-end">
            <Button
              variant="destructive"
              size="sm"
              onClick={() => setDeleteMonthDialogOpen(true)}
              className="gap-2 bg-red-600 hover:bg-red-700 text-white shadow-sm"
            >
              <CalendarX2 className="h-4 w-4" />
              Delete {getMonthLabel(filters.month)}
            </Button>
          </div>
        )}
      </div>

      {expenses.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <p>No expenses recorded yet.</p>
          <p className="text-sm mt-2">Add your first expense to get started!</p>
        </div>
      ) : (
        <div className="bg-white shadow-lg rounded-lg overflow-hidden border border-gray-200">
          <style>{`
            .table-container {
              position: relative;
              overflow: hidden;
            }
            .table-body-scroll {
              max-height: 600px;
              overflow-y: auto;
              scrollbar-width: thin;
              scrollbar-color: #22c55e #dcfce7;
            }
            .table-body-scroll::-webkit-scrollbar {
              width: 8px;
            }
            .table-body-scroll::-webkit-scrollbar-track {
              background: #dcfce7;
              border-radius: 10px;
            }
            .table-body-scroll::-webkit-scrollbar-thumb {
              background: #22c55e;
              border-radius: 10px;
              border: 2px solid #dcfce7;
            }
            .table-body-scroll::-webkit-scrollbar-thumb:hover {
              background: #16a34a;
            }
          `}</style>

          {/* Records count and pagination info */}
          <div className="flex flex-col gap-3 px-4 py-3 bg-gradient-to-r from-gray-50 to-green-50 border-b border-green-200">
            <div className="flex justify-between items-center">
              <div className="text-sm font-medium text-gray-700">
                <span className="hidden sm:inline">{expenses.length} records found</span>
                <span className="sm:hidden">{expenses.length} items</span>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={itemsPerPage}
                  onChange={(e) => {
                    setItemsPerPage(Number(e.target.value));
                    setCurrentPage(1);
                  }}
                  className="px-2 py-1 border border-green-300 rounded-md bg-white text-sm font-medium text-gray-700 focus:ring-2 focus:ring-green-500 focus:border-green-500"
                >
                  <option value={10}>10</option>
                  <option value={25}>25</option>
                  <option value={100}>100</option>
                  <option value={150}>150</option>
                </select>
                <span className="text-sm text-gray-600 hidden sm:inline">per page</span>
              </div>
            </div>

            {/* Pagination Controls */}
            <div className="flex justify-center items-center">
              <div className="flex items-center bg-white rounded-lg border border-green-200 shadow-sm overflow-hidden w-full sm:w-auto">
                <button
                  onClick={() => goToPage(1)}
                  disabled={currentPage === 1}
                  className="flex-1 sm:flex-none px-2 sm:px-3 py-2 text-sm font-medium text-gray-700 hover:bg-green-50 disabled:opacity-50 disabled:cursor-not-allowed border-r border-green-200 transition-colors"
                  title="First page"
                >
                  <span className="hidden sm:inline">First</span>
                  <span className="sm:hidden">‹‹</span>
                </button>

                <button
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="flex-1 sm:flex-none px-2 sm:px-3 py-2 text-sm font-medium text-gray-700 hover:bg-green-50 disabled:opacity-50 disabled:cursor-not-allowed border-r border-green-200 transition-colors"
                  title="Previous page"
                >
                  <span className="hidden sm:inline">Prev</span>
                  <span className="sm:hidden">‹</span>
                </button>

                <div className="flex items-center justify-center flex-1 sm:flex-none px-3 py-2 bg-green-50 border-r border-green-200">
                  <input
                    type="number"
                    value={currentPage}
                    onChange={(e) => {
                      const page = parseInt(e.target.value);
                      if (page >= 1 && page <= totalPages) {
                        goToPage(page);
                      }
                    }}
                    className="w-12 px-2 py-1 text-center text-sm font-medium border border-green-300 rounded bg-white focus:ring-2 focus:ring-green-500 focus:border-green-500"
                    min={1}
                    max={totalPages}
                  />
                  <span className="ml-2 text-sm text-gray-600">
                    <span className="hidden sm:inline">of {Math.max(1, totalPages)}</span>
                    <span className="sm:hidden">/{Math.max(1, totalPages)}</span>
                  </span>
                </div>

                <button
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage >= totalPages}
                  className="flex-1 sm:flex-none px-2 sm:px-3 py-2 text-sm font-medium text-gray-700 hover:bg-green-50 disabled:opacity-50 disabled:cursor-not-allowed border-r border-green-200 transition-colors"
                  title="Next page"
                >
                  <span className="hidden sm:inline">Next</span>
                  <span className="sm:hidden">›</span>
                </button>

                <button
                  onClick={() => goToPage(totalPages)}
                  disabled={currentPage >= totalPages}
                  className="flex-1 sm:flex-none px-2 sm:px-3 py-2 text-sm font-medium text-gray-700 hover:bg-green-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  title="Last page"
                >
                  <span className="hidden sm:inline">Last</span>
                  <span className="sm:hidden">››</span>
                </button>
              </div>
            </div>

            {/* Page info */}
            <div className="text-center text-xs text-gray-500">
              Showing {startIndex + 1}-{Math.min(endIndex, expenses.length)} of {expenses.length}
            </div>
          </div>

          <div className="table-container">
            <div className="table-body-scroll overflow-x-auto">
              <table className="w-full table-fixed min-w-[800px]">
                <colgroup>
                  <col className="w-[100px] sm:w-[120px]" />
                  <col className="w-[150px] sm:w-auto" />
                  <col className="w-[120px] sm:w-[150px]" />
                  <col className="w-[80px] sm:w-[100px]" />
                  <col className="w-[80px] sm:w-[100px]" />
                  <col className="w-[100px] sm:w-[120px]" />
                  <col className="w-[60px] sm:w-[80px]" />
                </colgroup>
                <thead className="bg-green-100 border-b border-green-200 sticky top-0 z-10">
                  <tr>
                    <th className="text-gray-700 px-2 sm:px-4 py-1 text-left text-xs tracking-wider uppercase">
                      <Button variant="ghost" onClick={() => handleSort('payer')} className="flex items-center gap-1 text-gray-700 hover:bg-green-200 p-1 rounded text-xs uppercase">
                        PAYER {getSortIcon('payer')}
                      </Button>
                    </th>

                    <th className="text-gray-700 px-2 sm:px-4 py-1 text-left text-xs tracking-wider uppercase">
                      <Button variant="ghost" onClick={() => handleSort('description')} className="flex items-center gap-1 text-gray-700 hover:bg-green-200 p-1 rounded text-xs uppercase">
                        DESCRIPTION {getSortIcon('description')}
                      </Button>
                    </th>

                    <th className="text-gray-700 px-2 sm:px-4 py-1 text-left text-xs tracking-wider uppercase">
                      <Button variant="ghost" onClick={() => handleSort('date')} className="flex items-center gap-1 text-gray-700 hover:bg-green-200 p-1 rounded text-xs uppercase">
                        <span className="hidden sm:inline">CREATED DATE</span>
                        <span className="sm:hidden">DATE</span>
                        {getSortIcon('date')}
                      </Button>
                    </th>

                    <th className="text-gray-700 px-2 sm:px-4 py-1 text-left text-xs tracking-wider uppercase">
                      <Button variant="ghost" onClick={() => handleSort('amount')} className="flex items-center gap-1 text-gray-700 hover:bg-green-200 p-1 rounded text-xs uppercase">
                        AMOUNT {getSortIcon('amount')}
                      </Button>
                    </th>
                    <th className="text-gray-700 px-1 sm:px-2 py-1 text-left text-xs tracking-wider uppercase">SHARE EACH</th>
                    <th className="text-gray-700 px-1 sm:px-2 py-1 text-left text-xs tracking-wider uppercase">SPLIT TYPE</th>
                    <th className="text-gray-700 px-2 sm:px-4 py-1 text-left text-xs tracking-wider uppercase">ACTIONS</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {paginatedExpenses.map((expense, index) => {
                    const participantCount = getParticipantCount(expense);
                    const isSelectiveSplit = expense.participants && expense.participants.length > 0;
                    const globalIndex = startIndex + index;

                    return (
                      <tr
                        key={expense.id}
                        className={cn(
                          "hover:bg-green-50 transition-colors duration-150",
                          globalIndex % 2 === 0 ? "bg-white" : "bg-green-25"
                        )}
                      >
                        <td className="px-2 sm:px-4 py-3 text-sm text-gray-900 text-left">
                          <div className="flex items-center gap-1 sm:gap-2">
                            <div className="w-5 h-5 sm:w-6 sm:h-6 rounded-full bg-green-100 flex items-center justify-center">
                              <span className="text-xs font-medium text-green-700">
                                {expense.payer_name.charAt(0).toUpperCase()}
                              </span>
                            </div>
                            <span className="truncate text-xs sm:text-sm">{expense.payer_name}</span>
                          </div>
                        </td>
                        <td className="px-2 sm:px-4 py-3 text-sm text-gray-900">
                          <div className="truncate text-xs sm:text-sm" title={expense.description}>
                            {expense.description}
                          </div>
                        </td>
                        <td className="px-2 sm:px-5 py-3 text-sm text-gray-900 text-left">
                          <span className="text-xs sm:text-sm">{formatDate(expense.date)}</span>
                        </td>
                        <td className="px-2 sm:px-5 py-3 text-sm font-semibold text-green-600 text-left">
                          <span className="text-xs sm:text-sm">{formatAmount(expense.amount)}</span>
                        </td>
                        <td className="px-1 sm:px-4 py-3 text-sm text-green-600">
                          <span className="text-xs sm:text-sm">{formatAmount(getShareAmount(expense))}</span>
                        </td>
                        <td className="px-1 sm:px-2 py-3 text-sm text-gray-900 text-left">
                          {isSelectiveSplit ? (
                            <Badge variant="secondary" className="gap-1 bg-blue-100 text-blue-800 border-blue-200 text-xs">
                              <Users className="h-2 w-2 sm:h-3 sm:w-3" />
                              {participantCount}
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200 text-xs">
                              All ({participantCount})
                            </Badge>
                          )}
                        </td>
                        <td className="px-2 sm:px-4 py-3 text-sm text-gray-900 text-left">
                          <div className="flex items-center gap-0.5 sm:gap-1">
                            {can('expenses_edit') && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => onEdit(expense)}
                                className="h-6 w-6 sm:h-7 sm:w-7 p-0 hover:bg-blue-100 hover:text-blue-700"
                                title="Edit expense"
                              >
                                <Pencil className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                              </Button>
                            )}
                            {can('expenses_delete') && (
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeleteClick(expense.id)}
                                className="h-6 w-6 sm:h-7 sm:w-7 p-0 hover:bg-red-100 hover:text-red-700"
                                title="Delete expense"
                              >
                                <Trash2 className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Expense</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this expense? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              disabled={isDeleting}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeleting ? 'Deleting...' : 'Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={deleteAllDialogOpen} onOpenChange={setDeleteAllDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-destructive">
              <AlertTriangle className="h-5 w-5" />
              Delete All Expenses
            </AlertDialogTitle>
            <AlertDialogDescription>
              <strong>Warning:</strong> This will permanently delete ALL {expenses.length} expenses from the system.
              This action cannot be undone and will affect all users.
              <br /><br />
              Are you absolutely sure you want to proceed?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeletingAll}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteAllConfirm}
              disabled={isDeletingAll}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeletingAll ? 'Deleting...' : 'Delete All Expenses'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Month bulk-delete confirmation — admin only */}
      <AlertDialog open={deleteMonthDialogOpen} onOpenChange={setDeleteMonthDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2 text-destructive">
              <CalendarX2 className="h-5 w-5" />
              Delete {filters.month ? getMonthLabel(filters.month) : ''} Expenses
            </AlertDialogTitle>
            <AlertDialogDescription>
              <strong>Warning:</strong> This will permanently delete{' '}
              <strong>all {expenses.length} expense{expenses.length !== 1 ? 's' : ''}</strong>{' '}
              recorded in <strong>{filters.month ? getMonthLabel(filters.month) : ''}</strong>.
              <br /><br />
              This action cannot be undone. Are you sure you want to continue?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeletingMonth}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteMonthConfirm}
              disabled={isDeletingMonth}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {isDeletingMonth ? 'Deleting...' : `Delete ${filters.month ? getMonthLabel(filters.month) : ''}`}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
