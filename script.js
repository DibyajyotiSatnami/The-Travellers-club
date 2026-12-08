// WhatsApp number that receives bookings (country code + number, no "+" or spaces).
// Change per location here if each branch has its own number.
const WHATSAPP_NUMBERS = {
  'Beltola': '918638724657',
  'South Sarania': '918638724657',
};
const DEFAULT_WHATSAPP = '918638724657';

const waLink = (number, text) =>
  `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ''}`;

// ---------- Mobile nav ----------
const toggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('.nav');
toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', open);
});
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  nav.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
}));

// ---------- Floating WhatsApp button greeting ----------
document.getElementById('waFloat').href =
  waLink(DEFAULT_WHATSAPP, "Hi The Traveller's Club! I'd like to know more about your homestays.");

// ---------- Date defaults ----------
const checkin = document.getElementById('checkin');
const checkout = document.getElementById('checkout');
const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
const today = new Date();
checkin.min = iso(today);
checkout.min = iso(new Date(today.getTime() + 864e5));
checkin.addEventListener('change', () => {
  if (!checkin.value) return;
  const next = new Date(checkin.value + 'T00:00');
  next.setDate(next.getDate() + 1);
  checkout.min = iso(next);
  if (!checkout.value || checkout.value <= checkin.value) checkout.value = iso(next);
});

// ---------- "Book <location>" buttons pre-select the location ----------
document.querySelectorAll('[data-book]').forEach(btn => btn.addEventListener('click', () => {
  const radio = document.querySelector(`input[name="location"][value="${btn.dataset.book}"]`);
  if (radio) radio.checked = true;
  document.getElementById('booking').scrollIntoView({ behavior: 'smooth' });
}));

// ---------- Booking form → WhatsApp ----------
const fmt = v => new Date(v + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

document.getElementById('bookingForm').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target;
  const err = document.getElementById('formError');
  const data = Object.fromEntries(new FormData(f));

  if (!data.name.trim()) { err.textContent = 'Please enter your name.'; document.getElementById('name').focus(); return; }
  if (!data.checkin || !data.checkout) { err.textContent = 'Please choose check-in and check-out dates.'; return; }
  if (data.checkout <= data.checkin) { err.textContent = 'Check-out must be after check-in.'; return; }
  err.textContent = '';

  const nights = Math.round((new Date(data.checkout) - new Date(data.checkin)) / 864e5);
  const lines = [
    "Hello The Traveller's Club! I'd like to book a stay.",
    '',
    `📍 Location: ${data.location}`,
    `🛏️ Stay: ${data.stay}`,
    `📅 Check-in: ${fmt(data.checkin)}`,
    `📅 Check-out: ${fmt(data.checkout)} (${nights} night${nights > 1 ? 's' : ''})`,
    `👥 Guests: ${data.guests || 1}`,
    `🙋 Name: ${data.name.trim()}`,
  ];
  if (data.phone.trim()) lines.push(`📞 Phone: ${data.phone.trim()}`);
  if (data.notes.trim()) lines.push(`📝 Notes: ${data.notes.trim()}`);
  lines.push('', 'Please confirm availability and price. Thank you!');

  const number = WHATSAPP_NUMBERS[data.location] || DEFAULT_WHATSAPP;
  window.open(waLink(number, lines.join('\n')), '_blank', 'noopener');
});

document.getElementById('year').textContent = new Date().getFullYear();
