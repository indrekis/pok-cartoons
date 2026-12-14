"use strict";
const FORM = "https://docs.google.com/forms/d/e/1FAIpQLScmwJthOVT2_-yjCwp2bQtQPk16fS2BN4lmAJWGuO_pVnEd5g/viewform";
const FIELD = "entry.1130684710";
const LIMIT = 5;
const STORAGE = "pok-contest-2026-selection-v1";
const boxes = [...document.querySelectorAll('input[type="checkbox"]')];
const valid = new Set(boxes.map(b => b.value));
const selection = new Set();
let onlyChosen = false;
try {
  const saved = JSON.parse(localStorage.getItem(STORAGE) || "[]");
  if (Array.isArray(saved)) for (const id of saved) if (valid.has(id) && selection.size < LIMIT) selection.add(id);
} catch (_) { /* local storage may be unavailable */ }
const count = document.querySelector("#count"), chosen = document.querySelector("#chosen"), hint = document.querySelector("#hint");
const submit = document.querySelector("#submit"), filter = document.querySelector("#filter"), reset = document.querySelector("#reset");
function ballotUrl(ids) {
  if (ids.length !== LIMIT || new Set(ids).size !== LIMIT || !ids.every(id => valid.has(id))) throw new Error("Invalid ballot");
  const url = new URL(FORM); url.searchParams.set("usp", "pp_url");
  for (const id of [...ids].sort()) url.searchParams.append(FIELD, id);
  return url.href;
}
function render() {
  if (!selection.size) onlyChosen = false;
  for (const b of boxes) {
    b.checked = selection.has(b.value); b.disabled = !b.checked && selection.size >= LIMIT;
    const article = b.closest("article"); article.classList.toggle("selected", b.checked); article.hidden = onlyChosen && !b.checked;
  }
  count.textContent = `Обрано ${selection.size} із ${LIMIT}`;
  filter.disabled = !selection.size; filter.setAttribute("aria-pressed", String(onlyChosen)); filter.textContent = onlyChosen ? "Усі роботи" : "Лише обрані";
  submit.disabled = selection.size !== LIMIT; reset.disabled = !selection.size;
  hint.textContent = selection.size === LIMIT ? "Бюлетень готовий. Підтвердьте голосування у Google Forms." : "Оберіть рівно п’ять робіт.";
  chosen.replaceChildren();
  for (const id of [...selection].sort()) {
    const button = document.createElement("button"); button.type = "button"; button.textContent = id + " ×"; button.setAttribute("aria-label", "Скасувати вибір " + id);
    button.addEventListener("click", () => { selection.delete(id); render(); }); chosen.append(button);
  }
  try { localStorage.setItem(STORAGE, JSON.stringify([...selection])); } catch (_) { /* selection still works */ }
}
for (const b of boxes) b.addEventListener("change", () => {
  if (b.checked && selection.size < LIMIT) selection.add(b.value); else if (!b.checked) selection.delete(b.value); render();
});
filter.addEventListener("click", () => { onlyChosen = !onlyChosen; render(); });
reset.addEventListener("click", () => { selection.clear(); render(); });
submit.addEventListener("click", () => { if (selection.size === LIMIT) window.open(ballotUrl([...selection]), "_blank", "noopener,noreferrer"); });
render();
