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
