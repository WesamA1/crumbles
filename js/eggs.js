/* Small extras on every page. */
document.addEventListener("DOMContentLoaded", function () {
  // Resting on the ground symbol in the footer drains current into it.
  var foot = document.querySelector(".site-foot");
  if (foot) {
    foot.insertAdjacentHTML("beforeend", '<span class="gnd-hit" title="Ground: everything ends up here"></span><i class="gnd-l"></i><i class="gnd-r"></i><i class="gnd-s"></i>');
    var hit = foot.querySelector(".gnd-hit");
    hit.addEventListener("pointerenter", function () { foot.classList.add("is-draining"); });
    hit.addEventListener("pointerleave", function () { foot.classList.remove("is-draining"); });
  }
});
