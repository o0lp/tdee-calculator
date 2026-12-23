export const ACTIVITY_LEVELS = Object.freeze({
  sedentary: { factor: 1.2, label: "Mostly sitting, little planned exercise" },
  light: { factor: 1.375, label: "Light movement, exercise 1-3 days a week" },
  moderate: { factor: 1.55, label: "Regular movement, exercise 3-5 days a week" },
  active: { factor: 1.725, label: "Physically active, exercise 6-7 days a week" },
});

export class CalculationInputError extends Error {}

export function convertMeasurements({ height, weight }, from, to) {
  if (!["metric", "imperial"].includes(from) || !["metric", "imperial"].includes(to)) {
    throw new CalculationInputError("Choose metric or imperial units.");
  }
  if (from === to) return { height, weight };
  const direction = from === "imperial" ? 1 : -1;
  return {
    height: height * 2.54 ** direction,
    weight: weight * 0.45359237 ** direction,
  };
}

export function calculateTdee({ age, height, weight, sex, units, activity }) {
  if (!Number.isInteger(age) || age < 18 || age > 120) {
    throw new CalculationInputError("This calculator supports adults aged 18-120.");
  }
  if (![height, weight].every((value) => Number.isFinite(value) && value > 0)) {
    throw new CalculationInputError("Enter a positive height and weight.");
  }
  if (!["female", "male"].includes(sex)) {
    throw new CalculationInputError("Choose an equation coefficient.");
  }
  if (!Object.hasOwn(ACTIVITY_LEVELS, activity)) {
    throw new CalculationInputError("Choose one of the listed activity levels.");
  }

  const metric = convertMeasurements({ height, weight }, units, "metric");
  if (metric.height > 300 || metric.weight > 1000) {
    throw new CalculationInputError("Check your height, weight, and selected units.");
  }
  const resting = 10 * metric.weight + 6.25 * metric.height - 5 * age +
    (sex === "male" ? 5 : -161);
  if (resting <= 0) {
    throw new CalculationInputError("These inputs do not produce a usable estimate. Check your measurements.");
  }
  const factor = ACTIVITY_LEVELS[activity].factor;
  const maintenance = resting * factor;

  // Adult AMDR references are independent ranges, not a personalized macro plan.
  const macroRanges = {
    protein: [maintenance * 0.1 / 4, maintenance * 0.35 / 4],
    carbohydrate: [maintenance * 0.45 / 4, maintenance * 0.65 / 4],
    fat: [maintenance * 0.2 / 9, maintenance * 0.35 / 9],
  };
  return { resting, maintenance, activityEnergy: maintenance - resting, factor, macroRanges };
}
