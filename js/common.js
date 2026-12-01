document.addEventListener("DOMContentLoaded", function() {
  'use strict';

  const html = document.querySelector('html'),
    globalWrap = document.querySelector('.global-wrap'),
    body = document.querySelector('body'),
    menuToggle = document.querySelector(".hamburger"),
    menuList = document.querySelector(".main-nav"),
    searchOpenButton = document.querySelector(".search-button"),
    searchCloseIcon = document.querySelector(".icon__search__close"),
    searchOverlay = document.querySelector(".search__overlay"),
    searchInput = document.querySelector(".search__text"),
    search = document.querySelector(".search"),
    toggleTheme = document.querySelector(".theme-toggle"),
    btnScrollToTop = document.querySelector(".top");


  /* =======================================================
  // Menu + Search + Theme Switcher
  ======================================================= */
  menuToggle.addEventListener("click", () => {
    menu();
  });

  searchOpenButton.addEventListener("click", () => {
    searchOpen();
  });

  searchCloseIcon.addEventListener("click", () => {
    searchClose();
  });

  searchOverlay.addEventListener("click", () => {
    searchClose();
  });


  // Menu
  function menu() {
    menuToggle.classList.toggle("is-open");
    menuList.classList.toggle("is-visible");
  }


  // Search
  function searchOpen() {
    search.classList.add("is-visible");
    body.classList.add("search-is-visible");
    globalWrap.classList.add("is-active");
    menuToggle.classList.remove("is-open");
    menuList.classList.remove("is-visible");
    setTimeout(function () {
      searchInput.focus();
    }, 250);
  }

  function searchClose() {
    search.classList.remove("is-visible");
    body.classList.remove("search-is-visible");
    globalWrap.classList.remove("is-active");
  }

  document.addEventListener('keydown', function(e){
    if (e.key == 'Escape') {
      searchClose();
    }
  });


  // Theme Switcher
  // El tema inicial se decide en head.html (elección guardada o preferencia
  // del sistema). El botón guarda una elección explícita: "dark" o "light".
  function applyTheme(dark) {
    html.classList.toggle('dark-mode', dark);
    if (dark) {
      html.setAttribute("dark", "");
    } else {
      html.removeAttribute("dark");
    }
    html.style.colorScheme = dark ? "dark" : "light";
    if (toggleTheme) {
      toggleTheme.setAttribute("aria-label", dark ? "Cambiar a modo claro" : "Cambiar a modo oscuro");
      toggleTheme.setAttribute("title", dark ? "Modo claro" : "Modo oscuro");
    }
  }

  function storedTheme() {
    try { return localStorage.getItem("theme"); } catch (e) { return null; }
  }

  if (toggleTheme) {
    applyTheme(html.classList.contains('dark-mode'));
    toggleTheme.addEventListener("click", () => {
      const dark = !html.classList.contains('dark-mode');
      applyTheme(dark);
      try { localStorage.setItem("theme", dark ? "dark" : "light"); } catch (e) {}
    });

    // Mientras el lector no haya elegido, sigue los cambios del sistema.
    if (window.matchMedia) {
      window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", (e) => {
        if (!storedTheme()) applyTheme(e.matches);
      });
    }
  }


  /* ================================================================
  // Stop Animations During Window Resizing and Switching Theme Modes
  ================================================================ */
  let disableTransition;

  if (toggleTheme) {
    toggleTheme.addEventListener("click", () => {
      stopAnimation();
    });
  }

  window.addEventListener("resize", () => {
    stopAnimation();
  });

  function stopAnimation() {
    document.body.classList.add("disable-animation");
    clearTimeout(disableTransition);
    disableTransition = setTimeout(() => {
      document.body.classList.remove("disable-animation");
    }, 100);
  };


  // =====================
  // Simple Jekyll Search
  // =====================
  SimpleJekyllSearch({
    searchInput: document.getElementById("js-search-input"),
    resultsContainer: document.getElementById("js-results-container"),
    json: "/search.json",
    searchResultTemplate: '<div class="search-results__item"><a href="{url}" class="search-results__image" style="background-image: url({image})"></a> <a href="{url}" class="search-results__link"><time class="search-results-date" datetime="{date}">{date}</time><div class="search-results-title">{title}</div></a></div>',
    noResultsText: '<div class="no-results">No results found...</div>'
  });


  /* =======================
  // YouTube: vista previa liviana (ver _plugins/youtube_facade.rb)
  ======================= */
  document.addEventListener("click", (e) => {
    const button = e.target.closest(".video-facade__play");
    if (!button) return;
    const facade = button.closest(".video-facade");
    const src = facade.dataset.embed;
    const iframe = document.createElement("iframe");
    iframe.src = src + (src.includes("?") ? "&" : "?") + "autoplay=1";
    iframe.title = facade.dataset.title || "Video de YouTube";
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen";
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    facade.replaceChildren(iframe);
    facade.classList.add("is-playing");
    iframe.focus();
  });


  /* =======================
  // Responsive Videos
  ======================= */
  reframe(".post__content iframe:not(.reframe-off), .page__content iframe:not(.reframe-off)");


  /* =======================
  // Zoom Image
  ======================= */
  const lightense = document.querySelector(".page__content img, .post__content img, .gallery__image img"),
  imageLink = document.querySelectorAll(".page__content a img, .post__content a img, .gallery__image a img");

  if (imageLink) {
    for (let i = 0; i < imageLink.length; i++) imageLink[i].parentNode.classList.add("image-link");
    for (let i = 0; i < imageLink.length; i++) imageLink[i].classList.add("no-lightense");
  };

  if (lightense) {
    Lightense(".page__content img:not(.no-lightense), .post__content img:not(.no-lightense), .gallery__image img:not(.no-lightense)", {
    padding: 60,
    offset: 30
    });
  };


  // =====================
  // Cargar más: las listas muestran 12 artículos y el botón revela 12 más.
  // Sin JavaScript se ven todos (_includes/post-list.html).
  // =====================
  document.querySelectorAll(".post-list").forEach((list) => {
    const size = parseInt(list.dataset.pageSize, 10) || 12;
    const items = Array.from(list.children);
    const more = list.nextElementSibling;
    const button = more && more.querySelector(".post-list__button");
    if (!button || items.length <= size) return;

    items.slice(size).forEach((item) => { item.hidden = true; });
    button.hidden = false;

    button.addEventListener("click", () => {
      const next = items.filter((item) => item.hidden).slice(0, size);
      next.forEach((item) => { item.hidden = false; });
      const firstLink = next[0] && next[0].querySelector("a");
      if (firstLink) firstLink.focus({ preventScroll: true });
      if (!items.some((item) => item.hidden)) more.remove();
    });
  });


  /* =======================
  // Scroll Top Button
  ======================= */
  btnScrollToTop.addEventListener("click", function () {
    if (window.scrollY != 0) {
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: "smooth"
      })
    }
  });

});