// The offer, copied from Swastik's published client site (grasshopper/portfolio/site/index.html, FAQ from index-a.html).
// Prices, USD values and "ready in" lines are verbatim. Do not change a number here without changing his site.

export const PLANS = [
  {
    id: "website", name: "Business website",
    who: "For clinics, salons, institutes and shops that want more enquiries.",
    items: ["5–7 pages you can edit yourself", "WhatsApp button and enquiry form that reach your phone", "Shows up on Google, linked to your Google Business profile", "Visitor stats, so you see what works"],
    inr: "₹24,999", usd: "$900", ready: "Ready in 7 days",
  },
  {
    id: "whatsapp", name: "WhatsApp assistant",
    who: "For busy businesses that answer the same questions all day.",
    items: ["Answers from your own services, prices and timings", "Books slots while the customer is still keen", "Hands over to you when a person is needed"],
    inr: "₹34,999", usd: "$1,200", monthly: { k: "Then, from", inr: "₹2,999 a month", usd: "$99 a month" }, ready: "Ready in 10 days",
  },
  {
    id: "shop", name: "Online shop",
    who: "For brands and stores that want orders after the shutters come down.",
    items: ["Shopify, WooCommerce or custom", "Up to 100 products added for you", "UPI and card payments through Razorpay or Stripe", "Order alerts on WhatsApp and email"],
    inr: "₹44,999", usd: "$1,800", ready: "Ready in 10–14 days",
  },
  {
    id: "portal", name: "Course portal",
    who: "For coaching institutes and teachers who want their own student portal.",
    items: ["Student logins and batches", "Video lessons, and tests with results", "Online fees and certificates", "Your name on it, with no monthly app fee"],
    inr: "₹69,999", usd: "$2,800", ready: "Ready in 3–4 weeks",
  },
  {
    id: "tool", name: "Business tool",
    who: "For teams running on registers, spreadsheets and WhatsApp groups.",
    items: ["CRM, booking, billing or stock, built around how you work", "Logins for your staff", "Exports for your accountant"],
    inr: "₹79,999", usd: "$3,500", monthly: { k: "Optional, from", inr: "₹2,999 a month", usd: "$99 a month" }, ready: "Ready in 3–6 weeks",
  },
];

// The open-ended card at the end of the plans. No fixed price on purpose.
export const CUSTOM = {
  id: "custom", name: "Tell me what your business needs",
  who: "Custom tools, dashboards, apps and automations, shaped around how your business already works.",
  items: ["Internal tools and dashboards for your team", "Web and mobile apps for your customers", "Automations that join WhatsApp, sheets, payments and email", "You see the final price before any work begins"],
  price: "Quoted after a free call",
};

export const CARE = {
  name: "Care plan", inr: "₹2,999 a month", usd: "$99 a month", what: "hosting, updates and support",
  lines: [
    "Two weeks of fixes are included after launch. After that, the care plan covers up to three hours of changes a month, or I quote each change.",
    "You pay providers directly: a domain is usually around ₹1,000 a year, and hosting for most small sites is free or a few hundred rupees a month. The care plan is optional.",
  ],
};

export const PLANS_INTRO = "Five packages with starting prices, plus one for anything custom. Each one starts from the result you want, not from the technology, and you see the final price before any work begins.";

export const LEAKS_INTRO = "I've audited Bengaluru business websites across clinics, coaching centres, salons, shops and builders, and the same leaks come up again and again. Pick your business to see the usual ones.";

// plan: which package the fix points to; group: which demo room shows a matching concept site
export const LEAKS = [
  { k: "clinic", label: "Clinic or dentist", group: "Clinics & wellness", plan: "whatsapp",
    l: ["Your WhatsApp button leaves out the +91, so on many phones it opens a blank chat. The patient taps, gets nothing, and calls the next clinic on Google.", "Booking means calling during clinic hours, but many people look for a dentist after work. If just 3 a week give up, that's about 12 missed first visits a month.", "Hundreds of 5-star reviews, but no prices anywhere. A patient comparing cleanings books the clinic that shows one."],
    p: "Booking page and WhatsApp assistant", n: ["from ₹34,999", "from $1,200"], t: ["then from ₹2,999 a month · ready in 10 days", "then from $99 a month · ready in 10 days"] },
  { k: "coaching", label: "Coaching institute", group: "Education", plan: "portal",
    l: ["Your 'upcoming batch' dates are months old, so parents assume admissions have closed and enrol elsewhere. One lost student is a whole year's fees.", "There's only a phone number. Parents research at 10 pm; with no form they leave no details, and you never learn they visited.", "Tests and fees run on paper or a rented app you pay for every month, under someone else's name instead of yours."],
    p: "Your own course portal", n: ["from ₹69,999", "from $2,800"], t: ["logins, tests and fees · ready in 3–4 weeks", "logins, tests and fees · ready in 3–4 weeks"] },
  { k: "shop", label: "Shop or D2C brand", group: "Shops / D2C", plan: "shop",
    l: ["Dozens of products say 'out of stock' with no 'tell me when it's back'. Each of those visitors leaves, and most never come back to check.", "Orders arrive as Instagram DMs. One message missed at night is a lost sale, and that customer remembers it.", "There's no UPI checkout, so buyers have to message for payment details, and many drop off at exactly that step."],
    p: "An online shop that takes payments", n: ["from ₹44,999", "from $1,800"], t: ["products added for you · ready in 10–14 days", "products added for you · ready in 10–14 days"] },
  { k: "salon", label: "Salon or spa", group: "Clinics & wellness", plan: "website",
    l: ["Your WhatsApp button greets clients with another business's name, copied from a template. It looks careless at the very moment someone decides to book.", "No price list, so every client has to ask how much a haircut costs, and some simply book the salon that shows it.", "Bookings are phone-only with no reminders. Two ₹1,500 no-shows a week is about ₹12,000 a month in empty chairs."],
    p: "A website with one-tap booking", n: ["from ₹24,999", "from $900"], t: ["ready in 7 days", "ready in 7 days"] },
  { k: "estate", label: "Real estate", group: "Other", plan: "tool",
    l: ["Your 'upcoming projects' page is empty, so buyers assume you have nothing on sale right now.", "Enquiries land in a generic form and then a spreadsheet. Following up two days late on a flat worth lakhs can lose the buyer to the next builder.", "There's no way to book a site visit or get an instant WhatsApp reply, so weekend buyers call three builders and visit whoever answers first."],
    p: "Project pages plus a lead tracker", n: ["from ₹79,999", "from $3,500"], t: ["ready in 3–6 weeks", "ready in 3–6 weeks"] },
];

