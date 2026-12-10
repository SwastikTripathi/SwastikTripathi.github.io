// Dhora: an invented boutique desert retreat. Every name, price and place detail here is a placeholder.
export const RETREAT = {
  name: "Dhora",
  where: "Thar desert, near Jaisalmer, Rajasthan",
  phone: "+91 98XXX XXXXX",
  email: "stay@dhora.example",
};
export const STAYS = [
  { id: "tent", title: "Dune Tent", color: "#f2c46d", price: 14500, sleeps: "2 guests", size: "45 m²", tag: "Canvas walls, a cotton dhurrie, the whole dune outside.", blurb: "Hand-stitched canvas on a sandstone plinth, a four-poster bed, an open-sky shower and a deck that faces the sunset. Lanterns, not switches, after dark.", feats: ["Open-sky shower", "Sunset deck", "Breakfast included"] },
  { id: "court", title: "Courtyard Room", color: "#e8925a", price: 18000, sleeps: "2 guests", size: "38 m²", tag: "Cool lime walls around a neem tree.", blurb: "Thick lime-plastered walls that stay cool till noon, a jharokha window over the central courtyard and a stone bath carved from one block.", feats: ["Stone bath", "Courtyard view", "Breakfast included"] },
  { id: "haveli", title: "Haveli Suite", color: "#d97a6a", price: 26000, sleeps: "2 to 3 guests", size: "72 m²", tag: "Carved sandstone, a private terrace, a swing.", blurb: "A two-level suite in the restored haveli wing: a sitting room under painted ceilings, a jhoola on the terrace and the best view of the morning light.", feats: ["Private terrace", "Painted ceilings", "Half board"] },
  { id: "pool", title: "Stepwell Pool Villa", color: "#7fb7c9", price: 42000, sleeps: "2 guests", size: "110 m²", tag: "Your own plunge pool, cut like a stepwell.", blurb: "A walled villa built around a private plunge pool with stepped stone sides, shade sails, an outdoor daybed and a butler who knows when to disappear.", feats: ["Private plunge pool", "Butler", "Full board"] },
  { id: "stars", title: "Star Pavilion", color: "#a99ad9", price: 32000, sleeps: "2 guests", size: "60 m²", tag: "A roof that rolls back over your bed.", blurb: "The pavilion at the edge of the dunes, with a retractable roof, a telescope and a night guide on call. On new-moon nights the Milky Way is overhead.", feats: ["Retractable roof", "Telescope", "Half board"] },
  { id: "family", title: "Family Haveli", color: "#9cc47a", price: 58000, sleeps: "up to 6 guests", size: "180 m²", tag: "Three rooms, one courtyard, a kitchen of your own.", blurb: "A self-contained haveli with three bedrooms around a private courtyard, a family kitchen with our cook, and a sand pit the size of a small town.", feats: ["3 bedrooms", "Private cook", "Full board"] },
];
export const EXPERIENCES = [
  ["Sunrise on foot", "A guided walk to the top of the big dune at first light, chai poured from a brass kettle at the crest.", "Included"],
  ["Camel at golden hour", "Two hours across the dunes with Sabir, whose family has kept camels here for four generations.", "₹ 3,200 per guest"],
  ["Dinner on the dunes", "A table, a fire and a thali of Rajasthani food under the open sky. Ker sangri, bajra roti, laal maas.", "₹ 4,800 per guest"],
  ["Manganiyar music", "An evening of desert folk songs in the courtyard, performed by musicians from the next village.", "Fridays, included"],
  ["Hammam and sand scrub", "Warm stone, a desert-sand and rose scrub, and a long oil massage in the hammam.", "₹ 6,500 for 90 minutes"],
  ["Night sky with a guide", "Constellations, planets and the stories the herders tell about them, with our telescope.", "₹ 2,400 per guest"],
];
export const inr = (n) => "₹ " + Math.round(n).toLocaleString("en-IN");
