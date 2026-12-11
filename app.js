/* ==========================================================================
   Noor Beauty Salon Chishtian — Service Catalog & WhatsApp Booking Logic
   ========================================================================== */

const SALON_CONFIG = {
  name: 'Noor Beauty Salon Chishtian',
  whatsappNumber: '923334009561', // +92 333 4009561
  address: 'Ghani Akbar Town, Chishtian Sharif (62350), Punjab, Pakistan',
};

const CATEGORIES = [
  { id: 'all', label: 'All Services' },
  { id: 'bridal', label: 'Bridal & Party' },
  { id: 'skin', label: 'Skin & HydraFacial' },
  { id: 'hair', label: 'Hair Studio' },
  { id: 'mehndi', label: 'Mehndi & Nails' },
  { id: 'grooming', label: 'Grooming & Spa' },
];

/**
 * NOTE: All prices are estimated PKR ranges only (no fixed prices),
 * as final quotes depend on hair length, skin needs, makeup preference & season.
 */
const SERVICES = [
  // Bridal & Party
  {
    id: 'signature-bridal',
    category: 'bridal',
    categoryLabel: 'Bridal & Party',
    name: 'Signature Barat / Walima Bridal',
    desc: 'Makeup, hair, dupatta & jewelry setting',
    image: 'assets/images/card-bridal-glam.webp',
    min: 22000,
    max: 45000,
  },
  {
    id: 'nikkah-mayoun-bride',
    category: 'bridal',
    categoryLabel: 'Bridal & Party',
    name: 'Nikkah / Mayoun / Engagement Look',
    desc: 'Soft luminous glam & romantic hair',
    image: 'assets/images/card-party-makeup.webp',
    min: 12000,
    max: 24000,
  },
  {
    id: 'party-glam-makeup',
    category: 'bridal',
    categoryLabel: 'Bridal & Party',
    name: 'Luxury Party Makeup & Hairstyling',
    desc: 'HD party makeup with custom hairstyling',
    image: 'assets/images/makeup-artistry.webp',
    min: 4500,
    max: 9500,
  },
  {
    id: 'soft-day-makeup',
    category: 'bridal',
    categoryLabel: 'Bridal & Party',
    name: 'Soft Natural / Event Makeup',
    desc: 'Fresh, breathable glow for daytime events',
    image: 'assets/images/card-party-makeup.webp',
    min: 3000,
    max: 6000,
  },

  // Skin & HydraFacial
  {
    id: 'hydrafacial-6in1',
    category: 'skin',
    categoryLabel: 'Skin & HydraFacial',
    name: 'Signature 6-in-1 HydraFacial + LED',
    desc: 'Aqua-peel cleanse, serum & LED glow',
    image: 'assets/images/studio-angle-skincare.webp',
    min: 4500,
    max: 8500,
  },
  {
    id: 'bridal-glow-facial',
    category: 'skin',
    categoryLabel: 'Skin & HydraFacial',
    name: 'Bridal Brightening & Gold Facial',
    desc: 'Radiance massage, brightening mask & hydration',
    image: 'assets/images/hydrafacial-skincare.webp',
    min: 3500,
    max: 7000,
  },
  {
    id: 'skin-polish-cleansing',
    category: 'skin',
    categoryLabel: 'Skin & HydraFacial',
    name: 'Gentle Skin Polish & Deep Cleansing',
    desc: 'Tone-evening polish with soothing aloe finish',
    image: 'assets/images/studio-angle-skincare.webp',
    min: 1500,
    max: 3000,
  },
  {
    id: 'derma-soothing-facial',
    category: 'skin',
    categoryLabel: 'Skin & HydraFacial',
    name: 'Herbal / Sensitive Skin Facial',
    desc: 'Calming botanical hydration for sensitive skin',
    image: 'assets/images/hydrafacial-skincare.webp',
    min: 2500,
    max: 5000,
  },

  // Hair Studio
  {
    id: 'keratin-protein-treatment',
    category: 'hair',
    categoryLabel: 'Hair Studio',
    name: 'Keratin / Protein Smoothing Treatment',
    desc: 'Frizz-free silky shine & strand repair',
    image: 'assets/images/card-hair-keratin.webp',
    min: 8000,
    max: 22000,
  },
  {
    id: 'hair-color-highlights',
    category: 'hair',
    categoryLabel: 'Hair Studio',
    name: 'Hair Dye, Balayage & Highlights',
    desc: 'Custom color, balayage & gloss finish',
    image: 'assets/images/hair-artistry.webp',
    min: 4500,
    max: 18000,
  },
  {
    id: 'haircut-blowdry',
    category: 'hair',
    categoryLabel: 'Hair Studio',
    name: 'Precision Haircut & Signature Blow-Dry',
    desc: 'Tailored cut with voluminous salon blow-dry',
    image: 'assets/images/card-hair-keratin.webp',
    min: 1500,
    max: 3500,
  },
  {
    id: 'bridal-event-hairstyle',
    category: 'hair',
    categoryLabel: 'Hair Studio',
    name: 'Sculptural Updo / Hollywood Waves',
    desc: 'Long-hold event hair & ornament pinning',
    image: 'assets/images/hair-artistry.webp',
    min: 1800,
    max: 4500,
  },

  // Mehndi & Nails
  {
    id: 'bridal-mehndi',
    category: 'mehndi',
    categoryLabel: 'Mehndi & Nails',
    name: 'Intricate Bridal Mehndi (Hands & Feet)',
    desc: 'Deep-stain organic henna for hands & feet',
    image: 'assets/images/mehndi-nails.webp',
    min: 5000,
    max: 14000,
  },
  {
    id: 'party-mehndi',
    category: 'mehndi',
    categoryLabel: 'Mehndi & Nails',
    name: 'Festive & Party Mehndi',
    desc: 'Arabic & floral henna for celebrations',
    image: 'assets/images/mehndi-nails.webp',
    min: 1000,
    max: 3000,
  },
  {
    id: 'luxury-mani-pedi',
    category: 'mehndi',
    categoryLabel: 'Mehndi & Nails',
    name: 'Spa Manicure & Pedicure',
    desc: 'Soak, exfoliating scrub, massage & polish',
    image: 'assets/images/mehndi-nails.webp',
    min: 2500,
    max: 5000,
  },

  // Grooming & Spa
  {
    id: 'full-body-wax',
    category: 'grooming',
    categoryLabel: 'Grooming & Spa',
    name: 'Hygienic Full / Half Body Waxing',
    desc: 'Gentle Rica wax in private rooms',
    image: 'assets/images/card-spa-grooming.webp',
    min: 2500,
    max: 6500,
  },
  {
    id: 'brows-threading',
    category: 'grooming',
    categoryLabel: 'Grooming & Spa',
    name: 'Precision Eyebrow Shaping & Face Threading',
    desc: 'Clean brow sculpting & smooth threading',
    image: 'assets/images/card-spa-grooming.webp',
    min: 400,
    max: 1200,
  },
  {
    id: 'oil-head-massage',
    category: 'grooming',
    categoryLabel: 'Grooming & Spa',
    name: 'Nourishing Hair Spa & Oil Massage',
    desc: 'Warm scalp massage & steam mask',
    image: 'assets/images/card-spa-grooming.webp',
    min: 1500,
    max: 3500,
  },
];

