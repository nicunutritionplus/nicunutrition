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

  var form = document.querySelector(".contact-form");
  if (form) {
    // Shared with nicunutritionplus.com: rows land in the "NICU Nutrition Plus contacts" sheet.
    var endpoint = "https://script.google.com/macros/s/AKfycbyoOD96XnMSBOCp8oQDky5QMBuy5CBvY7IEQAAKZ5dCwmGtORf4fKlNPx5kl1xfc6ia/exec";
    var status = form.querySelector(".form-status");
    var button = form.querySelector("button");
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var value = function (name) { return form.elements[name].value.trim(); };
      var data = new URLSearchParams();
      data.append("name", value("name"));
      data.append("email", value("email"));
      // The sheet has no source or phone column, so Institution marks the site and the message carries the phone.
      data.append("institution", "nicunutrition.com");
      data.append("message", (value("phone") ? "Phone: " + value("phone") + "\n" : "") + value("message"));
      data.append("updates", "no");
      data.append("lang", "en");
      data.append("website", value("website"));
      button.disabled = true;
      status.textContent = "Sending…";
      fetch(endpoint, { method: "POST", body: data })
        .then(function (res) { return res.json(); })
        .then(function (result) {
          if (!result || result.ok !== true) throw new Error("not saved");
          form.reset();
          status.textContent = "Thank you! We received your message.";
        })
        .catch(function () {
          status.textContent = "Sorry, your message was not sent. Please try again later.";
        })
        .then(function () { button.disabled = false; });
    });
  }
});
