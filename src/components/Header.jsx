import { useEffect, useState } from 'react';
import Button from './Button';
import { useTranslation } from '../i18n';

/** `tM` from `_app`: anchor scroll with a 100px offset. */
function scrollToId(id, offset = 100) {
  const el = document.getElementById(id);
  if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY;
  window.scrollTo({ top: top - offset, behavior: 'smooth' });
}

/**
 * Port of `tq` in `_app`: fixed header.
 *   const [scrolled, setScrolled] = useState(false);
 *   useScrollY(...) -> setScrolled(y > 660);
 *
 * logo:      className "block h-6 " + (scrolled ? "scale-125" : "scale-100") + " transition duration-500"
 * nav:       className "flex items-center lg:hidden " + (scrolled ? "pointer-events-none opacity-0" : "opacity-100") + " transition-opacity duration-500"
 *   introduction -> scrollTo(1000)
 *   features     -> scrollTo(2000)
 *   options      -> scrollToId("options")
 * right:     className "flex items-center " + (scrolled ? "opacity-0" : "opacity-100") + " transition-opacity duration-500"
 *   language   -> href (locale === "en" ? "/hr" : "/")
 *   Order yours-> scrollToId("contact")
 */
export default function Header({ scrollY, locale, setLocale }) {
  const { t } = useTranslation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setScrolled(scrollY > 660);
  }, [scrollY]);

  const nav = [
    { title: t('introduction'), handler: () => window.scrollTo({ top: 1000, behavior: 'smooth' }) },
    { title: t('features'), handler: () => window.scrollTo({ top: 2000, behavior: 'smooth' }) },
    { title: t('options'), handler: () => scrollToId('options') },
  ];

  return (
    <div className="fixed inset-x-0 top-0 z-40 lg:absolute">
      <div className="container flex items-center justify-between py-7">
        <div className="cursor-pointer hover:opacity-70" onClick={() => scrollToId('top')}>
          <img
            src="/media/logo.svg"
            alt="fusio logo"
            className={`block h-6 ${scrolled ? 'scale-125' : 'scale-100'} transition duration-500`}
          />
        </div>

        <div
          className={`flex items-center lg:hidden ${
            scrolled ? 'pointer-events-none opacity-0' : 'opacity-100'
          } transition-opacity duration-500`}
        >
          {nav.map((item, i) => (
            <button key={i} onClick={item.handler} className="mx-10" type="button">
              <p className="text-aux hover:underline">{item.title}</p>
            </button>
          ))}
        </div>

        <div className={`flex items-center ${scrolled ? 'opacity-0' : 'opacity-100'} transition-opacity duration-500`}>
          <a
            className="mr-10 flex items-center rounded-md border border-white/60 px-2 py-1.5 hover:bg-white/10"
            type="button"
            href={locale === 'en' ? '/hr' : '/'}
            onClick={(e) => {
              e.preventDefault();
              setLocale(locale === 'en' ? 'hr' : 'en');
            }}
          >
            <img src="/media/world.svg" className="mr-1 size-4 opacity-60" alt="language selector" />
            <p className="text-aux">{locale === 'en' ? 'hr' : 'en'}</p>
          </a>
          <div className="lg:hidden">
            <Button onClick={() => scrollToId('contact')}>{t('orderYours')}</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
