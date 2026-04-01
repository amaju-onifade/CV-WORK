document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const form = document.getElementById('todo-form');
    const input = document.getElementById('todo-input');
    const todoList = document.getElementById('todo-list');
    const dateDisplay = document.getElementById('date-display');
    const filterBtns = document.querySelectorAll('.filter-btn');

    // State
    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    let currentFilter = 'all';

    // Set Date
    const options = { weekday: 'long', month: 'short', day: 'numeric' };
    dateDisplay.textContent = new Date().toLocaleDateString('en-US', options);

    // Initial render
    renderTodos();

    // Event Listeners
    form.addEventListener('submit', addTodo);
    todoList.addEventListener('click', handleTodoClick);
    
    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Update active class
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Update filter and render
            currentFilter = btn.dataset.filter;
            renderTodos();
        });
    });

    // Functions
    function addTodo(e) {
        e.preventDefault();
        
        const text = input.value.trim();
        if (!text) return;

        const newTodo = {
            id: Date.now().toString(),
            text,
            completed: false
        };

        todos.push(newTodo);
        saveTodos();
        
        // Reset filter to all when adding new task
        if (currentFilter !== 'all') {
            currentFilter = 'all';
            filterBtns.forEach(btn => {
                btn.classList.toggle('active', btn.dataset.filter === 'all');
            });
            renderTodos();
        } else {
            // If already on 'all', remove empty state first if present
            const emptyState = todoList.querySelector('.empty-state');
            if (emptyState) {
                todoList.innerHTML = '';
            }
            appendTodoElement(newTodo);
        }

        input.value = '';
    }

    function handleTodoClick(e) {
        const item = e.target.closest('.todo-item');
        if (!item) return;

        const id = item.dataset.id;
        
        // Handle delete
        if (e.target.closest('.delete-btn')) {
            item.classList.add('fade-out');
            setTimeout(() => {
                todos = todos.filter(t => t.id !== id);
                saveTodos();
                renderTodos();
            }, 300); // Wait for animation
            return;
        }

        // Handle toggle
        if (e.target.closest('.checkbox') || e.target.closest('.todo-content')) {
            todos = todos.map(t => {
                if (t.id === id) {
                    return { ...t, completed: !t.completed };
                }
                return t;
            });
            saveTodos();
            
            // Update UI
            if (currentFilter === 'all') {
                const todo = todos.find(t => t.id === id);
                if (todo.completed) {
                    item.classList.add('completed');
                } else {
                    item.classList.remove('completed');
                }
            } else {
                item.classList.add('fade-out');
                setTimeout(() => {
                    renderTodos();
                }, 300);
            }
        }
    }

    function saveTodos() {
        localStorage.setItem('todos', JSON.stringify(todos));
    }

    function getFilteredTodos() {
        switch (currentFilter) {
            case 'active':
                return todos.filter(t => !t.completed);
            case 'completed':
                return todos.filter(t => t.completed);
            default:
                return todos;
        }
    }

    function renderTodos() {
        todoList.innerHTML = '';
        const filteredTodos = getFilteredTodos();
        
        if (filteredTodos.length === 0) {
            let emptyText = "Nothing to do...";
            if (currentFilter === 'active') emptyText = "No active tasks.";
            if (currentFilter === 'completed') emptyText = "No completed tasks yet.";

            todoList.innerHTML = `<li class="empty-state">${emptyText}</li>`;
            return;
        }

        filteredTodos.forEach(todo => appendTodoElement(todo));
    }

    function appendTodoElement(todo) {
        const li = document.createElement('li');
        li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
        li.dataset.id = todo.id;
        
        li.innerHTML = `
            <div class="todo-content">
                <div class="checkbox">
                    <svg viewBox="0 0 24 24">
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                </div>
                <span class="todo-text">${escapeHtml(todo.text)}</span>
            </div>
            <button class="delete-btn" aria-label="Delete task">
                <!-- Trash Icon -->
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M3 6h18"></path>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                    <line x1="10" y1="11" x2="10" y2="17"></line>
                    <line x1="14" y1="11" x2="14" y2="17"></line>
                </svg>
            </button>
        `;
        
        todoList.appendChild(li);
    }

    // Utility to prevent XSS
    function escapeHtml(unsafe) {
        return unsafe
             .replace(/&/g, "&amp;")
             .replace(/</g, "&lt;")
             .replace(/>/g, "&gt;")
             .replace(/"/g, "&quot;")
             .replace(/'/g, "&#039;");
    }
});
