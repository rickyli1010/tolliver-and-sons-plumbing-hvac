import assert from 'node:assert/strict';
import { test } from 'node:test';

import hours from '../src/data/hours.json' with { type: 'json' };
import {
  clockLabel,
  daysLabel,
  hoursLabel,
  isOpen,
  momentIn,
  nextWindows,
  rangeLabel,
  windowsFor
} from '../src/lib/hours.js';

const at = (day, time) => {
  const [h, m] = time.split(':').map(Number);
  return { day, minutes: h * 60 + m };
};

test('every day of the week appears once', () => {
  const days = hours.week.flatMap((row) => row.days);
  assert.deepEqual(days.sort(), [0, 1, 2, 3, 4, 5, 6]);
});

test('labels times, ranges, hours and days', () => {
  assert.equal(clockLabel(0), '12 am');
  assert.equal(clockLabel(12 * 60 + 30), '12:30 pm');
  assert.equal(rangeLabel(7 * 60, 9 * 60), '7 to 9 am');
  assert.equal(rangeLabel(11 * 60, 13 * 60), '11 am to 1 pm');
  assert.equal(rangeLabel(10 * 60, 12 * 60), '10 am to 12 pm');
  assert.equal(rangeLabel(15 * 60, 17 * 60), '3 to 5 pm');
  assert.equal(hoursLabel(hours.week[0]), '7 am to 6 pm');
  assert.equal(hoursLabel(hours.week[2]), 'Closed');
  assert.equal(daysLabel([1, 2, 3, 4, 5]), 'Monday to Friday');
  assert.equal(daysLabel([6]), 'Saturday');
});

test('two-hour windows fit inside the day', () => {
  assert.deepEqual(windowsFor(hours, 2).map((w) => w.start / 60), [7, 9, 11, 13, 15]);
  assert.deepEqual(windowsFor(hours, 6).map((w) => w.start / 60), [8, 10, 12]);
  assert.deepEqual(windowsFor(hours, 0), []);
});

test('offers windows that start at least an hour from now', () => {
  const labels = (now) => nextWindows(hours, now).map((w) => w.label);
  assert.deepEqual(labels(at(2, '10:30')), ['Today, 1 to 3 pm', 'Today, 3 to 5 pm', 'Tomorrow, 7 to 9 am']);
  assert.deepEqual(labels(at(2, '10:00')), ['Today, 11 am to 1 pm', 'Today, 1 to 3 pm', 'Today, 3 to 5 pm']);
});

test('skips Sunday and names the day after tomorrow', () => {
  const labels = nextWindows(hours, at(6, '13:00')).map((w) => w.label);
  assert.deepEqual(labels, ['Monday, 7 to 9 am', 'Monday, 9 to 11 am', 'Monday, 11 am to 1 pm']);
  assert.equal(nextWindows(hours, at(5, '19:00'))[0].label, 'Tomorrow, 8 to 10 am');
});

test('knows when the office is open', () => {
  assert.equal(isOpen(hours, at(1, '06:59')), false);
  assert.equal(isOpen(hours, at(1, '07:00')), true);
  assert.equal(isOpen(hours, at(6, '14:00')), false);
  assert.equal(isOpen(hours, at(0, '12:00')), false);
});

test('reads the clock in Kansas City time', () => {
  // 2026-12-02 is a Wednesday; 18:30 UTC is 12:30 pm in Kansas City (CST, UTC-6).
  assert.deepEqual(momentIn('America/Chicago', new Date('2026-12-02T18:30:00Z')), at(3, '12:30'));
  // 03:00 UTC on Thursday is still Wednesday evening in Kansas City.
  assert.deepEqual(momentIn('America/Chicago', new Date('2026-12-03T03:00:00Z')), at(3, '21:00'));
});
