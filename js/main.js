const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const money = (n) => "₹" + n.toLocaleString("en-IN");
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
// Storage can be blocked in some browsers, so every access is guarded.
const store = {
  get(area, key) { try { return window[area].getItem(key); } catch { return null; } },
  set(area, key, value) { try { window[area].setItem(key, value); } catch { /* ignore */ } }
};

/* Colour themes */
function setTheme(name) {
  if (!["lagoon", "coral", "sunshine"].includes(name)) name = "lagoon";
  document.body.dataset.theme = name;
  $$("[data-set-theme]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.setTheme === name)));
  store.set("localStorage", "jt-theme", name);
}
$$("[data-set-theme]").forEach((b) => b.addEventListener("click", () => setTheme(b.dataset.setTheme)));
setTheme(store.get("localStorage", "jt-theme"));

/* Catalogue, category filter and search */
let category = "all", page = 0;
const perPage = () => (innerWidth >= 1000 ? 4 : innerWidth >= 700 ? 3 : 2);
function renderProducts() {
  const q = $("#search").value.trim().toLowerCase();
  const list = PRODUCTS.filter((p) => (category === "all" || p.category === category) && (p.name + " " + p.description).toLowerCase().includes(q));
  const pages = Math.max(1, Math.ceil(list.length / perPage()));
  page = (page + pages) % pages;
  $("#prev").disabled = $("#next").disabled = pages < 2;
  $("#pageInfo").textContent = `Shelf ${page + 1} of ${pages}.`;
  $("#productGrid").replaceChildren(...list.slice(page * perPage(), (page + 1) * perPage()).map((p) => {
    const open = () => openProduct(p);
    const photo = el("button", { type: "button", onclick: open, ariaLabel: "View " + p.name }, el("img", { src: p.image, alt: p.name, loading: "lazy" }));
    return el("article", { className: "product-card" + (p.available ? "" : " unavailable") },
      el("div", { className: "product-photo" }, photo, el("span", { className: "product-label", textContent: p.available ? "Available" : "Sold out" })),
      el("div", { className: "product-info" }, el("div", {}, el("h3", { textContent: p.name }), el("p", { textContent: p.description }))),
      el("div", { className: "product-buy" },
        el("span", { className: "price", textContent: (p.sizes.length > 1 ? "from " : "") + money(p.sizes[0][1]) }),
        el("button", { type: "button", textContent: "View details", onclick: open })));
  }));
  $("#noResults").hidden = list.length > 0;
}
$$(".filter-btn").forEach((b) => b.addEventListener("click", () => {
  category = b.dataset.filter;
  page = 0;
  $$(".filter-btn").forEach((x) => { x.classList.toggle("active", x === b); x.setAttribute("aria-pressed", String(x === b)); });
  renderProducts();
}));
$("#search").addEventListener("input", () => { page = 0; renderProducts(); });
$("#prev").addEventListener("click", () => { page--; renderProducts(); });
$("#next").addEventListener("click", () => { page++; renderProducts(); });
addEventListener("resize", renderProducts);

/* Product details */
let current;
function openProduct(p) {
  current = p;
  $("#pForm").reset();
  Object.assign($("#pImage"), { src: p.image, alt: p.name });
  $("#pName").textContent = p.name;
  $("#pDesc").textContent = p.description;
  $("#pSize").replaceChildren(...p.sizes.map(([label, price], i) => new Option(`${label} - ${money(price)}`, i)));
  $("#pMessageWrap").hidden = !p.message;
  $("#pAdd").disabled = !p.available;
  $("#pAdd").textContent = p.available ? "Add to cart" : "Sold out";
  showPrice();
  $("#productDialog").showModal();
}
function showPrice() { $("#pPrice").textContent = money(current.sizes[$("#pSize").value][1] * (Number($("#pQty").value) || 0)); }
$("#pSize").addEventListener("change", showPrice);
$("#pQty").addEventListener("input", showPrice);

/* Cart: kept for this browser session */
const MAX = 20;
let cart = [];
try {
  cart = JSON.parse(store.get("sessionStorage", "jt-cart") || "[]").filter((i) => {
    const p = PRODUCTS.find((x) => x.id === i.id);
    return p && p.available && p.sizes[i.size] && Number.isInteger(i.qty) && i.qty > 0 && i.qty <= MAX;
  });
} catch { cart = []; }
const product = (i) => PRODUCTS.find((p) => p.id === i.id);
const unit = (i) => product(i).sizes[i.size][1];
const describe = (i) => `${product(i).name} (${product(i).sizes[i.size][0]}${i.message ? `, "${i.message}"` : ""})`;
const method = () => $("input[name=method]:checked").value;
function totals() {
  const sub = cart.reduce((s, i) => s + unit(i) * i.qty, 0);
  const del = cart.length && method() === "Delivery" ? CONFIG.deliveryCharge : 0;
  return { sub, del, total: sub + del };
}
function renderCart() {
  store.set("sessionStorage", "jt-cart", JSON.stringify(cart));
  $("#cartCount").textContent = cart.reduce((s, i) => s + i.qty, 0);
  $("#cartItems").replaceChildren(...(cart.length ? cart.map((i, n) => {
    const step = (d) => () => { i.qty += d; renderCart(); };
    return el("div", { className: "cart-row" },
      el("p", { textContent: `${describe(i)}, ${money(unit(i))} each` }),
      el("div", {},
        el("span", {},
          el("button", { type: "button", textContent: "−", ariaLabel: "Decrease quantity", disabled: i.qty <= 1, onclick: step(-1) }),
          ` ${i.qty} `,
          el("button", { type: "button", textContent: "+", ariaLabel: "Increase quantity", disabled: i.qty >= MAX, onclick: step(1) })),
        el("button", { type: "button", textContent: "Remove", onclick: () => { cart.splice(n, 1); renderCart(); } }),
        el("strong", { textContent: money(unit(i) * i.qty) })));
  }) : [el("p", { textContent: "Your cart is empty. Pick something from the menu." })]));
  const t = totals();
  $("#subtotal").textContent = money(t.sub);
  $("#delivery").textContent = money(t.del);
  $("#total").textContent = money(t.total);
  $("#cartFooter").hidden = !cart.length;
}
$("#pForm").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!current.available) return;
  const item = { id: current.id, size: Number($("#pSize").value), qty: Number($("#pQty").value), message: current.message ? $("#pMessage").value.trim() : "" };
  const same = cart.find((i) => i.id === item.id && i.size === item.size && i.message === item.message);
  if (same) same.qty = Math.min(MAX, same.qty + item.qty); else cart.push(item);
  renderCart();
  $("#productDialog").close();
  toast("Added to cart");
  sprinkle();
});
$("#cartOpen").addEventListener("click", () => $("#cartDialog").showModal());
$$("input[name=method]").forEach((r) => r.addEventListener("change", renderCart));
$$("[data-close]").forEach((b) => b.addEventListener("click", () => b.closest("dialog").close()));

