const WHATSAPP_NUMBER = '94716986611';
const RESERVATIONS_EMAIL = 'reservations@therustiquerestaurant.com';
const PREP_LEAD_MINUTES = 60;
const POPUP_STORAGE_KEY = 'rustiqueSanctuaryPopupDismissed_v1';

/* =========================================================
   MOBILE NAVIGATION & EMAIL COPY
   ========================================================= */
function toggleMobileMenu(forceClose = false) {
  const menu = document.getElementById('mobileMenu');
  const btn = document.getElementById('mobileMenuBtn');
  const icon = document.getElementById('menuIcon');
  if (!menu) return;

  const isOpen = !menu.classList.contains('hidden');
  const shouldOpen = forceClose ? false : !isOpen;

  menu.classList.toggle('hidden', !shouldOpen);
  if (btn) btn.setAttribute('aria-expanded', String(shouldOpen));
  if (icon) {
    icon.classList.toggle('fa-bars', !shouldOpen);
    icon.classList.toggle('fa-xmark', shouldOpen);
  }
}

function copyEmailAddress() {
  const label = document.getElementById('copyEmailLabel');
  const setCopiedState = () => {
    if (!label) return;
    label.textContent = 'Copied';
    setTimeout(() => {
      label.textContent = 'Copy';
    }, 2200);
  };

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(RESERVATIONS_EMAIL).then(setCopiedState).catch(() => {
      fallbackCopyText(RESERVATIONS_EMAIL);
      setCopiedState();
    });
  } else {
    fallbackCopyText(RESERVATIONS_EMAIL);
    setCopiedState();
  }
}

function fallbackCopyText(text) {
  const helper = document.createElement('textarea');
  helper.value = text;
  helper.style.position = 'fixed';
  helper.style.opacity = '0';
  document.body.appendChild(helper);
  helper.select();
  try {
    document.execCommand('copy');
  } catch (_) {}
  document.body.removeChild(helper);
}

/* =========================================================
   SRI LANKA TIME (SLST) CLOCK & SERVICE STATUS
   ========================================================= */
function getSriLankaNowParts() {
  const now = new Date();
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Colombo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
  const parts = Object.fromEntries(fmt.formatToParts(now).map(p => [p.type, p.value]));
  const hour = Number(parts.hour);
  const minute = Number(parts.minute);
  return {
    isoDate: `${parts.year}-${parts.month}-${parts.day}`,
    minutesOfDay: hour * 60 + minute
  };
}

function updateSriLankaClockAndStatus() {
  const clockEl = document.getElementById('slstClock');
  const bannerEl = document.getElementById('sanctuaryServiceBanner');
  const popupBadgeEl = document.getElementById('popupSeatingBadge');
  const { minutesOfDay } = getSriLankaNowParts();

  const formattedClock = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Colombo',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  }).format(new Date()).toUpperCase();

  if (clockEl) clockEl.textContent = `${formattedClock} SLST`;

  let statusText = 'Four intimate tables • Advance WhatsApp or email availability check recommended';
  let badgeText = 'Four Intimate Tables';

  if (minutesOfDay >= 450 && minutesOfDay <= 630) {
    statusText = 'Breakfast seating active (7:30–10:30 AM) • Freshly prepared to order (1h lead)';
    badgeText = 'Breakfast Service • 4 Tables';
  } else if (minutesOfDay >= 720 && minutesOfDay <= 900) {
    statusText = 'Midday lunch seating active (12:00–3:00 PM) • Cooked fresh to order (1h lead)';
    badgeText = 'Lunch Service • 4 Tables';
  } else if (minutesOfDay >= 1110 && minutesOfDay <= 1320) {
    statusText = 'Boutique dinner seating active (6:30–10:00 PM) • Prepared fresh to order (1h lead)';
    badgeText = 'Evening Dinner • 4 Tables';
  } else if (minutesOfDay > 1320 || minutesOfDay < 450) {
    statusText = 'Kitchen resting • Enquire ahead for tomorrow’s breakfast, lunch, or dinner (1h lead)';
    badgeText = 'Advance Enquiries Open';
  }

  if (bannerEl) bannerEl.textContent = statusText;
  if (popupBadgeEl) popupBadgeEl.textContent = badgeText;
}

updateSriLankaClockAndStatus();
setInterval(updateSriLankaClockAndStatus, 30000);

