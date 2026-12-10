// Tara Atelier: an invented demi-fine jewellery brand for a demo store. Prices in INR, GST included.
const LOGO = `<svg viewBox="0 0 170 30" role="img" aria-label="Tara Atelier"><circle cx="13" cy="16" r="8.5" fill="none" stroke="#E8C77E" stroke-width="2.4"/><path d="M13 2.5l2.6 4.2h-5.2z" fill="currentColor"/><text x="30" y="22" font-family="Instrument Serif, Georgia, serif" font-size="24" fill="currentColor">Tara <tspan font-style="italic">Atelier</tspan></text></svg>`;

export const BRAND = {
  key: "tara-atelier",
  name: "Tara Atelier",
  logo: LOGO,
  bag: "bag",
  bagLabel: "Bag",
  nav: [["Rings", "shop.html?c=rings"], ["Earrings", "shop.html?c=earrings"], ["Necklaces", "shop.html?c=necklaces"], ["Collections", "index.html#collections"]],
  strip: "Free insured shipping over ₹2,499 · Lifetime re-plating · Free ring resizing within 30 days",
  shopKick: "Demi-fine, made in Jaipur",
  shopTitle: "Gold you can <em>wear every day.</em>",
  shopLede: "18k gold vermeil on recycled 925 silver, set by hand in a ten-person workshop in Jaipur. Hypoallergenic, re-plated free for life, priced so you don't keep it for weddings only.",
  allBlurb: "Ten pieces across four collections.",
  addShort: "Add",
  addLong: "Add to bag",
  browse: "Shop the collections",
  assure: ["18k gold vermeil on 925 silver", "Lifetime re-plating", "30-day returns and resizing"],
  freeShip: 2499,
  shipFee: 149,
  codMax: 10000,
  summaryNote: "Insured shipping in 3 to 5 days, in a recycled cotton pouch and box.",
  thanks: "Thank you",
  thanksLine: "If this were real, your piece would be polished and boxed in Jaipur tomorrow, with a hallmark card and a care cloth.",
  relatedTitle: "Wear it with",
  footLine: "Demi-fine jewellery in 18k gold vermeil, designed in Bengaluru and made by hand in Jaipur.",
  footCols: [
    ["Shop", [["Rings", "shop.html?c=rings"], ["Earrings", "shop.html?c=earrings"], ["Necklaces and bracelets", "shop.html?c=necklaces"], ["Your bag", "cart.html"]]],
    ["Help", [["Ring size guide", "index.html#care"], ["Care and re-plating", "index.html#care"], ["Returns", "index.html#care"]]],
    ["Atelier", [["Jaipur workshop, Bengaluru studio"], ["By appointment, Tue to Sun"], ["+91 98XXX XXXXX"], ["hello@tara.example"]]],
  ],
  legal: "Tara Atelier is a fictional brand made for a design demo. Products, prices and contact details are placeholders. Nothing on this site can be bought.",
};

export const COLLECTIONS = [
  { id: "chand", name: "Chand", line: "Crescents and moonstone, for the evenings.", color: "#C9D4E8" },
  { id: "tara", name: "Tara", line: "Small stars, set close to the skin.", color: "#E8C77E" },
  { id: "lehar", name: "Lehar", line: "Waves you can stack, bend and layer.", color: "#E6A57E" },
  { id: "bindu", name: "Bindu", line: "Pearls and dots. The quietest pieces we make.", color: "#EFE4D2" },
];
export const CATS = [
  { id: "rings", name: "Rings", blurb: "Sized in Indian ring sizes. Free resizing within 30 days." },
  { id: "earrings", name: "Earrings", blurb: "Hypoallergenic posts, light enough to sleep in." },
  { id: "necklaces", name: "Necklaces and bracelets", blurb: "Adjustable chains with an extra ring at 2 cm." },
];

const METAL = { key: "metal", label: "Finish", type: "radio", swatch: true, values: [
  { v: "gold", label: "18k gold vermeil", sw: "linear-gradient(135deg,#f6dc95,#b8862f)", default: true },
  { v: "rose", label: "Rose vermeil", sw: "linear-gradient(135deg,#f3c3a8,#b56b4c)" },
  { v: "silver", label: "Sterling silver", sw: "linear-gradient(135deg,#f2f2f0,#8f9196)", pct: -20 }] };