function toast(text) {
  const t = $("#toast");
  t.textContent = text;
  t.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => t.classList.remove("show"), 1800);
}
function sprinkle() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = $("#cartOpen").getBoundingClientRect();
  for (let n = 0; n < 24; n++) {
    const s = el("i", { className: "sprinkle" });
    s.style.cssText = `left:${box.x + box.width / 2}px;top:${box.y + box.height / 2}px;background:${["#e0487a", "#f4b23c", "#8fae4a", "#6bb8d6"][n % 4]}`;
    document.body.append(s);
    s.animate([{ transform: "none", opacity: 1 }, { transform: `translate(${Math.random() * 160 - 80}px, ${Math.random() * 130 + 20}px) rotate(${Math.random() * 500}deg)`, opacity: 0 }], { duration: 900, easing: "ease-out" }).onfinish = () => s.remove();
  }
}

/* Dates: earliest selectable day, in the visitor's local time */
const minDate = new Date();
minDate.setDate(minDate.getDate() + CONFIG.leadDays);
const iso = `${minDate.getFullYear()}-${String(minDate.getMonth() + 1).padStart(2, "0")}-${String(minDate.getDate()).padStart(2, "0")}`;
$$("input[type=date]").forEach((d) => (d.min = iso));

/* Sending: opens WhatsApp if a number is set, otherwise shows a preview */
function send(form, title, lines) {
  const fields = [...new FormData(form)].filter(([, v]) => String(v).trim()).map(([k, v]) => `${k[0].toUpperCase() + k.slice(1)}: ${v}`);
  const text = [title, ...lines, ...fields].join("\n");
  const out = $(".result", form);
  if (CONFIG.whatsappNumber) {
    const url = `https://wa.me/${CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`;
    out.replaceChildren(el("p", { textContent: "One more step: open WhatsApp and press send. Attach any reference photo in the chat." }),
      el("a", { href: url, target: "_blank", rel: "noopener", textContent: "Open WhatsApp" }));
  } else {
    out.replaceChildren(el("strong", { textContent: "Preview only: nothing has been sent. Ordering is not open yet." }), el("pre", { textContent: text }));
  }
}
$("#checkoutForm").addEventListener("submit", (e) => {
  e.preventDefault();
  if (!cart.length) return;
  const t = totals();
  send(e.target, "JOVELYN order request", [...cart.map((i) => `${i.qty} x ${describe(i)} = ${money(unit(i) * i.qty)}`), `${method()} charge: ${money(t.del)}`, `Total: ${money(t.total)}`]);
});
$("#toCheckout").addEventListener("click", () => {
  const delivery = method() === "Delivery", t = totals();
  $$(".delivery-only").forEach((l) => {
    l.hidden = !delivery;
    const f = $("input, textarea", l);
    f.required = delivery;
    f.disabled = !delivery;
  });
  $("#summary").replaceChildren(...cart.map((i) => el("li", { textContent: `${i.qty} x ${describe(i)}: ${money(unit(i) * i.qty)}` })),
    el("li", {}, el("strong", { textContent: `${method()} total: ${money(t.total)}` })));
  $(".result", $("#checkoutForm")).replaceChildren();
  $("#cartDialog").close();
  $("#checkoutDialog").showModal();
});
$("select[name=Time]").replaceChildren(new Option("Choose a slot", ""), ...CONFIG.timeSlots.map((s) => new Option(s)));

