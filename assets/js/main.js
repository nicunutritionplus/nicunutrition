document.addEventListener("DOMContentLoaded", function () {
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      nav.classList.toggle("open");
    });
  }

  var banner = document.getElementById("cookie-banner");
  if (banner) {
    if (localStorage.getItem("nn-cookies-accepted") === "yes") {
      banner.classList.add("hidden");
    }
    var acceptBtn = document.getElementById("cookie-accept");
    if (acceptBtn) {
      acceptBtn.addEventListener("click", function () {
        localStorage.setItem("nn-cookies-accepted", "yes");
        banner.classList.add("hidden");
      });
    }
  }
});
