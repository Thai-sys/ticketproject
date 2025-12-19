"use client";

import { updateReadNotifications } from "@/actions/notification-action";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAction } from "@/hooks/use-action";
import { useNotification } from "@/hooks/use-notification";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { ArrowLeft, ArrowRight, Bell, Search } from "lucide-react";
import { useEffect, useState } from "react";


import { RefreshCw } from "lucide-react"; //  icon refresh
// Nội dung từng thông báo
const NotificationContent = ({ title, message, isRead, createdAt }) => {
  const [isOverflow, setOverflow] = useState(false);

  useEffect(() => {
    if (message?.length > 100) setOverflow(true);
  }, [message]);

  return (
    <Alert
      variant={!isRead ? "green" : "default"}
      className={cn("border border-red-500", !isRead && "bg-red-50/20 text-white")}
    >
      <AlertTitle className="text-red-600 font-semibold">
        {title} - ({format(createdAt, "dd-MM-yyyy hh:mm")})
      </AlertTitle>
      <AlertDescription className="text-gray-200">
        {isOverflow ? `${message?.slice(0, 100)}...` : message}
        {isOverflow && (
          <Button
            size="sm"
            variant="link"
            className="pl-1 text-red-400 hover:text-red-300"
            onClick={() => setOverflow(false)}
          >
            Chi tiết
          </Button>
        )}
      </AlertDescription>
    </Alert>
  );
};

// Nút phân trang
const PaginationButton = ({ hasNextPage, getNextPage, hasPreviousPage, getPreviousPage }) => {
  return (
    <div className="flex gap-x-2">
      <Button
        size="sm"
        disabled={!hasPreviousPage}
        onClick={getPreviousPage}
        className="bg-black border border-red-600 text-red-400 hover:bg-red-700 hover:text-white transition"
      >
        <ArrowLeft />
      </Button>
      <Button
        size="sm"
        disabled={!hasNextPage}
        onClick={getNextPage}
        className="bg-black border border-red-600 text-red-400 hover:bg-red-700 hover:text-white transition"
      >
        <ArrowRight />
      </Button>
    </div>
  );
};

// Nút đánh dấu đã đọc
const MarkReadNotificationButton = ({ onClick, disabled }) => (
  <Button
    size="sm"
    onClick={onClick}
    disabled={disabled}
    className="bg-red-600 hover:bg-red-500 text-white rounded-lg shadow-md transition"
  >
    Đánh dấu đã đọc
  </Button>
);

// Input tìm kiếm
const InputSearch = ({ handleSearch }) => (
  <div className={cn("relative w-full px-2 my-2")}>
    <Search className="absolute left-4 top-2 h-4 w-4 text-gray-400" />
    <Input
      placeholder="Nhập tiêu đề, nội dung thông báo..."
      className="pl-8 h-8 bg-black/30 text-white border-red-700 focus-visible:ring-red-600"
      onChange={(e) => handleSearch(e.target.value)}
    />
  </div>
);

export const NotificationButton = () => {
  const {
    data,
    haveNotReadCount,
    hasNextPage,
    getNextPage,
    hasPreviousPage,
    getPreviousPage,
    markNotificationHaveRead,
    handleSearch,
    refreshNotifications, // function refresh từ hook
  } = useNotification();

  const { action } = useAction();

  const handleMarkRead = () => {
    action({
      fn: updateReadNotifications,
      onSuccess: () => {
        markNotificationHaveRead();
      },
    });
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          size="icon"
          className="relative bg-black border border-red-600 text-red-400 hover:bg-red-700 hover:text-white rounded-lg transition"
        >
          <Bell />
          {haveNotReadCount > 0 && (
            <div className="absolute -top-1 -right-1 text-xs rounded-full bg-red-600 w-[18px] h-[18px] flex justify-center items-center text-white">
              {haveNotReadCount > 99 ? "99+" : haveNotReadCount}
            </div>
          )}
        </Button>
      </PopoverTrigger>

      <PopoverContent align="end" alignOffset={10} sideOffset={10} asChild>
        <ScrollArea className="h-[450px] lg:w-[450px] w-[350px] rounded-md p-4 bg-black/90 text-white">
          <div className="text-md text-center font-bold my-2 text-red-500">
            Thông báo
          </div>
          <div className="text-sm text-center text-gray-400 my-2">
            Thông báo chỉ tồn tại trong vòng 30 ngày. Nếu cần thông báo hơn 30 ngày, vui lòng kiểm tra mail.
          </div>

          <InputSearch handleSearch={handleSearch} />

          <div className="flex justify-between items-center mb-2">
            <MarkReadNotificationButton
              disabled={haveNotReadCount === 0}
              onClick={() => handleMarkRead()}
            />
            <Button
    size="icon"
    className="bg-black border border-red-600 text-red-400 hover:bg-red-700 hover:text-white rounded-lg transition"
    onClick={refreshNotifications}
  >
    <RefreshCw className="w-4 h-4" />
  </Button>
          </div>

          <div className="flex flex-col gap-2 items-center mb-4">
            {data.map((item, index) => (
              <NotificationContent key={index} {...item} />
            ))}
            {data.length === 0 && (
              <div className="text-md text-gray-400">Không có thông báo</div>
            )}
          </div>

          <div className="flex justify-between">
            <PaginationButton
              getNextPage={getNextPage}
              getPreviousPage={getPreviousPage}
              hasNextPage={hasNextPage()}
              hasPreviousPage={hasPreviousPage()}
            />
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
};
