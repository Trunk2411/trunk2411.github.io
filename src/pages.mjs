import * as c from "../content.mjs";

const { site, projects } = c;

/* ---------- Tiện ích ---------- */

const esc = (s) =>
  String(s).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);
/** Nhãn chữ mono: Martian Mono thiếu dấu tiếng Việt nên chuỗi có dấu dùng JetBrains Mono. */
const label = (s) => (/[\u1EA0-\u1EF9\u0102\u0103\u0110\u0111\u0128\u0129\u0168\u0169\u01A0\u01A1\u01AF\u01B0]/.test(s) ? `<span class="vi">${esc(s)}</span>` : esc(s));
const pad = (n, size) => String(n).padStart(size, "0");
const count = pad(projects.length, 2);

/** Tên file trần → CDN; "/media/x.jpg" → file trong public/; URL đầy đủ → giữ nguyên. */
function mediaUrl(m, base, size) {
  if (/^https?:/.test(m.file)) return m.file;
  if (m.file.startsWith("/")) return base + m.file.slice(1);
  if (m.type === "video") return `${c.CDN}assets/${m.file}`;
  return `${c.CDN}images/${m.file}${size ? `?scale-down-to=${size}` : ""}`;
}

function media(m, base, { size = 1024, alt = "", eager = false } = {}) {
  const src = esc(mediaUrl(m, base, size));
  if (m.type === "video") {
    return `<video data-src="${src}" width="${m.w}" height="${m.h}" muted loop playsinline preload="none" aria-hidden="true"></video>`;
  }
  return `<img src="${src}" width="${m.w}" height="${m.h}" alt="${esc(alt)}"${eager ? "" : ' loading="lazy"'} decoding="async" draggable="false">`;
}

/** Ảnh tiêu biểu của dự án cho dải ảnh và mặt phẳng kéo: bỏ ảnh trùng và ảnh quá dài/quá dẹt. */
const highlights = (p) =>
  [p.cover, ...p.left, ...p.right].filter(
    (m, n, all) => m.type === "image" && m.h / m.w < 2.5 && m.w / m.h < 2.5 && all.findIndex((o) => o.file === m.file) === n,
  );

/** Chữ cuộn từng ký tự khi hover: [ VIEW ALL ] */
function roll(text) {
  const letters = [...text]
    .map((ch, n) => `<i style="--n:${n}" data-c="${esc(ch === " " ? " " : ch)}">${ch === " " ? "&nbsp;" : esc(ch)}</i>`)
    .join("");
  return `<span class="sr">${esc(text)}</span><span class="roll" aria-hidden="true">[&nbsp;<b>${letters}</b>&nbsp;]</span>`;
}
const rollLink = (text, href, cls = "") => `<a class="btn ${cls}" href="${href}">${roll(text)}</a>`;

/** Logo chữ: khoảng cách chữ tự chỉnh cho vừa khung. Tên dài/ngắn hơn nhiều thì chỉnh font-size trong CSS. */
const wordmark = (cls) =>
  `<svg class="${cls}" viewBox="0 0 1420 287" aria-hidden="true" focusable="false"><text x="-14" y="287" textLength="1440" lengthAdjust="spacing">${esc(site.wordmark)}</text></svg>`;

/** Hàng tiêu đề ba phần: nhãn trái, tiêu đề ở cột giữa, nhãn phải. */
const sectionHead = (left, title, right, { extra = "", level = 2 } = {}) => `
  <header class="head">
    <p class="mono" data-lines>${esc(left)}</p>
    <div class="head-title"><h${level} class="h" data-lines>${title}</h${level}>${extra}</div>
    <p class="mono right" data-lines>${esc(right)}</p>
  </header>`;

const brackets = (n) => `[${esc(n)}]`;

/* ---------- Khung trang ---------- */

function layout({ base, title, body, page, loader = false, marquee = false }) {
  const nav = [
    ["Home", "index.html", "home"],
    ["Works", "works.html", "works"],
    ["About", "about.html", "about"],
    ["Contact", "contact.html", "contact"],
  ];
  const navLink = ([label, href, id]) =>
    `<a href="${base}${href}"${id === page ? ' aria-current="page"' : ""}>${label}${id === "works" ? `<span class="count">[${count}]</span>` : ""}</a>`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title ? `${title} — ${site.name}` : site.title)}</title>
