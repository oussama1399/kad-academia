(() => {
  "use strict";
  const filter = document.querySelector("#resource-filter");
  const track = document.querySelector("#resource-track");
  const subject = document.querySelector("#resource-subject");
  const query = document.querySelector("#resource-query");
  const count = document.querySelector("#resource-count");
  const empty = document.querySelector("#resource-empty");
  const sheets = Array.from(document.querySelectorAll(".resource-sheet"));
  const normalize = (s) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase("fr").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
  function apply() {
    const words = normalize(query.value).split(" ").filter(Boolean);
    let shown = 0;
    for (const sheet of sheets) {
      const tr = sheet.dataset.track.split(/\s+/);
      const name = normalize(sheet.dataset.chapter + " " + sheet.querySelector("h2").textContent);
      sheet.hidden = !((!track.value || tr.includes(track.value)) &&
        (!subject.value || sheet.dataset.subject === subject.value) && words.every((word) => name.includes(word)));
      shown += Number(!sheet.hidden);
    }
    empty.hidden = shown > 0;
    count.textContent = shown + (shown <= 1 ? " fiche" : " fiches");
  }
  filter.hidden = false;
  count.hidden = false;
  filter.addEventListener("input", apply);
  filter.addEventListener("change", apply);
  filter.addEventListener("reset", () => setTimeout(apply, 0));
  filter.addEventListener("submit", (e) => { e.preventDefault(); apply(); });
  window.addEventListener("hashchange", () => {
    const target = sheets.find((sheet) => "#" + sheet.id === window.location.hash);
    if (target && target.hidden) {
      track.value = subject.value = query.value = "";
      apply();
      target.scrollIntoView();
    }
  });
  apply();

  const { PI, cos, sin } = Math;
  const thetaMax = PI / 3;
  const clamp = (n) => Math.min(1, Math.max(0, n));
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pendulumPotential = (theta) => (1 - cos(theta)) / (1 - cos(thetaMax));
  // Unitless time: d²θ/dt² = −sin θ. RK4 keeps the 60° diagram
  // faithful to the ideal pendulum rather than a small-angle sinusoid.
  function step(theta, omega, dt) {
    const k1 = omega, l1 = -sin(theta);
    const k2 = omega + dt * l1 / 2, l2 = -sin(theta + dt * k1 / 2);
    const k3 = omega + dt * l2 / 2, l3 = -sin(theta + dt * k2 / 2);
    const k4 = omega + dt * l3, l4 = -sin(theta + dt * k3);
    return [theta + dt * (k1 + 2*k2 + 2*k3 + k4) / 6, omega + dt * (l1 + 2*l2 + 2*l3 + l4) / 6];
  }
  for (const figure of document.querySelectorAll("[data-sim]")) {
    const spring = figure.dataset.sim === "spring";
    const block = figure.querySelector("[data-block]");
    const coil = figure.querySelector("[data-coil]");
    const rod = figure.querySelector("[data-string]");
    const bob = figure.querySelector("[data-bob]");
    const potential = figure.querySelector(".potential");
    const kinetic = figure.querySelector(".kinetic");
    const play = figure.querySelector("[data-play]");
    const reset = figure.querySelector("[data-reset]");
    let theta = thetaMax, omega = 0, phase = 0, last, frame, running = false, discrete = 0;
    function redraw() {
      const frac = spring ? cos(phase) : theta;
      if (spring) {
        const x = 192 + 70 * frac - 19;
        block.setAttribute("x", x);
        const points = ["30,75", "43,75"];
        for (let i = 1; i <= 18; i++) points.push((43 + (x - 52) * i/19) + "," + (i % 2 ? 64 : 86));
        points.push(x + ",75");
        coil.setAttribute("points", points.join(" "));
      } else {
        const x = 164 + 90 * sin(theta), y = 24 + 90*cos(theta);
        rod.setAttribute("x2", x); rod.setAttribute("y2", y);
        bob.setAttribute("cx", x); bob.setAttribute("cy", y);
      }
      const e = clamp(spring ? frac**2 : pendulumPotential(theta));
      potential.value = e;
      kinetic.value = 1-e;
    }
    function pause() {
      running = false;
      cancelAnimationFrame(frame);
      last = undefined;
      play.textContent = motion.matches ? "Position suivante" : "Lire";
    }
    function animate(now) {
      if (!running) return;
      const dt = last === undefined ? 0 : Math.max(0, Math.min(.05, (now-last)/1000))*2;
      last = now;
      if (spring) phase = (phase + dt) % (2*PI);
      else {
        const n = Math.max(1, Math.ceil(dt/.008));
        for (let i=0; i<n; i++) [theta, omega] = step(theta, omega, dt/n);
      }
      redraw();
      frame = requestAnimationFrame(animate);
    }
    play.addEventListener("click", () => {
      if (motion.matches) {
        discrete = (discrete + 1)%4;
        phase = discrete*PI/2;
        theta = thetaMax*cos(phase);
        omega = -Math.sign(sin(phase))*Math.sqrt(Math.max(0, 2*(cos(theta)-cos(thetaMax))));
        redraw();
      } else if (running) pause();
      else {
        running = true;
        play.textContent = "Pause";
        frame = requestAnimationFrame(animate);
      }
    });
    reset.addEventListener("click", () => {
      pause(); discrete = phase = omega = 0; theta = thetaMax; redraw();
    });
    motion.addEventListener("change", pause);
    document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); });
    figure.querySelector(".sim-controls").hidden = false;
    figure.querySelector(".sim-bars").hidden = false;
    pause();
    redraw();
  }
})();