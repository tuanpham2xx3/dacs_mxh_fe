import React, { useEffect, useRef, useState } from "react";
import { pqtLogo } from "../../../assets/imgs";

type ImageWithLoadingProps = React.ImgHTMLAttributes<HTMLImageElement> & {
  fallbackSrc?: string;
  wrapperClassName?: string;
  loadingClassName?: string;
};

const ImageWithLoading = ({
  src,
  fallbackSrc,
  alt = "",
  className = "",
  wrapperClassName = "",
  loadingClassName = "h-6 w-6",
  onLoad,
  onError,
  ...props
}: ImageWithLoadingProps) => {
  const imageRef = useRef<HTMLImageElement | null>(null);
  const [currentSrc, setCurrentSrc] = useState(src);
  const [isLoading, setIsLoading] = useState(Boolean(src));
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setCurrentSrc(src);
    setIsLoading(Boolean(src));
    setHasError(false);
  }, [src]);

  useEffect(() => {
    if (!currentSrc) return undefined;

    const image = imageRef.current;

    if (image?.complete && image.naturalWidth > 0) {
      setIsLoading(false);
      return undefined;
    }

    const frameId = window.requestAnimationFrame(() => {
      const nextImage = imageRef.current;
      if (nextImage?.complete && nextImage.naturalWidth > 0) {
        setIsLoading(false);
      }
    });

    const timeoutId = window.setTimeout(() => {
      setIsLoading(false);
    }, 5000);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(timeoutId);
    };
  }, [currentSrc]);

  return (
    <span className={`relative block overflow-hidden ${wrapperClassName}`}>
      {isLoading && (
        <span className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-black/10 backdrop-blur-[1px]">
          <img
            src={pqtLogo}
            alt=""
            className={`app-logo-loading rounded-lg object-contain ${loadingClassName}`}
          />
        </span>
      )}
      {currentSrc ? (
        <img
          {...props}
          ref={imageRef}
          src={currentSrc}
          alt={alt}
          className={className}
          onLoad={(event) => {
            setIsLoading(false);
            onLoad?.(event);
          }}
          onError={(event) => {
            if (fallbackSrc && !hasError) {
              setHasError(true);
              setCurrentSrc(fallbackSrc);
              return;
            }

            setIsLoading(false);
            onError?.(event);
          }}
        />
      ) : (
        <span className={`flex h-full w-full items-center justify-center ${className}`}>
          <img
            src={pqtLogo}
            alt=""
            className={`app-logo-loading rounded-lg object-contain ${loadingClassName}`}
          />
        </span>
      )}
    </span>
  );
};

export default ImageWithLoading;
