/* ===== PART 0: LANGUAGE (EN / SK) ===== */
// Every element that has a data-sk="..." attribute can be translated.
// The English text stays in the HTML; the Slovak text lives in data-sk.
let currentLanguage = localStorage.getItem("lang") || "en";   // remembered between pages
const languageSelect = document.getElementById("language");

function setLanguage(lang) {
  currentLanguage = lang;
  localStorage.setItem("lang", lang);
  languageSelect.value = lang;

  document.querySelectorAll("[data-sk]").forEach(function (el) {
    if (!el.dataset.en) el.dataset.en = el.textContent;       // remember the English text once
    el.textContent = lang === "sk" ? el.dataset.sk : el.dataset.en;
  });
  // Same idea for the grey hint text inside form fields
  document.querySelectorAll("[data-sk-placeholder]").forEach(function (el) {
    if (!el.dataset.enPlaceholder) el.dataset.enPlaceholder = el.placeholder;
    el.placeholder = lang === "sk" ? el.dataset.skPlaceholder : el.dataset.enPlaceholder;
  });
}

languageSelect.addEventListener("change", () => setLanguage(languageSelect.value));
setLanguage(currentLanguage);                                  // apply on page load

/* ===== PART 1: TABS (About / Photos / Reviews) ===== */
const tabButtons = document.querySelectorAll(".tabs button");
const panels = document.querySelectorAll(".panel");

tabButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    // 1. remove "active" from every tab and panel
    tabButtons.forEach(b => b.classList.remove("active"));
    panels.forEach(p => p.classList.remove("active"));
    // 2. add "active" to the clicked tab and the panel with the matching id
    button.classList.add("active");
    document.getElementById(button.dataset.tab).classList.add("active");
  });
});

/* ===== PART 2: SOCIAL POP-UP (only exists on café pages) ===== */
const modal = document.getElementById("modal");

if (modal) {
  const footer = document.querySelector(".footer");

  // Open: fill the pop-up with the clicked icon's info, then show it
  document.querySelectorAll(".socials button").forEach(function (button) {
    button.addEventListener("click", function () {
      document.getElementById("modal-icon").src = button.dataset.icon;
      document.getElementById("modal-name").textContent = footer.dataset.cafe;
      document.getElementById("modal-platform").textContent = currentLanguage === "sk" ? button.dataset.onSk : "on " + button.dataset.platform;
      document.getElementById("modal-handle").textContent = footer.dataset.handle;
      document.getElementById("modal-text").textContent = currentLanguage === "sk" ? button.dataset.textSk : button.dataset.text;
      document.getElementById("modal-open").textContent = (currentLanguage === "sk" ? "Otvoriť " : "Open ") + button.dataset.platform;
      document.getElementById("modal-copy").textContent = currentLanguage === "sk" ? "Kopírovať odkaz" : "Copy link";
      document.getElementById("modal-open").href = button.dataset.link;
      modal.classList.add("open");
    });
  });

  // Close: X button, or clicking the dark background
  document.getElementById("modal-close").addEventListener("click", () => modal.classList.remove("open"));
  modal.addEventListener("click", function (e) {
    if (e.target === modal) modal.classList.remove("open");
  });

  // Copy link button
  document.getElementById("modal-copy").addEventListener("click", function () {
    navigator.clipboard.writeText(document.getElementById("modal-open").href);
    this.textContent = currentLanguage === "sk" ? "Skopírované" : "Copied";
  });
}

/* ===== PART 3: FILTERS + FAVOURITE STARS (café list page only) ===== */
const filtersButton = document.getElementById("filters-button");

