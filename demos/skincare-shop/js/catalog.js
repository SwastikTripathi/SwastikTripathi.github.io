// Kaavi: an invented small-batch skincare brand from Kochi, for a demo store. Prices in INR, GST included.
// Every product carries its own five-colour pool palette: [deep base, then four liquid tones].
const LOGO = `<svg viewBox="0 0 132 34" role="img" aria-label="Kaavi"><defs><linearGradient id="kvg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffb46a"/><stop offset=".55" stop-color="#e4572e"/><stop offset="1" stop-color="#8a3ffc"/></linearGradient></defs><path d="M15 3c5 7 9 11.5 9 17a9 9 0 0 1-18 0c0-5.5 4-10 9-17Z" fill="url(#kvg)"/><path d="M11.5 21.5a4 4 0 0 0 4 3.6" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.6" stroke-linecap="round"/><text x="33" y="26" font-family="Instrument Serif, Georgia, serif" font-size="29" font-style="italic" letter-spacing="-.5" fill="currentColor">kaavi</text></svg>`;

export const BRAND = {
  key: "kaavi-skin",
  name: "Kaavi",
  logo: LOGO,
  bag: "bag",
  bagLabel: "Bag",
  nav: [["Shop", "shop.html"], ["Routine builder", "routine.html"], ["Ingredients", "ingredients.html"], ["Our story", "index.html#story"]],
  strip: "Free shipping over ₹999 · Every batch made in Kochi and dated on the box",
  shopKick: "The full shelf",
  shopTitle: "Nine things, <em>made for humid skin.</em>",
  shopLede: "Light textures that stay put at 85% humidity, built around ingredients our grandmothers used and the actives dermatologists trust. Hover over a bottle and the pool takes its colour.",
  allBlurb: "Nine formulas. We would rather make fewer things well than fill a shelf.",
  addShort: "Add",
  addLong: "Add to bag",
  browse: "Browse the shelf",
  assure: ["Batch dated on the box", "Patch-tested on Indian skin", "Free returns on unopened"],
  freeShip: 999,
  shipFee: 79,
  shipWord: "shipping",
  shipLabel: "Shipping",
  codMax: 3000,
  summaryNote: "Ships from Kochi in 1 to 2 days, in a paper box with no plastic fill.",
  thanks: "Thank you",
  thanksLine: "If this were real, Anju would be packing your order in Kochi right now, with the batch date written on the box by hand.",
  relatedTitle: "Pairs well with",
  footLine: "Small-batch skincare for humid Indian weather, made in Kadavanthra, Kochi. Founded by two sisters who were tired of creams that melted by 11 am.",
  footCols: [
    ["Shop", [["Everything", "shop.html"], ["Cleanse", "shop.html?c=cleanse"], ["Treat", "shop.html?c=treat"], ["Moisturise and protect", "shop.html?c=protect"], ["Your bag", "cart.html"]]],
    ["Learn", [["Routine builder", "routine.html"], ["Ingredients", "ingredients.html"], ["What we leave out", "ingredients.html#out"], ["Our story", "index.html#story"]]],
    ["Studio", [["Kadavanthra, Kochi"], ["Mon to Sat, 10 am to 6 pm"], ["hello@kaavi.example"], ["+91 98XXX XXXXX"]]],
  ],
  legal: "Kaavi is an invented brand. This is a demo store: no products are sold, no payments are taken and nothing you type is sent anywhere.",
};

export const CATS = [
  { id: "cleanse", name: "Cleanse", blurb: "Gentle on the barrier, thorough on sunscreen and city dust." },
  { id: "treat", name: "Treat", blurb: "Serums and masks that do one job each, at percentages we print on the front." },
  { id: "protect", name: "Moisturise and protect", blurb: "Weightless moisture and a sunscreen you will actually reapply." },
  { id: "sets", name: "Sets", blurb: "Full routines in one box, priced lower than buying them one by one." },
];

