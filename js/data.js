// Edit this file to change your business details, products and prices.
const CONFIG = {
  whatsappNumber: "",   // e.g. "91XXXXXXXXXX". Empty = preview mode, nothing is sent.
  phone: "",
  email: "",
  social: { Instagram: "", Facebook: "" },
  deliveryCharge: 60,   // sample value, in rupees
  leadDays: 2,          // sample value: earliest date is today + this many days
  timeSlots: ["10 am - 1 pm", "1 pm - 4 pm", "4 pm - 7 pm"] // sample slots
};

// Drawn illustrations. To use your own product photo, set image: "assets/name.jpg".
const SHAPES = {
  cake: (c) => `<ellipse cx="100" cy="168" rx="76" ry="10" fill="#0b4f5c"/><rect x="42" y="100" width="116" height="64" rx="10" fill="${c}"/><path d="M42 112q0-20 16-20h84q16 0 16 20-8 18-18 0-8 26-19 0-7 14-16 0-9 22-19 0-8 12-16 0-12 16-28 0z" fill="#fff3e6"/><circle cx="100" cy="76" r="17" fill="#e8315b"/><path d="M101 60q6-22 24-24" stroke="#2f7d4a" stroke-width="5" fill="none"/>`,
  cupcake: (c) => `<path d="M62 112h76l-13 58H75z" fill="#ffcf5c"/><path d="M82 116l5 50M100 116v50M118 116l-5 50" stroke="#e3a62f" stroke-width="4"/><path d="M50 116q-5-30 28-33 1-30 27-28 27 2 26 28 33 3 22 33z" fill="${c}"/><circle cx="104" cy="46" r="13" fill="#e8315b"/>`,
  cookie: (c) => `<circle cx="80" cy="96" r="52" fill="${c}"/><circle cx="124" cy="124" r="44" fill="#e0a865"/>` + [[62,76],[96,88],[70,116],[112,112],[140,132],[120,150],[94,58]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#5a3220"/>`).join(""),
  brownie: (c) => [[36,108],[104,108],[70,58]].map(([x, y]) => `<rect x="${x}" y="${y + 14}" width="60" height="44" rx="6" fill="${c}"/><rect x="${x}" y="${y}" width="60" height="24" rx="8" fill="#8a4a2c"/><path d="M${x + 8} ${y + 10}l14 6 12-8 16 6" stroke="#c98a5c" stroke-width="3" fill="none"/>`).join(""),
  cup: (c) => `<path d="M54 82h92l-16 82q-2 8-12 8H82q-10 0-12-8z" fill="#d9fbf7"/><path d="M60 106h80l-11 56H71z" fill="${c}"/><circle cx="80" cy="80" r="17" fill="#e8315b"/><circle cx="112" cy="74" r="20" fill="#ff5d7a"/><circle cx="130" cy="88" r="13" fill="#6c4ed9"/>`,
  pastry: (c) => `<path d="M28 138q10-70 72-72 62 2 72 72-24 4-38-18-10 24-34 24t-34-24q-14 22-38 18z" fill="${c}"/><path d="M66 118q4-34 34-44M134 118q-4-34-34-44" stroke="#a8672f" stroke-width="5" fill="none"/>`
};
const ART = (kind, colour) => "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${SHAPES[kind](colour)}</svg>`);

// SAMPLE products and prices. Replace with your real menu and photos.
const PRODUCTS = [
  { id: "chocolate-cake", name: "Chocolate celebration cake", category: "cakes", image: ART("cake", "#7a4330"), description: "Layered chocolate cake for birthdays and milestones.", sizes: [["500 g", 550], ["1 kg", 1000]], message: true, available: true },
  { id: "custom-theme-cake", name: "Decorated theme cake", category: "cakes", image: ART("cake", "#ff8fa3"), description: "A decorated cake with your choice of message.", sizes: [["1 kg", 1400], ["2 kg", 2600]], message: true, available: true },
  { id: "vanilla-cupcakes", name: "Vanilla cupcakes", category: "cupcakes", image: ART("cupcake", "#fff0c2"), description: "Fluffy cupcakes, pretty and made for sharing.", sizes: [["Box of 6", 360], ["Box of 12", 680]], available: true },
  { id: "choco-chip-cookies", name: "Choco chip cookies", category: "cookies", image: ART("cookie", "#cf9250"), description: "Comforting classics for snack time.", sizes: [["250 g", 220], ["500 g", 420]], available: true },
  { id: "fudge-brownies", name: "Fudge brownies", category: "brownies", image: ART("brownie", "#5a2f1e"), description: "Rich, chocolatey squares.", sizes: [["Box of 4", 320], ["Box of 9", 650]], available: true },
  { id: "berry-dessert", name: "Berry dessert cups", category: "other", image: ART("cup", "#ff9db0"), description: "Creamy dessert topped with fresh berries.", sizes: [["Set of 4", 400]], available: true },
  { id: "pastries", name: "Fresh pastry box", category: "other", image: ART("pastry", "#e8a94f"), description: "An assortment of freshly baked pastries.", sizes: [["Box of 6", 480]], available: false }
];

// Headlines that scroll across the top. Only list things that are true for your bakery.
const NEWS = [
  "Celebrating something? Design your party cake in the cake lab",
  "Fresh idea: pistachio frosting on a chocolate sponge",
  "Five pearls are hidden in shells around the site. Can you find them all?",
  "Cakes, cupcakes, cookies and brownies in Treat cove",
  "Online ordering is opening soon in Hyderabad"
];
