// Saaj Salon: an invented hair, nail and bridal studio for a demo site. Prices in INR, inclusive of GST.
export const BRAND = {
  name: 'Saaj Salon',
  area: 'Koramangala, Bengaluru',
  phone: '+91 98XXX XXXXX',
  hours: [['Tue to Sun', '10 am to 8 pm'], ['Monday', 'Closed, we rest our hands']],
};

// five things, counted on one hand; each one also paints the hand's nails
export const SERVICES = [
  { k: 'Cut and style', v: 'A consultation before the scissors, then a cut built for how your hair falls and how much time your mornings have.', from: 1200, shade: '#c9a27a', shadeName: 'Nude latte' },
  { k: 'Colour', v: 'Global colour, balayage and grey blending with ammonia-free colour, strand tested first, always.', from: 3200, shade: '#7a1f2b', shadeName: 'Oxblood' },
  { k: 'Nails', v: 'Gel, BIAB and hand-painted nail art at a six-seat nail bar. Tools sterilised in an autoclave, files never reused.', from: 900, shade: '#e8507a', shadeName: 'Gulabi' },
  { k: 'Skin and brows', v: 'Threading, brow lamination and calm facials for Bengaluru skin that has met too much traffic.', from: 250, shade: '#d98b5f', shadeName: 'Haldi peach' },
  { k: 'Bridal', v: 'Trials, the wedding morning and every function in between, planned on one sheet with one artist who knows your face.', from: 24999, shade: '#b8222c', shadeName: 'Sindoor red' },
];

// the menu: dealt as cards
export const MENU = [
  { id: 'cut', cat: 'Hair', title: 'Signature cut', tag: 'Consult, wash, cut, blow-dry.', mins: 60, price: 1200, note: 'Senior stylist ₹1,800', blurb: 'Fifteen minutes of talking before any cutting. We look at your parting, your cowlicks and your photos, then cut dry where it helps.', inc: ['Consultation', 'Wash and condition', 'Cut', 'Blow-dry finish'] },
  { id: 'blow', cat: 'Hair', title: 'Blow-dry and styling', tag: 'Waves, sleek or a soft set.', mins: 45, price: 900, note: 'Event updo ₹2,200', blurb: 'For a dinner, a sangeet or a Monday that needs help. Heat protectant always, round brush or tongs, your call.', inc: ['Wash', 'Heat protect', 'Blow-dry or curls', 'Finishing spray'] },
  { id: 'colour', cat: 'Colour', title: 'Global colour', tag: 'One shade, root to tip.', mins: 120, price: 3200, note: 'Long hair +₹1,200', blurb: 'Ammonia-free colour, a patch test 48 hours before, and a gloss at the end so it looks expensive for weeks.', inc: ['Patch and strand test', 'Colour', 'Gloss', 'Blow-dry'] },
  { id: 'balayage', cat: 'Colour', title: 'Balayage', tag: 'Hand-painted, grows out soft.', mins: 210, price: 7500, note: 'Includes toner', blurb: 'Painted freehand in sections so there is no hard regrowth line. Expect one long afternoon and very few touch-ups.', inc: ['Consultation', 'Hand-painted lightening', 'Toner and bond care', 'Cut and style'] },
  { id: 'keratin', cat: 'Treatment', title: 'Smoothening', tag: 'Frizz down for the monsoon.', mins: 180, price: 5500, note: 'Formaldehyde-free', blurb: 'A formaldehyde-free smoothening that keeps movement in your hair. We will tell you honestly if a mask will do instead.', inc: ['Clarifying wash', 'Treatment', 'Flat-iron seal', 'Aftercare kit'] },
  { id: 'gel', cat: 'Nails', title: 'Gel manicure', tag: 'Shape, cuticle care, gel.', mins: 50, price: 900, note: 'Lasts about 3 weeks', blurb: 'Cuticle work, shaping and two coats of gel cured under LED. Pick from ninety shades at the bar.', inc: ['Shape and file', 'Cuticle care', 'Gel colour', 'Cuticle oil'] },
  { id: 'art', cat: 'Nails', title: 'Nail art', tag: 'Hand-painted, per nail.', mins: 30, price: 150, note: 'Per nail, from', blurb: 'Florals, chrome, French tips, tiny mehendi motifs. Bring a picture or let Tanvi improvise.', inc: ['Design chat', 'Hand painting', 'Top coat'] },
  { id: 'pedi', cat: 'Nails', title: 'Spa pedicure', tag: 'Soak, scrub, massage, polish.', mins: 60, price: 1400, note: 'Gel finish +₹400', blurb: 'A warm soak with rock salt, a proper heel scrub and a ten-minute massage. The chair reclines, the tea is free.', inc: ['Soak', 'Scrub and heel care', 'Massage', 'Polish'] },
  { id: 'brows', cat: 'Skin', title: 'Brow lamination', tag: 'Brushed-up brows for 6 weeks.', mins: 45, price: 1800, note: 'Threading ₹250', blurb: 'Lifts and sets brow hairs so they look fuller. Finished with threading and a tint if you want one.', inc: ['Brow mapping', 'Lamination', 'Tint', 'Shape'] },
  { id: 'facial', cat: 'Skin', title: 'Hydrating facial', tag: 'Calm, plump, no harsh peels.', mins: 60, price: 2400, note: 'All skin types', blurb: 'A gentle cleanse, enzyme exfoliation and a hydrating mask. No steam blasts, no squeezing, no sales pitch at the end.', inc: ['Double cleanse', 'Enzyme exfoliation', 'Hydrating mask', 'SPF finish'] },
];

