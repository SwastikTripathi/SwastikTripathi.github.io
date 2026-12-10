// KAAN Audio: an invented headphone brand for a demo store. Prices in INR, GST included.
const LOGO = `<svg viewBox="0 0 118 28" role="img" aria-label="KAAN"><circle cx="14" cy="14" r="11" fill="none" stroke="#FF5A1F" stroke-width="4.2"/><circle cx="14" cy="14" r="3.6" fill="currentColor"/><text x="34" y="21" font-family="Space Grotesk Variable, sans-serif" font-weight="650" font-size="20" letter-spacing="1.5" fill="currentColor">KAAN</text></svg>`;

export const BRAND = {
  key: "kaan-audio",
  name: "KAAN Audio",
  logo: LOGO,
  bag: "bag",
  bagLabel: "Bag",
  nav: [["Headphones", "shop.html?c=over-ear"], ["Earbuds", "shop.html?c=earbuds"], ["Accessories", "shop.html?c=accessories"], ["Inside KAAN One", "index.html#inside"]],
  strip: "Free shipping over ₹2,999 · 7-day home trial · 2-year warranty, serviced in Bengaluru",
  shopKick: "The range",
  shopTitle: "Built to be <em>taken apart.</em>",
  shopLede: "Headphones and earbuds designed and tuned in Bengaluru. Every model has a parts list we publish, screws we let you undo, and spares we keep in stock for five years.",
  allBlurb: "Eight products. Every one of them repairable.",
  addShort: "Add",
  addLong: "Add to bag",
  browse: "Shop headphones",
  assure: ["Ships in 24 hours", "7-day home trial", "2-year warranty"],
  freeShip: 2999,
  shipFee: 99,
  codMax: 15000,
  summaryNote: "Delivered in 2 to 4 days across India.",
  thanks: "Thank you",
  thanksLine: "If this were real, your KAAN would be packed in Bengaluru tonight and on its way tomorrow morning.",
  relatedTitle: "Pairs well with",
  footLine: "Headphones designed, tuned and repaired in Bengaluru. Open the cup, see every part, keep it for a decade.",
  footCols: [
    ["Shop", [["Over-ear", "shop.html?c=over-ear"], ["Earbuds", "shop.html?c=earbuds"], ["Accessories", "shop.html?c=accessories"], ["Your bag", "cart.html"]]],
    ["Support", [["Repairs and spares", "index.html#faq"], ["Warranty", "index.html#faq"], ["Shipping", "index.html#faq"]]],
    ["Studio", [["Indiranagar, Bengaluru"], ["Mon to Sat, 11 to 8"], ["+91 98XXX XXXXX"], ["hello@kaan.example"]]],
  ],
  legal: "KAAN Audio is a fictional brand made for a design demo. Products, prices and contact details are placeholders. Nothing on this site can be bought.",
};

export const CATS = [
  { id: "over-ear", name: "Over-ear", blurb: "Closed-back, noise cancelling, built around a 40 mm driver you can replace with one screwdriver." },
  { id: "earbuds", name: "Earbuds", blurb: "Small, light and tuned with the same target as KAAN One." },
  { id: "accessories", name: "Accessories", blurb: "Cases, cushions and cables. Every spare part, in stock for five years." },
];

const COL = [
  { v: "graphite", label: "Graphite", sw: "#2a2b2f", default: true },
  { v: "chalk", label: "Chalk", sw: "#e4e1da" },
  { v: "ember", label: "Ember", sw: "#ff5a1f" },
];

