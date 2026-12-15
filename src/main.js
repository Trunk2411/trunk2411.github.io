(() => {
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  /* ---------- Màn chờ ---------- */
  async function runLoader() {
    const loader = $(".loader");
    if (!loader || !root.classList.contains("loading")) return;
    const images = $$("img", loader);
    let n = 0;
    const show = () => images.forEach((img, k) => img.classList.toggle("on", k === n % images.length));
    show();
    const flicker = setInterval(() => { n++; show(); }, 140);
    await wait(2000);
    loader.classList.add("leaving");
    await wait(600);
    clearInterval(flicker);
    loader.classList.add("gone");
    // Nội dung bên dưới bắt đầu hiện trong lúc màn đen mờ dần.
    setTimeout(() => root.classList.remove("loading"), 900);
  }

  /* ---------- Tách dòng và trượt chữ lên ---------- */
  function splitLines(el) {
    const original = el.innerHTML;
    const words = [];
    for (const node of [...el.childNodes]) {
      if (node.nodeType !== Node.TEXT_NODE) continue;
      const frag = document.createDocumentFragment();
      for (const part of node.textContent.split(/(\s+)/)) {
        if (!part.trim()) { frag.append(part); continue; }
        const span = document.createElement("span");
        span.textContent = part;
        words.push(span);
        frag.append(span);
      }
      node.replaceWith(frag);
    }
    const lines = [];
    let top = null;
    for (const word of words) {
      if (top === null || Math.abs(word.offsetTop - top) > 2) { lines.push([]); top = word.offsetTop; }
      lines.at(-1).push(word.textContent);
    }
    el.replaceChildren(...lines.map((line, n) => {
      const outer = document.createElement("span");
      const inner = document.createElement("span");
      outer.className = "line";
      outer.style.setProperty("--l", n);
      inner.textContent = line.join(" ");
      outer.append(inner);
      return outer;
    }));
    el.classList.add("split-lines");
    // Xong hiệu ứng thì trả lại HTML gốc để chữ tự xuống dòng khi đổi kích thước.
    return () => {
      el.innerHTML = original;
      el.classList.add("shown");
      el.classList.remove("split-lines", "in");
    };
  }

  function setupReveals() {
    const targets = $$("[data-lines]");
    if (reduced) { targets.forEach((el) => el.classList.add("shown")); return; }
    const io = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        io.unobserve(target);
        const restore = splitLines(target);
        const count = target.children.length;
        target.getBoundingClientRect(); // chốt trạng thái đầu trước khi chuyển động
        target.classList.add("in");
        setTimeout(restore, 1000 + count * 70);
      }
    }, { rootMargin: "0px 0px -4% 0px" });
    targets.forEach((el) => io.observe(el));
  }

  /* ---------- Video: chỉ tải và chạy khi gần khung nhìn ---------- */
  function setupVideos() {
    const io = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (isIntersecting) {
          if (!target.src) target.src = target.dataset.src;
          if (reduced) target.preload = "metadata";
          else target.play().catch(() => {});
        } else if (target.src) target.pause();
      }
    }, { rootMargin: "300px" });
    $$("video[data-src]").forEach((v) => io.observe(v));
  }

  /* ---------- Điều hướng, đồng hồ ---------- */
  function setupNav() {
    const nav = $(".nav");
    const button = $(".menu-btn", nav);
    let last = scrollY;
    addEventListener("scroll", () => {
      const y = Math.max(0, scrollY);
      if (Math.abs(y - last) < 4) return;
      nav.classList.toggle("up", y > last && y > 60);
      last = y;
    }, { passive: true });

    const setOpen = (open) => {
      nav.classList.toggle("open", open);
      root.classList.toggle("menu-open", open);
      button.setAttribute("aria-expanded", open);
    };
    button.addEventListener("click", () => setOpen(!nav.classList.contains("open")));
    addEventListener("keydown", (e) => {
      if (e.key === "Escape" && nav.classList.contains("open")) { setOpen(false); button.focus(); }
    });
    matchMedia("(min-width: 810px)").addEventListener("change", () => setOpen(false));
    // Quay lại từ bfcache: không để menu kẹt ở trạng thái mở.
    addEventListener("pageshow", (e) => { if (e.persisted) setOpen(false); });

    const clock = $("[data-clock]", nav);
    const format = new Intl.DateTimeFormat("en-GB", {
      timeZone: clock.dataset.clock, hour: "2-digit", minute: "2-digit", second: "2-digit", timeZoneName: "shortOffset",
    });
    const tick = () => { clock.textContent = format.format(new Date()); };
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- Nhãn chạy theo con trỏ ---------- */
  function setupCursor() {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches || !$("[data-cursor]")) return;
    const label = document.createElement("div");
    label.className = "cursor mono";
    label.setAttribute("aria-hidden", "true");
    document.body.append(label);
    let x = 0, y = 0;
    const update = (target) => {
      const host = target?.closest?.("[data-cursor]");
      label.classList.toggle("on", !!host);
      if (host) label.textContent = `[${host.dataset.cursor}]`;
    };
    addEventListener("pointermove", (e) => {
      ({ clientX: x, clientY: y } = e);
      label.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
      update(e.target);
    }, { passive: true });
    addEventListener("scroll", () => { if (x || y) update(document.elementFromPoint(x, y)); }, { passive: true });
    root.addEventListener("pointerleave", () => update(null));
  }

  /* ---------- Hiệu ứng theo cuộn ---------- */
  // Section ghim cao hơn màn hình: cho cuộn hết nội dung rồi mới ghim.
  function setupStack() {
    const section = $(".what");
    if (!section) return;
    const measure = () => section.style.setProperty("--stick", `${Math.min(0, innerHeight - section.offsetHeight)}px`);
    new ResizeObserver(measure).observe(section);
    addEventListener("resize", measure);
  }

  function setupScrollEffects() {
    const showcase = $(".showcase");
    const cards = $$(".sticky-card");
    if (!showcase && !cards.length) return;
    let queued = false;
    const update = () => {
      queued = false;
      if (showcase) {
        const { top, height } = showcase.getBoundingClientRect();
        showcase.style.setProperty("--p", clamp(-top / (height - innerHeight), 0, 1).toFixed(4));
      }
      if (reduced) return;
      const tops = cards.map((card) => card.getBoundingClientRect());
      cards.forEach((card, n) => {
        const next = tops[n + 1];
        const covered = next ? clamp(1 - (next.top - tops[n].top) / tops[n].height, 0, 1) : 0;
        card.style.setProperty("--scale", (1 - covered * 0.02).toFixed(4));
      });
    };
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    update();
  }

  function setupCounters() {
    if (reduced) return;
    const io = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        io.unobserve(target);
        const end = Number(target.dataset.count);
        const start = performance.now();
        const frame = (now) => {
          const t = clamp((now - start) / 1400, 0, 1);
          target.textContent = Math.round(end * (1 - (1 - t) ** 4)) + target.dataset.suffix;
          if (t < 1) requestAnimationFrame(frame);
        };
        requestAnimationFrame(frame);
      }
    });
    $$("[data-count]").forEach((el) => io.observe(el));
  }

  /* ---------- Các nút chuyển đổi ---------- */
  const press = (buttons, active) => buttons.forEach((b) => b.setAttribute("aria-pressed", b === active));
  const swap = (show, hide) => {
    hide.hidden = true;
    show.hidden = false;
    show.classList.add("fade-in");
  };

  function setupToggles() {
    for (const service of $$(".service")) {
      const buttons = $$("[data-show]", service);
      const strip = $(".strip", service);
      const text = $(".service-view .body", service);
      buttons.forEach((b) => b.addEventListener("click", () => {
        press(buttons, b);
        b.dataset.show === "images" ? swap(strip, text) : swap(text, strip);
      }));
    }

    const layout = $$(".layout-toggle button");
    layout.forEach((b) => b.addEventListener("click", () => {
      press(layout, b);
      const grid = $(".view-grid"), list = $(".view-list");
      b.dataset.layout === "grid" ? swap(grid, list) : swap(list, grid);
    }));

    $$(".faq-item button").forEach((b) => b.addEventListener("click", () => {
      const open = b.closest(".faq-item").classList.toggle("open");
      b.setAttribute("aria-expanded", open);
    }));
  }

  /* ---------- Lời nhận xét ---------- */
  function setupVoices() {
    const section = $(".voices");
    if (!section) return;
    const slides = $$(".voice", section);
    const list = $(".voice-list", section);
    let current = 0, visible = false, timer;
    const go = (step) => {
      current = (current + step + slides.length) % slides.length;
      slides.forEach((s, n) => {
        s.classList.toggle("on", n === current);
        n === current ? s.removeAttribute("aria-hidden") : s.setAttribute("aria-hidden", "true");
      });
    };
    const schedule = () => {
      clearInterval(timer);
      if (visible && !reduced) timer = setInterval(() => { if (!$(":focus-visible", section)) go(1); }, 7000);
    };
    $$("[data-step]", section).forEach((b) => b.addEventListener("click", () => {
      list.setAttribute("aria-live", "polite"); // chỉ đọc to khi người dùng tự chuyển
      go(Number(b.dataset.step));
      schedule();
    }));
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; schedule(); }).observe(section);
  }

  /* ---------- Mặt phẳng ảnh kéo vô hạn ---------- */
  function setupCanvas() {
    const section = $(".canvas");
    if (!section) return;
    // Toạ độ trên khung 1440px; mỗi ảnh tự quấn vòng theo chu kỳ W×H.
    const W = 1690, H = 1800, SIZE = 244;
    const spots = [[180, -45], [598, -160], [727, 261], [1188, 316], [324, 509], [914, 473]];
    const items = $$(".canvas-items img", section).map((el, n) => {
      const [x, y] = spots[n % spots.length];
      return { el, x, y: y + (n >= spots.length ? H / 2 : 0), ratio: el.getAttribute("height") / el.getAttribute("width") };
    });
    const mod = (a, b) => ((a % b) + b) % b;
    let scale = 1, x = 0, y = 0, vx = 0, vy = 0, drag = null, lastScroll = scrollY, frameId = 0;

    const resize = () => {
      scale = innerWidth < 810 ? 0.6 : Math.max(1, innerWidth / 1440);
      items.forEach(({ el }) => { el.style.width = `${SIZE * scale}px`; });
      draw();
    };
    function draw() {
      const margin = 320 * scale;
      for (const it of items) {
        const px = mod((it.x + x) * scale + margin, W * scale) - margin;
        const py = mod((it.y + y) * scale + margin, H * scale) - margin;
        it.el.style.transform = `translate3d(${px}px, ${py}px, 0)`;
      }
    }
    const loop = () => {
      if (!drag) {
        x += vx - (reduced ? 0 : 0.15);
        y += vy - (reduced ? 0 : 0.1);
        vx *= 0.94;
        vy *= 0.94;
      } else {
        // Giữ yên tay thì đà giảm dần, thả ra không bị văng.
        vx *= 0.8;
        vy *= 0.8;
      }
      draw();
      frameId = requestAnimationFrame(loop);
    };

    section.addEventListener("pointerdown", (e) => {
      if (e.button !== 0 || e.target.closest("a")) return;
      drag = { x: e.clientX, y: e.clientY };
      vx = vy = 0;
      section.setPointerCapture(e.pointerId);
      section.classList.add("dragging");
    });
    section.addEventListener("pointermove", (e) => {
      if (!drag) return;
      vx = (e.clientX - drag.x) / scale;
      vy = (e.clientY - drag.y) / scale;
      x += vx;
      y += vy;
      drag = { x: e.clientX, y: e.clientY };
    });
    const release = () => { drag = null; section.classList.remove("dragging"); };
    section.addEventListener("pointerup", release);
    section.addEventListener("pointercancel", release);
    section.addEventListener("wheel", (e) => { vx -= clamp(e.deltaX, -60, 60) * 0.08; }, { passive: true });
    addEventListener("scroll", () => {
      if (frameId && !reduced) vy -= clamp(scrollY - lastScroll, -60, 60) * 0.06;
      lastScroll = scrollY;
    }, { passive: true });
    addEventListener("resize", resize);

    new IntersectionObserver(([e]) => {
      cancelAnimationFrame(frameId);
      frameId = e.isIntersecting ? requestAnimationFrame(loop) : 0;
    }).observe(section);
    resize();
  }

  /* ---------- Form liên hệ ---------- */
  function setupForm() {
    const form = $(".form");
    if (!form) return;
    const status = $(".form-status", form);
    const button = $("button[type=submit]", form);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(form));
      const { endpoint, email } = form.dataset;
      if (!endpoint) {
        const body = `Name: ${data.name}\nEmail: ${data.email}\nPhone: ${data.phone || "-"}\n\n${data.message}`;
        location.href = `mailto:${email}?subject=${encodeURIComponent(data.topic)}&body=${encodeURIComponent(body)}`;
        status.textContent = "Opening your email app…";
        return;
      }
      button.disabled = true;
      status.textContent = "Sending…";
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error(res.status);
        form.reset();
        status.textContent = "Thank you — message sent.";
      } catch {
        status.textContent = `Could not send. Write to ${email}`;
      } finally {
        button.disabled = false;
      }
    });
  }

  setupNav();
  setupVideos();
  setupCursor();
  setupStack();
  setupScrollEffects();
  setupToggles();
  setupVoices();
  setupCanvas();
  setupForm();
  // Tách dòng phải chờ font, nếu không sẽ ngắt sai chỗ; tối đa 0,8 giây.
  Promise.all([runLoader(), Promise.race([document.fonts.ready, wait(800)])]).then(() => {
    setupReveals();
    setupCounters();
  });
})();
