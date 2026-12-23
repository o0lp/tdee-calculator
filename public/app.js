import { calculateTdee, CalculationInputError, convertMeasurements } from "./calculator.js";

const form = document.querySelector("#calculator-form");
const units = document.querySelector("#units");
const height = document.querySelector("#height");
const weight = document.querySelector("#weight");
const error = document.querySelector("#form-error");
const emptyState = document.querySelector("#empty-state");
const results = document.querySelector("#calculated-results");
let currentUnits = units.value;
const number = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

function clearResults() {
  results.hidden = true;
  emptyState.hidden = false;
  error.hidden = true;
  error.textContent = "";
}

function updateUnitLabels() {
  const metric = units.value === "metric";
  document.querySelector("#height-unit").textContent = metric ? "(cm)" : "(in)";
  document.querySelector("#weight-unit").textContent = metric ? "(kg)" : "(lb)";
  height.placeholder = metric ? "e.g. 175" : "e.g. 69";
  weight.placeholder = metric ? "e.g. 75" : "e.g. 165";
}

units.addEventListener("change", () => {
  const converted = convertMeasurements(
    { height: height.valueAsNumber, weight: weight.valueAsNumber },
    currentUnits,
    units.value,
  );
  for (const [input, value] of [[height, converted.height], [weight, converted.weight]]) {
    if (Number.isFinite(value)) input.value = String(Number(value.toFixed(4)));
  }
  currentUnits = units.value;
  updateUnitLabels();
  clearResults();
});

form.addEventListener("input", clearResults);
form.addEventListener("change", clearResults);
form.addEventListener("invalid", clearResults, true);
form.addEventListener("reset", () => {
  clearResults();
  queueMicrotask(() => {
    currentUnits = units.value;
    updateUnitLabels();
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  clearResults();
  try {
    const estimate = calculateTdee({
      age: document.querySelector("#age").valueAsNumber,
      height: height.valueAsNumber,
      weight: weight.valueAsNumber,
      sex: document.querySelector("#sex").value,
      units: units.value,
      activity: document.querySelector("#activity").value,
    });
    document.querySelector("#maintenance-value").textContent = number.format(estimate.maintenance);
    document.querySelector("#resting-value").textContent = `${number.format(estimate.resting)} kcal/day`;
    document.querySelector("#factor-value").textContent = `${estimate.factor}x`;
    document.querySelector("#activity-value").textContent = `Activity allowance: ${number.format(estimate.activityEnergy)} kcal/day`;
    document.querySelector("#resting-bar").style.flexGrow = String(1 / estimate.factor);
    document.querySelector(".activity-bar").style.flexGrow = String(1 - 1 / estimate.factor);
    for (const [nutrient, range] of Object.entries(estimate.macroRanges)) {
      document.querySelector(`#${nutrient}-value`).textContent = `${number.format(range[0])}-${number.format(range[1])} g`;
    }
    emptyState.hidden = true;
    results.hidden = false;
  } catch (cause) {
    if (!(cause instanceof CalculationInputError)) throw cause;
    error.textContent = cause.message;
    error.hidden = false;
  }
});
