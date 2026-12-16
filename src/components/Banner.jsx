import { Reveal, FadeIn } from './Reveal';
import { useTranslation } from '../i18n';

/**
 * Port of `ev` in pages/index: the white "options" banner.
 *   outer: "relative bg-white pt-28"
 *   glow:  "absolute inset-0 top-1/2 z-10 bg-gradient-to-t from-gradient/30 to-transparent"
 */
export default function Banner() {
  const { t } = useTranslation();

  return (
    <div className="relative bg-white pt-28">
      <div className="absolute inset-0 top-1/2 z-10 bg-gradient-to-t from-gradient/30 to-transparent" />
      <div className="container relative">
        <Reveal options={{ start: true, scroll: true, delay: 0.2 }}>
          <div className="text-aux-dark uppercase">{t('options')}</div>
        </Reveal>

        <div className="mb-20 flex justify-between lg:flex-col">
          <div>
            <Reveal options={{ start: true, scroll: true, linesClass: 'mask-text-h1' }}>
              <h3 className="text-h1-dark lg:text-h2-dark leading-none opacity-0 lg:mb-10">{t('bannerTitle')}</h3>
            </Reveal>
          </div>
          <Reveal options={{ start: true, scroll: true, delay: 0.3 }}>
            <div className="text-body-dark mt-2 max-w-[480px] text-opacity-80">{t('bannerText')}</div>
          </Reveal>
        </div>

        <FadeIn threshold={0.3} delay={400}>
          <div className="relative mx-auto w-9/12 max-w-[1500px]">
            <div className="relative">
              <img
                alt="Banner"
                loading="lazy"
                width={3647}
                height={1954}
                decoding="async"
                className="relative transition-opacity duration-500"
                src="/media/banner.jpg"
              />
            </div>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
