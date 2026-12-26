const menu = document.querySelector(".menu-toggle");
const header = document.querySelector(".navbar");
const mobile = window.matchMedia("(max-width: 55em)");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function closeMenu() {
  menu.setAttribute("aria-expanded", "false");
}

function updateMenu() {
  closeMenu();
  menu.hidden = !mobile.matches;
}

updateMenu();
mobile.addEventListener("change", updateMenu);
menu.addEventListener("click", () => {
  menu.setAttribute("aria-expanded", menu.getAttribute("aria-expanded") !== "true");
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (menu.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menu.focus();
    return;
  }
  const sources = event.target.closest("details.sources[open]");
  if (sources) {
    sources.open = false;
    sources.querySelector("summary").focus();
  }
});
document.addEventListener("focusin", (event) => {
  if (!event.target.closest(".menu-toggle, #navigation")) closeMenu();
});

// Keep the existing theme links shareable. Without JavaScript, show all projects.
const themes = document.querySelector(".themes");
const projects = document.querySelectorAll(".project-card");
const projectCount = document.querySelector(".project-count");

function filterProjects() {
  // Back to the unfiltered URL, or a link straight to a project, restores All.
  const hash = location.hash;
  const directProject = document.getElementById(hash.slice(1))?.closest(".project-card");
  const filter = !hash || directProject ? "#projects" : hash;
  const active = [...themes.querySelectorAll("a")].find(link => link.hash === filter);
  if (!active) return;
  let count = 0;
  for (const project of projects) {
    project.hidden = !!active.id && project.dataset.theme !== active.id;
    if (!project.hidden) count++;
  }
  themes.querySelector("[aria-current]")?.removeAttribute("aria-current");
  active.setAttribute("aria-current", "true");
  projectCount.textContent = count + " projects shown";
}

themes.hidden = false;
window.addEventListener("hashchange", filterProjects);
filterProjects();

// Bring newly opened links into view when the disclosure is near the bottom.
document.querySelectorAll(".sources").forEach((sources) => {
  sources.addEventListener("toggle", () => {
    if (!sources.open) return;
    const { top, bottom } = sources.getBoundingClientRect();
    if (top < innerHeight && top >= header.offsetHeight && bottom > innerHeight) {
      sources.scrollIntoView({ block: "nearest", behavior: reducedMotion.matches ? "instant" : "smooth" });
    }
  });
});

// The link opens the original photo directly if native dialogs are unavailable.
const simba = document.querySelector("#simba");
const photo = document.querySelector("#simba-photo");
if (photo.showModal) {
  simba.setAttribute("aria-haspopup", "dialog");
  simba.setAttribute("aria-controls", photo.id);
  simba.addEventListener("click", (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    photo.showModal();
  });
  photo.querySelector("button").addEventListener("click", () => photo.close());
}

// Leave regular anchors, keyboard focus and browser history to the browser.
// Smooth short trips only. Long jumps land directly with a gentle reveal.
document.addEventListener("click", (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!event.target.closest(".menu-toggle")) closeMenu();
  if (!link || reducedMotion.matches || event.defaultPrevented ||
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  const target = document.getElementById(link.hash.slice(1));
  if (!target) return;
  const distance = target.getBoundingClientRect().top - header.offsetHeight;
  document.documentElement.classList.toggle("nearby", Math.abs(distance) <= window.innerHeight * 1.2);
});

// Match the nearest copy of each point in the repeating SVG pattern.
const pattern = document.getElementById("dots");
const points = [...pattern.children].map((dot) => [dot.cx.baseVal.value, dot.cy.baseVal.value]);
const tileWidth = pattern.width.baseVal.value;
const tileHeight = pattern.height.baseVal.value;
const content = document.querySelectorAll(".navbar, .intro, .profile-photo, main > section:not(.hero), .footer");
const canHover = window.matchMedia("(hover: hover) and (pointer: fine)");
const forcedColors = window.matchMedia("(forced-colors: active)");
const ripples = document.querySelector(".ripples");
const snippet = document.querySelector(".dot-snippet");
const samples = [
  "$ clang -O2 x.c", "$ flang -c x.f90", "$ mlir-opt", "$ llvm-as",
  "ret i32 0", "!$omp target", "std::move(x)", "$ opt -O3", "$ llc", "$ opt"
];
let lastSample;
let snippetBox;
let tap;
let nextSnippetAt = 0;
let nextRippleAt = 0;

