// Toàn bộ nội dung của trang nằm ở đây. Sửa file này rồi chạy `npm run build`.

// Ảnh đang tải từ Behance. Để dùng ảnh riêng: đặt file vào public/ và ghi
// i("/media/anh.jpg", rộng, cao) thay cho b(...).
export const CDN = "https://mir-s3-cdn-cf.behance.net/";

/** Ảnh: đường dẫn, chiều rộng và chiều cao gốc (để giữ tỉ lệ, tránh nhảy bố cục). */
const i = (file, w, h) => ({ type: "image", file, w, h });
/** Ảnh trong dự án Behance. */
const b = (file, w, h) => i(`${CDN}project_modules/${file}`, w, h);
/** Ảnh bìa Behance. */
const cover = (file) => i(`${CDN}projects/808/${file}`, 808, 632);

export const site = {
  name: "TrunK Nguyen",
  wordmark: "TRUNK", // chữ trên logo
  title: "TrunK Nguyen — Illustration & Graphic Design",
  description: "Portfolio of TrunK Nguyen, an illustrator and graphic designer based in Hanoi, Vietnam.",
  loaderText: "TRUNK NGUYEN — ILLUSTRATION & GRAPHIC DESIGN",
  city: "Hanoi, Vietnam",
  cityShort: "Hanoi, VN",
  timeZone: "Asia/Ho_Chi_Minh",
  year: "2026",
  copyright: "© 2026",
  tagline: "Illustration",
  email: "nguyentrunghp2411@gmail.com",
  // URL nhận POST JSON (Formspree, Getform, API riêng…). Để trống: mở ứng dụng mail.
  formEndpoint: "",
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/_portgasdtrunk_" },
    { label: "Behance", href: "https://www.behance.net/trungnguyn232" },
  ],
};

const HANOI = "Hanoi, Vietnam";
// Phải có cả phần chữ sau mã số, thiếu là Behance báo 404.
const behance = (path) => `https://www.behance.net/gallery/${path}`;

