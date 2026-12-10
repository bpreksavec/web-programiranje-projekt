(function () {
  const menu     = document.getElementById("mainNav");
  const toggler  = document.querySelector(".kn-navbar .navbar-toggler");
  const search   = document.getElementById("site-search");
  const desktop  = window.matchMedia("(min-width: 992px)");
  const collapse = bootstrap.Collapse.getOrCreateInstance(menu, { toggle: false });

  function menuIsOpen() {
    return menu.classList.contains("show");
  }

  document.addEventListener("keydown", function (e) {
    // Escape closes the phone menu and puts focus back on the menu button
    if (e.key === "Escape" && !desktop.matches && menuIsOpen()) {
      collapse.hide();
      toggler.focus();
      return;
    }

    const typing = e.target.closest("input, textarea, select, [contenteditable='true']");
    if (e.key === "/" && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      if (desktop.matches || menuIsOpen()) {
        search.focus();
      } else {
        menu.addEventListener("shown.bs.collapse", function () { search.focus(); }, { once: true });
        collapse.show();
      }
    }
  });

  document.addEventListener("click", function (e) {
    if (menuIsOpen() && !e.target.closest(".kn-navbar")) collapse.hide();
  });
})();