const size = (base, big, add, d = 0) => ({ key: "size", label: "Size", type: "radio", values: [{ v: base, label: base, default: true }, { v: big, label: big, add, sub: d ? `Saves ${d}%` : "" }] });

export const PRODUCTS = [
  {
    id: "monsoon-gel-cleanser", name: "Monsoon Gel Cleanser", cat: "cleanse", kicker: "Cleanser · Neem and rice water",
    short: "A low-foam gel that lifts sunscreen and sweat without the squeaky feeling.",
    price: 545, rating: [4.7, 412], pack: "pump", colors: ["#cfe8d6", "#7fb79a", "#2f6b52"], liquid: "#d8efe2",
    pal: ["#06140f", "#2fbf8f", "#1f6f9a", "#bfe36a", "#0d3b33"], badge: "Bestseller",
    options: [size("150 ml", "300 ml", 400, 8)],
    hero: "Neem leaf extract, fermented rice water, pH 5.5",
    details: [
      ["What it does", "Cleans off sunscreen, sweat and city grime in one wash. Neem calms, rice water softens, and the pH sits at 5.5 so your skin does not feel tight afterwards."],
      ["How to use", "Morning and night. Two pumps on damp skin, massage for 30 seconds, rinse with lukewarm water."],
      ["Key numbers", [["pH", "5.5"], ["Neem leaf extract", "1%"], ["Rice ferment filtrate", "10%"], ["Fragrance", "None added"]]],
      ["Full ingredients", "Aqua, Oryza Sativa (Rice) Ferment Filtrate, Coco-Glucoside, Glycerin, Sodium Lauroyl Methyl Isethionate, Azadirachta Indica (Neem) Leaf Extract, Panthenol, Allantoin, Xanthan Gum, Citric Acid, Sodium Benzoate, Potassium Sorbate."],
    ],
    story: ["From the studio", "We tested it through one full Kochi monsoon. If it worked on skin that was wet from the moment we stepped outside, it would work anywhere."],
  },
  {
    id: "khus-toner", name: "Khus Water Toner", cat: "cleanse", kicker: "Toner · Vetiver root",
    short: "Steam-distilled vetiver water that cools, calms and preps skin in a single splash.",
    price: 495, rating: [4.6, 238], pack: "tall", colors: ["#d9ead7", "#9cc29a", "#4b6e4a"], liquid: "#e7f2df",
    pal: ["#08120a", "#6fbf5a", "#1d8a7a", "#e7d36a", "#173a22"],
    options: [size("120 ml", "250 ml", 350, 10)],
    hero: "Vetiver root water, glycerin, 2% PHA",
    details: [
      ["What it does", "Khus water cools hot, flushed skin after a commute. A gentle 2% PHA smooths texture over weeks without stinging."],
      ["How to use", "After cleansing, shake a few drops into your palms and press into skin. Or soak a cotton pad if you prefer."],
      ["Key numbers", [["Vetiver root water", "70%"], ["Gluconolactone (PHA)", "2%"], ["Alcohol", "None"]]],
      ["Full ingredients", "Vetiveria Zizanioides Root Water, Aqua, Glycerin, Gluconolactone, Betaine, Sodium PCA, Panthenol, Sodium Benzoate, Calcium Gluconate."],
    ],
    story: ["Where it comes from", "Our vetiver is grown on a single farm near Thrissur and distilled the week it is harvested. You can smell the rain in it."],
  },
  {
    id: "saffron-niacinamide-serum", name: "Kesar 10 Serum", cat: "treat", kicker: "Serum · 10% niacinamide and saffron",
    short: "Fades tan and dark spots while keeping oil in check, with a thread of saffron in every bottle.",
    price: 795, mrp: 895, rating: [4.8, 671], pack: "dropper", colors: ["#f3c28b", "#e07b2e", "#8a3b12"], liquid: "#f6b36a",
    pal: ["#1a0703", "#ff6a1f", "#d9301e", "#ffb347", "#5a1430"], badge: "Most loved",
    options: [size("30 ml", "50 ml", 450, 6)],
    hero: "10% niacinamide, saffron extract, 1% zinc PCA",
    details: [
      ["What it does", "Niacinamide at 10% evens tone and controls shine. Saffron extract adds antioxidant care. Most people see a brighter, more even face in six to eight weeks."],
      ["How to use", "Morning or night, three drops after toner. Follow with moisturiser, and sunscreen in the day."],
      ["Key numbers", [["Niacinamide", "10%"], ["Zinc PCA", "1%"], ["Crocus Sativus (saffron) extract", "0.5%"], ["pH", "5.8"]]],
      ["Full ingredients", "Aqua, Niacinamide, Propanediol, Zinc PCA, Crocus Sativus Flower Extract, Sodium Hyaluronate, Panthenol, Tamarindus Indica Seed Polysaccharide, Ethylhexylglycerin, Phenoxyethanol."],
    ],
    story: ["Why saffron", "Our mother mixed kesar into milk for our faces before every wedding in the family. We kept the ritual and added the science."],
  },
  {
    id: "bakuchiol-night-oil", name: "Raat Night Oil", cat: "treat", kicker: "Face oil · 1% bakuchiol and rose",
    short: "A plant alternative to retinol in a light rose oil that sinks in before your head hits the pillow.",
    price: 1095, rating: [4.7, 289], pack: "dropper", colors: ["#e9b6c3", "#b44a6e", "#5e1b3a"], liquid: "#c75a7a",
    pal: ["#12040d", "#d63a7a", "#6a2cff", "#ff8fa3", "#3a0a3a"], dark: true,
    options: [size("15 ml", "30 ml", 850, 10)],
    hero: "1% bakuchiol, Kannauj rose, squalane",
    details: [
      ["What it does", "Bakuchiol works on fine lines and uneven texture like a gentle retinol, without the peeling, and it is safe to use year-round in our sun."],
      ["How to use", "At night, warm two to three drops between your palms and press over face and neck as the last step."],
      ["Key numbers", [["Bakuchiol", "1%"], ["Squalane", "40%"], ["Rose otto", "0.1%"]]],
      ["Full ingredients", "Squalane, Caprylic/Capric Triglyceride, Simmondsia Chinensis (Jojoba) Seed Oil, Bakuchiol, Rosa Damascena Flower Oil, Tocopherol, Helianthus Annuus Seed Oil."],
    ],
    story: ["The rose", "The rose otto comes from a family distillery in Kannauj that has made attar the same way for four generations."],
  },
  {
    id: "haldi-rice-mask", name: "Haldi Rice Mask", cat: "treat", kicker: "Mask · Turmeric, rice powder, kaolin",
    short: "A ten-minute clay mask that polishes away dullness without a single scratchy bead.",
    price: 645, rating: [4.5, 197], pack: "jar", colors: ["#f5dd8a", "#e0a72a", "#8a5c0c"], liquid: "#f1cf6a",
    pal: ["#140c02", "#ffc21a", "#ff7a1a", "#f4e3a1", "#4a2a06"],
    hero: "Wild turmeric, rice powder, white kaolin",
    details: [
      ["What it does", "Kaolin soaks up excess oil, finely milled rice powder polishes, and wild turmeric (the kind that does not stain) brightens."],
      ["How to use", "Twice a week. Spread a thin layer on clean skin, leave for 10 minutes, rinse with wet fingertips in small circles."],
      ["Key numbers", [["Kaolin", "28%"], ["Rice powder", "8%"], ["Kasturi turmeric", "2%"]]],
      ["Full ingredients", "Aqua, Kaolin, Oryza Sativa (Rice) Powder, Glycerin, Curcuma Aromatica Root Powder, Bentonite, Cetearyl Alcohol, Xanthan Gum, Phenoxyethanol."],
    ],
    story: ["Kasturi, not kitchen", "We use kasturi manjal, wild turmeric. It has the glow of haldi without leaving your face yellow for the next meeting."],
  },
  {
    id: "kokum-gel-cream", name: "Kokum Cloud Cream", cat: "protect", kicker: "Moisturiser · Kokum butter and ceramides",
    short: "A whipped gel-cream that feels like water and holds moisture like a balm.",
    price: 845, rating: [4.8, 503], pack: "jar", colors: ["#f1d6e4", "#a96b8e", "#4f2a44"], liquid: "#f6e6ee",
    pal: ["#0f0612", "#b04ad6", "#ff6f8e", "#6ad0ff", "#2d0d3d"], badge: "New",
    options: [size("50 g", "100 g", 650, 8)],
    hero: "Kokum butter, three ceramides, 3% panthenol",
    details: [
      ["What it does", "Kokum butter is unusually light for a butter, so it repairs a stressed barrier without clogging pores. Ceramides keep the moisture in."],
      ["How to use", "Morning and night, a pea-sized amount after serum. Pat, do not rub."],
      ["Key numbers", [["Kokum butter", "4%"], ["Ceramide complex", "1%"], ["Panthenol", "3%"], ["Comedogenic rating", "Low"]]],
      ["Full ingredients", "Aqua, Glycerin, Garcinia Indica Seed Butter, Squalane, Panthenol, Ceramide NP, Ceramide AP, Ceramide EOP, Cholesterol, Sodium Hyaluronate, Carbomer, Phenoxyethanol."],
    ],
    story: ["From the Konkan", "Kokum butter is pressed from the seed of the same fruit that goes into sol kadhi. Ours comes from a women-run cooperative near Ratnagiri."],
  },
  {
    id: "daylight-spf50", name: "Daylight SPF 50", cat: "protect", kicker: "Sunscreen · SPF 50 PA++++",
    short: "A fluid sunscreen with no white cast on Indian skin tones, and a finish that survives a local train.",
    price: 695, rating: [4.7, 884], pack: "tube", colors: ["#fde3b8", "#f2a33a", "#c25a14"], liquid: "#fff1dc",
    pal: ["#140a04", "#ffb02e", "#ff5d3a", "#ffe08a", "#3a1408"], badge: "Bestseller",
    options: [size("50 ml", "2 x 50 ml", 595, 7)],
    hero: "SPF 50 PA++++, broad spectrum, no white cast",
    details: [
      ["What it does", "Modern UV filters give high UVA and UVB protection in a fluid that dries to a soft matte finish in under a minute. No white cast, no grease."],
      ["How to use", "Last step of your morning routine. Two finger-lengths for face and neck. Reapply every two to three hours outdoors."],
      ["Key numbers", [["SPF", "50"], ["PA rating", "PA++++"], ["Finish", "Soft matte"], ["Sweat resistant", "40 minutes"]]],
      ["Full ingredients", "Aqua, Diisopropyl Sebacate, Ethylhexyl Triazone, Bis-Ethylhexyloxyphenol Methoxyphenyl Triazine, Diethylamino Hydroxybenzoyl Hexyl Benzoate, Glycerin, Niacinamide, Silica, Tocopherol, Phenoxyethanol."],
    ],
    story: ["Why we made it", "Meera refused to launch Kaavi until we had a sunscreen she would wear every day. It took us 31 batches."],
  },
  {
    id: "amla-lip-butter", name: "Amla Lip Butter", cat: "protect", kicker: "Lips · Amla and ghee",
    short: "A soft tinted balm with amla and cow ghee for lips that crack under the AC.",
    price: 345, rating: [4.6, 352], pack: "stick", colors: ["#e8a39a", "#c0564a", "#6e2620"], liquid: "#c0564a",
    pal: ["#140405", "#e0443e", "#ff9a7a", "#9a2a5a", "#3a0a0e"],
    options: [{ key: "shade", label: "Shade", type: "radio", swatch: true, values: [{ v: "clear", label: "Clear", sw: "#e9d6c6", default: true }, { v: "rose", label: "Rose", sw: "#c0564a" }, { v: "berry", label: "Berry", sw: "#7a2440" }] }],
    hero: "Amla extract, cow ghee, beeswax",
    details: [
      ["What it does", "Ghee and shea seal in moisture overnight, amla adds antioxidants, and a whisper of tint evens out lip colour."],
      ["How to use", "As often as you like. Before bed, apply a thick layer as a lip mask."],
      ["Full ingredients", "Butyrospermum Parkii Butter, Cera Alba, Butter Oil (Ghee), Ricinus Communis Seed Oil, Phyllanthus Emblica Fruit Extract, Tocopherol, CI 77491."],
    ],
    story: ["Nani's tip", "A dab of ghee on the lips before sleeping. We only put it in a stick."],
  },
  {
    id: "humid-weather-set", name: "The Humid Weather Set", cat: "sets", kicker: "Set · Four steps, morning and night",
    short: "Cleanser, Kesar 10 Serum, Kokum Cloud Cream and Daylight SPF 50, in one recycled-paper box.",
    price: 2495, mrp: 2880, rating: [4.9, 216], pack: "set", colors: ["#f3c28b", "#e07b2e", "#8a3b12"], liquid: "#f6b36a",
    pal: ["#0d0614", "#ff6a1f", "#2fbf8f", "#b04ad6", "#ffb02e"], badge: "Save ₹385",
    hero: "The full routine, four full sizes",
    details: [
      ["What is inside", [["Monsoon Gel Cleanser", "150 ml"], ["Kesar 10 Serum", "30 ml"], ["Kokum Cloud Cream", "50 g"], ["Daylight SPF 50", "50 ml"]]],
      ["How to use", "Morning: cleanse, serum, cream, sunscreen. Night: cleanse, serum, cream. A card inside walks you through it."],
      ["Good to know", "Lasts about two months with daily use. Comes with a handwritten batch card."],
    ],
    story: ["Start here", "If you are new to us, this is the box we would hand you across the counter."],
  },
];

