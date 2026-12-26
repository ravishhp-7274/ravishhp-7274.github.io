/* Fills the page from content.js, then runs the scroll flight. */
{
  const $ = id => document.getElementById(id);
  const el = (tag, text) => { const e = document.createElement(tag); if (text) e.textContent = text; return e; };
  const { projects, skills, career, contact, portrait } = SITE;

  /* ---------- Page content ---------- */
  projects.forEach((p, i) => {
    const li = el("li"), b = el("button"); b.type = "button";
    b.append(el("b", p.name), el("span", p.line), el("span", p.status));
    b.onclick = () => openProject(i); li.append(b); $("list").append(li);
  });
  skills.forEach(s => $("skills").append(el("dt", s.name), el("dd", s.text)));
  career.forEach(c => {
    const li = el("li"); li.append(el("b", c.title), el("span", c.place)); if (c.period) li.append(el("p", c.period));
    if (c.note) li.append(el("p", c.note)); $("career").append(li);
  });
  const links = [
    contact.email && [contact.email, "mailto:" + contact.email],
    contact.linkedin && ["LinkedIn", contact.linkedin],
    contact.github && ["GitHub", contact.github],
    contact.resume && ["Résumé (PDF)", contact.resume]
  ].filter(Boolean);
  if (!links.length) { const li = el("li"); li.append(el("span", "Add your email, LinkedIn and GitHub in content.js")); $("links").append(li); }
  links.forEach(([text, href]) => { const li = el("li"), a = el("a", text); a.href = href; li.append(a); $("links").append(li); });

  /* ---------- Project panel ---------- */
  const panel = $("panel"); let shown = 0;
  function openProject(i) {
    shown = (i + projects.length) % projects.length; const p = projects[shown];
    $("pMeta").textContent = p.area + ", " + p.status.toLowerCase();
    $("pName").textContent = p.name; $("pLine").textContent = p.line; $("pWhy").textContent = p.why;
    $("pDid").replaceChildren(...p.did.map(t => el("li", t)));
    $("pTools").textContent = p.tools.join(", ");
    $("pLink").replaceChildren();
    if (p.link) { const a = el("a", p.linkText || p.link); a.href = p.link; $("pLink").append(a); }
    drawArt($("pArt"), p);
    if (!panel.open) panel.showModal();
    panel.scrollTop = 0;
    history.replaceState(null, "", "#" + p.id);
  }
  $("pClose").onclick = () => panel.close();
  $("pPrev").onclick = () => openProject(shown - 1);
  $("pNext").onclick = () => openProject(shown + 1);
  panel.addEventListener("click", e => { if (e.target === panel && e.clientX < panel.getBoundingClientRect().left) panel.close(); });
  panel.addEventListener("close", () => history.replaceState(null, "", location.pathname + location.search));
  const fromHash = () => { const i = projects.findIndex(p => "#" + p.id === location.hash); if (i >= 0) openProject(i); };
  addEventListener("hashchange", fromHash);

  /* ---------- Flight ---------- */
  const flight = $("top"), hero = $("hero"), cap = $("caption"), dots = $("dots"), canvas = $("space");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const STEP = .95; // screens of scrolling per project
  const screenH = () => canvas.clientHeight;
  const goTo = i => scrollTo({ top: flight.offsetTop + screenH() * (1 + i * STEP), behavior: calm ? "auto" : "smooth" });
  let current = -1, pos = 0, px = 0, py = 0, mx = 0, my = 0;

  projects.forEach((p, i) => { const b = el("button"); b.type = "button"; b.ariaLabel = p.name; b.title = p.name; b.onclick = () => goTo(i); dots.append(b); });
  $("capOpen").onclick = () => openProject(current);

  function setCurrent(i) {
    if (i === current) return;
    cap.classList.toggle("on", i >= 0);
    if (i >= 0) {
      const p = projects[i];
      $("capName").textContent = p.name; $("capLine").textContent = p.line;
      cap.classList.toggle("left", i % 2 === 0); cap.classList.toggle("right", i % 2 === 1);
    }
    [...dots.children].forEach((d, k) => d.setAttribute("aria-current", k === i));
    current = i;
  }

  function target() {
    const s = Math.max(0, (scrollY - flight.offsetTop) / screenH());
    return Math.min(projects.length, s <= 1 ? s : 1 + (s - 1) / STEP);
  }
  const bar = document.querySelector(".bar");
  const onScroll = () => bar.classList.toggle("solid", scrollY > flight.offsetTop + flight.offsetHeight - 80);
  addEventListener("scroll", onScroll, { passive: true });

  function plain() { // no 3D, or the visitor prefers less motion: opening picture, then the list
    document.documentElement.classList.add("plain");
    $("start").textContent = "See the work";
    $("start").onclick = () => $("work").scrollIntoView();
  }

  Space.create(canvas, projects, portrait).catch(e => { console.error(e); return null; }).then(space => {
    if (!space || calm) {
      plain();
      if (space) { const once = () => space.draw(0, 0, 0, 0); once(); new ResizeObserver(once).observe(canvas); }
      onScroll(); fromHash(); return;
    }
    flight.style.height = `calc(${(2 + (projects.length - 1) * STEP + .35) * 100}svh)`;
    $("start").onclick = () => goTo(0);
    addEventListener("pointermove", e => { if (e.pointerType === "mouse") { mx = e.clientX / innerWidth * 2 - 1; my = 1 - e.clientY / innerHeight * 2; } });
    const over = e => { const r = canvas.getBoundingClientRect(); return current >= 0 && space.hit(current, e.clientX - r.left, e.clientY - r.top); };
    canvas.addEventListener("click", e => { if (over(e)) openProject(current); });
    canvas.addEventListener("pointermove", e => { canvas.style.cursor = over(e) ? "pointer" : ""; });

    let last = 0; pos = target();
    const frame = now => {
      requestAnimationFrame(frame);
      const dt = Math.min(.05, (now - last) / 1000); last = now;
      if (scrollY > flight.offsetTop + flight.offsetHeight) return; // out of sight, rest the GPU
      const k = 1 - Math.exp(-dt * 9);
      pos += (target() - pos) * k; px += (mx - px) * k * .4; py += (my - py) * k * .4;
      space.draw(pos, now / 1000, px, py);
      const fade = Math.max(0, 1 - pos / .3);
      hero.style.opacity = fade; hero.style.visibility = fade ? "visible" : "hidden";
      dots.classList.toggle("on", pos > .6);
      const near = Math.round(pos);
      setCurrent(near >= 1 && Math.abs(pos - near) < .3 ? near - 1 : -1);
    };
    requestAnimationFrame(frame); onScroll(); fromHash();
  });
}