export const SHADES = [
  { name: 'Gulabi', hex: '#e8507a' },
  { name: 'Sindoor red', hex: '#b8222c' },
  { name: 'Oxblood', hex: '#5e1420' },
  { name: 'Nude latte', hex: '#c9a27a' },
  { name: 'Champa', hex: '#f0c14b' },
  { name: 'Peacock', hex: '#0f6b74' },
  { name: 'Lilac haze', hex: '#a98bd6' },
  { name: 'Milk', hex: '#efe6dc' },
];

export const NAILS = [
  ['Classic manicure', '45 min', 600],
  ['Gel manicure', '50 min', 900],
  ['BIAB overlay', '75 min', 1600],
  ['Gel extensions', '120 min', 2800],
  ['Chrome or cat-eye', 'add-on', 300],
  ['Nail art', 'per nail', 150],
  ['Gel removal', '20 min', 300],
  ['Spa pedicure', '60 min', 1400],
];

// stylists: invented first names, no faces (monograms only)
export const TEAM = [
  { n: 'Meher', r: 'Founder, cuts and colour', y: 14, hue: 340, note: 'Trained in Mumbai and Milan. Cuts dry for curls.' },
  { n: 'Tanvi', r: 'Head of the nail bar', y: 9, hue: 14, note: 'Hand-painted art, tiny mehendi motifs, perfect French tips.' },
  { n: 'Arjun', r: 'Senior stylist, men and short hair', y: 11, hue: 200, note: 'Fades, textured crops, beard shaping.' },
  { n: 'Roshni', r: 'Bridal and makeup artist', y: 12, hue: 30, note: 'Airbrush and HD makeup, sarees draped in nine styles.' },
  { n: 'Kavya', r: 'Colourist', y: 7, hue: 280, note: 'Balayage, grey blending, colour correction.' },
  { n: 'Imran', r: 'Skin and brows', y: 8, hue: 160, note: 'Lamination, threading and calm facials.' },
];

// bridal, walked through by two fingers
export const BRIDAL = [
  { when: '8 weeks before', what: 'Consultation and skin plan. We look at your outfits, your jewellery and your skin, then write one sheet for every function.' },
  { when: '4 weeks before', what: 'Full trial. Hair, makeup and nails on your own face, photographed in daylight and in warm light.' },
  { when: '2 weeks before', what: 'Pre-bridal glow: facial, brows, mani-pedi and a hair spa. Nothing new or harsh after this point.' },
  { when: 'Mehendi and haldi', what: 'Soft makeup, flowers in the hair, nails that will survive the haldi.' },
  { when: 'The morning', what: 'Roshni and one assistant arrive at your venue three hours before the muhurat, with a touch-up kit for the day.' },
  { when: 'Reception', what: 'A second look in under an hour: new hair, deeper eyes, same face.' },
];

export const PACKAGES = [
  { name: 'Pre-bridal glow', price: 14999, unit: 'four visits', items: ['Two hydrating facials', 'Brows and threading', 'Gel mani and spa pedi', 'Hair spa and trim'] },
  { name: 'Bridal day', price: 34999, unit: 'at your venue', items: ['Full trial included', 'HD or airbrush makeup', 'Hair, flowers and draping', 'Touch-up kit for the day'], star: true },
  { name: 'Every function', price: 64999, unit: 'four looks', items: ['Mehendi, haldi, wedding, reception', 'Nail art for each look', 'Family makeup at ₹4,500 each', 'One artist throughout'] },
  { name: 'Groom', price: 7999, unit: 'two visits', items: ['Cut, beard and facial', 'Manicure and pedicure', 'Wedding-day styling'] },
];

export const SLOTS = ['10:00', '11:30', '13:00', '14:30', '16:00', '17:30', '19:00'];
