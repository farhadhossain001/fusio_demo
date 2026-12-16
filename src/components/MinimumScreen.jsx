import { useEffect } from 'react';
import { useTranslation } from '../i18n';

/**
 * Port of `ez` in `_app`: the "open this site on a larger screen" gate.
 * Visible only below 1350px (`minimum:block`).
 */
export default function MinimumScreen({ onOpenPolicy }) {
  const { t } = useTranslation();

  return (
    <div
      data-lenis-prevent="true"
      className="fixed inset-0 z-[9999] hidden overflow-y-auto bg-background minimum:block"
    >
      <div className="relative h-full text-center">
        <div className="container relative flex min-h-full flex-col items-center justify-between">
          <div className="absolute inset-0 left-1/2 top-1/2 w-11/12 -translate-x-1/2 opacity-15">
            <div className="relative">
              <img
                alt="background"
                loading="lazy"
                decoding="async"
                className="relative h-full w-full object-contain object-bottom transition-opacity duration-500"
                src="/media/banner-min.png"
              />
            </div>
          </div>

          <div className="pt-16">
            <img src="/media/logo.svg" alt="logo" className="mb-4 inline-block w-24" />
            <p className="text-aux-sm m-auto max-w-[230px]">{t('designedForProfessionals')}</p>
          </div>

          <div className="my-14 max-w-[400px]">
            <img src="/media/screen.svg" alt="minimum screen" className="mb-2 inline-block w-20" />
            <h1 className="text-h3">{t('minimumScreenTitle')}</h1>
          </div>

          <div className="pb-32">
            <div className="relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-tint px-7 py-3 text-sm font-medium text-aux text-white ring-8 ring-tint ring-opacity-40 transition duration-300 hover:bg-tint-lighten hover:ring-[0.8rem]">
              <div className="flex items-center gap-2">
                <a href="https://fusio.hr" rel="noopener noreferrer">
                  {t('visitCorporate')}
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
