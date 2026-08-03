import { useState, useEffect, useCallback } from 'react';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { DateRangePicker } from '@/components/ui/date-range-picker';
import { Label } from '@/components/ui/label';
import { Filter, X } from 'lucide-react';
import type { Roommate } from '@/types';

export interface ExpenseFilters {
  payerId: string;
  participantId: string;
  startDate: string;
  endDate: string;
  month: string; // "YYYY-MM" or ''
}

interface ExpenseFiltersProps {
  roommates: Roommate[];
  filters: ExpenseFilters;
  onFiltersChange: (filters: ExpenseFilters) => void;
}

// Build a list of months for the current year (Jan → current month)
function generateMonthOptions() {
  const options: { value: string; label: string }[] = [];
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth(); // 0-indexed

  for (let m = 0; m <= currentMonth; m++) {
    const value = `${currentYear}-${String(m + 1).padStart(2, '0')}`;
    const label = new Date(currentYear, m, 1).toLocaleString('en-US', {
      month: 'long',
      year: 'numeric',
    });
    options.push({ value, label });
  }
  // Show most-recent month first
  return options.reverse();
}

const MONTH_OPTIONS = generateMonthOptions();

export function ExpenseFilters({ roommates, filters, onFiltersChange }: ExpenseFiltersProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [localFilters, setLocalFilters] = useState(filters);

  // Debounce filter changes
  const debouncedFiltersChange = useCallback(
    React.useMemo(
      () => {
        let timeoutId: ReturnType<typeof setTimeout> | undefined;
        return (newFilters: ExpenseFilters) => {
          if (timeoutId) {
            clearTimeout(timeoutId);
          }
          timeoutId = setTimeout(() => {
            onFiltersChange(newFilters);
          }, 300);
        };
      },
      [onFiltersChange]
    ),
    [onFiltersChange]
  );

  // Update local filters when external filters change
  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  // Apply debounced changes when local filters change
  useEffect(() => {
    debouncedFiltersChange(localFilters);
  }, [localFilters, debouncedFiltersChange]);

  const hasActiveFilters =
    localFilters.payerId ||
    localFilters.startDate ||
    localFilters.endDate ||
    localFilters.month;

  const handleClearFilters = () => {
    const clearedFilters: ExpenseFilters = {
      payerId: '',
      participantId: '',
      startDate: '',
      endDate: '',
      month: '',
    };
    setLocalFilters(clearedFilters);
    onFiltersChange(clearedFilters);
  };

  const handlePayerChange = (value: string) => {
    setLocalFilters(prev => ({ ...prev, payerId: value }));
  };

  const handleParticipantChange = (value: string) => {
    setLocalFilters(prev => ({ ...prev, participantId: value }));
  };

  const handleMonthChange = (value: string) => {
    // When a month is selected, clear any date range to avoid conflicts
    setLocalFilters(prev => ({
      ...prev,
      month: value === 'all' ? '' : value,
      startDate: '',
      endDate: '',
    }));
  };

  const handleDateRangeChange = (start: string, end: string) => {
    // When a date range is selected, clear the month filter
    setLocalFilters(prev => ({ ...prev, startDate: start, endDate: end, month: '' }));
  };

  const activeCount = [
    localFilters.payerId,
    localFilters.participantId,
    localFilters.month || (localFilters.startDate || localFilters.endDate) ? 'date' : '',
  ].filter(Boolean).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsExpanded(!isExpanded)}
          className="gap-2 transition-all duration-200"
        >
          <Filter className="h-4 w-4" />
          Filters
          {hasActiveFilters && (
            <span className="ml-1 px-1.5 py-0.5 text-xs bg-primary text-primary-foreground rounded-full transition-all duration-200">
              {activeCount}
            </span>
          )}
        </Button>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleClearFilters}
            className="gap-2 transition-all duration-200 hover:bg-destructive/10 hover:text-destructive"
          >
            <X className="h-4 w-4" />
            Clear Filters
          </Button>
        )}
      </div>

      <div className={`transition-all duration-300 ease-in-out ${isExpanded ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0 overflow-hidden'
        }`}>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 p-4 rounded-lg border border-border bg-card">
          {/* Payer filter */}
          <div className="space-y-2">
            <Label htmlFor="payer-filter">Filter by Payer</Label>
            <Select
              value={localFilters.payerId}
              onValueChange={handlePayerChange}
            >
              <SelectTrigger id="payer-filter" className="h-10">
                <SelectValue placeholder="All payers" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All payers</SelectItem>
                {roommates.map((roommate) => (
                  <SelectItem key={roommate.id} value={roommate.id}>
                    {roommate.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>



          {/* Participant filter */}
          <div className="space-y-2">
            <Label htmlFor="participant-filter">Filter by Person Involved</Label>
            <Select
              value={localFilters.participantId || 'all'}
              onValueChange={handleParticipantChange}
            >
              <SelectTrigger id="participant-filter" className="h-10">
                <SelectValue placeholder="All people" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All people</SelectItem>
                {roommates.map((roommate) => (
                  <SelectItem key={`part-${roommate.id}`} value={roommate.id}>
                    {roommate.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Date range filter */}
          <div className="space-y-2">
            <Label htmlFor="date-range">Date Range</Label>
            <div className="h-10">
              <DateRangePicker
                startDate={localFilters.startDate}
                endDate={localFilters.endDate}
                onRangeChange={handleDateRangeChange}
                placeholder="Select date range"
              />
            </div>
          </div>


          {/* Month filter */}
          <div className="space-y-2">
            <Label htmlFor="month-filter">Filter by Month</Label>
            <Select
              value={localFilters.month || 'all'}
              onValueChange={handleMonthChange}
            >
              <SelectTrigger id="month-filter" className="h-10">
                <SelectValue placeholder="All months" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All months</SelectItem>
                {MONTH_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </div>
  );
}
