import React from "react";
import SkeletonBlock from "./SkeletonBlock";

type MessageListSkeletonProps = {
  count?: number;
};

const MessageListSkeleton = ({ count = 6 }: MessageListSkeletonProps) => (
  <div className="divide-y divide-white/10" role="status" aria-label="Đang tải tin nhắn">
    {Array.from({ length: count }).map((_, index) => (
      <div key={index} className="flex items-start gap-3 p-4">
        <SkeletonBlock className="h-12 w-12 shrink-0 rounded-full" />
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex items-center justify-between gap-3">
            <SkeletonBlock className="h-4 w-32 rounded-md" />
            <SkeletonBlock className="h-3 w-10 rounded-md" />
          </div>
          <SkeletonBlock className="h-3 w-4/5 rounded-md" />
        </div>
      </div>
    ))}
  </div>
);

export default MessageListSkeleton;
