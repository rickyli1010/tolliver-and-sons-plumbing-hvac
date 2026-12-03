import business from '../data/business.json';
import hours from '../data/hours.json';
import { isOpen, momentIn, nextWindows } from '../lib/hours.js';

const now = momentIn(business.timeZone);
const windows = nextWindows(hours, now, 6);

// The next opening in the hero badge, and six windows in the form.
const nextLabel = document.querySelector('[data-next-label]');
if (nextLabel && windows.length) nextLabel.textContent = windows[0].label;

const windowSelect = document.querySelector('[data-window-select]');
if (windowSelect && windows.length) {
  windowSelect.replaceChildren(
    ...windows.map((window) => new Option(window.label, `${window.day}-${window.start}`))
  );
}

// Today's row in the office hours, and whether the office is open now.
const today = document.querySelector(`[data-weekday="${now.day}"]`);
if (today) {
  today.setAttribute('aria-current', 'date');
  const open = isOpen(hours, now);
  const tag = document.createElement('span');
  tag.className = open ? 'status status--open' : 'status';
  tag.textContent = open ? 'Open now' : 'Closed now';
  today.querySelector('span').append(tag);
}

// The booking form checks itself, then says plainly that nothing was sent.
document.querySelectorAll('form[data-book]').forEach((form) => {
  const button = form.querySelector('button[type="submit"]');
  const help = form.querySelector('[aria-live]');
  const fields = [...form.querySelectorAll('input, select, textarea')];
  button.disabled = false;
  help.textContent = '';
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const bad = fields.filter((field) => !field.checkValidity());
    fields.forEach((field) => field.setAttribute('aria-invalid', String(bad.includes(field))));
    if (bad.length) {
      const label = form.querySelector(`label[for="${bad[0].id}"]`).textContent.trim().toLowerCase();
      help.textContent = `Fill in ${label} so we can call you back.`;
      bad[0].focus();
      return;
    }
    if (!form.dataset.endpoint) {
      help.textContent = `Nothing was sent: this is a sample site and the form is not connected. A real visit would be booked by calling ${business.phone}.`;
    }
  });
});