if (filtersButton) {
  const panel = document.getElementById("filters");
  const cards = document.querySelectorAll(".card");
  const chips = panel.querySelectorAll(".chip");
  let selected = "";                       // "" means no filter, show every café

  // ----- saved cafés: a list of ids like ["leharo"], kept in the browser -----
  let saved = [];
  try { saved = JSON.parse(localStorage.getItem("savedCafes")) || []; } catch (e) { saved = []; }

  function storeSaved() {
    try { localStorage.setItem("savedCafes", JSON.stringify(saved)); } catch (e) { /* storage blocked, stars still work until you leave the page */ }
  }

  // Show / hide the filter panel
  filtersButton.addEventListener("click", () => panel.classList.toggle("open"));

  // Hide every card that doesn't fit the selected chip
  function applyFilters() {
    let visible = 0;

    cards.forEach(function (card) {
      let ok = true;
      if (selected === "saved") {
        ok = saved.includes(card.dataset.id);
      } else if (selected) {
        ok = card.dataset.occasion.split(" ").includes(selected);   // e.g. "solo date"
      }
      card.classList.toggle("hidden", !ok);
      if (ok) visible++;
    });

    // Empty message: a different one when "Saved" is selected
    document.getElementById("no-results").hidden = visible > 0 || selected === "saved";
    document.getElementById("no-saved").hidden = visible > 0 || selected !== "saved";
  }

  // Click a chip to select it, click it again to unselect
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      selected = (selected === chip.dataset.occasion) ? "" : chip.dataset.occasion;
      chips.forEach(c => c.classList.toggle("active", c.dataset.occasion === selected));
      applyFilters();
    });
  });

  // Clear button: back to showing every café
  document.getElementById("f-clear").addEventListener("click", function () {
    selected = "";
    chips.forEach(c => c.classList.remove("active"));
    applyFilters();
  });

  // ----- stars: fill the saved ones now, and toggle on click -----
  document.querySelectorAll(".fav").forEach(function (star) {
    const id = star.closest(".card").dataset.id;

    function paint() {
      const isSaved = saved.includes(id);
      star.classList.toggle("saved", isSaved);
      star.setAttribute("aria-pressed", isSaved);
    }
    paint();

    star.addEventListener("click", function () {
      saved = saved.includes(id) ? saved.filter(x => x !== id) : saved.concat(id);
      storeSaved();
      paint();
      applyFilters();                      // so an un-starred café leaves the "Saved" view
    });
  });
}

/* ===== PART 4: PHOTO GALLERY LIGHTBOX (café pages only) ===== */
const lightbox = document.getElementById("lightbox");

if (lightbox) {
  const photos = Array.from(document.querySelectorAll(".photos img"));
  const bigImage = document.getElementById("lightbox-img");
  let current = 0;

  // Show photo number "i" in the big pop-up
  function showPhoto(i) {
    current = (i + photos.length) % photos.length;       // wraps around at both ends
    bigImage.src = photos[current].src;
    bigImage.alt = photos[current].alt;
    lightbox.classList.add("open");
  }
  const closePhoto = () => lightbox.classList.remove("open");

  photos.forEach((img, i) => img.addEventListener("click", () => showPhoto(i)));
  document.getElementById("lb-next").addEventListener("click", e => { e.stopPropagation(); showPhoto(current + 1); });
  document.getElementById("lb-prev").addEventListener("click", e => { e.stopPropagation(); showPhoto(current - 1); });
  document.getElementById("lb-close").addEventListener("click", closePhoto);
  lightbox.addEventListener("click", e => { if (e.target === lightbox) closePhoto(); });   // click dark area

  // Keyboard: Esc closes, arrow keys move
  document.addEventListener("keydown", function (e) {
    if (!lightbox.classList.contains("open")) return;
    if (e.key === "Escape") closePhoto();
    if (e.key === "ArrowRight") showPhoto(current + 1);
    if (e.key === "ArrowLeft") showPhoto(current - 1);
  });
}

/* ===== PART 5: OPENING HOURS, highlight today's row (café pages only) ===== */
// getDay() gives 0 for Sunday ... 6 for Saturday, same numbers as data-day in the table
const todayRow = document.querySelector('.hours tr[data-day="' + new Date().getDay() + '"]');
if (todayRow) todayRow.classList.add("today");