<meta name="description" content="${esc(site.description)}">
<script>
document.documentElement.classList.add("js");${loader ? `
try {
  var nav = performance.getEntriesByType("navigation")[0];
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches && !location.hash &&
      (!sessionStorage.getItem("loaded") || (nav && nav.type === "reload")))
    document.documentElement.classList.add("loading");
  sessionStorage.setItem("loaded", "1");
} catch (e) {}` : ""}
</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400..600&family=JetBrains+Mono:wght@400&family=Martian+Mono:wdth,wght@100,400&display=swap">
<link rel="stylesheet" href="${base}styles.css">
<script src="${base}main.js" defer onerror="document.documentElement.className=''"></script>
</head>
<body class="page-${page}">
<a class="skip" href="#main">Skip to content</a>
${loader ? `<div class="loader" aria-hidden="true"><p>${esc(site.loaderText)}</p><div class="loader-images">${c.loaderImages.map((m) => media(m, base, { size: 512, eager: true })).join("")}</div></div>` : ""}
<nav class="nav" aria-label="Main">
  <a class="logo" href="${base}index.html" aria-label="${esc(site.name)} — home">${wordmark("wordmark")}</a>
  <button class="menu-btn btn" type="button" aria-expanded="false" aria-controls="menu"><span class="when-closed">${roll("menu")}</span><span class="when-open">${roll("close")}</span></button>
  <div class="menu" id="menu">
    <div class="links">${nav.slice(0, 2).map(navLink).join("")}</div>
    <div class="links">${nav.slice(2).map(navLink).join("")}</div>
    <p class="place"><time data-clock="${esc(site.timeZone)}">&nbsp;</time><br>${esc(site.city)}</p>
  </div>
</nav>
<main id="main">${body}${marquee ? photos(base) : ""}</main>
${page === "project" ? "" : footer(base)}
</body>
</html>
`;
}

const footer = (base) => `
<footer class="footer">
  <div class="cols contact-line">
    <p class="mono c3" data-lines>Contact</p>
    <div class="mono c4"><p data-lines>For all enquiries please contact</p><a href="mailto:${esc(site.email)}">${esc(site.email)}</a></div>
  </div>
  ${wordmark("footer-logo")}
  <div class="cols legal">
    <p class="mono c1">${esc(site.name)}</p>
    <p class="mono c3">${esc(site.copyright)}<br>All rights reserved</p>
    <p class="mono c4"><a href="${base}cookies-policy.html">Cookies Policy</a><br><a href="${base}privacy-policy.html">Privacy Policy</a></p>
    <p class="mono c5">${site.socials.map((s) => `<a href="${esc(s.href)}" target="_blank" rel="noopener">${esc(s.label)}</a>`).join("<br>")}</p>
  </div>
</footer>`;

/* ---------- Khối dùng chung ---------- */

const projectGrid = (base) => `
  <ul class="grid">${projects
    .map((p, n) => `
    <li><a class="card" href="${base}works/${p.slug}.html" data-cursor="view">
      <span class="card-media">${media(p.cover, base, { eager: n < 5 && base === "" })}</span>
      <span class="card-info mono"><span>${pad(n + 1, 3)}</span><span>${label(p.name)}</span></span>
    </a></li>`)
    .join("")}
  </ul>`;

const strip = (images, base) =>
  `<div class="strip" tabindex="0" role="group" aria-label="Images">${images.map((m) => media(m, base, { size: 1024 })).join("")}</div>`;

const photos = (base) => {
  const set = (hidden) => `<div class="marquee-set"${hidden ? ' aria-hidden="true"' : ""}>${[...c.marquee, ...c.marquee].map((m) => media(m, base)).join("")}</div>`;
  return `<section class="marquee" aria-label="Photos"><div class="marquee-track">${set(false)}${set(true)}</div></section>`;
};

const contactSection = (level = 2) => `
<section class="contact pad">
  ${sectionHead("Contact", "Say bonjour", "Inquiry", { level, extra: `<p class="body" data-lines>${esc(c.contact.text)}</p>` })}
  <form class="form" data-email="${esc(site.email)}" data-endpoint="${esc(site.formEndpoint)}">
    <label class="full"><span class="mono">Name</span><input name="name" autocomplete="name" placeholder="Jane Smith" required></label>
    <label><span class="mono">Email</span><input name="email" type="email" autocomplete="email" placeholder="your@email.com" required></label>
    <label><span class="mono">Phone</span><input name="phone" type="tel" autocomplete="tel" placeholder="+00 0123456789"></label>
    <label class="full"><span class="mono">Topic</span><select name="topic" required><option value="" disabled selected>Select topic</option>${c.contact.topics.map((t) => `<option>${esc(t)}</option>`).join("")}</select></label>
    <label class="full"><span class="mono">Your message</span><textarea name="message" rows="2" placeholder="Type here..." required></textarea></label>
    <div class="full submit"><button class="btn" type="submit">${roll("submit")}</button><p class="mono form-status" role="status"></p></div>
  </form>
