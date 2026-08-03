import * as React from "react";
import { DatePicker } from "./date-picker";

interface DateRangePickerProps {
  startDate?: string;
  endDate?: string;
  onRangeChange?: (startDate: string, endDate: string) => void;
  className?: string;
  placeholder?: string;
  classNames?: {
    day_range_start?: string;
    day_range_end?: string;
    day_range_middle?: string;
    day_selected?: string;
    cell?: string;
  };
}

export function DateRangePicker({ 
  startDate, 
  endDate, 
  onRangeChange, 
  className,
  placeholder,
  classNames
}: DateRangePickerProps) {
  return (
    <DatePicker
      mode="range"
      startDate={startDate}
      endDate={endDate}
      onRangeChange={onRangeChange}
      className={className}
      placeholder={placeholder}
      customClassNames={classNames}
    />
  );
}

export default DateRangePicker;