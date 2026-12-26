import 'server-only';

import { fetchSetting } from '@/i18n/server';

export type ParsedContactInfo = {
  companyName: string;
  address: string;
  phone: string;
  whatsapp: string;
  whatsappEnabled: boolean;
  whatsappMessage: string;
  secondaryPhone: string;
  secondaryEmail: string;
  city: string;
  country: string;
  email: string;
  hours: string;
  mapsEmbedUrl: string;
};

function extractMapsSrc(raw: string): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (trimmed.startsWith('<iframe')) {
    const match = trimmed.match(/src="([^"]+)"/);
    return match?.[1] ?? '';
  }
  return trimmed;
}

const DEFAULTS: ParsedContactInfo = {
  companyName: '',
  address: '',
  phone: '',
  whatsapp: '',
  whatsappEnabled: false,
  whatsappMessage: '',
  secondaryPhone: '',
  secondaryEmail: '',
  city: '',
  country: '',
  email: '',
  hours: '',
  mapsEmbedUrl: '',
};

export function parseContactSettingValue(value: unknown): ParsedContactInfo {
  let raw: Record<string, unknown> = {};
  if (value == null) {
    raw = {};
  } else if (typeof value === 'string') {
    try {
      raw = JSON.parse(value) as Record<string, unknown>;
    } catch {
      raw = {};
    }
  } else if (typeof value === 'object' && !Array.isArray(value)) {
    raw = value as Record<string, unknown>;
  }

  return {
    companyName: String(raw.company_name ?? DEFAULTS.companyName),
    address: String(raw.address ?? DEFAULTS.address),
    phone: String(raw.phone ?? DEFAULTS.phone),
    whatsapp: String(raw.whatsapp ?? DEFAULTS.whatsapp),
    whatsappEnabled: raw.whatsapp_enabled === undefined || raw.whatsapp_enabled === true,
    whatsappMessage: typeof raw.whatsapp_message === 'string' ? raw.whatsapp_message : '',
    secondaryPhone: String(raw.phone_2 ?? ''),
    secondaryEmail: String(raw.email_2 ?? ''),
    city: String(raw.city ?? ''),
    country: String(raw.country ?? ''),
    email: String(raw.email ?? DEFAULTS.email),
    hours: String(raw.working_hours ?? raw.hours ?? DEFAULTS.hours),
    mapsEmbedUrl: extractMapsSrc(String(raw.maps_embed_url ?? raw.map_url ?? '')),
  };
}

const DAY_LABELS: Record<string, Record<string, string>> = {
  tr: {
    mon: 'Pazartesi',
    tue: 'Salı',
    wed: 'Çarşamba',
    thu: 'Perşembe',
    fri: 'Cuma',
    sat: 'Cumartesi',
    sun: 'Pazar',
  },
  en: {
    mon: 'Monday',
    tue: 'Tuesday',
    wed: 'Wednesday',
    thu: 'Thursday',
    fri: 'Friday',
    sat: 'Saturday',
    sun: 'Sunday',
  },
};

type BusinessHourRow = { day?: string; open?: string; close?: string; closed?: boolean };

export function parseBusinessHoursSettingValue(value: unknown, locale: string): string {
  const rows = Array.isArray(value) ? (value as BusinessHourRow[]) : [];
  if (!rows.length) return DEFAULTS.hours;

  const labels: Record<string, string> = locale.startsWith('en')
    ? { ...DAY_LABELS.en }
    : { ...DAY_LABELS.tr };
  const openRows = rows.filter((row) => row && !row.closed && row.open && row.close);
  if (!openRows.length) return locale.startsWith('en') ? 'Closed' : 'Kapalı';

  const first = openRows[0] as BusinessHourRow;
  const last = openRows[openRows.length - 1] as BusinessHourRow;
  const firstLabel = labels[String(first.day || '')] || String(first.day || '');
  const lastLabel = labels[String(last.day || '')] || String(last.day || '');
  const dayRange = first.day === last.day ? firstLabel : `${firstLabel} - ${lastLabel}`;

  return `${dayRange}: ${first.open} - ${first.close}`;
}

export async function fetchParsedContactInfo(
  locale: string,
  options?: { revalidate?: number },
): Promise<ParsedContactInfo> {
  const [contactRow, hoursRow] = await Promise.all([
    fetchSetting('contact_info', '*', options),
    fetchSetting('businessHours', '*', options),
  ]);
  const parsed = contactRow?.value ? parseContactSettingValue(contactRow.value) : { ...DEFAULTS };
  return {
    ...parsed,
    hours: parsed.hours || parseBusinessHoursSettingValue(hoursRow?.value, locale),
  };
}
