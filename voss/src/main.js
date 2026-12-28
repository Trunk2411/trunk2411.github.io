(() => {
  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => [...root.querySelectorAll(s)];
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Hiệu ứng vào khi cuộn tới ---------- */
  // Phần tử chưa vào chỉ trong suốt, không bị dịch chuyển, nên vị trí đo luôn đúng.
  const observer = new IntersectionObserver((entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      target.classList.add("in");
      observer.unobserve(target);
    }
  }); // không đặt lề dưới: phần tử sát đáy trang sẽ không bao giờ qua được lề và nằm ẩn mãi
  for (const el of $$("[data-in]")) observer.observe(el);

  /* ---------- Vạch chuyển cảnh: lần lượt hiện ra khi cuộn tới ---------- */
  const bands = reduced ? [] : $$(".stripes:not(.still)").map((el) => ({ el, bars: $$("i", el), now: 0 }));
  if (bands.length) {
    let queued = 0;
    const paint = () => {
      queued = 0;
      let moving = false;
      for (const band of bands) {
        const { bottom } = band.el.getBoundingClientRect();
        // Bắt đầu khi cả dải đã lọt vào màn hình, xong sau nửa màn hình cuộn (hoặc khi chạm cuối trang).
        const left = document.documentElement.scrollHeight - (bottom + scrollY);
        const range = Math.max(1, Math.min(innerHeight * 0.5, left));
        const goal = Math.max(0, Math.min(1, (innerHeight - bottom) / range));
        // Đuổi theo vị trí cuộn cho mượt, không giật theo từng nấc chuột.
        band.now += (goal - band.now) * 0.12;
        if (Math.abs(goal - band.now) < 0.002) band.now = goal;
        else moving = true;
        band.el.style.setProperty("--on", band.now.toFixed(3));
        const last = band.bars.length - 1;
        band.bars.forEach((bar, k) => {
          // Vạch sát mảng đen mọc trước, vạch xa nhất mọc sau cùng.
          const t = Math.max(0, Math.min(1, band.now * 2.2 - 1.2 * (1 - k / last)));
          bar.style.transform = `scaleY(calc(var(--s) * ${(1 - (1 - t) ** 3).toFixed(3)}))`;
        });
      }
      if (moving) queue();
    };
    const queue = () => { queued ||= requestAnimationFrame(paint); };
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    addEventListener("load", queue);
    paint();
  }

  /* ---------- Menu di động ---------- */
  const nav = $(".nav");
  const burger = $(".burger");
  const setMenu = (open) => {
    nav.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", open);
    document.documentElement.style.overflow = open ? "hidden" : "";
    for (const el of $$("main, .footer")) el.inert = open;
  };
  burger.addEventListener("click", () => setMenu(!nav.classList.contains("open")));
  addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !nav.classList.contains("open")) return;
    setMenu(false);
    burger.focus();
  });
  matchMedia("(min-width: 810px)").addEventListener("change", () => setMenu(false));
  // Quay lại bằng nút Back: trình duyệt có thể khôi phục trang đang mở menu.
  addEventListener("pageshow", (e) => { if (e.persisted) setMenu(false); });

  /* ---------- Chế độ sáng / tối ---------- */
  // Mặc định tối; lựa chọn được nhớ trong localStorage và áp dụng sớm bởi script ở <head>.
  const theme = $(".theme");
  if (theme) {
    const root = document.documentElement;
    const apply = (light) => {
      root.classList.toggle("light", light);
      theme.setAttribute("aria-pressed", light);
      $('meta[name="theme-color"]').content = light ? "#fffbf5" : "#000000";
      $(".flow-bg")?.dispatchEvent(new Event("redraw"));
    };
    apply(root.classList.contains("light"));
    theme.addEventListener("click", () => {
      const light = !root.classList.contains("light");
      try { localStorage.theme = light ? "light" : "dark"; } catch { /* trình duyệt chặn lưu trữ: chỉ đổi ở trang này */ }
      if (document.startViewTransition && !reduced) document.startViewTransition(() => apply(light));
      else apply(light);
    });
    // Quay lại bằng nút Back: trang cũ có thể còn chế độ trước đó.
    addEventListener("pageshow", (e) => {
      if (!e.persisted) return;
      try { apply(localStorage.theme === "light"); } catch { /* giữ nguyên */ }
    });
  }

  /* ---------- Vật thể bám con trỏ ---------- */
  // Nằm bên phải con trỏ dx, canh giữa theo chiều dọc rồi lệch dy, đuổi theo bằng lò xo.
  function follower(el, dy, dx = 100) {
    const pos = { x: 0, y: 0, vx: 0, vy: 0 };
    const goal = { x: 0, y: 0 };
    let shown = false;
    let last = 0;
    let frame = 0;
    const tick = (now) => {
      const dt = Math.min(Math.max(now - last, 0) / 1000, 1 / 30);
      last = now;
      for (const k of ["x", "y"]) {
        pos[`v${k}`] += ((goal[k] - pos[k]) * 500 - pos[`v${k}`] * 36) * dt;
        pos[k] += pos[`v${k}`] * dt;
      }
      el.style.transform = `translate3d(${pos.x.toFixed(1)}px, ${pos.y.toFixed(1)}px, 0)`;
      const still = Math.hypot(goal.x - pos.x, goal.y - pos.y) < 0.1 && Math.hypot(pos.vx, pos.vy) < 1;
      frame = still ? 0 : requestAnimationFrame(tick);
    };
    return {
      move(point) {
        goal.x = point.x + dx;
        goal.y = point.y - el.offsetHeight / 2 + dy;
        if (!shown || reduced) Object.assign(pos, goal, { vx: 0, vy: 0 });
        if (!frame) { last = performance.now(); frame = requestAnimationFrame(tick); }
      },
      show(on) { shown = on; el.classList.toggle("on", on); },
    };
  }

  /** Hiện `el` khi chuột ở trên `selector`; xét lại cả khi trang cuộn dưới con trỏ. Trả về hàm lấy mục đang trỏ. */
  // `place(mục, chuột)` trả về điểm đặt riêng; không có thì bám theo con trỏ.
  function track(el, selector, dy, onTarget, place) {
    const f = follower(el, dy, place ? 0 : 100);
    let point = null;
    let current = null;
    const update = (target) => {
      const hit = target?.closest?.(selector) ?? null;
      if (hit) f.move(place ? place(hit, point) : point);
      if (hit === current) return;
      current = hit;
      if (hit) onTarget(hit);
      f.show(Boolean(hit));
    };
    addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      point = { x: e.clientX, y: e.clientY };
      update(e.target);
    }, { passive: true });
    addEventListener("scroll", () => { if (point) update(document.elementFromPoint(point.x, point.y)); }, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => { point = null; update(null); });
    // refresh: tính lại chỗ đặt khi kích thước vật thể vừa đổi
    return Object.assign(() => current, { refresh: () => { if (current && point) f.move(place ? place(current, point) : point); } });
  }

  /* ---------- Con trỏ riêng có nhãn tên ---------- */
  // Dải hoàng hôn vàng, cam, đỏ, hồng, tím rồi quay ngược lại, không qua xanh: sắc độ chạy theo quãng đường chuột đi, dùng chung cho nhãn và ô bàn cờ.
  let hue = 100;
  const rainbow = (shift = 0, light = 0.8) => {
    const span = 135; // từ tím (310°) tới vàng (85°)
    const at = (((hue + shift) % (2 * span)) + 2 * span) % (2 * span);
    return `oklch(${light} 0.17 ${(310 + (at < span ? at : 2 * span - at)) % 360})`;
  };
  {
    let before = null;
    const root = document.documentElement;
    document.body.insertAdjacentHTML("beforeend", `<svg class="pointer" viewBox="0 0 22 22" aria-hidden="true"><path d="M1 1 20 9.5 11.5 12.5 7.5 20.5Z"/></svg><div class="pointer pointer-label" aria-hidden="true"></div>`);
    const tip = $("svg.pointer");
    const label = $(".pointer-label");
    const f = follower(label, 30, 14);
    const hide = () => { root.classList.remove("has-cursor"); f.show(false); };
    const update = (e) => {
      // Ô nhập chữ và video giữ con trỏ của trình duyệt.
      if (e.pointerType !== "mouse" || e.target.closest?.("input:not([type=checkbox]), textarea, iframe")) return hide();
      const text = e.target.closest?.(".fox-hit") ? "DRAG" : "TRUNK";
      if (label.textContent !== text) label.textContent = text;
      tip.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      if (before) hue += Math.hypot(e.clientX - before.x, e.clientY - before.y) * 0.3;
      before = { x: e.clientX, y: e.clientY };
      tip.style.fill = label.style.background = rainbow();
      f.move(before);
      f.show(true);
      root.classList.add("has-cursor");
    };
    addEventListener("pointermove", update, { passive: true });
    addEventListener("pointerover", update, { passive: true });
    root.addEventListener("pointerleave", hide);
  }

  /* ---------- Ô bàn cờ bật lên theo vệt chuột, trên mọi trang ---------- */
  if (!reduced && matchMedia("(any-hover: hover)").matches) {
    // Hai lớp: trong màn hình cáo (ô nằm sau cáo), và lớp phủ cho phần còn lại của trang.
    const heroLayer = $(".trail");
    const pageLayer = document.createElement("div");
    pageLayer.className = "trail trail-page";
    pageLayer.setAttribute("aria-hidden", "true");
    document.body.append(pageLayer);
    let trail = pageLayer;
    const CELL = 30; // khớp .trail i trong styles.css
    const GLYPHS = "TRUNK&$>/+";
    const lit = new Map(); // "lớp,cột,hàng" → hẹn giờ tắt
    let from = null;
    const light = (col, row, life, shift) => {
      const key = `${trail === heroLayer},${col},${row}`;
      let cell = lit.get(key);
      if (!cell) {
        const el = document.createElement("i");
        // Phần lớn là màu cầu vồng đậm nhạt xen kẽ, điểm vài ô đen và trắng.
        const pick = Math.random();
        if (pick < 0.12) el.className = "dark";
        else if (pick > 0.12 + 0.1) el.style.background = rainbow(shift, (col + row) % 2 ? 0.7 : 0.84);
        if (Math.random() < 0.35) el.textContent = GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
        el.style.left = `${col * CELL}px`;
        el.style.top = `${row * CELL}px`;
        trail.append(el);
        lit.set(key, cell = { el });
      }
      clearTimeout(cell.timer);
      cell.timer = setTimeout(() => {
        lit.delete(key);
        cell.el.classList.add("off"); // mờ đi rồi mới gỡ
        setTimeout(() => cell.el.remove(), 260);
      }, life);
    };
    document.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      // Không bật ô trên dải chức danh và form (che chữ), cũng như trên dàn dự án (đã có hiệu ứng tờ giấy).
      if (e.target.closest(".hero-roles, form, .pile-deck a, .dragging, .nav.open")) { from = null; return; }
      const layer = heroLayer && e.target.closest(".hero") ? heroLayer : pageLayer;
      if (layer !== trail) { trail = layer; from = null; }
      const box = trail.getBoundingClientRect();
      const to = { x: e.clientX - box.left, y: e.clientY - box.top };
      from ??= to;
      // Đi từng nửa ô để chuột lướt nhanh không bị đứt vệt.
      const steps = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / (CELL / 2)));
      for (let n = 1; n <= steps; n++) {
        const col = Math.floor((from.x + ((to.x - from.x) * n) / steps) / CELL);
        const row = Math.floor((from.y + ((to.y - from.y) * n) / steps) / CELL);
        const fresh = !lit.has(`${trail === heroLayer},${col},${row}`);
        const shift = (n / steps - 1) * 40; // lướt nhanh: rải dải màu dọc đường đi
        light(col, row, trail === heroLayer ? 900 : 520, shift);
        if (!fresh) continue;
        for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          if (Math.random() < 0.4) light(col + dc, row + dr, (350 + Math.random() * 450) * (trail === heroLayer ? 1 : 0.6), shift + 30);
        }
      }
      from = to;
    }, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => { from = null; });
    addEventListener("scroll", () => { from = null; }, { passive: true });
  }

  /* ---------- Trang chủ: dàn dự án xoè ra rồi lướt theo cuộn ---------- */
  const pile = $(".pile");
  if (pile) {
    const deck = $(".pile-deck");
    const cards = $$(".pile-deck > div");
    const captions = $(".pile-names");
    const names = $$(".pile-names > p");
    const last = cards.length - 1;
    const clamp = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
    const ease = (t) => t * t * (3 - 2 * t);
    const [OPEN, END] = [0.16, 0.97]; // phần quãng cuộn: xoè xong, lướt xong
    // Giá trị đang vẽ, trôi dần về đích: open 0 chồng, 1 xoè; pan là dự án ở giữa.
    // lift: mỗi thẻ được chuột chỉ vào tới đâu, 0 tới 1.
    let at = null;
    const lift = cards.map(() => 0);
    let hovered = -1;
    let active = -1;
    let queued = 0;
    let then = 0;

    /* Mỗi thẻ là một tờ giấy (vẽ bằng paper.js): góc gần chuột cong lên, bỏ chuột ra thì rung nhẹ rồi phẳng lại.
       Trạng thái lò xo: x, y là vị trí chuột trên thẻ (-1 tới 1), k là độ cong. */
    const sheets = new Map();
    const pointer = { x: 0, y: 0 };
    const lay = (k) => {
      const link = cards[k].firstElementChild;
      const image = sources[k];
      if (sheets.has(k) || !window.paper || !image?.complete || !image.naturalWidth) return;
      const veil = getComputedStyle(link, "::after").backgroundColor.match(/[\d.]+/g).slice(0, 3).map((v) => v / 255);
      sheets.set(k, { link, image, veil, canvas: document.createElement("canvas"), x: pointer.x * 0.3, y: pointer.y * 0.3, k: 0, vx: 0, vy: 0, vk: 0, phase: 0 });
    };
    const drop = (k) => {
      const { link, canvas } = sheets.get(k);
      link.classList.remove("paper");
      canvas.remove();
      sheets.delete(k);
    };
    const bend = (k, sheet, dt, width, height) => {
      const held = k === hovered;
      const goal = held ? { x: pointer.x, y: pointer.y, k: 1 } : { x: sheet.x, y: sheet.y, k: 0 };
      for (let left = dt / 1000; left > 0; left -= 0.008) {
        const h = Math.min(left, 0.008);
        for (const key in goal) {
          sheet["v" + key] += ((goal[key] - sheet[key]) * 90 - sheet["v" + key] * 11) * h;
          sheet[key] += sheet["v" + key] * h;
        }
      }
      const speed = Math.hypot(sheet.vx, sheet.vy, sheet.vk);
      sheet.phase += dt * 0.012;
      const still = speed < 0.01 && Object.keys(goal).every((key) => Math.abs(goal[key] - sheet[key]) < 0.003);
      const drawn = !(still && !held) && window.paper(sheet.canvas, sheet.image, {
        ...sheet, width, height, wave: Math.min(0.045, speed * 0.008), dim: +cards[k].style.getPropertyValue("--dim"),
      });
      if (!drawn) { drop(k); return false; }
      if (!sheet.canvas.isConnected) {
        sheet.link.append(sheet.canvas);
        sheet.link.classList.add("paper");
      }
      return !still;
    };

    // paper.js cần ảnh đọc được (CORS). Bản trình duyệt đã lưu cho <img> thường không kèm quyền đó, nên tải bản riêng
    // bằng địa chỉ khác, chỉ khi máy có chuột và chỉ cho các thẻ ở gần.
    const mouse = matchMedia("(hover: hover)");
    const sources = cards.map(() => null);
    const prepare = (k) => {
      const image = $("img", cards[k]);
      if (sources[k] || !image.complete || !image.naturalWidth) return;
      sources[k] = new Image();
      sources[k].crossOrigin = "anonymous";
      sources[k].onload = queue;
      sources[k].src = `${image.currentSrc}?paper`;
    };

    const goals = () => {
      const { top, height } = pile.getBoundingClientRect();
      const s = clamp(-top / (height - innerHeight));
      const u = clamp((s - OPEN) / (END - OPEN)) * last;
      const pan = Math.floor(u) + ease(u % 1); // nán lại một nhịp ở mỗi dự án
      return { open: clamp((s - 0.01) / (OPEN - 0.01)), pan };
    };

    const paint = (time) => {
      queued = 0;
      document.documentElement.classList.toggle("past", scrollY > innerHeight * 0.55);
      if (reduced) return; // CSS hiện lưới ảnh thay thế
      const frame = pile.getBoundingClientRect();
      document.documentElement.classList.toggle("stage", frame.top < innerHeight * 0.4 && frame.bottom > innerHeight * 0.75);
      const goal = goals();
      const dt = clamp(time - then, 8, 50);
      then = time;
      let moving = false;
      const near = 1 - Math.exp(-dt / 130);
      at ??= { ...goal };
      for (const key in goal) {
        const gap = goal[key] - at[key];
        if (Math.abs(gap) < 0.0005) at[key] = goal[key];
        else { at[key] += gap * (1 - Math.exp(-dt / 170)); moving = true; }
      }
      lift.forEach((v, k) => {
        const gap = (k === hovered ? 1 : 0) - v;
        if (Math.abs(gap) < 0.002) lift[k] += gap;
        else { lift[k] += gap * near; moving = true; }
      });
      const other = Math.max(...lift.map((v, k) => v * clamp(Math.abs(k - at.pan)))); // đang chỉ vào thẻ bên cạnh
      const [size, tall] = [cards[0].offsetWidth, cards[0].offsetHeight];

      const side = (d) => clamp(d, -1, 1) * size * 0.46; // chỗ trống hai bên thẻ đang chọn
      const up = ease(clamp(at.open / 0.6)); // cả chồng dựng thẳng trước
      const o = ease(clamp((at.open - 0.35) / 0.65)); // rồi mới trượt ra hai bên
      cards.forEach((card, k) => {
        const d = k - at.pan;
        const away = ease(clamp(Math.abs(d)));
        const x = d * size * 0.24 + side(d);
        const dim = away * clamp(0.38 + 0.17 * Math.abs(d), 0, 0.97) * (1 - lift[k]) + (1 - away) * 0.35 * other;
        card.style.transform =
          `translate3d(${(x * o).toFixed(2)}px,${(-0.015 * size * lift[k] * away * o).toFixed(2)}px,${(-(0.34 + 0.13 * Math.abs(d)) * size * away * o).toFixed(2)}px)` +
          ` rotateX(${(50 * (1 - up)).toFixed(2)}deg) rotateZ(${(-26 * (1 - up)).toFixed(2)}deg) rotateY(${((-30 + 8 * lift[k]) * Math.sign(d) * away * o).toFixed(2)}deg)` +
          ` translateZ(${((last / 2 - k) * 4 * (1 - o)).toFixed(2)}px) scale(${(0.72 + 0.28 * up).toFixed(4)})`;
        card.style.setProperty("--dim", (o * dim).toFixed(3));
      });
      if (mouse.matches && at.open > 0.5) cards.forEach((_, k) => { if (Math.abs(k - at.pan) < 5) prepare(k); });
      if (hovered >= 0) lay(hovered);
      for (const [k, sheet] of sheets) if (bend(k, sheet, dt, size, tall)) moving = true;
      if (moving) queue();
      captions.style.setProperty("--q", (at.pan / last).toFixed(4));

      const next = hovered < 0 ? Math.round(goal.pan) : hovered;
      if (next === active) return;
      active = next;
      names.forEach((el, k) => el.classList.toggle("on", k === active));
    };
    const queue = () => { queued ||= requestAnimationFrame(paint); };
    const hover = (k) => { hovered = k; queue(); };

    // Cuộn thì dự án ở giữa được chọn; chỉ khi chuột thật sự di chuyển mới chọn theo chuột.
    addEventListener("scroll", () => { hovered = -1; queue(); }, { passive: true });
    addEventListener("resize", queue);
    deck.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse" || !(at?.open > 0.9)) return;
      const card = e.target.closest(".pile-deck > div");
      if (!card) return hover(-1);
      const box = card.getBoundingClientRect();
      pointer.x = clamp(((e.clientX - box.left) / box.width) * 2 - 1, -1, 1);
      pointer.y = clamp(((e.clientY - box.top) / box.height) * 2 - 1, -1, 1);
      hover(cards.indexOf(card));
    });
    deck.addEventListener("pointerleave", () => hover(-1));
    // Đi bằng phím Tab: cuộn trang tới đúng dự án, không để trình duyệt tự kéo lệch khung.
    deck.addEventListener("focusin", (e) => {
      if (!e.target.matches(":focus-visible")) return;
      const s = OPEN + (END - OPEN) * (cards.indexOf(e.target.parentElement) / last);
      // Đợi trình duyệt tự cuộn tới phần tử xong rồi mới đặt lại vị trí.
      requestAnimationFrame(() => {
        deck.parentElement.scrollLeft = 0;
        scrollTo({ top: pile.getBoundingClientRect().top + scrollY + s * (pile.offsetHeight - innerHeight), behavior: "instant" });
      });
    });

    /* Lướt ngang: lăn ngang (touchpad, Shift + lăn chuột), kéo bằng chuột hoặc vuốt ngang trên điện thoại.
       Tất cả chỉ đổi vị trí cuộn dọc của trang, nên cuộn dọc và lướt ngang luôn khớp nhau. */
    const pin = deck.parentElement;
    const spot = () => {
      const { top, height } = pile.getBoundingClientRect();
      return { s: -top / (height - innerHeight), start: top + scrollY, run: height - innerHeight };
    };
    const slide = (s, from, behavior = "instant") => {
      const { start, run } = spot();
      // Không trôi ra khỏi dàn dự án, cũng không gập lại khi đã xoè.
      scrollTo({ top: start + clamp(s, Math.min(OPEN, from), Math.max(END, from)) * run, behavior });
    };
    pin.addEventListener("wheel", (e) => {
      if (e.ctrlKey || Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      const { s, run } = spot();
      if (s < 0 || s > 1) return;
      e.preventDefault(); // cũng chặn trình duyệt lùi trang khi vuốt ngang
      slide(s + (e.deltaX * (e.deltaMode ? 33 : 1)) / run, s);
    }, { passive: false });

    const one = (END - OPEN) / last; // quãng cuộn của một dự án
    let drag = null;
    pin.addEventListener("dragstart", (e) => e.preventDefault());
    pin.addEventListener("pointerdown", (e) => {
      const { s } = spot();
      drag = e.isPrimary && e.button === 0 && s >= 0 && s <= 1 ? { id: e.pointerId, x: e.clientX, s, on: false, last: e.clientX, time: e.timeStamp, speed: 0 } : null;
    });
    pin.addEventListener("pointermove", (e) => {
      if (drag?.id !== e.pointerId) return;
      const dx = e.clientX - drag.x;
      if (!drag.on) {
        if (Math.abs(dx) < 6) return;
        drag.on = true;
        pin.setPointerCapture(e.pointerId);
        pin.classList.add("dragging");
      }
      const dt = Math.max(1, e.timeStamp - drag.time);
      drag.speed += ((e.clientX - drag.last) / dt - drag.speed) * Math.min(1, dt / 40);
      drag.last = e.clientX;
      drag.time = e.timeStamp;
      slide(drag.s - (dx / (cards[0].offsetWidth * 0.7)) * one, drag.s); // 0.7: khoảng cách hai dự án, ảnh đi sát theo tay
    });
    const release = (e) => {
      if (drag?.id !== e.pointerId) return;
      const { on, speed, time, s: from } = drag;
      drag = null;
      if (!on) return;
      pin.classList.remove("dragging");
      // Buông tay: đà chỉ đẩy thêm hơn nửa nhịp, nên vuốt nhẹ một cái là sang đúng một dự án.
      const flick = e.type === "pointerup" && e.timeStamp - time < 80 ? clamp(speed * 1.2, -0.6, 0.6) : 0;
      const u = (spot().s - OPEN) / one - flick;
      slide(OPEN + clamp(Math.round(u), 0, last) * one, Math.max(from, OPEN), "smooth");
      // Vừa kéo xong thì không tính là bấm vào dự án.
      const block = (c) => { c.preventDefault(); c.stopPropagation(); };
      addEventListener("click", block, true);
      setTimeout(() => removeEventListener("click", block, true), 50);
    };
    pin.addEventListener("pointerup", release);
    pin.addEventListener("pointercancel", release);
    paint(performance.now());
  }

  /* ---------- About: danh sách mở/đóng ---------- */
  const jobs = $$(".job");
  if (jobs.length) {
    const cursor = $(".cursor-arrow");
    const aim = (job) => cursor.classList.toggle("up", job.classList.contains("open"));
    const hovered = track(cursor, ".job", -120, aim);
    for (const job of jobs) {
      $("button", job).addEventListener("click", () => {
        const open = !job.classList.contains("open");
        for (const other of jobs) {
          other.classList.toggle("open", other === job && open);
          $("button", other).setAttribute("aria-expanded", other === job && open);
        }
        if (hovered()) aim(hovered());
      });
    }
  }

  /* ---------- Form ---------- */
  const form = $("form");
  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const { email, endpoint } = form.dataset;
    const data = Object.fromEntries(new FormData(form));
    const status = $(".status", form);
    if (!endpoint) {
      const subject = `${data.commission ? "Commission" : "Message"} from ${data.name}`;
      const body = `${data.message}\n\n${data.name}\n${data.email}`;
      location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      status.textContent = `Your email app should open with the message ready to send. If it does not, write to ${email}.`;
      return;
    }
    const button = $("button", form);
    button.disabled = true;
    status.textContent = "Sending…";
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(res.status);
      // Trả form về ban đầu, phòng khi khách bấm Back từ trang cảm ơn.
      form.reset();
      button.disabled = false;
      status.textContent = "";
      location.href = "thankyou.html";
    } catch {
      status.textContent = `The message was not sent. Try again, or write to ${email}.`;
      button.disabled = false;
    }
  });
})();
