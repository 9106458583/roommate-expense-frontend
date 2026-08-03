import * as React from "react";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { DateRange } from "react-day-picker";

function formatToISO(date?: Date | undefined) {
  if (!date) return "";
  return format(date, "yyyy-MM-dd");
}

type DatePickerProps = Omit<React.ComponentProps<typeof Input>, "onChange" | "value"> & {
  value?: string;
  onChange?: (val: string) => void;
  mode?: "single" | "range";
  startDate?: string;
  endDate?: string;
  onRangeChange?: (startDate: string, endDate: string) => void;
  customClassNames?: {
    day_range_start?: string;
    day_range_end?: string;
    day_range_middle?: string;
    day_selected?: string;
    cell?: string;
  };
};

export function DatePicker({
  value,
  onChange,
  className,
  mode = "single",
  startDate,
  endDate,
  onRangeChange,
  customClassNames,
  ...props
}: DatePickerProps) {
  const parsed = value ? new Date(value) : undefined;
  const [open, setOpen] = React.useState(false);
  const [selected, setSelected] = React.useState<Date | undefined>(parsed);
  const [rangeSelected, setRangeSelected] = React.useState<DateRange | undefined>({
    from: startDate ? new Date(startDate) : undefined,
    to: endDate ? new Date(endDate) : undefined
  });
  const containerRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    if (mode === "single") {
      setSelected(parsed);
    } else {
      setRangeSelected({
        from: startDate ? new Date(startDate) : undefined,
        to: endDate ? new Date(endDate) : undefined
      });
    }
  }, [value, startDate, endDate, mode]);

  React.useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (!containerRef.current) return;
      if (!containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }

    if (open) {
      document.addEventListener("mousedown", handleOutside);
      return () => document.removeEventListener("mousedown", handleOutside);
    }
  }, [open]);

  const handleSingleSelect = (date: Date | undefined) => {
    if (!date) return;
    setSelected(date);
    const iso = formatToISO(date);
    onChange?.(iso);
    setOpen(false);
  };

  const handleRangeSelect = (range: DateRange | undefined) => {
    if (!range) return;
    setRangeSelected(range);

    if (range.from && range.to) {
      const startISO = formatToISO(range.from);
      const endISO = formatToISO(range.to);
      onRangeChange?.(startISO, endISO);
      setOpen(false);
    }
  };

  // Check if we're in selection mode (only start date selected)
  const isSelecting = rangeSelected?.from && !rangeSelected?.to;

  const getDisplayValue = () => {
    if (mode === "single") {
      return value || "";
    } else {
      if (startDate && endDate) {
        return `${startDate} - ${endDate}`;
      } else if (startDate) {
        return `${startDate} - ...`;
      } else {
        return "";
      }
    }
  };

  const getPlaceholder = () => {
    if (mode === "single") {
      return props.placeholder || "YYYY-MM-DD";
    } else {
      return props.placeholder || "Start date - End date";
    }
  };

  return (
    <div ref={containerRef} className="relative inline-block w-full">
      <Input
        readOnly
        value={getDisplayValue()}
        placeholder={getPlaceholder()}
        className={className}
        onClick={() => setOpen((s) => !s)}
        {...props}
      />

      {open && (
        <div className="absolute left-0 z-[9999] mt-2 w-fit rounded-lg border bg-card p-0 shadow-xl animate-in fade-in-0 zoom-in-95 duration-200">
          {mode === "single" ? (
            <Calendar
              mode="single"
              selected={selected}
              showOutsideDays
              onSelect={handleSingleSelect}
              className="p-3 rounded-lg"
            />
          ) : (
            <Calendar
              mode="range"
              selected={rangeSelected}
              showOutsideDays
              onSelect={handleRangeSelect}
              className="p-4 rounded-lg"
              numberOfMonths={2}
              classNames={{
                months: "flex flex-col sm:flex-row gap-4",
                month: "flex flex-col gap-4",
                ...(customClassNames || {
                  day_range_start: isSelecting 
                    ? "bg-primary/30 text-primary hover:bg-primary/40 rounded-l-md"
                    : "bg-primary text-primary-foreground hover:bg-primary/90 rounded-l-md",
                  day_range_end: "bg-primary text-primary-foreground hover:bg-primary/90 rounded-r-md",
                  day_range_middle: isSelecting
                    ? "bg-primary/20 text-primary hover:bg-primary/30"
                    : "bg-primary text-primary-foreground hover:bg-primary/90",
                  day_selected: isSelecting
                    ? "bg-primary/30 text-primary hover:bg-primary/40"
                    : "bg-primary text-primary-foreground hover:bg-primary/90",
                  cell: isSelecting
                    ? "relative p-0 text-center text-sm focus-within:relative focus-within:z-20 [&:has([aria-selected])]:bg-primary/20 [&:has([aria-selected].day-range-start)]:rounded-l-md"
                    : "relative p-0 text-center text-sm focus-within:relative focus-within:z-20 [&:has([aria-selected])]:bg-primary [&:has([aria-selected].day-range-end)]:rounded-r-md [&:has([aria-selected].day-range-start)]:rounded-l-md first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md"
                })
              }}
            />
          )}
        </div>
      )}
    </div>
  );
}

export default DatePicker;
