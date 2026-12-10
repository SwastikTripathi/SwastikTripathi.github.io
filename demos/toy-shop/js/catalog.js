// Lattu Toy Works: an invented maker of wooden and paper toys for a demo store. Prices in INR, GST included.
const LOGO = `<svg viewBox="0 0 176 34" role="img" aria-label="Lattu Toy Works"><g transform="translate(15 17)"><path d="M-11 -3 Q0 -9 11 -3 L1.4 13 L0 16 L-1.4 13 Z" fill="#d8432c"/><path d="M-10.4 -2 Q0 -7.5 10.4 -2 L9 0.4 Q0 -4.6 -9 0.4 Z" fill="#efb12f"/><path d="M-6.6 4.4 L6.6 4.4 L5.4 6.4 L-5.4 6.4 Z" fill="#3c8a52"/><rect x="-1.6" y="-14" width="3.2" height="8" rx="1.2" fill="#1d1d2c"/></g><text x="34" y="23" font-family="'Fraunces Variable', Georgia, serif" font-weight="800" font-size="25" letter-spacing="-.6" fill="currentColor">Lattu</text><text x="105" y="21.5" font-family="'JetBrains Mono Variable', monospace" font-weight="700" font-size="8.6" letter-spacing="1.6" fill="currentColor" opacity=".7">TOY</text><text x="105" y="31" font-family="'JetBrains Mono Variable', monospace" font-weight="700" font-size="8.6" letter-spacing="1.6" fill="currentColor" opacity=".7">WORKS</text></svg>`;

export const AGES = [
  { id: "0-1", label: "0 to 12 months", short: "Babies", lo: 0, hi: 1, blurb: "Things to grip, chew and watch. Nothing smaller than a fist, nothing that comes apart." },
  { id: "1-3", label: "1 to 3 years", short: "Toddlers", lo: 1, hi: 3, blurb: "Push, pull, stack and knock down. Chunky parts, round edges, cords kept short." },
  { id: "3-6", label: "3 to 6 years", short: "Little ones", lo: 3, hi: 6, blurb: "First games with rules: spin, count, pretend. Small parts begin to be fine here." },
  { id: "6+", label: "6 years and up", short: "Big kids", lo: 6, hi: 99, blurb: "Make-it-yourself kits and toys that reward practice. Scissors, glue and patience." },
];
export const fitsAge = (p, a) => p.age.from < a.hi && p.age.to > a.lo;

const GIFT = { key: "gift", type: "check", label: "Gift it", values: [{ v: "wrap", label: "Newsprint wrap, twine and a card", sub: "We write your message by hand", add: 49 }] };
const lacq = (def = "red", keys = ["red", "haldi", "neel", "leaf"]) => ({
  key: "colour", type: "radio", label: "Lacquer colour", short: "Colour", swatch: true, noFrom: true,
  values: keys.map((k) => ({ v: k, label: { red: "Sindoor red", haldi: "Haldi yellow", neel: "Neel blue", leaf: "Leaf green", pink: "Gulabi pink", cream: "Ivory", ink: "Kajal black", teal: "Peacock" }[k], sw: SW[k], default: k === def })),
});
const SW = { red: "#d8432c", haldi: "#efb12f", neel: "#2f5fa8", leaf: "#3c8a52", pink: "#ef8fa0", cream: "#f6eedd", ink: "#2a2a3a", teal: "#2f7f78" };
export const SWATCH = SW;

const ship = ["Shipping", "Packed in paper and card, no plastic. Ships from our workshop in 2 working days; 3 to 6 days to most PIN codes."];
const care = (x) => ["Care", x || "Wipe with a damp cloth and dry at once. Do not soak or put in the dishwasher. If the lacquer dulls, rub with a soft cotton cloth and it shines again."];

