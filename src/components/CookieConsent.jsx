import { useEffect, useRef, useState } from 'react';
import { useTranslation } from '../i18n';

/**
 * Port of the cookie-consent implementation in `_app` (react-cookie-consent-altcm):
 *
 *   ep — state: reads/writes cookies (`essential_accepted`, `analytics_accepted`),
 *        builds the `config` rows, decides when the notification/sidebar are visible;
 *        routing via `?cookies=true` (sidebar) — mirrored with history.pushState.
 *   eu — notification card (fixed bottom-right, 500px): enter 2000ms, exit 500ms.
 *   el — settings sidebar (right, 400px): overlay + panel slide transitions.
 *   eo — toggle switch (`altcm-*` classes, #FE3629 when on/disabled, #9ca3af when off).
 */

const TRANSLATIONS = {
  en: {
    notificationDescription:
      'We use cookies to offer you the best website experience. By using our website you agree to our ',
    notificationLinkText: 'Use of cookies',
    notificationAcceptText: 'allow all cookies',
    notificationManageText: 'manage settings',
    sidebarTitle: 'storage settings',
    sidebarDescription:
      'We use cookies to make the use of our website reliable and safe. Necessary cookies are always active for our website to function properly. With your permission, we use optional cookies to provide you with social networking features, to display personalized content and to analyze your behavior on our website.',
    sidebarButtonText: 'save settings',
    cookiesEssentialTitle: 'required',
    cookiesEssentialDescription: 'These elements are required to enable basic website functionality.',
    analyticsTitle: 'Analytics',
    analyticsDescription:
      'These elements help the website owner to understand how their website works, how visitors interact with the website and if there are technical problems to fix.',
    ga: 'Google Analytics cookie used to distinguish users.',
    gid: 'Google Analytics cookie used to distinguish users.',
    gaid: 'Google Analytics cookie used to maintain session state.',
    essentialAccept: 'Checks if the user has accepted essential cookies.',
    analyticsAccept: 'Checks if the user has accepted analytics cookies.',
  },
  hr: {
    notificationDescription:
      'Koristimo kolačiće kako bismo vam ponudili najbolje iskustvo na web stranici. Korištenjem naše web stranice slažete se s našim.',
    notificationLinkText: 'Korištenje kolačića',
    notificationAcceptText: 'dopustiti sve kolačiće',
    notificationManageText: 'upravljanje postavkama',
    sidebarTitle: 'postavke pohrane',
    sidebarDescription:
      'Koristimo kolačiće kako bi korištenje naše web stranice bilo pouzdano i sigurno. Neophodni kolačići uvijek su aktivni kako bi naša web stranica ispravno funkcionirala. Uz vaše dopuštenje, koristimo neobavezne kolačiće kako bismo vam pružili značajke društvenih mreža, prikazali personalizirani sadržaj i analizirali vaše ponašanje na našoj web stranici.',
    sidebarButtonText: 'Spremi postavke',
    cookiesEssentialTitle: 'potreban',
    cookiesEssentialDescription: 'Ovi elementi su potrebni za omogućavanje osnovne funkcionalnosti web stranice.',
    analyticsTitle: 'Analitika',
    analyticsDescription:
      'Ovi elementi pomažu vlasniku web stranice da razumije kako njihova web stranica funkcionira, kako posjetitelji komuniciraju s web stranicom i postoje li tehnički problemi koje treba popraviti.',
    ga: 'Google Analytics kolačić koji se koristi za razlikovanje korisnika.',
    gid: 'Google Analytics kolačić koji se koristi za razlikovanje korisnika.',
    gaid: 'Google Analytics kolačić koji se koristi za održavanje stanja sesije.',
    essentialAccept: 'Provjerava je li korisnik prihvatio potrebne kolačiće.',
    analyticsAccept: 'Provjerava je li korisnik prihvatio analitičke kolačiće.',
  },
};

const COOKIE_MAX_AGE = 31536000;

