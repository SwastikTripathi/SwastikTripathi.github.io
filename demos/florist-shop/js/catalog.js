// Gulmohar & Co.: an invented Bengaluru florist for a demo store. Prices in INR, GST included.
const LOGO = `<svg viewBox="0 0 190 30" role="img" aria-label="Gulmohar and Co."><g transform="translate(14 15)" fill="#c8452f"><ellipse ry="6.5" rx="3.6" cy="-5.5"/><ellipse ry="6.5" rx="3.6" cy="-5.5" transform="rotate(72)"/><ellipse ry="6.5" rx="3.6" cy="-5.5" transform="rotate(144)"/><ellipse ry="6.5" rx="3.6" cy="-5.5" transform="rotate(216)"/><ellipse ry="6.5" rx="3.6" cy="-5.5" transform="rotate(288)"/><circle r="3" fill="#e9a93b"/></g><text x="32" y="22" font-family="Instrument Serif, serif" font-size="25" fill="currentColor">Gulmohar <tspan font-style="italic">&amp; Co.</tspan></text></svg>`;

// same-day slots, computed from the visitor's clock
const DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WIN = [[10, 13, "10 am to 1 pm"], [13, 16, "1 to 4 pm"], [16, 19, "4 to 7 pm"], [19, 22, "7 to 10 pm"]];
export function slots(now = new Date()) {
  const h = now.getHours() + now.getMinutes() / 60, out = [];
  const tm = new Date(now); tm.setDate(now.getDate() + 1);
  const fmt = (d) => `${DAY[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()]}`;
  WIN.forEach(([a, , l]) => { if (a - 2 > h) out.push({ v: "today-" + a, label: `Today · ${l}`, sub: fmt(now), day: "today", win: l }); });
  if (h < 21) out.push({ v: "today-mid", label: "Tonight · 11 pm to midnight", sub: "Midnight surprise", add: 250, day: "today", win: "11 pm to midnight" });
  WIN.forEach(([a, , l]) => out.push({ v: "tmrw-" + a, label: `Tomorrow · ${l}`, sub: fmt(tm), day: "tomorrow", win: l }));
  out[0].default = true;
  return out;
}

export const BRAND = {
  key: "gulmohar-co",
  name: "Gulmohar & Co.",
  logo: LOGO,
  bag: "basket",
  bagLabel: "Basket",
  nav: [["Bouquets", "shop.html?c=bouquets"], ["Boxes", "shop.html?c=boxes"], ["Petite", "shop.html?c=petite"], ["Same-day slots", "index.html#slots"]],
  strip: "Order by 4 pm for delivery today across Bengaluru · Free delivery over ₹1,499",
  shopKick: "Today's flowers",
  shopTitle: "Cut this morning, <em>with you by evening.</em>",
  shopLede: "Every bouquet is tied by hand in our Indiranagar studio from flowers that came in from Hosur at 5 a.m. Pick a slot, add a note in your own words, and we do the rest.",
  allBlurb: "Eight arrangements, rewritten every week by what the farms send us.",
  addShort: "Add",
  addLong: "Add to basket",
  browse: "See today's flowers",
  assure: ["Same-day across Bengaluru", "Photo before dispatch", "Fresh for 5 days or we replace"],
  freeShip: 1499,
  shipFee: 149,
  shipWord: "delivery",
  shipLabel: "Delivery",
  codMax: 5000,
  summaryNote: "We send a photo of your bouquet before it leaves.",
  thanks: "Thank you",
  thanksLine: "If this were real, we would be tying your flowers now and would send you a photo before the rider leaves.",
  relatedTitle: "Also blooming today",
  footLine: "A small flower studio in Indiranagar, Bengaluru. Hand-tied bouquets from farms around Hosur, delivered the same day.",
  footCols: [
    ["Flowers", [["Bouquets", "shop.html?c=bouquets"], ["Boxes", "shop.html?c=boxes"], ["Petite", "shop.html?c=petite"], ["Your basket", "cart.html"]]],
    ["Help", [["Delivery slots", "index.html#slots"], ["Flower care", "index.html#care"], ["Corporate gifting", "index.html#care"]]],
    ["Studio", [["Indiranagar, Bengaluru"], ["Every day, 8 am to 10 pm"], ["+91 98XXX XXXXX"], ["hello@gulmohar.example"]]],
  ],
  legal: "Gulmohar & Co. is a fictional florist made for a design demo. Products, prices and contact details are placeholders. Nothing on this site can be ordered.",
};

export const CATS = [
  { id: "bouquets", name: "Bouquets", blurb: "Hand-tied in kraft and cotton paper, with a water pouch that keeps them fresh for the ride." },
  { id: "boxes", name: "Boxes", blurb: "Arranged in a round hat box on wet foam-free moss. No vase needed." },
  { id: "petite", name: "Petite", blurb: "Small posies for small reasons. Under a thousand rupees." },
];

const SIZE = { key: "size", label: "Size", type: "radio", values: [{ v: "classic", label: "Classic", sub: "12 to 15 stems", default: true }, { v: "grand", label: "Grand", sub: "22 to 25 stems", add: 700 }] };
const SLOT = () => ({ key: "slot", noFrom: true, label: "Delivery slot", short: "Delivery", type: "radio", help: "Bengaluru only", values: slots() });
const ADDON = { key: "addons", label: "Add something", type: "check", values: [
  { v: "choc", label: "Handmade chocolates", sub: "Six, from a small Jayanagar kitchen", add: 450 },
  { v: "vase", label: "Glass bud vase", sub: "Mouth-blown, 18 cm", add: 550 },
  { v: "candle", label: "Vetiver candle", sub: "40 hours, soy wax", add: 650 }] };