function clearSnippet() {
  if (!snippetBox) return;
  snippet.classList.remove("typing");
  snippet.textContent = "";
  snippetBox = null;
}

function clearBackground() {
  tap = null;
  clearSnippet();
  if (ripples.childElementCount) ripples.replaceChildren();
}

// Keep the decoration in the gutters and gaps, away from text and controls.
function occupiedSpace() {
  return Array.from(content, (element) => element.getBoundingClientRect());
}

function fits(blocks, left, top, width, height) {
  return left >= 0 && top >= 0 && left + width <= innerWidth && top + height <= innerHeight &&
    !blocks.some(box => left < box.right + 8 && left + width > box.left - 8 &&
      top < box.bottom + 8 && top + height > box.top - 8);
}

function ripple(blocks, x, y, delay) {
  const id = `pulse-${x}-${y}`;
  if (document.getElementById(id) || !fits(blocks, x - 9, y - 9, 18, 18)) return;
  const ring = document.createElementNS(pattern.namespaceURI, "circle");
  ring.id = id;
  ring.setAttribute("cx", x);
  ring.setAttribute("cy", y);
  ring.setAttribute("r", 9);
  ring.style.animationDelay = delay + "ms";
  ripples.append(ring);
}

ripples.addEventListener("animationend", event => event.target.remove());

function openingRipple() {
  if (reducedMotion.matches || forcedColors.matches || !canHover.matches) return;
  const blocks = occupiedSpace();
  for (const [x, y] of points) {
    for (let left = x; left < innerWidth; left += tileWidth) {
      for (let top = y; top < innerHeight; top += tileHeight) {
        // One diagonal wave. No timers or animation loop while idle.
        ripple(blocks, left, top, 1350 * left / innerWidth + 650 * top / innerHeight);
      }
    }
  }
}

// Reserve the full line before typing. Try both sides of the dot and shorter
// samples in tight gutters.
function placeSnippet(blocks, x, y) {
  const { width: ch, height } = snippet.getBoundingClientRect();
  const choices = samples.filter(text => text !== lastSample);
  const avoid = [...blocks, { left: x - 8, right: x + 8, top: y - 8, bottom: y + 8 }];
  while (choices.length) {
    const [text] = choices.splice(Math.floor(Math.random() * choices.length), 1);
    const width = Math.ceil(ch * text.length) + 3;
    for (const top of [y - height - 18, y + 18, y - height / 2]) {
      for (const start of [x - width / 2, x + 18, x - width - 18]) {
        const left = Math.max(10, Math.min(start, innerWidth - width - 10));
        if (fits(avoid, left, top, width, height)) {
          return { text, left, top, right: left + width, bottom: top + height };
        }
      }
    }
  }
}

function typeNearDot(blocks, dot) {
  snippetBox = placeSnippet(blocks, dot.left, dot.top);
  if (!snippetBox) return;
  // Keep the opening wave and any earlier rings out of the type.
  for (const ring of [...ripples.children]) {
    const r = ring.r.baseVal.value;
    if (!fits([snippetBox], ring.cx.baseVal.value - r, ring.cy.baseVal.value - r, 2 * r, 2 * r)) ring.remove();
  }
  const { text, left, top } = snippetBox;
  snippet.style.left = left + "px";
  snippet.style.top = top + "px";
  snippet.style.setProperty("--letters", text.length);
  snippet.textContent = text;
  snippet.classList.add("typing");
  lastSample = text;
  nextSnippetAt = performance.now() + 4000;
}

snippet.addEventListener("animationend", event => {
  if (event.animationName === "snippet-fade") clearSnippet();
});

function canReact(event) {
  return !reducedMotion.matches && !forcedColors.matches && !photo.open && menu.getAttribute("aria-expanded") !== "true" &&
    !document.activeElement?.matches("input, textarea, [contenteditable]") &&
    !event.target.closest(".navbar, a, button, summary, form, dialog, [contenteditable]");
}

