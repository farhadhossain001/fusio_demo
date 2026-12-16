import { useEffect, useRef, useState } from 'react';
import {
  motion,
  useScroll,
  useMotionValueEvent,
  useSpring,
  useTransform,
  useMotionValue,
  useAnimationFrame,
  useVelocity,
} from 'framer-motion';
import { Reveal } from './Reveal';
import Button from './Button';
import Loader from './Loader';
import { useTranslation, Trans } from '../i18n';

/** `wrap` from framer-motion's marquee example (`framer-motion` docs, `eF.r`). */
const wrap = (min, max, v) => {
  const range = max - min;
  return ((((v - min) % range) + range) % range) + min;
};

/**
 * Port of `eS` in pages/index — infinite velocity-reactive marquee.
 *
 * Decompiled original:
 *   let i = useMotionValue(0);
 *   let { scrollY } = useScroll();
 *   let l = useVelocity(scrollY);
 *   let r = useSpring(l, { damping: 50, stiffness: 400 });
 *   let c = useTransform(r, [0, 1000], [0, 5], { clamp: false });
 *   let d = useTransform(i, (e) => `${wrap(-20, -45, e)}%`);
 *   let o = useRef(1);
 *   useAnimationFrame((e, t) => {
 *     let a = o.current * n * (t / 1e3);
 *     (c.get() < 0 ? (o.current = -1) : c.get() > 0 && (o.current = 1),
 *      (a += o.current * a * c.get()), i.set(i.get() + a));
 *   });
 *   copies = [...Array(a)].map((_, i) => <div className="inline-block">{cloneElement(children)}</div>)
 *   <div className="overflow-hidden py-2"><div className="w-max">
 *     <motion.div whileInView="visible" style={{ x: d }}>{copies}</motion.div>
 *   </div></div>
 */
