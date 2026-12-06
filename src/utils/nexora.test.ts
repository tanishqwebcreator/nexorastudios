import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BRIEF_SERVICES,
  calculateBriefTotals,
  formatProjectSummary,
  sanitizeServiceIds,
  toggleServiceId,
} from './brief.ts';
import { validateContactForm } from './validation.ts';
import { TESTIMONIALS_CONFIG } from '../data/testimonials.ts';

test('brief service sanitization deduplicates and ignores unknown IDs', () => {
  const result = sanitizeServiceIds(['web', 'design', 'web', 'unknown-service', 42, '3d']);
  assert.deepEqual(result, ['web', 'design', '3d']);
});

test('toggleServiceId adds and removes services deterministically', () => {
  let ids = toggleServiceId([], 'web');
  assert.deepEqual(ids, ['web']);
  ids = toggleServiceId(ids, 'ecommerce');
  assert.deepEqual(ids, ['web', 'ecommerce']);
  ids = toggleServiceId(ids, 'web');
  assert.deepEqual(ids, ['ecommerce']);
});

test('calculateBriefTotals defaults to Custom Quote when no prices are configured', () => {
  const totals = calculateBriefTotals(['web', 'branding']);
  assert.equal(totals.count, 2);
  assert.equal(totals.hasConfiguredPricing, false);
  assert.equal(totals.configuredTotal, 0);
  assert.equal(totals.quoteOnlyCount, 2);
  assert.equal(totals.displayTotal, 'Custom Quote');
});

test('calculateBriefTotals computes exact totals when numeric prices are supplied', () => {
  const customRegistry = {
    ...BRIEF_SERVICES,
    web: { ...BRIEF_SERVICES.web, price: 25000 },
    design: { ...BRIEF_SERVICES.design, price: 15000 },
  };
  const totals = calculateBriefTotals(['web', 'design'], customRegistry);
  assert.equal(totals.hasConfiguredPricing, true);
  assert.equal(totals.configuredTotal, 40000);
  assert.equal(totals.quoteOnlyCount, 0);
  assert.equal(totals.displayTotal, '₹40,000');

  const mixedTotals = calculateBriefTotals(['web', 'branding'], customRegistry);
  assert.equal(mixedTotals.hasConfiguredPricing, true);
  assert.equal(mixedTotals.quoteOnlyCount, 1);
  assert.equal(mixedTotals.displayTotal, '₹25,000 + Custom Quote');
});

test('formatProjectSummary produces clear English summary string', () => {
  assert.equal(formatProjectSummary([]), '');
  const summary = formatProjectSummary(['web', '3d']);
  assert.match(summary, /Web Development/);
  assert.match(summary, /3D & Interactive Experiences/);
  assert.match(summary, /Custom Quote/);
});

test('validateContactForm rejects incomplete or invalid submissions', () => {
  const invalid = validateContactForm({
    fullName: 'A',
    email: 'invalid-email',
    phone: 'abc',
    websiteUrl: 'not a url',
    service: '',
    budget: '',
    timeline: '',
    projectDetails: 'short',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.phone);
  assert.ok(invalid.errors.websiteUrl);
  assert.ok(invalid.errors.service);
  assert.ok(invalid.errors.budget);
  assert.ok(invalid.errors.timeline);
  assert.ok(invalid.errors.projectDetails);
});

test('validateContactForm accepts valid Nexora inquiry and flags honeypot bots', () => {
  const valid = validateContactForm({
    fullName: 'Aarav Sharma',
    email: 'aarav@example.com',
    company: 'Northbound Labs',
    phone: '+91 98765 43210',
    websiteUrl: 'https://northbound.example.com',
    service: 'Web Development',
    budget: '₹25,000–₹50,000',
    timeline: 'Within 2–4 Weeks',
    projectDetails: 'We need a clean corporate website redesign with custom interactive sections.',
  });
  assert.equal(valid.valid, true);
  assert.equal(valid.isSpamBot, false);

  const bot = validateContactForm({
    fullName: 'Bot User',
    email: 'bot@example.com',
    service: 'Web Development',
    budget: "Let's Discuss",
    timeline: 'Flexible',
    projectDetails: 'Automated bot test inquiry message payload.',
    _gotcha: 'http://spam.example.com',
  });
  assert.equal(bot.isSpamBot, true);
});

test('testimonials config stays safely disabled with zero fabricated client reviews', () => {
  assert.equal(TESTIMONIALS_CONFIG.enabled, false);
  assert.equal(TESTIMONIALS_CONFIG.items.length, 0);
});