export const CATS = [
  { id: "wooden", name: "Turned wood", blurb: "Hale wood turned on the lathe and finished with lac and vegetable colours, the way toymakers near Channapatna have done it for generations." },
  { id: "baby", name: "First year", blurb: "Rattles, rings and things to look at. Chewed-on safe, nothing that comes apart, nothing small enough to swallow." },
  { id: "learning", name: "Count and learn", blurb: "Blocks and beads for early numbers and letters. Real wood, so they will be handed down." },
  { id: "paper", name: "Paper and kits", blurb: "Things to fold, glue and fly. Printed on thick recycled card in our workshop." },
];

export const PRODUCTS = [
  {
    id: "lattu", name: "The Classic Lattu", cat: "wooden", price: 349, kicker: "Spinning top · 3+ years", badge: "Bestseller",
    short: "The top we are named after. Turned, banded in lac and tipped with rounded steel.",
    alt: "A red lacquered wooden spinning top with yellow, green and black bands", rating: [4.9, 418],
    look: { bg: "#efe3c9", disc: "#e9b44c", yaw: -0.3 },
    options: [lacq("red"), GIFT],
    age: { from: 3, to: 99, band: "3 years and up", hazard: "The string has a wooden bead at the end and is 60 cm, so it is not for babies. The steel tip is rounded and set 8 mm deep in the wood.", skills: ["Finger strength", "Patience", "Physics, without the lecture"], safe: false },
    details: [["What's in it", [["Wood", "Hale, from a managed plantation"], ["Finish", "Lac with turmeric, indigo and lac-dye colours"], ["Size", "6.5 cm across, 8 cm tall"], ["Includes", "Top and a 60 cm cotton string"]]], care(), ship],
    story: ["From the workshop", "Every lattu is turned in under four minutes by Mahesh, who has been making them since he was fourteen. He still tests each one by spinning it on the bench."],
  },
  {
    id: "engine", name: "Chuk-Chuk Pull-Along Train", cat: "wooden", price: 1299, mrp: 1499, kicker: "Pull-along · 1 to 4 years", badge: "New",
    short: "An engine and one carriage on a short cotton cord. Rattles politely over tiles.",
    alt: "A blue wooden toy engine with red wheels pulling a green carriage", rating: [4.8, 96],
    look: { bg: "#dfe7ee", disc: "#8db7d9", yaw: -0.45 },
    options: [lacq("neel", ["neel", "red", "leaf"]), GIFT],
    age: { from: 1, to: 4, band: "1 to 4 years", hazard: "The pull cord is 28 cm, inside the safe length for under-3s. The cargo balls are glued and pinned, and pass our pull test at 9 kg.", skills: ["Walking confidence", "Cause and effect", "Colour names"], safe: true },
    details: [["What's in it", [["Wood", "Hale and rosewood axles"], ["Finish", "Lac with vegetable colours"], ["Size", "Engine and carriage, 29 cm long together"], ["Cord", "28 cm cotton, wooden toggle"]]], care(), ship],
  },
  {
    id: "rings", name: "Seven-Colour Stacker", cat: "baby", price: 699, kicker: "Stacker · 6 months to 3 years",
    short: "Five chunky rings on a peg, biggest at the bottom. Or not, it is their tower.",
    alt: "A wooden peg with five lacquered rings in red, orange, yellow, green and blue", rating: [4.8, 263],
    look: { bg: "#f2e2dc", disc: "#f2a99b", yaw: 0.2 },
    options: [{ key: "colour", type: "radio", label: "Rings", short: "Rings", swatch: true, noFrom: true, values: [{ v: "rainbow", label: "Rainbow", sw: "conic-gradient(#d8432c 0 20%, #f08a2c 0 40%, #efb12f 0 60%, #3c8a52 0 80%, #2f5fa8 0)", default: true }, { v: "haldi", label: "All haldi", sw: SW.haldi }, { v: "neel", label: "All neel", sw: SW.neel }] }, GIFT],
    age: { from: 0.5, to: 3, band: "6 months to 3 years", hazard: "No small parts. Every ring and the top ball are wider than the small-parts test cylinder. Lac is food-safe, so chewing is fine.", skills: ["Size ordering", "Hand and eye together", "Colour names"], safe: true },
    details: [["What's in it", [["Wood", "Hale"], ["Finish", "Lac with vegetable colours, food-safe"], ["Size", "16 cm tall, base 11 cm"], ["Pieces", "Base with peg, 5 rings, top ball"]]], care(), ship],
  },
  {
    id: "rattle", name: "Ghungroo Ring Rattle", cat: "baby", price: 449, kicker: "Rattle · 3 to 18 months", badge: "Gift favourite",
    short: "Seven turned beads on a ring that never comes apart. Soft clack, no bells inside.",
    alt: "A natural wood ring rattle with coloured beads and a pink handle", rating: [4.9, 341],
    look: { bg: "#f4e6e1", disc: "#ef8fa0", yaw: 0 },
    options: [lacq("pink", ["pink", "neel", "leaf"]), GIFT],
    age: { from: 0.25, to: 1.5, band: "3 to 18 months", hazard: "Beads are turned from the same piece as the ring and cannot come off. Nothing inside to leak out. Check for cracks if it is ever dropped hard.", skills: ["Grasp and let go", "Following a sound", "Teething comfort"], safe: true },
    details: [["What's in it", [["Wood", "Hale, single piece ring"], ["Finish", "Food-safe lac, no varnish"], ["Size", "14 cm long, ring 9 cm"], ["Weight", "62 g"]]], care(), ship],
  },
  {
    id: "horse", name: "Tabletop Rocking Horse", cat: "wooden", price: 899, kicker: "Pretend play · 2 to 6 years",
    short: "A rocker the size of a teapot. Tip its nose and it rocks for a surprisingly long time.",
    alt: "A small ivory rocking horse on red rockers with a blue saddle", rating: [4.7, 118],
    look: { bg: "#e8e5d6", disc: "#cfe0d0", yaw: -0.5 },
    options: [lacq("cream", ["cream", "haldi", "ink"]), GIFT],
    age: { from: 2, to: 6, band: "2 to 6 years", hazard: "The ears and tail are pinned with a wooden dowel. Not a ride-on: it is 14 cm tall and meant for tables and shelves.", skills: ["Pretend play", "Gentle hands", "Balance and rhythm"], safe: true },
    details: [["What's in it", [["Wood", "Hale and teak rockers"], ["Finish", "Lac with vegetable colours"], ["Size", "17 cm long, 14 cm tall"]]], care(), ship],
  },
  {
    id: "auto", name: "Push-Along Auto", cat: "wooden", price: 649, kicker: "Push toy · 18 months to 5 years", badge: "Bengaluru classic",
    short: "Three wheels, a haldi hood and a horn you have to make yourself. Meter not included.",
    alt: "A green and yellow wooden auto rickshaw toy on three wheels", rating: [4.9, 287],
    look: { bg: "#e7ecdc", disc: "#e9b44c", yaw: -0.55 },
    options: [lacq("leaf", ["leaf", "ink", "neel"]), GIFT],
    age: { from: 1.5, to: 5, band: "18 months to 5 years", hazard: "Wheels run on wooden axles that are glued and capped, so nothing comes loose. The mirror rod is round-ended.", skills: ["Crawling and pushing", "Story play", "Road words"], safe: true },
    details: [["What's in it", [["Wood", "Hale, rosewood axles"], ["Finish", "Lac with vegetable colours"], ["Size", "15 cm long, 10 cm tall"]]], care(), ship],
  },
  {
    id: "dolls", name: "Peg Doll Family", cat: "wooden", price: 749, kicker: "Set of 3 · 3+ years",
    short: "Amma, appa and a small one, turned in one afternoon. Fits in a pocket, or a dollhouse.",
    alt: "Three wooden peg dolls in blue, red and green with black lacquered hair", rating: [4.8, 152],
    look: { bg: "#efe0d0", disc: "#d9c6f0", yaw: 0.1 },
    options: [lacq("red", ["red", "teal", "haldi"]), GIFT],
    age: { from: 3, to: 99, band: "3 years and up", hazard: "The smallest doll is 4.5 cm tall, which counts as a small part. Keep away from children under 3.", skills: ["Storytelling", "Naming feelings", "Family play"], safe: false },
    details: [["What's in it", [["Wood", "Hale"], ["Finish", "Lac, hand-painted faces"], ["Sizes", "8 cm, 6.5 cm, 4.5 cm"]]], care(), ship],
  },
  {
    id: "abacus", name: "Ginti Abacus", cat: "learning", price: 999, kicker: "Counting · 3 to 8 years",
    short: "Four rows of five big beads. Counting to twenty first, then tens, then sums.",
    alt: "A wooden abacus with four rows of red, yellow, green and blue beads", rating: [4.7, 89],
    look: { bg: "#ece2cf", disc: "#8db7d9", yaw: -0.2 },
    options: [GIFT],
    age: { from: 3, to: 8, band: "3 to 8 years", hazard: "Beads are 18 mm and the rods are fixed into the frame, so nothing comes off. The base is wide enough not to tip.", skills: ["Counting to 20", "Grouping in fives", "Early addition"], safe: true },
    details: [["What's in it", [["Wood", "Hale frame, steel rods"], ["Finish", "Lac on the beads, natural frame"], ["Size", "22 cm wide, 18 cm tall"], ["Includes", "A printed card of 12 counting games"]]], care(), ship],
  },
  {
    id: "blocks", name: "Akshar Blocks, Set of 12", cat: "learning", price: 1099, kicker: "Blocks · 1 to 5 years",
    short: "Letters on two sides, numbers on top, plain colour where the tower needs it.",
    alt: "Three wooden letter blocks marked A, B and C in red, blue and green", rating: [4.8, 174],
    look: { bg: "#efe6d4", disc: "#f2a99b", yaw: -0.25 },
    options: [{ key: "script", type: "radio", label: "Letters", noFrom: true, values: [{ v: "en", label: "English A to L", default: true }, { v: "en-num", label: "English and numbers" }] }, GIFT],
    age: { from: 1, to: 5, band: "1 to 5 years", hazard: "Each block is 4 cm, well above the small-parts limit. Corners are rounded to a 3 mm radius.", skills: ["Stacking and balance", "First letters", "Counting"], safe: true },
    details: [["What's in it", [["Wood", "Hale"], ["Finish", "Lac sides, printed faces with soy ink"], ["Size", "12 blocks, 4 cm each"], ["Box", "A card tray that doubles as a garage"]]], care(), ship],
  },
  {
    id: "crane", name: "Paper Crane Cot Mobile", cat: "paper", price: 799, kicker: "Mobile · from birth, to look at",
    short: "Five folded cranes on a bamboo hoop. They turn slowly in the fan's breeze.",
    alt: "A folded paper crane in peacock teal hanging from a thread", rating: [4.8, 77],
    look: { bg: "#dfe9e6", disc: "#cfe0d0", yaw: 0.75, hang: true },
    options: [lacq("teal", ["teal", "pink", "neel"]), GIFT],
    age: { from: 0, to: 2, band: "From birth, for looking at", hazard: "Not a toy to hold. Hang it at least 40 cm above the cot and take it down once your baby can sit up or reach it.", skills: ["Following movement", "Settling to sleep", "Colour contrast"], safe: false },
    details: [["What's in it", [["Paper", "Recycled cotton rag paper"], ["Hoop", "Bamboo, 30 cm"], ["Cranes", "Five, folded by hand"], ["Includes", "Ceiling hook and cotton thread"]]], care("Dust with a soft brush. Keep away from water."), ship],
  },
  {
    id: "kite", name: "Make-Your-Own Patang Kit", cat: "paper", price: 299, kicker: "Craft kit · 6+ years",
    short: "Paper, bamboo spars and thread for three kites, with a folding guide in pictures.",
    alt: "A pink and yellow diamond paper kite with a red tail and a thread", rating: [4.6, 64],
    look: { bg: "#f1e6d0", disc: "#8db7d9", yaw: 0.15, hang: true },
    options: [GIFT],
    age: { from: 6, to: 99, band: "6 years and up, with a grown-up", hazard: "Contains small parts and thread. Not for children under 3. Fly away from power lines and roads, and never with glass-coated manja.", skills: ["Following steps", "Cutting and gluing", "Reading the wind"], safe: false },
    details: [["What's in it", [["Paper", "Tissue in three colours"], ["Spars", "6 bamboo sticks"], ["Thread", "Cotton, 20 m on a reel"], ["Makes", "Three kites"]]], care("Store flat and dry."), ship],
  },
  {
    id: "boat", name: "Monsoon Paper Boat Fleet", cat: "paper", price: 249, kicker: "Folding kit · 4+ years",
    short: "Twenty-four wax-coated sheets that actually float through a whole puddle.",
    alt: "A folded paper boat with a yellow sail", rating: [4.7, 133],
    look: { bg: "#dde6ec", disc: "#8db7d9", yaw: -0.4 },
    options: [GIFT],
    age: { from: 4, to: 99, band: "4 years and up", hazard: "Paper only. Stay close to children playing near water, even a puddle.", skills: ["Folding and patience", "Shapes and symmetry", "Racing rules"], safe: true },
    details: [["What's in it", [["Paper", "24 sheets, beeswax coated"], ["Prints", "Six old-newspaper patterns"], ["Includes", "Folding guide in pictures"]]], care("Store flat and dry."), ship],
  },
];

