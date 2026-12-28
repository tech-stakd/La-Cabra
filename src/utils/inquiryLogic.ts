import type { MenuCategory, MenuItem } from '../data/cafeData';

export type InquiryType = 'bakery-preorder' | 'wholesale' | 'private-event' | 'general';

export interface BakeryInquiryInput {
  name: string;
  email: string;
  phone?: string;
  inquiryType: InquiryType;
  pickupDate: string;
  quantityNote: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof BakeryInquiryInput, string>>;
}

export function sanitizeText(value: string, maxLen = 400): string {
  return value.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  if (trimmed.length < 5 || trimmed.length > 160) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}

export function validateInquiry(
  input: BakeryInquiryInput,
  todayIso: string = new Date().toISOString().slice(0, 10)
): ValidationResult {
  const errors: Partial<Record<keyof BakeryInquiryInput, string>> = {};

  const cleanName = sanitizeText(input.name, 100);
  if (cleanName.length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }

  const cleanEmail = input.email.trim();
  if (!isValidEmail(cleanEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (input.phone && input.phone.trim().length > 0) {
    const digits = input.phone.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 15) {
      errors.phone = 'Please enter a valid phone number or leave it blank.';
    }
  }

  const allowedTypes: InquiryType[] = [
    'bakery-preorder',
    'wholesale',
    'private-event',
    'general',
  ];
  if (!allowedTypes.includes(input.inquiryType)) {
    errors.inquiryType = 'Please choose an inquiry category.';
  }

  if (input.inquiryType === 'bakery-preorder' || input.inquiryType === 'private-event') {
    if (!input.pickupDate || !/^\d{4}-\d{2}-\d{2}$/.test(input.pickupDate)) {
      errors.pickupDate = 'Please select a preferred date.';
    } else if (input.pickupDate < todayIso) {
      errors.pickupDate = 'Preferred date cannot be in the past.';
    }
  }

  const cleanMsg = sanitizeText(input.message, 1000);
  if (cleanMsg.length < 10) {
    errors.message = 'Please share a few details (at least 10 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function filterMenuItems(
  items: MenuItem[],
  category: MenuCategory | 'all'
): MenuItem[] {
  if (category === 'all') return items;
  return items.filter((item) => item.category === category);
}

export function isCafeOpenNow(now: Date = new Date()): {
  isOpen: boolean;
  label: string;
  todayHours: string;
} {
  // Convert to New York local time (America/New_York)
  const nyParts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/New_York',
    weekday: 'short',
    hour: 'numeric',
    minute: 'numeric',
    hour12: false,
  }).formatToParts(now);

  const weekday = nyParts.find((p) => p.type === 'weekday')?.value ?? 'Mon';
  const hourStr = nyParts.find((p) => p.type === 'hour')?.value ?? '12';
  const minStr = nyParts.find((p) => p.type === 'minute')?.value ?? '0';

  const hour = Number(hourStr) === 24 ? 0 : Number(hourStr);
  const minute = Number(minStr);
  const minutesSinceMidnight = hour * 60 + minute;

  const isWeekend = weekday === 'Sat' || weekday === 'Sun';
  const openMinutes = isWeekend ? 8 * 60 : 7 * 60;
  const closeMinutes = 18 * 60;
  const todayHours = isWeekend ? '8:00 AM – 6:00 PM' : '7:00 AM – 6:00 PM';

  const isOpen =
    minutesSinceMidnight >= openMinutes && minutesSinceMidnight < closeMinutes;

  return {
    isOpen,
    label: isOpen ? 'Open Now in East Village' : 'Closed · Opens at ' + (isWeekend ? '8:00 AM' : '7:00 AM'),
    todayHours,
  };
}

export function formatReferenceCode(id: string): string {
  return `LC-EV-${id.slice(0, 6).toUpperCase()}`;
}
