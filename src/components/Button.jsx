import { useEffect, useRef, useState } from 'react';

/**
 * Recreates the site's B-button primitive: pill button with red "ring" halo.
 * Decompiled original (module 6401 `g`):
 *   <g className={cn(buttonVariants({variant,size,className}))} ref={ref} {...rest}>
 *     <div className={"absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 " + (loading ? "" : "opacity-0")}>
 *       <img src={spinner} alt="Spinner" className="size-7" />
 *     </div>
 *     <div className={"flex items-center gap-2 " + (loading && "opacity-0")}>{children}</div>
 *   </g>
 * variant default = "bg-tint rounded-full px-5 py-3 text-white text-aux ring-8 ring-tint
 *                     ring-opacity-40 hover:ring-[0.8rem] transition duration-300 hover:bg-tint-lighten"
 * size default    = "px-7 py-3"
 */
const BASE =
  'relative inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium focus-visible:outline-none focus-visible:ring-1 ' +
  'focus-visible:ring-neutral-950 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0';

export default function Button({
  children,
  className = '',
  loading = false,
  size = 'default',
  asChild = false,
  href,
  target,
  rel,
  type,
  onClick,
  ...rest
}) {
  const sizeClass = size === 'sm' ? 'h-8 rounded-md px-3 text-xs' : size === 'lg' ? 'h-10 rounded-md px-8' : 'px-7 py-3';
  const variantClass =
    'bg-tint rounded-full text-aux ring-8 ring-tint ring-opacity-40 hover:ring-[0.8rem] transition duration-300 hover:bg-tint-lighten';

  const cls = `${BASE} ${variantClass} ${sizeClass} ${className}`.replace(/\s+/g, ' ').trim();

  const inner = (
    <>
      <div className={`absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 ${loading ? '' : 'opacity-0'}`}>
        <img src="/media/spinner.svg" alt="Spinner" className="size-7" />
      </div>
      <div className={`flex items-center gap-2 ${loading ? 'opacity-0' : ''}`}>{children}</div>
    </>
  );

  if (asChild) {
    // Site wraps its own <a>/Link; we mimic by cloning the single child.
    const child = children;
    if (child && child.type === 'a') {
      return (
        <a {...rest} href={href ?? child.props.href} target={target ?? child.props.target} rel={rel ?? child.props.rel} className={cls} onClick={onClick}>
          <div className={`absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 ${loading ? '' : 'opacity-0'}`}>
            <img src="/media/spinner.svg" alt="Spinner" className="size-7" />
          </div>
          <div className={`flex items-center gap-2 ${loading ? 'opacity-0' : ''}`}>{child.props.children}</div>
        </a>
      );
    }
  }

  return (
    <button type={type || 'button'} className={cls} onClick={onClick} {...rest}>
      {inner}
    </button>
  );
}
