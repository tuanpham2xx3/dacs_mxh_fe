import React from "react";
import SkeletonBlock from "./SkeletonBlock";

type NotificationListSkeletonProps = {
  count?: number;
};

const NotificationListSkeleton = ({ count = 5 }: NotificationListSkeletonProps) => (
  <div className="space-y-3" role="status" aria-label="Đang tải thông báo">
    {Array.from({ length: count }).map((_, index) => (
      <div key={index} className="app-card-soft flex items-start gap-4 p-4">
        <SkeletonBlock className="h-11 w-11 shrink-0 rounded-full" />
        <div className="min-w-0 flex-1 space-y-2">
          <SkeletonBlock className="h-4 w-48 max-w-full rounded-md" />
          <SkeletonBlock className="h-3 w-full rounded-md" />
          <SkeletonBlock className="h-3 w-28 rounded-md" />
        </div>
      </div>
    ))}
  </div>
);

export default NotificationListSkeleton;
