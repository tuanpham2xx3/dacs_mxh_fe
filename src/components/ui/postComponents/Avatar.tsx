import React from "react";
import { ImageWithLoading } from "../loading";

type AvatarProps = {
  src?: string;
  fallback?: React.ReactNode;
  alt?: string;
};

function Avatar({ src, fallback, alt = "Ảnh đại diện" }: AvatarProps) {
  return (
    <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-zinc-800 text-zinc-400">
      {src ? (
        <ImageWithLoading
          src={src}
          alt={alt}
          className="h-full w-full object-cover"
          wrapperClassName="h-full w-full"
          loadingClassName="h-5 w-5"
        />
      ) : (
        fallback
      )}
    </div>
  );
}

export default Avatar;
