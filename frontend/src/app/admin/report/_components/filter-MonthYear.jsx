"use client";

import { useState } from "react";
import { Select, SelectTrigger, SelectContent, SelectItem, SelectValue } from "@/components/ui/select";
import { CalendarIcon } from "lucide-react";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";

export default function FilterMonthYear({ defaultGroup = "month", onFilterChange }) {
  const [groupBy, setGroupBy] = useState(defaultGroup);
  const [from, setFrom] = useState();
  const [to, setTo] = useState();

  // Khi chọn nhóm mới, reset from/to
  const handleGroupChange = (newGroup) => {
    setGroupBy(newGroup);
    setFrom(undefined);
    setTo(undefined);
    if (onFilterChange) onFilterChange({ groupBy: newGroup, from: undefined, to: undefined });
  };

  // Khi chọn ngày mới
  const handleDateChange = (newFrom, newTo) => {
    setFrom(newFrom);
    setTo(newTo);
    if (onFilterChange) onFilterChange({ groupBy, from: newFrom, to: newTo });
  };

  return (
    <div className="flex flex-wrap items-center gap-3 mb-4">
      {/* Chọn kiểu nhóm */}
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">Nhóm:</span>
        <Select value={groupBy} onValueChange={handleGroupChange}>
          <SelectTrigger className="w-[120px]">
            <SelectValue placeholder="Nhóm theo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="day">Ngày</SelectItem>
            <SelectItem value="month">Tháng</SelectItem>
            <SelectItem value="year">Năm</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Chọn ngày bắt đầu */}
      <Popover>
        <PopoverTrigger asChild>
          <button className="w-[150px] border rounded px-2 py-1 flex items-center justify-start font-normal">
            <CalendarIcon className="mr-2 h-4 w-4" />
            {from ? format(from, "dd/MM/yyyy") : "Từ ngày"}
          </button>
        </PopoverTrigger>
        <PopoverContent className="p-0" align="start">
          <Calendar
            mode="single"
            selected={from}
            onSelect={(date) => handleDateChange(date, to)}
            initialFocus
          />
        </PopoverContent>
      </Popover>

      {/* Chọn ngày kết thúc */}
      <Popover>
        <PopoverTrigger asChild>
          <button className="w-[150px] border rounded px-2 py-1 flex items-center justify-start font-normal">
            <CalendarIcon className="mr-2 h-4 w-4" />
            {to ? format(to, "dd/MM/yyyy") : "Đến ngày"}
          </button>
        </PopoverTrigger>
        <PopoverContent className="p-0" align="start">
          <Calendar
            mode="single"
            selected={to}
            onSelect={(date) => handleDateChange(from, date)}
            initialFocus
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}