// left/right: hai cột ảnh trên trang dự án (chỉ có left → một cột).
// credits: người cùng thực hiện. youtube: mã video, hiện dưới phần ảnh.
export const projects = [
  {
    slug: "the-kaleido-soul",
    name: "The Kaleido Soul",
    service: "Key Visual & Event Visual",
    year: "2026",
    location: HANOI,
    credits: "TrunK Nguyen, Foxxym",
    link: behance("258586217/THE-KALEIDO-SOUL-KEY-VISUAL-EVENT-VISUAL"),
    cover: b("1400_webp/1f3cc9258586217.6afb48575f867.jpg", 1400, 1253),
    about: "Key visual and event visuals for The Kaleido Soul, built from a set of kaleidoscope-like key elements and extended across the stage screens.",
    left: [b("1400_webp/1f3cc9258586217.6afb48575f867.jpg", 1400, 1253), b("1400/c3cddb258586217.6afb4857600cc.gif", 1400, 175)],
    right: [b("1400_webp/c7ed69258586217.6afb48575fcb5.jpg", 1400, 583), b("1400_webp/13ad13258586217.6afb48575f1c0.jpg", 1400, 203)],
  },
  {
    slug: "vietnam-film-week",
    name: "Tuần lễ điện ảnh Việt Nam",
    service: "Graphic & Motion Design",
    year: "2026",
    location: "Paris, France",
    credits: "TrunK Nguyen, Foxxym",
    link: behance("244754877/GRAPHIC-MOTION-DESIGN-TUN-L-DIN-NH-VIT-NAM"),
    youtube: "JKDknobiJ9I",
    cover: b("max_1200_webp/912c5f244754877.699e93725e214.jpg", 1200, 641),
    about: "Graphic and motion billboard design for the Vietnam film week in Paris, France. Graphic design and motion graphics by TrunK Nguyen.",
    left: [b("max_1200_webp/8cc5f8244754877.699e937304349.jpg", 1200, 434), b("max_1200_webp/912c5f244754877.699e93725e214.jpg", 1200, 641)],
    right: [b("max_1200_webp/09c51c244754877.699e93725d227.jpg", 1200, 641), b("max_1200_webp/90a172244754877.699e93725da22.jpg", 1200, 641)],
  },
  {
    slug: "year-of-the-horse",
    name: "Year of the Horse",
    service: "Illustration",
    year: "2026",
    location: HANOI,
    link: behance("244058949/Year-of-the-horse-Illustration"),
    cover: b("1400_webp/b1e972244058949.698e9e3c1c2db.jpg", 1400, 1137),
    about: "The Horse emerges as a symbol of movement and freedom. Created for a year-opening event in 2026, this illustration explores rhythmic forms and flowing lines, evoking renewed energy, a promising beginning, and a journey of growth in the year ahead.",
    left: [b("1400_webp/b1e972244058949.698e9e3c1c2db.jpg", 1400, 1137), b("max_1200_webp/b94e87244058949.698e9e3c19b63.jpg", 1200, 652)],
    right: [b("max_1200_webp/0d6403244058949.698e9e3c1afa8.jpg", 1200, 975), b("max_1200/fd94c2244058949.698e9e3c1b93e.gif", 1200, 975)],
  },
  {
    slug: "nick-horror",
    name: "Nick Horror",
    service: "Short Animation",
    year: "2026",
    location: HANOI,
    link: behance("243832355/Short-Animation-Nick"),
    youtube: "zZ0tDI0v6qY",
    cover: b("1400_webp/26da85243832355.698a1aef56f15.jpg", 1400, 788),
    about: "Personal animation project. I animated a character I really love from Zootopia in my own style: Nick.",
    left: [b("1400_webp/26da85243832355.698a1aef56f15.jpg", 1400, 788), b("1400_webp/817997243832355.698a240f7c0bc.jpg", 1400, 263)],
    right: [b("1400_webp/dec9b4243832355.698a240f7cb54.jpg", 1400, 458), b("1400_webp/94dc47243832355.698a240f7c653.jpg", 1400, 263)],
  },
  {
    slug: "portfolio",
    name: "Portfolio",
    service: "Graphic Design & Illustration",
    year: "2025",
    location: HANOI,
    link: behance("221511979/PORTFOLIO-TRUNK-NGUYEN"),
    cover: b("1400_webp/ccb846221511979.67d5ad3369692.jpg", 1400, 1297),
    about: "A collected portfolio of graphic design, illustration, motion and 3D work.",
    left: [b("1400_webp/ccb846221511979.67d5ad3369692.jpg", 1400, 1297)],
    right: [b("1400/f476a8221511979.67d5ad3369d21.gif", 1400, 483), b("1400_webp/2bfd3a221511979.69c186dd97eab.jpg", 1400, 923)],
  },
  {
    slug: "viet-nam-doc-lap",
    name: "Việt Nam Độc Lập",
    service: "Illustration & Packaging",
    year: "2025",
    location: HANOI,
    credits: "TrunK Nguyen, Diep Luu, Foxxym",
    link: behance("236122139/Vit-Nam-Dc-Lp-Illustration-Packaging"),
    cover: b("max_1200_webp/df408a236122139.68e554872ae7c.jpg", 1200, 1536),
    about: "A project I had the opportunity to collaborate on with Lason for Vietnam’s National Day, September 2, 2025.",
    left: [b("max_1200_webp/359cab236122139.68e554872cdf0.jpg", 1200, 678), b("max_1200_webp/735c7a236122139.68e554872d78b.jpg", 1200, 1878)],
    right: [b("max_1200_webp/df408a236122139.68e554872ae7c.jpg", 1200, 1536), b("max_1200_webp/c09c0c236122139.68e554872c24d.jpg", 1200, 1058), b("max_1200_webp/23ea61236122139.68e554872b813.jpg", 1200, 1303)],
  },
  {
    slug: "tu-do-duoi-vung-troi",
    name: "Tự do dưới vùng trời",
    service: "Illustration",
    year: "2025",
    location: HANOI,
    link: behance("233462329/-T-do-dui-vung-tri-2025-Art-challenge"),
    cover: b("max_1200_webp/93f7e3233462329.68affc15918d0.jpg", 1200, 975),
    about: "An illustration for the “Dân tộc tự hào” art challenge, celebrating Vietnam’s National Day, September 2, 2025.",
    left: [b("max_1200_webp/93f7e3233462329.68affc15918d0.jpg", 1200, 975)],
    right: [b("max_1200/ed028e233462329.68affc1590ede.gif", 1200, 975)],
  },
  {
    slug: "artwork-2025",
    name: "Artwork 2025",
    service: "Illustration",
    year: "2025",
    location: HANOI,
    link: behance("232167047/Artwork-2025-Part-1"),
    cover: b("max_1200_webp/382457232167047.6896bd7317461.jpg", 1200, 1341),
    about: "Some artworks created in 2025, part 1. In the first half of the year I started experimenting with a new color gamut.",
    left: [b("max_1200_webp/382457232167047.6896bd7317461.jpg", 1200, 1341), b("max_1200_webp/58df55232167047.6896bd73a65dc.jpg", 1200, 1490), b("max_1200_webp/df4f88232167047.6896bd7446882.jpg", 1200, 1801)],
    right: [b("max_1200_webp/568c51232167047.6896bd74dc48d.jpg", 1080, 1371), b("max_1200_webp/71cd90232167047.6896bd73a6da5.jpg", 1200, 1490), b("max_1200_webp/3c7fa4232167047.6896bd7447125.jpg", 1200, 1801)],
  },
  {
    slug: "foxxym",
    name: "Foxxym",
    service: "Brand Identity",
    year: "2025",
    location: HANOI,
    credits: "TrunK Nguyen, Foxxym",
    link: behance("228274383/Brand-Identity-Foxxym"),
    cover: b("1400_webp/149df1228274383.6850474151fba.jpg", 1400, 1000),
    about: "Brand identity for Foxxym: a pixel fox logo, typography, patterns, signage and merchandise.",
    left: [b("1400_webp/149df1228274383.6850474151fba.jpg", 1400, 1000), b("1400_webp/91bff1228274383.6850474150ab3.jpg", 1400, 788), b("1400_webp/3c6b23228274383.685047415129b.jpg", 1400, 788), b("1400_webp/afe977228274383.685047414fca1.jpg", 1400, 788), b("1400_webp/3923b7228274383.6850474153257.jpg", 1400, 935), b("1400_webp/da3536228274383.6850474151898.jpg", 1400, 935)],
    right: [b("1400_webp/3f8aa4228274383.685047414e644.jpg", 1400, 788), b("1400_webp/ccde1c228274383.68504741539b0.jpg", 1400, 788), b("1400_webp/eed639228274383.6850474152aae.jpg", 1400, 788), b("1400_webp/17fe10228274383.6850474150340.jpg", 1400, 788), b("1400_webp/f36b41228274383.685047414eedc.jpg", 1400, 2366)],
  },
  {
    slug: "kingdom-of-kraven",
    name: "Kingdom of Kraven",
    service: "Character Design",
    year: "2025",
    location: HANOI,
    link: behance("227246483/CHARACTER-DESIGN-Kingdom-of-Kraven"),
    cover: b("1400_webp/5120e5227246483.683cfcc803d01.jpg", 1400, 1400),
    about: "Character design for Kingdom of Kraven, with expression, weapon and prop details.",
    left: [b("1400_webp/5120e5227246483.683cfcc803d01.jpg", 1400, 1400)],
    right: [b("1400_webp/97d647227246483.683cfcc804560.jpg", 1400, 777)],
  },
  {
    slug: "year-of-the-snake",
    name: "Year of the Snake",
    service: "Lucky Money Envelope",
    year: "2025",
    location: HANOI,
    credits: "TrunK Nguyen, Foxxym",
    link: behance("217420177/Luckey-money-2025-Year-of-the-snake"),
    cover: b("1400_webp/1ca43c217420177.679073f3d9acc.jpg", 1400, 1400),
    about: "Tet Nguyen Dan is the most important holiday of the year in Vietnam. For this year’s Tet (Year of the Snake), the inspiration comes from the image of a snake, symbolizing luck and smoothness.",
    left: [b("1400_webp/1ca43c217420177.679073f3d9acc.jpg", 1400, 1400), b("1400_webp/a857cc217420177.679071c73681f.jpg", 1400, 1044)],
    right: [b("1400_webp/6a1eb1217420177.679073f3d9167.jpg", 1400, 1044), b("1400/dd35e6217420177.6790804a83188.gif", 1400, 560), b("1400_webp/6debf9217420177.679073f3d8860.jpg", 1400, 1044)],
  },
  {
    slug: "samsung-z-flip",
    name: "Samsung Z Flip",
    service: "Illustration Poster Series",
    year: "2024",
    location: HANOI,
    credits: "TrunK Nguyen, Diep Luu, Foxxym",
    link: behance("214068401/SAMSUNG-Z-FLIP-ILLUSTRATION-POSTER-SERIES"),
    cover: b("1400_webp/8f5edb214068401.67516a2eee199.jpg", 1400, 976),
    about: "A poster series illustrating the various states and features of the Samsung Galaxy Z Flip. Inspired by nature, mountains, and clouds, it powerfully showcases the experiences of using the product.",
    left: [b("1400_webp/92b263214068401.67516a2eeef91.jpg", 1400, 720), b("1400_webp/c899a2214068401.67516a2eefdc6.jpg", 1400, 782), b("1400_webp/49f798214068401.67516a2ef0b82.jpg", 1400, 782), b("1400_webp/8f5edb214068401.67516a2eee199.jpg", 1400, 976)],
    right: [b("1400_webp/79fdaf214068401.67516a2eef67e.jpg", 1400, 1127), b("1400_webp/d12dd8214068401.67516a2eee8ea.jpg", 1400, 782), b("1400_webp/77e49b214068401.67516a2ef18e5.jpg", 1400, 999)],
  },
  {
    slug: "tap-hoa-viet-nam",
    name: "Tạp Hóa Việt Nam",
    service: "Concept Art",
    year: "2024",
    location: HANOI,
    link: behance("211199441/TP-HOA-VIT-NAM-Concept-art"),
    cover: b("1400_webp/f86ed8211199441.671f041f7fb6d.jpg", 1400, 758),
    about: "Concept art in three-point perspective, based on the image of the Vietnamese grocery store, shown by day and by night.",
    left: [b("1400_webp/f86ed8211199441.671f041f7fb6d.jpg", 1400, 758), b("1400_webp/2e0ef6211199441.671f041f80413.jpg", 1400, 758)],
    right: [b("1400_webp/a27f98211199441.671f041f8132b.jpg", 1400, 758), b("1400_webp/ae7eb3211199441.671f041f81a8c.jpg", 1400, 758)],
  },
  {
    slug: "mid-autumn",
    name: "Mid-Autumn",
    service: "Packaging & Illustration",
    year: "2024",
    location: HANOI,
    link: behance("210155169/Mid-autumn-concept-project"),
    cover: b("max_1200_webp/8e8cc1210155169.670cd16655ea5.jpg", 1200, 1800),
    about: "Concept of a Mid-Autumn room in two moods, peaceful and dramatic, applied to product packaging.",
    left: [b("1400_webp/f8086a210155169.670cc6a09dc3f.jpg", 1400, 933), b("max_1200_webp/0b6078210155169.670cc6a09e34e.jpg", 1200, 1200), b("max_1200_webp/8e8cc1210155169.670cd16655ea5.jpg", 1200, 1800)],
    right: [b("max_1200_webp/e1e7a6210155169.670cc6a09d203.jpg", 1200, 1800), b("max_1200_webp/4d8766210155169.670cc6a09eb07.jpg", 1200, 1200), b("max_1200_webp/8b4076210155169.670cc6a09f48b.jpg", 1200, 1800)],
  },
  {
    slug: "concept-art-project",
    name: "Concept Art Project",
    service: "Concept Art",
    year: "2024",
    location: HANOI,
    link: behance("209600481/CONCEPT-ART-PROJECT"),
    cover: b("1400_webp/b48f6e209600481.6702ba8abd9ee.jpg", 1400, 933),
    about: "Two environment concepts taken from sketch to color moods: an isometric Mid-Autumn room and a fisheye Harry Potter bar.",
    left: [b("1400_webp/b48f6e209600481.6702ba8abd9ee.jpg", 1400, 933), b("1400_webp/a8f472209600481.6702b9165c961.jpg", 1400, 933), b("1400_webp/419e51209600481.6702b9165c3b7.jpg", 1400, 933), b("1400_webp/a76fe6209600481.6702b87276047.jpg", 1400, 933)],
    right: [b("1400_webp/e4741e209600481.6702b9165d3ba.jpg", 1400, 933), b("1400_webp/fd6f45209600481.6702b75617353.jpg", 1400, 933), b("1400_webp/dd76bb209600481.6702b87274aac.jpg", 1400, 933), b("1400_webp/2af2f3209600481.6702b87275890.jpg", 1400, 933)],
  },
  {
    slug: "thumsupcharged",
    name: "Thumsupcharged",
    service: "Graphic Design",
    year: "2024",
    location: HANOI,
    link: behance("199855917/THUMSUPCHARGED-CHALLENGER-CUP-LOKA-SPACE-X-TUC"),
    cover: cover("668b6d199855917.Y3JvcCwxNDAwLDEwOTUsMCww.gif"),
    about: "Graphic design for the Thumsupcharged Challenger Cup esports tournament, Loka Space x TUC.",
    left: [b("source/9bb760199855917.665875cad50f6.gif", 1400, 4745)],
    right: [b("source/f4f802199855917.665875cad4bdf.gif", 1400, 8610)],
  },
  {
    slug: "hoang-tu-ech",
    name: "Hoàng Tử Ếch",
    service: "Book Illustration",
    year: "2024",
    location: HANOI,
    credits: "TrunK Nguyen, Hạnh Hà, Diep Luu, Foxxym",
    link: behance("199088237/BOOK-ILLUSTRATION-HOANG-T-CH"),
    cover: cover("2e3639199088237.Y3JvcCwxMDIyLDc5OSwxODQsMjA.jpg"),
    about: "Book illustration, character design and layout for the tale of the Frog Prince.",
    left: [b("fs_webp/c5556b199088237.664e10ae8779d.jpg", 1400, 11993)],
    right: [],
  },
];

