/**
 * Storage layer - localStorage helpers for calorie counter app
 * Keys: meals, activities, todos, bloodGlucose
 */

const STORAGE_KEYS = {
  MEALS: 'calorieCounter_meals',
  ACTIVITIES: 'calorieCounter_activities',
  TODOS: 'calorieCounter_todos',
  BLOOD_GLUCOSE: 'calorieCounter_bloodGlucose',
  BLOOD_TESTS: 'calorieCounter_bloodTests',
};

// --- Meals ---
function getMeals() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.MEALS);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

function saveMeals(meals) {
  localStorage.setItem(STORAGE_KEYS.MEALS, JSON.stringify(meals));
}

// --- Activities ---
function getActivities() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.ACTIVITIES);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

function saveActivities(activities) {
  localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(activities));
}

// --- Todos ---
function getTodos() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.TODOS);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

function saveTodos(todos) {
  localStorage.setItem(STORAGE_KEYS.TODOS, JSON.stringify(todos));
}

// --- Blood Glucose ---
function getBloodGlucose() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.BLOOD_GLUCOSE);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

function saveBloodGlucose(entries) {
  localStorage.setItem(STORAGE_KEYS.BLOOD_GLUCOSE, JSON.stringify(entries));
}

// --- Blood Tests (lipids, vitamins, etc.) ---
function getBloodTests() {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.BLOOD_TESTS);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    return [];
  }
}

function saveBloodTests(entries) {
  localStorage.setItem(STORAGE_KEYS.BLOOD_TESTS, JSON.stringify(entries));
}