const PACKAGES = [
  {
    id: 'pkg-pre-bridal',
    tag: 'Pre-Wedding',
    name: 'Pre-Bridal Glow Package',
    image: 'assets/images/studio-angle-skincare.webp',
    min: 11000,
    max: 19000,
    featured: false,
    includes: [
      '6-in-1 HydraFacial + LED',
      'Body Polish & Waxing',
      'Spa Mani-Pedi & Hair Spa',
    ],
  },
  {
    id: 'pkg-royal-bride',
    tag: 'Most Requested',
    name: 'Royal Barat + Walima Duo',
    image: 'assets/images/card-bridal-glam.webp',
    min: 40000,
    max: 78000,
    featured: true,
    includes: [
      'Barat & Walima Makeup',
      'Hair & Dupatta Setting',
      'Pre-Event Skin Prep',
    ],
  },
  {
    id: 'pkg-party-glow',
    tag: 'Celebration',
    name: 'Party Glam + Glow Combo',
    image: 'assets/images/studio-angle-mirrors.webp',
    min: 7500,
    max: 14500,
    featured: false,
    includes: [
      'HD Party Makeup',
      'Blow-Dry or Styling',
      'Brightening Skin Polish',
    ],
  },
];

// Real Google Maps reviews (4.9 from 123 reviews, checked Dec 2026). Quoted verbatim; long ones trimmed with "…".
const REVIEWS = [
  {
    stars: '★★★★★',
    text: '“Noor Beauty Salon is exceptional! From the warm welcome to the relaxing ambiance, every detail is perfect. I had a manicure and haircut, both fantastic. Plus, their affordable prices make luxury accessible.”',
    author: 'Nabeela K.',
    service: 'Google review · Manicure & haircut',
  },
  {
    stars: '★★★★★',
    text: '“I came from bwp for here treatment Karetin rebounding. I m so much happy and satisfied with your work 100%. Your work is awesome. U increased my confidence level 🙂”',
    author: 'Khanzaryab B.',
    service: 'Google review · Keratin rebonding',
  },
  {
    stars: '★★★★★',
    text: '“I recently had the pleasure of visiting Noor parlor for a hair rebounding treatment, and I must say it was an incredible experience from start to finish. The staff greeted me with warmth and professionalism.”',
    author: 'Sunmbal N.',
    service: 'Google review · Hair rebonding',
  },
  {
    stars: '★★★★★',
    text: '“My visit was wonderful. Amazing services and very friendly and helpful staf. They did great job on everything. Overall great choice and definitely a competitive price. Super worth it.”',
    author: 'Nadia C.',
    service: 'Google review',
  },
  {
    stars: '★★★★★',
    text: '“bestest saloon in chishtian having very good services with a good behaviour staff🤗🤗 highly recomanded”',
    author: 'Soni C.',
    service: 'Google review',
  },
];