$("#customForm").addEventListener("submit", (e) => { e.preventDefault(); send(e.target, "JOVELYN custom order enquiry", []); });
$("#contactForm").addEventListener("submit", (e) => { e.preventDefault(); send(e.target, "JOVELYN enquiry", []); });

$("#refImage").addEventListener("change", (e) => {
  const file = e.target.files[0], img = $("#refPreview");
  img.hidden = true;
  if (!file) return;
  if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) { e.target.value = ""; toast("Choose an image under 5 MB"); return; }
  img.src = URL.createObjectURL(file);
  img.hidden = false;
});

/* Business details from data.js */
if (CONFIG.email) $("#emailText").textContent = CONFIG.email;
if (CONFIG.phone) $("#phoneText").textContent = CONFIG.phone;
Object.entries(CONFIG.social).filter(([, url]) => url).forEach(([name, url]) => $("#socialLinks").append(el("a", { href: url, target: "_blank", rel: "noopener", textContent: name })));
if (CONFIG.whatsappNumber) Object.assign($("#whatsapp"), { href: `https://wa.me/${CONFIG.whatsappNumber}`, hidden: false });

renderProducts();
renderCart();

/* Background music. Browsers block sound until the visitor interacts with the page,
   so if autoplay is refused the music starts on the first click or key press. */
const music = $("#bgMusic"), musicToggle = $("#musicToggle");
music.volume = 0.35;
let wantMusic = store.get("localStorage", "jt-music") !== "off";
function showMusicState() {
  const on = !music.paused;
  musicToggle.textContent = on ? "🔊" : "🔇";
  musicToggle.title = on ? "Mute music" : "Unmute music";
  musicToggle.setAttribute("aria-label", musicToggle.title);
}
function playMusic() { if (wantMusic && !document.hidden) music.play().catch(() => {}); }
music.addEventListener("play", showMusicState);
music.addEventListener("pause", showMusicState);
musicToggle.addEventListener("click", () => {
  wantMusic = music.paused;
  store.set("localStorage", "jt-music", wantMusic ? "on" : "off");
  if (wantMusic) playMusic(); else music.pause();
});
function firstGesture(e) {
  if (musicToggle.contains(e.target)) return; // the button handles itself
  playMusic();
}
document.addEventListener("click", firstGesture, { once: true });
document.addEventListener("keydown", firstGesture, { once: true });
document.addEventListener("visibilitychange", () => (document.hidden ? music.pause() : playMusic()));
playMusic();