const art = (slug, side = "left", n = 0) => projects.find((p) => p.slug === slug)[side][n];

// 12 tấm của vòng xoay 3D, cách nhau 30°.
export const carousel = [
  art("artwork-2025"),
  art("year-of-the-snake"),
  art("tu-do-duoi-vung-troi"),
  art("mid-autumn", "right"),
  art("foxxym"),
  art("kingdom-of-kraven"),
  art("artwork-2025", "right"),
  art("samsung-z-flip", "right"),
  art("year-of-the-horse"),
  art("viet-nam-doc-lap", "right"),
  art("artwork-2025", "left", 2),
  art("portfolio"),
];

export const loaderImages = [
  art("artwork-2025"),
  art("kingdom-of-kraven"),
  art("year-of-the-snake"),
  art("mid-autumn", "left", 1),
  art("foxxym"),
];

export const services = [
  {
    name: "Illustration",
    tag: "Artwork",
    text: "Digital illustration for posters, books, packaging and seasonal campaigns, from first sketch to final artwork.",
    images: [art("tu-do-duoi-vung-troi"), art("year-of-the-horse"), art("samsung-z-flip", "right"), art("artwork-2025")],
    feature: art("samsung-z-flip", "left", 1),
  },
  {
    name: "Packaging & Brand Identity",
    tag: "Visual system",
    text: "Logos, patterns, packaging and merchandise that share one visual language. Basic packaging and branding identity design starts from US$300.",
    images: [art("mid-autumn"), art("foxxym"), art("viet-nam-doc-lap", "right", 1), art("year-of-the-snake")],
    feature: art("mid-autumn"),
  },
  {
    name: "Concept & Character Art",
    tag: "World building",
    text: "Environments, props and characters explored through sketches, perspective, value and color moods.",
    images: [art("tap-hoa-viet-nam"), art("kingdom-of-kraven"), art("concept-art-project", "left", 3), art("tap-hoa-viet-nam", "right")],
    feature: art("tap-hoa-viet-nam"),
  },
  {
    name: "Graphic & Motion Design",
    tag: "Screen & event",
    text: "Key visuals, event graphics, billboards and short animation made with Photoshop, Illustrator, After Effects and Blender.",
    images: [art("vietnam-film-week", "right"), art("the-kaleido-soul"), art("nick-horror"), art("vietnam-film-week", "left", 1)],
    feature: art("vietnam-film-week", "right", 1),
  },
];

