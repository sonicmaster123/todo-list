document.addEventListener('DOMContentLoaded', function() {
    const todoInput = document.getElementById('todoInput');
    const addBtn = document.getElementById('addBtn');
    const todoList = document.getElementById('todoList');

    let todos = JSON.parse(localStorage.getItem('todos')) || [];

    function saveTodos() {
        localStorage.setItem('todos', JSON.stringify(todos));
    }

    function findTodoById(id) {
        return todos.find(todo => todo.id === id);
    }

    function findTodoIndexById(id) {
        return todos.findIndex(todo => todo.id === id);
    }

    function renderTodos() {
        todoList.innerHTML = '';
        
        if (todos.length === 0) {
            const emptyState = document.createElement('div');
            emptyState.className = 'empty-state';
            emptyState.textContent = '暂无待办事项';
            todoList.appendChild(emptyState);
            return;
        }
        
        todos.forEach((todo) => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            
            li.innerHTML = `
                <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''} data-id="${todo.id}">
                <span class="todo-text">${escapeHtml(todo.text)}</span>
                <button class="delete-btn" data-id="${todo.id}">删除</button>
            `;
            
            todoList.appendChild(li);
        });
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function addTodo() {
        const text = todoInput.value.trim();
        
        if (text === '') {
            return;
        }

        const todo = {
            id: Date.now(),
            text: text,
            completed: false
        };

        todos.unshift(todo);
        saveTodos();
        renderTodos();
        todoInput.value = '';
        todoInput.focus();
    }

    addBtn.addEventListener('click', addTodo);

    todoInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addTodo();
        }
    });

    todoList.addEventListener('click', function(e) {
        const target = e.target;
        
        if (target.classList.contains('todo-checkbox')) {
            const id = parseInt(target.getAttribute('data-id'));
            const todo = findTodoById(id);
            if (todo) {
                todo.completed = target.checked;
                saveTodos();
                renderTodos();
            }
        }
        
        if (target.classList.contains('delete-btn')) {
            const id = parseInt(target.getAttribute('data-id'));
            const index = findTodoIndexById(id);
            if (index !== -1) {
                todos.splice(index, 1);
                saveTodos();
                renderTodos();
            }
        }
    });

    renderTodos();
});