function readCookies() {
  if (typeof document === 'undefined') return {};
  const out = {};
  document.cookie.split('; ').forEach((part) => {
    if (!part) return;
    const i = part.indexOf('=');
    if (i < 0) return;
    out[part.slice(0, i)] = part.slice(i + 1);
  });
  return out;
}

function writeCookie(name, value) {
  document.cookie = `${name}=${value}; max-age=${COOKIE_MAX_AGE}; path=/`;
}

function removeCookie(name) {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:01 GMT; max-age=0; path=/`;
}

function pushQuery(mutate) {
  const url = new URL(window.location.href);
  mutate(url.searchParams);
  window.history.pushState({}, '', url.pathname + url.search);
  window.dispatchEvent(new PopStateEvent('popstate'));
}

/** `eo` — toggle switch. */
function Toggle({ checked, onChange, disabled = false, color = '#FE3629' }) {
  return (
    <div
      onClick={disabled ? undefined : onChange}
      className={`altcm-flex altcm-items-center altcm-cursor-pointer altcm-select-none ${
        disabled ? 'altcm-pointer-events-none' : ''
      }`}
    >
      <div
        style={{ background: checked || disabled ? color : '#9ca3af' }}
        className="altcm-relative altcm-inline-block altcm-w-8 altcm-h-5 altcm-transition altcm-duration-200 altcm-rounded-3xl"
      >
        <div
          className={`altcm-absolute altcm-size-3.5 altcm-transition-transform altcm-transform altcm--translate-y-1/2 altcm-bg-white altcm-rounded-full altcm-left-1 altcm-top-1/2 ${
            checked || disabled ? 'altcm-translate-x-[10px]' : ''
          }`}
        />
      </div>
    </div>
  );
}

/** `es` — chevron icon. */
function Chevron({ color = '#FE3629' }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16">
      <rect className="a" width="16" height="16" style={{ fill: 'none' }} />
      <path
        className="b"
        d="M7.581,0V7.581H0"
        transform="translate(8 0) rotate(45)"
        style={{ fill: 'none', strokeWidth: '2px', stroke: color }}
      />
    </svg>
  );
}

/** Shared pill button (the site's `K.z` primitive). */
function PillButton({ children, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="relative inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-medium focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-neutral-950 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 dark:focus-visible:ring-neutral-300 bg-tint rounded-full text-aux ring-8 ring-tint ring-opacity-40 hover:ring-[0.8rem] transition duration-300 hover:bg-tint-lighten px-7 py-3"
    >
      <div className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 opacity-0">
        <img src="/media/spinner.svg" alt="Spinner" className="size-7" />
      </div>
      <div className="flex items-center gap-2">{children}</div>
    </button>
  );
}

/** `eu` — cookie notification card. RTG: enter 2000ms (`altcm-opacity-0`), enterDone `!altcm-opacity-100`, exit 500ms. */
function Notification({ visible, onAccept, onManage, translations }) {
  const [mounted, setMounted] = useState(visible);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      const id = setTimeout(() => setShown(true), 2000);
      return () => clearTimeout(id);
    }
    setShown(false);
    const id = setTimeout(() => setMounted(false), 500);
    return () => clearTimeout(id);
  }, [visible]);

  if (!mounted) return null;

  return (
    <div
      className={`altcm-shadow-2xl altcm-duration-500 altcm-transition altcm-bottom-7 altcm-right-7 altcm-z-50 altcm-fixed altcm-w-1/2 altcm-max-w-[500px] md:altcm-w-full md:altcm-max-w-none md:altcm-bottom-0 md:altcm-inset-x-0 md:altcm-text-center ${
        shown ? '!altcm-opacity-100' : 'altcm-opacity-0'
      }`}
    >
      <div style={{ background: '#d9d9d9' }} className="altcm-p-5">
        <div className="altcm-mb-5">
          <div>
            <div className="text-body-dark inline-block">
              {translations.notificationDescription}{' '}
              <button
                type="button"
                onClick={() => pushQuery((p) => p.set('policy', 'cookies'))}
                className="inline-block cursor-pointer"
              >
                <div className="text-body-dark inline-block lowercase !underline">
                  {translations.notificationLinkText}
                </div>
              </button>
            </div>
          </div>
        </div>
        <div className="flex justify-center">
          <PillButton onClick={onAccept}>{translations.notificationAcceptText.toUpperCase()}</PillButton>
        </div>
        <div className="altcm-flex altcm-justify-center altcm-mt-5">
          <div
            onClick={onManage}
            className="text-aux-dark inline-block cursor-pointer text-center uppercase"
          >
            {translations.notificationManageText}
          </div>
        </div>
      </div>
    </div>
  );
}

/** `el` — cookie settings sidebar. */
function Sidebar({ visible, onSave, onHide, translations, config, cookies, locale }) {
  const [mounted, setMounted] = useState(visible);
  const [shown, setShown] = useState(false);
  const [openRow, setOpenRow] = useState(-1);
  const [checked, setChecked] = useState({});
  const prevBodyOverflow = useRef(null);

  useEffect(() => {
    if (visible) {
      setMounted(true);
      const id = requestAnimationFrame(() => setShown(true));
      return () => cancelAnimationFrame(id);
    }
    setShown(false);
    const id = setTimeout(() => setMounted(false), 500);
    return () => clearTimeout(id);
  }, [visible]);

  // original resets the toggles from the cookie jar whenever the sidebar's visibility changes
  useEffect(() => {
    if (!visible) return;
    setOpenRow(-1);
    setChecked(
      config.reduce((acc, c) => Object.assign(acc, { [c.key]: !!cookies[c.key] }), {})
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible]);

  // original: body-scroll-lock `disableBodyScroll(scrollRef)` / `enableBodyScroll(scrollRef)`
  useEffect(() => {
    if (visible) {
      prevBodyOverflow.current = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
    }
    return () => {
      if (prevBodyOverflow.current !== null && prevBodyOverflow.current !== undefined) {
        document.body.style.overflow = prevBodyOverflow.current;
        prevBodyOverflow.current = null;
      }
    };
  }, [visible]);

  if (!mounted) return null;

  const descriptions = {
    essential: translations.cookiesEssentialDescription,
    analytics: translations.analyticsDescription,
  };
  const titles = {
    essential: translations.cookiesEssentialTitle,
    analytics: translations.analyticsTitle,
  };
  const itemsFor = (type) =>
    type === 'essential'
      ? [
          { name: 'essential_accepted', description: translations.essentialAccept },
          { name: 'analytics_accepted', description: translations.analyticsAccept },
        ]
      : [
          { name: '_ga', description: translations.ga },
          { name: '_ga_', description: translations.gaid },
        ];

  return (
    <div
      className={`altcm-fixed altcm-inset-0 altcm-z-50 altcm-size-full altcm-transition altcm-duration-500 ${
        shown ? '!altcm-opacity-100' : 'altcm-opacity-0'
      }`}
    >
      <div style={{ background: '#191919' }} className="altcm-size-full altcm-opacity-90" />

      <div
        style={{ background: '#d9d9d9' }}
        className={`altcm-translate-x-full altcm-duration-500 altcm-absolute altcm-w-3/4 altcm-max-w-[400px] altcm-inset-y-0 altcm-right-0 md:altcm-max-w-none md:altcm-w-11/12 ${
          shown ? '!altcm-translate-x-0' : ''
        }`}
      >
        <div className="altcm-absolute altcm-inset-0 altcm-p-10 altcm-pb-32 altcm-overflow-y-scroll">
          <div className="altcm-mb-10">
            <div className="text-h4-dark mb-1 capitalize">{translations.sidebarTitle}</div>
            <div className="text-body-dark">{translations.sidebarDescription}</div>
          </div>

          {config.map((row, idx) => {
            const open = openRow === idx;
            const items = itemsFor(row.type);
            return (
              <div key={row.key} className="altcm-mb-10 last:altcm-mb-0">
                <div className="altcm-flex altcm-items-center altcm-justify-between altcm-mb-1">
                  <div
                    className="altcm-flex altcm-items-center altcm-cursor-pointer altcm-select-none"
                    onClick={() => setOpenRow(open ? -1 : idx)}
                  >
                    <div className="altcm-shrink-0 altcm-mr-3">
                      <div
                        className={`altcm-origin-center altcm-transform altcm-transition altcm-duration-200 ${
                          open ? 'altcm-rotate-180' : ''
                        }`}
                      >
                        <Chevron color="#FE3629" />
                      </div>
                    </div>
                    <div className="altcm-mr-4">
                      <div className="text-button-dark capitalize">{titles[row.type]}</div>
                    </div>
                  </div>
                  <Toggle
                    checked={!!checked[row.key]}
                    color="#FE3629"
                    disabled={row.type === 'essential'}
                    onChange={() =>
                      setChecked((c) => ({ ...c, [row.key]: !c[row.key] }))
                    }
                  />
                </div>
                <div className="text-body-dark">{descriptions[row.type]}</div>
                {open &&
                  items.map((item, n) => (
                    <div key={n} className="altcm-mt-4">
                      <div className="text-button-dark">{item.name}</div>
                      <div className="text-body-dark">{item.description}</div>
                    </div>
                  ))}
              </div>
            );
          })}
        </div>

        <div className="altcm-absolute altcm-bottom-5 altcm-inset-x-5">
          <div className="flex justify-center">
            <PillButton onClick={() => onSave(checked)}>
              {translations.sidebarButtonText.toUpperCase()}
            </PillButton>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Root consent controller (`ep`). Mirrors the original `?cookies=true` query routing. */
export default function CookieConsent() {
  const { locale } = useTranslation();
  const translations = TRANSLATIONS[locale] || TRANSLATIONS.en;

  const [cookies, setCookies] = useState({});
  const [hydrated, setHydrated] = useState(false);
  const [cookiesQuery, setCookiesQuery] = useState(false);

  useEffect(() => {
    const sync = () => {
      const p = new URLSearchParams(window.location.search);
      setCookiesQuery(p.get('cookies') !== null);
      setCookies(readCookies());
    };
    sync();
    setHydrated(true);
    window.addEventListener('popstate', sync);
    return () => window.removeEventListener('popstate', sync);
  }, []);

  const config = [
    { key: 'essential_accepted', type: 'essential', essential: true },
    { key: 'analytics_accepted', type: 'analytics', essential: false },
  ];

  const notificationVisible = hydrated && !cookies.essential_accepted;
  const sidebarVisible = cookiesQuery;

  function applyCookies(acceptAll, values) {
    config.forEach((c) => {
      if (acceptAll) {
        writeCookie(c.key, true);
        return;
      }
      const accepted = (values ? values[c.key] : false) || c.essential;
      if (accepted) {
        writeCookie(c.key, true);
      } else {
        removeCookie(c.key);
        itemsFor(c.type).forEach(({ name }) => removeCookie(name));
      }
    });
  }

  function itemsFor(type) {
    return type === 'essential'
      ? [{ name: 'essential_accepted' }, { name: 'analytics_accepted' }]
      : [{ name: '_ga' }, { name: '_ga_' }];
  }

  const onAccept = () => {
    applyCookies(true);
    setCookies(readCookies());
  };

  const onManage = () => {
    pushQuery((p) => p.set('cookies', 'true'));
  };

  const onSave = (values) => {
    applyCookies(false, values);
    setCookies(readCookies());
    pushQuery((p) => p.delete('cookies'));
  };

  return (
    <>
      <Notification
        visible={notificationVisible}
        onAccept={onAccept}
        onManage={onManage}
        translations={translations}
      />
      <Sidebar
        visible={sidebarVisible}
        onSave={onSave}
        translations={translations}
        config={config}
        cookies={cookies}
        locale={locale}
      />
    </>
  );
}
