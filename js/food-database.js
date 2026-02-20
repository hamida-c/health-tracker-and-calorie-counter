/**
 * Kerala Food Database - calories per unit for auto-calculation
 *
 * Format: { name, caloriesPerUnit, unit }
 * - unit "100g": caloriesPerUnit = calories per 100g; quantity is in grams
 * - other units (piece, cup, serving): caloriesPerUnit = calories per 1 unit
 *
 * Notes:
 * - Values are approximate averages (recipes vary by oil/coconut/portion size).
 * - You can extend this list anytime.
 */

const FOOD_DATABASE = [
  // Staples (rice / grains)
  { name: 'Matta rice (cooked)', caloriesPerUnit: 111, unit: '100g' },
  { name: 'White rice (cooked)', caloriesPerUnit: 130, unit: '100g' },
  { name: 'Kanji / Rice porridge', caloriesPerUnit: 60, unit: 'cup' },
  { name: 'Idiyappam (string hoppers)', caloriesPerUnit: 120, unit: 'piece' },
  { name: 'Appam', caloriesPerUnit: 120, unit: 'piece' },
  { name: 'Puttu', caloriesPerUnit: 300, unit: 'serving' },
  { name: 'Ragi puttu', caloriesPerUnit: 280, unit: 'serving' },
  { name: 'Pathiri', caloriesPerUnit: 110, unit: 'piece' },
  { name: 'Kerala parotta', caloriesPerUnit: 260, unit: 'piece' },
  { name: 'Chapati', caloriesPerUnit: 70, unit: 'piece' },
  { name: 'Dosa', caloriesPerUnit: 150, unit: 'piece' },
  { name: 'Idli', caloriesPerUnit: 60, unit: 'piece' },
  { name: 'Upma', caloriesPerUnit: 250, unit: 'cup' },

  // Tapioca / roots
  { name: 'Kappa / Tapioca (boiled)', caloriesPerUnit: 112, unit: '100g' },
  { name: 'Kappa vevichathu (with coconut)', caloriesPerUnit: 250, unit: 'serving' },
  { name: 'Sweet potato (boiled)', caloriesPerUnit: 86, unit: '100g' },
  { name: 'Banana (nendran) boiled', caloriesPerUnit: 120, unit: 'medium' },

  // Common Kerala sides / curries (veg)
  { name: 'Sambar', caloriesPerUnit: 90, unit: 'cup' },
  { name: 'Rasam', caloriesPerUnit: 30, unit: 'cup' },
  { name: 'Avial', caloriesPerUnit: 180, unit: 'cup' },
  { name: 'Thoran (cabbage/beans)', caloriesPerUnit: 120, unit: 'cup' },
  { name: 'Mezhukkupuratti (stir-fry)', caloriesPerUnit: 160, unit: 'cup' },
  { name: 'Olan', caloriesPerUnit: 120, unit: 'cup' },
  { name: 'Erissery', caloriesPerUnit: 220, unit: 'cup' },
  { name: 'Kaalan', caloriesPerUnit: 200, unit: 'cup' },
  { name: 'Pachadi', caloriesPerUnit: 120, unit: 'cup' },
  { name: 'Kichadi', caloriesPerUnit: 150, unit: 'cup' },
  { name: 'Moru curry / Pulissery', caloriesPerUnit: 160, unit: 'cup' },

  // Common Kerala non-veg
  { name: 'Fish curry (Kerala style)', caloriesPerUnit: 220, unit: 'cup' },
  { name: 'Fish fry', caloriesPerUnit: 280, unit: 'piece' },
  { name: 'Prawn roast', caloriesPerUnit: 300, unit: 'serving' },
  { name: 'Chicken curry (Kerala style)', caloriesPerUnit: 250, unit: 'cup' },
  { name: 'Chicken stew', caloriesPerUnit: 230, unit: 'cup' },
  { name: 'Egg curry', caloriesPerUnit: 220, unit: 'cup' },
  { name: 'Beef curry', caloriesPerUnit: 300, unit: 'cup' },
  { name: 'Beef fry', caloriesPerUnit: 350, unit: 'serving' },

  // Breakfast/snacks
  { name: 'Banana (Nendran)', caloriesPerUnit: 120, unit: 'medium' },
  { name: 'Pazham pori', caloriesPerUnit: 180, unit: 'piece' },
  { name: 'Unniyappam', caloriesPerUnit: 90, unit: 'piece' },
  { name: 'Uzhunnu vada', caloriesPerUnit: 150, unit: 'piece' },
  { name: 'Bonda', caloriesPerUnit: 160, unit: 'piece' },
  { name: 'Samosa', caloriesPerUnit: 250, unit: 'piece' },
  { name: 'Mixture (snack)', caloriesPerUnit: 550, unit: '100g' },

  // Drinks / add-ons
  { name: 'Tea (without sugar)', caloriesPerUnit: 2, unit: 'cup' },
  { name: 'Tea (with sugar)', caloriesPerUnit: 40, unit: 'cup' },
  { name: 'Coffee (without sugar)', caloriesPerUnit: 2, unit: 'cup' },
  { name: 'Coffee (with sugar)', caloriesPerUnit: 50, unit: 'cup' },
  { name: 'Tender coconut water', caloriesPerUnit: 45, unit: 'cup' },
  { name: 'Buttermilk', caloriesPerUnit: 50, unit: 'cup' },
  { name: 'Curd', caloriesPerUnit: 98, unit: 'cup' },
];

function findFood(query) {
  const q = (query || '').toLowerCase().trim();
  if (!q) return FOOD_DATABASE;
  return FOOD_DATABASE.filter(f => f.name.toLowerCase().includes(q));
}

function calculateCalories(food, quantity, unit) {
  if (!food) return null;
  const qty = parseFloat(quantity) || 0;
  if (qty <= 0) return 0;

  const foodUnit = (food.unit || 'serving').toLowerCase();
  const userUnit = (unit || foodUnit).toLowerCase().trim();

  // For 100g foods: quantity is grams (g)
  if (foodUnit === '100g') {
    // Accept "100g" or "g/grams"
    if (userUnit === '100g' || userUnit === 'g' || userUnit === 'gram' || userUnit === 'grams' || !unit) {
      return Math.round((food.caloriesPerUnit / 100) * qty);
    }
  }

  // Same (or default) unit: treat quantity as multiplier
  if (userUnit === foodUnit || !unit || unit === food.unit) {
    return Math.round(food.caloriesPerUnit * qty);
  }

  // Default fallback (still multiplier)
  return Math.round(food.caloriesPerUnit * qty);
}