export const INGREDIENTS = [
  { id: "niacinamide", name: "Niacinamide", from: "Lab-made vitamin B3", pct: "10%", does: "Evens tone, fades tan, keeps oil in check and strengthens the barrier.", in: ["saffron-niacinamide-serum", "daylight-spf50"], pal: ["#120614", "#ff6a1f", "#d63a7a", "#ffd166", "#3a0a2a"] },
  { id: "kokum", name: "Kokum butter", from: "Ratnagiri, Maharashtra", pct: "4%", does: "A light butter that repairs the skin barrier without clogging pores.", in: ["kokum-gel-cream"], pal: ["#0f0612", "#b04ad6", "#ff6f8e", "#6ad0ff", "#2d0d3d"] },
  { id: "vetiver", name: "Vetiver (khus) water", from: "Thrissur, Kerala", pct: "70%", does: "Cools flushed skin, soothes redness and smells of wet earth.", in: ["khus-toner"], pal: ["#08120a", "#6fbf5a", "#1d8a7a", "#e7d36a", "#173a22"] },
  { id: "saffron", name: "Saffron", from: "Pampore, Kashmir", pct: "0.5%", does: "A rich antioxidant that supports a brighter, more even look.", in: ["saffron-niacinamide-serum"], pal: ["#1a0703", "#ff6a1f", "#d9301e", "#ffb347", "#5a1430"] },
  { id: "bakuchiol", name: "Bakuchiol", from: "Babchi seeds", pct: "1%", does: "A plant alternative to retinol for lines and texture, gentle enough for daily use.", in: ["bakuchiol-night-oil"], pal: ["#12040d", "#d63a7a", "#6a2cff", "#ff8fa3", "#3a0a3a"] },
  { id: "neem", name: "Neem", from: "Tamil Nadu", pct: "1%", does: "Calms breakouts and irritation without stripping the skin.", in: ["monsoon-gel-cleanser"], pal: ["#06140f", "#2fbf8f", "#1f6f9a", "#bfe36a", "#0d3b33"] },
  { id: "rice", name: "Fermented rice water", from: "Palakkad paddy", pct: "10%", does: "Softens and smooths, with amino acids that help skin hold water.", in: ["monsoon-gel-cleanser", "haldi-rice-mask"], pal: ["#0a0c14", "#c9d6ff", "#7aa0ff", "#f4e3c1", "#1a2440"] },
  { id: "turmeric", name: "Kasturi turmeric", from: "Erode, Tamil Nadu", pct: "2%", does: "Wild turmeric that brightens and calms without staining your skin yellow.", in: ["haldi-rice-mask"], pal: ["#140c02", "#ffc21a", "#ff7a1a", "#f4e3a1", "#4a2a06"] },
];

