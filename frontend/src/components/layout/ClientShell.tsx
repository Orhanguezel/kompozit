'use client';

import { LeadEvents } from '../../../../../packages/shared-ui/public/components/analytics/LeadEvents';
import dynamic from 'next/dynamic';
import { useLocale } from 'next-intl';
import { ConsentGate } from '../../../../../packages/shared-ui/public/components/analytics/ConsentGate';
import { WhatsAppButton } from '@/components/widgets/WhatsAppButton';
import { MoeAdClickCapture } from '@/components/analytics/MoeAdClickCapture';

// Public tag destinations returned by MOE's Google Ads conversion actions.
const adsConversions = {
  generate_lead: 'AW-18436252138/gWJSCM_ahoEdEOrDi9dE',
  click_phone: 'AW-18436252138/vWuFCOmyjoEdEOrDi9dE',
  click_whatsapp: 'AW-18436252138/4kAKCOyyjoEdEOrDi9dE',
};

const ScrollToTop = dynamic(
  () => import('@/components/layout/ScrollToTop').then((m) => m.ScrollToTop),
  { ssr: false },
);
const WebVitals = dynamic(
  () => import('@/components/analytics/WebVitals').then((m) => m.WebVitals),
  { ssr: false },
);
const GoogleAnalytics = dynamic(
  () =>
    import('@/components/analytics/GoogleAnalytics').then(
      (m) => m.GoogleAnalytics,
    ),
  { ssr: false },
);
const GoogleTagManager = dynamic(
  () =>
    import('@/components/analytics/GoogleAnalytics').then(
      (m) => m.GoogleTagManager,
    ),
  { ssr: false },
);

type WidgetSettings = { phone: string; enabled: boolean; message: string };

export function ClientShell({ whatsapp }: { whatsapp: WidgetSettings }) {
  const locale = useLocale();
  return (
    <>
      <MoeAdClickCapture />
      <ScrollToTop />
      <WebVitals />
      <div className="contact-dock pointer-events-none fixed z-40 flex flex-col items-start gap-3">
        <WhatsAppButton {...whatsapp} />
        <ConsentGate locale={locale} advertising>
          <LeadEvents
            measurementId={process.env.NEXT_PUBLIC_GA_ID || ''}
            locale={locale}
            adsConversions={adsConversions}
          />
          {process.env.NEXT_PUBLIC_ANALYTICS_PROVIDER === 'gtm' || !process.env.NEXT_PUBLIC_GA_ID
            ? <GoogleTagManager />
            : <GoogleAnalytics />}
        </ConsentGate>
      </div>
    </>
  );
}