function Marquee({ children, copies = 4, baseVelocity }) {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, { damping: 50, stiffness: 400 });
  const velocityFactor = useTransform(smoothVelocity, [0, 1000], [0, 5], { clamp: false });
  const x = useTransform(baseX, (v) => `${wrap(-20, -45, v)}%`);
  const direction = useRef(1);

  useAnimationFrame((_, delta) => {
    let moveBy = direction.current * baseVelocity * (delta / 1000);
    if (velocityFactor.get() < 0) direction.current = -1;
    else if (velocityFactor.get() > 0) direction.current = 1;
    moveBy += direction.current * moveBy * velocityFactor.get();
    baseX.set(baseX.get() + moveBy);
  });

  return (
    <div className="overflow-hidden py-2">
      <div className="w-max">
        <motion.div whileInView="visible" style={{ x }}>
          {[...Array(copies)].map((_, i) => (
            <div className="inline-block" key={i}>
              {children}
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}

/**
 * Port of `eC` in pages/index — subtitle + masked heading + body.
 */
function SectionText({ subtitle, title, text, small, center, animate }) {
  return (
    <div className={center ? 'text-center' : ''}>
      <Reveal options={{ start: animate, scroll: false, delay: 0.2 }}>
        <p className="text-aux-faded mb-2">{subtitle}</p>
      </Reveal>
      <Reveal options={{ start: animate, scroll: false, linesClass: small ? 'mask-text-h2' : 'mask-text-h1' }}>
        <h2
          className={`mb-10 opacity-0 ${small ? 'text-h2' : 'text-h1 lg:text-h2 leading-none'} ${
            center ? 'mx-auto max-w-[500px]' : ''
          }`}
        >
          {title}
        </h2>
      </Reveal>
      <Reveal options={{ start: animate, scroll: false, delay: 0.3 }}>
        <p className={`text-body ${center ? 'mx-auto max-w-[350px]' : 'max-w-[500px]'}`}>{text}</p>
      </Reveal>
    </div>
  );
}

/** Port of `eb`: feature pill. */
function Pill({ value }) {
  return <div className="text-button inline-block rounded-lg border border-white/25 px-6 py-3">{value}</div>;
}

/**
 * Port of `eR` — the right-hand scroll dot navigation. Opacity formula verbatim:
 *
 *   if (a >= e.from && a <= e.to) return 1;
 *   let l = t === 0 ? 0 : n[t-1]?.to || 0;
 *   let r = t === n.length - 1 ? e.to : n[t+1]?.from || e.to;
 *   return a >= l && a <= e.from ? 1 - (a - e.from) / (l - e.from)
 *        : a >= e.to && a <= r  ? 1 - (a - e.to) / (r - e.to)
 *        : 0;
 *
 * Dot:  "relative my-8 size-3 cursor-pointer rounded-full bg-tint hover:bg-tint-lighten"
 * Ring: "absolute inset-0 rounded-full bg-tint/40" style={{ opacity, scale: 2 * (opacity + 0.5) }}
 */
function ScrollIndicator({ config, position }) {
  return (
    <div>
      {config.map((item, index, arr) => {
        let opacity;
        if (position >= item.from && position <= item.to) {
          opacity = 1;
        } else {
          const prevTo = index === 0 ? 0 : arr[index - 1]?.to || 0;
          const nextFrom = index === arr.length - 1 ? item.to : arr[index + 1]?.from || item.to;
          if (position >= prevTo && position <= item.from) opacity = 1 - (position - item.from) / (prevTo - item.from);
          else if (position >= item.to && position <= nextFrom) opacity = 1 - (position - item.to) / (nextFrom - item.to);
          else opacity = 0;
        }

        return (
          <div
            key={index}
            className="relative my-8 size-3 cursor-pointer rounded-full bg-tint hover:bg-tint-lighten"
            onClick={() => window.scrollTo({ top: item.from + 100, behavior: 'smooth' })}
          >
            <div
              className="absolute inset-0 rounded-full bg-tint/40"
              style={{ opacity, scale: `${2 * (opacity + 0.5)}` }}
            />
          </div>
        );
      })}
    </div>
  );
}

/**
 * Port of `eq` in pages/index — the pinned scroll narrative.
 *
 * Section windows, verbatim:
 *   intro      666  → 1250
 *   features   1784 → 2166
 *   premium    2500 → 3100
 *   efficient  3900 → 4400   (+ pill stack, md:hidden)
 *   marquee    4400 → ∞      (absolute, dontFade)
 */
export default function Experience() {
  const { scrollY } = useScroll();
  const [position, setPosition] = useState(0);
  const [ready, setReady] = useState(false);
  const { t } = useTranslation();

  useMotionValueEvent(scrollY, 'change', (v) => setPosition(v));

  useEffect(() => {
    setPosition(window.scrollY);
  }, []);

  const marqueeText = (
    <div className="text-giant-alt uppercase leading-[100px] md:leading-[0.5]">
      {t('designedForProfessionals')} &nbsp;
    </div>
  );

  const config = [
    {
      from: 666,
      to: 1250,
      component: (animate) => (
        <div id="intro" className="container self-center">
          <div className="w-1/2 max-w-[700px] lg:w-full lg:max-w-none">
            <Reveal options={{ start: animate, scroll: false, once: false, delay: 0.2 }}>
              <p className="text-aux-faded mb-2">{t('intro')}</p>
            </Reveal>
            <Reveal options={{ start: animate, scroll: false, once: false, linesClass: 'mask-text-h3' }}>
              <h2 className="text-h3 mb-10 opacity-0">
                <Trans
                  i18nKey="perfection"
                  components={{
                    fade: <span className="opacity-70" />,
                    underline: <span className="underline" />,
                  }}
                />
              </h2>
            </Reveal>
            <Reveal options={{ start: animate, scroll: false, once: false, delay: 0.3 }}>
              <p className="text-body mb-14 max-w-[350px] md:max-w-none">{t('perfection-text')}</p>
            </Reveal>
            <div
              className={`animation-delay-500 opacity-1 pointer-events-auto flex items-center gap-10 ${
                animate ? 'animate-fade opacity-0' : ''
              }`}
            >
              <div>
                <Button onClick={() => window.scrollTo({ top: 2000, behavior: 'smooth' })}>
                  {t('exploreFeature')}
                </Button>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      from: 1784,
      to: 2166,
      component: (animate) => (
        <div id="features" className="m-auto mt-32">
          <div className="container">
            <div className="mx-auto mb-10 max-w-[700px] md:max-w-none">
              <SectionText
                animate={animate}
                subtitle={t('keyFeatures')}
                title={t('featuresTitle')}
                text={t('featuresText')}
                small
                center
              />
            </div>
          </div>
          <div className="container lg:px-0">
            <div className="lg:overflow-x-auto">
              <div className="flex items-center justify-center gap-2.5 md:justify-start">
                {[t('feature1'), t('feature2'), t('feature3')].map((value, i) => (
                  <div
                    key={i}
                    className={`lg:shrink-0 lg:first:pl-16 lg:last:pr-16 md:first:pl-5 md:last:pr-5 ${
                      animate ? 'animate-fade opacity-0' : ''
                    }`}
                    style={{ animationDelay: `${300 * i + 300}ms` }}
                  >
                    <Pill value={value} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      from: 2500,
      to: 3100,
      component: (animate) => (
        <div className="container mb-20 self-end">
          <div className="ml-auto w-1/2 max-w-[700px] md:w-full md:max-w-none">
            <SectionText
              subtitle={t('keyFeatures')}
              animate={animate}
              title={t('premiumTitle')}
              text={t('premiumText')}
            />
          </div>
        </div>
      ),
    },
    {
      from: 3900,
      to: 4400,
      component: (animate) => (
        <div className="self-center">
          <div className="container">
            <div className="max-w-[900px] md:w-full md:max-w-none">
              <SectionText
                animate={animate}
                subtitle={t('keyFeatures')}
                title={t('efficientTitle')}
                text={t('efficientText')}
              />
            </div>
          </div>
        </div>
      ),
    },
    {
      from: 3900,
      to: 4400,
      noScrollIndicator: true,
      component: (animate) => (
        <div className="container mb-10 self-end md:hidden">
          <div className="flex flex-col items-end">
            {[t('feature4'), t('feature5'), t('feature6'), t('feature7')].map((value, i) => (
              <div
                key={i}
                className={`lg:firs mb-3 last:mb-0 lg:mb-0 lg:shrink-0 lg:first:pl-16 lg:last:pr-16 md:first:pl-5 md:last:pr-5 ${
                  animate ? 'animate-fade opacity-0' : ''
                }`}
                style={{ animationDelay: `${170 * i}ms` }}
              >
                <Pill value={value} />
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      from: 4400,
      to: 0,
      noScrollIndicator: true,
      absolute: true,
      dontFade: true,
      component: () => (
        <div className="self-end overflow-hidden">
          <Marquee baseVelocity={0.6}>{marqueeText}</Marquee>
          <Marquee baseVelocity={-0.6}>{marqueeText}</Marquee>
        </div>
      ),
    },
  ];

  return (
    <div className="relative h-[calc(100vh+4700px)]">
      {/* scroll dots */}
      <div
        className={`fixed inset-y-0 right-10 z-20 flex items-center transition-opacity duration-300 ${
          position >= 4350 || position <= 200 ? '!opacity-0' : ''
        }`}
      >
        <ScrollIndicator config={config.filter((c) => !c.noScrollIndicator)} position={position} />
      </div>

      {/* 3D scene + loading overlay; hidden once the narrative ends */}
      <div
        className={`relative opacity-100 transition-opacity duration-500 ${
          ready && position >= 5000 ? '!opacity-0' : ''
        } ${ready && position >= 5200 ? 'hidden' : ''}`}
      >
        <Loader onLoaded={() => setReady(true)} />
        <div className="fixed inset-0 top-1/2 bg-gradient-to-t from-background" />
      </div>

      {/* hero copy */}
      <div className="relative">
        <div
          className={`container h-screen opacity-100 transition-opacity duration-500 ${
            position >= 200 ? '!opacity-0' : ''
          }`}
        >
          <div className="flex h-full flex-col items-center justify-end pb-10 text-center">
            <Reveal options={{ start: ready, scroll: false, delay: 0.2 }}>
              <h2 className="text-body max-w-[300px] tracking-wider">{t('coolingUnits')}</h2>
            </Reveal>
            <Reveal options={{ start: ready, scroll: false }}>
              <h1 className="text-h1-alt lg:text-h2-alt mb-10 max-w-[1200px] uppercase !leading-[5rem]">
                {t('landingTitle')}
              </h1>
            </Reveal>
            <Reveal options={{ start: ready, scroll: false, delay: 0.3 }}>
              <h2 className="text-body-lg mb-10 max-w-[300px]">{t('landingText')}</h2>
            </Reveal>
            <div className="relative h-20 w-0.5 overflow-hidden rounded-full bg-dark">
              <div className="animate-line h-3/5 w-full rounded-full bg-white" />
            </div>
          </div>
        </div>
      </div>

      {/* scroll windows */}
      <div>
        {config.map((section, i) => {
          const visible = !!section.dontFade || (position > section.from && position < section.to);
          return (
            <div key={i} className={`pointer-events-none inset-0 ${section.absolute ? 'absolute' : 'fixed'}`}>
              <div
                className={`absolute inset-0 flex opacity-0 transition-opacity ${
                  visible ? 'opacity-100 duration-0' : 'duration-500'
                }`}
              >
                {section.component(visible)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
