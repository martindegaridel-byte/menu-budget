const $ = (id) => document.getElementById(id);
let state = { ...FY_DEFAULTS };

const save = (patch) => chrome.storage.local.set(patch);

function render() {
  const remaining = state.unlockUntil - Date.now();
  $("status").textContent =
    remaining > 0
      ? "YouTube débloqué encore " + Math.floor(remaining / 60000) + " min " + String(Math.ceil((remaining % 60000) / 1000) % 60).padStart(2, "0") + " s"
      : "Mode étude actif : seules tes chaînes Study With Me sont accessibles.";
  $("relock").hidden = remaining <= 0;
  $("hint").textContent = "Coche une tâche terminée pour débloquer YouTube " + state.unlockMinutes + " minutes.";
  const ul = $("tasks");
  ul.replaceChildren();
  for (const t of state.tasks) {
    const li = document.createElement("li");
    if (t.done) li.className = "done";
    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = t.done;
    cb.disabled = t.done; // une tâche cochée ne se décoche pas : pas de triche
    cb.id = "t" + t.id;
    cb.addEventListener("change", () => {
      const tasks = state.tasks.map((x) => (x.id === t.id ? { ...x, done: true } : x));
      save({ tasks, unlockUntil: Date.now() + state.unlockMinutes * 60000 });
    });
    const span = document.createElement("span");
    const label = document.createElement("label");
    label.htmlFor = cb.id;
    label.textContent = t.text;
    label.style.cssText = "margin:0;color:inherit;font-size:15px";
    span.append(label);
    const del = document.createElement("button");
    del.className = "ghost";
    del.textContent = "Supprimer";
    del.setAttribute("aria-label", "Supprimer la tâche " + t.text);
    del.addEventListener("click", () => save({ tasks: state.tasks.filter((x) => x.id !== t.id) }));
    li.append(cb, span, del);
    ul.append(li);
  }
}

$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  const text = $("newTask").value.trim();
  if (!text) return;
  $("newTask").value = "";
  save({ tasks: [...state.tasks, { id: Date.now(), text, done: false }] });
});
$("relock").addEventListener("click", () => save({ unlockUntil: 0 }));
$("opts").addEventListener("click", (e) => {
  e.preventDefault();
  chrome.runtime.openOptionsPage();
});

const load = () => chrome.storage.local.get(FY_DEFAULTS).then((s) => ((state = s), render()));
chrome.storage.onChanged.addListener(load);
load();
setInterval(render, 1000);
