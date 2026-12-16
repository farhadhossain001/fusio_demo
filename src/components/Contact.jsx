import { useEffect, useState } from 'react';
import { Reveal, FadeIn } from './Reveal';
import Button from './Button';
import { useTranslation } from '../i18n';

/** Port of `K`/`q` checkbox: 16px square, ring border, check on state. */
function Checkbox({ checked, onChange, error }) {
  return (
    <div className="flex items-center space-x-2">
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        data-state={checked ? 'checked' : 'unchecked'}
        value={checked ? 'on' : 'off'}
        onClick={() => onChange(!checked)}
        className={`flex h-[16px] w-[16px] shrink-0 items-center justify-center rounded-sm border shadow transition-colors focus-visible:outline-none focus-visible:ring-1 ${
          error ? 'border-red-400' : 'border-white/10'
        } ${checked ? 'bg-white text-neutral-900' : ''}`}
      >
        {checked ? <img src="/media/check.svg" alt="check" className="size-3" style={{ filter: 'invert(1)' }} /> : null}
      </button>
    </div>
  );
}

/** Port of `C`: text field — "flex items-center rounded-lg px-4 py-3 ring-1 ring-white/10". */
function Field({ placeholder, error, value, onChange, name, type = 'text', autoComplete }) {
  return (
    <div className="flex items-center rounded-lg px-4 py-3 ring-1 ring-white/10">
      <input
        name={name}
        type={type}
        placeholder={placeholder}
        autoComplete={autoComplete}
        value={value}
        onChange={onChange}
        className={`text-body-lg placeholder:text-body relative w-full bg-transparent outline-none ${error ? 'placeholder:text-red-400' : ''}`}
      />
    </div>
  );
}

/**
 * Port of `et` in pages/index: the catalogue request form.
 * Original uses react-hook-form + yup:
 *   name: nonempty, company: string, email: email, phone: nonempty,
 *   subscribe: boolean.optional, policy: boolean.true
 * and posts the `catalogueRequestMail` GraphQL mutation.
 */
export default function Contact() {
  const { t } = useTranslation();
  const [values, setValues] = useState({ name: '', company: '', email: '', phone: '' });
  const [subscribe, setSubscribe] = useState(false);
  const [policy, setPolicy] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const set = (k) => (e) => setValues((v) => ({ ...v, [k]: e.target.value }));

  function validate() {
    const next = {};
    if (!values.name) next.name = true;
    if (!values.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) next.email = true;
    if (!values.phone) next.phone = true;
    if (!policy) next.policy = true;
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      // Original: catalogueRequestMail(input: {name, company, email, phone, subscribed: "yes"|"no"})
      // The clone keeps the form local (no network call to the client's CMS).
      await new Promise((r) => setTimeout(r, 800));
      setSent(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-[1200px]">
      <div className="-mx-20 flex items-center lg:mx-0 lg:flex-col">
        <div className="w-1/2 px-20 lg:mb-10 lg:w-full lg:px-0">
          <div>
            <Reveal options={{ start: true, scroll: true, delay: 0.2 }}>
              <div className="text-aux-faded mb-2">{t('contactSubtitle')}</div>
            </Reveal>
            <Reveal options={{ start: true, scroll: true, linesClass: 'mask-text-h2' }}>
              <div className="text-h2 mb-20">{t('contactTitle')}</div>
            </Reveal>
            <FadeIn delay={600}>
              <div>
                <div className="text-aux-faded mb-2">{t('talkToUs')}</div>
                <div className="text-body-lg mb-1">
                  <a href="mailto:sales@fusio.hr" className="hover:underline">
                    sales@fusio.hr
                  </a>
                </div>
                <div className="text-body-lg">
                  <a href="tel:+38552433433" className="hover:underline">
                    +385 52 433 433
                  </a>
                </div>
              </div>
            </FadeIn>
          </div>
        </div>

        <div className="w-1/2 px-20 lg:w-full lg:px-0">
          <FadeIn delay={200}>
            <div className="rounded-2xl bg-darker px-11 py-12">
              <div className="text-body-lg mb-8">{t('contactText')}</div>
              <form onSubmit={onSubmit} noValidate>
                <div className="mb-4">
                  <Field name="name" placeholder={t('name')} value={values.name} onChange={set('name')} error={errors.name} />
                </div>
                <div className="mb-4">
                  <Field name="company" placeholder={t('company')} value={values.company} onChange={set('company')} />
                </div>
                <div className="mb-4">
                  <Field name="email" type="email" placeholder={t('email')} value={values.email} onChange={set('email')} error={errors.email} />
                </div>
                <div className="mb-4">
                  <Field name="phone" type="tel" autoComplete="tel" placeholder={t('phone')} value={values.phone} onChange={set('phone')} error={errors.phone} />
                </div>

                <div className="mb-2">
                  <div className="flex items-center space-x-2">
                    <Checkbox checked={subscribe} onChange={setSubscribe} error={errors.subscribe} />
                    <div className="text-body mb-1">{t('subscribe')}</div>
                  </div>
                </div>
                <div className="mb-10">
                  <div className="flex items-center space-x-2">
                    <Checkbox checked={policy} onChange={setPolicy} error={errors.policy} />
                    <div className="text-body mb-1">{t('privacyAccept')}</div>
                  </div>
                </div>

                <div className={sent ? 'pointer-events-none opacity-70' : ''}>
                  <Button loading={loading} type="submit">
                    {sent ? t('mailSent') : t('requestCatalogue')}
                  </Button>
                </div>
              </form>
            </div>
          </FadeIn>
        </div>
      </div>
    </div>
  );
}
