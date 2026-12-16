import { useEffect, useRef, useState } from 'react';
import Spline from './Spline';
import SlotCounter from './SlotCounter';
import { useTranslation } from '../i18n';

/**
 * Port of the site's loading overlay (webpack module `eB` inside pages/index).
 *
 * Decompiled original:
 *   const [splineLoaded, setSplineLoaded] = useState(false);
 *   const [progress, setProgress] = useState(0);
 *   const [done, setDone] = useState(false);
 *   const rand = (min,max) => { const a = Math.ceil(min); return Math.floor(Math.random()*(Math.floor(max)-a+1))+a; };
 *
 *   useEffect(() => {
 *     if (progress === 0) setProgress(rand(11,28));
 *     else if (splineLoaded) setProgress(100);
 *     const id = setInterval(() => {
 *       if (!splineLoaded) setProgress(p => { const inc = rand(1,17); return p+inc > 90 ? 99 : p+inc; });
 *     }, 1500);
 *     return () => clearInterval(id);
 *   }, [splineLoaded]);
 *
 *   useEffect(() => { if (progress === 100) setTimeout(() => setDone(true), 1500); }, [progress]);
 *
 *   <div className="fixed inset-0 bg-black"><Spline scene=… onLoad={() => {
 *        setSplineLoaded(true); setTimeout(onLoaded, 2200); }} /></div>
 *   <CSSTransition in={!done} timeout={{enter:0, exit:1000}}
 *        classNames={{enter:'translate-y-0', exit:'-translate-y-full'}}>
 *     <div className="fixed inset-0 z-[10000] bg-darker transition duration-1000">
 *       <div className="h-full p-10"><div className="flex h-full flex-col justify-end">
 *         <div className={"flex items-end justify-between " + (done ? 'opacity-0':'opacity-100') + " transition-opacity duration-500"}>
 *           <div><img src={logo} className="mb-3 block h-5 opacity-70" /><p className="text-h4">{t('loadingExperience')}</p></div>
 *           <div className="mb-[-50px] flex items-center">
 *             <SlotCounter value={progress} charClassName="text-giant" sequentialAnimationMode
 *                 autoAnimationStart={false} debounceDelay={200} animateUnchanged={false}
 *                 useMonospaceWidth duration={1} />
 *             <p className="text-giant">%</p>
 *           </div>
 *         </div>
 *       </div></div>
 *     </div>
 *   </CSSTransition>
 */
export default function Loader({ onLoaded }) {
  const { t } = useTranslation();
  const [splineLoaded, setSplineLoaded] = useState(false);
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const [overlayMounted, setOverlayMounted] = useState(true);

  const rand = (min, max) => {
    const a = Math.ceil(min);
    return Math.floor(Math.random() * (Math.floor(max) - a + 1)) + a;
  };

  useEffect(() => {
    if (progress === 0) setProgress(rand(11, 28));
    else if (splineLoaded) setProgress(100);

    const id = setInterval(() => {
      if (!splineLoaded) {
        setProgress((p) => {
          const inc = rand(1, 17);
          return p + inc > 90 ? 99 : p + inc;
        });
      }
    }, 1500);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [splineLoaded]);

  useEffect(() => {
    if (progress === 100) {
      const id = setTimeout(() => setDone(true), 1500);
      return () => clearTimeout(id);
    }
  }, [progress]);

  // exit transition: translate-y-0 -> -translate-y-full over 1000ms, then unmount the overlay
  useEffect(() => {
    if (!done) return;
    const id = setTimeout(() => setOverlayMounted(false), 1000);
    return () => clearTimeout(id);
  }, [done]);

  return (
    <div>
      <div className="fixed inset-0 bg-black">
        <Spline
          scene="/media/scene.splinecode"
          onLoad={() => {
            setSplineLoaded(true);
            setTimeout(() => onLoaded(), 2200);
          }}
        />
      </div>

      {overlayMounted && (
        <div
          className="fixed inset-0 z-[10000] bg-darker transition duration-1000"
          style={{ transform: done ? 'translateY(-100%)' : 'translateY(0)' }}
        >
          <div className="h-full p-10">
            <div className="flex h-full flex-col justify-end">
              <div
                className={`flex items-end justify-between ${
                  done ? 'opacity-0' : 'opacity-100'
                } transition-opacity duration-500`}
              >
                <div>
                  <img src="/media/logo.svg" alt="fusio logo" className="mb-3 block h-5 opacity-70" />
                  <p className="text-h4">{t('loadingExperience')}</p>
                </div>
                <div className="mb-[-50px] flex items-center">
                  <SlotCounter value={progress} charClassName="text-giant" duration={1} />
                  <p className="text-giant">%</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
