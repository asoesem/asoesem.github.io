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
    const open = !menuToggle.classList.contains("is-open");
    menuToggle.classList.toggle("is-open", open);
    menuList.classList.toggle("is-visible", open);
    menuToggle.setAttribute("aria-expanded", open);
    menuToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  }


  // Search
  function searchOpen() {
    search.classList.add("is-visible");
    body.classList.add("search-is-visible");
    globalWrap.classList.add("is-active");
    menuToggle.classList.remove("is-open");
    menuList.classList.remove("is-visible");
    menuToggle.setAttribute("aria-expanded", false);
    menuToggle.setAttribute("aria-label", "Abrir menú");
    setTimeout(function () {
      searchInput.focus();
    }, 250);
  }

  function searchClose() {
    const wasOpen = search.classList.contains("is-visible");
    search.classList.remove("is-visible");
    body.classList.remove("search-is-visible");
    globalWrap.classList.remove("is-active");
    if (wasOpen) searchOpenButton.focus();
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


  /* =======================
  // Temas seguidos y "Para ti"
  // Los temas que sigue el lector y la fecha de su visita anterior se
  // guardan solo en este navegador (localStorage); nada se envía a ningún lado.
  ======================= */
  const TOPICS_KEY = "asoesem.temas";
  const VISIT_KEY = "asoesem.visita";
  const NEW_VISIT_AFTER = 30 * 60 * 1000; // 30 minutos sin actividad = visita nueva

  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
    }
  };
  const followedTopics = () => new Set(store.get(TOPICS_KEY, []));

  // "since": cuándo terminó la visita anterior. Lo publicado después es "Nuevo".
  const visit = (() => {
    const now = Date.now();
    const data = store.get(VISIT_KEY, null) || { since: now, lastSeen: now };
    if (now - data.lastSeen > NEW_VISIT_AFTER) data.since = data.lastSeen;
    data.lastSeen = now;
    store.set(VISIT_KEY, data);
    return data;
  })();

  function renderFollowing() {
    const followed = followedTopics();

    document.querySelectorAll(".follow-button").forEach((button) => {
      const on = followed.has(button.dataset.topic);
      button.hidden = false;
      button.setAttribute("aria-pressed", on);
      button.classList.toggle("is-following", on);
      button.querySelector(".follow-button__label").textContent = on ? "Siguiendo" : "Seguir";
    });

    // Página /para-ti/
    const panel = document.getElementById("panel-siguiendo");
    if (panel) {
      let shown = 0;
      panel.querySelectorAll(".for-you__topic").forEach((section) => {
        const on = followed.has(section.dataset.topic);
        section.hidden = !on;
        if (on) shown++;
      });
      panel.querySelector(".for-you__empty").hidden = shown > 0;
      panel.querySelectorAll(".for-you__card").forEach((card) => {
        const date = parseInt(card.dataset.date, 10) * 1000;
        card.querySelector(".new-badge").hidden = !(date > visit.since);
      });
    }
    updateNewBadge(followed);
  }

  // Número de artículos nuevos de los temas seguidos, junto a "Para ti".
  let searchIndex = null;
  function updateNewBadge(followed) {
    const badges = document.querySelectorAll(".for-you-link__badge");
    if (!badges.length) return;
    const show = (count) => badges.forEach((badge) => {
      badge.hidden = count === 0;
      badge.textContent = count;
      badge.parentElement.setAttribute("aria-label", count ? `Para ti: ${count} ${count === 1 ? "artículo nuevo" : "artículos nuevos"}` : "Para ti");
    });
    if (followed.size === 0) return show(0);
    const count = (posts) => posts.filter((post) =>
      parseInt(post.timestamp, 10) * 1000 > visit.since &&
      post.tags.split("|").some((tag) => followed.has(tag))).length;
    if (searchIndex) return show(count(searchIndex));
    fetch("/search.json").then((r) => r.json()).then((posts) => {
      searchIndex = posts;
      show(count(posts));
    }).catch(() => {});
  }

  document.addEventListener("click", (e) => {
    const button = e.target.closest(".follow-button");
    if (!button) return;
    const followed = followedTopics();
    const topic = button.dataset.topic;
    if (followed.has(topic)) followed.delete(topic); else followed.add(topic);
    store.set(TOPICS_KEY, Array.from(followed));
    renderFollowing();
  });

  // Otra pestaña cambió los temas seguidos
  window.addEventListener("storage", (e) => { if (e.key === TOPICS_KEY) renderFollowing(); });

  // Pestañas de /para-ti/: "Siguiendo" (predeterminada) y "Todos los temas" (#todos)
  const tabs = Array.from(document.querySelectorAll(".for-you__tab"));
  if (tabs.length) {
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", on);
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach((tab, i) => {
      tab.hidden = false;
      tab.addEventListener("click", () => {
        select(tab);
        history.replaceState(null, "", tab.id === "tab-todos" ? "#todos" : location.pathname);
      });
      tab.addEventListener("keydown", (e) => {
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          select(tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length], true);
        }
      });
    });
    select(location.hash === "#todos" ? tabs[1] : tabs[0]);
  }

  renderFollowing();


  /* =======================
  // Cabecera fija: cuando la cabecera sale de la vista se convierte en una
  // barra compacta (.is-fixed). .header-wrap conserva su alto original.
  ======================= */
  const headerWrap = document.querySelector(".header-wrap");
  const header = document.querySelector(".header");
  if (headerWrap && header) {
    const measure = () => {
      if (!header.classList.contains("is-fixed")) {
        headerWrap.style.setProperty("--header-height", header.offsetHeight + "px");
      }
    };
    let ticking = false;
    const update = () => {
      ticking = false;
      const fixed = window.scrollY > headerWrap.offsetHeight;
      if (fixed !== header.classList.contains("is-fixed")) {
        header.classList.toggle("is-fixed", fixed);
        if (!fixed) measure();
      }
    };
    measure();
    window.addEventListener("load", measure);
    if (document.fonts) document.fonts.ready.then(measure);
    window.addEventListener("resize", () => { measure(); update(); });
    window.addEventListener("scroll", () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }


  /* =======================
  // Submenús del menú principal: se abren con el botón (clic, Enter o
  // Espacio) y se cierran con Escape, al salir con Tab o al hacer clic fuera.
  ======================= */
  const dropdowns = Array.from(document.querySelectorAll(".nav__item.dropdown"));

  function setDropdown(item, open) {
    item.classList.toggle("is-open", open);
    item.querySelector(".dropdown-toggle").setAttribute("aria-expanded", open);
  }

  dropdowns.forEach((item) => {
    const toggle = item.querySelector(".dropdown-toggle");
    toggle.addEventListener("click", () => {
      const open = !item.classList.contains("is-open");
      dropdowns.forEach((other) => { if (other !== item) setDropdown(other, false); });
      setDropdown(item, open);
    });
    item.addEventListener("focusout", (e) => {
      if (!item.contains(e.relatedTarget)) setDropdown(item, false);
    });
    item.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && item.classList.contains("is-open")) {
        e.stopPropagation();
        setDropdown(item, false);
        toggle.focus();
      }
    });
  });

  document.addEventListener("click", (e) => {
    dropdowns.forEach((item) => { if (!item.contains(e.target)) setDropdown(item, false); });
  });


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
    noResultsText: '<div class="no-results">No se encontraron resultados.</div>',
    // "timestamp" solo lo usa "Para ti"; no debe coincidir con la búsqueda.
    exclude: ['^\\d{9,11}$']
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
  // Referencias plegables: se abren al seguir una cita del texto
  // (#id-de-la-referencia) y al imprimir.
  ======================= */
  function openReferencesFor(hash) {
    if (!hash || hash.length < 2) return;
    let target = null;
    try { target = document.getElementById(decodeURIComponent(hash.slice(1))); } catch (e) {}
    const details = target && target.closest("details.post-references");
    if (details && !details.open) details.open = true;
    if (details) target.scrollIntoView();
  }
  if (document.querySelector("details.post-references")) {
    document.addEventListener("click", (e) => {
      const link = e.target.closest('a[href^="#"]');
      if (link) openReferencesFor(link.getAttribute("href"));
    });
    window.addEventListener("hashchange", () => openReferencesFor(location.hash));
    openReferencesFor(location.hash);

    let reopened = [];
    window.addEventListener("beforeprint", () => {
      reopened = Array.from(document.querySelectorAll("details.post-references:not([open])"));
      reopened.forEach((d) => { d.open = true; });
    });
    window.addEventListener("afterprint", () => {
      reopened.forEach((d) => { d.open = false; });
    });
  }


  /* =======================
  // Scroll Top Button
  ======================= */
  btnScrollToTop.addEventListener("click", function () {
    if (window.scrollY != 0) {
      const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({
        top: 0,
        left: 0,
        behavior: reduceMotion ? "auto" : "smooth"
      });
      document.getElementById("main-content").focus({ preventScroll: true });
    }
  });

});