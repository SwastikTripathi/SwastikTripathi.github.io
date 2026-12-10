// Koyla & Kesar: an invented modern Indian restaurant. All names, prices and details are made up for a demo.
export const BRAND = {
  name: "Koyla & Kesar",
  short: "K&K",
  area: "Indiranagar, Bengaluru",
  phone: "+91 98XXX XXXXX",
  email: "tables@koylakesar.example",
  hours: [["Lunch", "Thu to Sun", "12:30 pm to 3:00 pm"], ["Dinner", "Tue to Sun", "7:00 pm to 11:30 pm"], ["Closed", "Monday", "The kitchen rests"]],
};

// the seven courses of the tasting menu, one plate each in the accordion
export const COURSES = [
  { id: "puri", n: "Amuse", title: "Pani puri, chilled", color: "#8fbf4a", price: "Tasting course", tag: "Six shells, cold mint pani, a tamarind pearl.", blurb: "Semolina shells puffed to order, filled with spiced potato and sprouted moong, with jaljeera pani poured at the table from a chilled glass. One bite, all at once.", notes: ["Vegetarian", "Jain on request"] },
  { id: "tandoor", n: "First fire", title: "Paneer from the koyla", color: "#e0682e", price: "₹ 545 à la carte", tag: "Hung curd, kashmiri chilli, charcoal kiss.", blurb: "Malai paneer from a Hosur dairy, marinated overnight and kissed in a charcoal tandoor with onion petals and peppers. Mint chutney and chaat masala on a cold slate.", notes: ["Vegetarian", "Gluten free"] },
  { id: "dal", n: "The long one", title: "Dal Koyla, 48 hours", color: "#c79a3c", price: "₹ 495 à la carte", tag: "Black urad, slow-smoked, finished with cream.", blurb: "Whole urad and rajma that simmer for two days over the embers, then a spoon of white butter at the pass. Served with a butter naan, torn by hand.", notes: ["Vegetarian", "Our signature"] },
  { id: "moilee", n: "From the coast", title: "Meen moilee", color: "#6fb04d", price: "₹ 795 à la carte", tag: "Seer fish, coconut milk, curry leaf.", blurb: "Line-caught seer from Mangaluru, poached in a mild coconut and turmeric moilee, tempered with mustard seed and curry leaf, served on banana leaf.", notes: ["Gluten free", "Contains fish"] },
  { id: "biryani", n: "The handi", title: "Dum biryani", color: "#e8a23a", price: "₹ 725 · serves two", tag: "Sealed in dough, opened at your table.", blurb: "Aged basmati and goat shoulder layered with saffron milk and fried onion, sealed in a copper handi and cooked on dum. We break the crust in front of you.", notes: ["Contains egg", "Vegetarian jackfruit version"] },
  { id: "kulfi", n: "Something cold", title: "Kesar kulfi", color: "#e0577a", price: "₹ 345 à la carte", tag: "Reduced milk, saffron, rose, pistachio.", blurb: "Milk reduced for six hours with Kashmiri saffron, set on a stick, sliced and served over rose syrup with pistachio crumb and a leaf of silver.", notes: ["Vegetarian", "Contains nuts"] },
  { id: "chai", n: "The last word", title: "Cutting chai", color: "#c9875a", price: "On the house", tag: "In a kulhad, with a rusk to dunk.", blurb: "Assam leaf boiled twice with ginger, cardamom and a little jaggery, poured into clay cups from our potter in Channapatna. Every table, every night, our treat.", notes: ["Vegetarian", "Always"] },
];

export const MENU = [
  { h: "Small plates", note: "To share, or not", items: [
    ["Pani puri, chilled", "Six shells, jaljeera pani, tamarind pearl", 325, "v"],
    ["Raw mango bhel", "Puffed rice, green mango, peanut, sev", 295, "v"],
    ["Beetroot tikki", "Hung curd, pickled onion, beet chutney", 345, "v"],
    ["Kola urundai", "Chettinad lamb kofta, curry leaf mayo", 495, ""],
    ["Prawn koliwada", "Crisp Konkan prawns, kokum dip", 625, ""],
  ] },
  { h: "From the koyla", note: "Our charcoal tandoor", items: [
    ["Paneer from the koyla", "Malai paneer, kashmiri chilli, onion petals", 545, "v"],
    ["Tandoori broccoli", "Cheddar and cardamom crust, almond", 425, "v"],
    ["Murgh malai tikka", "Cream cheese, green chilli, mace", 595, ""],
    ["Seekh of the day", "Ask your server, usually lamb", 675, ""],
  ] },
  { h: "Big plates", note: "With rice or bread", items: [
    ["Dal Koyla, 48 hours", "Black urad, rajma, white butter", 495, "v"],
    ["Paneer lababdar", "Tomato, fenugreek, cashew", 525, "v"],
    ["Meen moilee", "Seer fish, coconut milk, curry leaf", 795, ""],
    ["Butter chicken, our way", "Charcoal chicken, smoked makhani", 645, ""],
    ["Laal maas", "Mathania chilli, goat, ghee", 745, ""],
  ] },
  { h: "Rice and breads", note: "", items: [
    ["Dum biryani, goat", "Sealed handi, serves two", 725, ""],
    ["Kathal dum biryani", "Young jackfruit, serves two", 625, "v"],
    ["Butter naan, torn", "", 95, "v"],
    ["Ajwain lachha paratha", "", 110, "v"],
    ["Steamed jeera rice", "", 195, "v"],
  ] },
  { h: "Something sweet", note: "", items: [
    ["Kesar kulfi", "Rose syrup, pistachio, silver leaf", 345, "v"],
    ["Gulab jamun, warm", "With a quenelle of rabri", 295, "v"],
    ["Filter coffee tiramisu", "Chicory, jaggery, cocoa", 365, "v"],
  ] },
  { h: "To drink", note: "Zero proof, house made", items: [
    ["Kokum and soda", "Salted, with a black pepper rim", 225, "v"],
    ["Jamun spritz", "Java plum, lime, tonic", 265, "v"],
    ["Cutting chai", "On the house after dinner", 0, "v"],
  ] },
];

export const TASTING = [
  { name: "The seven courses", price: 2800, note: "Per guest. Every plate in the accordion, in order, about two hours." },
  { name: "Seven courses with pairing", price: 4200, note: "Per guest. Each course with a zero-proof pairing from our bar." },
  { name: "Chef's counter", price: 4900, note: "Per guest. Six seats facing the tandoor, Friday and Saturday only." },
];

export const inr = (n) => (n === 0 ? "On the house" : "₹ " + n.toLocaleString("en-IN"));
