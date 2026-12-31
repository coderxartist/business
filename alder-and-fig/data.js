/* ==========================================================================
   Alder & Fig — Curated Content & Menu Data
   ========================================================================== */

const MENU_CATEGORIES = [
  { id: "morning", label: "Morning & Coffee" },
  { id: "bakery", label: "Bakery" },
  { id: "allday", label: "All-Day Kitchen" },
  { id: "evening", label: "Evening Plates" },
  { id: "drinks", label: "Cellar & Drinks" },
];

const MENU_ITEMS = [
  // Morning & Coffee
  {
    id: "m-oat-latte",
    category: "morning",
    name: "Brown Sugar Oat Flat White",
    price: 6.25,
    desc: "Double ristretto of our Hawthorne house blend, muscovado syrup, velvety steamed oat milk.",
    tags: ["Chef's Pick", "VG"],
    image: "assets/images/pour-latte.jpg",
  },
  {
    id: "m-cortado",
    category: "morning",
    name: "Single-Origin Cortado",
    price: 4.75,
    desc: "Equal parts Ethiopia Yirgacheffe espresso and silky micro-foamed milk. Notes of bergamot & cocoa.",
    tags: ["V", "GF"],
    image: "assets/images/espresso-pull.jpg",
  },
  {
    id: "m-pourover",
    category: "morning",
    name: "Hand-Poured V60 Filter",
    price: 5.50,
    desc: "Rotating washed and honey-processed single-origin lots brewed to order in stoneware.",
    tags: ["VG", "GF"],
  },
  {
    id: "m-cardamom-tonic",
    category: "morning",
    name: "Cardamom Espresso Tonic",
    price: 6.50,
    desc: "Chilled double espresso layered over botanical tonic, cracked green cardamom, and expressed orange peel.",
    tags: ["Chef's Pick", "VG", "GF"],
  },
  {
    id: "m-matcha",
    category: "morning",
    name: "Ceremonial Uji Matcha",
    price: 6.00,
    desc: "First-harvest stone-ground matcha whisked to order, finished warm or over clear cube ice.",
    tags: ["V", "GF"],
  },
  {
    id: "m-chai",
    category: "morning",
    name: "Smoked Maple House Chai",
    price: 5.75,
    desc: "Black tea steeped 12 hours with ginger root, star anise, clove, and Vermont barrel-aged maple.",
    tags: ["V", "GF"],
  },

  // Bakery
  {
    id: "b-fig-tartine",
    category: "bakery",
    name: "Black Fig & Ricotta Tartine",
    price: 13.50,
    desc: "Charred country sourdough, whipped lemon ricotta, roasted black mission figs, thyme, wildflower honey.",
    tags: ["Chef's Pick", "V"],
    image: "assets/images/bakery-spread.jpg",
  },
  {
    id: "b-croissant",
    category: "bakery",
    name: "Cultured Butter Croissant",
    price: 5.25,
    desc: "Three-day laminated French pastry using grass-fed Tillamook cultured butter. Baked hourly till noon.",
    tags: ["V"],
  },
  {
    id: "b-cardamom-knot",
    category: "bakery",
    name: "Swedish Cardamom Knot",
    price: 5.50,
    desc: "Twisted brioche dough brushed with brown butter glaze and freshly mortar-crushed cardamom pods.",
    tags: ["Chef's Pick", "V"],
  },
  {
    id: "b-pistachio",
    category: "bakery",
    name: "Pistachio Rose Croissant",
    price: 6.75,
    desc: "Twice-baked croissant filled with toasted Sicilian pistachio frangipane and orange blossom syrup.",
    tags: ["V"],
  },
  {
    id: "b-sourdough",
    category: "bakery",
    name: "Country Hearth Boule (Whole)",
    price: 10.00,
    desc: "48-hour cold-fermented organic red fife & heirloom wheat loaf with blistered mahogany crust.",
    tags: ["VG"],
  },
  {
    id: "b-galette",
    category: "bakery",
    name: "Heirloom Tomato Galette",
    price: 9.50,
    desc: "Flaky buckwheat crust layered with herbed goat cheese, caramelized shallots, and blistered tomatoes.",
    tags: ["V"],
  },

  // All-Day Kitchen
  {
    id: "a-pappardelle",
    category: "allday",
    name: "Sage Butter Pappardelle",
    price: 22.00,
    desc: "Hand-cut egg ribbon pasta, roasted delicata squash, toasted Oregon hazelnuts, crispy sage, aged pecorino.",
    tags: ["Chef's Pick", "V"],
    image: "assets/images/artisan-pasta.jpg",
  },
  {
    id: "a-soft-egg",
    category: "allday",
    name: "Soft-Scrambled Herbs & Trout Roe",
    price: 17.50,
    desc: "Pasture-raised folded eggs, crème fraîche, snipped chives, pickled shallot, and buttered country toast.",
    tags: ["Chef's Pick"],
  },
  {
    id: "a-grain-bowl",
    category: "allday",
    name: "Charred Market Grain Bowl",
    price: 16.50,
    desc: "Warm farro, roasted honeynut squash, crisp kale, avocado, tahini-preserved lemon dressing, dukkah.",
    tags: ["VG"],
  },
  {
    id: "a-avocado",
    category: "allday",
    name: "Smashed Avocado & Chili Crunch",
    price: 14.50,
    desc: "Heirloom sourdough, citrus-dressed Hass avocado, shaved radish, sesame chili oil, flaky Maldon salt.",
    tags: ["VG"],
  },
  {
    id: "a-chicken-sando",
    category: "allday",
    name: "Wood-Roasted Chicken Tartine",
    price: 18.00,
    desc: "Herb-brined chicken breast, fennel slaw, tarragon aioli, pickled mustard seed on toasted ciabatta.",
    tags: [],
  },
  {
    id: "a-granola",
    category: "allday",
    name: "Tahini Honey Granola & Pear",
    price: 12.00,
    desc: "House-baked oat & buckwheat clusters, poached Bartlett pear, sheep’s milk yogurt, pomegranate.",
    tags: ["V", "GF"],
  },

  // Evening Plates
  {
    id: "e-mushrooms",
    category: "evening",
    name: "Charred Wild Mushrooms & Polenta",
    price: 24.00,
    desc: "Foraged chanterelles and maitake seared over wood embers, creamy heirloom corn polenta, herb oil.",
    tags: ["Chef's Pick", "V", "GF"],
    image: "assets/images/evening-table.jpg",
  },
  {
    id: "e-halibut",
    category: "evening",
    name: "Pan-Seared Pacific Halibut",
    price: 32.00,
    desc: "Crisp-skinned local halibut, charred leek purée, Meyer lemon caper butter, braised gigante beans.",
    tags: ["GF"],
  },
  {
    id: "e-burrata",
    category: "evening",
    name: "Smoked Burrata & Grilled Grapes",
    price: 17.00,
    desc: "Creamy Pugliese burrata, blistered red grapes, aged saba, rosemary sea-salt focaccia.",
    tags: ["V"],
  },
  {
    id: "e-bavette",
    category: "evening",
    name: "Hearth-Fired Bavette Steak",
    price: 34.00,
    desc: "Grass-fed Oregon beef, smoked bone-marrow jus, salsa verde, crispy fingerling potatoes.",
    tags: ["Chef's Pick", "GF"],
  },
  {
    id: "e-cauliflower",
    category: "evening",
    name: "Whole Roasted Harissa Cauliflower",
    price: 20.00,
    desc: "Caramelized florets over whipped almond ajo blanco, golden raisins, mint, toasted pine nuts.",
    tags: ["VG", "GF"],
  },
  {
    id: "e-tiramisu",
    category: "evening",
    name: "Roastery Espresso Tiramisu",
    price: 11.50,
    desc: "House-baked savoiardi soaked in cold brew and amaro, airy mascarpone cream, dark Valrhona cocoa.",
    tags: ["Chef's Pick", "V"],
  },

  // Cellar & Drinks
  {
    id: "d-amber-wine",
    category: "drinks",
    name: "Willamette Skin-Contact Pinot Gris",
    price: 14.00,
    desc: "Unfiltered amber wine with apricot skin, dried chamomile, bright mineral finish. (Glass 5 oz)",
    tags: ["Chef's Pick", "VG", "GF"],
  },
  {
    id: "d-gamay",
    category: "drinks",
    name: "Chilled Beaujolais-Style Gamay",
    price: 13.50,
    desc: "Lively wild strawberry, cracked white pepper, and silky tannin—served cellar cool. (Glass 5 oz)",
    tags: ["VG", "GF"],
  },
  {
    id: "d-spritz",
    category: "drinks",
    name: "Fig Leaf Negroni Spritz",
    price: 15.00,
    desc: "Small-batch gin infused with toasted fig leaf, bitter aperitivo, dry prosecco, rosemary sprig.",
    tags: ["Chef's Pick", "VG", "GF"],
  },
  {
    id: "d-na-yuzu",
    category: "drinks",
    name: "Yuzu & Smoked Thyme Highball (0%)",
    price: 9.00,
    desc: "Bright Japanese yuzu juice, non-alcoholic botanical distillate, sparkling mineral water.",
    tags: ["VG", "GF"],
  },
];