/* ==========================================================================
   State Management
   ========================================================================== */
const STORAGE_KEY = 'noor_salon_selected_ids_v1';

let state = {
  activeCategory: 'all',
  searchQuery: '',
  selectedIds: loadSelectedIds(),
};

function loadSelectedIds() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveSelectedIds() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.selectedIds));
  } catch {
    // ignore storage errors in private browsing
  }
}

function getAllSelectableItems() {
  return [
    ...SERVICES,
    ...PACKAGES.map((pkg) => ({
      id: pkg.id,
      category: 'bridal',
      categoryLabel: pkg.tag,
      name: pkg.name,
      min: pkg.min,
      max: pkg.max,
    })),
  ];
}

function getSelectedItems() {
  const all = getAllSelectableItems();
  return state.selectedIds
    .map((id) => all.find((item) => item.id === id))
    .filter(Boolean);
}

function formatPKR(amount) {
  return 'PKR ' + Number(amount).toLocaleString('en-PK');
}

function formatRange(min, max) {
  return `${formatPKR(min)} – ${formatPKR(max)}`;
}

/* ==========================================================================
   DOM References
   ========================================================================== */
const headerEl = document.getElementById('site-header');
const categoryTabsEl = document.getElementById('category-tabs');
const searchInputEl = document.getElementById('service-search');
const servicesGridEl = document.getElementById('services-grid');
const packagesGridEl = document.getElementById('packages-grid');
const reviewsGridEl = document.getElementById('reviews-grid');

const headerBagBtn = document.getElementById('header-bag-btn');
const headerBagCount = document.getElementById('header-bag-count');

const selectionDock = document.getElementById('selection-dock');
const dockCountEl = document.getElementById('dock-count');
const dockRangeEl = document.getElementById('dock-range');
const openDrawerBtn = document.getElementById('open-drawer-btn');

const bookingDrawer = document.getElementById('booking-drawer');
const closeDrawerBtn = document.getElementById('close-drawer-btn');
const drawerSelectedList = document.getElementById('drawer-selected-list');
const drawerEstimateBox = document.getElementById('drawer-estimate-box');
const drawerTotalRange = document.getElementById('drawer-total-range');

const clientNameInput = document.getElementById('client-name');
const clientDateInput = document.getElementById('client-date');
const clientTimeSelect = document.getElementById('client-time');
const clientNotesInput = document.getElementById('client-notes');
const waPreviewText = document.getElementById('wa-preview-text');

const clearAllBtn = document.getElementById('clear-all-btn');
const copySummaryBtn = document.getElementById('copy-summary-btn');
const sendWhatsappBtn = document.getElementById('send-whatsapp-btn');
const toastEl = document.getElementById('toast');

