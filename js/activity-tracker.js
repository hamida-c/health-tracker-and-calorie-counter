/**
 * Activity Tracker - Log activities with duration and intensity
 */

(function () {
  const INTENSITIES = ['Low', 'Medium', 'High'];

  function init() {
    renderForm();
    renderActivityList();
    attachFormSubmit();
  }

  function renderForm() {
    const container = document.getElementById('activity-form-container');
    if (!container) return;

    container.innerHTML = `
      <form id="activity-form" class="card">
        <h3>Log Activity</h3>
        <div class="form-group">
          <label for="activity-name">Activity Name</label>
          <input type="text" id="activity-name" placeholder="e.g. Walking, Gym" required>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label for="activity-duration">Duration (minutes)</label>
            <input type="number" id="activity-duration" placeholder="30" min="1" required>
          </div>
          <div class="form-group">
            <label for="activity-intensity">Intensity</label>
            <select id="activity-intensity">
              ${INTENSITIES.map(i => `<option value="${i}">${i}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-group">
          <label for="activity-date">Date</label>
          <input type="date" id="activity-date" required>
        </div>
        <div class="form-group">
          <label for="activity-notes">Notes (optional)</label>
          <input type="text" id="activity-notes" placeholder="Any details...">
        </div>
        <button type="submit" class="btn btn-primary">Log Activity</button>
      </form>
    `;

    const dateInput = document.getElementById('activity-date');
    if (dateInput) dateInput.value = new Date().toISOString().slice(0, 10);
  }

  function attachFormSubmit() {
    document.getElementById('activity-form')?.addEventListener('submit', function (e) {
      e.preventDefault();
      const name = document.getElementById('activity-name').value.trim();
      const duration = parseInt(document.getElementById('activity-duration').value, 10) || 0;
      const intensity = document.getElementById('activity-intensity').value;
      const date = document.getElementById('activity-date').value;
      const notes = document.getElementById('activity-notes').value.trim();

      const activity = {
        id: Date.now().toString(),
        date,
        name,
        durationMinutes: duration,
        intensity,
        notes,
      };

      const activities = getActivities();
      activities.push(activity);
      saveActivities(activities);

      this.reset();
      document.getElementById('activity-date').value = new Date().toISOString().slice(0, 10);
      renderActivityList();
      if (typeof window.onDataChange === 'function') window.onDataChange();
    });
  }

  function renderActivityList() {
    const container = document.getElementById('activity-list-container');
    if (!container) return;

    const activities = getActivities().sort((a, b) => new Date(b.date) - new Date(a.date));

    if (activities.length === 0) {
      container.innerHTML = '<p class="empty-state">No activities logged yet. Log your first activity above.</p>';
      return;
    }

    container.innerHTML = `
      <div class="activity-list card">
        <h3>Recent Activities</h3>
        <ul class="activity-list-ul">
          ${activities.slice(0, 50).map(a => `
            <li class="activity-item" data-id="${a.id}">
              <div class="activity-info">
                <strong>${escapeHtml(a.name)}</strong>
                <span class="activity-meta">${a.durationMinutes} min · ${a.intensity} intensity</span>
                <span class="activity-date">${formatDate(a.date)}</span>
                ${a.notes ? `<small>${escapeHtml(a.notes)}</small>` : ''}
              </div>
              <button type="button" class="btn-icon btn-delete" aria-label="Delete" data-id="${a.id}">×</button>
            </li>
          `).join('')}
        </ul>
      </div>
    `;

    container.querySelectorAll('.btn-delete').forEach(btn => {
      btn.addEventListener('click', () => deleteActivity(btn.dataset.id));
    });
  }

  function deleteActivity(id) {
    const activities = getActivities().filter(a => a.id !== id);
    saveActivities(activities);
    renderActivityList();
    if (typeof window.onDataChange === 'function') window.onDataChange();
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function formatDate(iso) {
    return new Date(iso).toLocaleDateString();
  }

  window.ActivityTracker = { init, renderActivityList, getActivities };
})();
