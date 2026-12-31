'use client';

import { leadFetch } from '../../../../../packages/shared-ui/public/lib/lead-tracking';
import { withMoeAdAttribution } from '@/lib/moe-ad-attribution';

import { useLocale } from 'next-intl';
import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send } from 'lucide-react';
import { Reveal } from '@/components/motion/Reveal';

/** Mirrors `ParsedContactInfo` without importing `server-only` contact module into a client file. */
type HomeContactInfo = {
  email?: string;
  phone?: string;
  address?: string;
  hours?: string;
};

type HomeContactProps = {
  labels: {
    label: string;
    title: string;
    description: string;
    namePlaceholder: string;
    emailPlaceholder: string;
    messagePlaceholder: string;
    submit: string;
    response: string;
    infoLabels: {
      email: string;
      phone: string;
      address: string;
      hours: string;
    };
  };
  contactInfo?: HomeContactInfo;
};

const CONTACT_FALLBACK: Required<HomeContactInfo> = {
  email: '',
  phone: '',
  address: '',
  hours: '',
};

export function HomeContact({ labels, contactInfo }: HomeContactProps) {
  const locale = useLocale();
  const [result, setResult] = useState('');
  const [sending, setSending] = useState(false);

  const info = {
    email: contactInfo?.email?.trim() || CONTACT_FALLBACK.email,
    phone: contactInfo?.phone?.trim() || CONTACT_FALLBACK.phone,
    address: contactInfo?.address?.trim() || CONTACT_FALLBACK.address,
    workingHours: contactInfo?.hours?.trim() || CONTACT_FALLBACK.hours,
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);

    const payload = {
      customer_name: (formData.get('name') as string) || '',
      email: (formData.get('email') as string) || '',
      message: (formData.get('message') as string) || '',
      source: 'kompozit',
      locale,
      consent_marketing: formData.get('consent_marketing') === 'on',
      consent_terms: formData.get('consent_terms') === 'on',
    };

    setSending(true);
    try {
      const res = await leadFetch(`${process.env.NEXT_PUBLIC_API_URL || '/api'}/offers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(withMoeAdAttribution(payload, formData.get('consent_ads_measurement') === 'on')),
      });

      if (!res.ok) throw new Error('Failed to send');

      setResult(locale === 'en' ? 'Your message was sent. Thank you!' : 'Mesajınız başarıyla iletildi. Teşekkürler!');
      form.reset();
    } catch (err) {
      console.error('Contact error:', err);
      setResult(locale === 'en' ? 'Your message could not be sent. Please try again.' : 'Mesaj gönderilemedi. Lütfen tekrar deneyin.');
    } finally {
      setSending(false);
    }
  };

  if (!labels) return null;

  return (
    <section className="section-py relative overflow-hidden bg-[var(--color-bg-secondary)] text-[var(--color-text-primary)]" id="contact">
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[var(--color-gold)]/20 to-transparent" />

      <div className="mx-auto max-w-[1300px] px-6 lg:px-12">
        <div className="grid gap-16 lg:grid-cols-2 lg:gap-24">
          {/* Left: Info */}
          <div className="space-y-12">
            <Reveal>
              <p className="section-label-cc">{labels.label}</p>
              <h2 className="font-[var(--font-display)] text-[clamp(3rem,8vw,5rem)] uppercase leading-none text-[var(--color-text-primary)]">
                {labels.title}
              </h2>
              <p className="mt-6 max-w-md text-lg font-light leading-relaxed text-[var(--color-text-secondary)]">
                {labels.description}
              </p>
            </Reveal>

            <div className="grid gap-8 sm:grid-cols-2">
              <Reveal delay={100}>
                <div className="group space-y-4">
                  <div className="flex size-12 items-center justify-center border border-[color-mix(in_srgb,var(--color-gold)_24%,var(--color-border))] bg-[color-mix(in_srgb,var(--color-gold)_7%,transparent)] transition-colors group-hover:bg-[color-mix(in_srgb,var(--color-gold)_12%,transparent)]">
                    <Mail className="size-5 text-[var(--color-gold)]" />
                  </div>
                  <div>
                    <p className="font-[var(--font-display)] text-xs uppercase tracking-[3px] text-[var(--color-text-primary)]">
                      {labels.infoLabels.email}
                    </p>
                    <a href={`mailto:${info.email}`} className="mt-1 block break-words text-sm font-light text-[var(--color-text-secondary)] transition-colors hover:text-[var(--color-gold)]">
                      {info.email}
                    </a>
                  </div>
                </div>
              </Reveal>

              <Reveal delay={200}>
                <div className="group space-y-4">
                  <div className="flex size-12 items-center justify-center border border-[color-mix(in_srgb,var(--color-gold)_24%,var(--color-border))] bg-[color-mix(in_srgb,var(--color-gold)_7%,transparent)] transition-colors group-hover:bg-[color-mix(in_srgb,var(--color-gold)_12%,transparent)]">
                    <Phone className="size-5 text-[var(--color-gold)]" />
                  </div>
                  <div>
                    <p className="font-[var(--font-display)] text-xs uppercase tracking-[3px] text-[var(--color-text-primary)]">
                      {labels.infoLabels.phone}
                    </p>
                    <a href={`tel:${info.phone}`} className="mt-1 block text-sm font-light text-[var(--color-text-secondary)] transition-colors hover:text-[var(--color-gold)]">
                      {info.phone}
                    </a>
                  </div>
                </div>
              </Reveal>

              <Reveal delay={300}>
                <div className="group space-y-4">
                  <div className="flex size-12 items-center justify-center border border-[color-mix(in_srgb,var(--color-gold)_24%,var(--color-border))] bg-[color-mix(in_srgb,var(--color-gold)_7%,transparent)] transition-colors group-hover:bg-[color-mix(in_srgb,var(--color-gold)_12%,transparent)]">
                    <MapPin className="size-5 text-[var(--color-gold)]" />
                  </div>
                  <div>
                    <p className="font-[var(--font-display)] text-xs uppercase tracking-[3px] text-[var(--color-text-primary)]">
                      {labels.infoLabels.address}
                    </p>
                    <p className="mt-1 text-sm font-light text-[var(--color-text-secondary)]">
                      {info.address}
                    </p>
                  </div>
                </div>
              </Reveal>

              <Reveal delay={400}>
                <div className="group space-y-4">
                  <div className="flex size-12 items-center justify-center border border-[color-mix(in_srgb,var(--color-gold)_24%,var(--color-border))] bg-[color-mix(in_srgb,var(--color-gold)_7%,transparent)] transition-colors group-hover:bg-[color-mix(in_srgb,var(--color-gold)_12%,transparent)]">
                    <Clock className="size-5 text-[var(--color-gold)]" />
                  </div>
                  <div>
                    <p className="font-[var(--font-display)] text-xs uppercase tracking-[3px] text-[var(--color-text-primary)]">
                      {labels.infoLabels.hours}
                    </p>
                    <p className="mt-1 text-sm font-light text-[var(--color-text-secondary)]">
                      {info.workingHours}
                    </p>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>

          {/* Right: Form */}
          <div className="relative">
            <Reveal delay={500}>
              <div className="relative border border-[var(--color-border)] bg-[var(--color-surface)] p-8 shadow-[0_24px_80px_rgba(0,0,0,0.08)] lg:p-12 dark:bg-[var(--color-surface-muted)] dark:shadow-[0_24px_80px_rgba(0,0,0,0.28)]">
                <div className="gold-grid-bg pointer-events-none absolute inset-0 opacity-[0.04] dark:opacity-[0.06]" />

                <form className="relative z-10 space-y-6" onSubmit={handleSubmit}>
                  <div className="grid gap-6 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label htmlFor="homecontact-1" className="text-[10px] font-bold uppercase tracking-[2px] text-[var(--color-text-muted)]">
                        {labels.namePlaceholder}
                      </label>
                      <input id="homecontact-1"
                        type="text"
                        name="name"
                        required
                        className="w-full rounded-none border-0 border-b-2 border-[color-mix(in_srgb,var(--color-gold)_34%,var(--color-text-muted))] bg-transparent px-0 py-4 text-sm font-light text-[var(--color-text-primary)] outline-none transition-all placeholder:text-[var(--color-text-muted)] hover:border-[color-mix(in_srgb,var(--color-gold)_55%,var(--color-text-muted))] focus:border-[var(--color-gold)]"
                        placeholder={locale === 'en' ? 'John Doe' : 'Adınız Soyadınız'}
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="homecontact-2" className="text-[10px] font-bold uppercase tracking-[2px] text-[var(--color-text-muted)]">
                        {labels.emailPlaceholder}
                      </label>
                      <input id="homecontact-2"
                        type="email"
                        name="email"
                        required
                        className="w-full rounded-none border-0 border-b-2 border-[color-mix(in_srgb,var(--color-gold)_34%,var(--color-text-muted))] bg-transparent px-0 py-4 text-sm font-light text-[var(--color-text-primary)] outline-none transition-all placeholder:text-[var(--color-text-muted)] hover:border-[color-mix(in_srgb,var(--color-gold)_55%,var(--color-text-muted))] focus:border-[var(--color-gold)]"
                        placeholder={locale === 'en' ? 'john@company.com' : 'ad@firma.com'}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="homecontact-3" className="text-[10px] font-bold uppercase tracking-[2px] text-[var(--color-text-muted)]">
                      {labels.messagePlaceholder}
                    </label>
                    <textarea id="homecontact-3"
                      name="message"
                      required
                      rows={4}
                      className="w-full resize-none rounded-none border-0 border-b-2 border-[color-mix(in_srgb,var(--color-gold)_34%,var(--color-text-muted))] bg-transparent px-0 py-4 text-sm font-light text-[var(--color-text-primary)] outline-none transition-all placeholder:text-[var(--color-text-muted)] hover:border-[color-mix(in_srgb,var(--color-gold)_55%,var(--color-text-muted))] focus:border-[var(--color-gold)]"
                      placeholder="..."
                    />
                  </div>

                  <label className="flex items-start gap-3 text-sm">
                    <input type="checkbox" name="consent_terms" required className="mt-1" />
                    <span>{locale === 'en' ? 'I have read the ' : 'Okudum ve kabul ediyorum: '}<a href={`/${locale}/legal/privacy`} className="underline">{locale === 'en' ? 'privacy notice' : 'gizlilik bildirimi'}</a></span>
                  </label>
                  <label className="flex items-start gap-3 text-sm">
                    <input type="checkbox" name="consent_marketing" className="mt-1" />
                    <span>{locale === 'en' ? 'I would like to receive marketing updates (optional).' : 'Pazarlama duyuruları almak istiyorum (isteğe bağlı).'}</span>
                  </label>
                  <label className="flex items-start gap-3 text-sm">
                    <input type="checkbox" name="consent_ads_measurement" className="mt-1" />
                    <span>{locale === 'en' ? 'I allow my advertising click ID, if available under my cookie choice, to be linked to this request for ad measurement (optional).' : 'Çerez tercihim izin veriyorsa reklam tıklama kimliğimin bu taleple reklam ölçümü için eşleştirilmesine izin veriyorum (isteğe bağlı).'}</span>
                  </label>
                  <p role="status" aria-live="polite">{result}</p>
                  <button
                    type="submit"
                    disabled={sending}
                    className="hero-btn-primary w-full justify-center py-5 font-bold disabled:opacity-50"
                  >
                    {sending ? '...' : labels.submit}
                    <Send className="size-4" />
                  </button>

                  <p className="text-center text-[10px] font-medium uppercase tracking-[1px] text-[var(--color-text-muted)]">
                    {labels.response}
                  </p>
                </form>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