export const home = {
  intro:
    "TrunK Nguyen is an illustrator and graphic designer based in Hanoi, working across illustration, packaging, concept art and motion, with a colorful perspective on everything and great passion.",
  splitVideo: art("tu-do-duoi-vung-troi"), // ảnh hoặc video: { type: "video", file: "/media/x.mp4", w, h }
  motto: "I put all my heart and soul into every artwork",
  showcaseVideo: art("tap-hoa-viet-nam", "right"),
  // Số liệu Behance xem ngày 15/12/2026.
  stats: [
    { value: projects.length, suffix: "", label: "Projects on Behance" },
    { value: 4, suffix: "", label: "Years of experience" },
    { value: 299, suffix: "", label: "Behance appreciations" },
    { value: 3831, suffix: "", label: "Project views" },
  ],
  faq: [
    { q: "What services do you offer?", tag: "Services", a: "Graphic design, illustration, concept art, packaging and branding identity, motion graphics and 3D design." },
    { q: "Are you available for freelance?", tag: "Availability", a: "Yes. I am available for freelance jobs and commissions." },
    { q: "How much does a project cost?", tag: "Pricing", a: "Basic packaging and branding identity design starts from US$300. Commissions start from US$100." },
    { q: "Which tools do you use?", tag: "Tools", a: "Photoshop, Illustrator, After Effects, Figma and Blender." },
    { q: "Where are you based?", tag: "Location", a: "I am based in Hanoi, Vietnam." },
  ],
  // Để trống thì phần lời nhận xét không hiện. Mẫu:
  // { name: "Tên khách", role: "Chức vụ — Công ty", photo: i("/media/khach.jpg", 400, 400), quote: "Nội dung" },
  testimonials: [],
};