export const BRAND = {
  key: "lattu-toy-works",
  name: "Lattu Toy Works",
  logo: LOGO,
  bag: "toy box",
  bagLabel: "Toy box",
  nav: [["All toys", "shop.html"], ["Turned wood", "shop.html?c=wooden"], ["Paper", "shop.html?c=paper"], ["By age", "index.html#age"], ["Workshop", "index.html#workshop"]],
  strip: "Free shipping over ₹999 · Packed in paper, no plastic · Ships in 2 working days",
  shopKick: "The toy shelf",
  shopTitle: "Turned, lacquered, <em>folded by hand.</em>",
  shopLede: "Twelve toys we make in our workshop outside Bengaluru. Wood toys are turned from hale and coloured with lac; paper toys are printed and cut on our own bench. Each one has an age guide, so you know what it is for.",
  allBlurb: "Every toy, with the age it suits written on the box and on the page.",
  addShort: "Add",
  addLong: "Add to toy box",
  browse: "See all toys",
  assure: ["Lac with vegetable colours", "Small-parts tested", "Free repairs for a year"],
  freeShip: 999,
  shipFee: 79,
  shipWord: "shipping",
  shipLabel: "Shipping",
  codMax: 5000,
  summaryNote: "Packed in paper and card. Ships in 2 working days.",
  thanks: "Thank you",
  thanksLine: "If this were real, Mahesh would be wrapping your toys in newsprint now, and you would get a tracking link in two days.",
  relatedTitle: "Also on the workbench",
  footLine: "A small toy workshop outside Bengaluru. Wooden toys turned and lacquered by hand, paper toys printed and cut on our own bench.",
  footCols: [
    ["Toys", [["Turned wood", "shop.html?c=wooden"], ["First year", "shop.html?c=baby"], ["Count and learn", "shop.html?c=learning"], ["Paper and kits", "shop.html?c=paper"]]],
    ["By age", [["0 to 12 months", "shop.html?age=0-1"], ["1 to 3 years", "shop.html?age=1-3"], ["3 to 6 years", "shop.html?age=3-6"], ["6 years and up", "shop.html?age=6+"]]],
    ["Workshop", [["Near Channapatna, Karnataka"], ["Mon to Sat, 9 am to 6 pm"], ["+91 98XXX XXXXX"], ["Your toy box", "cart.html"]]],
  ],
  legal: "Lattu Toy Works is an invented brand for a demo store. No real orders, payments or deliveries.",
};
