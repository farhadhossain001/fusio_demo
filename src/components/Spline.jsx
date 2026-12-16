import { useEffect, useRef, useState } from 'react';
import { Application } from '@splinetool/runtime';

/**
 * Port of the site's Spline canvas (`@splinetool/react-spline`, webpack module 7408).
 *
 * Decompiled original call site:
 *   <Spline
 *     scene="https://prod.spline.design/VN0pw57-So664XIT/scene.splinecode"
 *     onLoad={() => { setLoaded(true); setTimeout(onLoaded, 2200); }}
 *   />
 *
 * The scene file is mirrored locally so the clone is self-contained; the Spline
 * runtime drives the hero model, its scroll-driven camera and its idle animation.
 */
export default function Spline({ scene, onLoad, className = '', style }) {
  const canvasRef = useRef(null);
  const appRef = useRef(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let disposed = false;

    const app = new Application(canvas, { renderOnDemand: true });
    appRef.current = app;

    app
      .load(scene)
      .then(() => {
        if (disposed) return;
        onLoad?.();
      })
      .catch((e) => {
        if (disposed) return;
        console.error('[spline] load failed', e);
        setError(e);
      });

    return () => {
      disposed = true;
      try {
        app.dispose();
      } catch (e) {
        /* runtime already torn down */
      }
      appRef.current = null;
    };
  }, [scene]);

  return (
    <div className={`spline-host size-full ${className}`} style={style}>
      <canvas ref={canvasRef} style={{ display: 'block', width: '100%', height: '100%' }} />
    </div>
  );
}
