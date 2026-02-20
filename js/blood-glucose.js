/**
 * Blood Glucose - Entry form, list with range indicators
 * Ranges: Low < 70, Normal 70-140 fasting / 70-180 post-meal, High > 140 fasting / > 180 post-meal
 */

(function () {
  const TYPES = ['Fasting', 'Random', 'Post-meal'];

  function getRange(type, value) {
    const v = parseInt(value, 10);
    if (isNaN(v)) return 'unknown';
    if (v < 70) return 'low';
    if (type === 'Fasting' && v > 140) return 'high';
    if (type === 'Post-meal' && v > 180) return 'high';
    if ((type === 'Fasting' && v <= 140) || (type === 'Post-meal' && v <= 180) || type === 'Random') {
      if (v >= 70 && v <= 99) return 'normal'; // fasting ideal
      if (v >= 70 && v <= 140) return 'normal';
      if (type === 'Post-meal' && v <= 180) return 'normal';
      if (type === 'Random' && v <= 140) return 'normal';
      if (type === 'Random' && v > 140) return 'high';
    }
    return 'normal';
  }

  function init() {
    renderForm();
    renderBloodList();
    attachFormSubmit();
  }

  function renderForm() {
    const container = document.getElementById('blood-form-container');
    if (!container) return;

    container.innerHTML = `
      <form id="blood-form" class="card">
        <h3>Add Blood Glucose</h3>
        <div class="form-row">
          <div class="form-group">
            <label for="blood-date">Date</label>
            <input type="date" id="blood-date" required>
          </div>
          <div class="form-group">
            <label for="blood-type">Type</label>
            <select id="blood-type">
              ${TYPES.map(t => `<option value="${t}">${t}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-group">
          <label for="blood-value">Value (mg/dL)</label>
          <input type="number" id="blood-value" placeholder="e.g. 95" min="0" required>
        </div>
        <div class="form-group">
          <label for="blood-notes">Notes (optional)</label>
          <input type="text" id="blood-notes" placeholder="e.g. Before breakfast">
        </div>
        <button type="submit" class="btn btn-primary">Add Entry</button>
      </form>
    `;

    const dateInput = document.getElementById('blood-date');
    if (dateInput) dateInput.value = new Date().toISOString().slice(0, 10);
  }

  function attachFormSubmit() {
    document.getElementById('blood-form')?.addEventListener('submit', function (e) {
      e.preventDefault();
      const date = document.getElementById('blood-date').value;
      const type = document.getElementById('blood-type').value;
      const value = parseInt(document.getElementById('blood-value').value, 10);
      const notes = document.getElementById('blood-notes').value.trim();

      const entry = {
        id: Date.now().toString(),
        date,
        type,
        value,
        notes,
      };

      const entries = getBloodGlucose();
      entries.push(entry);
      saveBloodGlucose(entries);

      this.reset();
      document.getElementById('blood-date').value = new Date().toISOString().slice(0, 10);
      renderBloodList();
      if (typeof window.onDataChange === 'function') window.onDataChange();
    });
  }

  function renderBloodList() {
    const container = document.getElementById('blood-list-container');
    if (!container) return;

    const entries = getBloodGlucose().sort((a, b) => new Date(b.date) - new Date(a.date));

    if (entries.length === 0) {
      container.innerHTML = '<p class="empty-state">No blood glucose entries yet. Add your first reading above.</p>';
      return;
    }

    container.innerHTML = `
      <div class="blood-list card">
        <h3>Blood Glucose History</h3>
        <ul class="blood-list-ul">
          ${entries.slice(0, 50).map(e => {
            const range = getRange(e.type, e.value);
            return `
              <li class="blood-item range-${range}" data-id="${e.id}">
                <div class="blood-info">
                  <span class="blood-value">${e.value} mg/dL</span>
                  <span class="blood-type">${e.type}</span>
                  <span class="blood-date">${formatDate(e.date)}</span>
                  ${e.notes ? `<small>${escapeHtml(e.notes)}</small>` : ''}
                </div>
                <button type="button" class="btn-icon btn-delete" aria-label="Delete" data-id="${e.id}">×</button>
              </li>
            `;
          }).join('')}
        </ul>
      </div>
    `;

    container.querySelectorAll('.btn-delete').forEach(btn => {
      btn.addEventListener('click', () => deleteEntry(btn.dataset.id));
    });
  }

  function deleteEntry(id) {
    const entries = getBloodGlucose().filter(e => e.id !== id);
    saveBloodGlucose(entries);
    renderBloodList();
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

  window.BloodGlucose = {
    init,
    renderBloodList,
    getBloodGlucose,
    getRange,
  };
})();