/* One screen at a time, chosen by the address (#menu, #story ...) */
const screens = $$(".screen");
let tap = { x: innerWidth / 2, y: innerHeight / 2 };
document.addEventListener("pointerdown", (e) => (tap = { x: e.clientX, y: e.clientY }));
function showScreen(first) {
  const target = screens.find((s) => "#" + s.id === location.hash) || screens[0];
  $$("dialog[open]").forEach((d) => d.close());
  screens.forEach((s) => (s.hidden = s !== target));
  $$(".dock a").forEach((a) => a.toggleAttribute("aria-current", a.hash === "#" + target.id));
  if (first === true) return;
  target.scrollTop = 0;
  $("h1", target).focus({ preventScroll: true });
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  // a wave washes the new screen into view
  const wave = (y) => `polygon(0 ${y}%, 12% ${y - 7}%, 25% ${y}%, 37% ${y + 7}%, 50% ${y}%, 62% ${y - 7}%, 75% ${y}%, 87% ${y + 7}%, 100% ${y}%, 100% 120%, 0 120%)`;
  target.animate([{ clipPath: wave(110) }, { clipPath: wave(-10) }], { duration: 700, easing: "ease-in-out" });
}
addEventListener("hashchange", showScreen);
addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("dialog[open]")) location.hash = "shop"; });
showScreen(true);

/* Jo the cupcake */
const lines = ["Psst... the cake lab is where the fun is.", "Pearls are hiding in the shells. Go look!", "Surf's up, brownies down.", "Birthday soon? Let's plan it!", "Stop, that tickles!"];
let line = 0;
$("#mascot").addEventListener("click", () => {
  $("#bubble").textContent = lines[line++ % lines.length];
  $("#mascot").animate([{ transform: "none" }, { transform: "translateY(-18px) rotate(-12deg)" }, { transform: "rotate(8deg)" }, { transform: "none" }], 500);
});

