/* Gallery catalog. Every photo has a short stable id: group letter + 2-letter category + number, e.g. "mbr3" = Mehndi, Bridal, #3.
   Used by /order (photo picker, order links) and the gallery lightbox. Never renumber images already published. */
const GALLERY = [
  { g: 'm', label: 'Mehndi', page: '/mehndi-designs', sid: 'mehndi', cats: [['br', 'bridal', 'Bridal', 8], ['ar', 'arabic', 'Arabic', 8], ['si', 'simple', 'Simple', 8], ['bh', 'back-hand', 'Back hand', 6], ['fe', 'feet', 'Feet', 10]] },
  { g: 'k', label: 'Makeup', page: '/makeup-looks', sid: 'makeup', cats: [['ba', 'barat', 'Barat', 10], ['wa', 'walima', 'Walima', 10], ['mn', 'mehndi-night', 'Mehndi night', 9], ['ni', 'nikkah', 'Nikkah', 10], ['pa', 'party', 'Party', 10]] },
  { g: 'h', label: 'Hair', page: '/hair-work', sid: 'hair', cats: [['co', 'colour', 'Colour', 5], ['ke', 'keratin', 'Keratin', 5], ['ly', 'layers', 'Cuts', 6], ['cu', 'curls', 'Curls', 6], ['br', 'bridal', 'Bridal', 9]] },
  { g: 'b', label: 'Brow shapes', page: '/brow-shapes', sid: 'brows', cats: [['sh', 'shapes', 'Shapes', 5]] },
];

const GALLERY_TITLES = {
  bsh1: 'Natural Soft Arch',
  bsh2: 'Defined High Arch',
  bsh3: 'Straight / Soft Flat',
  bsh4: 'Soft Rounded Arch',
  bsh5: 'Thick & Feathered Clean-Up',
};

/** "mbr3" -> { id, src, label, display: "M-BR-3", url } or null when the id is not in the catalog. */
function galleryPhoto(id) {
  const m = /^([mkhb])([a-z]{2})(\d{1,2})$/.exec(id || '');
  if (!m) return null;
  const grp = GALLERY.find((x) => x.g === m[1]);
  const cat = grp && grp.cats.find((c) => c[0] === m[2]);
  const n = +m[3];
  if (!cat || n < 1 || n > cat[3]) return null;
  const display = `${m[1]}-${m[2]}-${n}`.toUpperCase();
  return {
    id, n, group: grp, cat,
    src: `/assets/gallery/${grp.sid}/${cat[1]}/${n}.webp`,
    label: GALLERY_TITLES[id] || `${cat[2]} ${grp.label.toLowerCase()} #${n}`,
    badge: GALLERY_TITLES[id] || display,
    display,
    url: `${grp.page}#${grp.sid}-${cat[1]}-${n}`,
  };
}

/** Gallery anchor ("mehndi-bridal-3", the figure id on the gallery pages) -> photo id ("mbr3"). */
function galleryIdFromAnchor(anchor) {
  const m = /^(mehndi|makeup|hair|brows)-([a-z-]+)-(\d+)$/.exec(anchor || '');
  const grp = m && GALLERY.find((x) => x.sid === m[1]);
  const cat = grp && grp.cats.find((c) => c[1] === m[2]);
  return cat ? `${grp.g}${cat[0]}${m[3]}` : null;
}