/* ==========================================================================
   Rendering Functions
   ========================================================================== */
function renderCategoryTabs() {
  categoryTabsEl.innerHTML = CATEGORIES.map(
    (cat) => `
      <button
        type="button"
        role="tab"
        aria-selected="${state.activeCategory === cat.id}"
        class="cat-tab ${state.activeCategory === cat.id ? 'active' : ''}"
        data-category="${cat.id}"
      >
        ${cat.label}
      </button>
    `
  ).join('');
}

function renderServices() {
  const query = state.searchQuery.trim().toLowerCase();

  const filtered = SERVICES.filter((service) => {
    const matchesCat =
      state.activeCategory === 'all' || service.category === state.activeCategory;
    const matchesSearch =
      !query ||
      service.name.toLowerCase().includes(query) ||
      service.desc.toLowerCase().includes(query) ||
      service.categoryLabel.toLowerCase().includes(query);
    return matchesCat && matchesSearch;
  });

  if (filtered.length === 0) {
    servicesGridEl.innerHTML = `
      <div class="empty-state">
        No matching services found. Try another keyword or message us directly on WhatsApp for custom requests.
      </div>
    `;
    return;
  }

  servicesGridEl.innerHTML = filtered
    .map((service) => {
      const isSelected = state.selectedIds.includes(service.id);
      return `
        <article
          class="service-card ${isSelected ? 'selected' : ''}"
          data-service-id="${service.id}"
          tabindex="0"
          role="button"
          aria-pressed="${isSelected}"
        >
          <div class="service-card-media">
            <img
              src="${service.image}"
              alt="${service.name}"
              loading="lazy"
              decoding="async"
            />
          </div>
          <div class="service-card-body">
            <div class="service-card-copy">
              <h3 class="service-name">${service.name}</h3>
              <p class="service-desc">${service.desc}</p>
            </div>
            <div class="service-card-bottom">
              <div class="service-range">
                <span>Est.</span>${formatRange(service.min, service.max)}
              </div>
              <span class="service-toggle-btn" aria-hidden="true">
                ${isSelected ? '✓ Added' : '+ Add'}
              </span>
            </div>
          </div>
        </article>
      `;
    })
    .join('');
}

function renderPackages() {
  packagesGridEl.innerHTML = PACKAGES.map((pkg) => {
    const isSelected = state.selectedIds.includes(pkg.id);
    return `
      <article class="package-card ${pkg.featured ? 'featured' : ''} ${isSelected ? 'selected' : ''}">
        <div class="package-card-media">
          <img
            src="${pkg.image}"
            alt="${pkg.name}"
            loading="lazy"
            decoding="async"
          />
          <span class="package-badge">${pkg.tag}</span>
        </div>
        <div class="package-card-body">
          <div class="package-card-head">
            <h3>${pkg.name}</h3>
            <p class="package-range"><span>Est.</span>${formatRange(pkg.min, pkg.max)}</p>
          </div>
          <ul class="package-pills" aria-label="Package includes">
            ${pkg.includes.map((pill) => `<li class="package-pill">${pill}</li>`).join('')}
          </ul>
          <button
            type="button"
            class="btn-package-select"
            data-package-id="${pkg.id}"
            aria-pressed="${isSelected}"
          >
            ${isSelected ? '✓ Selected' : '+ Select Package'}
          </button>
        </div>
      </article>
    `;
  }).join('');
}

function renderReviews() {
  const cards = REVIEWS.map(
    (review) => `
      <article class="review-card">
        <div>
          <div class="review-stars" aria-label="5 out of 5 stars">${review.stars}</div>
          <p class="review-text">${review.text}</p>
        </div>
        <div class="review-author">
          <strong>${review.author}</strong>
          <span>${review.service}</span>
        </div>
      </article>
    `
  ).join('');
  // Second copy (aria-hidden) makes the marquee loop seamless.
  reviewsGridEl.innerHTML = `<div class="reviews-track">${cards}<div class="reviews-dup" aria-hidden="true">${cards}</div></div>`;
}

