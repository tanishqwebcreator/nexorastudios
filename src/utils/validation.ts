export const BUDGET_OPTIONS = [
  'Under ₹10,000',
  '₹10,000–₹25,000',
  '₹25,000–₹50,000',
  '₹50,000–₹1,00,000',
  '₹1,00,000+',
  "Let's Discuss",
] as const;

export const TIMELINE_OPTIONS = [
  'As Soon As Possible',
  'Within 2–4 Weeks',
  'Within 1–3 Months',
  'Flexible',
] as const;

export const SERVICE_OPTIONS = [
  'Web Development',
  'Digital Design',
  'E-commerce Solutions',
  'Custom Applications',
  'Branding & Identity',
  '3D & Interactive Experiences',
  'Multiple Services / Full Scope',
] as const;

export interface ContactFormInput {
  fullName: string;
  email: string;
  company?: string;
  phone?: string;
  websiteUrl?: string;
  service: string;
  budget: string;
  timeline: string;
  projectDetails: string;
  briefSummary?: string;
  _gotcha?: string;
}

export type ContactFieldErrorKey =
  | 'fullName'
  | 'email'
  | 'phone'
  | 'websiteUrl'
  | 'service'
  | 'budget'
  | 'timeline'
  | 'projectDetails';

export interface ContactValidationResult {
  valid: boolean;
  isSpamBot: boolean;
  errors: Partial<Record<ContactFieldErrorKey, string>>;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+\d][\d\s().-]{5,22}$/;

function isValidOptionalUrl(raw: string): boolean {
  if (!raw) return true;
  try {
    const candidate = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
    const parsed = new URL(candidate);
    return parsed.hostname.includes('.');
  } catch {
    return false;
  }
}

export function validateContactForm(input: ContactFormInput): ContactValidationResult {
  const errors: ContactValidationResult['errors'] = {};
  const isSpamBot = Boolean(input._gotcha && input._gotcha.trim().length > 0);

  const fullName = (input.fullName || '').trim();
  const email = (input.email || '').trim();
  const phone = (input.phone || '').trim();
  const websiteUrl = (input.websiteUrl || '').trim();
  const service = (input.service || '').trim();
  const budget = (input.budget || '').trim();
  const timeline = (input.timeline || '').trim();
  const projectDetails = (input.projectDetails || '').trim();

  if (fullName.length < 2) {
    errors.fullName = 'Please enter your full name.';
  }

  if (!email) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_RE.test(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (phone && !PHONE_RE.test(phone)) {
    errors.phone = 'Please enter a valid phone number.';
  }

  if (websiteUrl && !isValidOptionalUrl(websiteUrl)) {
    errors.websiteUrl = 'Please enter a valid website URL (e.g. https://example.com).';
  }

  if (!service) {
    errors.service = 'Please select the primary service you need.';
  }

  if (!budget) {
    errors.budget = 'Please choose an estimated budget range.';
  }

  if (!timeline) {
    errors.timeline = 'Please select your target project timeline.';
  }

  if (projectDetails.length < 10) {
    errors.projectDetails = 'Please share a brief overview of your project (at least 10 characters).';
  } else if (projectDetails.length > 5000) {
    errors.projectDetails = 'Your project description exceeds 5,000 characters.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    isSpamBot,
    errors,
  };
}