/* Cake builder */
const cakeForm = $("#cakeForm");
const picked = (name) => $(`input[name=${name}]:checked`, cakeForm);
const tops = () => $$("input[name=top]:checked", cakeForm).map((i) => i.value);
let lit = true;
function drawCake() {
  const sponge = picked("flavour").dataset.color, icing = picked("frosting").dataset.color;
  const tiers = Number(picked("tiers").value), top = tops();
  let svg = '<ellipse cx="150" cy="268" rx="130" ry="14" fill="var(--plate)"/>';
  let y = 262, w = 220;
  for (let t = 0; t < tiers; t++, w -= 55) {
    y -= 52;
    const x = 150 - w / 2;
    let drips = "";
    for (let d = 0; d < w - 20; d += 28) drips += `<rect x="${x + 6 + d}" y="${y + 8}" width="14" height="${14 + ((d / 28) % 3) * 7}" rx="7" fill="${icing}"/>`;
    svg += `<g class="tier"><rect x="${x}" y="${y}" width="${w}" height="52" rx="8" fill="${sponge}"/><rect x="${x}" y="${y}" width="${w}" height="18" rx="9" fill="${icing}"/>${drips}</g>`;
  }
  const topW = w + 55;
  const spread = (n, i) => 150 - topW / 2 + (topW / (n + 1)) * (i + 1);
  if (top.includes("Sprinkles")) for (let i = 0; i < 22; i++) svg += `<rect x="${150 - topW / 2 + 8 + ((i * 37) % (topW - 16))}" y="${y + 3 + ((i * 7) % 11)}" width="3" height="9" rx="1.5" fill="${["#e8315b", "#ffcf5c", "#2fbf9b", "#4f8df0"][i % 4]}" transform="rotate(${i * 47} ${150 - topW / 2 + 8 + ((i * 37) % (topW - 16))} ${y + 8})"/>`;
  if (top.includes("Cherries")) for (let i = 0; i < 4; i++) svg += `<circle cx="${spread(4, i)}" cy="${y - 5}" r="9" fill="#d81f4f"/>`;
  if (top.includes("Candles")) for (let i = 0; i < 3; i++) {
    const x = spread(3, i);
    svg += `<rect x="${x - 3}" y="${y - 36}" width="6" height="36" fill="var(--pop)"/>`;
    svg += lit ? `<ellipse class="flame" cx="${x}" cy="${y - 45}" rx="5" ry="9" fill="#ff8a1f"/>` : `<path d="M${x} ${y - 40}q8-8 0-16t2-14" stroke="var(--ink-soft)" stroke-width="2" fill="none"/>`;
  }
  $("#cake").innerHTML = svg;
  const message = cakeForm.elements.message.value.trim();
  if (message) {
    const t = document.createElementNS("http://www.w3.org/2000/svg", "text");
    t.setAttribute("x", 150); t.setAttribute("y", 292); t.setAttribute("text-anchor", "middle"); t.setAttribute("class", "cake-msg");
    t.textContent = message;
    $("#cake").append(t);
  }
  $("#blow").hidden = !top.includes("Candles");
  $("#blow").textContent = lit ? "Blow out the candles" : "Light them again";
}
cakeForm.addEventListener("input", drawCake);
$("#blow").addEventListener("click", () => { lit = !lit; drawCake(); if (!lit) toast("Make a wish!"); });
$("#surprise").addEventListener("click", () => {
  ["flavour", "frosting", "tiers"].forEach((n) => { const all = $$(`input[name=${n}]`, cakeForm); all[Math.floor(Math.random() * all.length)].checked = true; });
  $$("input[name=top]", cakeForm).forEach((i) => (i.checked = Math.random() > 0.4));
  lit = true;
  drawCake();
});
function orderStep(open) {
  $("#builder").hidden = open;
  $("#orderStep").hidden = !open;
  $("#design").scrollTop = 0;
}
let builtDesign = "";
cakeForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = $("#customForm").elements, message = cakeForm.elements.message.value.trim();
  builtDesign = `${picked("tiers").value}-layer ${picked("flavour").value} cake, ${picked("frosting").value} frosting` +
    (tops().length ? `, topped with ${tops().join(", ").toLowerCase()}` : "") + (message ? `, message: "${message}"` : "");
  f.Product.value = "Cake";
  f.Design.value = builtDesign;
  $(".result", $("#customForm")).replaceChildren();
  orderStep(true);
});
$("#skip").addEventListener("click", () => {
  const f = $("#customForm").elements;
  if (builtDesign && f.Design.value === builtDesign) { f.Design.value = ""; f.Product.value = ""; }
  orderStep(true);
});
$("#back").addEventListener("click", () => orderStep(false));
drawCake();

/* Recipe book */
const pages = [
  ["🌅", "Hello from JOVELYN", "A home bakery idea built around the simple joy of sharing something delicious. We want every order to feel personal."],
  ["🐚", "The idea", "A love for home baking inspires a small business with a big appetite for creating happy moments."],
  ["⛵", "The first bakes", "Testing recipes, exploring flavours and shaping a menu for everyday cravings and celebrations."],
  ["🏝️", "Made for you", "Building JOVELYN one thoughtful order at a time, with room for your ideas and personal touches."]
];
let leaf = 0;
function showPage(turn) {
  const [art, title, text] = pages[leaf];
  $("#pageArt").textContent = art;
  $("#pageText").replaceChildren(el("h2", { textContent: title }), el("p", { textContent: text }), el("small", { textContent: `Page ${leaf + 1} of ${pages.length}` }));
  $("#pagePrev").disabled = leaf === 0;
  $("#pageNext").textContent = leaf === pages.length - 1 ? "Start again" : "Turn the page";
  if (turn && !matchMedia("(prefers-reduced-motion: reduce)").matches) $(".book").animate([{ transform: "perspective(900px) rotateY(-18deg)" }, { transform: "none" }], 400);
}
$("#pageNext").addEventListener("click", () => { leaf = (leaf + 1) % pages.length; showPage(true); });
$("#pagePrev").addEventListener("click", () => { leaf = Math.max(0, leaf - 1); showPage(true); });
showPage(false);
