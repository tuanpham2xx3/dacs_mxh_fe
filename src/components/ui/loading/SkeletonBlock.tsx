import React from "react";

type SkeletonBlockProps = {
  className?: string;
};

const SkeletonBlock = ({ className = "" }: SkeletonBlockProps) => (
  <div className={`app-skeleton ${className}`} aria-hidden="true" />
);

export default SkeletonBlock;