</section>`;

/* ---------- Trang chủ ---------- */

function homePage(base) {
  const h = c.home;
  return `
<section class="hero">
  <h1 class="sr">${esc(site.title)}</h1>
  <div class="carousel" aria-hidden="true"><div class="carousel-spin">${c.carousel
    .map((m, n) => `<div class="spoke" style="--a:${n * 30}deg">${media(m, base, { eager: true })}</div>`)
    .join("")}</div></div>
  <div class="hero-labels mono"><p data-lines>Latest work</p><p data-lines>VOL. 01</p></div>
  ${rollLink("scroll down", "#latest", "scroll-down")}
</section>

<section class="latest" id="latest">
  <header class="bar">
    <h2 class="h" data-lines>Latest</h2><span class="count mono">[${count}]</span>
    ${rollLink("view all", `${base}works.html`)}
  </header>
  ${projectGrid(base)}
</section>

<section class="services">
  <header class="bar">
    <h2 class="h" data-lines>Service(s)</h2>
    ${rollLink("view all", `${base}about.html#services`)}
  </header>
  ${c.services
    .map((s, n) => `
  <article class="service">
    <h3 class="mono"><span data-lines>${brackets(pad(n + 1, 2))}</span><span data-lines>${esc(s.name)}</span></h3>
    <div class="service-foot mono">
      <p>${esc(s.tag)}</p>
      <div class="toggle"><button type="button" data-show="images" aria-pressed="true">Images</button><span aria-hidden="true">/</span><button type="button" data-show="text" aria-pressed="false">Description</button></div>
    </div>
    <div class="service-view">${strip(s.images, base)}<p class="body" hidden>${esc(s.text)}</p></div>
  </article>`)
    .join("")}
</section>

<div class="stack">
  <section class="what">
    <div class="between mono"><p data-lines>What I do</p><p data-lines>A selected approach</p></div>
    <h2 class="h" data-lines>${esc(h.intro)}</h2>
  </section>
  <section class="split"><div class="split-video">${media(h.splitVideo, base)}</div></section>
  <section class="quote">
    <a href="${base}about.html" aria-label="About me">
      <span class="quote-name">${esc(site.name)}<br>${esc(site.year)}<br>${esc(site.cityShort)}<br>${esc(site.tagline)}</span>
      <span class="mono">${esc(h.motto)}</span>
    </a>
  </section>
</div>

<section class="benefits">
  ${sectionHead("The advantage", "Experience<br>guides the work", "Execution")}
  <dl>${h.stats
    .map((s, n) => `
    <div class="stat"><span class="mono" aria-hidden="true">${brackets(pad(n + 1, 2))}</span><dt class="mono">${esc(s.label)}</dt><dd data-count="${s.value}" data-suffix="${esc(s.suffix)}">${s.value}${esc(s.suffix)}</dd></div>`)
    .join("")}
  </dl>
</section>

<section class="showcase" aria-label="Showcase reel">
  <div class="showcase-pin">
    <div class="showcase-video">${media(h.showcaseVideo, base)}</div>
    <h2 class="h" aria-label="Showcase"><span>Show</span><span>case</span></h2>
  </div>
</section>

