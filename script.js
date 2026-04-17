document.addEventListener('DOMContentLoaded', function() {
    const todoInput = document.getElementById('todoInput');
    const addBtn = document.getElementById('addBtn');
    const todoList = document.getElementById('todoList');

    let todos = JSON.parse(localStorage.getItem('todos')) || [];

    function saveTodos() {
        localStorage.setItem('todos', JSON.stringify(todos));
    }

    function renderTodos() {
        todoList.innerHTML = '';
        
        todos.forEach((todo, index) => {
            const li = document.createElement('li');
            li.className = `todo-item ${todo.completed ? 'completed' : ''}`;
            
            li.innerHTML = `
                <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''} data-index="${index}">
                <span class="todo-text">${escapeHtml(todo.text)}</span>
                <button class="delete-btn" data-index="${index}">删除</button>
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
            const index = parseInt(target.getAttribute('data-index'));
            todos[index].completed = target.checked;
            saveTodos();
            renderTodos();
        }
        
        if (target.classList.contains('delete-btn')) {
            const index = parseInt(target.getAttribute('data-index'));
            todos.splice(index, 1);
            saveTodos();
            renderTodos();
        }
    });

    renderTodos();
});
