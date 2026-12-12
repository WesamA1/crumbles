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
  const COURSE = ordered.map((p, i) => ({ classes: [], ...p, num: i + 1, club: false }));
  const CLASSES = window.CLASSES || [];
  const CLUB = (window.CLUB_PROJECTS || []).map((p) => ({ level: "Beginner", ...p, club: true }));
  const ALL = COURSE.concat(CLUB);
  const LEVELS = ["Beginner", "Intermediate", "Advanced"];
  const KEY = "crumbles-done";

  const $ = (sel, root) => (root || document).querySelector(sel);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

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

  /* ───────────────────────── HOME ───────────────────────── */
  function card(p) {
    const isDone = done.has(p.id);
    const parts = (p.parts || []).slice(0, 3).map((x) => `<li>${esc(x.split(",")[0])}</li>`).join("");
    const more = (p.parts || []).length > 3 ? `<li class="more">+${p.parts.length - 3}</li>` : "";
    return `
      <a class="card ${levelClass(p.level)} ${isDone ? "is-done" : ""}" href="project.html?id=${encodeURIComponent(p.id)}">
        <div class="card-top">
          <span class="card-num">${p.club ? "CLUB" : pad(p.num)}</span>
          <span class="badge">${esc(p.level)}</span>
          ${isDone ? '<span class="tick" title="Completed">✓ Done</span>' : ""}
        </div>
        <h3>${esc(p.title)}</h3>
        <p>${esc(p.summary)}</p>
        ${(p.classes || []).length ? `<ul class="chips classes">${p.classes.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>` : `<ul class="chips">${parts}${more}</ul>`}
        <div class="card-foot">
          <span>${esc(p.lab || p.topic || "")}</span>
          <span>${p.author ? "by " + esc(p.author) : esc(p.time || "")}</span>
        </div>
      </a>`;
  }

  function renderHome() {
    const root = $("#course");
    if (!root) return;
    let filter = "All", cls = "All";

    const draw = () => {
      const show = (p) => (filter === "All" || p.level === filter) && (cls === "All" || (p.classes || []).includes(cls));
      const groups = UNITS.length ? UNITS : [{ id: undefined, title: "Projects" }];
      const html = groups.map((u) => {
        const all = COURSE.filter((p) => !UNITS.length || p.unit === u.id);
        const list = all.filter(show);
        if (!list.length) return "";
        const n = all.filter((p) => done.has(p.id)).length;
        return `
          <section class="level unit">
            <header class="level-head">
              <h2>${esc(u.title)}</h2>
              <span class="level-count">${n} / ${all.length} done</span>
            </header>
            ${u.blurb ? `<p class="unit-blurb">${esc(u.blurb)}</p>` : ""}
            <div class="grid">${list.map(card).join("")}</div>
          </section>`;
      }).join("");
      root.innerHTML = html || `<div class="empty"><h3>No projects match these filters</h3><p>Try a different class or difficulty.</p></div>`;

      const clubList = CLUB.filter(show);
      $("#club-grid").innerHTML = clubList.length
        ? clubList.map(card).join("")
        : `<div class="empty">
             <h3>${CLUB.length ? "No club projects at this level yet" : "Our own builds are coming soon"}</h3>
             <p>This is where projects designed by our members will appear. Built something in CRUMB worth sharing? Ask a club officer how to get it posted here.</p>
           </div>`;

      const total = COURSE.length, n = COURSE.filter((p) => done.has(p.id)).length;
      $("#progress-fill").style.width = (total ? (n / total) * 100 : 0) + "%";
      $("#progress-text").textContent = `${n} of ${total} projects completed`;
      const nextUp = COURSE.find((p) => !done.has(p.id));
      const cta = $("#continue");
      if (nextUp) {
        cta.href = "project.html?id=" + nextUp.id;
        cta.textContent = n === 0 ? "Start with project 01 →" : `Continue: ${pad(nextUp.num)} ${nextUp.title} →`;
      } else {
        cta.href = "#club";
        cta.textContent = "Course complete. See club projects →";
      }
    };

    const chips = (el, items, labelAll, set) => {
      el.innerHTML = ["All"].concat(items)
        .map((l) => `<button type="button" class="chip-btn" data-l="${l}" aria-pressed="${l === "All"}">${l === "All" ? labelAll : l}</button>`).join("");
      el.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        set(b.dataset.l);
        el.querySelectorAll("button").forEach((x) => x.setAttribute("aria-pressed", x === b));
        draw();
      });
    };
    chips($("#filters"), LEVELS, "All levels", (v) => (filter = v));
    const used = CLASSES.filter((c) => COURSE.some((p) => (p.classes || []).includes(c)));
    if (used.length) chips($("#class-filters"), used, "All classes", (v) => (cls = v));
    else $("#class-filters").hidden = true;
    const want = new URLSearchParams(location.search).get("class");
    if (want && used.includes(want)) { const b = $(`#class-filters [data-l="${want}"]`); if (b) b.click(); }
    draw();
  }

  /* ──────────────────────── PROJECT ──────────────────────── */
  const list = (items, tag, cls) =>
    items && items.length ? `<${tag} class="${cls || ""}">${items.map((x) => `<li>${esc(x)}</li>`).join("")}</${tag}>` : "";

  function renderProject() {
    const root = $("#project");
    if (!root) return;
    const id = new URLSearchParams(location.search).get("id");
    const p = ALL.find((x) => x.id === id);
    if (!p) {
      root.innerHTML = `<div class="empty"><h3>Project not found</h3><p><a href="index.html">Back to all projects</a></p></div>`;
      return;
    }
    document.title = p.title + " · Crumbles";

    const group = p.club ? CLUB : COURSE;
    const i = group.indexOf(p);
    const prev = group[i - 1], next = group[i + 1];
    const sch = schematic(p);
    const figure = sch
      ? `<figure class="board">${sch}<figcaption>Dots mark joined wires. Wires that cross without a dot are not connected. Small numbers are chip pin numbers.</figcaption></figure>`
      : p.image
        ? `<figure class="board photo"><img src="${esc(p.image)}" alt="Circuit for ${esc(p.title)}"></figure>`
        : "";

    const section = (title, body) => (body ? `<section class="block"><h2>${title}</h2>${body}</section>` : "");

    root.innerHTML = `
      <nav class="crumbs"><a href="index.html">Projects</a><span>/</span>${p.club ? "Club project" : "Project " + pad(p.num)}</nav>
      <header class="p-head ${levelClass(p.level)}">
        <div class="p-meta">
          <span class="badge">${esc(p.level)}</span>
          ${p.topic ? `<span>${esc(p.topic)}</span>` : ""}
          ${p.time ? `<span>${esc(p.time)}</span>` : ""}
          ${p.author ? `<span>by ${esc(p.author)}</span>` : ""}
          ${(p.classes || []).map((c) => `<a class="class-tag" href="index.html?class=${encodeURIComponent(c)}">${esc(c)}</a>`).join("")}
        </div>
        ${p.lab ? `<p class="lab-ref">Companion to ${esc(p.lab)}</p>` : ""}
        <h1>${p.club ? "" : `<span class="p-num">${pad(p.num)}</span>`}${esc(p.title)}</h1>
        <p class="lede">${esc(p.summary)}</p>
      </header>

      <div class="p-body">
        <article>
          ${section("What you'll learn", list(p.learn, "ul", "learn"))}
          ${section("Before the lab", p.prelab ? list(p.prelab, "ul", "learn") : "")}
          ${section("The idea", (p.theory || "") + (p.formula ? `
            <div class="formula"><div class="eq">${p.formula.eq}</div>${p.formula.note ? `<div class="eq-note">${p.formula.note}</div>` : ""}</div>` : ""))}
          ${section(sch ? "Schematic" : "The circuit", figure)}
          ${section("Build it in CRUMB", p.steps && p.steps.length ? `
            <ol class="steps">${p.steps.map((st, n) => `
              <li><label><input type="checkbox"><span class="step-n">${n + 1}</span><span>${esc(st)}</span></label></li>`).join("")}</ol>` : "")}
          ${p.code ? section("The code", `
            <div class="code"><button type="button" class="copy" id="copy">Copy</button><pre><code id="code">${esc(p.code)}</code></pre></div>`) : ""}
          ${section("What should happen", p.expect ? `<p class="expect">${esc(p.expect)}</p>` : "")}
          ${section("If it doesn't work", list(p.fix, "ul", "fix"))}
          ${section("Record and analyse", list(p.record, "ul", "learn"))}
          ${section("Try next", list(p.next, "ul", "next"))}
          ${p.refs ? section("Where this shows up in class", list(p.refs, "ul", "learn")) : ""}
          ${p.quiz ? section("Check yourself", `
            <details class="quiz"><summary>${p.quiz.q}</summary><p>${p.quiz.a}</p></details>`) : ""}
        </article>

        <aside>
          <div class="side-card">
            <h2>Parts</h2>
            ${list(p.parts, "ul", "parts") || "<p class='muted'>See the build steps.</p>"}
            ${p.file ? `<a class="btn ghost" href="${esc(p.file)}" download>Download CRUMB file</a>` : ""}
          </div>
          <button type="button" class="btn done-btn" id="done"></button>
          <p class="muted small">Progress is saved in this browser only.</p>
        </aside>
      </div>

      <nav class="pager">
        ${prev ? `<a href="project.html?id=${prev.id}"><small>← Previous</small>${esc(prev.title)}</a>` : "<span></span>"}
        ${next ? `<a class="right" href="project.html?id=${next.id}"><small>Next →</small>${esc(next.title)}</a>` : `<a class="right" href="index.html"><small>Finished →</small>All projects</a>`}
      </nav>`;

    const btn = $("#done");
    const paint = () => {
      const d = done.has(p.id);
      btn.classList.toggle("is-done", d);
      btn.textContent = d ? "✓ Completed (click to undo)" : "Mark as completed";
    };
    btn.addEventListener("click", () => { done.has(p.id) ? done.delete(p.id) : done.add(p.id); save(); paint(); });
    paint();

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
