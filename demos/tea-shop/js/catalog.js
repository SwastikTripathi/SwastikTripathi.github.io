// Ritu Tea Co.: an invented seasonal tea house for a demo store. Prices in INR for 100 g, GST included.
const LOGO = `<svg viewBox="0 0 150 30" role="img" aria-label="Ritu Tea Co."><path d="M14 27C4 21 3 9 14 2c11 7 10 19 0 25z" fill="#5f8a3c"/><path d="M14 25V8" stroke="#fbf6ee" stroke-width="1.8" stroke-linecap="round"/><text x="30" y="21" font-family="Fraunces Variable, Georgia, serif" font-size="21" fill="currentColor" style="font-variation-settings:'SOFT' 100">Ritu <tspan font-style="italic">Tea Co.</tspan></text></svg>`;

export const SEASON = {
  spring: { name: "First Flush", sub: "March to April", line: "The first leaves after winter. Light, floral, gone in six weeks.", col: "#d9577f" },
  summer: { name: "Second Flush", sub: "May to June", line: "Full sun, full body. The muscatel cups the hills are famous for.", col: "#b47b00" },
  autumn: { name: "Autumn Flush", sub: "October to November", line: "Coppery, rounded and a little woody. The harvest's last word.", col: "#c4502a" },
  winter: { name: "Winter Blends", sub: "December to February", line: "Spice, saffron and something warm to hold. Made for the fire.", col: "#4f79a3" },
};

export const BRAND = {
  key: "ritu-tea",
  name: "Ritu Tea Co.",
  logo: LOGO,
  bag: "caddy",
  bagLabel: "Caddy",
  nav: [["Shop all", "shop.html"], ["First Flush", "index.html#spring"], ["Winter Blends", "index.html#winter"], ["Subscribe", "index.html#subscribe"]],
  strip: "Free shipping over ₹999 · Packed within a week of arriving from the garden · Subscribe and save 15%",
  shopKick: "Four seasons, twelve teas",
  shopTitle: "Tea, the way <em>the hills</em> drink it.",
  shopLede: "We buy small lots from family gardens in Darjeeling, Assam, the Nilgiris and Kangra, a season at a time. When a flush is gone, it is gone until next year.",
  allBlurb: "Twelve teas across four seasons. Prices are for 100 g.",
  addShort: "Add",
  addLong: "Add to caddy",
  browse: "Browse the teas",
  assure: ["Packed fresh, nitrogen-sealed", "Brewing card in every tin", "Pause or skip a subscription anytime"],
  freeShip: 999,
  shipFee: 79,
  codMax: 5000,
  summaryNote: "Ships in 1 to 2 days. Subscriptions renew every 4 weeks and can be paused.",
  thanks: "Thank you",
  thanksLine: "If this were real, we would be weighing your tea in Kalimpong tomorrow morning and sealing it the same afternoon.",
  relatedTitle: "From the same season",
  footLine: "A small tea house buying seasonal lots from family gardens across India. Packed in Kalimpong, shipped from Bengaluru.",
  footCols: [
    ["Teas", [["First Flush", "shop.html?c=spring"], ["Second Flush", "shop.html?c=summer"], ["Autumn Flush", "shop.html?c=autumn"], ["Winter Blends", "shop.html?c=winter"]]],
    ["Help", [["Subscriptions", "index.html#subscribe"], ["Brewing guide", "index.html#brew"], ["Your caddy", "cart.html"]]],
    ["Tea room", [["Kalimpong and Bengaluru"], ["Mon to Sat, 10 to 7"], ["+91 98XXX XXXXX"], ["hello@ritutea.example"]]],
  ],
  legal: "Ritu Tea Co. is a fictional brand made for a design demo. Gardens, products, prices and contact details are placeholders. Nothing on this site can be bought.",
};

export const CATS = Object.entries(SEASON).map(([id, s]) => ({ id, name: s.name, blurb: `${s.sub}. ${s.line}` }));

const WEIGHT = { key: "weight", label: "Size", type: "radio", values: [{ v: "50", label: "50 g", sub: "Sampler tin", pct: -42 }, { v: "100", label: "100 g", sub: "About 50 cups", default: true }, { v: "250", label: "250 g", sub: "Refill pouch", pct: 125 }] };
const BUY = { key: "plan", label: "How often", short: "Plan", type: "radio", noFrom: true, values: [
  { v: "once", label: "One-time purchase", default: true },
  { v: "sub4", label: "Subscribe, every 4 weeks", sub: "Save 15%, pause anytime", pct: -15 },
  { v: "sub8", label: "Subscribe, every 8 weeks", sub: "Save 10%, pause anytime", pct: -10 }] };
const OPTS = [WEIGHT, BUY];

const T = (id, season, name, kicker, price, short, tin, liquor, notes, origin, brew, extra = {}) => ({
  id, cat: season, name, kicker, price, short, tin, liquor, options: OPTS,
  rating: extra.rating || [4.7, 80 + (price % 300)],
  details: [
    ["Tasting notes", notes],
    ["Origin and brewing", [["Origin", origin], ["Flush", SEASON[season].name + ", " + SEASON[season].sub], ["Brew", brew], ["Caffeine", extra.caf || "Medium"]]],
    ["Subscriptions", "Subscribe and we send a fresh tin every four or eight weeks. Skip, pause or swap to the next season's tea from your account, any time."],
  ],
  ...extra,
});

