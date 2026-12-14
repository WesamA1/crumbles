/* Crumbles — page rendering and progress tracking. No build step, no dependencies. */
(function () {
  const UNITS = window.UNITS || [];
  const unitIndex = (p) => { const i = UNITS.findIndex((u) => u.id === p.unit); return i < 0 ? UNITS.length : i; };
  const ordered = (window.PROJECTS || [])
    .map((p, i) => ({ p, i }))
    .sort((a, b) => unitIndex(a.p) - unitIndex(b.p) || a.i - b.i)
    .map(({ p }) => p);
  // A project with `after: "<id>"` is placed directly after that project.
  ordered.filter((p) => p.after).forEach((p) => {
    ordered.splice(ordered.indexOf(p), 1);
    const at = ordered.findIndex((x) => x.id === p.after);
    ordered.splice(at < 0 ? ordered.length : at + 1, 0, p);
  });
  const perUnit = {};
  const COURSE = ordered.map((p, i) => {
    const u = unitIndex(p);
    perUnit[u] = (perUnit[u] || 0) + 1;
    // no = unit.position, e.g. "3.4": stable when projects are added to other units
    return { classes: [], ...p, num: i + 1, unitNo: u + 1, no: UNITS.length ? `${u + 1}.${perUnit[u]}` : String(i + 1), club: false };
  });
  const BUILDS = window.BUILDS_ON || {};
  const byId = (id) => COURSE.find((p) => p.id === id);
  const CLASSES = window.CLASSES || [];
  // A class path = the projects tagged with that class, plus everything they build on,
  // so nobody following a path lands on a project without its background.
  const pathCache = {};
  function pathIds(cls) {
    if (pathCache[cls]) return pathCache[cls];
    const ids = new Set();
    const add = (id) => { if (ids.has(id) || !byId(id)) return; ids.add(id); (BUILDS[id] || []).forEach(add); };
    COURSE.filter((p) => (p.classes || []).includes(cls)).forEach((p) => add(p.id));
    return (pathCache[cls] = ids);
  }
  const tagged = (p, cls) => (p.classes || []).includes(cls);
  const CLUB = (window.CLUB_PROJECTS || []).map((p) => ({ level: "Beginner", ...p, club: true }));
  const ALL = COURSE.concat(CLUB);
  const LEVELS = ["Beginner", "Intermediate", "Advanced"];
  const KEY = "crumbles-done", CLASS_KEY = "crumbles-class", STEP_KEY = "crumbles-steps";
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
  };
  const headH = () => {
    const h = document.querySelector(".site-head");
    if (h) document.documentElement.style.setProperty("--head-h", h.offsetHeight + "px");
  };
  headH(); window.addEventListener("resize", headH);

  const $ = (sel, root) => (root || document).querySelector(sel);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  // Like esc(), but keeps the few inline tags the project text uses (V<sub>out</sub>).
  const rich = (s) => esc(s).replace(/&lt;(\/?)(sub|sup|b|i)&gt;/g, "<$1$2>");

  /* ── progress (saved in this browser only) ── */
  let done = new Set();
  try { done = new Set(JSON.parse(localStorage.getItem(KEY) || "[]")); } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify([...done])); } catch (e) {} };

  const levelClass = (l) => "lvl-" + String(l || "").toLowerCase();
  const pad = (n) => String(n).padStart(2, "0");

  function schematic(p) {
    if (typeof p.draw !== "function") return "";
    const s = new window.Sch(p.size[0], p.size[1], "Schematic for " + p.title);
    p.draw(s);
    return s.svg();
  }

  // A project number such as 3.4 drawn as a resistor: orange, yellow, gold is 3.4 Ω in the colour code.
  const BAND = ["#1a1a1a", "#7a4a21", "#d7372f", "#f08a1c", "#f6d32d", "#2e9e4f", "#2f6fd0", "#8a4fbf", "#8c8c8c", "#ffffff"];
  const BAND_NAME = ["black", "brown", "red", "orange", "yellow", "green", "blue", "violet", "grey", "white"];
  function bands(no) {
    const m = /^(\d)\.(\d)$/.exec(String(no));
    if (!m) return "";
    const a = +m[1], b = +m[2];
    return `<svg class="bands" viewBox="0 0 44 12" aria-hidden="true"><title>${no} Ω in the resistor colour code: ${BAND_NAME[a]}, ${BAND_NAME[b]}, gold</title>` +
      `<path d="M0 6H44"/><rect class="bands-body" x="7" y="1" width="30" height="10" rx="4"/>` +
      `<rect x="12" y="1" width="3.6" height="10" fill="${BAND[a]}"/><rect x="18.5" y="1" width="3.6" height="10" fill="${BAND[b]}"/><rect x="27.5" y="1" width="3.6" height="10" fill="#c9a227"/></svg>`;
  }

  /* ───────────────────────── HOME ───────────────────────── */
  function card(p, cls, nextId) {
    const background = cls && cls !== "All" && !tagged(p, cls);
    const isDone = done.has(p.id);
    const meta = [p.level, p.author ? "by " + p.author : p.time].filter(Boolean).join(", ");
    return `
      <a class="row ${isDone ? "is-done" : ""} ${p.id === nextId ? "is-next" : ""}" href="project.html?id=${encodeURIComponent(p.id)}">
        <span class="row-node" aria-hidden="true"></span>
        <span class="row-no">${p.club ? "" : p.no + bands(p.no)}</span>
        <span class="row-main"><span class="row-title">${esc(p.title)}</span><span class="row-sum">${rich(p.summary)}</span></span>
        <span class="row-meta">${background ? "<b class=\"bg-tag\">Background</b>" : (p.classes || []).length >= CLASSES.length ? "<b>All classes</b>" : (p.classes || []).length ? `<b>${p.classes.map(esc).join(", ")}</b>` : ""}${esc(meta)}</span>
        ${isDone ? '<span class="vh">Completed</span>' : p.id === nextId ? '<span class="vh">Next up</span>' : ""}
      </a>`;
  }

  function renderHome() {
    const root = $("#course");
    if (!root) return;
    const used = CLASSES.filter((c) => COURSE.some((p) => (p.classes || []).includes(c)));
    const want = new URLSearchParams(location.search).get("class");
    let filter = "All";
    let cls = used.includes(want) ? want : store.get(CLASS_KEY, "All");
    if (cls !== "All" && !used.includes(cls)) cls = "All";
    store.set(CLASS_KEY, cls);

    const draw = () => {
      const inPath = (p) => cls === "All" || pathIds(cls).has(p.id);
      const show = (p) => inPath(p) && (filter === "All" || p.level === filter);
      const groups = UNITS.length ? UNITS : [{ id: undefined, title: "Projects" }];

      // unit map: one pill per unit, with progress along the chosen path
      $("#unit-map").innerHTML = !UNITS.length ? "" : UNITS.map((u, i) => {
        const all = COURSE.filter((p) => p.unit === u.id && inPath(p));
        const n = all.filter((p) => done.has(p.id)).length;
        const state = !all.length ? "is-empty" : n === all.length ? "is-done" : n ? "has-some" : "";
        return `
          <a class="unit-pill ${state}" href="#unit-${u.id}" data-u="${u.id}" ${all.length ? "" : 'tabindex="-1" aria-disabled="true"'}>
            <span class="unit-pill-top"><b>${i + 1}</b><span>${esc(u.short || u.title)}</span></span>
            <span class="unit-pill-bar"><i style="width:${all.length ? (n / all.length) * 100 : 0}%"></i></span>
            <span class="unit-pill-count">${all.length ? `${n} of ${all.length}${n === all.length ? " ✓" : ""}` : "not in path"}</span>
          </a>`;
      }).join("");

      const nextId = (COURSE.filter(inPath).find((p) => !done.has(p.id)) || {}).id;
      const html = groups.map((u, i) => {
        const all = COURSE.filter((p) => (!UNITS.length || p.unit === u.id) && inPath(p));
        const list = all.filter(show);
        if (!list.length) return "";
        const n = all.filter((p) => done.has(p.id)).length;
        return `
          <section class="level unit" id="unit-${u.id}" data-u="${u.id}">
            <header class="level-head">
              <h2>${UNITS.length ? `<span class="unit-no">${i + 1}</span>` : ""}${esc(u.title)}${u.symbol ? Sch.icon(u.symbol, u.symbolName) : ""}</h2>
              <span class="level-count">${n} / ${all.length} done</span>
            </header>
            ${u.blurb ? `<p class="unit-blurb">${esc(u.blurb)}</p>` : ""}
            <div class="rows wire">${list.map((p) => card(p, cls, nextId)).join("")}</div>
          </section>`;
      }).join("");
      root.innerHTML = html || `<div class="empty"><h3>No projects match these filters</h3><p>Try a different class or difficulty.</p></div>`;

      const clubList = CLUB.filter((p) => filter === "All" || p.level === filter);
      $("#club-grid").innerHTML = clubList.length
        ? clubList.map((p) => card(p)).join("")
        : `<div class="empty">
             <h3>${CLUB.length ? "No club projects at this level yet" : "Our own builds are coming soon"}</h3>
             <p>This is where projects designed by our members will appear.</p>
           </div>`;

      const path = COURSE.filter(inPath);
      const total = path.length, n = path.filter((p) => done.has(p.id)).length;
      $("#progress-fill").style.width = (total ? (n / total) * 100 : 0) + "%";
      const full = total > 0 && n === total;
      $(".progress").classList.toggle("is-full", full);
      $("#progress-text").textContent = (cls === "All"
        ? `${n} of ${total} projects completed`
        : `${cls} path: ${n} of ${total} completed`) + (full ? ". Fully charged." : "");
      // 6: a unit was just finished on a project page, so send one pulse down its wire
      let pu = null;
      try { pu = sessionStorage.getItem("crumbles-pulse"); sessionStorage.removeItem("crumbles-pulse"); } catch (e) {}
      const wire = pu && $(`#unit-${pu} .rows.wire`);
      if (wire && "IntersectionObserver" in window) {
        const io = new IntersectionObserver((en) => {
          if (!en[0].isIntersecting) return;
          io.disconnect();
          wire.classList.add("is-pulsing");
          setTimeout(() => wire.classList.remove("is-pulsing"), 2600);
        }, { threshold: 0.25 });
        io.observe(wire);
      }
      $("#course-title").textContent = cls === "All" ? "The course" : `Your ${cls} path`;
      const nextUp = path.find((p) => !done.has(p.id));
      const cta = $("#continue");
      if (nextUp) {
        cta.href = "project.html?id=" + nextUp.id;
        cta.textContent = `${n === 0 ? "Start" : "Continue"}: ${nextUp.no} ${nextUp.title}`;
      } else {
        cta.href = "#club";
        cta.textContent = cls === "All" ? "Course complete. See club projects" : `${cls} path complete. See club projects`;
      }
      spy();
    };

    // the first circuit of the course, as the opening figure
    const fig = $("#hero-fig"), first = byId("led-resistor");
    if (fig && first) fig.classList.add("flow-on");
    if (fig && first) fig.innerHTML = schematic(first) +
      `<figcaption>Project ${first.no}, <a href="project.html?id=${first.id}">${esc(first.title)}</a>: a battery, a resistor and an LED. Every project comes with a drawing like this one.</figcaption>`;

    // highlight the unit currently on screen in the unit map
    const spy = () => {
      const line = (parseInt(getComputedStyle(document.documentElement).getPropertyValue("--head-h")) || 65) + 110;
      let cur = null;
      root.querySelectorAll("section.unit").forEach((sec) => { if (sec.getBoundingClientRect().top <= line) cur = sec.dataset.u; });
      document.querySelectorAll("#unit-map .unit-pill").forEach((a) => {
        const on = a.dataset.u === cur;
        if (on && a.getAttribute("aria-current") !== "true") {
          const map = a.parentNode;
          map.scrollLeft = a.offsetLeft - map.clientWidth / 2 + a.offsetWidth / 2;
        }
        on ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
      });
    };
    window.addEventListener("scroll", spy, { passive: true });

    const chips = (el, items, labelAll, start, set) => {
      el.innerHTML = ["All"].concat(items)
        .map((l) => `<button type="button" class="chip-btn" data-l="${l}" aria-pressed="${l === start}">${l === "All" ? labelAll : l}</button>`).join("");
      el.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        set(b.dataset.l);
        el.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
        draw();
      });
    };
    chips($("#filters"), LEVELS, "All levels", "All", (v) => (filter = v));
    if (used.length) chips($("#class-filters"), used, "Whole course", cls, (v) => { cls = v; store.set(CLASS_KEY, v); });
    else $(".path-pick").hidden = true;
    draw();
  }

  /* ──────────────────────── PROJECT ──────────────────────── */
  const list = (items, tag, cls) =>
    items && items.length ? `<${tag} class="${cls || ""}">${items.map((x) => `<li>${rich(x)}</li>`).join("")}</${tag}>` : "";

  function renderProject() {
    const root = $("#project");
    if (!root) return;
    const id = new URLSearchParams(location.search).get("id");
    const p = ALL.find((x) => x.id === id);
    if (!p) {
      root.innerHTML = `<div class="empty"><h3>Project not found</h3><p><a href="index.html">Back to all projects</a></p></div>`;
      return;
    }
    document.title = p.title + " | Crumbles";

    // Following a class path? Then previous/next stay on that path.
    const myClass = store.get(CLASS_KEY, "All");
    const onPath = !p.club && myClass !== "All" && pathIds(myClass).has(p.id);
    const group = p.club ? CLUB : onPath ? COURSE.filter((x) => pathIds(myClass).has(x.id)) : COURSE;
    const i = group.indexOf(p);
    const prev = group[i - 1], next = group[i + 1];
    const via = onPath ? " in " + esc(myClass) : "";
    const section = (title, body) => (body ? `<section class="block"><h2>${title}</h2>${body}</section>` : "");
    const choices = (window.QUIZ_CHOICES || {})[p.id];
    const shuffle = (a) => { for (let k = a.length - 1; k > 0; k--) { const r = Math.floor(Math.random() * (k + 1)); [a[k], a[r]] = [a[r], a[k]]; } return a; };
    const calc = (window.CALCS || {})[p.id];
    const calcHtml = !calc ? "" : section(calc.title, `
      <form class="calc" id="calc">
        <div class="calc-in">${calc.in.map(([k, l, u, d]) => `
          <label><span>${esc(l)}</span><span class="calc-field"><input type="number" inputmode="decimal" step="any" name="${k}" value="${d}"><i>${esc(u)}</i></span></label>`).join("")}
        </div>
        <dl class="calc-out" id="calc-out" aria-live="polite"></dl>
      </form>`);
    const sim = (window.LOGIC_SIMS || {})[p.id];
    const sch = schematic(p);
    const modes = ((sch.match(/data-modes="([^"]*)"/) || [])[1] || "").split("|").filter(Boolean);
    const bbFn = (window.BOARDS || {})[p.id];
    let bb = "";
    if (bbFn && sch) { const b = new window.Bb(); bbFn(b); bb = b.svg(p.title); }
    const figure = sch
      ? `<figure class="board">${bb ? `<div class="view-bar" role="group" aria-label="Drawing type"><button type="button" class="flow-btn" data-view="sch" aria-pressed="true">Schematic</button><button type="button" class="flow-btn" data-view="bb" aria-pressed="false">Breadboard</button></div>` : ""}${sch.includes('class="flow"') ? `
          <div class="flow-bar">${modes.length
            ? `<span class="flow-bar-label">Show current:</span>${modes.map((m, k) => `<button type="button" class="flow-btn" data-mode="${k}" aria-pressed="false">${esc(m)}</button>`).join("")}`
            : `<button type="button" class="flow-btn" id="flow" aria-pressed="false">Show current</button>`}
          <span class="flow-note">Gold dots move from + to −. Faster dots mean more current. ${esc(p.flowNote || "")}</span></div>` : ""}${sch}<figcaption>Black dots mark joined wires. Wires that cross without a dot are not connected. Small numbers are chip pin numbers.</figcaption>${bb ? `<div class="bb-view">${bb}<p class="bb-cap">One way to lay it out. Holes in the same column of a half are joined, so any hole in that column works. A leg marked + is the long, positive leg. Part bodies and jumpers can pass over holes and each other: only their ends connect.</p></div>` : ""}</figure>`
      : p.image
        ? `<figure class="board photo"><img src="${esc(p.image)}" alt="Circuit for ${esc(p.title)}"></figure>`
        : "";

    const link = (x) => `<a class="flow-link ${done.has(x.id) ? "is-done" : ""}" href="project.html?id=${x.id}"><b>${x.no}</b>${esc(x.title)}${done.has(x.id) ? '<span aria-label="completed"> ✓</span>' : ""}</a>`;
    const before = (BUILDS[p.id] || []).map(byId).filter(Boolean);
    const after = COURSE.filter((x) => (BUILDS[x.id] || []).includes(p.id));

    const unit = p.club ? null : UNITS[p.unitNo - 1];
    const mates = unit ? COURSE.filter((x) => x.unit === unit.id) : [];
    const strip = unit ? `
      <nav class="unit-strip" aria-label="Projects in this unit">
        <a class="unit-strip-name" href="index.html#unit-${unit.id}">Unit ${p.unitNo}: ${esc(unit.title)}</a>
        <span class="unit-dots">${mates.map((x) => `<a href="project.html?id=${x.id}" title="${x.no} ${esc(x.title)}" class="${done.has(x.id) ? "is-done" : ""}" ${x === p ? 'aria-current="page"' : ""}><span>${x.no} ${esc(x.title)}</span></a>`).join("")}</span>
        <span class="unit-strip-pos">${mates.indexOf(p) + 1} of ${mates.length}</span>
      </nav>` : "";

    const savedSteps = store.get(STEP_KEY, {});
    const ticked = new Set(savedSteps[p.id] || []);
    const stepsHtml = p.steps && p.steps.length ? `
      <section class="block">
        <div class="steps-head"><h2>Build it in CRUMB</h2><span id="step-count"></span><button type="button" class="link-btn" id="step-reset">Reset</button></div>
        <ol class="steps">${p.steps.map((st, n) => `
          <li><label><input type="checkbox" data-n="${n}" ${ticked.has(n) ? "checked" : ""}><span class="step-n">${n + 1}</span><span>${rich(st)}</span></label></li>`).join("")}</ol>
      </section>` : "";

    root.innerHTML = `
      <nav class="crumbs"><a href="index.html">Projects</a><span>/</span>${p.club ? "Club project" : `<a href="index.html#unit-${unit ? unit.id : ""}">Unit ${p.unitNo}</a><span>/</span>Project ${p.no}`}</nav>
      ${strip}
      <header class="p-head ${levelClass(p.level)}">
        <div class="p-meta">
          <span>${esc(p.level)}</span>
          ${p.topic ? `<span>${esc(p.topic)}</span>` : ""}
          ${p.time ? `<span>${esc(p.time)}</span>` : ""}
          ${p.author ? `<span>by ${esc(p.author)}</span>` : ""}
          ${(p.classes || []).length >= CLASSES.length ? `<span>All classes</span>` : (p.classes || []).map((c) => `<a class="class-tag" href="index.html?class=${encodeURIComponent(c)}">${esc(c)}</a>`).join("")}
        </div>
        ${p.lab ? `<p class="lab-ref">Companion to ${esc(p.lab)}</p>` : ""}
        <h1>${p.club ? "" : `<span class="p-num">${p.no}</span>`}${esc(p.title)}</h1>
        <p class="lede">${rich(p.summary)}</p>
        ${before.length ? `<div class="flow"><span class="flow-label">Builds on</span>${before.map(link).join("")}</div>` : ""}
        <button type="button" class="chip-btn print-btn" id="print">Print this project</button>
      </header>

      <div class="p-body">
        <article>
          ${section("What you'll learn", list(p.learn, "ul", "learn"))}
          ${section("Before the lab", p.prelab ? list(p.prelab, "ul", "learn") : "")}
          ${section("The idea", (p.theory || "") + (p.formula ? `
            <div class="formula"><div class="eq">${p.formula.eq.split(/\s*&nbsp;·&nbsp;\s*/).map((e) => `<span>${e}</span>`).join("")}</div>${p.formula.note ? `<div class="eq-note">${p.formula.note}</div>` : ""}</div>` : ""))}
          ${calcHtml}
          ${sim ? `<section class="block sim-block"><h2>Try it: logic simulator</h2><p class="sim-intro">Click an input to flip it between 0 and 1. Gold wires are at logic 1.${sim.variants || sim.table ? " Click a row of the truth table to jump to it." : ""}</p><div class="sim" id="sim"></div></section>` : ""}
        </article>

        <aside>
          <div class="side-card">
            <h2>Parts</h2>
            ${list(p.parts, "ul", "parts") || "<p class='muted'>See the build steps.</p>"}
            ${p.file ? `<a class="btn ghost" href="${esc(p.file)}" download>Download CRUMB file</a>` : ""}
          </div>
        </aside>
      </div>

      <div class="build ${figure ? "" : "no-fig"}">
        <div class="build-steps">
          ${stepsHtml}
          ${p.code ? section("The code", `
            <div class="code"><button type="button" class="copy" id="copy">Copy</button><pre><code id="code">${esc(p.code)}</code></pre></div>`) : ""}
          ${section("What should happen", p.expect ? `<p class="expect">${rich(p.expect)}</p>` : "")}
          ${section("If it doesn't work", list(p.fix, "ul", "fix"))}
          <div class="done-wrap">
            <button type="button" class="btn done-btn" id="done"></button>
            <p class="muted small">Progress is saved in this browser only.</p>
          </div>
        </div>
        ${figure ? `<div class="build-fig"><section class="block"><h2>${sch ? "Schematic" : "The circuit"}</h2>${figure}</section></div>` : ""}
      </div>

      <div class="p-after">
        ${section("Record and analyse", list(p.record, "ul", "learn"))}
        ${section("Try next", list(p.next, "ul", "next"))}
        ${p.refs ? section("Where this shows up in class", list(p.refs, "ul", "learn")) : ""}
        ${p.quiz ? section("Check yourself", choices
          ? `<div class="quiz" id="quiz">
               <p class="quiz-q">${p.quiz.q}</p>
               <div class="quiz-opts">${shuffle(choices.map((c, k) => [c, k])).map(([c, k]) => `<button type="button" class="quiz-opt" data-k="${k}">${c}</button>`).join("")}</div>
               <div class="quiz-res">
                 <svg class="quiz-led" id="quiz-led" viewBox="0 0 48 34" aria-hidden="true"><path d="M2 22H16M30 22H46M30 13V31"/><path class="ql-body" d="M16 13V31L30 22Z"/><path class="ql-rays" d="M25 11L31 4M28 4H31V7M33 14L39 7M36 7H39V10"/></svg>
                 <p class="quiz-fb" id="quiz-fb" aria-live="polite"></p>
               </div>
             </div>`
          : `<details class="quiz"><summary>${p.quiz.q}</summary><p>${p.quiz.a}</p></details>`) : ""}
        ${after.length ? section("Leads to", `<div class="flow">${after.map(link).join("")}</div>`) : ""}
      </div>

      <nav class="pager">
        ${prev ? `<a href="project.html?id=${prev.id}"><small>Previous${via}</small>${p.club ? "" : prev.no + " "}${esc(prev.title)}</a>` : "<span></span>"}
        ${next ? `<a class="right" href="project.html?id=${next.id}"><small>Next${via}</small>${p.club ? "" : next.no + " "}${esc(next.title)}</a>` : `<a class="right" href="index.html"><small>Finished${via}</small>All projects</a>`}
      </nav>`;

    // build steps: ticks are remembered per project
    const boxes = [...root.querySelectorAll("ol.steps input")];
    const count = $("#step-count");
    const paintSteps = () => {
      if (!count) return;
      const n = boxes.filter((b) => b.checked).length;
      count.textContent = n === boxes.length ? "All steps done" : `${n} of ${boxes.length} steps`;
      count.classList.toggle("is-done", n === boxes.length);
      $("#step-reset").hidden = n === 0;
      const all = store.get(STEP_KEY, {});
      const on = boxes.filter((b) => b.checked).map((b) => +b.dataset.n);
      if (on.length) all[p.id] = on; else delete all[p.id];
      store.set(STEP_KEY, all);
    };
    boxes.forEach((b) => b.addEventListener("change", paintSteps));
    if (count) {
      $("#step-reset").addEventListener("click", () => { boxes.forEach((b) => (b.checked = false)); paintSteps(); });
      paintSteps();
    }

    const btn = $("#done");
    const paint = () => {
      const d = done.has(p.id);
      btn.classList.toggle("is-done", d);
      btn.textContent = d ? "Completed (click to undo)" : "Mark as completed";
      const dot = $('.unit-dots a[aria-current="page"]');
      if (dot) dot.classList.toggle("is-done", d);
    };
    btn.addEventListener("click", () => {
      done.has(p.id) ? done.delete(p.id) : done.add(p.id); save(); paint();
      const closed = done.has(p.id) && mates.length > 1 && mates.every((x) => done.has(x.id));
      const dots = $(".unit-dots");
      let msg = $("#unit-done");
      if (!msg) { btn.insertAdjacentHTML("afterend", '<p id="unit-done" class="unit-done" aria-live="polite"></p>'); msg = $("#unit-done"); }
      msg.textContent = closed ? `Unit ${p.unitNo} complete. The loop is closed.` : "";
      if (dots) { dots.classList.remove("is-closed"); if (closed) { void dots.offsetWidth; dots.classList.add("is-closed"); } }
      try { closed ? sessionStorage.setItem("crumbles-pulse", p.unit) : sessionStorage.removeItem("crumbles-pulse"); } catch (e) {}
    });
    paint();

    document.querySelectorAll(".view-bar .flow-btn").forEach((vb) => vb.addEventListener("click", () => {
      const fig = vb.closest("figure"), showBb = vb.dataset.view === "bb";
      fig.classList.toggle("show-bb", showBb);
      fig.querySelectorAll(".view-bar .flow-btn").forEach((x) => x.setAttribute("aria-pressed", x === vb));
      const h = fig.closest("section").querySelector("h2");
      if (h) h.textContent = showBb ? "On the breadboard" : "Schematic";
    }));
    const flowBtn = $("#flow");
    if (flowBtn) flowBtn.addEventListener("click", () => {
      const on = flowBtn.closest("figure").classList.toggle("flow-on");
      flowBtn.setAttribute("aria-pressed", on);
      flowBtn.textContent = on ? "Hide current" : "Show current";
    });

    const modeBtns = [...document.querySelectorAll(".flow-btn[data-mode]")];
    modeBtns.forEach((b) => b.addEventListener("click", () => {
      const fig = b.closest("figure"), on = b.getAttribute("aria-pressed") !== "true";
      fig.className = "board" + (on ? " flow-on fm-" + b.dataset.mode : "");
      modeBtns.forEach((x) => x.setAttribute("aria-pressed", on && x === b));
    }));

    $("#print").addEventListener("click", () => window.print());

    if (sim) window.mountLogicSim($("#sim"), sim);

    // calculator: recompute on every keystroke
    const calcForm = $("#calc");
    if (calcForm) {
      const PRE = [[1e6, "M"], [1e3, "k"], [1, ""], [1e-3, "m"], [1e-6, "µ"], [1e-9, "n"], [1e-12, "p"]];
      const fmt = (x, unit) => {
        if (!isFinite(x)) return "–";
        if (unit === "" || unit === "%") return (Math.abs(x) >= 100 || Number.isInteger(x) ? Math.round(x) : +x.toPrecision(3)) + (unit ? " " + unit : "");
        if (x === 0) return "0 " + unit;
        const [m, pre] = PRE.find(([m]) => Math.abs(x) >= m * 0.9995) || PRE[PRE.length - 1];
        return +(x / m).toPrecision(3) + " " + pre + unit;
      };
      const run = () => {
        const v = {};
        let ok = true;
        calc.in.forEach(([k, , , , scale]) => { const n = parseFloat(calcForm.elements[k].value); if (!isFinite(n) || n < 0) ok = false; v[k] = n * scale; });
        $("#calc-out").innerHTML = !ok
          ? "<dt>Enter a number in every box.</dt>"
          : calc.out(v).map(([l, x, u, note]) => `<div><dt>${esc(l)}</dt><dd>${esc(fmt(x, u))}${note ? `<small>${esc(note)}</small>` : ""}</dd></div>`).join("");
      };
      calcForm.addEventListener("input", run);
      calcForm.addEventListener("submit", (e) => e.preventDefault());
      run();
    }

    // quiz: wrong picks are crossed out and you try again; the right one shows the working
    const quiz = $("#quiz");
    if (quiz) quiz.addEventListener("click", (e) => {
      const b = e.target.closest(".quiz-opt");
      if (!b || b.disabled) return;
      const fb = $("#quiz-fb"), led = $("#quiz-led");
      led.classList.remove("is-pop");
      if (b.dataset.k !== "0") { void led.getBoundingClientRect(); led.classList.add("is-pop"); } else led.classList.add("is-lit");
      if (b.dataset.k === "0") {
        b.classList.add("is-right");
        quiz.querySelectorAll(".quiz-opt").forEach((x) => (x.disabled = true));
        fb.className = "quiz-fb is-right";
        fb.innerHTML = "<b>Correct.</b> " + p.quiz.a;
      } else {
        b.classList.add("is-wrong"); b.disabled = true;
        fb.className = "quiz-fb";
        fb.textContent = "Not quite. Try another.";
      }
    });

    const copy = $("#copy");
    if (copy) copy.addEventListener("click", () => {
      const text = $("#code").textContent;
      const ok = () => { copy.textContent = "Copied"; setTimeout(() => (copy.textContent = "Copy"), 1500); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(ok, () => {});
    });
  }

  renderHome();
  renderProject();
})();