const SIZES = [6, 8, 10, 12, 14, 16, 18, 20].map((n) => ({ v: String(n), label: `${n} · ${(14.1 + (n - 6) * 0.32).toFixed(1)} mm` }));
const RING = { key: "size", label: "Ring size", short: "Size", type: "select", required: true, help: "Not sure? We resize free within 30 days", values: [{ v: "", label: "Select your size" }, ...SIZES] };
const LEN = { key: "len", label: "Chain length", short: "Length", type: "radio", values: [{ v: "40", label: "40 cm", sub: "Collarbone", default: true }, { v: "45", label: "45 cm", sub: "Just below" }, { v: "50", label: "50 cm", sub: "Layering", add: 400 }] };
const WRIST = { key: "wrist", label: "Wrist size", short: "Wrist", type: "radio", values: [{ v: "s", label: "Small", sub: "15 cm" }, { v: "m", label: "Medium", sub: "16.5 cm", default: true }, { v: "l", label: "Large", sub: "18 cm" }] };
const GIFT = { key: "gift", label: "Make it a gift", type: "check", values: [{ v: "box", label: "Keepsake box and handwritten note", sub: "Velvet-lined, with your message", add: 199 }] };
const care = ["Care", "Store it in the pouch, keep it away from perfume, and take it off to swim. When the gold wears, send it back and we re-plate it free, for life."];

const P = (id, cat, col, name, kind, gem, price, short, opts, extra = {}) => ({
  id, cat, col, name, kind, gem, price, short, kicker: `${COLLECTIONS.find((c) => c.id === col).name} collection`,
  options: [METAL, ...opts, GIFT], rating: extra.rating || [4.8, 60 + (price % 211)],
  details: [["The piece", extra.about || short], ["Materials", [["Metal", "18k gold vermeil, 2.5 microns, on recycled 925 silver"], ["Stone", gem ? gem : "None"], ["Made in", "Jaipur, by hand"], ["Weight", extra.wt || "2 to 4 g"]]], care],
  ...extra,
});

export const PRODUCTS = [
  P("lehar-ring", "rings", "lehar", "Lehar Wave Ring", "ring-wave", "", 3890, "A single wave that sits flat against its neighbours.", [RING], { badge: "Bestseller", rating: [4.9, 418], story: ["Lehar means wave", "We drew this one on the beach at Gokarna and filed it by hand until it sat flat against any other ring."] }),
  P("chand-studs", "earrings", "chand", "Chand Crescent Studs", "studs-moon", "", 2990, "Two thin crescents, polished on the inside curve.", []),
  P("tara-pendant", "necklaces", "tara", "Tara Star Pendant", "pendant-star", "White topaz", 4490, "A five-point star with one white topaz, on a fine cable chain.", [LEN], { badge: "New" }),
  P("bindu-hoops", "earrings", "bindu", "Bindu Pearl Hoops", "hoops-pearl", "Freshwater pearl", 3490, "Small hoops with a single freshwater pearl that moves.", []),
  P("lehar-stack", "rings", "lehar", "Lehar Stack of Three", "ring-stack", "", 5290, "Three slim bands, one wave and two plain, made to be worn together.", [RING], { wt: "5 g" }),
  P("chand-signet", "rings", "chand", "Chand Moonstone Signet", "ring-moon", "Rainbow moonstone", 4290, "A low signet with a cabochon moonstone that glows blue.", [RING]),
  P("bindu-bracelet", "necklaces", "bindu", "Bindu Tennis Bracelet", "bracelet", "White topaz", 6890, "Twenty-four small topaz in rub-over settings. No claws to catch.", [WRIST], { wt: "7 g" }),
  P("tara-constellation", "necklaces", "tara", "Tara Constellation", "necklace-stars", "White topaz", 5690, "Seven tiny stars along the chain, like a monsoon night with gaps.", [LEN], { badge: "Limited" }),
  P("lehar-cuff", "earrings", "lehar", "Lehar Ear Cuff", "cuff", "", 1990, "No piercing needed. Slides on, stays on.", []),
  P("chand-drops", "earrings", "chand", "Chand Moonstone Drops", "drops-moon", "Rainbow moonstone", 3990, "Moonstone drops under a crescent, light enough for all day.", []),
];