function reactToPointer(event) {
  if (!canReact(event)) return;
  const mouse = event.pointerType === "mouse";
  const now = performance.now();
  const canType = !snippetBox && (!mouse || now >= nextSnippetAt);
  if (!canType && now < nextRippleAt) return;

  const nearby = [];
  for (const [x, y] of points) {
    const left = x + Math.round((event.clientX - x) / tileWidth) * tileWidth;
    const top = y + Math.round((event.clientY - y) / tileHeight) * tileHeight;
    const distance = Math.hypot(event.clientX - left, event.clientY - top);
    if (distance <= 110) nearby.push({ left, top, distance });
  }
  const radius = mouse ? 24 : 44;
  if (mouse && now < nextRippleAt && !nearby.some(dot => dot.distance <= radius)) return;
  const blocks = occupiedSpace();
  if (!mouse && !fits(blocks, event.clientX, event.clientY, 0, 0)) return;
  if (canType) {
    const dot = nearby.sort((a, b) => a.distance - b.distance).find(point =>
      point.distance <= radius && fits(blocks, point.left, point.top, 0, 0));
    if (dot) typeNearDot(blocks, dot);
  }
  if (snippetBox) blocks.push(snippetBox);
  for (const dot of nearby) ripple(blocks, dot.left, dot.top, dot.distance * 1.4);
  nextRippleAt = now + 100;
}

// Use the actual pointer on hybrid devices. Only a completed single tap
// should type. Leave scrolling, pinching, selection and links to the browser.
window.addEventListener("pointerdown", event => {
  clearBackground();
  if (event.isPrimary && event.pointerType !== "mouse" && event.button === 0 && canReact(event)) {
    tap = { id: event.pointerId, x: event.clientX, y: event.clientY, start: event.timeStamp };
  }
}, { passive: true });

function nearTap(event) {
  return tap && tap.id === event.pointerId && Math.hypot(event.clientX - tap.x, event.clientY - tap.y) <= 12;
}

window.addEventListener("pointermove", event => {
  if (event.pointerType === "mouse") {
    if (!event.buttons && !tap) reactToPointer(event);
  } else if (!nearTap(event)) {
    tap = null;
  }
}, { passive: true });
window.addEventListener("pointerup", event => {
  if (nearTap(event) && event.timeStamp - tap.start < 550) reactToPointer(event);
  tap = null;
}, { passive: true });
window.addEventListener("pointercancel", clearBackground);
window.addEventListener("blur", clearBackground);
window.addEventListener("keydown", clearBackground);
document.addEventListener("visibilitychange", clearBackground);
reducedMotion.addEventListener("change", clearBackground);
forcedColors.addEventListener("change", clearBackground);

const links = [...document.querySelectorAll("#navigation a")];
const sections = links.map((link) => document.querySelector(link.hash));
let current = null;
function updateLocation() {
  clearBackground();
  // Restore instant history navigation once an anchor scroll has started.
  document.documentElement.classList.remove("nearby");
  const threshold = header.offsetHeight + window.innerHeight * .25;
  const atEnd = Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight;
  let index = sections.length - 1;
  while (!atEnd && index >= 0 && sections[index].getBoundingClientRect().top > threshold) {
    index--;
  }
  if (current === links[index]) return;
  current?.removeAttribute("aria-current");
  current = links[index];
  current?.setAttribute("aria-current", "location");
}
window.addEventListener("scroll", updateLocation, { passive: true });
window.addEventListener("resize", updateLocation);
updateLocation();
openingRipple();

