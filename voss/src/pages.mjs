import { about, home, projects as allProjects, services, site } from "../../content.mjs";
import { gallery } from "../../gallery.mjs";
import { toolIcons } from "./tools.mjs";
import { background, contact, featured, thumbs, swatches, cardNames, hero, portrait, projects, quotes, socials } from "../content.mjs";

/* ---------- Tiện ích ---------- */

const esc = (s) =>
  String(s).replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]);

/** Dính hai chữ cuối đoạn vào nhau để dòng cuối không bao giờ chỉ có một chữ. */
const tail = (s) => esc(s).replace(/ (\S+)$/, "&nbsp;$1");

/** Host Grotesk thiếu dấu tiếng Việt: chuỗi có dấu đổi cả cụm sang Hanken Grotesk. */
const t = (s) => (/[Ạ-ỹĂăĐđĨĩŨũƠơƯư]/.test(s) ? `<span class="vi" lang="vi">${esc(s)}</span>` : esc(s));
/** Từ dài hơn 12 ký tự: báo cho CSS thu nhỏ cỡ chữ để không tràn khung. */
const fit = (s) => {
  const len = Math.max(...s.split(/\s+/).map((w) => w.length));
  return len > 12 ? ` class="fit" style="--len:${len}"` : "";
};
const pad = (n) => String(n).padStart(2, "0");

const url = (m, base) => esc(m.file.startsWith("/") ? base + m.file.slice(1) : m.file);
const img = (m, base, { alt = "", eager = false } = {}) =>
  `<img src="${url(m, base)}" width="${m.w}" height="${m.h}" alt="${esc(alt)}"${eager ? "" : ' loading="lazy"'} decoding="async">`;

const arrow = `<svg class="arrow" viewBox="0 0 120 104" aria-hidden="true"><path d="M0 52H108M66 6l46 46-46 46"/></svg>`;
const backArrow = (href, label) =>
  `<a class="back" href="${href}" aria-label="${label}" data-in="x"><svg viewBox="0 0 120 144" aria-hidden="true"><path d="M8 52H114.5V144M56 4L8 52l48 48"/></svg></a>`;

/** Liên kết có mũi tên trượt ra khi hover. */
const roll = (label, href, attrs = "") =>
  `<a class="roll" href="${esc(href)}"${/^https?:/.test(href) ? ' target="_blank" rel="noopener"' : ""}${attrs}>${esc(label)}<span class="roll-box">${arrow}</span></a>`;

/** Hiệu ứng vào khi tải trang: hướng + độ trễ (giây). */
const enter = (dir, delay) => ` data-in="${dir}" style="--d:${delay}s"`;

/** Vạch đen dày dần từ trên xuống, chuyển nền cam sang đen ("flip": từ đen về cam). main.js làm vạch lớn dần theo cuộn trang. */
const stripes = (cls = "", bars = 9) =>
  `<div class="stripes ${cls}" aria-hidden="true">${Array.from({ length: bars }, (_, k) => `<i style="--s:${((k + 1) / (bars + 1)).toFixed(2)}"></i>`).join("")}</div>`;

/* ---------- Khung trang ---------- */

const flow = background === "flow";