/* =========================================================
   SANCTUARY CONCIERGE POP-UP MODAL
   ========================================================= */
let popupTimerId = null;

function openSanctuaryPopup(force = false) {
  const popup = document.getElementById('sanctuaryPopup');
  const reservationPage = document.getElementById('reservation-page');
  if (!popup) return;
  if (!force && reservationPage && !reservationPage.classList.contains('hidden')) return;

  popup.classList.remove('hidden');
  popup.classList.add('flex');
  requestAnimationFrame(() => {
    popup.classList.add('is-open');
  });
}

function closeSanctuaryPopup(persistDismissal = true) {
  const popup = document.getElementById('sanctuaryPopup');
  if (!popup || popup.classList.contains('hidden')) return;

  popup.classList.remove('is-open');
  if (persistDismissal) {
    try {
      sessionStorage.setItem(POPUP_STORAGE_KEY, '1');
    } catch (_) {}
  }
  setTimeout(() => {
    if (!popup.classList.contains('is-open')) {
      popup.classList.add('hidden');
      popup.classList.remove('flex');
    }
  }, 320);
}

function proceedFromPopupToEnquiry() {
  closeSanctuaryPopup(true);
  setTimeout(() => {
    openBookingModal();
  }, 140);
}

window.addEventListener('DOMContentLoaded', () => {
  let alreadyDismissed = false;
  try {
    alreadyDismissed = sessionStorage.getItem(POPUP_STORAGE_KEY) === '1';
  } catch (_) {}

  if (!alreadyDismissed && window.location.hash !== '#reserve') {
    popupTimerId = setTimeout(() => {
      openSanctuaryPopup(false);
    }, 1500);
  }
});

/* =========================================================
   GUEST EXPERIENCES FILTER
   ========================================================= */
