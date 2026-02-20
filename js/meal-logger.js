/**
 * Meal Logger - CRUD for meals, auto-calculate calories from food + quantity + unit
 */

(function () {
  const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

  function init() {
    renderForm();
    renderMealList();
    attachFormSubmit();
    attachCalorieCalc();
  }

  function renderForm() {
    const container = document.getElementById('meal-form-container');
    if (!container) return;

    container.innerHTML = `
      <form id="meal-form" class="card">
        <h3>Add Meal</h3>
        <div class="form-group">
          <label for="meal-type">Meal Type</label>
          <select id="meal-type" required>
            ${MEAL_TYPES.map(t => `<option value="${t}">${t}</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label for="meal-name">Meal / Food Name</label>
          <input type="text" id="meal-name" placeholder="Search or type food (e.g. Rice, Oatmeal, Chicken)" required list="meal-food-list" autocomplete="off">
          <datalist id="meal-food-list"></datalist>
          <small class="form-hint">Select from list or type custom - calories will be calculated from quantity & unit</small>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label for="meal-quantity">Quantity</label>
            <input type="number" id="meal-quantity" placeholder="1" min="0.1" step="0.1" value="1">
          </div>
          <div class="form-group">
            <label for="meal-unit">Unit</label>
            <input type="text" id="meal-unit" placeholder="e.g. cup, 100g, slice, medium">
          </div>
        </div>
        <div class="form-group">
          <label for="meal-calories">Calories <span id="calorie-source" class="calorie-source"></span></label>
          <input type="number" id="meal-calories" placeholder="Auto-calculated or enter manually" min="0">
        </div>
        <div class="form-group">
          <label for="meal-ingredients">Ingredients (optional, comma-separated)</label>
          <input type="text" id="meal-ingredients" placeholder="oats, milk, honey">
        </div>
        <button type="submit" class="btn btn-primary">Add Meal</button>
      </form>
    `;

    attachFoodSearch();
    updateCalorieFromFood();
  }

  function attachFoodSearch() {
    const nameInput = document.getElementById('meal-name');
    const datalist = document.getElementById('meal-food-list');
    const unitInput = document.getElementById('meal-unit');

    if (!nameInput || !datalist) return;

    nameInput.addEventListener('input', function () {
      const q = this.value.trim();
      const foods = typeof findFood === 'function' ? findFood(q) : [];
      datalist.innerHTML = foods.slice(0, 20).map(f =>
        `<option value="${escapeHtml(f.name)}">`
      ).join('');
    });

    nameInput.addEventListener('change', function () {
      const val = this.value.trim();
      const foods = typeof findFood === 'function' ? findFood(val) : [];
      const match = foods.find(f => f.name.toLowerCase() === val.toLowerCase());
      if (match && unitInput) {
        unitInput.value = match.unit;
        unitInput.placeholder = match.unit;
      }
      updateCalorieFromFood();
    });
  }

  function attachCalorieCalc() {
    const nameInput = document.getElementById('meal-name');
    const qtyInput = document.getElementById('meal-quantity');
    const unitInput = document.getElementById('meal-unit');
    const calInput = document.getElementById('meal-calories');

    function recalc() {
      updateCalorieFromFood();
    }

    [nameInput, qtyInput, unitInput].forEach(el => {
      el?.addEventListener('input', recalc);
      el?.addEventListener('change', recalc);
    });
  }

  function updateCalorieFromFood() {
    const nameInput = document.getElementById('meal-name');
    const qtyInput = document.getElementById('meal-quantity');
    const unitInput = document.getElementById('meal-unit');
    const calInput = document.getElementById('meal-calories');
    const sourceEl = document.getElementById('calorie-source');

    if (!nameInput || !calInput) return;

    const name = nameInput.value.trim();
    const quantity = qtyInput?.value || 1;
    const unit = unitInput?.value?.trim() || '';

    if (!name) {
      calInput.placeholder = 'Auto-calculated or enter manually';
      sourceEl.textContent = '';
      return;
    }

    const foods = typeof findFood === 'function' ? findFood(name) : [];
    const match = foods.find(f => f.name.toLowerCase() === name.toLowerCase());

    if (match && typeof calculateCalories === 'function') {
      const cal = calculateCalories(match, quantity, unit || match.unit);
      if (cal !== null) {
        calInput.value = cal;
        calInput.placeholder = '';
        sourceEl.textContent = '(auto)';
        sourceEl.title = `Calculated from ${match.name}: ${match.caloriesPerUnit} cal per ${match.unit}`;
      }
    } else {
      calInput.placeholder = 'Enter calories (custom food)';
      sourceEl.textContent = '(manual)';
      if (!calInput.value) calInput.value = '';
    }
  }

  function attachFormSubmit() {
    document.getElementById('meal-form')?.addEventListener('submit', function (e) {
      e.preventDefault();
      const mealType = document.getElementById('meal-type').value;
      const name = document.getElementById('meal-name').value.trim();
      const quantity = parseFloat(document.getElementById('meal-quantity').value) || 1;
      const unit = document.getElementById('meal-unit').value.trim() || 'serving';
      let calories = parseFloat(document.getElementById('meal-calories').value);

      if (isNaN(calories) || calories < 0) {
        const foods = typeof findFood === 'function' ? findFood(name) : [];
        const match = foods.find(f => f.name.toLowerCase() === name.toLowerCase());
        if (match && typeof calculateCalories === 'function') {
          calories = calculateCalories(match, quantity, unit);
        } else {
          calories = 0;
        }
      }

      const ingredientsStr = document.getElementById('meal-ingredients').value.trim();
      const ingredients = ingredientsStr ? ingredientsStr.split(',').map(s => s.trim()).filter(Boolean) : [];

      const meal = {
        id: Date.now().toString(),
        date: new Date().toISOString().slice(0, 10),
        mealType,
        name,
        quantity,
        unit,
        calories: Math.round(calories),
        ingredients,
      };

      const meals = getMeals();
      meals.push(meal);
      saveMeals(meals);

      this.reset();
      document.getElementById('meal-quantity').value = 1;
      updateCalorieFromFood();
      renderMealList();
      if (typeof window.onDataChange === 'function') window.onDataChange();
    });
  }

  function renderMealList() {
    const container = document.getElementById('meal-list-container');
    if (!container) return;

    const meals = getMeals().sort((a, b) => new Date(b.date + (b.time || 'T00:00:00')) - new Date(a.date + (a.time || 'T00:00:00')));
    const today = new Date().toISOString().slice(0, 10);

    if (meals.length === 0) {
      container.innerHTML = '<p class="empty-state">No meals logged yet. Add your first meal above.</p>';
      return;
    }

    container.innerHTML = `
      <div class="meal-list card">
        <h3>Recent Meals</h3>
        <ul class="meal-list-ul">
          ${meals.slice(0, 50).map(m => `
            <li class="meal-item" data-id="${m.id}">
              <div class="meal-info">
                <span class="meal-type-badge">${m.mealType}</span>
                <strong>${escapeHtml(m.name)}</strong>
                <span class="meal-meta">${m.quantity} ${m.unit} · ${m.calories} cal</span>
                ${m.date !== today ? `<span class="meal-date">${formatDate(m.date)}</span>` : ''}
                ${m.ingredients?.length ? `<small>Ingredients: ${escapeHtml(m.ingredients.join(', '))}</small>` : ''}
              </div>
              <button type="button" class="btn-icon btn-delete" aria-label="Delete" data-id="${m.id}">×</button>
            </li>
          `).join('')}
        </ul>
      </div>
    `;

    container.querySelectorAll('.btn-delete').forEach(btn => {
      btn.addEventListener('click', () => deleteMeal(btn.dataset.id));
    });
  }

  function deleteMeal(id) {
    const meals = getMeals().filter(m => m.id !== id);
    saveMeals(meals);
    renderMealList();
    if (typeof window.onDataChange === 'function') window.onDataChange();
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function formatDate(iso) {
    const d = new Date(iso);
    return d.toLocaleDateString();
  }

  window.MealLogger = { init, renderMealList, getMeals };
})();
