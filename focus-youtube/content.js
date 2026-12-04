(() => {
  let state = { ...FY_DEFAULTS };
  const root = document.documentElement;

  const load = () =>
    chrome.storage.local.get(FY_DEFAULTS).then((s) => {
      state = s;
      tick();
    });
  chrome.storage.onChanged.addListener(load);

  function currentChannel() {
    const link = [...document.querySelectorAll("ytd-watch-metadata ytd-video-owner-renderer a[href], #owner a[href]")].find(
      (a) => /^\/(@|channel\/)/.test(a.getAttribute("href") || "")
    );
    if (!link) return null;
    // Évite de lire la chaîne de la vidéo précédente pendant la navigation.
    const flexy = document.querySelector("ytd-watch-flexy");
    const v = new URLSearchParams(location.search).get("v");
    if (flexy && v && flexy.getAttribute("video-id") !== v) return null;
    return fyIdFromPath(link.getAttribute("href"));
  }

  // true = autorisé, false = bloqué, null = en cours de vérification (bloqué par prudence).
  function verdict() {
    const p = location.pathname;
    if (/\/shorts(\/|$)/.test(p)) return false;
    if (p === "/watch") {
      const id = currentChannel();
      return id ? fyIsAllowed(state.channels, id) : null;
    }
    if (/^\/(@|channel\/|c\/|user\/)/.test(p)) return fyIsAllowed(state.channels, fyIdFromPath(p));
    return false;
  }

  function showOverlay(checking) {
    let el = document.getElementById("fy-overlay");
    const key = checking ? "check" : "blocked:" + state.channels.join("|");
    if (el && el.dataset.key === key) return;
    el?.remove();
    el = document.createElement("div");
    el.id = "fy-overlay";
    el.dataset.key = key;
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-label", "Mode étude");
    const box = document.createElement("div");
    box.className = "fy-box";
    const h = document.createElement("h1");
    const p = document.createElement("p");
    box.append(h, p);
    if (checking) {
      h.textContent = "Vérification…";
      p.textContent = "Je regarde de quelle chaîne vient cette vidéo.";
    } else {
      h.textContent = "Mode étude";
      p.textContent = state.channels.length
        ? "Seules tes chaînes Study With Me sont accessibles. Pour le reste, termine une tâche dans l'extension."
        : "Aucune chaîne autorisée. Ajoute tes chaînes Study With Me dans les options de l'extension.";
      const ul = document.createElement("ul");
      for (const c of state.channels) {
        const li = document.createElement("li");
        const a = document.createElement("a");
        a.href = fyChannelUrl(c);
        a.textContent = "@" + c.replace(/^@/, "");
        li.append(a);
        ul.append(li);
      }
      box.append(ul);
    }
    el.append(box);
    root.append(el);
  }

  function badge(remainingMs) {
    let b = document.getElementById("fy-badge");
    if (remainingMs <= 0) return b?.remove();
    if (!b) {
      b = document.createElement("div");
      b.id = "fy-badge";
      root.append(b);
    }
    const s = Math.ceil(remainingMs / 1000);
    b.textContent = "Pause : " + String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  }

  function tick() {
    if (!document.body) return;
    const remaining = state.unlockUntil - Date.now();
    badge(remaining);
    if (remaining > 0) {
      root.classList.remove("fy-focus");
      document.getElementById("fy-overlay")?.remove();
      return;
    }
    root.classList.add("fy-focus");
    const v = verdict();
    if (v === true) {
      document.getElementById("fy-overlay")?.remove();
      return;
    }
    document.querySelectorAll("video").forEach((el) => el.pause());
    showOverlay(v === null);
  }

  load();
  setInterval(tick, 500);
})();