export const PRODUCTS = [
  {
    id: "kaan-one", cat: "over-ear", name: "KAAN One", kicker: "Over-ear · ANC", badge: "Flagship", price: 24990, mrp: 27990, rating: [4.8, 412],
    short: "Adaptive noise cancelling, 60 hours of battery and a cup you can open.",
    model: "over", options: [{ key: "colour", label: "Colour", type: "radio", swatch: true, values: COL }],
    details: [
      ["Overview", "KAAN One cancels the noise of a Bengaluru commute with eight microphones and a chip that re-tunes the filter 48,000 times a second. Unscrew the cap and every part inside is labelled, from the 40 mm driver to the 760 mAh cell."],
      ["Specifications", [["Driver", "40 mm bio-cellulose, neodymium"], ["Noise cancelling", "Adaptive hybrid, 8 mics"], ["Battery", "60 h ANC off, 40 h on"], ["Charging", "USB-C, 10 min for 6 h"], ["Bluetooth", "5.4, multipoint"], ["Weight", "262 g"]]],
      ["In the box", "KAAN One, hard case, 1.2 m braided USB-C cable, 3.5 mm cable, a T5 screwdriver and a parts card."],
      ["Repair and warranty", "Two years, and we keep every spare for five. Cushions, battery and driver can be swapped at home in under ten minutes."],
    ],
    story: ["Tuned in Indiranagar", "We tuned KAAN One on Old Madras Road at rush hour, then again in a quiet room at 2 a.m. It had to win both."],
  },
  {
    id: "kaan-one-studio", cat: "over-ear", name: "KAAN One Studio", kicker: "Over-ear · Reference", badge: "New", price: 29990, rating: [4.9, 87],
    short: "The flat, honest tuning studios ask for, with a wired lossless mode.",
    model: "studio", options: [{ key: "colour", label: "Colour", type: "radio", swatch: true, values: [{ v: "graphite", label: "Graphite", sw: "#2a2b2f", default: true }, { v: "walnut", label: "Walnut", sw: "#6b4a33" }] }],
    details: [
      ["Overview", "A reference tuning for people who mix and master. Velour cushions, a detachable cable and a USB-C DAC built in, so the phone stays out of the signal path."],
      ["Specifications", [["Driver", "45 mm beryllium-coated"], ["Response", "5 Hz to 40 kHz"], ["Impedance", "32 ohm"], ["Modes", "Wireless, USB-C lossless, 3.5 mm"], ["Weight", "298 g"]]],
      ["In the box", "KAAN One Studio, velour and leather cushion sets, coiled and straight cables, case."],
    ],
  },
  {
    id: "buds-pro", cat: "earbuds", name: "KAAN Buds Pro", kicker: "Earbuds · ANC", badge: "Best seller", price: 12990, rating: [4.7, 1204],
    short: "Noise cancelling earbuds that sit flush and stay put on a run.",
    model: "buds", options: [{ key: "colour", label: "Colour", type: "radio", swatch: true, values: COL }],
    details: [
      ["Overview", "Three mics per bud, a 11 mm driver and a case that charges on any pad. The same tuning target as KAAN One, in 5.1 grams."],
      ["Specifications", [["Driver", "11 mm dynamic"], ["Battery", "8 h buds, 32 h with case"], ["Water", "IPX5"], ["Bluetooth", "5.4, multipoint"], ["Weight", "5.1 g per bud"]]],
      ["In the box", "Buds, case, four tip sizes, USB-C cable."],
    ],
  },
  {
    id: "buds-air", cat: "earbuds", name: "KAAN Buds Air", kicker: "Earbuds · Open fit", price: 6990, rating: [4.5, 640],
    short: "Light, open-fit earbuds for long calls and longer days.",
    model: "air", options: [{ key: "colour", label: "Colour", type: "radio", swatch: true, values: [{ v: "chalk", label: "Chalk", sw: "#e4e1da", default: true }, { v: "graphite", label: "Graphite", sw: "#2a2b2f" }] }],
    details: [
      ["Overview", "No tips, no pressure. Buds Air rest in the ear and keep you aware of the street, with beamforming mics that keep your voice clear on calls."],
      ["Specifications", [["Driver", "12 mm dynamic"], ["Battery", "6 h buds, 28 h with case"], ["Water", "IPX4"], ["Weight", "4.2 g per bud"]]],
    ],
  },
  {
    id: "loop", cat: "earbuds", name: "KAAN Loop", kicker: "Neckband · Sport", price: 3490, rating: [4.4, 2210],
    short: "A neckband that lasts a whole week of runs on one charge.",
    model: "loop", options: [{ key: "colour", label: "Colour", type: "radio", swatch: true, values: [{ v: "ember", label: "Ember", sw: "#ff5a1f", default: true }, { v: "graphite", label: "Graphite", sw: "#2a2b2f" }] }],
    details: [["Overview", "Magnetic buds, a flexible silicone band and 30 hours of play. Ten minutes on the charger gives you a full day."], ["Specifications", [["Driver", "10 mm"], ["Battery", "30 h"], ["Water", "IPX5"]]]],
  },
  {
    id: "case", cat: "accessories", name: "Hard case", kicker: "Accessory", price: 1990,
    short: "A moulded shell case with a pocket for the cables and the screwdriver.",
    model: "case", options: [], views: 2,
    details: [["Overview", "Fits KAAN One and One Studio folded flat. Recycled PET felt inside, a zip that will outlive the headphones."]],
  },
  {
    id: "cushions", cat: "accessories", name: "Cushion set", kicker: "Spare part", price: 1490,
    short: "Memory-foam cushions that twist off and on in ten seconds.",
    model: "cushion", views: 2, options: [{ key: "fit", label: "Material", type: "radio", values: [{ v: "leather", label: "Protein leather", default: true }, { v: "velour", label: "Velour", add: 300 }] }],
    details: [["Overview", "A pair of cushions for KAAN One. Swap them once a year and your headphones feel new again."]],
  },
  {
    id: "cable", cat: "accessories", name: "Braided USB-C cable", kicker: "Accessory", price: 790,
    short: "1.2 m of braided cable with a 240 W rating and a cloth tie.",
    model: "cable", views: 2, options: [{ key: "len", label: "Length", type: "radio", values: [{ v: "1.2", label: "1.2 m", default: true }, { v: "2", label: "2 m", add: 200 }] }],
    details: [["Overview", "Charges KAAN headphones and your laptop. Tested to 25,000 bends."]],
  },
];
