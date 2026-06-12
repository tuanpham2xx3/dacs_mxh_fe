import React from "react";
import type { MediaInput } from "../../../utils/media";
import { getMediaSource, isVideoMedia } from "../../../utils/media";
import { ImageWithLoading, LogoLoading } from "../loading";

type MediaPreviewProps = {
  mediaUrls?: MediaInput[];
};

function MediaPreview({ mediaUrls = [] }: MediaPreviewProps) {
  if (mediaUrls.length === 0) return null;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {mediaUrls.map((media, index) => {
        const src = getMediaSource(media);
        if (!src) return null;

        return isVideoMedia(media) ? (
          <div
            key={`${src}-${index}`}
            className="relative overflow-hidden rounded-xl border border-white/10 bg-black/20"
          >
            <LogoLoading
              label=""
              className="pointer-events-none absolute inset-0"
              logoClassName="h-8 w-8"
            />
            <video
              src={src}
              controls
              className="relative z-10 h-auto w-full object-cover"
            />
          </div>
        ) : (
          <ImageWithLoading
            key={`${src}-${index}`}
            src={src}
            alt={`Nội dung đính kèm ${index + 1}`}
            className="h-auto w-full rounded-xl border border-white/10 object-cover"
            wrapperClassName="rounded-xl"
            loadingClassName="h-8 w-8"
          />
        );
      })}
    </div>
  );
}

export default MediaPreview;
