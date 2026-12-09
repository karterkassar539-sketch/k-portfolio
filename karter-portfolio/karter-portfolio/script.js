/* ===== CONFIG — edit these ===== */
const CONFIG = {
  email: "karterkassar539@gmail.com",   // REPLACE EMAIL: where the contact form (mailto) sends to
  // Optional backend: paste a Formspree/Web3Forms-style endpoint to send without opening the email app.
  // Leave "" to use the mailto fallback.
  formEndpoint: ""
};

document.documentElement.classList.add("js");
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* Sticky nav style + mobile menu */
const nav = $(".nav"), toggle = $(".nav-toggle"), menu = $("#menu");
const onScroll = () => nav.classList.toggle("scrolled", scrollY > 20);
addEventListener("scroll", onScroll, { passive: true }); onScroll();
const setMenu = open => { menu.classList.toggle("open", open); toggle.setAttribute("aria-expanded", open); toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu"); };
toggle.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
$$("a", menu).forEach(a => a.addEventListener("click", () => setMenu(false)));
addEventListener("keydown", e => e.key === "Escape" && setMenu(false));

/* Active link on scroll */
const links = $$(".menu a[href^='#']:not(.menu-cta)");
const spy = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) links.forEach(l => l.classList.toggle("active", l.getAttribute("href") === "#" + e.target.id));
}), { rootMargin: "-45% 0px -50% 0px" });
$$("main section[id]").forEach(s => spy.observe(s));

/* Scroll reveal */
const rv = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); rv.unobserve(e.target); } }), { threshold: .12 });
$$(".reveal").forEach((el, i) => { el.style.transitionDelay = (i % 4) * 70 + "ms"; rv.observe(el); });

/* Hide social icons that have no URL yet (Discord / X) */
$$(".hero .socials li").forEach(li => { if (!li.querySelector("a").getAttribute("href")) li.remove(); });
/* Keep the visible email in sync with CONFIG.email */
$$("[data-email]").forEach(a => { a.href = "mailto:" + CONFIG.email; a.textContent = CONFIG.email; });

/* Footer socials reuse the hero URLs (edit once, in index.html) */
const fs = $("#footer-socials");
$$(".hero .socials li").forEach(li => fs.appendChild(li.cloneNode(true)));
$("#year").textContent = new Date().getFullYear();

/* Floating particles (lightweight canvas, pauses when hidden / reduced motion) */
(function () {
  const c = $("#particles"), ctx = c.getContext("2d");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let w, h, ps = [], raf, visible = true;
  const size = () => { const d = Math.min(devicePixelRatio || 1, 2); w = c.clientWidth; h = c.clientHeight; c.width = w * d; c.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
    ps = Array.from({ length: w < 600 ? 22 : 42 }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.8 + .4, v: Math.random() * .35 + .1, a: Math.random() * .6 + .2 })); };
  const tick = () => { ctx.clearRect(0, 0, w, h);
    ps.forEach(p => { p.y -= p.v; p.x += Math.sin(p.y / 40) * .15; if (p.y < -5) { p.y = h + 5; p.x = Math.random() * w; }
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fillStyle = `rgba(168,85,247,${p.a})`; ctx.shadowColor = "#8B5CF6"; ctx.shadowBlur = 8; ctx.fill(); });
    raf = visible && requestAnimationFrame(tick); };
  size(); tick(); addEventListener("resize", size);
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) tick(); }).observe(c);
})();

/* Contact form: real send if formEndpoint is set, otherwise mailto. No fake success messages. */
const form = $("#contact-form"), status = $("#form-status");
form.addEventListener("submit", async e => {
  e.preventDefault();
  const f = new FormData(form), name = f.get("name").trim(), email = f.get("email").trim(), msg = f.get("message").trim();
  let ok = true;
  $$("input,textarea", form).forEach(i => { const bad = !i.value.trim() || (i.type === "email" && !i.checkValidity()); i.classList.toggle("invalid", bad); ok = ok && !bad; });
  if (!ok) { status.textContent = "Please fill in your name, a valid email and a message."; return; }
  if (CONFIG.formEndpoint) {
    status.textContent = "Sending…";
    try {
      const r = await fetch(CONFIG.formEndpoint, { method: "POST", headers: { Accept: "application/json" }, body: f });
      if (!r.ok) throw 0;
      status.textContent = "Message sent."; form.reset(); return;
    } catch { status.textContent = "Couldn't send. Opening your email app instead…"; }
  } else status.textContent = "Opening your email app. Press send there to deliver it. If nothing opens, email " + CONFIG.email + " directly.";
  const body = `${msg}\n\nFrom: ${name} (${email})`;
  location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent("Portfolio message from " + name)}&body=${encodeURIComponent(body)}`;
});
$$("input,textarea", form).forEach(i => i.addEventListener("input", () => i.classList.remove("invalid")));
