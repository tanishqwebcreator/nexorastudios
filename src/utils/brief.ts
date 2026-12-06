import type { ServiceId } from '../data/services.ts';

export interface BriefServiceConfig {
  id: ServiceId;
  label: string;
  price: number | null;
}

export const BRIEF_SERVICES: Record<ServiceId, BriefServiceConfig> = {
  web: { id: 'web', label: 'Web Development', price: null },
  design: { id: 'design', label: 'Digital Design', price: null },
  ecommerce: { id: 'ecommerce', label: 'E-commerce Solutions', price: null },
  apps: { id: 'apps', label: 'Custom Applications', price: null },
  branding: { id: 'branding', label: 'Branding & Identity', price: null },
  '3d': { id: '3d', label: '3D & Interactive Experiences', price: null },
};

export const BRIEF_STORAGE_KEY = 'nexora-project-brief';

export function formatCurrency(value: number): string {
  return `₹${Math.round(value).toLocaleString('en-IN')}`;
}

export function sanitizeServiceIds(ids: unknown): ServiceId[] {
  if (!Array.isArray(ids)) return [];
  const seen = new Set<ServiceId>();
  const valid: ServiceId[] = [];
  for (const raw of ids) {
    if (typeof raw === 'string' && raw in BRIEF_SERVICES) {
      const id = raw as ServiceId;
      if (!seen.has(id)) {
        seen.add(id);
        valid.push(id);
      }
    }
  }
  return valid;
}

export function toggleServiceId(selected: ServiceId[], id: ServiceId): ServiceId[] {
  const clean = sanitizeServiceIds(selected);
  const idx = clean.indexOf(id);
  if (idx > -1) {
    return [...clean.slice(0, idx), ...clean.slice(idx + 1)];
  }
  return [...clean, id];
}

export interface BriefTotals {
  count: number;
  hasConfiguredPricing: boolean;
  configuredTotal: number;
  quoteOnlyCount: number;
  displayTotal: string;
}

export function calculateBriefTotals(
  selected: ServiceId[],
  registry: Record<ServiceId, BriefServiceConfig> = BRIEF_SERVICES,
): BriefTotals {
  const clean = sanitizeServiceIds(selected);
  let configuredTotal = 0;
  let quoteOnlyCount = 0;
  let pricedCount = 0;

  for (const id of clean) {
    const cfg = registry[id];
    if (typeof cfg.price === 'number' && Number.isFinite(cfg.price) && cfg.price > 0) {
      configuredTotal += cfg.price;
      pricedCount++;
    } else {
      quoteOnlyCount++;
    }
  }

  const hasConfiguredPricing = pricedCount > 0;
  let displayTotal = 'Custom Quote';
  if (hasConfiguredPricing && quoteOnlyCount === 0) {
    displayTotal = formatCurrency(configuredTotal);
  } else if (hasConfiguredPricing && quoteOnlyCount > 0) {
    displayTotal = `${formatCurrency(configuredTotal)} + Custom Quote`;
  }

  return {
    count: clean.length,
    hasConfiguredPricing,
    configuredTotal,
    quoteOnlyCount,
    displayTotal,
  };
}

export function formatProjectSummary(
  selected: ServiceId[],
  registry: Record<ServiceId, BriefServiceConfig> = BRIEF_SERVICES,
): string {
  const clean = sanitizeServiceIds(selected);
  if (clean.length === 0) return '';

  const labels = clean.map((id) => registry[id].label).join(', ');
  const totals = calculateBriefTotals(clean, registry);
  return `Selected Nexora services (${clean.length}): ${labels} — Pricing: ${totals.displayTotal}`;
}
