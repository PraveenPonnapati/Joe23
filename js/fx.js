/* Lively extras. Self-moving effects are switched off for visitors who prefer reduced motion. */
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const rand = (a, b) => a + Math.random() * (b - a);

/* The sea video */
const sea = $("#seaVideo");
sea.muted = true;
if (calm) { sea.removeAttribute("autoplay"); sea.pause(); }
else {
  sea.play().catch(() => {});
  document.addEventListener("pointerdown", () => sea.play().catch(() => {}), { once: true });
}

/* News strip */
const newsRow = (hidden) => el("ul", { ariaHidden: String(hidden) }, ...NEWS.map((text) => el("li", { textContent: text })));
$("#tickerTrack").append(newsRow(false), newsRow(true));
$("#tickerPause").addEventListener("click", (e) => {
  const paused = $(".ticker").classList.toggle("paused");
  e.currentTarget.textContent = paused ? "▶" : "⏸";
  e.currentTarget.setAttribute("aria-pressed", String(paused));
  e.currentTarget.setAttribute("aria-label", paused ? "Play news" : "Pause news");
});

/* Sparkles: on every tap, and a soft trail behind the mouse */
function burst(x, y, count = 8, spread = 60, bits = ["✨", "💧", "🫧", "⭐"]) {
  if (calm) return;
  for (let i = 0; i < count; i++) {
    const s = el("span", { className: "bit", textContent: bits[i % bits.length], ariaHidden: "true" });
    s.style.left = x + "px";
    s.style.top = y + "px";
    document.body.append(s);
    s.animate([{ transform: "translate(-50%,-50%) scale(.4)", opacity: 1 }, { transform: `translate(${rand(-spread, spread)}px, ${rand(-spread, spread)}px) rotate(${rand(-180, 180)}deg)`, opacity: 0 }], { duration: rand(500, 900), easing: "ease-out" }).onfinish = () => s.remove();
  }
}
function ripple(x, y) {
  if (calm) return;
  const r = el("i", { className: "ripple" });
  r.style.left = x + "px";
  r.style.top = y + "px";
  document.body.append(r);
  r.animate([{ transform: "translate(-50%,-50%) scale(.2)", opacity: 1 }, { transform: "translate(-50%,-50%) scale(1.6)", opacity: 0 }], { duration: 700, easing: "ease-out" }).onfinish = () => r.remove();
}
document.addEventListener("pointerdown", (e) => {
  if (e.target.closest("input, textarea, select, label, dialog")) return;
  ripple(e.clientX, e.clientY);
  burst(e.clientX, e.clientY, 7, 55);
});
let lastTrail = 0;
document.addEventListener("pointermove", (e) => {
  if (calm || e.pointerType !== "mouse" || e.timeStamp - lastTrail < 90) return;
  lastTrail = e.timeStamp;
  burst(e.clientX, e.clientY, 1, 18, ["✦"]);
});

/* Greeting that follows the visitor's clock */
const hour = new Date().getHours();
$("#shop h1").textContent = `${hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"}, the tide is sweet`;

/* Sun glints, and steam from the cake lab */
const glints = el("div", { className: "glints", ariaHidden: "true" });
for (let i = 0; i < 24; i++) {
  const g = el("i");
  g.style.cssText = `left:${rand(1, 98)}%;top:${rand(2, 96)}%;animation-delay:-${rand(0, 3)}s`;
  glints.append(g);
}
$("#stage").prepend(glints);
$('.bubble-link[href="#design"]').append(el("div", { className: "steam", ariaHidden: "true" }, el("i"), el("i"), el("i")));

/* The delivery bike rides the waves */
const waveLine = el("div", { className: "wave-line", ariaHidden: "true" });
$(".bubbles").after(el("div", { className: "road" }, waveLine,
  el("a", { className: "rider", href: "#deliver" },
    el("span", { className: "bike", ariaHidden: "true" }, el("em", { textContent: "🛵" }), el("b", { textContent: "🎂" }), el("u", { textContent: "💦" })),
    el("small", { textContent: "Click me to add delivery details" }))));

/* Beach balloons: they pop into a splash */
["#ff6f8d", "#ffcf5c", "#43d9c4"].forEach((colour, i) => {
  const balloon = el("button", { type: "button", className: "balloon b" + i, ariaLabel: "Pop balloon" });
  balloon.style.setProperty("--c", colour);
  balloon.addEventListener("click", () => {
    const r = balloon.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 3;
    ripple(x, y);
    burst(x, y, 20, 120, ["💦", "✨", "🫧", "🎉"]);
    balloon.style.visibility = "hidden";
    setTimeout(() => (balloon.style.visibility = ""), 5000);
  });
  $("#shop").append(balloon);
});

