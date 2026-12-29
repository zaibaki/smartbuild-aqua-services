import React, { useEffect, useState } from 'react';
import { getCachedImageSrc } from '../utils/shopCache';

interface CachedImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
}

/**
 * Renders product images via client-side CacheStorage first so repeat views
 * and slow networks load instantaneously without re-downloading.
 */
export const CachedImage: React.FC<CachedImageProps> = ({ src, ...rest }) => {
  const [resolvedSrc, setResolvedSrc] = useState(src);

  useEffect(() => {
    let active = true;
    setResolvedSrc(src);
    getCachedImageSrc(src).then((cachedUrl) => {
      if (active && cachedUrl) {
        setResolvedSrc(cachedUrl);
      }
    });
    return () => {
      active = false;
    };
  }, [src]);

  return <img src={resolvedSrc} {...rest} />;
};
