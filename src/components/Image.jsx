import { useState } from 'react';

/**
 * Port of the site's image primitive (module 4810 `I`):
 *   - optional blurhash placeholder layer
 *   - next/image with `fill` OR explicit w/h
 *   - fade in on load: "relative transition-opacity duration-500 opacity-0|opacity-100"
 */
export default function Image({
  src,
  alt = '',
  fill = false,
  withPlaceholder = true,
  animate = true,
  blurhash,
  className = '',
  imageClassName = '',
  imageStyle,
  style,
  width,
  height,
  sizes = '100vw',
  priority = false,
  ...rest
}) {
  const [loaded, setLoaded] = useState(false);

  const fillStyle = fill
    ? { position: 'absolute', height: '100%', width: '100%', left: 0, top: 0, right: 0, bottom: 0, color: 'transparent' }
    : { color: 'transparent' };

  return (
    <div className={`relative ${className}`} style={style}>
      {withPlaceholder ? (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative flex size-full items-center justify-center overflow-hidden">
            <div className="absolute inset-0 absolute size-full bg-gray-300" />
          </div>
        </div>
      ) : null}
      <img
        src={src}
        alt={alt}
        width={fill ? undefined : width}
        height={fill ? undefined : height}
        sizes={fill ? sizes : undefined}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={animate ? () => setLoaded(true) : undefined}
        className={`relative transition-opacity duration-500 ${animate ? (loaded ? 'opacity-100' : 'opacity-0') : ''} ${imageClassName}`}
        style={{ ...fillStyle, ...imageStyle }}
        {...rest}
      />
    </div>
  );
}
