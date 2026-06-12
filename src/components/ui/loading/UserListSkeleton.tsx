import React from "react";
import SkeletonBlock from "./SkeletonBlock";

type UserListSkeletonProps = {
  count?: number;
};

const UserListSkeleton = ({ count = 4 }: UserListSkeletonProps) => (
  <div className="space-y-3" role="status" aria-label="Đang tải danh sách người dùng">
    {Array.from({ length: count }).map((_, index) => (
      <div key={index} className="app-card-soft flex items-center gap-3 p-4">
        <SkeletonBlock className="h-12 w-12 shrink-0 rounded-full" />
        <div className="min-w-0 flex-1 space-y-2">
          <SkeletonBlock className="h-4 w-40 max-w-full rounded-md" />
          <SkeletonBlock className="h-3 w-24 rounded-md" />
        </div>
        <SkeletonBlock className="h-10 w-24 rounded-xl" />
      </div>
    ))}
  </div>
);

export default UserListSkeleton;
