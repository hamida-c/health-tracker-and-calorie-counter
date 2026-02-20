/**
 * Blood Tests - store lab test results (lipids, vitamins, etc.) and analyze ranges.
 */

(function () {
  const MARKERS = [
    { key: 'total_chol', label: 'Total Cholesterol', unit: 'mg/dL', type: 'number' },
    { key: 'ldl', label: 'LDL', unit: 'mg/dL', type: 'number' },
    { key: 'hdl', label: 'HDL', unit: 'mg/dL', type: 'number' },
    { key: 'trig', label: 'Triglycerides', unit: 'mg/dL', type: 'number' },
    { key: 'vit_d', label: 'Vitamin D (25-OH)', unit: 'ng/mL', type: 'number' },
    { key: 'hba1c', label: 'HbA1c', unit: '%', type: 'number' },
    { key: 'hb', label: 'Hemoglobin', unit: 'g/dL', type: 'number' },
    { key: 'tsh', label: 'TSH', unit: 'mIU/L', type: 'number' },
    { key: 'creatinine', label: 'Creatinine', unit: 'mg/dL', type: 'number' },
    { key: 'uric_acid', label: 'Uric Acid', unit: 'mg/dL', type: 'number' },
    { key: 'b12', label: 'Vitamin B12', unit: 'pg/mL', type: 'number' },
    { key: 'custom', label: 'Custom (type below)', unit: '', type: 'text' },
  ];

  function markerByKey(key) {
    return MARKERS.find(m => m.key === key) || MARKERS[0];
  }

  function analyze(markerKey, value) {
    const v = Number(value);
    if (!Number.isFinite(v)) return { status: 'unknown', note: 'Enter a valid number.' };

    switch (markerKey) {
      case 'total_chol':
        if (v < 200) return { status: 'normal', note: 'Desirable (<200).' };
        if (v < 240) return { status: 'warning', note: 'Borderline high (200–239).' };
        return { status: 'high', note: 'High (≥240).' };
      case 'ldl':
        if (v < 100) return { status: 'normal', note: 'Optimal (<100).' };
        if (v < 130) return { status: 'warning', note: 'Near optimal (100–129).' };
        if (v < 160) return { status: 'warning', note: 'Borderline high (130–159).' };
        if (v < 190) return { status: 'high', note: 'High (160–189).' };
        return { status: 'high', note: 'Very high (≥190).' };
      case 'hdl':
        if (v < 40) return { status: 'low', note: 'Low (risk) (<40).' };
        if (v >= 60) return { status: 'normal', note: 'Protective (≥60).' };
        return { status: 'normal', note: 'Acceptable (40–59).' };
      case 'trig':
        if (v < 150) return { status: 'normal', note: 'Normal (<150).' };
        if (v < 200) return { status: 'warning', note: 'Borderline high (150–199).' };
        if (v < 500) return { status: 'high', note: 'High (200–499).' };
        return { status: 'high', note: 'Very high (≥500).' };
      case 'vit_d':
        if (v < 20) return { status: 'low', note: 'Deficient (<20).' };
        if (v < 30) return { status: 'warning', note: 'Insufficient (20–29).' };
        if (v <= 60) return { status: 'normal', note: 'Sufficient (30–60).' };
        return { status: 'warning', note: 'High (>60). Talk to your doctor about supplements.' };
      case 'hba1c':
        if (v < 5.7) return { status: 'normal', note: 'Normal (<5.7).' };
        if (v < 6.5) return { status: 'warning', note: 'Prediabetes (5.7–6.4).' };
        return { status: 'high', note: 'Diabetes (≥6.5). Consult your doctor.' };
      default:
        return { status: 'normal', note: 'Saved. Reference ranges vary by lab.' };
    }
  }

  function init() {
    render();
    attach();
  }

  function render() {
    const container = document.getElementById('blood-tests-container');
    if (!container) return;

    container.innerHTML = `
      <form id="blood-tests-form" class="card">
        <h3>Blood Test Results</h3>
        <div class="form-row">
          <div class="form-group">
            <label for="bt-date">Date</label>
            <input type="date" id="bt-date" required>
          </div>
          <div class="form-group">
            <label for="bt-marker">Marker</label>
            <select id="bt-marker">
              ${MARKERS.map(m => `<option value="${m.key}">${escapeHtml(m.label)}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group" id="bt-custom-name-wrap" hidden>
            <label for="bt-custom-name">Custom name</label>
            <input type="text" id="bt-custom-name" placeholder="e.g. ALT, AST, Ferritin">
          </div>
          <div class="form-group">
            <label for="bt-value">Value</label>
            <input type="number" id="bt-value" step="0.01" placeholder="Enter value" required>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label for="bt-unit">Unit</label>
            <input type="text" id="bt-unit" placeholder="mg/dL">
          </div>
          <div class="form-group">
            <label for="bt-notes">Notes (optional)</label>
            <input type="text" id="bt-notes" placeholder="Fasting, lab name, etc.">
          </div>
        </div>
        <button type="submit" class="btn btn-primary">Save Result</button>
      </form>
      <div id="blood-tests-list" class="card"></div>
    `;

    const dateInput = document.getElementById('bt-date');
    if (dateInput) dateInput.value = new Date().toISOString().slice(0, 10);

    syncMarkerFields();
    renderList();
  }

  function syncMarkerFields() {
    const markerKey = document.getElementById('bt-marker')?.value || 'total_chol';
    const marker = markerByKey(markerKey);
    const unitInput = document.getElementById('bt-unit');
    const customWrap = document.getElementById('bt-custom-name-wrap');
    const valueInput = document.getElementById('bt-value');

    if (unitInput && marker.unit) unitInput.value = marker.unit;
    if (customWrap) customWrap.hidden = markerKey !== 'custom';
    if (valueInput) valueInput.placeholder = markerKey === 'custom' ? 'Enter value' : `e.g. ${marker.unit ? marker.unit : ''}`;
  }

  function attach() {
    document.getElementById('bt-marker')?.addEventListener('change', () => {
      syncMarkerFields();
    });

    document.getElementById('blood-tests-form')?.addEventListener('submit', function (e) {
      e.preventDefault();

      const date = document.getElementById('bt-date').value;
      const markerKey = document.getElementById('bt-marker').value;
      const marker = markerByKey(markerKey);
      const customName = document.getElementById('bt-custom-name')?.value?.trim() || '';
      const value = Number(document.getElementById('bt-value').value);
      const unit = (document.getElementById('bt-unit').value || marker.unit || '').trim();
      const notes = (document.getElementById('bt-notes').value || '').trim();

      const label = markerKey === 'custom' ? (customName || 'Custom') : marker.label;
      const analysis = analyze(markerKey, value);

      const entry = {
        id: Date.now().toString(),
        date,
        markerKey,
        markerLabel: label,
        value,
        unit,
        notes,
        status: analysis.status,
      };

      const entries = getBloodTests();
      entries.push(entry);
      saveBloodTests(entries);

      this.reset();
      document.getElementById('bt-date').value = new Date().toISOString().slice(0, 10);
      syncMarkerFields();
      renderList();
      if (typeof window.onDataChange === 'function') window.onDataChange();
    });
  }

  function renderList() {
    const container = document.getElementById('blood-tests-list');
    if (!container) return;

    const entries = getBloodTests().sort((a, b) => new Date(b.date) - new Date(a.date));

    if (entries.length === 0) {
      container.innerHTML = '<h3>Saved Results</h3><p class="empty-state">No blood test results saved yet.</p>';
      return;
    }

    container.innerHTML = `
      <h3>Saved Results</h3>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Marker</th>
              <th>Value</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            ${entries.slice(0, 100).map(e => {
              const analysis = analyze(e.markerKey, e.value);
              return `
                <tr class="row-${analysis.status}">
                  <td>${escapeHtml(formatDate(e.date))}</td>
                  <td>${escapeHtml(e.markerLabel || e.markerKey)}</td>
                  <td><strong>${escapeHtml(String(e.value))}</strong> ${escapeHtml(e.unit || '')}</td>
                  <td>${escapeHtml(analysis.note)}</td>
                  <td><button type="button" class="btn-icon btn-delete" aria-label="Delete" data-id="${e.id}">×</button></td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;

    container.querySelectorAll('.btn-delete').forEach(btn => {
      btn.addEventListener('click', () => deleteEntry(btn.dataset.id));
    });
  }

  function deleteEntry(id) {
    const entries = getBloodTests().filter(e => e.id !== id);
    saveBloodTests(entries);
    renderList();
    if (typeof window.onDataChange === 'function') window.onDataChange();
  }

  function formatDate(iso) {
    return new Date(iso).toLocaleDateString();
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function getLatestByMarker() {
    const entries = getBloodTests().slice().sort((a, b) => new Date(b.date) - new Date(a.date));
    const map = new Map();
    for (const e of entries) {
      const k = e.markerKey === 'custom' ? `custom:${e.markerLabel}` : e.markerKey;
      if (!map.has(k)) map.set(k, e);
    }
    return Array.from(map.values());
  }

  window.BloodTests = { init, analyze, getLatestByMarker };
})();

