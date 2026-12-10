// Jaali Studio: an invented interior design studio. Every name, project, price and place is a placeholder.
export const STUDIO = {
  name: "Jaali Studio",
  location: "Indiranagar, Bengaluru",
  role: "Interior design for Indian homes",
  headline: "Homes that look like the people in them, and still hold up to monsoon, kids and Diwali.",
  intro: "A team of nine architects, designers and site leads who design and build complete homes: layouts, carpentry, lighting, soft furnishing, the lot. You are walking through one of them, a 3BHK we finished in Whitefield last spring.",
  status: "Taking site visits for January and February",
  phone: "+91 98XXX XXXXX",
  email: "hello@jaalistudio.example",
};

export const SERVICES = [
  { k: "Full home design and build", v: "Layout, modular kitchen, wardrobes, lighting, paint and furniture, delivered by our own site team." },
  { k: "Room refresh", v: "One or two rooms reworked in six weeks, with what you already own reused wherever it earns its place." },
  { k: "Modular kitchens", v: "Measured to the millimetre, BWP ply carcasses, quartz or granite tops, a ten year hardware warranty." },
  { k: "Lighting plans", v: "Layered warm light, dimmable scenes and no bare tube anywhere. Our most loved add-on." },
  { k: "Design only", v: "Drawings, 3D views, a costed bill of quantities and a material board for your own contractor." },
];

// the eight framed rooms in the living room
export const PROJECTS = [
  { id: "whitefield", title: "The Whitefield 3BHK", kind: "Full home", year: "2025", color: "#d9a46a", place: "Whitefield", size: "1,850 sq ft", tagline: "Teak, cane and a lot of light.", blurb: "A young family wanted a home that felt calm after long commutes. We opened the kitchen to the dining room, ran teak slats across the living wall and hid every toy in plain sight.", stack: ["Teak veneer", "Cane", "Kota stone", "Lime plaster"], scene: { wall: "#e8dcc6", floor: "#b98b5c", sofa: "#8a5a3c", accent: "#d9a46a", win: 1 } },
  { id: "jayanagar", title: "A Jayanagar bungalow", kind: "Restoration", year: "2024", color: "#a8b48a", place: "Jayanagar", size: "3,200 sq ft", tagline: "A 1970s house, kept and brought up to date.", blurb: "We kept the red oxide floors and the jaali windows, rewired the whole house, and added a kitchen the grandparents and the grandchildren both use.", stack: ["Red oxide", "Athangudi tiles", "Rosewood", "Brass"], scene: { wall: "#efe4cf", floor: "#9a3a2a", sofa: "#5d6b47", accent: "#a8b48a", jaali: 1 } },
  { id: "koramangala", title: "Studio apartment, Koramangala", kind: "Room refresh", year: "2025", color: "#e07b5a", place: "Koramangala", size: "540 sq ft", tagline: "Bed, desk, kitchen and guests in one room.", blurb: "A fold-down bed, a desk that becomes a dining table and a terracotta wall that makes the small room feel deliberate rather than squeezed.", stack: ["Terracotta paint", "Birch ply", "Linen", "Cork"], scene: { wall: "#d9785a", floor: "#c9a77c", sofa: "#f1e6d2", accent: "#2f4a5a", bed: 1 } },
  { id: "hebbal", title: "Lake-facing flat, Hebbal", kind: "Full home", year: "2024", color: "#6f93a8", place: "Hebbal", size: "2,100 sq ft", tagline: "Blue hour, every evening.", blurb: "Low furniture so the lake runs right through the living room, indigo linen, and a reading corner built into the window bay.", stack: ["Indigo linen", "Oak", "Microcement", "Rattan"], scene: { wall: "#dfe5e6", floor: "#b8a68a", sofa: "#2f4a6a", accent: "#6f93a8", win: 2 } },
  { id: "sarjapur", title: "Villa kitchen, Sarjapur", kind: "Modular kitchen", year: "2025", color: "#c9b06a", place: "Sarjapur Road", size: "320 sq ft kitchen", tagline: "A kitchen for two cooks and a tandoor.", blurb: "A wet and a dry kitchen side by side, an island in honed granite, and a chimney strong enough for proper tadka.", stack: ["Honed granite", "Lacquer", "Brass handles", "Fluted glass"], scene: { wall: "#f0ebe0", floor: "#8b8579", sofa: "#c9b06a", accent: "#4a5a3a", kitchen: 1 } },
  { id: "malleshwaram", title: "Puja room, Malleshwaram", kind: "Room refresh", year: "2023", color: "#d9a03a", place: "Malleshwaram", size: "60 sq ft", tagline: "Small, quiet, carved.", blurb: "A walnut mandir with a CNC-cut jaali door, warm backlight and a marble floor that is easy to wash every morning.", stack: ["Walnut", "Makrana marble", "Brass", "Backlit jaali"], scene: { wall: "#f3e6cc", floor: "#e9e4da", sofa: "#7a4a24", accent: "#d9a03a", jaali: 2 } },
  { id: "frazer", title: "Kids' room, Frazer Town", kind: "Room refresh", year: "2025", color: "#8fbf9a", place: "Frazer Town", size: "160 sq ft", tagline: "Bunk beds and a climbing wall.", blurb: "Two brothers, one room. Bunks with their own reading lights, a pegboard wall that changes with them, and storage at a height they can reach.", stack: ["Pine", "Pegboard", "Cotton dhurrie", "Washable paint"], scene: { wall: "#cfe3d2", floor: "#c9a77c", sofa: "#e0b84a", accent: "#e07b5a", bed: 2 } },
  { id: "hsr", title: "Founder's office, HSR Layout", kind: "Design only", year: "2024", color: "#9a8ab8", place: "HSR Layout", size: "900 sq ft", tagline: "A small office that feels like a home.", blurb: "Drawings and a material board for a twelve-person team: a long shared table, phone booths in fluted glass and a pantry everyone gathers in.", stack: ["Fluted glass", "Ash", "Felt", "Terrazzo"], scene: { wall: "#e6e2ec", floor: "#a89a8a", sofa: "#4a3f6a", accent: "#9a8ab8", desk: 1 } },
];

export const PROCESS = [
  ["Visit", "We come to your home or you come to our studio. An hour, a measuring tape, a lot of questions. Free in Bengaluru."],
  ["Concept", "Layout options, a mood board and a first estimate within ten days. You pay the design fee only if you go ahead."],
  ["Design", "3D views of every room, working drawings, and a material board you can touch at the studio."],
  ["Build", "Our own carpenters and site lead. Weekly photos on WhatsApp and a fixed timeline in the contract."],
  ["Handover", "Deep clean, styling, and a binder with every warranty. We come back at six months to fix anything that moved."],
];

export const PACKAGES = [
  { name: "Consultation", price: "₹ 15,000", unit: "adjusted in your project", what: "Site visit, layout ideas and a costed first estimate" },
  { name: "Room refresh", price: "₹ 3.5 L", unit: "from, per room", what: "Design and execution for one room in six weeks" },
  { name: "2BHK full home", price: "₹ 12 L", unit: "from, all inclusive", what: "Kitchen, wardrobes, lighting, paint and furniture" },
  { name: "3BHK full home", price: "₹ 18 L", unit: "from, all inclusive", what: "Everything in a 2BHK, plus a study or puja room" },
  { name: "Design only", price: "₹ 120", unit: "per sq ft", what: "Drawings, 3D views and a bill of quantities" },
];