export const LEAVE_OUT = ["Added fragrance", "Drying alcohols", "Mineral oil", "Parabens", "Microplastics and scrubby beads", "Animal testing", "Plastic fill in our boxes", "Claims like 'chemical-free'"];

// Routine builder data: skin types and concerns map to steps.
export const SKIN = [
  { id: "oily", name: "Oily", note: "Shiny by noon, pores you can see." },
  { id: "combo", name: "Combination", note: "Oily T-zone, normal or dry cheeks." },
  { id: "dry", name: "Dry", note: "Tight after washing, flaky in the AC." },
  { id: "sensitive", name: "Sensitive", note: "Reacts to new things, flushes easily." },
];
export const CONCERNS = [
  { id: "tan", name: "Tan and dark spots" },
  { id: "acne", name: "Breakouts" },
  { id: "dull", name: "Dullness and texture" },
  { id: "lines", name: "Fine lines" },
  { id: "dehyd", name: "Dehydration" },
];
export function buildRoutine(skin, concerns) {
  const c = new Set(concerns);
  const am = [["Cleanse", "monsoon-gel-cleanser"]];
  const pm = [["Cleanse", "monsoon-gel-cleanser"]];
  if (skin !== "dry" || c.has("dull")) { am.push(["Tone", "khus-toner"]); pm.push(["Tone", "khus-toner"]); }
  if (c.has("tan") || c.has("acne") || skin === "oily" || c.size === 0) am.push(["Treat", "saffron-niacinamide-serum"]);
  am.push(["Moisturise", "kokum-gel-cream"]);
  am.push(["Protect", "daylight-spf50"]);
  if (c.has("lines") || skin === "dry" || c.has("dehyd")) pm.push(["Treat", "bakuchiol-night-oil"]);
  else pm.push(["Treat", "saffron-niacinamide-serum"]);
  pm.push(["Moisturise", "kokum-gel-cream"]);
  const weekly = (c.has("dull") || c.has("acne") || skin === "oily" || skin === "combo") && skin !== "sensitive" ? [["Twice a week", "haldi-rice-mask"]] : [];
  const extra = skin === "dry" || c.has("dehyd") ? [["Lips, any time", "amla-lip-butter"]] : [];
  const notes = [];
  if (skin === "sensitive") notes.push("Patch-test each new product on your inner arm for two nights before using it on your face, and add one product a week.");
  if (c.has("lines")) notes.push("Start the night oil every other night for the first two weeks.");
  if (c.has("tan")) notes.push("Sunscreen does most of the work on tan. Reapply at lunch if you are outdoors.");
  if (c.has("acne")) notes.push("Keep the mask to twice a week even if breakouts tempt you to do more.");
  return { am, pm, weekly: [...weekly, ...extra], notes };
}
