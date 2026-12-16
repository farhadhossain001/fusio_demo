import { useEffect, useState } from 'react';
import { Reveal, FadeIn } from './Reveal';
import Image from './Image';
import { useInView } from '../hooks/useInView';
import { useTranslation } from '../i18n';

/**
 * Port of the site's product series block (`ep` in pages/index).
 *
 * Decompiled behaviour:
 *   const [tab, setTab] = useState("cabinets");                  // rendered category
 *   const [anim, setAnim] = useState({ productCategory: "cabinets", state: "out" });
 *   const [activeTab, setActiveTab] = useState("cabinets");      // button underline
 *   const lastRef = useRef("cabinets");
 *
 *   function switchTo(next) {
 *     setAnim({ productCategory: lastRef.current, state: "out" });
 *     setActiveTab(next);
 *     setTimeout(() => {
 *       setTab(next);
 *       setAnim({ productCategory: next, state: "in" });
 *       lastRef.current = next;
 *     }, 250);
 *   }
 *
 *   card className:
 *     "relative p-10 " + (i===1 && "rounded-3xl bg-darker") + " " +
 *     (anim.productCategory === tab && anim.state === "out" && "animate-tabout") + " " +
 *     (anim.productCategory === tab && anim.state === "in"  && "animate-tabin opacity-0")
 *   card style: animationDelay = state === "in" && i !== 1 ? "100ms" : "0ms"
 */
