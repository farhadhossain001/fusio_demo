import { useEffect, useState } from 'react';
import { Reveal, FadeIn } from './Reveal';
import Button from './Button';
import { useTranslation } from '../i18n';
import { categories, partners } from '../data/partners';

const GOOGLE_MAPS = (lat, lng) =>
  `https://www.google.com/maps/dir//${lat},${lng}/@${lat},${lng},15z/data=!4m2!4m1!3e0?entry=ttu&g_ep=EgoyMDI1MDYyMy4yIKXMDSoASAFQAw%3D%3D`;

/**
 * Port of `el` in pages/index: "Where to buy?" — distribution partners.
 * The original reads two GraphQL queries (Categories + Partners by categoryId)
 * and defaults the active category to `items[0].id`.
 */
export default function Partners() {
  const { t } = useTranslation();
  const [active, setActive] = useState(categories[0].id);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // The original resolves the first query then the filtered partner query.
    const id = setTimeout(() => setLoading(false), 0);
    return () => clearTimeout(id);
  }, []);

  const list = partners[active] || [];

  return (
    <div>
      <Reveal options={{ start: true, scroll: true, delay: 0.2 }}>
        <p className="text-aux-faded mb-2">{t('partners')}</p>
      </Reveal>

      <div className="mb-12 flex items-center lg:flex-col">
        <Reveal options={{ start: true, scroll: true, linesClass: 'mask-text-h1' }}>
          <h2 className="text-h1 leading-none">{t('whereToBuy')}</h2>
        </Reveal>
        <FadeIn delay={600}>
          <div className="ml-10 mt-4">
            <Button>
              <a href="mailto:sales@fusio.hr?subject=distribucija">{t('becomeDistributor')}</a>
            </Button>
          </div>
        </FadeIn>
      </div>

      <FadeIn delay={600}>
        <div>
          <div className="mb-7 flex items-center gap-5">
            {loading ? (
              <div className="h-10 w-1/2 max-w-[100px] animate-pulse rounded-full bg-darker" />
            ) : (
              categories.map((c) => (
                <div
                  key={c.id}
                  onClick={() => setActive(c.id)}
                  className={`text-h3 cursor-pointer ${c.id !== active ? 'text-opacity-40' : ''}`}
                >
                  {c.name}
                </div>
              ))
            )}
          </div>

          <div className="grid grid-cols-3 gap-5 lg:grid-cols-1">
            {loading
              ? [0, 1].map((i) => <div key={i} className="h-32 w-full animate-pulse rounded-md bg-darker" />)
              : list.map((p) => (
                  <div key={p.id} className="rounded-md bg-darker p-5">
                    <div className="text-aux-sm">{p.country}</div>
                    <div className="text-h4 mb-1">{p.name}</div>
                    <div className="text-body mb-5 flex items-center">
                      <img src="/media/pin.svg" alt="Pin" className="mr-1 size-4" />
                      <a
                        href={GOOGLE_MAPS(0, 0)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-body hover:underline pointer-events-none"
                      >
                        {p.address}
                      </a>
                    </div>
                    <div className="text-body-lg">
                      <a href={`tel:${p.phone}`} className="hover:underline">
                        {p.phone}
                      </a>
                    </div>
                    <div className="text-body-lg">
                      <a href={`mailto:${p.email}`} className="hover:underline">
                        {p.email}
                      </a>
                    </div>
                  </div>
                ))}
          </div>
        </div>
      </FadeIn>
    </div>
  );
}