function filterExperiences(category) {
  const cards = document.querySelectorAll('#experiences [data-exp-category]');
  const buttons = document.querySelectorAll('.exp-filter-btn');

  buttons.forEach(btn => {
    const active = btn.dataset.expFilter === category;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  cards.forEach(card => {
    const match = category === 'all' || card.dataset.expCategory === category;
    card.classList.toggle('hidden', !match);
  });
}

/* =========================================================
   DEDICATED WHATSAPP & EMAIL TABLE ENQUIRY PAGE (#reserve)
   ========================================================= */
const restaurantView = document.getElementById('restaurant-view');
const reservationPage = document.getElementById('reservation-page');
const reservationForm = document.getElementById('reservationForm');
const resDateInput = document.getElementById('resDate');
const resTimeSelect = document.getElementById('resTime');
const noSlotsPlaceholder = document.getElementById('noSlotsPlaceholder');
const prepNoticeText = document.getElementById('prepNoticeText');

function getDefaultBookingDate() {
  const { isoDate, minutesOfDay } = getSriLankaNowParts();
  if (minutesOfDay >= 1260) {
    const [y, m, d] = isoDate.split('-').map(Number);
    const utcNext = new Date(Date.UTC(y, m - 1, d + 1));
    return utcNext.toISOString().slice(0, 10);
  }
  return isoDate;
}

function refreshAvailableTimeSlots({ autoRollTomorrow = false } = {}) {
  if (!resDateInput || !resTimeSelect) return;
  const { isoDate, minutesOfDay } = getSriLankaNowParts();

  if (!resDateInput.min) {
    resDateInput.min = isoDate;
  }
  if (!resDateInput.value || resDateInput.value < isoDate) {
    resDateInput.value = isoDate;
  }

  let selectedDate = resDateInput.value;
  const minAllowedToday = minutesOfDay + PREP_LEAD_MINUTES;

  if (autoRollTomorrow && selectedDate === isoDate) {
    const hasAnySlotToday = Array.from(resTimeSelect.options).some(
      opt => opt !== noSlotsPlaceholder && Number(opt.dataset.minutes) >= minAllowedToday
    );
    if (!hasAnySlotToday) {
      const [y, m, d] = isoDate.split('-').map(Number);
      selectedDate = new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
      resDateInput.value = selectedDate;
    }
  }

  const isToday = selectedDate === isoDate;
  let firstEnabledOption = null;
  let currentSelectionValid = false;

  Array.from(resTimeSelect.options).forEach(opt => {
    if (opt === noSlotsPlaceholder) return;
    const slotMinutes = Number(opt.dataset.minutes);
    const baseLabel = opt.dataset.label || opt.textContent.replace(/\s*\(.*?\)$/, '');
    const disabled = isToday && slotMinutes < minAllowedToday;

    opt.disabled = disabled;
    opt.textContent = disabled ? `${baseLabel} (Needs 1h prep)` : baseLabel;

    if (!disabled && !firstEnabledOption) {
      firstEnabledOption = opt;
    }
    if (!disabled && opt.selected) {
      currentSelectionValid = true;
    }
  });

  if (!currentSelectionValid) {
    Array.from(resTimeSelect.options).forEach(o => { o.selected = false; });
    if (firstEnabledOption) {
      firstEnabledOption.selected = true;
      if (noSlotsPlaceholder) noSlotsPlaceholder.selected = false;
      if (prepNoticeText) {
        prepNoticeText.textContent = isToday
          ? 'Showing today’s seatings at least 1 hour ahead so every dish can be cooked fresh to order.'
          : 'Every meal is cooked fresh to order — please enquire at least 1 hour before your seating time.';
      }
    } else {
      if (noSlotsPlaceholder) {
        noSlotsPlaceholder.selected = true;
        noSlotsPlaceholder.textContent = 'No seatings left today (1h prep needed) — pick tomorrow';
      }
      if (prepNoticeText) {
        prepNoticeText.textContent = 'Every dish requires at least 1 hour of fresh preparation. No seatings remain for today — select tomorrow’s date above.';
      }
    }
  } else if (prepNoticeText) {
    prepNoticeText.textContent = isToday
      ? 'Showing today’s seatings at least 1 hour ahead so every dish can be cooked fresh to order.'
      : 'Every meal is cooked fresh to order — please enquire at least 1 hour before your seating time.';
  }

  updateWhatsappPreview();
}

function openBookingModal(menuChoice = '', syncHash = true) {
  closeSanctuaryPopup(false);

  const menuSelect = document.getElementById('resMenu');
  if (menuChoice && menuSelect) {
    const matched = Array.from(menuSelect.options).find(opt =>
      opt.value.toLowerCase().includes(menuChoice.toLowerCase()) ||
      menuChoice.toLowerCase().includes(opt.value.toLowerCase())
    );
    if (matched) menuSelect.value = matched.value;
  }

  if (resDateInput && !resDateInput.value) {
    resDateInput.value = getDefaultBookingDate();
  }
  refreshAvailableTimeSlots({ autoRollTomorrow: true });

  const errorBox = document.getElementById('bookingError');
  const readyBanner = document.getElementById('whatsappReadyBanner');
  const copyFeedback = document.getElementById('copyFeedback');
  if (errorBox) errorBox.classList.add('hidden');
  if (readyBanner) readyBanner.classList.add('hidden');
  if (copyFeedback) copyFeedback.classList.add('hidden');

  if (restaurantView) restaurantView.classList.add('hidden');
  if (reservationPage) {
    reservationPage.classList.remove('hidden');
    reservationPage.classList.add('page-fade-in');
  }

  if (syncHash && window.location.hash !== '#reserve') {
    history.pushState({ view: 'reserve' }, '', '#reserve');
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
  setTimeout(() => {
    const nameInput = document.getElementById('resName');
    if (nameInput) nameInput.focus();
  }, 150);
}

function closeBookingModal(syncHash = true) {
  if (!reservationPage || reservationPage.classList.contains('hidden')) return;

  reservationPage.classList.add('hidden');
  if (restaurantView) {
    restaurantView.classList.remove('hidden');
    restaurantView.classList.add('page-fade-in');
  }

  if (syncHash && window.location.hash === '#reserve') {
    history.pushState({ view: 'home' }, '', '#home');
  }
  if (typeof syncHeaderScrollState === 'function') {
    syncHeaderScrollState();
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

window.addEventListener('hashchange', () => {
  if (window.location.hash === '#reserve') {
    openBookingModal('', false);
  } else {
    closeBookingModal(false);
  }
});

window.addEventListener('DOMContentLoaded', () => {
  if (resDateInput && !resDateInput.value) {
    resDateInput.value = getDefaultBookingDate();
  }
  refreshAvailableTimeSlots({ autoRollTomorrow: true });
  if (window.location.hash === '#reserve') {
    openBookingModal('', false);
  }
});

if (resDateInput) {
  resDateInput.addEventListener('change', () => {
    refreshAvailableTimeSlots({ autoRollTomorrow: false });
  });
}

function getEnquiryValues() {
  const name = (document.getElementById('resName')?.value || '').trim();
  const phone = (document.getElementById('resPhone')?.value || '').trim();
  const date = (document.getElementById('resDate')?.value || '').trim();
  const time = (resTimeSelect?.value || '').trim();
  const guests = (document.getElementById('resGuests')?.value || '').trim() || '2 Guests';
  const menu = (document.getElementById('resMenu')?.value || '').trim() || "Please share today's freshly prepared menu";
  const notes = (document.getElementById('resNotes')?.value || '').trim();

  return {
    name: name || '[Your Name]',
    phone: phone || '[Your WhatsApp Number]',
    date: date || '[Preferred Date]',
    time: time || '[Seating Time — 1h prep notice]',
    guests,
    menu,
    notes: notes || 'None',
    rawName: name,
    rawPhone: phone,
    rawDate: date,
    rawTime: time,
    rawNotes: notes
  };
}

/* =========================================================
   1. WHATSAPP MESSAGE FORMAT (Boutique Concierge Style)
   ========================================================= */
function buildWhatsappMessage() {
  const { name, phone, date, time, guests, menu, notes } = getEnquiryValues();

  return [
    '✨ *THE RUSTIQUE RESTAURANT* ✨',
    '_Exodus Dining • Nuwara Eliya_',
    '──────────────────────────',
    '🍽️ *Table Availability & Menu Enquiry*',
    '',
    'Warm greetings from the misty hills! I would love to enquire about a table for an upcoming visit:',
    '',
    `👤 *Guest Name:* ${name}`,
    `📱 *WhatsApp / Contact:* ${phone}`,
    `📅 *Preferred Date:* ${date}`,
    `🕰️ *Seating Time:* ${time}`,
    `🪑 *Party Size:* ${guests}`,
    `🍲 *Culinary Preference:* ${menu}`,
    `📝 *Dietary / Special Notes:* ${notes}`,
    '',
    '──────────────────────────',
    '🏡 Could you kindly confirm if one of your four intimate tables is available and share today’s freshly prepared menu for this date? Warm thanks! 🌿☕'
  ].join('\n');
}

/* =========================================================
   2. PROFESSIONAL EMAIL FORMAT (Clean Plain-Text Business Email)
   ========================================================= */
function buildEmailSubject() {
  const { rawName, rawDate, rawTime, guests } = getEnquiryValues();
  const parts = ['Table Availability & Menu Enquiry — The Rustique Restaurant'];
  if (rawDate) parts.push(rawDate);
  if (rawTime) parts.push(rawTime);
  parts.push(guests);
  if (rawName) parts.push(rawName);
  return parts.join(' | ');
}

function buildEmailMessage() {
  const { name, phone, date, time, guests, menu, notes, rawName, rawPhone } = getEnquiryValues();

  const lines = [
    'Dear Reservations Team,',
    '',
    'I hope this message finds you well.',
    '',
    'I am writing to enquire about table availability across your four intimate tables at The Rustique Restaurant — Exodus Dining (No. 62/A Bonavista Rd, Nuwara Eliya), and to kindly request today’s freshly prepared menu options ahead of our planned visit.',
    '',
    'RESERVATION ENQUIRY DETAILS',
    '==================================================',
    `Guest Name              : ${name}`,
    `Contact / WhatsApp      : ${phone}`,
    `Preferred Date          : ${date}`,
    `Meal & Seating Time     : ${time}`,
    `Number of Guests        : ${guests}`,
    `Culinary Preference     : ${menu}`,
    `Dietary / Special Notes : ${notes}`,
    '==================================================',
    '',
    'Noting your minimum 1-hour fresh preparation lead time, could you please confirm whether a table is available for this seating and share today’s menu selections?',
    '',
    'Thank you for your warm hospitality, and I look forward to your reply.',
    '',
    'Kind regards,',
    rawName || '[Your Full Name]',
    rawPhone ? `Telephone / WhatsApp: ${rawPhone}` : ''
  ];

  return lines.filter((line, idx, arr) => !(line === '' && idx === arr.length - 1)).join('\n');
}

function buildWhatsappUrl(message) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

function buildEmailUrl() {
  const subject = encodeURIComponent(buildEmailSubject());
  const body = encodeURIComponent(buildEmailMessage());
  return `mailto:${RESERVATIONS_EMAIL}?subject=${subject}&body=${body}`;
}

function updateWhatsappPreview() {
  const message = buildWhatsappMessage();
  const waUrl = buildWhatsappUrl(message);
  const mailUrl = buildEmailUrl();
  const previewBox = document.getElementById('whatsappPreviewBox');
  const directAnchor = document.getElementById('directWhatsappAnchor');
  const directEmailAnchor = document.getElementById('directEmailAnchor');
  const formEmailButton = document.getElementById('formEmailButton');
  if (previewBox) previewBox.textContent = message;
  if (directAnchor) directAnchor.href = waUrl;
  if (directEmailAnchor) directEmailAnchor.href = mailUrl;
  if (formEmailButton) formEmailButton.href = mailUrl;
}

['resName', 'resPhone', 'resDate', 'resTime', 'resGuests', 'resMenu', 'resNotes'].forEach(id => {
  const el = document.getElementById(id);
  if (el) {
    el.addEventListener('input', updateWhatsappPreview);
    el.addEventListener('change', updateWhatsappPreview);
  }
});

function copyWhatsappMessage() {
  const message = buildWhatsappMessage();
  const feedback = document.getElementById('copyFeedback');
  const showCopied = () => {
    if (feedback) {
      feedback.classList.remove('hidden');
      setTimeout(() => feedback.classList.add('hidden'), 5000);
    }
  };

  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(message).then(showCopied).catch(() => {
      fallbackCopyText(message);
      showCopied();
    });
  } else {
    fallbackCopyText(message);
    showCopied();
  }
}

function launchWhatsappHandoff(url) {
  const readyBanner = document.getElementById('whatsappReadyBanner');
  if (readyBanner) readyBanner.classList.remove('hidden');

  const popup = window.open(url, '_blank', 'noopener,noreferrer');
  if (popup) return;

  const syntheticLink = document.createElement('a');
  syntheticLink.href = url;
  syntheticLink.target = '_blank';
  syntheticLink.rel = 'noopener noreferrer';
  syntheticLink.style.display = 'none';
  document.body.appendChild(syntheticLink);
  syntheticLink.click();
  document.body.removeChild(syntheticLink);
}

if (reservationForm) {
  reservationForm.addEventListener('submit', event => {
    event.preventDefault();
    const errorBox = document.getElementById('bookingError');
    if (errorBox) errorBox.classList.add('hidden');

    refreshAvailableTimeSlots({ autoRollTomorrow: false });

    if (!reservationForm.reportValidity()) return;

    const name = document.getElementById('resName').value.trim();
    const phone = document.getElementById('resPhone').value.trim();
    const date = document.getElementById('resDate').value;
    const selectedOption = resTimeSelect.options[resTimeSelect.selectedIndex];

    if (!name || !phone || !date) {
      if (errorBox) {
        errorBox.textContent = 'Please complete your name, WhatsApp contact number, and preferred date.';
        errorBox.classList.remove('hidden');
      }
      return;
    }

    if (!selectedOption || selectedOption.disabled || !selectedOption.value) {
      if (errorBox) {
        errorBox.textContent = 'Every dish is freshly cooked to order and requires at least 1 hour of preparation time. Please choose a later seating or select tomorrow.';
        errorBox.classList.remove('hidden');
      }
      return;
    }

    const message = buildWhatsappMessage();
    const url = buildWhatsappUrl(message);
    launchWhatsappHandoff(url);
  });
}

/* =========================================================
   LIGHTBOX VIEWER
   ========================================================= */
const galleryItems = [
  { src: 'IMG_8896_beb93e.jpg', caption: 'Mirrored Shelves & Woven Rattan Pendant' },
  { src: 'IMG_8895_beb93e.jpg', caption: 'Warm Slatted Timber & Exposed Brick Sanctuary' },
  { src: 'IMG_3964.jpeg', caption: 'Crochet-Edged Linen Table & Timber Screen' },
  { src: 'IMG_8893_beb93e.jpg', caption: 'Inner Alcove Teak Tables & Colonial French Doors' },
  { src: 'IMG_8894_beb93e.jpg', caption: 'Evening Warm Glow Across Our Four Tables' },
  { src: 'Breakfast.jpg', caption: 'Morning Breakfast — Ceylon Milk Tea, Waffles & Fresh Highland Fruit' },
  { src: 'Breakfast2.jpg', caption: 'Morning Breakfast — Steaming Ceylon Tea & Warm Rotis' },
  { src: 'Breakfast3.jpg', caption: 'Morning Breakfast — Mist Lifting Through the Colonial French Doors' },
  { src: 'Breakfast4.jpg', caption: 'Morning Breakfast — Freshly Griddled Rotis & Fragrant Curries' },
  { src: 'Breakfast5.jpeg', caption: 'Morning Breakfast — Seeni Sambol, Dhal & Warm Toast on Crochet Linen' },
  { src: 'Dinner.jpeg', caption: 'Boutique Dinner — Post-Trail Comfort Over Fragrant Yellow Rice' },
  { src: 'Rustique_Dinner.jpg', caption: 'Boutique Dinner — Evening Toast Across Our Four Intimate Tables' }
];
let currentLightboxIndex = 0;

function openLightbox(index) {
  currentLightboxIndex = index;
  const modal = document.getElementById('lightboxModal');
  document.getElementById('lightboxImg').src = galleryItems[index].src;
  document.getElementById('lightboxCaption').textContent = galleryItems[index].caption;
  modal.classList.remove('hidden');
  modal.classList.add('flex', 'is-open');
  document.body.style.overflow = 'hidden';
}

function stepLightbox(delta) {
  currentLightboxIndex = (currentLightboxIndex + delta + galleryItems.length) % galleryItems.length;
  const img = document.getElementById('lightboxImg');
  img.style.animation = 'none';
  void img.offsetWidth;
  img.style.animation = '';
  img.src = galleryItems[currentLightboxIndex].src;
  document.getElementById('lightboxCaption').textContent = galleryItems[currentLightboxIndex].caption;
}

function closeLightbox() {
  const modal = document.getElementById('lightboxModal');
  modal.classList.add('hidden');
  modal.classList.remove('flex', 'is-open');
  document.body.style.overflow = '';
}

document.addEventListener('keydown', event => {
  const popup = document.getElementById('sanctuaryPopup');
  const lightbox = document.getElementById('lightboxModal');
  if (lightbox && !lightbox.classList.contains('hidden')) {
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowRight') stepLightbox(1);
    if (event.key === 'ArrowLeft') stepLightbox(-1);
    return;
  }
  if (event.key === 'Escape' && popup && !popup.classList.contains('hidden')) {
    closeSanctuaryPopup(true);
    return;
  }
  if (event.key === 'Escape' && reservationPage && !reservationPage.classList.contains('hidden')) {
    closeBookingModal();
  }
});

/* =========================================================
   LIVE NUWARA ELIYA WEATHER
   ========================================================= */
const weatherCodeMap = {
  0: ['Clear Highland Skies', '☀️'],
  1: ['Mostly Clear', '🌤️'],
  2: ['Partly Cloudy', '⛅'],
  3: ['Overcast Mist', '☁️'],
  45: ['Misty Highlands', '🌫️'],
  48: ['Dense Highland Fog', '🌫️'],
  51: ['Light Mountain Drizzle', '🌦️'],
  53: ['Gentle Drizzle', '🌦️'],
  55: ['Steady Drizzle', '🌧️'],
  61: ['Light Highland Rain', '🌦️'],
  63: ['Mountain Rain', '🌧️'],
  65: ['Heavy Highland Rain', '🌧️'],
  80: ['Passing Rain Showers', '🌦️'],
  81: ['Rain Showers', '🌧️'],
  82: ['Heavy Showers', '🌧️'],
  95: ['Highland Thunderstorm', '⛈️']
};

async function loadHighlandWeather() {
  const refreshBtn = document.getElementById('weatherRefresh');
  const descEl = document.getElementById('weatherDescription');
  if (refreshBtn) {
    refreshBtn.disabled = true;
    refreshBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-1"></i>Updating…';
  }

  try {
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=6.9560861&longitude=80.7749261' +
      '&current=temperature_2m,relative_humidity_2m,precipitation,weather_code,wind_speed_10m' +
      '&hourly=precipitation_probability&forecast_days=2&timezone=Asia%2FColombo';
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 9000);
    let res;
    try {
      res = await fetch(url, { cache: 'no-store', signal: controller.signal });
    } finally {
      clearTimeout(timer);
    }
    if (!res.ok) throw new Error('Weather unavailable');
    const data = await res.json();
    const current = data.current;
    const [label, icon] = weatherCodeMap[current.weather_code] || ['Cool Highland Breeze', '🌥️'];

    document.getElementById('weatherTemp').textContent = `${Math.round(current.temperature_2m)}°C`;
    document.getElementById('weatherIcon').textContent = icon;
    descEl.textContent = label;
    document.getElementById('weatherHumidity').textContent = `${current.relative_humidity_2m}%`;
    document.getElementById('weatherWind').textContent = `${Math.round(current.wind_speed_10m)} km/h`;
    document.getElementById('weatherRain').textContent = `${Number(current.precipitation).toFixed(1)} mm`;

    const hourlyTimes = data.hourly.time;
    let idx = hourlyTimes.indexOf(current.time);
    if (idx < 0) idx = hourlyTimes.findIndex(t => t.slice(0, 13) === current.time.slice(0, 13));
    const chance = idx >= 0 ? data.hourly.precipitation_probability[idx] : null;
    document.getElementById('weatherChance').textContent = chance == null ? '—' : `${chance}%`;

    const formattedTime = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Colombo',
      hour: '2-digit',
      minute: '2-digit'
    }).format(new Date(current.time));
    document.getElementById('weatherUpdated').textContent = `Updated at ${formattedTime} Sri Lanka time`;
  } catch (_) {
    if (descEl) descEl.textContent = 'Highland forecast temporarily offline';
    const upd = document.getElementById('weatherUpdated');
    if (upd) upd.textContent = 'Check your connection and tap Refresh Weather.';
  } finally {
    if (refreshBtn) {
      refreshBtn.disabled = false;
      refreshBtn.innerHTML = '<i class="fa-solid fa-rotate-right mr-1"></i>Refresh Weather';
    }
  }
}
loadHighlandWeather();
setInterval(loadHighlandWeather, 10 * 60 * 1000);

/* =========================================================
   AMBIENT SOUNDSCAPE SYNTHESIZER
   ========================================================= */
let audioCtx = null;
let soundNodes = [];
let masterGain = null;
let soundGeneration = 0;

function clearSoundNodes() {
  soundNodes.forEach(node => {
    try { if (node.stop) node.stop(); } catch (_) {}
    try { node.disconnect(); } catch (_) {}
  });
  soundNodes = [];
  if (masterGain) {
    try { masterGain.disconnect(); } catch (_) {}
    masterGain = null;
  }
  document.querySelectorAll('.sound-button').forEach(btn => btn.setAttribute('aria-pressed', 'false'));
  const card = document.getElementById('soundCard');
  if (card) card.classList.remove('eq-playing');
}

function stopHighlandSound() {
  soundGeneration++;
  clearSoundNodes();
  document.getElementById('soundStatus').textContent = 'Soundscape paused';
  document.getElementById('soundIcon').textContent = '🔇';
}

function changeSoundVolume(val) {
  document.getElementById('volumeValue').textContent = `${val}%`;
  if (masterGain && audioCtx) {
    masterGain.gain.setTargetAtTime(Number(val) / 100, audioCtx.currentTime, 0.08);
  }
}

async function playHighlandSound(mode) {
  const gen = ++soundGeneration;
  clearSoundNodes();
  const status = document.getElementById('soundStatus');
  const icon = document.getElementById('soundIcon');
  const labels = {
    rain: ['Gentle Highland Rain', '🌧️'],
    wind: ['Nuwara Eliya Mountain Breeze', '🍃'],
    both: ['Highland Rain & Mist', '🌫️']
  };

  try {
    const AudioEngine = window.AudioContext || window.webkitAudioContext;
    if (!AudioEngine) throw new Error('Audio unsupported');
    if (!audioCtx || audioCtx.state === 'closed') audioCtx = new AudioEngine();
    if (audioCtx.state === 'suspended') await audioCtx.resume();
    if (gen !== soundGeneration) return;

    const master = audioCtx.createGain();
    master.gain.value = Number(document.getElementById('soundVolume').value) / 100;
    master.connect(audioCtx.destination);
    masterGain = master;

    const createNoiseBuffer = () => {
      const length = audioCtx.sampleRate * 4;
      const buffer = audioCtx.createBuffer(1, length, audioCtx.sampleRate);
      const data = buffer.getChannelData(0);
      let last = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        last = last * 0.2 + white * 0.8;
        data[i] = last;
      }
      return buffer;
    };

    if (mode === 'rain' || mode === 'both') {
      const src = audioCtx.createBufferSource();
      src.buffer = createNoiseBuffer();
      src.loop = true;
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 3000;
      const gain = audioCtx.createGain();
      gain.gain.value = mode === 'both' ? 0.34 : 0.48;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      src.start();
      soundNodes.push(src, filter, gain);
    }

    if (mode === 'wind' || mode === 'both') {
      const src = audioCtx.createBufferSource();
      src.buffer = createNoiseBuffer();
      src.loop = true;
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 430;
      const gain = audioCtx.createGain();
      gain.gain.value = mode === 'both' ? 0.25 : 0.38;
      const lfo = audioCtx.createOscillator();
      const lfoGain = audioCtx.createGain();
      lfo.type = 'sine';
      lfo.frequency.value = 0.09;
      lfoGain.gain.value = 0.12;
      lfo.connect(lfoGain);
      lfoGain.connect(gain.gain);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(master);
      src.start();
      lfo.start();
      soundNodes.push(src, filter, gain, lfo, lfoGain);
    }

    if (gen !== soundGeneration) {
      clearSoundNodes();
      return;
    }
    status.textContent = labels[mode][0];
    icon.textContent = labels[mode][1];
    document.getElementById('soundCard').classList.add('eq-playing');
    document.querySelectorAll('.sound-button').forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.sound === mode));
    });
  } catch (_) {
    clearSoundNodes();
    status.textContent = 'Unable to start audio in this browser.';
    icon.textContent = '🔇';
  }
}