// The prompt is just animated text. The real, accessible article sets the
// dimensions throughout, so revealing a project never moves the next one.
const entranceMotion = window.matchMedia("screen and (prefers-reduced-motion: no-preference) and (forced-colors: none)");
if ("IntersectionObserver" in window && entranceMotion.matches) {
  const template = document.getElementById("project-terminal");
  const grid = document.querySelector(".project-grid");

  const entering = new Set();
  let batchTimer;

  function finishProject(card) {
    entering.delete(card);
    entrances.unobserve(card);
    card.classList.remove("queued", "revealing");
    card.style.removeProperty("--lag");
    card.querySelector(".terminal")?.remove();
  }

  function revealProjects() {
    batchTimer = undefined;
    const cards = [];
    const top = header.offsetHeight;
    for (const card of entering) {
      if (card.hidden) continue;
      const rect = card.getBoundingClientRect();
      // A fast scroll may already have passed the prompt.
      if (rect.top < top || card.matches(":focus-within")) {
        finishProject(card);
      } else if (rect.top < innerHeight) {
        cards.push(card);
      }
    }
    entering.clear();

    // Pick each start without replacement. Only the timing changes, never
    // the DOM order. A full viewport takes no longer to start than a pair.
    const step = 1280 / Math.max(1, cards.length - 1);
    let delay = 0;
    while (cards.length) {
      const [card] = cards.splice(Math.floor(Math.random() * cards.length), 1);
      entrances.unobserve(card);
      const terminal = template.content.firstElementChild.cloneNode(true);
      const command = terminal.querySelector(".terminal-command");
      command.querySelector("span").textContent = card.querySelector("h3").id;
      command.style.setProperty("--characters", command.textContent.length);
      card.style.setProperty("--lag", Math.round(delay) + "ms");
      card.append(terminal);
      card.classList.replace("queued", "revealing");
      delay += step * (.82 + .18 * Math.random());
    }
  }

  // Collect adjacent rows that cross the viewport in the same scroll gesture.
  const entrances = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting && target.classList.contains("queued")) entering.add(target);
      else entering.delete(target);
    }
    if (entering.size && batchTimer === undefined) {
      batchTimer = setTimeout(revealProjects, 65);
    }
  }, { rootMargin: "0px 0px -48px" });

  for (const card of projects) {
    card.classList.add("queued");
    entrances.observe(card);
  }
  function completeEntrance(event) {
    if (event.animationName === "terminal-window") finishProject(event.target.parentElement);
  }
  grid.addEventListener("animationend", completeEntrance);
  grid.addEventListener("animationcancel", completeEntrance);
  grid.addEventListener("focusin", event => {
    const card = event.target.closest(".project-card");
    if (card) finishProject(card);
  });
  entranceMotion.addEventListener("change", () => {
    if (!entranceMotion.matches) {
      clearTimeout(batchTimer);
      projects.forEach(finishProject);
    }
  });
}