export default function Products() {
  const { t } = useTranslation();
  const { ref, inView } = useInView({ threshold: 0.3, triggerOnce: true });
  const [tab, setTab] = useState('cabinets');
  const [anim, setAnim] = useState({ productCategory: 'cabinets', state: 'out' });
  const [activeTab, setActiveTab] = useState('cabinets');
  const [lastCategory, setLastCategory] = useState('cabinets');

  useEffect(() => {
    if (inView) switchTo('cabinets');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);

  function switchTo(next) {
    setAnim({ productCategory: lastCategory, state: 'out' });
    setActiveTab(next);
    setTimeout(() => {
      setTab(next);
      setAnim({ productCategory: next, state: 'in' });
      setLastCategory(next);
    }, 250);
  }

  const data = {
    cabinets: {
      products: [
        { image: '/media/basic.png', id: 'basic', name: 'Basic', description: t('basicDescription') },
        { image: '/media/smart.png', id: 'smart', name: 'Smart', description: t('smartDescription') },
        { image: '/media/expert.png', id: 'expert', name: 'Expert', description: t('expertDescription') },
      ],
      features: [
        { title: t('productFeature1'), dontShowInUnsupported: true, in: ['basic'] },
        { title: t('productFeature1a'), dontShowInUnsupported: true, in: ['smart'] },
        { title: t('productFeature1b'), dontShowInUnsupported: true, in: ['expert'] },
        { title: t('productFeature2'), in: ['basic', 'smart', 'expert'] },
        { title: t('productFeature14'), in: ['basic', 'smart', 'expert'] },
        { title: t('productFeature13'), in: ['basic', 'smart', 'expert'] },
        { title: t('tableFeature2'), dontShowInUnsupported: true, in: ['basic'] },
        { title: t('tableFeature2a'), dontShowInUnsupported: true, in: ['smart'] },
        { title: t('tableFeature2b'), dontShowInUnsupported: true, in: ['expert'] },
        { title: t('productFeature3'), in: ['smart', 'expert'] },
        { title: t('productFeature4'), in: ['smart', 'expert'] },
        { title: t('productFeature6'), in: ['smart', 'expert'] },
        { title: t('productFeature7'), in: ['smart', 'expert'] },
        { title: t('productFeature8'), in: ['smart', 'expert'] },
        { title: t('productFeature5'), in: ['expert'] },
        { title: t('productFeature9'), in: ['expert'] },
        { title: t('productFeature10'), in: ['expert'] },
        { title: t('productFeature11'), in: ['expert'] },
        { title: t('productFeature12'), in: ['expert'] },
      ],
    },
    tables: {
      products: [
        { image: '/media/table-basic.png', id: 'basic', name: 'Basic', description: t('basicDescription'), variant: t('basicVariant') },
        { image: '/media/table-smart.png', id: 'smart', name: 'Smart', description: t('smartDescription'), variant: t('smartVariant') },
        { image: '/media/table-expert.png', id: 'expert', name: 'Expert', description: t('expertDescription'), variant: t('expertVariant') },
      ],
      features: [
        { title: t('tableFeature1'), in: ['basic'], dontShowInUnsupported: true },
        { title: t('tableFeature1a'), in: ['smart'], dontShowInUnsupported: true },
        { title: t('tableFeature1b'), in: ['expert'], dontShowInUnsupported: true },
        { title: t('tableFeature2'), dontShowInUnsupported: true, in: ['basic'] },
        { title: t('tableFeature2a'), dontShowInUnsupported: true, in: ['smart'] },
        { title: t('tableFeature2b'), dontShowInUnsupported: true, in: ['expert'] },
        { title: t('tableFeature3'), in: ['basic', 'smart', 'expert'] },
        { title: t('tableFeature4'), in: ['smart', 'expert'] },
        { title: t('tableFeature5'), in: ['smart', 'expert'] },
        { title: t('tableFeature6'), in: ['smart', 'expert'] },
        { title: t('tableFeature7'), in: ['smart', 'expert'] },
        { title: t('tableFeature9'), in: ['smart', 'expert'] },
        { title: t('productFeature6'), in: ['smart', 'expert'] },
        { title: t('productFeature15'), in: ['smart', 'expert'] },
        { title: t('tableFeature12'), in: ['smart', 'expert'] },
        { title: t('tableFeature8'), in: ['expert'] },
        { title: t('tableFeature10'), in: ['expert'] },
        { title: t('tableFeature11'), in: ['expert'] },
      ],
    },
  };

  const features = data[tab].features;

  const cards = data[tab].products.map((product, i) => (
    <div
      key={`${tab}-${i}`}
      className={`relative p-10 ${i === 1 ? 'rounded-3xl bg-darker' : ''} ${
        anim.productCategory === tab && anim.state === 'out' ? 'animate-tabout' : ''
      } ${anim.productCategory === tab && anim.state === 'in' ? 'animate-tabin opacity-0' : ''}`}
      style={{ animationDelay: anim.state === 'in' && i !== 1 ? '100ms' : '0ms' }}
    >
      {i === 1 && (
        <div className="absolute left-1/2 top-0 -translate-x-1/2 rounded-b-lg bg-tint">
          <div className="text-aux-sm px-3 py-1.5 tracking-widest">{t('mostPopular')}</div>
        </div>
      )}

      <div className="relative mb-10 px-10">
        <div className="relative">
          <Image
            src={product.image}
            alt={product.name}
            fill
            className="relative m-auto w-3/4 pb-[75%]"
            imageClassName="object-fill object-center"
            withPlaceholder={false}
          />
          <div
            className={`absolute inset-x-0 bottom-0 top-1/3 z-30 bg-gradient-to-t ${
              i === 1 ? 'from-darker to-transparent' : 'from-background to-transparent'
            }`}
          />
        </div>
      </div>

      <div className="mb-5">
        <div className="text-h3">
          {product.name}
          <span className="opacity-20">{t('productSeries')}</span>
        </div>
        <div className="text-aux-lg mb-6 text-opacity-70">{tab === 'cabinets' ? t('cabinets') : t('tables')}</div>
        <div className="text-body-lg min-h-[135px]">{product.description}</div>
      </div>

      <div>
        <div className="text-aux-faded mb-5">{t('features')}</div>
        <div>
          {features.map((feature, fi) => {
            const supported = !!feature.in.filter((x) => x === product.id).length;
            if (!supported && 'dontShowInUnsupported' in feature) return null;
            return (
              <div className="mb-4 flex last:mb-0" key={fi}>
                {supported ? (
                  <div className="mr-3 flex shrink-0 items-center justify-center self-start rounded-full bg-green-900/70">
                    <img src="/media/check.svg" alt="check" className="m-0.5 block size-3.5" />
                  </div>
                ) : null}
                <p className={`text-aux-lg mt-[-3px] ${!supported ? 'text-opacity-30' : ''}`}>{feature.title}</p>
              </div>
            );
          })}
        </div>
      </div>

      {'variant' in product && product.variant ? (
        <div className="mt-16 rounded-lg bg-light/10 px-6 py-4">
          <div className="text-aux-lg text-center">{product.variant}</div>
        </div>
      ) : null}
    </div>
  ));

  return (
    <div>
      <div className="mb-16 text-center">
        <Reveal options={{ start: true, scroll: true, delay: 0.2 }}>
          <p className="text-aux-faded mb-2">{t('ourSeries')}</p>
        </Reveal>
        <Reveal options={{ start: true, scroll: true, linesClass: 'mask-text-h1' }}>
          <h2 className="text-h1 mb-7 leading-none">{t('productsTitle')}</h2>
        </Reveal>
        <FadeIn delay={600}>
          <div className="flex items-center justify-center">
            <button
              type="button"
              onClick={() => switchTo('cabinets')}
              className={`text-body-lg-tab mx-5 opacity-70 hover:opacity-100 ${
                activeTab === 'cabinets' ? 'underline underline-offset-4 !opacity-100' : ''
              }`}
            >
              {t('cabinets')}
            </button>
            <button
              type="button"
              onClick={() => switchTo('tables')}
              className={`text-body-lg-tab mx-5 opacity-70 hover:opacity-100 ${
                activeTab === 'tables' ? 'underline underline-offset-4 !opacity-100' : ''
              }`}
            >
              {t('tables')}
            </button>
          </div>
        </FadeIn>
      </div>

      <div className="grid grid-cols-3 gap-10" ref={ref}>
        {cards}
      </div>
    </div>
  );
}