/* =========================================================
   SCROLL REVEALS, PROGRESS BAR & ACTIVE NAV
   ========================================================= */
document.addEventListener('DOMContentLoaded', () => {
  const revealEls = document.querySelectorAll('.reveal-block, .stagger-group');
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }
});

const siteHeader = document.getElementById('siteHeader');
const progressBar = document.getElementById('scrollProgress');
const backTopBtn = document.getElementById('backToTop');
let scrollTick = false;

function syncHeaderScrollState() {
  const currentY = window.scrollY;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const pct = maxScroll > 0 ? (currentY / maxScroll) * 100 : 0;
  if (progressBar) progressBar.style.width = `${pct}%`;
  if (backTopBtn) backTopBtn.classList.toggle('visible', currentY > 520);
  if (siteHeader) siteHeader.classList.toggle('is-scrolled', currentY > 420);
}

syncHeaderScrollState();
window.addEventListener('scroll', () => {
  if (scrollTick) return;
  scrollTick = true;
  requestAnimationFrame(() => {
    syncHeaderScrollState();
    scrollTick = false;
  });
}, { passive: true });

window.addEventListener('touchmove', () => {
  if (scrollTick) return;
  scrollTick = true;
  requestAnimationFrame(() => {
    syncHeaderScrollState();
    scrollTick = false;
  });
}, { passive: true });