export const AUDIT = {
  h: "Get a free audit now",
  intro: "Tell me a little about your business. I do every audit myself, personally, and send you one page in plain words: what is losing you customers, and the top fixes to make first.",
  tag: "Free · no obligation",
  steps: [["Audit", "Free, one page: what's losing you customers."], ["Plan", "A 15-minute call, then a written proposal."], ["Build", "A demo link you can try and change."], ["Launch", "Live on your accounts, plus two weeks of fixes."]],
};

export const FAQ = [
  ["Do I own the website and everything in it?", "Yes. The domain, hosting, code and content all sit on accounts in your name. If we stop working together, nothing breaks and nothing is held back."],
  ["What do you need from me?", "Your logo and photos if you have them, your services and prices, two short calls, and accounts you create yourself (domain, hosting, payments). I prepare everything else."],
  ["What does it cost to run afterwards?", "You pay providers directly: a domain is usually around ₹1,000 a year, and hosting for most small sites is free or a few hundred rupees a month. The care plan is optional."],
  ["How do payments work?", "20% to start, 40% when you've seen the working demo, 40% at launch. The price is fixed for the agreed scope; anything new is quoted before it's built."],
  ["What if I need changes later?", "Two weeks of fixes are included after launch. After that, the care plan covers up to three hours of changes a month, or I quote each change."],
  ["Do you work outside Bengaluru?", "Yes, across India and abroad. Calls happen before 8 am or after 8 pm IST, or at another time that suits you."],
];

// "What it means for you" lines from his client site (Jarvis appears there under its working name, Atlas).
export const FOR_YOU = {
  cicada: "Logins, roles, workflows and payments: the skeleton of a course portal or booking system.",
  lightstick: "Reviews drive bookings. AI drafts the replies; you keep the final say.",
  split: "Simple mobile apps that non-technical people actually use.",
  jarvis: "A WhatsApp assistant that answers and books your customers around the clock, with you in control.",
  "search-base": "Automation that does hours of repetitive work every day, and leaves the decisions to you.",
  wmm: "Private apps that turn messy everyday data into something people check daily.",
};

export const EMAIL = "hello.swastiktripathi@gmail.com";
export const LINKS = [["LinkedIn", "https://www.linkedin.com/in/swastik-tripathi"], ["GitHub", "https://github.com/SwastikTripathi"]];

// demo room -> what to suggest in the form
// "Built like this" rows: preferred demos per plan (anything else that fits fills the gaps, see main.js)
export const PLAN_PICKS = { website: ["skin-clinic", "interior-studio", "restaurant"], whatsapp: ["dental-clinic", "salon", "yoga-studio"], shop: ["florist-shop", "skincare-shop", "toy-shop"], portal: ["coaching-centre", "kids-academy", "art-school"], tool: ["saas"] };
export const GROUP_PLAN = { "Clinics & wellness": "website", Education: "website", "Shops / D2C": "shop", Other: "website" };
export const BIZ_TYPES = [["clinic", "Clinic or dentist"], ["coaching", "Coaching or school"], ["shop", "Shop or D2C brand"], ["salon", "Salon, spa or studio"], ["food", "Restaurant or cafe"], ["estate", "Real estate"], ["other", "Something else"]];
export function bizFor(demo) {
  if (/salon|spa|yoga|pilates/i.test(demo.type)) return "salon";
  if (/restaurant|cafe/i.test(demo.type)) return "food";
  return { "Clinics & wellness": "clinic", Education: "coaching", "Shops / D2C": "shop" }[demo.group] || "other";
}