// The timeline and papers have their own visibility checks below.
if ("IntersectionObserver" in window && entranceMotion.matches) {
  const elements = document.querySelectorAll(`
    .hero > *, section > h2, .experience li, .publication-card,
    .project-heading, .contact > *, .footer
  `);
  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting || !target.classList.contains("approaching")) continue;
      observer.unobserve(target);
      target.classList.remove("approaching");
      if (!entranceMotion.matches || target.matches(":focus-within")) continue;
      target.classList.add("entering");
    }
  }, { rootMargin: "0px 0px -32px" });

  elements.forEach(element => {
    element.classList.add("approaching");
    if (!element.matches(".experience li, .publication-card")) observer.observe(element);
  });

  // Wait for scrolling and for the whole list to clear the bottom edge.
  // In a short split view, a vertical list may only fit one entry at a time.
  const timeline = document.querySelector(".experience ol");
  const timelineLink = document.querySelector('#navigation a[href="#experience"]');
  const pending = new Set(timeline.children);
  let nextEntryAt = 0;

  function stopWatchingTimeline() {
    window.removeEventListener("scroll", checkTimeline);
    window.removeEventListener("resize", checkTimeline);
    timeline.removeEventListener("focusin", skipTimeline);
    timelineLink.removeEventListener("click", openTimeline);
  }

  function skipTimeline() {
    stopWatchingTimeline();
    pending.forEach(finishEntrance);
    pending.clear();
  }

  function openTimeline(event) {
    if (event.detail === 0) skipTimeline(); // Keyboard or assistive technology.
  }

  function checkTimeline() {
    const top = header.getBoundingClientRect().bottom;
    const room = innerHeight - top;
    const inset = Math.min(100, room * .12);
    const list = timeline.getBoundingClientRect();
    const fits = list.height <= room - 2 * inset;
    // An explicit jump can land with the list just inside the bottom inset.
    const inside = box => location.hash === "#experience"
      ? box.bottom <= innerHeight
      : box.bottom <= innerHeight - inset && box.top + box.height / 2 <= top + room * .62;

    if (room < 280 || !entranceMotion.matches) return skipTimeline();
    // Ignore small scroll adjustments during initial font or image layout.
    if (scrollY < inset / 2) {
      if (inside(list)) skipTimeline();
      return;
    }
    if (fits && !inside(list)) return;

    const now = performance.now();
    for (const item of pending) {
      const box = fits ? list : item.getBoundingClientRect();
      const tooTall = box.height > room - 2 * inset;
      if (!tooTall && !inside(box)) continue;
      pending.delete(item);
      item.classList.remove("approaching");
      if (tooTall || box.top < top) continue;
      // Leave a beat after each 560ms reveal, even across separate scroll events.
      const start = Math.max(now, nextEntryAt);
      item.style.setProperty("--delay", (start - now) + "ms");
      nextEntryAt = start + 660;
      item.classList.add("entering");
    }
    if (!pending.size) stopWatchingTimeline();
  }

  window.addEventListener("scroll", checkTimeline, { passive: true });
  window.addEventListener("resize", checkTimeline);
  timeline.addEventListener("focusin", skipTimeline);
  timelineLink.addEventListener("click", openTimeline);
  if (location.hash === "#experience") skipTimeline();
  else checkTimeline();

  const papers = new Set(document.querySelectorAll(".publication-card"));
  const skills = document.querySelector(".skills-grid");

  function checkPapers() {
    const top = header.getBoundingClientRect().bottom;
    const room = innerHeight - top;
    // Wait for Skills only while a significant part of the graph is visible.
    const watchingSkills = skills.classList.contains("graph-active") &&
      skills.getBoundingClientRect().bottom > top + room * .25;
    let delay = 0;
    for (const paper of papers) {
      const box = paper.getBoundingClientRect();
      if (!entranceMotion.matches || room < 320 || box.top < top ||
          !paper.classList.contains("approaching")) {
        finishEntrance(paper);
      } else {
        // Wait for most of the paper, or half the reading area on a short screen.
        if (watchingSkills || innerHeight - box.top < Math.min(box.height * .75, room * .52)) continue;
        paper.style.setProperty("--delay", delay + "ms");
        paper.classList.replace("approaching", "entering");
        delay += 300;
      }
      papers.delete(paper);
    }
    if (!papers.size) {
      window.removeEventListener("scroll", checkPapers);
      window.removeEventListener("resize", checkPapers);
      skills.removeEventListener("skillssettled", checkPapers);
    }
  }

  window.addEventListener("scroll", checkPapers, { passive: true });
  window.addEventListener("resize", checkPapers);
  skills.addEventListener("skillssettled", checkPapers);
  checkPapers();

  function finishEntrance(element) {
    observer.unobserve(element);
    element.classList.remove("approaching", "entering");
    element.style.removeProperty("--delay");
  }

  document.addEventListener("animationend", event => {
    if (!event.pseudoElement && event.target.classList.contains("entering")) {
      finishEntrance(event.target);
    }
  });
  document.addEventListener("focusin", event => {
    const element = event.target.closest(".approaching, .entering");
    if (element) finishEntrance(element);
  });
  entranceMotion.addEventListener("change", () => {
    if (!entranceMotion.matches) {
      skipTimeline();
      checkPapers();
      elements.forEach(finishEntrance);
    }
  });
}

