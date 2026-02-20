/**
 * Reports - Daily, weekly, monthly aggregation and display
 */

(function () {
  function getDateKey(d) {
    return new Date(d).toISOString().slice(0, 10);
  }

  function getWeekStart(date) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1); // Monday start
    d.setDate(diff);
    return getDateKey(d);
  }

  function getMonthKey(date) {
    return new Date(date).toISOString().slice(0, 7);
  }

  function getDailyReport(dateStr) {
    const meals = (typeof getMeals === 'function' ? getMeals() : [])
      .filter(m => m.date === dateStr);
    const activities = (typeof getActivities === 'function' ? getActivities() : [])
      .filter(a => a.date === dateStr);
    const blood = (typeof getBloodGlucose === 'function' ? getBloodGlucose() : [])
      .filter(b => b.date === dateStr);
    const bloodTests = (typeof getBloodTests === 'function' ? getBloodTests() : [])
      .filter(t => t.date === dateStr);

    const totalCalories = meals.reduce((sum, m) => sum + (m.calories || 0), 0);
    const totalActivityMinutes = activities.reduce((sum, a) => sum + (a.durationMinutes || 0), 0);

    return {
      date: dateStr,
      totalCalories,
      mealCount: meals.length,
      totalActivityMinutes,
      activityCount: activities.length,
      bloodReadings: blood,
      bloodTests,
      meals,
      activities,
    };
  }

  function getWeeklyReport(dateStr) {
    const d = new Date(dateStr);
    const weekStart = getWeekStart(d);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekEnd.getDate() + 6);
    const weekEndStr = getDateKey(weekEnd);

    const meals = (typeof getMeals === 'function' ? getMeals() : [])
      .filter(m => m.date >= weekStart && m.date <= weekEndStr);
    const activities = (typeof getActivities === 'function' ? getActivities() : [])
      .filter(a => a.date >= weekStart && a.date <= weekEndStr);
    const blood = (typeof getBloodGlucose === 'function' ? getBloodGlucose() : [])
      .filter(b => b.date >= weekStart && b.date <= weekEndStr);
    const bloodTests = (typeof getBloodTests === 'function' ? getBloodTests() : [])
      .filter(t => t.date >= weekStart && t.date <= weekEndStr);

    const totalCalories = meals.reduce((sum, m) => sum + (m.calories || 0), 0);
    const totalActivityMinutes = activities.reduce((sum, a) => sum + (a.durationMinutes || 0), 0);
    const daysWithMeals = new Set(meals.map(m => m.date)).size;
    const avgCalories = daysWithMeals ? Math.round(totalCalories / daysWithMeals) : 0;

    return {
      weekStart,
      weekEnd: weekEndStr,
      totalCalories,
      avgCalories,
      mealCount: meals.length,
      totalActivityMinutes,
      activityCount: activities.length,
      bloodReadings: blood,
      bloodTests,
      daysWithMeals,
      activities,
    };
  }

  function getMonthlyReport(monthKey) {
    const [year, month] = monthKey.split('-').map(Number);
    const start = `${monthKey}-01`;
    const lastDay = new Date(year, month, 0).getDate();
    const end = `${monthKey}-${String(lastDay).padStart(2, '0')}`;

    const meals = (typeof getMeals === 'function' ? getMeals() : [])
      .filter(m => m.date >= start && m.date <= end);
    const activities = (typeof getActivities === 'function' ? getActivities() : [])
      .filter(a => a.date >= start && a.date <= end);
    const blood = (typeof getBloodGlucose === 'function' ? getBloodGlucose() : [])
      .filter(b => b.date >= start && b.date <= end);
    const bloodTests = (typeof getBloodTests === 'function' ? getBloodTests() : [])
      .filter(t => t.date >= start && t.date <= end);

    const totalCalories = meals.reduce((sum, m) => sum + (m.calories || 0), 0);
    const totalActivityMinutes = activities.reduce((sum, a) => sum + (a.durationMinutes || 0), 0);
    const daysWithMeals = new Set(meals.map(m => m.date)).size;
    const avgCalories = daysWithMeals ? Math.round(totalCalories / daysWithMeals) : 0;

    return {
      month: monthKey,
      totalCalories,
      avgCalories,
      mealCount: meals.length,
      totalActivityMinutes,
      activityCount: activities.length,
      bloodReadings: blood,
      bloodTests,
      daysWithMeals,
      activities,
    };
  }

  function init() {
    renderReports();
    attachPeriodChange();
  }

  function attachPeriodChange() {
    document.getElementById('report-period')?.addEventListener('change', renderReports);
    document.getElementById('report-date')?.addEventListener('change', renderReports);
  }

  function renderReports() {
    const container = document.getElementById('reports-container');
    if (!container) return;

    const period = document.getElementById('report-period')?.value || 'daily';
    const dateInput = document.getElementById('report-date');
    let dateStr = dateInput?.value || new Date().toISOString().slice(0, 10);
    if (period !== 'monthly' && dateStr.length === 7) dateStr += '-01';

    let report;
    let title;

    if (period === 'daily') {
      report = getDailyReport(dateStr);
      title = `Daily Report - ${formatDate(dateStr)}`;
    } else if (period === 'weekly') {
      report = getWeeklyReport(dateStr);
      title = `Weekly Report - ${formatDate(report.weekStart)} to ${formatDate(report.weekEnd)}`;
    } else {
      const monthKey = dateStr.slice(0, 7);
      report = getMonthlyReport(monthKey);
      const [y, m] = monthKey.split('-');
      const monthName = new Date(y, m - 1, 1).toLocaleString('default', { month: 'long' });
      title = `Monthly Report - ${monthName} ${y}`;
    }

    const tipsHtml = typeof window.TipsEngine?.render === 'function'
      ? window.TipsEngine.render(report, period)
      : '';

    container.innerHTML = `
      <div class="reports-controls card">
        <h3>Reports</h3>
        <div class="form-row">
          <div class="form-group">
            <label for="report-period">Period</label>
            <select id="report-period">
              <option value="daily" ${period === 'daily' ? 'selected' : ''}>Daily</option>
              <option value="weekly" ${period === 'weekly' ? 'selected' : ''}>Weekly</option>
              <option value="monthly" ${period === 'monthly' ? 'selected' : ''}>Monthly</option>
            </select>
          </div>
          <div class="form-group">
            <label for="report-date">Date</label>
            <input type="${period === 'monthly' ? 'month' : 'date'}" id="report-date" value="${period === 'monthly' ? dateStr.slice(0, 7) : dateStr}">
          </div>
        </div>
      </div>

      <div class="report-summary card">
        <h2>${title}</h2>
        <div class="summary-cards">
          <div class="summary-card">
            <span class="summary-value">${report.totalCalories}</span>
            <span class="summary-label">Total Calories</span>
          </div>
          <div class="summary-card">
            <span class="summary-value">${report.mealCount}</span>
            <span class="summary-label">Meals</span>
          </div>
          <div class="summary-card">
            <span class="summary-value">${report.totalActivityMinutes}</span>
            <span class="summary-label">Activity (min)</span>
          </div>
          <div class="summary-card">
            <span class="summary-value">${report.activityCount}</span>
            <span class="summary-label">Activities</span>
          </div>
          ${(report.avgCalories !== undefined) ? `
          <div class="summary-card">
            <span class="summary-value">${report.avgCalories}</span>
            <span class="summary-label">Avg Calories/Day</span>
          </div>
          ` : ''}
        </div>

        ${report.bloodReadings?.length ? `
        <div class="blood-summary">
          <h4>Blood Glucose</h4>
          <ul class="blood-summary-ul">
            ${report.bloodReadings.slice(0, 10).map(b => `
              <li>${b.value} mg/dL (${b.type}) - ${formatDate(b.date)}</li>
            `).join('')}
          </ul>
        </div>
        ` : ''}

        ${report.bloodTests?.length ? `
        <div class="blood-summary">
          <h4>Blood Tests</h4>
          <ul class="blood-summary-ul">
            ${report.bloodTests.slice(0, 10).map(t => `
              <li>${escapeHtml(t.markerLabel || t.markerKey)}: ${escapeHtml(String(t.value))} ${escapeHtml(t.unit || '')} - ${formatDate(t.date)}</li>
            `).join('')}
          </ul>
        </div>
        ` : ''}
      </div>

      ${tipsHtml}
    `;

    attachPeriodChange();
  }

  function formatDate(iso) {
    return new Date(iso).toLocaleDateString();
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  window.Reports = {
    init,
    renderReports,
    getDailyReport,
    getWeeklyReport,
    getMonthlyReport,
  };
})();