/* Bubbles rising with treats inside */
if (!calm) {
  const rising = el("div", { className: "rising", ariaHidden: "true" });
  ["🧁", "", "🍪", "", "🍓", "", "🍫", "🍩", "", "🍒", "", "🍰"].forEach((icon, i) => {
    const s = el("span", { textContent: icon });
    const size = rand(icon ? 34 : 10, icon ? 52 : 24);
    s.style.cssText = `left:${i * 8 + rand(0, 5)}%;width:${size}px;height:${size}px;font-size:${size * 0.5}px;animation-duration:${rand(13, 24)}s;animation-delay:-${rand(0, 24)}s`;
    rising.append(s);
  });
  $("#stage").append(rising);
}

/* The tide fills the screen while the cake bakes */
$("#cakeForm").addEventListener("submit", () => {
  if (calm) return;
  const oven = el("div", { className: "baking", role: "status" }, el("b"), el("div", { textContent: "🎂" }), el("p", { textContent: "Riding the wave into the oven..." }));
  $("#stage").append(oven);
  setTimeout(() => { oven.remove(); burst(innerWidth / 2, innerHeight / 2, 26, 180); }, 1700);
});

/* Pearl hunt: one shell hides on each screen */
const rooms = screens.filter((s) => s.id !== "deliver");
let found = [];
try { found = JSON.parse(store.get("sessionStorage", "jt-pearls") || "[]").filter((id) => rooms.some((s) => s.id === id)); } catch { found = []; }
const score = el("div", { className: "score", role: "status" });
$("#stage").append(score);
const showScore = () => (score.textContent = `🦪 ${found.length} of ${rooms.length} pearls`);
rooms.forEach((screen) => {
  if (found.includes(screen.id)) return;
  const shell = el("button", { type: "button", className: "shell at-" + screen.id, textContent: "🐚", ariaLabel: "Shell with a hidden pearl" });
  shell.addEventListener("click", () => {
    const r = shell.getBoundingClientRect();
    burst(r.x + r.width / 2, r.y + r.height / 2, 14, 90, ["⚪", "✨"]);
    shell.remove();
    found.push(screen.id);
    store.set("sessionStorage", "jt-pearls", JSON.stringify(found));
    showScore();
    if (found.length < rooms.length) return toast(`Pearl found! ${rooms.length - found.length} to go`);
    toast("You found every pearl. Treasure!");
    for (let i = 0; i < 6; i++) setTimeout(() => burst(rand(0.1, 0.9) * innerWidth, rand(0.2, 0.7) * innerHeight, 22, 150, ["⚪", "🎉", "🐚", "✨"]), i * 250);
  });
  screen.append(shell);
});
showScore();

/* Delivery details: remembered for this visit and copied into checkout */
const deliveryForm = $("#deliveryForm");
deliveryForm.elements.Slot.replaceChildren(new Option("Choose a slot", ""), ...CONFIG.timeSlots.map((t) => new Option(t)));
let delivery = null;
try { delivery = JSON.parse(store.get("sessionStorage", "jt-delivery") || "null"); } catch { delivery = null; }
if (delivery) Object.entries(delivery).forEach(([k, v]) => { if (deliveryForm.elements[k]) deliveryForm.elements[k].value = v; });
const chooseDelivery = () => { $("input[name=method][value=Delivery]").checked = true; renderCart(); };
if (delivery) chooseDelivery();
deliveryForm.addEventListener("submit", (e) => {
  e.preventDefault();
  delivery = Object.fromEntries(new FormData(deliveryForm));
  store.set("sessionStorage", "jt-delivery", JSON.stringify(delivery));
  chooseDelivery();
  $(".result", deliveryForm).replaceChildren(el("p", { textContent: "Delivery details saved." }), el("a", { href: "#menu", textContent: "Choose your treats" }));
  toast("Delivery details saved");
});
$("#toCheckout").addEventListener("click", () => {
  if (!delivery || method() !== "Delivery") return;
  const f = $("#checkoutForm").elements;
  f.Name.value = delivery.Name;
  f.Mobile.value = delivery.Mobile;
  f.Address.value = delivery.Address + (delivery.Landmark ? `, near ${delivery.Landmark}` : "");
  f.PIN.value = delivery.PIN;
  f.Date.value = delivery.Date;
  f.Time.value = delivery.Slot;
  f.Notes.value = delivery.Instructions;
});
