import React from "react";
import type { MediaInput } from "../../../utils/media";
import { getMediaSource, isVideoMedia } from "../../../utils/media";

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
          <video
            key={`${src}-${index}`}
            src={src}
            controls
            className="h-auto w-full rounded-xl border border-white/10 object-cover"
          />
        ) : (
          <img
            key={`${src}-${index}`}
            src={src}
            alt={`Nội dung đính kèm ${index + 1}`}
            className="h-auto w-full rounded-xl border border-white/10 object-cover"
          />
        );
      })}
    </div>
  );
}

export default MediaPreview;