function updateSelectionUI() {
  const items = getSelectedItems();
  const count = items.length;
  const totalMin = items.reduce((sum, item) => sum + item.min, 0);
  const totalMax = items.reduce((sum, item) => sum + item.max, 0);

  // Header counter
  headerBagCount.textContent = String(count);

  // Floating dock
  if (count > 0) {
    selectionDock.hidden = false;
    dockCountEl.textContent = `${count} ${count === 1 ? 'Service' : 'Services'} Selected`;
    dockRangeEl.textContent = `Est. ${formatRange(totalMin, totalMax)}`;
  } else {
    selectionDock.hidden = true;
  }

  // Drawer contents
  if (count === 0) {
    drawerSelectedList.innerHTML = `
      <div class="drawer-empty">
        You haven't selected any services yet. Tap any service from the menu — or send a general inquiry on WhatsApp.
      </div>
    `;
    drawerEstimateBox.hidden = true;
  } else {
    drawerEstimateBox.hidden = false;
    drawerTotalRange.textContent = `Est. ${formatRange(totalMin, totalMax)}`;
    drawerSelectedList.innerHTML = items
      .map(
        (item) => `
          <div class="selected-chip">
            <div>
              <div class="selected-chip-title">${item.name}</div>
              <div class="selected-chip-range">Est. ${formatRange(item.min, item.max)}</div>
            </div>
            <button
              type="button"
              class="chip-remove-btn"
              data-remove-id="${item.id}"
              aria-label="Remove ${item.name}"
            >
              &times;
            </button>
          </div>
        `
      )
      .join('');
  }

  updateWhatsAppLink();
}

function buildWhatsAppMessage() {
  const items = getSelectedItems();
  const totalMin = items.reduce((sum, item) => sum + item.min, 0);
  const totalMax = items.reduce((sum, item) => sum + item.max, 0);

  const name = clientNameInput.value.trim();
  const date = clientDateInput.value;
  const time = clientTimeSelect.value;
  const notes = clientNotesInput.value.trim();

  const lines = [
    `Assalam o Alaikum ${SALON_CONFIG.name} ✨`,
    '',
    'I would like to inquire & book an appointment with the following details:',
  ];

  if (items.length > 0) {
    lines.push('');
    lines.push('*Selected Services:*');
    items.forEach((item, index) => {
      lines.push(`${index + 1}. ${item.name} (Est. ${formatRange(item.min, item.max)})`);
    });
    lines.push('');
    lines.push(`*Estimated Range:* ${formatRange(totalMin, totalMax)}`);
  } else {
    lines.push('');
    lines.push('*Inquiry:* General Appointment / Consultation');
  }

  if (name || date || time || notes) {
    lines.push('');
    lines.push('*Booking Details:*');
    if (name) lines.push(`• Name: ${name}`);
    if (date) lines.push(`• Preferred Date: ${date}`);
    if (time) lines.push(`• Preferred Time: ${time}`);
    if (notes) lines.push(`• Notes: ${notes}`);
  }

  lines.push('');
  lines.push('Please share your exact quote and available slot. Thank you!');

  return lines.join('\n');
}

function updateWhatsAppLink() {
  const message = buildWhatsAppMessage();
  waPreviewText.textContent = message;
  const encoded = encodeURIComponent(message);
  sendWhatsappBtn.href = `https://wa.me/${SALON_CONFIG.whatsappNumber}?text=${encoded}`;
}

/* ==========================================================================
   Interactions & Events
   ========================================================================== */
function toggleSelection(id) {
  const exists = state.selectedIds.includes(id);
  if (exists) {
    state.selectedIds = state.selectedIds.filter((item) => item !== id);
    showToast('Removed from your WhatsApp list');
  } else {
    state.selectedIds = [...state.selectedIds, id];
    showToast('Added to your WhatsApp list');
  }
  saveSelectedIds();
  renderServices();
  renderPackages();
  updateSelectionUI();
}

function openDrawer() {
  bookingDrawer.hidden = false;
  document.body.style.overflow = 'hidden';
  document.body.classList.add('drawer-open');
  updateSelectionUI();
}

function closeDrawer() {
  bookingDrawer.hidden = true;
  document.body.style.overflow = '';
  document.body.classList.remove('drawer-open');
}

let toastTimer = null;
function showToast(message) {
  toastEl.textContent = message;
  toastEl.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 2100);
}

// Category tabs click
categoryTabsEl.addEventListener('click', (event) => {
  const btn = event.target.closest('.cat-tab');
  if (!btn) return;
  state.activeCategory = btn.dataset.category;
  renderCategoryTabs();
  renderServices();
});

