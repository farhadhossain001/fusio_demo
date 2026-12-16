import { useEffect, useRef, useState } from 'react';
import { useTranslation } from '../i18n';

/**
 * Port of `A` in `_app`: right-hand slide-over drawer (react-transition-group).
 *   overlay: "size-full bg-background/70 transition-opacity duration-500 opacity-100|opacity-0"
 *   panel:   "absolute inset-y-0 right-0 z-50 w-full translate-x-full bg-darker duration-500
 *             md:w-full md:max-w-none max-w-[820px]"  (big ? 820 : 550)
 *   close:   "fixed right-4 top-4 z-20" > "cursor-pointer select-none rounded-full bg-tint p-2.5"
 */
export function Drawer({ isOpen, onClose, big, children }) {
  const [mounted, setMounted] = useState(isOpen);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMounted(true);
      const id = requestAnimationFrame(() => setShown(true));
      return () => cancelAnimationFrame(id);
    }
    setShown(false);
    const id = setTimeout(() => setMounted(false), 500);
    return () => clearTimeout(id);
  }, [isOpen]);

  if (!mounted) return null;

  return (
    <div className="fixed inset-0 z-40 size-full">
      <div
        onClick={onClose}
        className={`size-full bg-background/70 transition-opacity duration-500 ${shown ? 'opacity-100' : 'opacity-0'}`}
      />
      <div
        className={`absolute inset-y-0 right-0 z-50 w-full bg-darker duration-500 md:w-full md:max-w-none ${
          big ? 'max-w-[820px]' : 'max-w-[550px]'
        } ${shown ? '!translate-x-0' : 'translate-x-full'}`}
      >
        <div data-lenis-prevent="true" className="relative h-full overflow-y-auto">
          <div onClick={onClose} className="fixed right-4 top-4 z-20">
            <div className="cursor-pointer select-none rounded-full bg-tint p-2.5">
              <img src="/media/close.svg" alt="Close" className="size-6" />
            </div>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

/** Port of `U`: rich-text renderer for the policy bodies (`body-lg-lighter`). */
function RichText({ html }) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.querySelectorAll('h2').forEach((h, i, all) => {
      h.className = `text-h3 leading-none ${i !== all.length - 1 ? 'mb-4' : ''}`;
    });
    el.querySelectorAll('p').forEach((p) => {
      p.className = 'text-body-lg mb-4';
    });
  }, [html]);
  return <div className="body-lg-lighter" ref={ref} dangerouslySetInnerHTML={{ __html: html }} />;
}

/** Port of `G`: privacy / cookie policy drawer driven by `?policy=` in the URL. */
export function PolicyDrawer({ policy, onClose, onOpenSettings }) {
  const { t } = useTranslation();
  const title = policy === 'privacy' ? t('privacyPolicy') : policy === 'cookies' ? t('cookiePolicy') : '';
  const content = policy === 'privacy' ? t('privacyPolicyContent') : policy === 'cookies' ? t('cookiePolicyContent') : '';

  return (
    <Drawer isOpen={policy === 'privacy' || policy === 'cookies'} onClose={onClose} big>
      <div className="px-28 pb-20 pt-28 lg:px-16 md:px-5 md:pt-20">
        <div className="text-h2 mb-10 leading-none">{title}</div>
        <RichText html={content} />
        {policy === 'cookies' && (
          <div className="mt-8 flex">
            <button
              type="button"
              onClick={onOpenSettings}
              className="relative inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full bg-tint px-7 py-3 text-aux font-medium text-white ring-8 ring-tint ring-opacity-40 transition duration-300 hover:bg-tint-lighten hover:ring-[0.8rem]"
            >
              {t('settings')}
            </button>
          </div>
        )}
      </div>
    </Drawer>
  );
}

/**
 * Port of `H` in `_app`: footer.
 */
export default function Footer({ onOpenPolicy }) {
  const { t } = useTranslation();
  const year = new Date().getFullYear();

  return (
    <div className="relative pb-8 pt-20">
      <div className="container">
        <div className="mb-20 flex justify-center">
          <img src="/media/logo-small.svg" alt="Logo" className="w-[70px]" />
        </div>
        <div className="flex items-center justify-between">
          <div className="w-1/3">
            <a href="https://altdigital.hr" className="inline-block hover:opacity-70" target="_blank" rel="noopener noreferrer">
              <img src="/media/madeByAlt.svg" alt="Made by Alt" />
            </a>
          </div>
          <div className="w-1/3">
            <div className="text-body text-center text-opacity-30">
              {t('copyright', { year })}
            </div>
          </div>
          <div className="flex w-1/3 items-center justify-end">
            <div className="mr-8">
              <button type="button" onClick={() => onOpenPolicy('privacy')}>
                <div className="text-body hover:underline">{t('privacy')}</div>
              </button>
            </div>
            <button type="button" onClick={() => onOpenPolicy('cookies')}>
              <div className="text-body hover:underline">{t('cookies')}</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