const RITUALS = {
  morning: {
    image: "assets/images/espresso-pull.jpg",
    tag: "Served at the Espresso Bar",
    text: "Currently pouring: Ethiopia Yirgacheffe & Colombia Huila.",
  },
  bake: {
    image: "assets/images/artisan-pasta.jpg",
    tag: "Wood-Fired Kitchen · 11:30 AM – 4:00 PM",
    text: "Seasonal hand-cut pappardelle & blistered hearth tartines.",
  },
  evening: {
    image: "assets/images/evening-table.jpg",
    tag: "Evening Wine Bar · Thu – Sun",
    text: "Beeswax candles, curated vinyl sets, and small-grower amber wines.",
  },
};

const GALLERY_ITEMS = [
  {
    src: "assets/images/hero-cafe.jpg",
    category: "The Dining Room",
    caption: "Golden hour light across our travertine espresso counter and walnut tables",
  },
  {
    src: "assets/images/evening-table.jpg",
    category: "Evening Dining",
    caption: "Charred wild mushrooms over creamy polenta with natural amber wine and beeswax candles",
  },
  {
    src: "assets/images/bakery-spread.jpg",
    category: "Morning Bake",
    caption: "Freshly pulled country sourdough boules, cardamom knots, and croissants",
  },
  {
    src: "assets/images/artisan-pasta.jpg",
    category: "All-Day Kitchen",
    caption: "Hand-cut sage brown butter pappardelle with roasted delicata squash and hazelnuts",
  },
  {
    src: "assets/images/pour-latte.jpg",
    category: "Roastery Bar",
    caption: "Single-origin flat white poured into handmade speckled stoneware",
  },
];

