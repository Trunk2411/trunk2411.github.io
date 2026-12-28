// Phần chữ riêng của giao diện này. Dự án, kinh nghiệm, email, mạng xã hội
// vẫn lấy từ ../content.mjs để hai giao diện luôn cùng nội dung.
import { projects as allProjects, site } from "../content.mjs";

// Dự án không hiện ở giao diện này; xoá slug khỏi danh sách để hiện lại.
const hidden = ["hoang-tu-ech", "mid-autumn", "thumsupcharged"];
// Dự án đứng đầu trang Work; các dự án còn lại theo thứ tự trong ../content.mjs.
const first = "portfolio";
export const projects = allProjects
  .filter((p) => !hidden.includes(p.slug))
  .sort((a, b) => (b.slug === first) - (a.slug === first));

// Nền của web: "flow" = dải sáng cam trôi trên nền tối, "orange" = cam phẳng với lưới pixel.
export const background = "flow";

// Trang chủ: tên ở trên, con cáo ở giữa, chức danh trên dải đen ở dưới.
export const hero = { name: ["TRUNK", "NGUYEN"], roles: ["Graphic Design", "Illustrator", "Motion Design"] };

// Dự án hiện ảnh lớn ở trang chủ, theo thứ tự này (nên là số chẵn).
export const featured = ["the-kaleido-soul", "vietnam-film-week", "year-of-the-horse", "nick-horror", "viet-nam-doc-lap", "foxxym"];

// Thumbnail riêng (trang chủ, trang Work) khi không muốn dùng ảnh bìa dự án. Ảnh nằm trong ../public/media/.
export const thumbs = {
  "the-kaleido-soul": { file: "/media/the-kaleido-soul.jpg", w: 1175, h: 784 },
};

// Hai vạch màu trên thẻ dự án ở trang Work, lấy từ màu trong tranh.
export const swatches = {
  portfolio: ["#7a3be0", "#ff8a1f"],
  "the-kaleido-soul": ["#e0359b", "#4a3be0"],
  "vietnam-film-week": ["#ef4040", "#c98a4b"],
  "year-of-the-horse": ["#c9284f", "#e6b8a2"],
  "nick-horror": ["#4fd45c", "#ff8a2a"],
  "viet-nam-doc-lap": ["#d6302c", "#f5c81f"],
  "tu-do-duoi-vung-troi": ["#cf3424", "#efc06a"],
  "artwork-2025": ["#f7ad45", "#b99ad9"],
  foxxym: ["#ff7410", "#a8523a"],
  "kingdom-of-kraven": ["#3f68d6", "#d0672f"],
  "year-of-the-snake": ["#e0231c", "#f2b51c"],
  "samsung-z-flip": ["#2f9fc4", "#e2553d"],
  "tap-hoa-viet-nam": ["#f28c1c", "#3fa39a"],
  "concept-art-project": ["#a45fb0", "#c7832f"],
};

// Tên dự án cần xuống dòng đúng chỗ trên thẻ ở trang Work; "\n" là chỗ xuống dòng.
export const cardNames = { "vietnam-film-week": "Tuần lễ điện ảnh\nViệt Nam" };

// Ảnh chân dung ở trang About, nằm trong ../public/media/. Khung gần vuông.
export const portrait = { file: "/media/profile.jpg", w: 940, h: 944 };

// Link LinkedIn; để trống thì không hiện.
const linkedin = "https://www.linkedin.com/in/trung-nguyen-0756b21b9/";
const extra = linkedin ? [{ label: "LinkedIn", href: linkedin }] : [];
/** Hiện ở chân trang và menu di động. */
export const socials = [...site.socials, ...extra];

export const contact = {
  lines: ["TRUNK NGUYEN", "ILLUSTRATION", "& DESIGN", "HANOI", "VIETNAM"],
  links: [
    ["Email", `mailto:${site.email}`],
    ...[...site.socials.slice(0, 1), ...extra].map((s) => [s.label, s.href]),
    ["Message", "#form"],
  ],
  checkbox: "This is a commission request",
};

// Trích dẫn lớn giữa trang dự án. Mỗi dòng nên dưới 13 ký tự. Bỏ trống thì phần này không hiện.
export const quotes = {
  "the-kaleido-soul": ["KALEIDOSCOPE", "ELEMENTS ON", "THE STAGE", "SCREENS"],
  "vietnam-film-week": ["VIETNAM", "FILM WEEK", "IN PARIS,", "FRANCE"],
  "year-of-the-horse": ["RHYTHMIC", "FORMS AND", "FLOWING", "LINES"],
  "nick-horror": ["NICK, DRAWN", "IN MY", "OWN STYLE"],
  portfolio: ["ILLUSTRATION,", "MOTION AND", "3D WORK"],
  "viet-nam-doc-lap": ["NATIONAL DAY", "SEPTEMBER 2", "2025"],
  "tu-do-duoi-vung-troi": ["CELEBRATING", "VIETNAM’S", "NATIONAL DAY"],
  "artwork-2025": ["A NEW", "COLOR GAMUT"],
  foxxym: ["A PIXEL", "FOX LOGO"],
  "kingdom-of-kraven": ["WEAPONS,", "PROPS AND", "EXPRESSIONS"],
  "year-of-the-snake": ["LUCK AND", "SMOOTHNESS"],
  "samsung-z-flip": ["NATURE,", "MOUNTAINS", "AND CLOUDS"],
  "tap-hoa-viet-nam": ["BY DAY AND", "BY NIGHT"],
  "mid-autumn": ["PEACEFUL", "AND DRAMATIC"],
  "concept-art-project": ["FROM SKETCH", "TO COLOR", "MOODS"],
  thumsupcharged: ["CHALLENGER", "CUP"],
  "hoang-tu-ech": ["THE FROG", "PRINCE"],
};
