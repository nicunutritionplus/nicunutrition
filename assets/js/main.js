// Google Apps Script web app that saves both forms (setup: contact-form/Code.gs).
var FORM_ENDPOINT = "https://script.google.com/macros/s/AKfycbzKMnkzbKhUgElElcqKkiWUdAFGVWj7X1atQ8jXamlISC6qKtIQ9UhorPlU54qpzJ27/exec";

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

  function connectForm(selector, thanks) {
    var form = document.querySelector(selector);
    if (!form) return;
    var status = form.querySelector(".form-status");
    var button = form.querySelector("button[type=submit]");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      button.disabled = true;
      status.textContent = "Sending…";
      fetch(FORM_ENDPOINT, { method: "POST", body: new FormData(form) })
        .then(function (res) { return res.json(); })
        .then(function (result) {
          if (!result.ok) throw new Error(result.error);
          form.reset();
          status.textContent = thanks;
        })
        .catch(function () {
          status.textContent = "Sorry, something went wrong and this was not sent. Please try again later.";
        })
        .then(function () { button.disabled = false; });
    });
  }

  connectForm(".newsletter-form", "Thanks for signing up!");
  connectForm(".contact-form", "Thanks for reaching out! We'll be in touch soon.");
});