// Search filter
searchInputEl.addEventListener('input', (event) => {
  state.searchQuery = event.target.value;
  renderServices();
});

// Service card click & keyboard support
servicesGridEl.addEventListener('click', (event) => {
  const card = event.target.closest('.service-card');
  if (!card) return;
  toggleSelection(card.dataset.serviceId);
});

servicesGridEl.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  const card = event.target.closest('.service-card');
  if (!card) return;
  event.preventDefault();
  toggleSelection(card.dataset.serviceId);
});

// Package select button
packagesGridEl.addEventListener('click', (event) => {
  const btn = event.target.closest('.btn-package-select');
  if (!btn) return;
  toggleSelection(btn.dataset.packageId);
});

// Drawer controls
headerBagBtn.addEventListener('click', openDrawer);
openDrawerBtn.addEventListener('click', openDrawer);
closeDrawerBtn.addEventListener('click', closeDrawer);

bookingDrawer.addEventListener('click', (event) => {
  if (event.target === bookingDrawer) closeDrawer();
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !bookingDrawer.hidden) {
    closeDrawer();
  }
});

// Remove individual chip inside drawer
drawerSelectedList.addEventListener('click', (event) => {
  const btn = event.target.closest('.chip-remove-btn');
  if (!btn) return;
  toggleSelection(btn.dataset.removeId);
});

// Clear all selections
clearAllBtn.addEventListener('click', () => {
  state.selectedIds = [];
  saveSelectedIds();
  renderServices();
  renderPackages();
  updateSelectionUI();
  showToast('Selection cleared');
});

// Copy summary fallback
copySummaryBtn.addEventListener('click', async () => {
  const text = buildWhatsAppMessage();
  try {
    await navigator.clipboard.writeText(text);
    showToast('Booking summary copied!');
  } catch {
    showToast('Could not copy — tap Send on WhatsApp');
  }
});

// Live update preview on form changes
[clientNameInput, clientDateInput, clientTimeSelect, clientNotesInput].forEach((el) => {
  el.addEventListener('input', updateWhatsAppLink);
  el.addEventListener('change', updateWhatsAppLink);
});

// Header scroll styling
window.addEventListener(
  'scroll',
  () => {
    headerEl.classList.toggle('scrolled', window.scrollY > 24);
  },
  { passive: true }
);

// Set minimum date to today for date picker
(function initDateMin() {
  const today = new Date().toISOString().split('T')[0];
  clientDateInput.min = today;
  const yearEl = document.getElementById('footer-year');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());
})();

// Initial Render
renderCategoryTabs();
renderServices();
renderPackages();
renderReviews();
updateSelectionUI();

/* ==========================================================================
   Light / Dark Theme Toggle with Makeup Brush & Subtle Glitter Sweep
   ========================================================================== */
const THEME_STORAGE_KEY = 'noor_salon_theme_v1';
const themeToggleBtn = document.getElementById('theme-toggle-btn');
const themeToggleLabel = document.getElementById('theme-toggle-label');
const brushOverlay = document.getElementById('brush-sweep-overlay');
const sweepSparkles = document.getElementById('sweep-sparkles');
const themeColorMeta = document.querySelector('meta[name="theme-color"]');

function syncThemeUI(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const nextLabel = theme === 'dark' ? 'Light' : 'Dark';
  if (themeToggleLabel) themeToggleLabel.textContent = nextLabel;
  if (themeToggleBtn) {
    themeToggleBtn.setAttribute('aria-label', `Switch to ${nextLabel} Mode`);
  }
  if (themeColorMeta) {
    themeColorMeta.setAttribute('content', theme === 'dark' ? '#140F12' : '#FDFBF7');
  }
}

function spawnGlitterParticles() {
  if (!sweepSparkles) return;
  sweepSparkles.innerHTML = '';
  const count = 26;
  for (let i = 0; i < count; i++) {
    const isStar = i % 3 === 0;
    const el = document.createElement('span');
    el.className = isStar ? 'glitter-star' : 'glitter-dot';
    const left = 4 + (i / count) * 90 + (Math.random() * 5 - 2.5);
    const top = 24 + Math.random() * 48;
    const delay = (i / count) * 0.46;
    if (isStar) {
      el.textContent = '✦';
      el.style.fontSize = `${10 + Math.random() * 8}px`;
    } else {
      const size = 3 + Math.random() * 6;
      el.style.width = `${size}px`;
      el.style.height = `${size}px`;
    }
    el.style.left = `${left}%`;
    el.style.top = `${top}%`;
    el.style.animationDelay = `${delay.toFixed(2)}s`;
    sweepSparkles.appendChild(el);
  }
}

