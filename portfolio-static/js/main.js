import { owner, projects, skills } from "./content.js";
import { initScene } from "./scene.js";

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, children = []) => {
  const node = Object.assign(document.createElement(tag), props);
  children.forEach((c) => node.append(c));
  return node;
};

/* ---------- Fill in text ---------- */
document.title = `${owner.name} — ${owner.title}`;
document.querySelector('meta[name="description"]').content = owner.tagline;
$("logo").replaceChildren(owner.name.charAt(0).toUpperCase(), el("span", { textContent: "." }));
$("name").textContent = owner.name; // fallback if Typed.js is blocked or motion is reduced
if (window.Typed && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  $("name").textContent = "";
  new window.Typed("#name", {
    strings: [owner.name, "a Developer", "a Creator", "a Tech Savvy"],   // add more to cycle, e.g. [owner.name, "a Developer"]
    typeSpeed: 90,
    startDelay: 400,
    backSpeed: 50,
    backDelay: 1800,
    loop: true,             // set true (with 2+ strings) to keep cycling
    showCursor: true,
    contentType: "text",
  });
}
$("role").textContent = owner.title;
$("tagline").textContent = owner.tagline;
$("footer").textContent = `© ${new Date().getFullYear()} ${owner.name}.`;

const safeUrl = (u) => (/^https?:\/\//i.test(u) ? u : "");
const social = $("social");
[["mailto:" + owner.email, owner.email], [safeUrl(owner.github), "GitHub"], [safeUrl(owner.linkedin), "LinkedIn"]]
  .filter(([href]) => href)
  .forEach(([href, label], i) => {
    if (i) social.append(" · ");
    const a = el("a", { href, textContent: label });
    if (href.startsWith("http")) { a.target = "_blank"; a.rel = "noopener"; }
    social.append(a);
  });

/* ---------- Projects ---------- */
const cards = $("cards");
projects.forEach((p) => {
  const inner = el("div", { className: "card-inner" });
  if (p.image) inner.append(el("img", { src: p.image, alt: `${p.title} screenshot`, loading: "lazy" }));
  inner.append(
    el("h3", { textContent: p.title }),
    el("p", { textContent: p.summary }),
    el("ul", { className: "tags" }, (p.tech || []).map((t) => el("li", { textContent: t })))
  );
  const links = el("div", { className: "links" });
  if (safeUrl(p.live)) links.append(el("a", { href: p.live, target: "_blank", rel: "noopener", textContent: "Live ↗" }));
  if (safeUrl(p.repo)) links.append(el("a", { href: p.repo, target: "_blank", rel: "noopener", textContent: "Code ↗" }));
  inner.append(links);
  const card = el("article", { className: "card" }, [inner]);
  card.style.setProperty("--accent", /^#[0-9a-f]{3,8}$/i.test(p.color) ? p.color : "#7c5cff");
  cards.append(card);
});

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
if (!reduceMotion) {
  document.querySelectorAll(".card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 14}deg) translateZ(10px)`;
    });
    card.addEventListener("pointerleave", () => (card.style.transform = ""));
  });
}

/* ---------- Skills (accessible text list; the 3D cloud is on the canvas) ---------- */
$("skill-list").append(...skills.map((s) => el("span", { textContent: s })));

/* ---------- Contact form ---------- */
const form = $("contact-form");
const status = $("form-status");
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const data = new FormData(form);
  const name = data.get("name").trim(), email = data.get("email").trim(), message = data.get("message").trim();
  status.className = "errors";
  if (!name || !message || !/^\S+@\S+\.\S+$/.test(email)) {
    status.textContent = "Please fill in every field with valid details.";
    return;
  }
  if (owner.formEndpoint) {
    status.className = "status";
    status.textContent = "Sending…";
    try {
      const res = await fetch(owner.formEndpoint, {
        method: "POST", body: data, headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error();
      status.textContent = "Thanks! I'll get back to you soon.";
      form.reset();
    } catch {
      status.className = "errors";
      status.textContent = "Something went wrong. Please email me directly.";
    }
  } else {
    const subject = encodeURIComponent(`Portfolio message from ${name}`);
    const body = encodeURIComponent(`${message}\n\n— ${name} (${email})`);
    window.location.href = `mailto:${owner.email}?subject=${subject}&body=${body}`;
    status.className = "status";
    status.textContent = "Opening your email app…";
  }
});

/* ---------- 3D scene ---------- */
const canvas = $("scene");
try {
  initScene({
    canvas,
    skills,
    accents: projects.map((p) => p.color),
    photoUrl: owner.photo,
    skillsSection: $("skills"),
    reduceMotion,
  });
} catch (err) {
  console.warn("WebGL unavailable, showing the page without the 3D scene.", err);
  canvas.style.background = "radial-gradient(circle at 70% 30%, #1a1440, #07070d 60%)";
}
