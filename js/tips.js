/**
 * Tips Engine - Rule-based health tips and alerts
 */

(function () {
  const CONFIG = {
    calorieLow: 1200,
    calorieHigh: 2500,
    glucoseLow: 70,
    glucoseFastingHigh: 140,
    glucosePostMealHigh: 180,
    daysWithoutActivity: 2,
    ldlHigh: 160,
    totalCholHigh: 240,
    vitDLow: 20,
  };

  function getTips(report, period) {
    const tips = [];

    // Calorie tips
    const totalCal = report.totalCalories || 0;
    const avgCal = report.avgCalories ?? totalCal;
    const calToCheck = period === 'daily' ? totalCal : avgCal;

    if (calToCheck > 0 && calToCheck < CONFIG.calorieLow) {
      tips.push({
        type: 'warning',
        title: 'Calorie intake is low',
        message: `Your average intake (${calToCheck} cal) is below ${CONFIG.calorieLow} cal. Consider eating nutrient-dense meals. Add healthy snacks like nuts, fruits, or yogurt.`,
      });
    }
    if (calToCheck > CONFIG.calorieHigh) {
      tips.push({
        type: 'warning',
        title: 'Calorie intake is high',
        message: `Your intake (${calToCheck} cal) exceeds ${CONFIG.calorieHigh} cal. Consider smaller portions, more vegetables, and limiting high-calorie snacks.`,
      });
    }

    // Blood glucose tips
    const blood = report.bloodReadings || [];
    blood.forEach(b => {
      const v = parseInt(b.value, 10);
      if (isNaN(v)) return;
      if (v < CONFIG.glucoseLow) {
        tips.push({
          type: 'alert',
          title: 'Low blood sugar',
          message: `Reading ${v} mg/dL on ${b.date}. Eat 15g fast-acting carbs (e.g. glucose tablets, juice). Recheck in 15 min. If on medication, consult your doctor.`,
        });
      }
      if (b.type === 'Fasting' && v > CONFIG.glucoseFastingHigh) {
        tips.push({
          type: 'warning',
          title: 'High fasting glucose',
          message: `Fasting reading ${v} mg/dL. Focus on whole grains, fiber, and portion control. Limit added sugars. Consider a follow-up with your healthcare provider.`,
        });
      }
      if (b.type === 'Post-meal' && v > CONFIG.glucosePostMealHigh) {
        tips.push({
          type: 'warning',
          title: 'High post-meal glucose',
          message: `Post-meal reading ${v} mg/dL. Try smaller meals, more fiber, and a short walk after eating.`,
        });
      }
    });

    // Activity tips
    const activities = report.activities || [];
    const activityDates = new Set(activities.map(a => a.date));
    const today = new Date().toISOString().slice(0, 10);
    let recentActivityDays = 0;
    for (let i = 0; i < CONFIG.daysWithoutActivity + 1; i++) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      if (activityDates.has(key)) recentActivityDays++;
    }
    if (recentActivityDays === 0 && (report.totalActivityMinutes === 0 || !report.totalActivityMinutes)) {
      tips.push({
        type: 'info',
        title: 'Get moving',
        message: `No activity logged recently. Aim for at least 30 minutes of moderate activity most days. Start with a short walk.`,
      });
    }

    // Blood test tips (cholesterol, LDL, vitamin D, HbA1c, etc.)
    const tests = report.bloodTests || [];
    if (tests.length) {
      const latestByKey = new Map();
      tests
        .slice()
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .forEach(t => {
          const k = t.markerKey === 'custom' ? `custom:${t.markerLabel}` : t.markerKey;
          if (!latestByKey.has(k)) latestByKey.set(k, t);
        });

      const latest = Array.from(latestByKey.values());
      latest.forEach(t => {
        const v = Number(t.value);
        if (!Number.isFinite(v)) return;

        if (t.markerKey === 'ldl' && v >= CONFIG.ldlHigh) {
          tips.push({
            type: 'warning',
            title: 'LDL is high',
            message: `LDL ${v} mg/dL. Reduce fried foods and saturated fat (ghee, butter, fatty meat). Choose fish, legumes, oats, and add more vegetables. Daily walking helps.`,
          });
        }

        if (t.markerKey === 'total_chol' && v >= CONFIG.totalCholHigh) {
          tips.push({
            type: 'warning',
            title: 'Total cholesterol is high',
            message: `Total cholesterol ${v} mg/dL. Focus on fiber (vegetables, pulses), reduce deep-fried snacks, and keep portions of coconut oil-based gravies moderate.`,
          });
        }

        if (t.markerKey === 'vit_d' && v < CONFIG.vitDLow) {
          tips.push({
            type: 'warning',
            title: 'Vitamin D is low',
            message: `Vitamin D ${v} ng/mL. Get safe sunlight exposure and discuss supplementation with your doctor. Include eggs and fortified foods if available.`,
          });
        }

        if (t.markerKey === 'hba1c' && v >= 6.5) {
          tips.push({
            type: 'warning',
            title: 'HbA1c suggests high average sugar',
            message: `HbA1c ${v}%. Consider smaller carb portions (rice/puttu/appam), add protein + vegetables, and a 10–15 min walk after meals. Follow your doctor’s plan.`,
          });
        }
      });
    }

    return tips;
  }

  function render(report, period) {
    const tips = getTips(report, period);
    if (tips.length === 0) return '';

    return `
      <div class="tips-panel card">
        <h3>Health Tips</h3>
        <ul class="tips-list">
          ${tips.map(t => `
            <li class="tip-item tip-${t.type}">
              <strong>${escapeHtml(t.title)}</strong>
              <p>${escapeHtml(t.message)}</p>
            </li>
          `).join('')}
        </ul>
      </div>
    `;
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  window.TipsEngine = { getTips, render, CONFIG };
})();