const EVENTS = [
  {
    id: "ev-latte",
    date: "Sat, Jan 16 · 9:30 AM",
    title: "Latte Art & Home Extraction Lab",
    desc: "Hands-on 90-minute workshop with our head roaster covering grind calibration, milk texturing, and rosetta pours.",
    price: "$45 / guest",
    spots: "6 spots left",
    image: "assets/images/espresso-pull.jpg",
  },
  {
    id: "ev-wine",
    date: "Thu, Jan 21 · 7:00 PM",
    title: "Winter Winemaker’s Supper",
    desc: "Four-course hearth-cooked family dinner paired with rare skin-contact releases from Willamette Valley growers.",
    price: "$95 / guest",
    spots: "4 spots left",
    image: "assets/images/evening-table.jpg",
  },
  {
    id: "ev-vinyl",
    date: "Sun, Jan 24 · 5:00 PM",
    title: "Courtyard Vinyl & Aperitivo",
    desc: "Warm jazz records, fig-leaf spritzes, and complimentary olives under the courtyard heaters as the sun sets.",
    price: "Free RSVP",
    spots: "Open table",
    image: "assets/images/hero-cafe.jpg",
  },
];

const REVIEWS = [
  {
    stars: "★★★★★",
    quote:
      "“The morning light hits the walnut bar, the cardamom knot comes out warm, and the staff remembers your pour. It feels like flying to Copenhagen without leaving Hawthorne.”",
    author: "Elena Ramirez · Local Guide",
  },
  {
    stars: "★★★★★",
    quote:
      "“We came for coffee on a Saturday and immediately booked dinner for the same night. The charred wild mushrooms over polenta and amber Pinot Gris were unforgettable.”",
    author: "Daniel & Priya K. · Verified Guests",
  },
  {
    stars: "★★★★★",
    quote:
      "“Every detail feels deeply considered—from the speckled ceramics to the crisp soundtrack and slow-fermented sourdough crust. Easily the warmest room in Portland.”",
    author: "Hannah Lindqvist · Food Photographer",
  },
];

const TIME_SLOTS_BY_PERIOD = {
  morning: [
    { time: "8:00 AM", status: "open" },
    { time: "8:30 AM", status: "open" },
    { time: "9:00 AM", status: "limited" },
    { time: "9:30 AM", status: "full" },
    { time: "10:00 AM", status: "limited" },
    { time: "10:30 AM", status: "open" },
    { time: "11:00 AM", status: "open" },
    { time: "11:30 AM", status: "open" },
  ],
  lunch: [
    { time: "12:00 PM", status: "limited" },
    { time: "12:30 PM", status: "full" },
    { time: "1:00 PM", status: "open" },
    { time: "1:30 PM", status: "open" },
    { time: "2:00 PM", status: "open" },
    { time: "2:30 PM", status: "open" },
    { time: "3:00 PM", status: "open" },
    { time: "3:30 PM", status: "open" },
  ],
  dinner: [
    { time: "5:30 PM", status: "open" },
    { time: "6:00 PM", status: "open" },
    { time: "6:30 PM", status: "limited" },
    { time: "7:00 PM", status: "full" },
    { time: "7:30 PM", status: "limited" },
    { time: "8:00 PM", status: "open" },
    { time: "8:30 PM", status: "open" },
    { time: "9:00 PM", status: "open" },
  ],
};