// Draw one temporary network over the Skills grid. Its four hubs follow the
// real headings and each satellite lands on the first line of its list item.
function showSkillsGraph(grid, sceneHeight) {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  const ctx = canvas.getContext("2d");
  if (!ctx || !window.Path2D) return;

  const cards = [...grid.querySelectorAll(".skill-category")];
  const narrow = mobile.matches;
  const { width, height, left, top } = grid.getBoundingClientRect();
  const pixelRatio = Math.min(devicePixelRatio, 2);
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  ctx.scale(pixelRatio, pixelRatio);

  const mix = (a, b, t) => a + (b - a) * t;
  const progress = (t, start, duration) => {
    const p = Math.max(0, Math.min(1, (t - start) / duration));
    return p * p * (3 - 2 * p);
  };
  const blue = getComputedStyle(grid).getPropertyValue("--blue").trim();
  const paper = getComputedStyle(cards[0]).backgroundColor;
  // Thin outline marks echo the code mark and the site's other controls.
  const icons = [
    "M7 6l-6 6 6 6M17 6l6 6-6 6M14 3l-4 18",
    "M12 2L1 8l11 6 11-6zM2 12l10 5.5L22 12M2 16l10 5.5L22 16",
    "M3 4h18v6H3zM3 14h18v6H3zM6 7h2M6 17h2",
    "M2 20h20M5 16v-5M12 16V4M19 16V8"
  ].map(path => new Path2D(path));
  const arrival = narrow ? [745, 1090, 1435, 1780] : [745, 1200, 1350, 1780];
  const groups = cards.map((card, i) => {
    const title = card.querySelector("h3");
    const range = document.createRange();
    range.selectNodeContents(title);
    const text = range.getBoundingClientRect();
    const box = title.getBoundingClientRect();
    const font = parseFloat(getComputedStyle(title).fontSize);
    const side = i % 2 ? 1 : -1;
    const rows = [...card.querySelectorAll("li")].map(item => {
      const rect = item.getBoundingClientRect();
      const style = getComputedStyle(item);
      return {
        item, x: rect.left - left - .8 * parseFloat(style.fontSize),
        y: rect.top - top + parseFloat(style.lineHeight) / 2
      };
    });
    return {
      card, title, rows, side,
      x: box.left - left, y: box.top - top + box.height / 2,
      labelWidth: text.width, scale: Math.min(1, (narrow ? 17 : 20) / font, width * .59 / text.width)
    };
  });

  // Shuffle start times, never the lists. On a short screen resolve the
  // visible panes in random order before those further down the page.
  const pending = [...groups];
  let settleAt = 2240;
  while (pending.length) {
    const visible = pending.filter(group => top + group.rows[0].y < innerHeight);
    const pool = visible.length ? visible : pending;
    const group = pool[Math.floor(Math.random() * pool.length)];
    group.settleAt = settleAt;
    pending.splice(pending.indexOf(group), 1);
    if (pending.length) settleAt += 440 + Math.random() * 70;
  }
  const finishAt = settleAt + 880;

  grid.append(canvas);
  grid.classList.add("graph-active");
  let frame;
  function finish() {
    cancelAnimationFrame(frame);
    grid.classList.remove("graph-active");
    canvas.remove();
    for (const {card, title, rows} of groups) {
      card.style.removeProperty("--panel");
      for (const element of [title, ...rows.map(row => row.item)]) {
        for (const key of ["--x", "--y", "--size", "--reveal"]) element.style.removeProperty(key);
      }
    }
    window.removeEventListener("resize", finish);
    entranceMotion.removeEventListener("change", finish);
    grid.removeEventListener("focusin", finish);
    document.removeEventListener("visibilitychange", finish);
    grid.dispatchEvent(new Event("skillssettled"));
  }
  window.addEventListener("resize", finish);
  entranceMotion.addEventListener("change", finish);
  grid.addEventListener("focusin", finish);
  document.addEventListener("visibilitychange", finish);

  function circle(x, y, r, color, stroke = 0) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    if (stroke) {
      ctx.lineWidth = stroke;
      ctx.strokeStyle = color;
      ctx.stroke();
    } else {
      ctx.fillStyle = color;
      ctx.fill();
    }
  }

  // Draw the resting hairline, then pass a single highlight along the curve.
  function connect(a, b, dx, dy, pulse, strength) {
    if (strength <= 0) return;
    const cx = (a.x + b.x) / 2 + dx;
    const cy = (a.y + b.y) / 2 + dy;
    ctx.globalAlpha = strength;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(cx, cy, b.x, b.y);
    ctx.strokeStyle = "#9eb6ce";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    if (pulse <= 0 || pulse >= 1) return;

    // Subdivide the curve so the highlight and dot follow the moving nodes.
    const px = mix(a.x, cx, pulse), py = mix(a.y, cy, pulse);
    const x = mix(px, mix(cx, b.x, pulse), pulse);
    const y = mix(py, mix(cy, b.y, pulse), pulse);
    ctx.globalAlpha *= Math.sin(Math.PI * pulse);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.quadraticCurveTo(px, py, x, y);
    ctx.strokeStyle = blue;
    ctx.lineWidth = 2;
    ctx.stroke();
    circle(x, y, 7, "#3979bd26");
    circle(x, y, 3, blue);
  }

  function hub(node, i) {
    const {x, y, age, settle, visible, beat} = node;
    const wave = (age % 1050) / 1050;
    const r = (narrow ? 18 : 23) * (1 + .12 * beat) * visible * (1 - settle);
    if (r < .5) return;
    const alpha = visible * (1 - settle);
    ctx.globalAlpha = alpha * (1 - wave);
    circle(x, y, r * (1 + .7 * wave), "#6595c9", 1);
    ctx.globalAlpha = alpha;
    circle(x, y, r * (1.18 + .18 * beat), "#3979bd16");
    circle(x, y, r, paper);
    circle(x, y, r, blue, 1.6);
    ctx.globalAlpha *= beat;
    circle(x, y, r, blue);
    ctx.globalAlpha = alpha;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(r / 20, r / 20);
    ctx.translate(-12, -12);
    ctx.lineWidth = 2;
    ctx.lineJoin = ctx.lineCap = "round";
    ctx.strokeStyle = beat > .47 ? "white" : blue;
    ctx.stroke(icons[i]);
    ctx.restore();
  }

  function draw(now) {
    const elapsed = now - start;
    if (elapsed >= finishAt) return finish();
    ctx.clearRect(0, 0, width, height);
    // Fan out into the panes before any text appears. This keeps the compact
    // graph's lower nodes clear of a finished list on single-column screens.
    const fan = progress(elapsed, 1820, 520);
    const hubs = groups.map((group, i) => {
      const {title, card, side, scale, labelWidth} = group;
      const age = Math.max(0, elapsed - i * 105);
      const visible = progress(age, 0, 320);
      const spread = progress(age, 0, 670);
      const local = elapsed - group.settleAt;
      const settle = progress(local, 0, 535);
      const beat = Math.sin(Math.PI * progress(elapsed, arrival[i] - 175, 430))
        + Math.sin(Math.PI * progress(local, -140, 340));
      const drift = age * .0025 + i * 1.9;
      const cx = width * (.5 + side * (narrow ? .24 : .21) * (.65 + .35 * spread))
        + Math.sin(drift) * (narrow ? 6 : 18);
      const graphY = sceneHeight * (narrow ? (i + .5) / 4 : .43 + (i < 2 ? -1 : 1) * (.14 + .105 * spread));
      const cy = mix(graphY, group.y + (narrow ? 24 : 58), fan) + Math.cos(drift) * (narrow ? 7 : 14);
      const labelX = narrow ? cx + (side < 0 ? 34 : -34 - labelWidth * scale) : cx - labelWidth * scale / 2;
      title.style.setProperty("--x", (labelX - group.x) * (1 - settle) + "px");
      title.style.setProperty("--y", (cy + (narrow ? 0 : 48) - group.y) * (1 - settle) + "px");
      title.style.setProperty("--size", mix(scale, 1, settle));
      title.style.setProperty("--reveal", progress(age, 180, 300));
      card.style.setProperty("--panel", progress(local, 75, 460));
      const lift = narrow && side > 0 ? Math.sin(settle * Math.PI) * 36 : 0;
      return {x: mix(cx, group.x - 15, settle), y: mix(cy, group.y, settle) - lift,
        cx, cy, beat, age, local, visible, settle,
        labelX: mix(labelX, group.x, settle), labelY: mix(cy + (narrow ? 0 : 48), group.y, settle),
        labelWidth: labelWidth * mix(scale, 1, settle)};
    });

    const link = (i, j, dx, dy) => {
      const a = hubs[i], b = hubs[j];
      const fade = progress(Math.max(a.local, b.local), 0, 340);
      connect(a, b, dx, dy, progress(elapsed, arrival[i], arrival[j] - arrival[i]),
        (1 - fade) * Math.min(a.visible, b.visible));
    };
    if (narrow) {
      link(0, 1, -8, 10);
      link(1, 2, 8, 10);
      link(2, 3, -8, 10);
    } else {
      link(0, 1, 0, -60);
      link(0, 2, width * .27, 0);
      link(1, 3, -width * .27, 0);
      link(2, 3, 0, -58);
    }
    groups.forEach(({rows, side}, i) => {
      const node = hubs[i];
      const {age, local, settle, cx, cy} = node;
      rows.forEach(({item, x, y}, j) => {
        const angle = (j - (rows.length - 1) / 2) * (rows.length === 2 ? 1.35 : .94)
          + .23 * Math.sin(age * .003 + i + j);
        const sprout = progress(age, 175 + j * 105, 410);
        const dock = progress(local, 55 + j * 110, 470);
        const reach = narrow ? Math.min(66, width * .19) : Math.min(164, width * .16);
        const leaf = {
          x: mix(cx + side * Math.cos(angle) * reach * sprout, x, Math.max(settle, dock)),
          y: mix(Math.max(13, cy + Math.sin(angle) * (narrow ? sceneHeight * .089 : 81) * sprout), y, dock)
        };
        // Each trained branch sends a pulse back to its hub. The hub lights
        // up once more, then its satellites become the list's bullet points.
        const pulse = progress(elapsed, arrival[i] + j * 55, 320);
        const feedback = progress(local, -230 + j * 45, 220);
        const returning = feedback > 0;
        const signal = returning ? feedback : pulse;
        connect(returning ? leaf : node, returning ? node : leaf,
          8 * side, 12 * Math.sin(angle), signal, sprout * (1 - dock));
        ctx.globalAlpha = sprout;
        const radius = mix(narrow ? 5 : 6, 2.5, dock);
        circle(leaf.x, leaf.y, radius * (1.65 + .7 * Math.sin(Math.PI * signal)), "#3979bd19");
        circle(leaf.x, leaf.y, radius, blue);
        circle(leaf.x, leaf.y, radius * .68 * (1 - pulse), "white");
        const read = progress(local, 355 + j * 110, 270);
        item.style.setProperty("--x", 12 * (1 - read) + "px");
        item.style.setProperty("--reveal", read);
      });
      hub(node, i);
    });
    // Keep moving connections out of the text, even during the handoff.
    for (const {labelX, labelY, labelWidth, age} of hubs) {
      if (age > 180) ctx.clearRect(labelX - 4, labelY - 12, labelWidth + 8, 24);
    }
    frame = requestAnimationFrame(draw);
  }
  const start = performance.now();
  draw(start);
}