const NOTE = { key: "note", label: "Your note", short: "Note", type: "text", max: 160, help: "Handwritten on a cotton card, free", placeholder: "Happy birthday, Amma. Sorry I can't be there today." };
const opts = (size = true) => [...(size ? [SIZE] : []), SLOT(), ADDON, NOTE];
const care = ["Flower care", "Trim the stems at an angle, change the water every two days and keep them away from the fruit bowl. Most stems last five to seven days."];

export const PRODUCTS = [
  { id: "gulmohar", cat: "bouquets", name: "The Gulmohar", kicker: "Bouquet · Bestseller", badge: "Bestseller", price: 1850, rating: [4.9, 640],
    short: "Coral poppies and madder ranunculus, the colour of May in Bengaluru.", mix: ["poppy:coral", "ranunculus:madder", "poppy:madder", "ranunculus:coral", "daisy:butter", "sprig"], paper: "kraft",
    options: opts(), details: [["What's inside", "Coral poppies, madder and coral ranunculus, butter daisies and eucalyptus, wrapped in kraft paper with a cotton ribbon."], care],
    story: ["Named for the tree", "When the gulmohar blooms on 100 Feet Road, the whole street turns this colour. We wanted a bouquet that did the same to a room."] },
  { id: "monsoon-lilac", cat: "bouquets", name: "Monsoon Lilac", kicker: "Bouquet", price: 1650, rating: [4.8, 212],
    short: "Lilac cosmos and indigo anemones, cool as the first rain.", mix: ["cosmos:lilac", "anemone:indigo", "cosmos:lilac", "anemone:ivory", "blossom:lilac", "sprig"], paper: "blue",
    options: opts(), details: [["What's inside", "Lilac cosmos, indigo and ivory anemones, sweet pea blossom and silver dollar eucalyptus."], care] },
  { id: "ivory-mornings", cat: "bouquets", name: "Ivory Mornings", kicker: "Bouquet", price: 1450, rating: [4.7, 388],
    short: "Daisies, butter ranunculus and white blossom. Quiet and bright.", mix: ["daisy:ivory", "ranunculus:butter", "daisy:ivory", "blossom:ivory", "daisy:butter", "sprig"], paper: "cream",
    options: opts(), details: [["What's inside", "Ivory daisies, butter ranunculus, white blossom and fern, in cream cotton paper."], care] },
  { id: "blush-hour", cat: "bouquets", name: "Blush Hour", kicker: "Bouquet · Grand", badge: "New", price: 2250, rating: [4.9, 96],
    short: "An armful of blush blossom and pink ranunculus for the big days.", mix: ["blossom:blush", "ranunculus:blush", "cosmos:blush", "ranunculus:madder", "blossom:ivory", "sprig", "berries"], paper: "pink",
    options: opts(), details: [["What's inside", "Blush blossom, pink and madder ranunculus, cosmos, berries and eucalyptus in rose paper."], care] },
  { id: "saffron-sunday", cat: "bouquets", name: "Saffron Sunday", kicker: "Bouquet", price: 1250, rating: [4.6, 174],
    short: "Saffron poppies and yellow daisies for a lazy Sunday table.", mix: ["poppy:saffron", "daisy:butter", "poppy:saffron", "ranunculus:butter", "sprig"], paper: "kraft",
    options: opts(), details: [["What's inside", "Saffron poppies, yellow daisies and ranunculus with fresh fern."], care] },
  { id: "plum-berries", cat: "bouquets", name: "Plum & Berries", kicker: "Bouquet", price: 1950, rating: [4.8, 61],
    short: "Deep plum cosmos, madder poppies and wild berries. Moody, in a good way.", mix: ["cosmos:plum", "poppy:madder", "anemone:indigo", "cosmos:plum", "berries", "sprig", "berries"], paper: "dark",
    options: opts(), details: [["What's inside", "Plum cosmos, madder poppies, indigo anemones and wild berries in charcoal paper."], care] },
  { id: "hatbox", cat: "boxes", name: "The Hat Box", kicker: "Box arrangement", badge: "Gift", price: 3450, rating: [4.9, 143],
    short: "A round box packed with blooms. Opens like a present, stays like a vase.", mix: ["ranunculus:blush", "poppy:coral", "daisy:ivory", "cosmos:lilac", "ranunculus:butter", "blossom:blush"], paper: "box",
    options: opts(false), details: [["What's inside", "Around 30 stems arranged in a round linen-wrapped box on moss. Top up with a little water every day."], care] },
  { id: "petite-posy", cat: "petite", name: "Petite Posy", kicker: "Petite", price: 799, rating: [4.7, 902],
    short: "A small hand-tied posy for desks, bedside tables and small sorrys.", mix: ["daisy:ivory", "cosmos:blush", "blossom:blush", "sprig"], paper: "cream", small: true,
    options: opts(false), details: [["What's inside", "Seven to nine stems of the day's prettiest, tied with cotton thread."], care] },
];
