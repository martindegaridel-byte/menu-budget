const $ = (id) => document.getElementById(id);
let state = { ...FY_DEFAULTS };

function render() {
  const ul = $("list");
  ul.replaceChildren();
  for (const c of state.channels) {
    const li = document.createElement("li");
    const span = document.createElement("span");
    span.textContent = "@" + c;
    const del = document.createElement("button");
    del.className = "ghost";
    del.textContent = "Retirer";
    del.setAttribute("aria-label", "Retirer " + c);
    del.addEventListener("click", () => chrome.storage.local.set({ channels: state.channels.filter((x) => x !== c) }));
    li.append(span, del);
    ul.append(li);
  }
  if (document.activeElement !== $("min")) $("min").value = state.unlockMinutes;
}

$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  const id = fyParseChannel($("ch").value);
  if (!id) {
    $("err").textContent = "Je n'ai pas reconnu cette chaîne. Colle son @nom ou le lien de sa page.";
    return;
  }
  $("err").textContent = "";
  $("ch").value = "";
  if (!fyIsAllowed(state.channels, id)) chrome.storage.local.set({ channels: [...state.channels, id] });
});
$("min").addEventListener("change", () => {
  const n = Math.min(120, Math.max(1, Math.round(Number($("min").value) || 20)));
  chrome.storage.local.set({ unlockMinutes: n });
});

const load = () => chrome.storage.local.get(FY_DEFAULTS).then((s) => ((state = s), render()));
chrome.storage.onChanged.addListener(load);
load();
