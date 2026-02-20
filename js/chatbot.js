/**
 * Health & Nutrition AI Assistant - Knowledge-based chatbot
 * Provides guidance on calories, blood glucose, activity, and nutrition
 */

(function () {
  const GREETINGS = [
    'Hi! I\'m your health assistant. Ask me about calories, blood sugar, nutrition, or activity.',
    'Hello! Need help with diet, exercise, or managing your health data? I\'m here to help.',
  ];

  const DISCLAIMERS = [
    'I can help you understand trends, but I’m not a doctor. For diagnosis/medication changes, check with a qualified clinician.',
  ];

  const KNOWLEDGE = [
    // Kerala food guidance (general)
    {
      keywords: ['kerala', 'puttu', 'appam', 'idiyappam', 'parotta', 'porotta', 'avial', 'thoran', 'fish curry', 'kanji', 'pazham pori', 'unniyappam', 'sadhya', 'sadya'],
      responses: [
        'Kerala meals can be very healthy when balanced. Try: 1/2 plate vegetables (avial/thoran/olan), 1/4 protein (fish/egg/beans), 1/4 carbs (matta rice/puttu/appam). Limit deep-fried snacks (pazham pori, vada) to occasional treats.',
        'For Kerala-style eating, watch portions of rice/puttu/parotta and increase vegetables + protein. Coconut is nutritious but calorie-dense—use moderate coconut oil and grated coconut in curries.',
      ],
    },
    // Calorie-related
    {
      keywords: ['calorie', 'calories', 'intake', 'eat', 'eating', 'diet', 'daily need'],
      responses: [
        'Most adults need 1,600–2,400 calories per day. Track your meals here to see if you\'re on track. If intake is low (<1,200), add nutrient-dense snacks. If high (>2,500), consider smaller portions and more vegetables.',
        'A balanced calorie intake depends on age, activity, and goals. Use the Reports section to see your daily/weekly totals. Aim for consistency rather than extreme restriction.',
      ],
    },
    {
      keywords: ['low calorie', 'too few', 'not eating', 'undereat', 'lose weight fast'],
      responses: [
        'Eating too few calories can slow metabolism and cause nutrient gaps. Aim for at least 1,200 cal/day. Add nuts, avocado, whole grains, and protein to boost nutrition safely.',
        'If your intake is very low, focus on nutrient-dense foods: lean protein, vegetables, whole grains, and healthy fats. Gradual changes work better than crash diets.',
      ],
    },
    {
      keywords: ['high calorie', 'too much', 'overeat', 'overeating'],
      responses: [
        'If calories are high, try: smaller portions, more fiber (vegetables, fruits), drinking water before meals, and logging meals to stay aware. A 10–15 min walk after meals can help.',
        'Reduce empty calories (sugary drinks, processed snacks) first. Fill half your plate with vegetables, and eat slowly to recognize fullness.',
      ],
    },
    // Blood glucose
    {
      keywords: ['blood sugar', 'glucose', 'blood glucose', 'diabetes', 'diabetic'],
      responses: [
        'Normal fasting glucose is 70–99 mg/dL. Post-meal is typically under 140 mg/dL (or 180 for diabetics). Log your readings in the Blood section and use the color codes (green=normal, yellow=high, red=low) to track trends.',
        'Managing blood sugar: eat at regular times, choose whole grains over refined carbs, include protein and fiber, and stay active. Always follow your doctor\'s advice for medication and targets.',
      ],
    },
    {
      keywords: ['low blood sugar', 'hypoglycemia', 'hypo', 'sugar low', 'shaky', 'dizzy'],
      responses: [
        'Low blood sugar (<70 mg/dL) needs fast-acting carbs: 4 oz juice, 3–4 glucose tablets, or 1 tbsp honey. Recheck in 15 min. If on diabetes meds, carry fast-acting sugar and inform your doctor.',
        'To prevent lows: eat regular meals, don\'t skip carbs if on insulin, and pair exercise with a small snack. Log your readings to spot patterns.',
      ],
    },
    {
      keywords: ['high blood sugar', 'hyperglycemia', 'sugar high', 'spike'],
      responses: [
        'High blood sugar: avoid sugary drinks, choose whole grains and fiber, and take a short walk after meals. Stay hydrated. If readings stay high, see your doctor to adjust diet or medication.',
        'To reduce spikes: eat smaller, balanced meals; pair carbs with protein and fat; and space out carbs. The Blood section helps track fasting vs post-meal patterns.',
      ],
    },
    {
      keywords: ['fasting', 'fasting glucose', 'morning sugar'],
      responses: [
        'Fasting glucose (before eating) is best measured after 8–10 hours without food. Normal: 70–99. Prediabetes: 100–125. Diabetes: 126+. Log in the Blood section and discuss trends with your doctor.',
      ],
    },
    // Activity & exercise
    {
      keywords: ['activity', 'exercise', 'workout', 'walking', 'fitness', 'move'],
      responses: [
        'Aim for 150 min of moderate activity per week (e.g. brisk walking). Log activities in the Activities section with duration and intensity. Even short 10-min sessions count!',
        'Activity helps with weight, blood sugar, and mood. Mix cardio (walking, cycling) with strength (bodyweight exercises). Start slow and build up—consistency matters more than intensity.',
      ],
    },
    {
      keywords: ['no activity', 'sedentary', 'inactive', 'sit', 'couch'],
      responses: [
        'Start with small steps: 5–10 min walks, standing while on calls, stretching. Log even brief activities to build the habit. The app will remind you if you haven\'t logged activity recently.',
      ],
    },
    {
      keywords: ['intensity', 'low medium high', 'exercise intensity'],
      responses: [
        'Low: easy walking, light stretching. Medium: brisk walk, cycling, swimming. High: running, HIIT. Choose based on your fitness level and goals. Mix intensities for variety.',
      ],
    },
    // Nutrition & food
    {
      keywords: ['nutrition', 'nutrient', 'healthy food', 'balanced diet', 'eat healthy'],
      responses: [
        'A balanced plate: half vegetables, quarter protein (fish, egg curry, legumes), quarter carbs (matta rice/puttu/appam). Add healthy fats (small amounts of coconut, nuts). Variety improves micronutrients (iron, folate, potassium).',
        'For nutrients: include protein at each meal, fiber (vegetables, beans), calcium sources (curd/buttermilk), and omega-3s (fish). Limit sugary tea/coffee and deep-fried snacks.',
      ],
    },
    {
      keywords: ['protein', 'carbs', 'carbohydrate', 'fat', 'macro', 'fiber', 'vitamin', 'minerals', 'iron'],
      responses: [
        'Protein helps muscle and sugar control (fish, eggs, chicken curry, legumes). Fiber reduces glucose spikes and helps cholesterol (vegetables, beans, oats). Healthy fats in moderation (coconut, nuts, fish) support hormones and vitamin absorption.',
        'If you’re low on Vitamin D, sunlight + supplements (doctor-guided) help. Iron sources include greens, legumes, and meat/fish; pair with Vitamin C foods to improve absorption.',
      ],
    },
    // Blood test explanations
    {
      keywords: ['cholesterol', 'ldl', 'hdl', 'triglyceride', 'lipid'],
      responses: [
        'Cholesterol basics: LDL (“bad”) should be low (often <100), HDL (“good”) higher is better (≥60 protective), triglycerides ideally <150. Improving results: reduce deep-fried foods, add fiber (veg/beans), choose fish, and walk daily.',
        'If LDL is high, focus on: less saturated fat (ghee/butter/fatty cuts), fewer fried snacks, more soluble fiber (oats/beans), and regular activity. Discuss medication targets with your doctor if prescribed.',
      ],
    },
    {
      keywords: ['vit d', 'vitamin d', 'd deficiency', '25-oh'],
      responses: [
        'Vitamin D: <20 ng/mL is usually deficient, 20–29 insufficient, 30–60 sufficient (ranges vary). Safe sunlight exposure helps, but many need supplements—best decided with your doctor.',
      ],
    },
    {
      keywords: ['hba1c', 'a1c'],
      responses: [
        'HbA1c reflects average sugar over ~3 months. <5.7 normal, 5.7–6.4 prediabetes, ≥6.5 diabetes (typical cutoffs). If high, reduce refined carbs, increase fiber/protein, and add post-meal walking.',
      ],
    },
    {
      keywords: ['weight', 'lose weight', 'weight loss', 'gain weight'],
      responses: [
        'Weight loss: small calorie deficit (300–500 cal/day), more activity, and consistent habits. Avoid drastic cuts. Use Reports to see trends.',
        'Weight gain (healthy): add calorie-dense foods like nuts, avocado, whole milk, and extra portions. Combine with strength training.',
      ],
    },
    // App help
    {
      keywords: ['help', 'how to', 'use app', 'log meal', 'add meal', 'report'],
      responses: [
        'Meals: go to Meals, fill in type, name, quantity, calories, and optional ingredients. Activities: log name, duration, intensity, date. Blood: add date, type (fasting/random/post-meal), value. Reports: choose daily/weekly/monthly to see totals.',
      ],
    },
    {
      keywords: ['tip', 'tips', 'suggestion', 'advice'],
      responses: [
        'Check the Reports page—it shows health tips when calories or blood sugar are out of range, or when activity is low. Tips update based on your logged data.',
      ],
    },
    // Greeting / fallback
    {
      keywords: ['hi', 'hello', 'hey', 'start'],
      responses: GREETINGS,
    },
  ];

  const FALLBACK = "I’m not sure about that. Try asking about Kerala meals (puttu/appam/avial), nutrients (protein/fiber), blood sugar, cholesterol/LDL, vitamin D, exercise, or how to use this app.";

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  function normalize(str) {
    return (str || '').toLowerCase().replace(/[^\w\s]/g, ' ').trim();
  }

  function getResponse(userInput) {
    const normalized = normalize(userInput);
    if (!normalized) return GREETINGS[0];

    let bestMatch = null;
    let bestScore = 0;

    for (const item of KNOWLEDGE) {
      let score = 0;
      for (const kw of item.keywords) {
        if (normalized.includes(normalize(kw))) {
          score += kw.length;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        bestMatch = item;
      }
    }

    if (bestMatch && bestMatch.responses) {
      const responses = bestMatch.responses;
      return responses[Math.floor(Math.random() * responses.length)];
    }
    return FALLBACK;
  }

  function init() {
    const container = document.getElementById('chatbot-container');
    if (!container) return;

    let open = false;

    container.innerHTML = `
      <button type="button" class="chatbot-toggle" aria-label="Open assistant">
        <span class="chatbot-icon">💬</span>
      </button>
      <div class="chatbot-panel" hidden>
        <div class="chatbot-header">
          <h3>Health Assistant</h3>
          <button type="button" class="chatbot-close" aria-label="Close">×</button>
        </div>
        <div class="chatbot-messages">
          <div class="chatbot-msg bot">
            <p>${escapeHtml(GREETINGS[0])}</p>
            <p class="chatbot-hint">Ask about calories, blood sugar, exercise, or nutrition.</p>
          </div>
        </div>
        <form class="chatbot-form">
          <input type="text" class="chatbot-input" placeholder="Ask a question..." autocomplete="off">
          <button type="submit" class="chatbot-send">Send</button>
        </form>
      </div>
    `;

    const toggle = container.querySelector('.chatbot-toggle');
    const panel = container.querySelector('.chatbot-panel');
    const closeBtn = container.querySelector('.chatbot-close');
    const messagesEl = container.querySelector('.chatbot-messages');
    const form = container.querySelector('.chatbot-form');
    const input = container.querySelector('.chatbot-input');

    function togglePanel() {
      open = !open;
      panel.hidden = !open;
      if (open) input.focus();
    }

    function addMessage(text, isBot = true) {
      const div = document.createElement('div');
      div.className = `chatbot-msg ${isBot ? 'bot' : 'user'}`;
      div.innerHTML = `<p>${escapeHtml(text)}</p>`;
      messagesEl.appendChild(div);
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = input.value.trim();
      if (!text) return;
      addMessage(text, false);
      input.value = '';
      const reply = getResponse(text);
      setTimeout(() => addMessage(reply, true), 400);
    });

    toggle.addEventListener('click', togglePanel);
    closeBtn.addEventListener('click', togglePanel);
  }

  window.Chatbot = { init, getResponse };
})();
