// Đủ ảnh và video của từng dự án, đúng thứ tự trên Behance (lấy ngày 28/12/2026).
// Dùng cho trang dự án của voss/. Dự án không có ở đây thì trang lấy ảnh left/right trong content.mjs.
const CDN = "https://mir-s3-cdn-cf.behance.net/project_modules/";
/** Ảnh: đường dẫn, chiều rộng, chiều cao. */
const b = (file, w, h) => ({ type: "image", file: CDN + file, w, h });
/** Video tải lên Behance: mã video, chiều rộng, chiều cao. */
const video = (id, w, h) => ({ type: "embed", src: `https://www-ccv.adobe.io/v1/player/ccv/${id}/embed?api_key=behance1&bgcolor=%23191919`, w, h });
const youtube = (id) => ({ type: "embed", src: `https://www.youtube-nocookie.com/embed/${id}`, w: 16, h: 9 });

// Mảng lồng bên trong: các ảnh nằm chung một hàng.
export const gallery = {
  "the-kaleido-soul": [
    b("max_1200/9dfd3c258586217.6afb48575ebd7.gif", 1175, 784),
    b("1400_webp/13ad13258586217.6afb48575f1c0.jpg", 1400, 203),
    video("4tLrqHVNCBr", 600, 337),
    b("1400/c3cddb258586217.6afb4857600cc.gif", 1400, 175),
    b("1400_webp/c7ed69258586217.6afb48575fcb5.jpg", 1400, 583),
    b("1400_webp/1f3cc9258586217.6afb48575f867.jpg", 1400, 1253),
  ],
  "vietnam-film-week": [
    video("VbgJT-7CMKd", 600, 555),
    b("1400_webp/8cc5f8244754877.699e937304349.jpg", 1400, 506),
    [b("disp_webp/84e16c244754877.699e93709b206.jpg", 512, 2560), b("disp_webp/c7d6d2244754877.699e93709bfab.jpg", 512, 2560), b("disp_webp/60fa3c244754877.699e93709c5af.jpg", 512, 2560), b("disp_webp/ad6832244754877.699e93709b971.jpg", 512, 2560)],
    b("1400_webp/180120244754877.699e937172711.jpg", 1400, 58),
    b("1400_webp/8b1b44244754877.699e937173683.jpg", 1400, 58),
    b("1400_webp/63923f244754877.699e937173009.jpg", 1400, 58),
    b("1400_webp/09c51c244754877.699e93725d227.jpg", 1400, 748),
    b("1400_webp/912c5f244754877.699e93725e214.jpg", 1400, 748),
    b("1400_webp/326c65244754877.699e93725c99a.jpg", 1400, 748),
    b("1400_webp/90a172244754877.699e93725da22.jpg", 1400, 748),
    youtube("JKDknobiJ9I"),
  ],
  "year-of-the-horse": [
    b("max_1200_webp/b94e87244058949.698e9e3c19b63.jpg", 1200, 652),
    b("1400_webp/df4007244058949.698e9e3c1a562.jpg", 1400, 689),
    b("1400/fd94c2244058949.698e9e3c1b93e.gif", 1400, 1137),
    b("1400_webp/0d6403244058949.698e9e3c1afa8.jpg", 1400, 1137),
    b("1400_webp/b1e972244058949.698e9e3c1c2db.jpg", 1400, 1137),
  ],
  "nick-horror": [
    b("1400_webp/26da85243832355.698a1aef56f15.jpg", 1400, 788),
    youtube("zZ0tDI0v6qY"),
    b("1400_webp/dec9b4243832355.698a240f7cb54.jpg", 1400, 458),
    b("1400_webp/817997243832355.698a240f7c0bc.jpg", 1400, 263),
    b("1400_webp/94dc47243832355.698a240f7c653.jpg", 1400, 263),
    video("4ZYnKuFSHWZ", 600, 337),
  ],
  "viet-nam-doc-lap": [
    b("1400_webp/359cab236122139.68e554872cdf0.jpg", 1400, 790),
    b("1400_webp/735c7a236122139.68e554872d78b.jpg", 1400, 2190),
    b("1400_webp/23ea61236122139.68e554872b813.jpg", 1400, 1520),
    b("1400_webp/df408a236122139.68e554872ae7c.jpg", 1400, 1792),
    b("1400_webp/c09c0c236122139.68e554872c24d.jpg", 1400, 1234),
  ],
  "tu-do-duoi-vung-troi": [
    b("1400_webp/93f7e3233462329.68affc15918d0.jpg", 1400, 1137),
    b("1400/ed028e233462329.68affc1590ede.gif", 1400, 1137),
  ],
  "artwork-2025": [
    b("1400_webp/382457232167047.6896bd7317461.jpg", 1400, 1565),
    b("1400_webp/58df55232167047.6896bd73a65dc.jpg", 1400, 1738),
    b("1400_webp/71cd90232167047.6896bd73a6da5.jpg", 1400, 1738),
    b("1400_webp/df4f88232167047.6896bd7446882.jpg", 1400, 2101),
    b("1400_webp/3c7fa4232167047.6896bd7447125.jpg", 1400, 2101),
    b("max_1200_webp/568c51232167047.6896bd74dc48d.jpg", 1080, 1371),
  ],
  "foxxym": [
    b("1400_webp/149df1228274383.6850474151fba.jpg", 1400, 1000),
    b("1400_webp/3f8aa4228274383.685047414e644.jpg", 1400, 788),
    b("1400_webp/91bff1228274383.6850474150ab3.jpg", 1400, 788),
    b("1400_webp/ccde1c228274383.68504741539b0.jpg", 1400, 788),
    b("1400_webp/eed639228274383.6850474152aae.jpg", 1400, 788),
    b("1400_webp/3c6b23228274383.685047415129b.jpg", 1400, 788),
    b("1400_webp/17fe10228274383.6850474150340.jpg", 1400, 788),
    b("1400_webp/afe977228274383.685047414fca1.jpg", 1400, 788),
    b("1400_webp/c64d12228274383.6850474153f75.jpg", 1400, 192),
    b("1400/3667b3228274383.685047415253f.gif", 1400, 365),
    b("1400_webp/eeec36228274383.685047414f67b.jpg", 1400, 192),
    b("1400_webp/3923b7228274383.6850474153257.jpg", 1400, 935),
    b("1400_webp/f36b41228274383.685047414eedc.jpg", 1400, 2366),
    b("1400_webp/da3536228274383.6850474151898.jpg", 1400, 935),
  ],
  "kingdom-of-kraven": [
    b("1400_webp/5120e5227246483.683cfcc803d01.jpg", 1400, 1400),
    b("1400_webp/97d647227246483.683cfcc804560.jpg", 1400, 777),
  ],
  "year-of-the-snake": [
    b("1400/dd35e6217420177.6790804a83188.gif", 1400, 560),
    b("1400_webp/b8ce7c217420177.679071c737a61.jpg", 1400, 402),
    b("1400_webp/a857cc217420177.679071c73681f.jpg", 1400, 1044),
    b("1400_webp/6debf9217420177.679073f3d8860.jpg", 1400, 1044),
    b("1400_webp/6a1eb1217420177.679073f3d9167.jpg", 1400, 1044),
    b("1400_webp/1ca43c217420177.679073f3d9acc.jpg", 1400, 1400),
  ],
  "samsung-z-flip": [
    b("1400/87ed56214068401.675151d1b8631.gif", 1400, 467),
    b("1400/ef70df214068401.67516a2ef0429.gif", 1400, 54),
    b("1400_webp/92b263214068401.67516a2eeef91.jpg", 1400, 720),
    b("1400/f9e8cb214068401.67516a2ef1eb2.gif", 1400, 54),
    b("1400_webp/79fdaf214068401.67516a2eef67e.jpg", 1400, 1127),
    b("1400/bd4e53214068401.67516a2ef127e.gif", 1400, 54),
    b("1400_webp/c899a2214068401.67516a2eefdc6.jpg", 1400, 782),
    b("1400_webp/d12dd8214068401.67516a2eee8ea.jpg", 1400, 782),
    b("1400_webp/49f798214068401.67516a2ef0b82.jpg", 1400, 782),
    b("1400_webp/77e49b214068401.67516a2ef18e5.jpg", 1400, 999),
    b("1400_webp/8f5edb214068401.67516a2eee199.jpg", 1400, 976),
    b("1400_webp/68b69d214068401.67516a2eed9df.jpg", 1400, 2099),
  ],
  "tap-hoa-viet-nam": [
    b("1400_webp/2e0ef6211199441.671f041f80413.jpg", 1400, 758),
    b("1400_webp/abb2ab211199441.671f041f80ba2.jpg", 1400, 758),
    b("1400_webp/ae7eb3211199441.671f041f81a8c.jpg", 1400, 758),
    b("1400_webp/f86ed8211199441.671f041f7fb6d.jpg", 1400, 758),
    b("1400_webp/a27f98211199441.671f041f8132b.jpg", 1400, 758),
  ],
  "concept-art-project": [
    b("1400_webp/b48f6e209600481.6702ba8abd9ee.jpg", 1400, 933),
    b("1400_webp/e4741e209600481.6702b9165d3ba.jpg", 1400, 933),
    b("1400_webp/a8f472209600481.6702b9165c961.jpg", 1400, 933),
    b("1400_webp/fd6f45209600481.6702b75617353.jpg", 1400, 933),
    b("1400_webp/419e51209600481.6702b9165c3b7.jpg", 1400, 933),
    b("1400_webp/dd76bb209600481.6702b87274aac.jpg", 1400, 933),
    b("1400_webp/a76fe6209600481.6702b87276047.jpg", 1400, 933),
    b("1400_webp/2af2f3209600481.6702b87275890.jpg", 1400, 933),
    b("1400_webp/98d218209600481.6702b87275115.jpg", 1400, 933),
    b("1400_webp/1f5ad7209600481.6702b87274409.jpg", 1400, 933),
  ],
};