function layout({ base, title, page, body, foot = true, scripts = "" }) {
  const links = [["About", "about"], ["Work", "work"], ["Contact", "contact"]];
  return `<!doctype html>
<html lang="en"${flow ? ' class="flow"' : ""}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#000000">
<link rel="icon" href="${base}icon.png" sizes="32x32" type="image/png">
<link rel="icon" href="${base}icon.svg" sizes="any" type="image/svg+xml">
<link rel="apple-touch-icon" href="${base}apple-touch-icon.png">
<title>${esc(title ? `${title} — ${site.name}` : site.title)}</title>
<meta name="description" content="${esc(site.description)}">
<script>document.documentElement.classList.add("js")${flow ? `;try{if(localStorage.theme==="light")document.documentElement.classList.add("light")}catch{}` : ""}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@400..800&family=Host+Grotesk:wght@300..800&display=swap">
<link rel="stylesheet" href="${base}styles.css">
<script src="${base}main.js" defer onerror="document.documentElement.classList.remove('js')"></script>${flow ? `<script src="${base}flow.js" defer></script>` : ""}${scripts}
</head>
<body class="page-${page}">
${flow ? `<canvas class="flow-bg" aria-hidden="true"></canvas>` : ""}
<a class="skip" href="#main">Skip to content</a>
<header class="nav">
  <div class="nav-bar">
    <a class="nav-name" href="${base}index.html">${esc(site.name)}</a>
    <button class="burger" type="button" aria-expanded="false" aria-controls="menu" aria-label="Menu"><i></i><i></i></button>
  </div>
  <nav class="menu" id="menu" aria-label="Main">
    ${links.map(([label, id]) => roll(label, `${base}${id}.html`, page === id ? ' aria-current="page"' : "")).join("\n    ")}
    <div class="menu-social">${socials.map((s) => `<a href="${esc(s.href)}" target="_blank" rel="noopener">${esc(s.label)}</a>`).join("")}</div>
  </nav>${flow ? `
  <button class="theme" type="button" aria-label="Light mode" aria-pressed="false">
    <svg class="sun" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3M4.6 4.6l2.1 2.1M17.3 17.3l2.1 2.1M4.6 19.4l2.1-2.1M17.3 6.7l2.1-2.1"/></svg>
    <svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.5A9 9 0 0 1 9.5 3.5a9 9 0 1 0 11 11Z"/></svg>
  </button>` : ""}
</header>
<main id="main">${body}</main>${foot ? footer() : ""}
</body>
</html>
`;
}

const footer = () => `
${stripes()}
<footer class="footer">
  <nav aria-label="Social">${[...socials.map((s) => [s.label, s.href]), ["Email", `mailto:${site.email}`]].map(([l, h]) => roll(l, h)).join("")}</nav>
  <svg class="copyright" viewBox="0 0 826 207" role="img" aria-label="© ${esc(site.year)}"><text x="-12" y="203" textLength="828" lengthAdjust="spacing">©${esc(site.year)}</text></svg>
</footer>`;

/* ---------- Các trang ---------- */

const thumb = (p) => thumbs[p.slug] ?? p.cover;