<section class="faq pad">
  ${sectionHead("Frequently asked questions", "Clarity<br>builds the image", "Clarity")}
  ${h.faq
    .map((f, n) => `
  <div class="faq-item fill">
    <h3><button class="row mono" type="button" aria-expanded="false" aria-controls="faq-${n}"><span class="num">${brackets(pad(n + 1, 2))}</span><span>${esc(f.q)}</span><span class="tag">${esc(f.tag)}</span><span class="arrow" aria-hidden="true">▼</span></button></h3>
    <div class="faq-answer" id="faq-${n}"><div><p class="body">${esc(f.a)}</p></div></div>
  </div>`)
    .join("")}
</section>

${h.testimonials.length ? `<section class="voices" aria-roledescription="carousel" aria-label="Testimonials">
  <div class="between mono"><p data-lines>Trust</p><p data-lines>Testimonial</p></div>
  <h2 class="h" data-lines>Voices behind the work</h2>
  <div class="voice-list" aria-live="off">${h.testimonials
    .map((t, n) => `
    <figure class="voice${n ? "" : " on"}"${n ? ' aria-hidden="true"' : ""}>
      <blockquote class="body">"${esc(t.quote)}"</blockquote>
      ${media(t.photo, base, { size: 512, alt: "" })}
      <figcaption class="mono"><span>${esc(t.name)}</span><span>${esc(t.role)}</span></figcaption>
    </figure>`)
    .join("")}
  </div>
  <button class="voice-nav prev" type="button" data-step="-1" data-cursor="prev" aria-label="Previous testimonial"></button>
  <button class="voice-nav next" type="button" data-step="1" data-cursor="next" aria-label="Next testimonial"></button>
</section>` : ""}

${contactSection()}`;
}

/* ---------- Các trang còn lại ---------- */

const worksPage = (base) => `
<section class="works">
  <header class="bar">
    <h1 class="h" data-lines>Works</h1><span class="count mono">[${count}]</span>
    <div class="layout-toggle mono" role="group" aria-label="Layout"><button type="button" data-layout="grid" aria-pressed="true">Grid</button><button type="button" data-layout="list" aria-pressed="false">List</button></div>
  </header>
  <div class="view-grid">${projectGrid(base)}</div>
  <div class="view-list" hidden>${projects
    .map((p) => `
    <article class="work-row">
      <div class="work-info mono">
        <h2>${label(p.name)}</h2><p class="right">${esc(p.location)}</p>
        <p>${esc(p.service)}</p>
        <p class="end">${esc(p.year)}</p>${rollLink("view project", `${base}works/${p.slug}.html`, "end right")}
      </div>
      ${strip(highlights(p).slice(0, 4), base)}
    </article>`)
    .join("")}
  </div>
</section>`;

function projectPage(p, n, base) {
  const next = projects[(n - 1 + projects.length) % projects.length];
  const facts = [["Credits", p.credits ?? site.name], ["Services", p.service], ["Year", p.year], ["Location", p.location]];
  const images = highlights(next);
  // Đủ 12 ảnh để lấp kín mặt phẳng vô hạn.
  const floating = Array.from({ length: 12 }, (_, k) => images[k % images.length]);
  return `
<section class="project-head">
  <h1 class="h" data-lines>${esc(p.name)}</h1>
  <div class="project-info">
    <div><h2 class="mono strong">About the project</h2><p class="body" data-lines>${esc(p.about)}</p>${p.link ? `<a class="btn" href="${esc(p.link)}" target="_blank" rel="noopener">${roll("view on behance")}</a>` : ""}</div>
    <dl class="mono">${facts.map(([k, val]) => `<div><dt class="strong">${k}</dt><dd>${label(val)}</dd></div>`).join("")}</dl>
  </div>
</section>
<section class="gallery${p.right.length ? "" : " single"}" aria-label="Project images">
  <div>${p.left.map((m, k) => media(m, base, { size: 2048, alt: `${p.name} — ${k * 2 + 1}`, eager: k === 0 })).join("")}</div>
  <div>${p.right.map((m, k) => media(m, base, { size: 2048, alt: `${p.name} — ${k * 2 + 2}`, eager: k === 0 })).join("")}</div>
  ${p.youtube ? `<iframe src="https://www.youtube-nocookie.com/embed/${esc(p.youtube)}" title="${esc(p.name)} — video" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>` : ""}
</section>
<section class="canvas" aria-label="Next project">
  <div class="canvas-items" aria-hidden="true">${floating.map((m) => media(m, base, { size: 512 })).join("")}</div>
  <div class="canvas-label">
    <h2 class="h">${esc(next.name)}</h2>
    ${rollLink("next project", `${base}works/${next.slug}.html`)}
  </div>
  <p class="canvas-hint mono" aria-hidden="true">Scroll/drag to move</p>
