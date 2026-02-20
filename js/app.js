/**
 * App entry point - Navigation and data change handling
 */

(function () {
  const pages = ['meals', 'activities', 'todo', 'blood', 'reports'];

  function showPage(pageId) {
    pages.forEach(p => {
      const el = document.getElementById(`page-${p}`);
      if (el) el.hidden = p !== pageId;
    });
    document.querySelectorAll('.nav-link').forEach(link => {
      link.classList.toggle('active', link.dataset.page === pageId);
    });
  }

  function handleNav(e) {
    const link = e.target.closest('.nav-link');
    if (!link) return;
    e.preventDefault();
    const page = link.dataset.page;
    if (page) showPage(page);
  }

  function getPageFromHash() {
    const hash = window.location.hash.slice(1) || 'reports';
    return pages.includes(hash) ? hash : 'reports';
  }

  function init() {
    document.querySelector('.nav')?.addEventListener('click', handleNav);
    window.addEventListener('hashchange', () => showPage(getPageFromHash()));
    showPage(getPageFromHash());

    MealLogger?.init();
    ActivityTracker?.init();
    TodoList?.init();
    BloodGlucose?.init();
    BloodTests?.init();
    Reports?.init();
    Chatbot?.init();

    window.onDataChange = function () {
      MealLogger?.renderMealList?.();
      ActivityTracker?.renderActivityList?.();
      TodoList?.renderTodoList?.();
      BloodGlucose?.renderBloodList?.();
      Reports?.renderReports?.();
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
