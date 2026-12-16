import { useEffect, useState } from 'react';
import { useScroll, useMotionValueEvent } from 'framer-motion';
import { I18nProvider, useTranslation } from './i18n';
import { ScrollProvider } from './scroll';
import Header from './components/Header';
import MinimumScreen from './components/MinimumScreen';
import Experience from './components/Experience';
import Banner from './components/Banner';
import Products from './components/Products';
import Partners from './components/Partners';
import Contact from './components/Contact';
import Footer, { PolicyDrawer } from './components/Footer';
import CookieConsent from './components/CookieConsent';

/**
 * Port of the page composition in pages/index (`eT`) and `_app` (`tU`):
 *
 *   <MinimumScreen />                       (hidden above 1350px)
 *   <Header />
 *   <div id="top">
 *     <Experience />                        (h-[calc(100vh+4700px)] scroll narrative)
 *     <div className="pointer-events-none relative">
 *       <div className="pointer-events-auto relative bg-black pb-32">
 *         <Banner />                        (white options panel)
 *         <div id="options" className="section-bottom container pt-28"><Products /></div>
 *         <div className="section-bottom container"><Partners /></div>
 *         <div id="contact" className="container"><Contact /></div>
 *       </div>
 *     </div>
 *   </div>
 *   <Footer />
 */
function Site() {
  const { scrollY } = useScroll();
  const [y, setY] = useState(0);
  const [policy, setPolicy] = useState('');
  const [cookieSettings, setCookieSettings] = useState(false);
  const { locale, setLocale } = useTranslation();

  useMotionValueEvent(scrollY, 'change', (v) => setY(v));

  // The original stores the drawer state in the URL (`?policy=privacy|cookies`).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setPolicy(params.get('policy') || '');
  }, []);

  const openPolicy = (which) => {
    setPolicy(which);
    const url = new URL(window.location.href);
    url.searchParams.set('policy', which);
    window.history.pushState({}, '', url);
  };

  const closePolicy = () => {
    setPolicy('');
    const url = new URL(window.location.href);
    url.searchParams.delete('policy');
    window.history.pushState({}, '', url);
  };

  return (
    <>
      <MinimumScreen />
      <Header scrollY={y} locale={locale} setLocale={setLocale} />

      <div id="top">
        <Experience />

        <div className="pointer-events-none relative">
          <div className="pointer-events-auto relative bg-black pb-32">
            <Banner />
            <div id="options" className="section-bottom container pt-28">
              <Products />
            </div>
            <div className="section-bottom container">
              <Partners />
            </div>
            <div id="contact" className="container">
              <Contact />
            </div>
          </div>
        </div>
      </div>

      <Footer onOpenPolicy={openPolicy} />

      <PolicyDrawer
        policy={policy}
        onClose={closePolicy}
        onOpenSettings={() => {
          closePolicy();
          setCookieSettings(true);
        }}
      />

      <CookieConsent
        locale={locale}
        forceOpen={cookieSettings}
        onClose={() => setCookieSettings(false)}
      />
    </>
  );
}

export default function App() {
  return (
    <I18nProvider locale="en">
      <ScrollProvider>
        <Site />
      </ScrollProvider>
    </I18nProvider>
  );
}