</section>`;
}

function aboutPage(base) {
  const a = c.about;
  return `
<section class="about-hero">
  <p class="mono" data-lines>About</p>
  <h1 class="h" aria-label="${esc(a.hero.join(" "))}">${a.hero.map((l) => `<span data-lines>${esc(l)}</span>`).join(" ")}</h1>
  <p class="mono right" data-lines>Info</p>
  ${rollLink("scroll down", "#studio", "scroll-down")}
</section>
<section class="about pad" id="studio">
  ${sectionHead("About", "Studio, work,<br>and approach", "Process")}
  <div class="about-blocks">${a.blocks.map((b) => `<div><h3 class="mono" data-lines>${esc(b.title)}</h3><p class="body" data-lines>${esc(b.text)}</p></div>`).join("")}</div>
  <div class="about-images">${a.images.map((m) => media(m, base, { size: 2048, alt: "Artwork" })).join("")}</div>
</section>
<section class="experience">
  ${sectionHead("Practice", "Experience", "Career")}
  <ul>${a.experience
    .map((e) => `<li class="fill"><div class="row mono"><span>${esc(e.role)}</span><span>${esc(e.type)}</span><span>${esc(e.company)}</span><span>${esc(e.years)}</span></div></li>`)
    .join("")}</ul>
</section>
<section class="about-services" id="services">
  <header>
    <h2 class="h" data-lines>Service(s)</h2>
    <div class="about-lists mono">${a.lists.map((l) => `<div><h3 class="strong">${esc(l.title)}</h3><ul>${l.items.map((t) => `<li data-lines>${esc(t)}</li>`).join("")}</ul></div>`).join("")}</div>
  </header>
  ${c.services
    .map((s, n) => `
  <article class="sticky-card"><div>
    <p class="mono">${brackets(pad(n + 1, 2))}</p>
    <div class="sticky-body"><h3 class="mono">${esc(s.name)}</h3><p class="body">${esc(s.text)}</p>${media(s.feature, base, { size: 2048 })}</div>
  </div></article>`)
    .join("")}
</section>`;
}

const policyPage = (p, base) => `
<section class="policy">
  ${sectionHead(p.left, esc(p.title), p.right, { level: 1 })}
  <div class="policy-body">
    ${media(c.policies.image, base, { size: 512, eager: true })}
    <div>${p.sections.map(([t, text]) => `<h2 class="mono" data-lines>${esc(t)}</h2><p class="body" data-lines>${esc(text)}</p>`).join("")}</div>
  </div>
</section>`;

const notFoundPage = (base) => `
<section class="not-found">
  <div>
    <h1><span class="sr">404</span><svg viewBox="0 0 680 300" aria-hidden="true"><text x="-8" y="296" textLength="700" lengthAdjust="spacingAndGlyphs">404</text></svg></h1>
    <p class="mono">404 error, page not found.<br>The requested URL doesn't exist.</p>
    ${rollLink("back to home", `${base}index.html`)}
  </div>
</section>`;

export function pages() {
  const out = (path, opts, render) => {
    // 404 được phục vụ ở mọi độ sâu nên phải dùng đường dẫn tuyệt đối.
    const base = path === "404.html" ? `${process.env.BASE_PATH ?? ""}/` : path.includes("/") ? "../" : "";
    return { path, html: layout({ ...opts, base, body: render(base) }) };
  };
  return [
    out("index.html", { page: "home", loader: true, marquee: true }, homePage),
    out("works.html", { page: "works", title: "Works" }, worksPage),
    out("about.html", { page: "about", title: "About" }, aboutPage),
    out("contact.html", { page: "contact", title: "Contact", marquee: true }, () => contactSection(1)),
    out("404.html", { page: "404", title: "404" }, notFoundPage),
    ...c.policies.pages.map((p) => out(`${p.slug}.html`, { page: "policy", title: p.title }, (b) => policyPage(p, b))),
    ...projects.map((p, n) => out(`works/${p.slug}.html`, { page: "project", title: p.name }, (b) => projectPage(p, n, b))),
  ];
}
