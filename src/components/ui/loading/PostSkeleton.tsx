import React from "react";
import SkeletonBlock from "./SkeletonBlock";

type PostSkeletonProps = {
  count?: number;
};

const PostSkeleton = ({ count = 1 }: PostSkeletonProps) => (
  <div className="space-y-4" role="status" aria-label="Đang tải bài viết">
    {Array.from({ length: count }).map((_, index) => (
      <article key={index} className="app-card p-5">
        <div className="flex items-center gap-3">
          <SkeletonBlock className="h-12 w-12 rounded-full" />
          <div className="min-w-0 flex-1 space-y-2">
            <SkeletonBlock className="h-4 w-40 max-w-full rounded-md" />
            <SkeletonBlock className="h-3 w-24 rounded-md" />
          </div>
        </div>
        <div className="mt-5 space-y-3">
          <SkeletonBlock className="h-4 w-full rounded-md" />
          <SkeletonBlock className="h-4 w-5/6 rounded-md" />
          <SkeletonBlock className="h-4 w-2/3 rounded-md" />
        </div>
        <SkeletonBlock className="mt-5 aspect-video w-full rounded-xl" />
        <div className="mt-5 grid grid-cols-3 gap-3">
          <SkeletonBlock className="h-10 rounded-lg" />
          <SkeletonBlock className="h-10 rounded-lg" />
          <SkeletonBlock className="h-10 rounded-lg" />
        </div>
      </article>
    ))}
  </div>
);

export default PostSkeleton;