let isSweeping = false;
function toggleThemeWithBrushSweep() {
  if (isSweeping) return;
  const current = document.documentElement.getAttribute('data-theme') || 'light';
  const nextTheme = current === 'dark' ? 'light' : 'dark';

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReduced || !brushOverlay) {
    syncThemeUI(nextTheme);
    try { localStorage.setItem(THEME_STORAGE_KEY, nextTheme); } catch {}
    return;
  }

  isSweeping = true;
  spawnGlitterParticles();
  brushOverlay.classList.remove('active');
  void brushOverlay.offsetWidth; // trigger reflow for clean restart
  brushOverlay.classList.add('active');

  // Switch theme right as the brush glides across the center
  setTimeout(() => {
    syncThemeUI(nextTheme);
    try { localStorage.setItem(THEME_STORAGE_KEY, nextTheme); } catch {}
  }, 260);

  setTimeout(() => {
    brushOverlay.classList.remove('active');
    if (sweepSparkles) sweepSparkles.innerHTML = '';
    isSweeping = false;
  }, 760);
}

if (themeToggleBtn) {
  const initialTheme = document.documentElement.getAttribute('data-theme') || 'light';
  syncThemeUI(initialTheme);
  themeToggleBtn.addEventListener('click', toggleThemeWithBrushSweep);
}

/* ==========================================================================
   Multi-Angle Studio Showcase Switcher
   ========================================================================== */
const sanctuaryMainImg = document.getElementById('sanctuary-main-img');
const sanctuaryAngleLabel = document.getElementById('sanctuary-angle-label');
const studioAngleBtns = document.querySelectorAll('.studio-angle-btn');

if (sanctuaryMainImg && studioAngleBtns.length > 0) {
  studioAngleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextSrc = btn.getAttribute('data-src');
      const nextLabel = btn.getAttribute('data-label');
      const nextAlt = btn.getAttribute('data-alt');
      if (!nextSrc) return;

      studioAngleBtns.forEach((item) => {
        item.classList.remove('is-active');
        item.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');

      sanctuaryMainImg.style.opacity = '0.6';
      sanctuaryMainImg.src = nextSrc;
      if (nextAlt) sanctuaryMainImg.alt = nextAlt;
      if (sanctuaryAngleLabel && nextLabel) sanctuaryAngleLabel.textContent = nextLabel;
      requestAnimationFrame(() => {
        sanctuaryMainImg.style.opacity = '1';
      });
    });
  });
}

/* ==========================================================================
   Mobile Navigation Drawer Toggle
   ========================================================================== */
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileNavDrawer = document.getElementById('mobile-nav-drawer');

if (mobileMenuBtn && mobileNavDrawer) {
  const closeMobileNav = () => {
    mobileNavDrawer.hidden = true;
    mobileMenuBtn.classList.remove('is-open');
    mobileMenuBtn.setAttribute('aria-expanded', 'false');
    mobileMenuBtn.setAttribute('aria-label', 'Open navigation menu');
  };

  mobileMenuBtn.addEventListener('click', () => {
    const isOpen = !mobileNavDrawer.hidden;
    if (isOpen) {
      closeMobileNav();
    } else {
      mobileNavDrawer.hidden = false;
      mobileMenuBtn.classList.add('is-open');
      mobileMenuBtn.setAttribute('aria-expanded', 'true');
      mobileMenuBtn.setAttribute('aria-label', 'Close navigation menu');
    }
  });

  mobileNavDrawer.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', closeMobileNav);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !mobileNavDrawer.hidden) {
      closeMobileNav();
    }
  });

  document.addEventListener('click', (event) => {
    if (
      !mobileNavDrawer.hidden &&
      !mobileNavDrawer.contains(event.target) &&
      !mobileMenuBtn.contains(event.target)
    ) {
      closeMobileNav();
    }
  });
}