export const marquee = [
  art("mid-autumn", "right", 2),
  art("samsung-z-flip", "left", 3),
  art("year-of-the-snake"),
  art("foxxym", "left", 4),
];

export const contact = {
  text: "Have a project or a commission in mind? Tell me about it and I will get back to you by email.",
  topics: [...services.map((s) => s.name), "Other"],
};

export const about = {
  hero: ["TrunK Nguyen is an illustrator", "and graphic designer", "based in Hanoi"],
  blocks: [
    { title: "Profile", text: "Currently, I am a graphic designer with 4 years of experience. In addition, I am also a freelance illustrator." },
    { title: "Approach", text: "With a colorful perspective on everything and great passion, I always put all my heart and soul into completing the best artworks possible." },
    { title: "Research", text: "I am currently researching AI and how to use it in my creative work." },
  ],
  images: [art("artwork-2025", "right"), art("artwork-2025", "left", 2)],
  experience: [
    { role: "CG Record", type: "Work", company: "", years: "08/2025–04/2026" },
    { role: "Sky Corporation", type: "Work", company: "", years: "07/2024–03/2025" },
    { role: "Loka Space", type: "Work", company: "", years: "05/2023–07/2024" },
    { role: "Keyframe Multimedia", type: "Education", company: "", years: "2023" },
    { role: "Posts and Telecommunications Institute of Technology", type: "Education", company: "", years: "2019–2023" },
  ],
  lists: [
    { title: "Type", items: services.map((s) => s.name) },
    { title: "Tools", items: ["Photoshop", "Illustrator", "After Effects", "Figma", "Blender"] },
    { title: "Status", items: ["Available for freelance"] },
  ],
};

export const policies = {
  image: art("foxxym", "left", 5),
  pages: [
    {
      slug: "cookies-policy", title: "Cookies Policy", left: "Cookies", right: "Tracking",
      sections: [
        ["What are cookies", "Cookies are small data files stored on your device to help improve website functionality and user experience."],
        ["How this website uses them", "This website does not set cookies of its own and does not use analytics. Your browser only remembers, for the current session, that the intro has already played."],
        ["Third-party content", "Images are loaded from Behance, fonts from Google Fonts and videos from YouTube. These services may receive technical data such as your IP address and may set their own cookies."],
        ["Managing cookies", "You can control or disable cookies through your browser settings."],
      ],
    },
    {
      slug: "privacy-policy", title: "Privacy Policy", left: "Privacy", right: "Data protection",
      sections: [
        ["Information we collect", "The contact form asks for your name, email address, phone number (optional) and message."],
        ["How we use your information", "Your information is used solely to respond to your inquiry. It is not used for unsolicited marketing."],
        ["Sharing your information", "Your personal information is not sold, rented or traded."],
        ["Third-party links", "This website contains links to external websites. We are not responsible for the privacy practices or content of those sites."],
        ["Changes to this policy", "This policy may be updated occasionally."],
      ],
    },
  ],
};
