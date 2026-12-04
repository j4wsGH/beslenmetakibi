/* V27 saf hesaplama motoru. Tahminler bilgilendirme amaçlıdır; tıbbi öneri değildir. */
(function (global) {
  "use strict";
  const GOAL_DELTA = Object.freeze({ "Kas kazanmak": 250, "Kilo korumak": 0, "Yağ yakmak": -400 });
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const roundTo = (n, step) => Math.round(n / step) * step;
  function exercisePlan(value) {
    const key = Number(value);
    const plans = {
      0: { sessions: 0, minutes: 0, met: 4.5 },
      150: { sessions: 2, minutes: 45, met: 4.5 },
      300: { sessions: 4, minutes: 50, met: 5.0 },
      450: { sessions: 6, minutes: 50, met: 5.5 }
    };
    return plans[key] || { sessions: 0, minutes: 0, met: 4.5 };
  }
  function exerciseAdd(value, weight = 70) {
    const plan = exercisePlan(value);
    if (!plan.sessions) return 0;
    const kcalPerMinute = Math.max(0, plan.met - 1.2) * 3.5 * weight / 200;
    return Math.round(kcalPerMinute * plan.minutes * plan.sessions / 7);
  }
  function calcCompute(p) {
    const w = Number(p.weight), h = Number(p.height), age = Number(p.age);
    if (!(w >= 30 && w <= 250 && h >= 120 && h <= 230 && age >= 18 && age <= 90)) {
      throw new RangeError("Hesaplama için yaş 18–90, boy 120–230 cm ve kilo 30–250 kg aralığında olmalı.");
    }
    const hm = h / 100;
    const plan = exercisePlan(p.activity);
    const exerciseKcal = exerciseAdd(p.activity, w);
    const workHours = ["work", "study"].includes(p.status) ? clamp(Number(p.workHours) || 0, 0, 16) : 0;
    const workType = clamp(parseInt(p.workType, 10) || 0, 0, 3);
    const workMET = [1.3, 2.0, 3.0, 4.5][workType];
    // BMR×1.2 tabanına göre yalnızca sedanter düzeyin üzerindeki iş enerjisi eklenir.
    const workKcal = Math.round(Math.max(0, workMET - 1.2) * 3.5 * w / 200 * 60 * workHours);
    const heatFactor = p.workHot === "1" && workHours > 0 ? 250 : 0;
    const bmr = 10 * w + 6.25 * h - 5 * age + (p.sex === "m" ? 5 : p.sex === "f" ? -161 : -78);
    const tdee = bmr * 1.2 + exerciseKcal + workKcal;
    const bmi = w / (hm * hm);
    const bmiCat = bmi < 18.5 ? "Zayıf aralığı" : bmi < 25 ? "Normal aralık" : bmi < 30 ? "Fazla kilolu aralığı" : "Obezite aralığı";
    const water = roundTo(w * 35 + (plan.sessions ? plan.sessions * plan.minutes / 7 * 7 : 0) + workHours * (workType * 35) + heatFactor, 50);
    const rawKcalFor = type => Math.round((tdee + (GOAL_DELTA[type] || 0)) / 50) * 50;
    const kcalFor = type => Math.max(1200, rawKcalFor(type));
    const lowTargetFloorApplied = rawKcalFor(p.type) < 1200;
    const kcal = kcalFor(p.type);
    const proteinFactor = p.type === "Yağ yakmak" ? 2.0 : p.type === "Kas kazanmak" ? 1.8 : 1.6;
    const protein = Math.round(w * proteinFactor);
    const fat = Math.round(kcal * 0.25 / 9);
    const carb = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
    const macroKcal = protein * 4 + carb * 4 + fat * 9;
    return {
      workKcal, workWater: Math.round(workHours * (workType * 35) + heatFactor), hourlyWater: Math.round((150 + workType * 35 + (p.workHot === "1" ? 100 : 0)) / 50) * 50,
      workHours, exerciseKcal, exerciseSessions: plan.sessions, bmr: Math.round(bmr), tdee: Math.round(tdee), bmi, bmiCat, water,
      kcal, protein, fat, carb, macroKcal, macroDifference: Math.round(kcal - macroKcal),
      fiber: Math.round(kcal / 1000 * 14), idealMin: (18.5 * hm * hm).toFixed(1), idealMax: (24.9 * hm * hm).toFixed(1),
      kcalLose: kcalFor("Yağ yakmak"), kcalKeep: kcalFor("Kilo korumak"), kcalGain: kcalFor("Kas kazanmak"),
      perMealKcal: Math.round(kcal / 4), perMealProt: Math.round(protein / 4), perMealCarb: Math.round(carb / 4),
      lowTargetFloorApplied,
      estimateNote: "Harcama ve su değerleri yaklaşık tahmindir. İş ve egzersiz süreleri kişiye göre değişebilir."
    };
  }
  function healthScore({ water = {}, nutrition = {}, activity = {}, sleep, goals = {} }) {
    const nutritionGoals = goals.nutrition || {};
    const waterGoal = Math.max(1, Number(goals.water) || 2500);
    const activityGoal = Math.max(1, Number(goals.activityMin) || 60);
    const parts = [
      ["Su", 25, clamp((Number(water.ml) || 0) / waterGoal * 100, 0, 100)],
      ["Beslenme", 30, (Array.isArray(nutrition.meals) && nutrition.meals.length)
        ? 0.5 * clamp((Number(nutrition.kcal) || 0) / Math.max(1, Number(nutritionGoals.kcal) || 2000) * 100, 0, 100)
          + 0.5 * clamp((Number(nutrition.protein) || 0) / Math.max(1, Number(nutritionGoals.protein) || 100) * 100, 0, 100)
        : 0],
      ["Aktivite", 20, clamp((Number(activity.minutes) || 0) / activityGoal * 100, 0, 100)]
    ];
    const hasSleep = !!sleep && Number.isFinite(Number(sleep.h)) && Number(sleep.h) > 0;
    if (hasSleep) {
      const h = Number(sleep.h);
      const hoursScore = h >= 7 && h <= 9 ? 100 : h < 7 ? clamp(h / 7 * 100, 0, 100) : clamp(100 - (h - 9) * 25, 0, 100);
      const quality = Number.isFinite(Number(sleep.q)) ? clamp(Number(sleep.q) * 20, 0, 100) : 60;
      parts.push(["Uyku", 25, hoursScore * 0.7 + quality * 0.3]);
    }
    const weightUsed = parts.reduce((sum, p) => sum + p[1], 0);
    const score = Math.round(parts.reduce((sum, p) => sum + p[1] * p[2], 0) / weightUsed);
    return { parts, score, hasSleep, coverage: Math.round(weightUsed), isHabitScore: true };
  }
  global.AppCalculations = Object.freeze({ exercisePlan, exerciseAdd, calcCompute, healthScore });
})(window);