if ("IntersectionObserver" in window && entranceMotion.matches && innerHeight >= 380) {
  const grid = document.querySelector(".skills-grid");
  const skillsLink = document.querySelector('#navigation a[href="#skills"]');

  function checkSkills() {
    const { top, height } = grid.getBoundingClientRect();
    const bar = header.getBoundingClientRect().bottom;
    const room = innerHeight - bar;
    if (!entranceMotion.matches || room < 310 || top < bar) return stopWaiting();

    // The final list can be much taller than the temporary four-node graph.
    // Wait until the graph itself fits, with breathing room below its last node.
    const inset = Math.min(48, room * .05);
    const available = innerHeight - top - inset;
    let sceneHeight = Math.min(height, innerHeight * .68, 560);
    if (location.hash === "#skills") {
      // A direct jump reserves room for the heading. Fit the graph under it.
      const section = grid.parentElement;
      const landing = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop)
        + parseFloat(getComputedStyle(section).scrollMarginTop);
      if (section.getBoundingClientRect().top <= landing + 1) {
        sceneHeight = Math.min(sceneHeight, available);
      }
    }
    if (sceneHeight < 250) return stopWaiting();
    if (available < sceneHeight || top + sceneHeight / 2 > bar + room * .6) return;
    stopWaiting();
    showSkillsGraph(grid, sceneHeight);
  }

  function openSkills(event) {
    if (event.detail === 0) stopWaiting(); // Keyboard or assistive technology.
  }

  function stopWaiting() {
    window.removeEventListener("scroll", checkSkills);
    window.removeEventListener("resize", checkSkills);
    skillsLink.removeEventListener("click", openSkills);
    grid.classList.remove("graph-ready");
    entranceMotion.removeEventListener("change", stopWaiting);
    grid.removeEventListener("focusin", stopWaiting);
  }
  grid.classList.add("graph-ready");
  grid.addEventListener("focusin", stopWaiting);
  entranceMotion.addEventListener("change", stopWaiting);
  skillsLink.addEventListener("click", openSkills);
  window.addEventListener("scroll", checkSkills, { passive: true });
  window.addEventListener("resize", checkSkills);
  checkSkills();
}
