import test from 'node:test';
import assert from 'node:assert/strict';
import { MENU_ITEMS } from '../data/cafeData';
import {
  filterMenuItems,
  formatReferenceCode,
  isCafeOpenNow,
  isValidEmail,
  sanitizeText,
  validateInquiry,
} from './inquiryLogic';

test('validateInquiry accepts complete bakery pre-order', () => {
  const result = validateInquiry(
    {
      name: 'Soren Lindqvist',
      email: 'soren@example.com',
      phone: '212-555-0148',
      inquiryType: 'bakery-preorder',
      pickupDate: '2026-12-10',
      quantityNote: '12 Cardamom Buns, 2 Sourdough Loaves',
      message: 'Morning pickup around 8:30 AM for our studio breakfast.',
    },
    '2026-12-01'
  );
  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, {});
});

test('validateInquiry rejects past pickup dates and invalid email', () => {
  const result = validateInquiry(
    {
      name: 'A',
      email: 'not-an-email',
      phone: '12',
      inquiryType: 'bakery-preorder',
      pickupDate: '2026-11-20',
      quantityNote: '',
      message: 'Short',
    },
    '2026-12-01'
  );
  assert.equal(result.valid, false);
  assert.ok(result.errors.name);
  assert.ok(result.errors.email);
  assert.ok(result.errors.phone);
  assert.ok(result.errors.pickupDate);
  assert.ok(result.errors.message);
});

test('filterMenuItems filters categories accurately', () => {
  const all = filterMenuItems(MENU_ITEMS, 'all');
  const bakery = filterMenuItems(MENU_ITEMS, 'bakery');
  const coffee = filterMenuItems(MENU_ITEMS, 'coffee');
  const roastery = filterMenuItems(MENU_ITEMS, 'roastery');

  assert.equal(all.length, MENU_ITEMS.length);
  assert.ok(bakery.length > 0 && bakery.every((i) => i.category === 'bakery'));
  assert.ok(coffee.length > 0 && coffee.every((i) => i.category === 'coffee'));
  assert.ok(roastery.length > 0 && roastery.every((i) => i.category === 'roastery'));
});

test('isCafeOpenNow checks weekday 7AM-6PM and weekend 8AM-6PM NY time', () => {
  // Tuesday 2026-12-01 10:00 AM EST (15:00 UTC)
  const tuesdayMorning = new Date('2026-12-01T15:00:00Z');
  const statusOpen = isCafeOpenNow(tuesdayMorning);
  assert.equal(statusOpen.isOpen, true);
  assert.equal(statusOpen.todayHours, '7:00 AM – 6:00 PM');

  // Saturday 2026-12-05 7:30 AM EST (12:30 UTC) -> closed before 8 AM on weekend
  const satEarly = new Date('2026-12-05T12:30:00Z');
  const statusClosed = isCafeOpenNow(satEarly);
  assert.equal(statusClosed.isOpen, false);
  assert.equal(statusClosed.todayHours, '8:00 AM – 6:00 PM');
});

test('sanitizeText strips control characters and isValidEmail validates properly', () => {
  assert.equal(sanitizeText('  Hello\u0007 World  '), 'Hello World');
  assert.equal(isValidEmail('bakery@lacabrany.com'), true);
  assert.equal(isValidEmail('bad@domain'), false);
  assert.equal(formatReferenceCode('abc123def'), 'LC-EV-ABC123');
});