export const PRODUCTS = [
  T("first-light", "spring", "First Light", "Darjeeling · First flush", 1150, "Green-gold, floral and bright, picked in the first week of March.", "#f2b8c9", "#e8c15a", "Fresh-cut grass, white flowers and a citrus finish. Best without milk.", "A family garden near Kurseong, 1,800 m", "3 g, 90°C, 3 minutes", { badge: "Just in", story: ["The first leaves", "The bushes sleep through winter. The first shoots in March carry everything they saved, and taste like it."] }),
  T("silver-needle", "spring", "Himalayan Silver Needle", "White tea", 1490, "Only the unopened buds, dried in the sun. Soft as the name.", "#f6e3ea", "#efe0a4", "Honeydew, hay and a long sweet finish.", "Eastern Nepal border gardens", "3 g, 80°C, 4 minutes", { caf: "Low" }),
  T("spring-green", "spring", "Nilgiri Spring Green", "Green tea", 690, "A clean, grassy green from the blue mountains.", "#cfe3b6", "#c9d36a", "Sweet peas, a little seaweed, very smooth.", "Small growers near Coonoor", "2.5 g, 80°C, 2 minutes", { caf: "Low" }),
  T("muscatel-reserve", "summer", "Muscatel Reserve", "Darjeeling · Second flush", 1290, "The famous muscatel cup: ripe grape, warm wood, long finish.", "#f3c768", "#c9781e", "Muscat grape, stone fruit and a gentle dryness.", "A garden above Mirik, 1,600 m", "3 g, 95°C, 4 minutes", { badge: "Bestseller", rating: [4.9, 612] }),
  T("golden-tips", "summer", "Assam Golden Tips", "Assam · Orthodox", 890, "Malty and honeyed, full of golden buds. Takes milk beautifully.", "#e9a93b", "#a8521a", "Malt, cocoa and dark honey.", "Upper Assam, near Dibrugarh", "3 g, 100°C, 4 minutes", { caf: "High" }),
  T("monsoon-breakfast", "summer", "Monsoon Breakfast", "Assam blend · CTC", 490, "A strong morning blend for the kettle and the pan both.", "#d08a3a", "#7a3612", "Brisk, bold and malty. Built for milk and sugar.", "Assam and Dooars", "2.5 g, 100°C, 5 minutes or boiled with milk", { caf: "High", rating: [4.8, 1440] }),
  T("autumn-amber", "autumn", "Autumn Amber", "Darjeeling · Autumnal", 990, "Coppery and rounded, with toasted nuts and a little spice.", "#e58a55", "#b4561f", "Toasted almond, dried apricot, a warm woody end.", "A garden near Kalimpong", "3 g, 95°C, 4 minutes"),
  T("kangra-oolong", "autumn", "Kangra Oolong", "Oolong", 1090, "Half-rolled leaves from Himachal, roasted slow.", "#d47a3a", "#c98a2e", "Baked apple, roasted grain, a mineral finish.", "Kangra valley, Himachal Pradesh", "4 g, 90°C, 3 minutes, steep again", { badge: "Small lot" }),
  T("smoked-pine", "autumn", "Pinewood Smoked", "Black tea · Smoked", 790, "Black tea smoked over pine. A campfire in a cup.", "#9a5a3a", "#5d2a12", "Pine smoke, dried longan, a sweet finish.", "Assam leaf, smoked in Kalimpong", "3 g, 95°C, 4 minutes"),
  T("masala-chai", "winter", "House Masala Chai", "Winter blend", 450, "Assam CTC with green cardamom, ginger, clove and black pepper.", "#a9c3df", "#9a5a2a", "Warm cardamom, a ginger kick, and the pepper at the back of the throat.", "Assam leaf, spices from Kerala", "Boil 2 tsp in half water, half milk for 4 minutes", { badge: "Bestseller", caf: "High", rating: [4.9, 2208], story: ["Our grandmother's ratio", "Two pods of cardamom for every cup, crushed, never ground. The pepper is the part nobody guesses."] }),
  T("kahwa", "winter", "Saffron Kahwa", "Winter blend · Green", 650, "Green tea with saffron, cinnamon, cardamom and almond slivers.", "#cfdbe9", "#d99a2c", "Saffron honey, sweet spice, toasted almond.", "Green leaf with spices from Pampore", "3 g, 85°C, 4 minutes, add honey", { caf: "Low" }),
  T("tulsi-ginger", "winter", "Tulsi Ginger", "Tisane · Caffeine free", 420, "Holy basil, dried ginger and lemongrass. For colds and late nights.", "#b8cbe0", "#c2a24a", "Clove-like tulsi, warm ginger, lemony lift.", "Tulsi from Uttarakhand farms", "2 g, 100°C, 6 minutes", { caf: "None" }),
];
