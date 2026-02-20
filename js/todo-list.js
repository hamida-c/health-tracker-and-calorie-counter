/**
 * To-Do List - Add, toggle, delete tasks
 */

(function () {
  function init() {
    renderForm();
    renderTodoList();
    attachFormSubmit();
  }

  function renderForm() {
    const container = document.getElementById('todo-form-container');
    if (!container) return;

    container.innerHTML = `
      <form id="todo-form" class="card">
        <h3>Add Task</h3>
        <div class="form-group">
          <label for="todo-title">Task</label>
          <input type="text" id="todo-title" placeholder="What needs to be done?" required>
        </div>
        <div class="form-group">
          <label for="todo-due">Due Date (optional)</label>
          <input type="date" id="todo-due">
        </div>
        <button type="submit" class="btn btn-primary">Add Task</button>
      </form>
    `;
  }

  function attachFormSubmit() {
    document.getElementById('todo-form')?.addEventListener('submit', function (e) {
      e.preventDefault();
      const title = document.getElementById('todo-title').value.trim();
      const dueDate = document.getElementById('todo-due').value || null;

      const todo = {
        id: Date.now().toString(),
        title,
        dueDate,
        completed: false,
      };

      const todos = getTodos();
      todos.push(todo);
      saveTodos(todos);

      this.reset();
      renderTodoList();
      if (typeof window.onDataChange === 'function') window.onDataChange();
    });
  }

  function renderTodoList() {
    const container = document.getElementById('todo-list-container');
    if (!container) return;

    const todos = getTodos();
    const pending = todos.filter(t => !t.completed);
    const completed = todos.filter(t => t.completed);

    if (todos.length === 0) {
      container.innerHTML = '<p class="empty-state">No tasks yet. Add a task above.</p>';
      return;
    }

    function renderItems(items) {
      return items.map(t => `
        <li class="todo-item ${t.completed ? 'completed' : ''}" data-id="${t.id}">
          <input type="checkbox" class="todo-check" ${t.completed ? 'checked' : ''} data-id="${t.id}" aria-label="Toggle complete">
          <span class="todo-title">${escapeHtml(t.title)}</span>
          ${t.dueDate ? `<span class="todo-due">Due: ${formatDate(t.dueDate)}</span>` : ''}
          <button type="button" class="btn-icon btn-delete" aria-label="Delete" data-id="${t.id}">×</button>
        </li>
      `).join('');
    }

    container.innerHTML = `
      <div class="todo-list card">
        <h3>To-Do List</h3>
        ${pending.length ? `<ul class="todo-ul">${renderItems(pending)}</ul>` : ''}
        ${completed.length ? `
          <details>
            <summary>Completed (${completed.length})</summary>
            <ul class="todo-ul completed-ul">${renderItems(completed)}</ul>
          </details>
        ` : ''}
      </div>
    `;

    container.querySelectorAll('.todo-check').forEach(cb => {
      cb.addEventListener('change', () => toggleTodo(cb.dataset.id));
    });
    container.querySelectorAll('.btn-delete').forEach(btn => {
      btn.addEventListener('click', () => deleteTodo(btn.dataset.id));
    });
  }

  function toggleTodo(id) {
    const todos = getTodos().map(t =>
      t.id === id ? { ...t, completed: !t.completed } : t
    );
    saveTodos(todos);
    renderTodoList();
    if (typeof window.onDataChange === 'function') window.onDataChange();
  }

  function deleteTodo(id) {
    const todos = getTodos().filter(t => t.id !== id);
    saveTodos(todos);
    renderTodoList();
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

  window.TodoList = { init, renderTodoList, getTodos };
})();
