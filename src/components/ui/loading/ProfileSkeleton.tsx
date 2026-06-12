import React from "react";
import PostSkeleton from "./PostSkeleton";
import SkeletonBlock from "./SkeletonBlock";

const ProfileSkeleton = () => (
  <div className="mx-auto max-w-6xl" role="status" aria-label="Đang tải trang cá nhân">
    <section className="app-card mb-6 overflow-hidden">
      <SkeletonBlock className="h-72 w-full rounded-none" />
      <div className="flex flex-col gap-4 px-6 pb-6 md:flex-row md:items-end">
        <SkeletonBlock className="-mt-16 h-40 w-40 shrink-0 rounded-3xl" />
        <div className="min-w-0 flex-1 space-y-3 pt-3">
          <SkeletonBlock className="h-8 w-64 max-w-full rounded-lg" />
          <SkeletonBlock className="h-4 w-32 rounded-md" />
        </div>
        <SkeletonBlock className="h-12 w-44 rounded-xl" />
      </div>
    </section>

    <div className="mb-6 flex gap-2 border-b border-white/10 pb-3">
      <SkeletonBlock className="h-10 w-24 rounded-lg" />
      <SkeletonBlock className="h-10 w-28 rounded-lg" />
      <SkeletonBlock className="h-10 w-24 rounded-lg" />
      <SkeletonBlock className="h-10 w-20 rounded-lg" />
    </div>

    <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
      <aside className="space-y-6 md:col-span-5 lg:col-span-4">
        <section className="app-card p-6">
          <SkeletonBlock className="h-5 w-32 rounded-md" />
          <div className="mt-5 space-y-3">
            <SkeletonBlock className="h-4 w-full rounded-md" />
            <SkeletonBlock className="h-4 w-4/5 rounded-md" />
            <SkeletonBlock className="h-4 w-3/5 rounded-md" />
          </div>
        </section>
        <section className="app-card p-6">
          <SkeletonBlock className="h-5 w-36 rounded-md" />
          <div className="mt-5 space-y-3">
            <SkeletonBlock className="h-4 w-44 rounded-md" />
            <SkeletonBlock className="h-4 w-52 rounded-md" />
            <SkeletonBlock className="h-4 w-40 rounded-md" />
          </div>
        </section>
      </aside>
      <section className="md:col-span-7 lg:col-span-8">
        <PostSkeleton count={2} />
      </section>
    </div>
  </div>
);

export default ProfileSkeleton;
