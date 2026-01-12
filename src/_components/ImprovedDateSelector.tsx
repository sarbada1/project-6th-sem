import React, { useState, useEffect, useCallback, useRef } from "react";
import { format, getDaysInMonth, isLeapYear } from "date-fns";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface DateSelectorProps {
  onDateChange: (birthdate: string | null) => void;
  afterYears?: boolean;
  minDate?: Date;
}

export default function DateSelector({
  onDateChange,
  afterYears = true,
  minDate,
}: DateSelectorProps) {
  const [year, setYear] = useState<number | null>(null);
  const [month, setMonth] = useState<number | null>(null);
  const [day, setDay] = useState<number | null>(null);
  const onDateChangeRef = useRef(onDateChange);
  useEffect(() => {
    onDateChangeRef.current = onDateChange;
  }, [onDateChange]);

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 121 }, (_, i) =>
    afterYears ? currentYear + i : currentYear - i
  );
  const months = Array.from({ length: 12 }, (_, i) => i + 1);

  const getDaysArray = useCallback((year: number, month: number) => {
    const daysInMonth = getDaysInMonth(new Date(year, month - 1));
    return Array.from({ length: daysInMonth }, (_, i) => i + 1);
  }, []);

  const [days, setDays] = useState<number[]>([]);

  useEffect(() => {
    if (year && month) {
      setDays(getDaysArray(year, month));
    }
  }, [year, month, getDaysArray]);

  const updateDate = useCallback(() => {
    if (year && month && day) {
      const dateString = `${year}-${String(month).padStart(2, "0")}-${String(
        day
      ).padStart(2, "0")}T00:00:00.000Z`;
      onDateChangeRef.current(dateString);
    } else {
      onDateChangeRef.current(null);
    }
  }, [year, month, day]);

  useEffect(() => {
    updateDate();
  }, [updateDate]);

  const handleYearChange = useCallback(
    (value: string) => {
      const newYear = parseInt(value, 10);
      setYear(newYear);
      if (month === 2 && day && day > 28) {
        if (isLeapYear(new Date(newYear, 1))) {
          setDay(day > 29 ? 29 : day);
        } else {
          setDay(28);
        }
      }
    },
    [month, day]
  );

  const handleMonthChange = useCallback(
    (value: string) => {
      const newMonth = parseInt(value, 10);
      setMonth(newMonth);
      if (year) {
        const daysInNewMonth = getDaysInMonth(new Date(year, newMonth - 1));
        if (day && day > daysInNewMonth) {
          setDay(null);
        }
      }
    },
    [year, day]
  );
  const isDateDisabled = useCallback(
    (year: number, month: number, day: number) => {
      if (!minDate) return false;
      const selectedDate = new Date(year, month - 1, day);
      return selectedDate < minDate;
    },
    [minDate]
  );
  const isYearDisabled = useCallback(
    (selectedYear: number) => {
      if (!minDate) return false;
      return selectedYear < minDate.getFullYear();
    },
    [minDate]
  );
  const isMonthDisabled = useCallback(
    (selectedYear: number, selectedMonth: number) => {
      if (!minDate) return false;
      if (selectedYear < minDate.getFullYear()) return true;
      if (selectedYear === minDate.getFullYear()) {
        return selectedMonth - 1 < minDate.getMonth();
      }
      return false;
    },
    [minDate]
  );
  const handleDayChange = useCallback((value: string) => {
    setDay(parseInt(value, 10));
  }, []);

  return (
    <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-2">
      <Select onValueChange={handleYearChange}>
        <SelectTrigger className="w-full sm:w-[120px]">
          <SelectValue placeholder="Year" />
        </SelectTrigger>
        <SelectContent>
          {years.map((y) => (
            <SelectItem
              key={y}
              value={y.toString()}
              disabled={isYearDisabled(y)}
            >
              {y}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select onValueChange={handleMonthChange}>
        <SelectTrigger className="w-full sm:w-[120px]">
          <SelectValue placeholder="Month" />
        </SelectTrigger>
        <SelectContent>
          {months.map((m) => (
            <SelectItem
              key={m}
              value={m.toString()}
              disabled={year ? isMonthDisabled(year, m) : false}
            >
              {format(new Date(2000, m - 1), "MMMM")}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select onValueChange={handleDayChange} disabled={!year || !month}>
        <SelectTrigger className="w-full sm:w-[120px]">
          <SelectValue placeholder="Day" />
        </SelectTrigger>
        <SelectContent>
          {days.map((d) => (
            <SelectItem
              key={d}
              value={d.toString()}
              disabled={
                (year && month && isDateDisabled(year, month, d)) || false
              }
            >
              {d}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
