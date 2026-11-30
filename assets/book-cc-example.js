(() => {
  "use strict";
  const root = document.getElementById("controle-exemplo-interativo");
  if (!root) return;
  const input = root.querySelector("input");
  const apply = root.querySelector("[data-cc-apply]");
  const reset = root.querySelector("[data-cc-reset]");
  const status = root.querySelector("[data-cc-status]");
  const cells = [...root.querySelectorAll("[data-cc-value]")];
  const initial = [8, 5, 3];
  let values = initial.slice();
  function render() {
    const count = values.filter(value => value > 0).length;
    cells.forEach((cell, i) => { cell.textContent = values[i] === 0 ? "0/" + initial[i] + " — livre" : values[i] + "/" + initial[i]; });
    status.textContent = ["Normal", "Desvantagem (−1A)", "Desvantagem Absoluta (−1E)", "Ação de Sorte (−2E)"][count] + " · " + count + " controles ativos";
    apply.disabled = count === 0 || !input.checkValidity();
  }
  input.addEventListener("input", render);
  apply.addEventListener("click", () => {
    if (!input.checkValidity()) return;
    const result = input.valueAsNumber;
    if (!Number.isFinite(result) || !Number.isInteger(result) || result < 0) return;
    values = values.map(value => Math.max(0, value - result));
    render();
  });
  reset.addEventListener("click", () => { values = initial.slice(); input.value = "3"; render(); });
  render();
  root.hidden = false;
})();