/** Bản 600px của ảnh Behance, cho ảnh nhỏ. */
const small = (m) => ({ ...m, file: m.file.replace(/project_modules\/[^/]+\//, "project_modules/disp_webp/") });

const toolList = () =>
  `<ul class="tools" aria-label="Tools">${about.lists.find((l) => l.title === "Tools").items.map((name) => `<li>${toolIcons[name] ?? ""}${esc(name)}</li>`).join("")}</ul>`;

/** Dải ảnh chạy ngang: thumbnail từng dự án. */
const reel = projects.map((p) => img(small(thumb(p)), "")).join("");

/** Dàn dự án ở trang chủ: mỗi thẻ một dự án, main.js điều khiển theo cuộn. */
const pileCard = (p) => `
    <div><a href="work/${p.slug}.html" aria-label="${esc(p.name)}"><img src="${url(small(thumb(p)), "")}" srcset="${url(small(thumb(p)), "")} 600w, ${url(thumb(p), "")} ${thumb(p).w}w" sizes="(max-width: 809px) 80vw, 700px" width="${thumb(p).w}" height="${thumb(p).h}" alt="" loading="lazy" decoding="async" draggable="false"></a></div>`;

const homePage = () => `
<section class="hero">
  <h1 class="sr">${esc(site.name)}</h1>
  <div class="hero-name" aria-hidden="true">${hero.name.map((w, n) => `<span${enter(n ? "x" : "y", 0.5 + n * 0.2)}>${t(w)}</span>`).join("")}</div>
  <div class="gap">${stripes("still", 7)}</div>
  <ul class="hero-roles">${hero.roles.map((r, n) => `<li${enter("y", (0.9 + n * 0.2).toFixed(1))}>${t(r)}</li>`).join("")}</ul>
  <div class="trail" aria-hidden="true"></div>
  <div class="fox"${enter("y", 1.5)} aria-hidden="true"><canvas></canvas></div>
  <div class="fox-hit" aria-hidden="true"></div>
  <a class="hero-scroll" href="#intro"${enter("y", 1.5)}>Scroll</a>
</section>
<section class="lead home-intro" id="intro"><p data-in="y">${tail(home.intro)}</p></section>
<section class="featured" aria-labelledby="featured-title">
  <h2 class="home-title" id="featured-title" data-in="y">Selected work</h2>
  <ul>${featured
    .map((slug) => projects.find((p) => p.slug === slug))
    .map((p) => `
    <li data-in="y"><a href="work/${p.slug}.html"><span class="featured-image">${img(thumb(p), "")}</span><span class="featured-name">${t(p.name)}</span><span class="body">${t(p.service)}, ${esc(p.year)}</span></a></li>`)
    .join("")}
  </ul>
  <div class="pile"><div class="pile-pin">
    <div class="pile-deck">${projects.map(pileCard).join("")}
    </div>
    <div class="pile-names" aria-hidden="true">${projects.map((p, k) => `<p><span>${String(k + 1).padStart(2, "0")} / ${projects.length}</span><span class="pile-name">${t(p.name)}</span><span>${t(p.service)}, ${esc(p.year)}</span></p>`).join("")}</div>
  </div></div>
  <a class="wide-link" href="work.html"><span>All ${projects.length} projects</span>${arrow}</a>
</section>
<section class="offer" aria-labelledby="offer-title">
  <h2 class="home-title" id="offer-title" data-in="y">Services</h2>
  <ul>${services.map((s) => `<li data-in="y"><h3>${esc(s.name)}</h3><p class="body">${tail(s.text)}</p></li>`).join("")}</ul>
</section>
<div class="reel" aria-hidden="true"><div>${reel}${reel}</div></div>
<section class="invite">
  <h2 data-in="y"><span>Have a project</span> <span>in mind?</span></h2>
  <ul>${contact.links.map(([l, h]) => `<li>${roll(l, h.startsWith("#") ? `contact.html${h}` : h)}</li>`).join("")}</ul>
</section>`;

const aboutPage = (base) => `
<section class="lead"><p${enter("y", 0.4)}>${esc(about.hero.join(" "))}. ${tail(about.blocks[0].text)}</p></section>
<section class="profile">
  <div class="body" data-in="y">${about.blocks.slice(1).map((b) => `<p>${tail(b.text)}</p>`).join("")}${toolList()}</div>
  <div class="profile-image" data-in="x">${img(portrait, base, { alt: "Portrait of TrunK Nguyen" })}</div>
</section>
<section class="jobs">${about.experience
  .filter((e) => e.type !== "Education") // chỉ hiện nơi làm việc
  .map((e, n) => {
    // "08/2025–04/2026" → "(25/26)", "2023" → "(23)"
    const years = [...new Set(e.years.match(/\d{4}/g)?.map((y) => y.slice(2)) ?? [e.years])].join("/");
    return `
  <div class="job">
    <h2><button type="button" aria-expanded="false" aria-controls="job-${n}"><span>${t(e.role)}</span><span>(${years})</span></button></h2>
    <div class="job-text" id="job-${n}"><div><p class="body">${esc([e.type, e.company].filter(Boolean).join(" / "))}, ${esc(e.years)}</p></div></div>
  </div>`;
  })
  .join("")}
</section>
<div class="cursor-arrow" aria-hidden="true"><svg viewBox="0 0 130 151"><path d="M65 0V140M5 80.5l60 60 60-60"/></svg></div>`;

const workPage = (base) => `
<h1 class="sr">Work</h1>
<ul class="works">${projects
  .map((p) => `
  <li data-in="card"><a href="${base}work/${p.slug}.html">
    <span class="works-bars" aria-hidden="true">${(swatches[p.slug] ?? []).map((c) => `<i style="background:${c}"></i>`).join("")}</span>
    <span class="works-name">${t(cardNames[p.slug] ?? p.name).replace("\n", "<br>")}</span>
    <span class="works-thumb">${img(small(thumb(p)), base)}</span>
    <span class="works-note">${esc(p.service)}, ${esc(p.year)}</span>
  </a></li>`)
  .join("")}
</ul>`;

const contactPage = () => `
<section class="address">
  <h1>${contact.lines.map((l, n) => `<span${enter("-x", (0.4 + n * 0.1).toFixed(1))}>${t(l)}</span>`).join(" ")}</h1>
  <ul>${contact.links.map(([l, h]) => `<li>${roll(l, h)}</li>`).join("")}</ul>
</section>
<section class="form-wrap" id="form">
  <form action="mailto:${esc(site.email)}" method="post" enctype="text/plain" data-email="${esc(site.email)}" data-endpoint="${esc(site.formEndpoint)}">
    <label data-in="y"><span>Name</span><input name="name" autocomplete="name" placeholder="[YOUR NAME]" required></label>
    <label data-in="y"><span>Email</span><input name="email" type="email" autocomplete="email" placeholder="[EMAIL ADDRESS]" required></label>
    <label data-in="y"><span>Message</span><textarea name="message" placeholder="[YOUR MESSAGE]" required></textarea></label>
    <div class="send">
      <label class="check"><input name="commission" type="checkbox" value="yes"><span>${esc(contact.checkbox)}</span></label>
      <button type="submit" aria-label="Send message">${arrow}${arrow}</button>
    </div>
    <p class="status" role="status"></p>
  </form>
</section>`;

function projectPage(p, n, base) {
  const ratio = (m) => m.w / m.h;
  const same = (a, b) => a.type === "image" && b?.type === "image" && a.file.split("/").pop() === b.file.split("/").pop(); // cùng ảnh, có thể khác cỡ
  const full = gallery[p.slug];
  const all = [p.cover, ...(full ?? [...p.left, ...p.right])].filter((m, k, list) => list.findIndex((o) => o === m || same(m, o)) === k);
  // Ba vị trí ảnh của mẫu chỉ nhận ảnh có tỉ lệ vừa phải; ảnh quá dài/dẹt xuống phần cuối, không cắt xén.
  const fits = all.slice(1).filter((m) => m.type === "image" && ratio(m) > 0.66 && ratio(m) < 2.4);
  const half = [...fits].sort((a, b) => ratio(a) - ratio(b))[0];
  const wide = full ? null : fits.find((m) => m !== half); // có đủ bộ Behance thì giữ nguyên thứ tự
  const rest = all.filter((m) => ![p.cover, half, wide].includes(m));

  const frame = (src, w = 16, h = 9) => `<iframe src="${esc(src)}" style="aspect-ratio:${w}/${h}" title="${esc(p.name)}, video" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>`;
  const art = (m) => img(m, base, { alt: `${p.name}, artwork` });
  // Dự án đang ẩn trên web thì dẫn sang Behance.
  const moreLink = (slug) => {
    const q = allProjects.find((o) => o.slug === slug);
    const shown = projects.includes(q);
    return `<p class="body case-link" data-in="y">More: <a href="${esc(shown ? `${slug}.html` : q.link)}"${shown ? "" : ' target="_blank" rel="noopener"'}>${t(q.name)}</a></p>`;
  };
  const block = (m) =>
    m.type === "more" ? moreLink(m.slug) :
    m.type === "embed" ? frame(m.src, m.w, m.h) : `<div${Array.isArray(m) ? ' class="case-row"' : ""} data-in="y">${[m].flat().map(art).join("")}</div>`;

  // Câu đầu mở bài, phần còn lại nằm sau trích dẫn.
  const [, first, more] = p.about.match(/^(.+?[.!?])(?:\s+(?=[A-Z])(.+))?$/s) ?? [null, p.about];
  const facts = [["Sector", p.service], ["Year", p.year], ["Location", p.location]];
  const credits = (p.credits ?? site.name).split(/,\s*/);
  const roles = [...credits.map((name) => t(name)), p.link ? `<a href="${esc(p.link)}" target="_blank" rel="noopener">See the full project on Behance</a>` : ""].filter(Boolean);
  const quote = quotes[p.slug];
  const prev = projects[n - 1];
  const next = projects[n + 1];
  const pager = (q, cls) =>
    q ? `<a class="${cls}" href="${base}work/${q.slug}.html" aria-label="${cls === "prev" ? "Previous" : "Next"}: ${esc(q.name)}">${arrow}<span>${t(q.name)}</span></a>` : "<span></span>";

  return `
<section class="case-title">
  ${backArrow(`${base}work.html`, "Back to work")}
  <h1${enter("y", 0.6)}><span${fit(p.name)}>${t(p.name)}</span> <span${fit(p.service)}>${t(p.service)}</span></h1>
</section>
<section class="case-intro inset">
  <dl>${facts.map(([k, v]) => `<div><dt>${k}</dt><dd class="body">${t(v)}</dd></div>`).join("")}</dl>
  <div data-in="y">${img(p.cover, base, { alt: p.name, eager: true })}</div>
</section>
<section class="case-text inset"><p class="big" data-in="y">${t(first).replace(/ ([^\s<>]+)$/, "&nbsp;$1")}</p></section>
${half ? `<section class="case-half"><div data-in="-x">${img(half, base, { alt: `${p.name}, detail` })}</div><p class="body" data-in="x">${t(p.name)}. ${esc(p.service)}, ${esc(p.year)}.</p></section>` : ""}
${quote ? `${stripes()}<section class="case-quote"><blockquote>
  <svg viewBox="0 0 84 60" aria-hidden="true"><path d="M0 60V22L13 0H31L18 22H38V60ZM46 60V22L59 0H77L64 22H84V60Z"/></svg>
  <p data-in="y">${quote.map((l) => `<span>${t(l)}</span>`).join(" ")}</p>
  <svg class="end" viewBox="0 0 84 60" aria-hidden="true"><path d="M84 0V38L71 60H53L66 38H46V0ZM38 0V38L25 60H7L20 38H0V0Z"/></svg>
  <footer>${t(p.name)}</footer>
</blockquote></section>${stripes("flip")}` : ""}
${more || wide || rest.length || p.youtube ? `<section class="case-more inset">
  ${more ? `<p class="big" data-in="y">${t(more).replace(/ ([^\s<>]+)$/, "&nbsp;$1")}</p>` : ""}
  <div class="case-images">${[wide, ...rest].filter(Boolean).map(block).join("")}
  ${p.youtube && !full ? frame(`https://www.youtube-nocookie.com/embed/${p.youtube}`) : ""}</div>
</section>` : ""}
<section class="case-roles inset"><ol>${roles.map((r, k) => `<li data-in="x"><b aria-hidden="true">${pad(k + 1)}</b><span class="body">${r}</span></li>`).join("")}</ol></section>
<nav class="pager" aria-label="Projects">${pager(prev, "prev")}${pager(next, "next")}</nav>`;
}

const thanksPage = (base) => `
<section class="case-title">
  ${backArrow(`${base}index.html`, "Back home")}
  <h1${enter("y", 0.4)}><span>Thanks</span> <span>for your</span> <span>message</span></h1>
</section>`;

const notFoundPage = (base) => `
<section class="not-found">
  <h1><span class="sr">404, page not found</span><svg viewBox="0 0 1300 530" aria-hidden="true"><text x="-20" y="520" textLength="1340" lengthAdjust="spacingAndGlyphs">404</text></svg></h1>
  <a href="${base}index.html">${arrow}<span>Back home</span></a>
</section>`;

export function pages() {
  const out = (path, opts, render) => {
    // 404 được phục vụ ở mọi độ sâu nên dùng đường dẫn tuyệt đối.
    const base = path === "404.html" ? `${process.env.BASE_PATH ?? ""}/` : path.includes("/") ? "../" : "";
    return { path, html: layout({ ...opts, base, body: render(base) }) };
  };
  return [
    out("index.html", { page: "home", scripts: '\n<script src="fox.js" defer></script><script src="paper.js" defer></script>' }, homePage),
    out("about.html", { page: "about", title: "About" }, aboutPage),
    out("work.html", { page: "work", title: "Work" }, workPage),
    out("contact.html", { page: "contact", title: "Contact" }, contactPage),
    out("thankyou.html", { page: "thanks", title: "Thank you", foot: false }, thanksPage),
    out("404.html", { page: "404", title: "404", foot: false }, notFoundPage),
    ...projects.map((p, n) => out(`work/${p.slug}.html`, { page: "case", title: p.name }, (b) => projectPage(p, n, b))),
  ];
}
