(() => {
  "use strict";

  const MAX_LEN = 48;
  const EMPTY_TEXT = "твой ник";

  // Фиксированная таблица замен. Регистр исходной буквы не важен:
  // «Д» и «д» дают один и тот же результат.
  const LETTERS = {
    а: "a",
    б: "6",
    в: "B",
    г: "r",
    д: "D",
    е: "e",
    ё: "e",
    ж: "}|{",
    з: "3",
    и: "u",
    й: "u'",
    к: "K",
    л: "Jl",
    м: "M",
    н: "H",
    о: "0",
    п: "n",
    р: "p",
    с: "C",
    т: "T",
    у: "y",
    ф: "F",
    х: "X",
    ц: "u,",
    ч: "4",
    ш: "W",
    щ: "W",
    ъ: "b",
    ы: "bl",
    ь: "b",
    э: "e",
    ю: "IO",
    я: "9"
  };

  const PHRASES = [
    "дрочу и хохочу",
    "кринжовый барон",
    "смузи из банана",
    "пончик всевластия",
    "тревожный хомяк",
    "дед инсайд",
    "мамкин геймер",
    "сладкий пельмень",
    "бешеный огурец",
    "шрек на минималках",
    "сверхновая картошка",
    "лис с кредиткой",
    "говорящий тапок",
    "капитан пельменей",
    "ночной доставщик",
    "кот с ножом",
    "токсичный пупс",
    "гений на диване"
  ];

  const LS = {
    favorites: "leetnik:favorites:v1",
    draft: "leetnik:draft:v1"
  };

  const TRASH_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16"></path><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path><path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12"></path><path d="M10 11v6M14 11v6"></path></svg>';

  const els = {
    input: document.getElementById("ruInput"),
    counter: document.getElementById("counter"),
    out: document.getElementById("leetOut"),
    copyBtn: document.getElementById("copyBtn"),
    copyLabel: document.getElementById("copyLabel"),
    saveBtn: document.getElementById("saveBtn"),
    saveLabel: document.getElementById("saveLabel"),
    randomBtn: document.getElementById("randomBtn"),
    favList: document.getElementById("favList"),
    favCount: document.getElementById("favCount"),
    favPanel: document.getElementById("favorites"),
    favLink: document.getElementById("favoritesLink"),
    favBackdrop: document.getElementById("favBackdrop"),
    favClose: document.getElementById("favClose"),
    toast: document.getElementById("toast")
  };

  const state = {
    favorites: []
  };

  let lastLeet = "";
  let toastTimer = 0;
  let copyTimer = 0;

  /* ---------- storage ---------- */

  function readText(key, fallback) {
    try {
      const value = localStorage.getItem(key);
      return value === null ? fallback : value;
    } catch {
      return fallback;
    }
  }

  function readJSON(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value === null ? fallback : value;
    } catch {
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* приватный режим или переполнение — молча продолжаем */
    }
  }

  function writeText(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* ignore */
    }
  }

  /* ---------- conversion ---------- */

  function normalize(text) {
    return text.replace(/\s+/g, " ").trim();
  }

  function convert(text) {
    let result = "";

    for (const char of text) {
      if (char === " ") {
        result += "_";
        continue;
      }

      const replacement = LETTERS[char.toLowerCase()];
      result += replacement === undefined ? char : replacement;
    }

    return result;
  }

  /* ---------- render ---------- */

  function syncSaveButton() {
    const saved = Boolean(lastLeet) && state.favorites.some((item) => item.leet === lastLeet);
    els.saveBtn.disabled = !lastLeet;
    els.saveBtn.classList.toggle("is-saved", saved);
    els.saveLabel.textContent = saved ? "В избранном" : "Сохранить";
  }

  function render(options = {}) {
    const { animate = false } = options;
    const raw = els.input.value;
    const text = normalize(raw);
    const leet = text ? convert(text) : "";

    lastLeet = leet;
    els.out.textContent = leet || EMPTY_TEXT;
    els.out.classList.toggle("is-empty", !leet);
    els.counter.textContent = `${raw.length} / ${MAX_LEN}`;
    els.counter.classList.toggle("is-limit", raw.length >= MAX_LEN);
    els.copyBtn.disabled = !leet;
    syncSaveButton();

    if (animate && leet) {
      els.out.classList.remove("pop");
      void els.out.offsetWidth;
      els.out.classList.add("pop");
    }
  }

  function renderFavorites() {
    els.favList.textContent = "";
    els.favCount.textContent = String(state.favorites.length);
    els.favCount.hidden = state.favorites.length === 0;

    if (!state.favorites.length) {
      const empty = document.createElement("div");
      empty.className = "fav-empty";

      const icon = document.createElement("span");
      icon.className = "fav-empty-icon";
      icon.textContent = "♡";

      const text = document.createElement("p");
      text.textContent = "Пока пусто. Сгенерируй ник и нажми «Сохранить» — он появится здесь.";

      empty.append(icon, text);
      els.favList.appendChild(empty);
      return;
    }

    state.favorites.forEach((item) => {
      const row = document.createElement("div");
      row.className = "fav-item";

      const copy = document.createElement("button");
      copy.type = "button";
      copy.className = "fav-copy";
      copy.title = "Скопировать ник";

      const leet = document.createElement("span");
      leet.className = "fav-leet";
      leet.textContent = item.leet;

      const ru = document.createElement("span");
      ru.className = "fav-ru";
      ru.textContent = item.ru;

      copy.append(leet, ru);
      copy.addEventListener("click", async () => {
        const ok = await copyToClipboard(item.leet);
        showToast(ok ? "Скопировано" : "Не получилось скопировать");
      });

      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "fav-del";
      remove.setAttribute("aria-label", "Удалить из избранного");
      remove.innerHTML = TRASH_ICON;
      remove.addEventListener("click", () => {
        state.favorites = state.favorites.filter((fav) => fav.id !== item.id);
        writeJSON(LS.favorites, state.favorites);
        renderFavorites();
        syncSaveButton();
        showToast("Удалено из избранного");
      });

      row.append(copy, remove);
      els.favList.appendChild(row);
    });
  }

  /* ---------- helpers ---------- */

  async function copyToClipboard(text) {
    if (!text) return false;

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      /* переходим к запасному способу */
    }

    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.top = "-9999px";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    } catch {
      return false;
    }
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      els.toast.classList.remove("show");
    }, 2200);
  }

  function resetCopyButton() {
    window.clearTimeout(copyTimer);
    els.copyLabel.textContent = "Скопировать";
    els.copyBtn.classList.remove("is-done");
  }

  function saveCurrent() {
    if (!lastLeet) return;

    if (state.favorites.some((item) => item.leet === lastLeet)) {
      showToast("Этот ник уже в избранном");
      return;
    }

    state.favorites.unshift({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      ru: normalize(els.input.value),
      leet: lastLeet
    });
    state.favorites = state.favorites.slice(0, 30);

    writeJSON(LS.favorites, state.favorites);
    renderFavorites();
    syncSaveButton();
    showToast("Сохранено в избранное");
  }

  /* ---------- events ---------- */

  els.input.addEventListener("input", () => {
    writeText(LS.draft, els.input.value);
    resetCopyButton();
    render();
  });

  els.input.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (els.favPanel.classList.contains("is-open")) return;
      els.input.value = "";
      writeText(LS.draft, "");
      resetCopyButton();
      render();
      els.input.focus();
    }
  });

  els.copyBtn.addEventListener("click", async () => {
    if (!lastLeet) return;
    const ok = await copyToClipboard(lastLeet);

    if (!ok) {
      showToast("Не получилось скопировать");
      return;
    }

    window.clearTimeout(copyTimer);
    els.copyLabel.textContent = "Скопировано";
    els.copyBtn.classList.add("is-done");
    showToast("Ник в буфере обмена");
    copyTimer = window.setTimeout(resetCopyButton, 1600);
  });

  els.saveBtn.addEventListener("click", saveCurrent);

  els.randomBtn.addEventListener("click", () => {
    let phrase = PHRASES[Math.floor(Math.random() * PHRASES.length)];

    if (PHRASES.length > 1) {
      let guard = 0;
      while (phrase === normalize(els.input.value) && guard < 10) {
        phrase = PHRASES[Math.floor(Math.random() * PHRASES.length)];
        guard += 1;
      }
    }

    els.input.value = phrase;
    writeText(LS.draft, phrase);
    resetCopyButton();
    render({ animate: true });
    els.input.focus();
  });

  /* ---------- favorites drawer (mobile) ---------- */

  const mobileDrawer = window.matchMedia("(max-width: 760px)");

  function openFavorites() {
    if (!mobileDrawer.matches) return;
    els.favPanel.classList.add("is-open");
    els.favBackdrop.hidden = false;
    document.body.classList.add("drawer-open");
    els.favClose.focus({ preventScroll: true });
  }

  function closeFavorites() {
    const wasOpen = els.favPanel.classList.contains("is-open");
    els.favPanel.classList.remove("is-open");
    els.favBackdrop.hidden = true;
    document.body.classList.remove("drawer-open");
    if (wasOpen && mobileDrawer.matches) {
      els.favLink.focus({ preventScroll: true });
    }
  }

  els.favLink.addEventListener("click", (event) => {
    if (!mobileDrawer.matches) return;
    event.preventDefault();
    if (els.favPanel.classList.contains("is-open")) {
      closeFavorites();
    } else {
      openFavorites();
    }
  });

  els.favBackdrop.addEventListener("click", closeFavorites);
  els.favClose.addEventListener("click", closeFavorites);

  mobileDrawer.addEventListener("change", () => {
    if (!mobileDrawer.matches) closeFavorites();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && els.favPanel.classList.contains("is-open")) {
      closeFavorites();
    }
  });

  /* ---------- init ---------- */

  function init() {
    const savedFavorites = readJSON(LS.favorites, []);
    if (Array.isArray(savedFavorites)) {
      state.favorites = savedFavorites
        .filter((item) => item && typeof item.leet === "string" && typeof item.ru === "string")
        .slice(0, 30);
    }

    const draft = readText(LS.draft, "дрочу и хохочу");
    els.input.value = draft.slice(0, MAX_LEN);

    renderFavorites();
    render();
  }

  init();
})();
