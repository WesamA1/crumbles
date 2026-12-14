/* Small extras on every page. */
document.addEventListener("DOMContentLoaded", function () {
  // The logo charges like a capacitor while the pointer rests on it: V = 9 V × (1 − e^(−t/RC))
  var brand = document.querySelector(".brand"), img = brand && brand.querySelector("img");
  if (img) {
    var q = 0, target = 0, last = 0, raf = 0, TAU = 0.9;
    var tag = document.createElement("span");
    tag.className = "cap-v"; tag.setAttribute("aria-hidden", "true");
    brand.appendChild(tag);
    var tick = function (t) {
      var dt = Math.min(0.05, (t - last) / 1000); last = t;
      q += (target - q) * (1 - Math.exp(-dt / TAU));
      if (Math.abs(target - q) < 0.004) q = target;
      brand.style.setProperty("--q", q.toFixed(3));
      tag.textContent = (9 * q).toFixed(1) + " V";
      tag.style.opacity = q > 0.03 ? 1 : 0;
      raf = q === target ? 0 : requestAnimationFrame(tick);
    };
    var go = function (v) { target = v; if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    img.addEventListener("pointerenter", function () { go(1); });
    img.addEventListener("pointerleave", function () { go(0); });
  }
  // Resting on the ground symbol in the footer drains current into it.
  var foot = document.querySelector(".site-foot");
  if (foot) {
    foot.insertAdjacentHTML("beforeend", '<span class="gnd-hit" title="Ground: everything ends up here"></span><i class="gnd-l"></i><i class="gnd-r"></i><i class="gnd-s"></i>');
    var hit = foot.querySelector(".gnd-hit");
    hit.addEventListener("pointerenter", function () { foot.classList.add("is-draining"); });
    hit.addEventListener("pointerleave", function () { foot.classList.remove("is-draining"); });
  }
});