const navLinks = Array.from(document.querySelectorAll('header .nav-link[href^="#"]'));
if ('IntersectionObserver' in window) {
  const navObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          if (link.getAttribute('href') === `#${entry.target.id}`) {
            link.setAttribute('aria-current', 'location');
          } else {
            link.removeAttribute('aria-current');
          }
        });
      }
    });
  }, { rootMargin: '-35% 0px -55% 0px' });
  document.querySelectorAll('main section[id]').forEach(sec => navObserver.observe(sec));
}

const copyrightYearEl = document.getElementById('copyrightYear');
if (copyrightYearEl) copyrightYearEl.textContent = String(new Date().getFullYear());

/* =========================================================
   FAVICON FALLBACK CHECK
   ========================================================= */
(function ensureFaviconLoaded() {
  const favicon = document.getElementById('siteFavicon');
  if (!favicon) return;

  const probe = new Image();
  probe.onload = () => {
    favicon.href = 'favicon.png';
  };
  probe.onerror = () => {
    const fallbackHref = 'IMG_3964_beb93e.jpeg';
    favicon.type = 'image/jpeg';
    favicon.href = fallbackHref;
    const shortcut = document.getElementById('siteShortcutIcon');
    const apple = document.getElementById('siteAppleIcon');
    if (shortcut) shortcut.href = fallbackHref;
    if (apple) apple.href = fallbackHref;
  };
  probe.src = 'favicon.png';
})();
