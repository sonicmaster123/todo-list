document.addEventListener('DOMContentLoaded', function() {
    const todoInput = document.getElementById('todoInput');
    const addBtn = document.getElementById('addBtn');
    const todoList = document.getElementById('todoList');
    const errorMessage = document.getElementById('errorMessage');

    let todos = [];
    let errorHideTimeout = null;

    function loadTodos() {
        try {
            const stored = localStorage.getItem('todos');
            if (stored) {
                todos = JSON.parse(stored);
            }
        } catch (e) {
            console.error('读取 localStorage 失败:', e);
            showError('读取待办事项失败，数据可能已损坏', false);
            todos = [];
        }
    }

    function showError(message, isWarning = false, autoHide = true) {
        if (errorHideTimeout) {
            clearTimeout(errorHideTimeout);
            errorHideTimeout = null;
        }

        errorMessage.textContent = '';
        errorMessage.className = 'error-message';
        if (isWarning) {
            errorMessage.classList.add('storage-warning');
        }

        const textSpan = document.createElement('span');
        textSpan.textContent = message;
        errorMessage.appendChild(textSpan);

        const closeBtn = document.createElement('button');
        closeBtn.className = 'close-btn';
        closeBtn.textContent = '×';
        closeBtn.addEventListener('click', hideError);
        errorMessage.appendChild(closeBtn);

        errorMessage.style.display = 'flex';

        if (autoHide) {
            errorHideTimeout = setTimeout(hideError, 5000);
        }
    }

    function hideError() {
        if (errorHideTimeout) {
            clearTimeout(errorHideTimeout);
            errorHideTimeout = null;
        }
        errorMessage.style.display = 'none';
    }

    function getStorageUsage() {
        let totalSize = 0;
        try {
            for (let key in localStorage) {
                if (localStorage.hasOwnProperty(key)) {
                    const item = localStorage.getItem(key);
                    totalSize += (key.length + item.length) * 2;
                }
            }
        } catch (e) {
            console.error('计算存储使用量失败:', e);
        }
        return totalSize;
    }

    function estimateStorageLimit() {
        const testKey = '__storage_test__';
        const testValue = 'x'.repeat(102400);
        let limit = 5 * 1024 * 1024;
        
        try {
            localStorage.setItem(testKey, testValue);
            localStorage.removeItem(testKey);
            limit = 10 * 1024 * 1024;
        } catch (e) {
            limit = 5 * 1024 * 1024;
        }
        
        return limit;
    }

    function checkStorageCapacity(newDataSize) {
        const currentUsage = getStorageUsage();
        const estimatedLimit = estimateStorageLimit();
        const remaining = estimatedLimit - currentUsage;
        
        const warningThreshold = estimatedLimit * 0.9;
        
        if (currentUsage + newDataSize > estimatedLimit) {
            return { canSave: false, isWarning: false, message: '存储空间不足，无法保存此待办事项。请删除一些旧的待办事项。' };
        }
        
        if (currentUsage + newDataSize > warningThreshold) {
            const usagePercent = Math.round((currentUsage + newDataSize) / estimatedLimit * 100);
            return { canSave: true, isWarning: true, message: `存储空间已使用约 ${usagePercent}%，建议及时清理旧数据。` };
        }
        
        return { canSave: true, isWarning: false, message: '' };
    }

    function saveTodos() {
        const jsonString = JSON.stringify(todos);
        const newDataSize = (jsonString.length + 'todos'.length) * 2;

        const capacityCheck = checkStorageCapacity(newDataSize);
        
        if (capacityCheck.isWarning) {
            showError(capacityCheck.message, true, true);
        }

        if (!capacityCheck.canSave) {
            showError(capacityCheck.message, false, false);
            return false;
        }

        try {
            localStorage.setItem('todos', jsonString);
            return true;
        } catch (e) {
            console.error('保存到 localStorage 失败:', e);
            
            let errorMsg = '保存失败，未知错误。';
            
            if (e.name === 'QuotaExceededError' || 
                e.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
                (e.code === 22) ||
                (e.number === -2147024882)) {
                errorMsg = '存储空间已满！无法保存新的待办事项。请删除一些已完成或不需要的待办事项后重试。';
            } else if (e.name === 'SecurityError') {
                errorMsg = '安全限制：无法访问本地存储。请检查浏览器隐私设置。';
            }
            
            showError(errorMsg, false, false);
            return false;
        }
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

        const originalTodos = [...todos];
        todos.unshift(todo);
        
        const saveSuccess = saveTodos();
        
        if (!saveSuccess) {
            todos = originalTodos;
            return;
        }
        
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
                const originalCompleted = todo.completed;
                todo.completed = target.checked;
                
                const saveSuccess = saveTodos();
                
                if (!saveSuccess) {
                    todo.completed = originalCompleted;
                    target.checked = originalCompleted;
                    return;
                }
                
                renderTodos();
            }
        }
        
        if (target.classList.contains('delete-btn')) {
            const id = parseInt(target.getAttribute('data-id'));
            const index = findTodoIndexById(id);
            if (index !== -1) {
                const originalTodos = [...todos];
                const removedTodo = todos.splice(index, 1)[0];
                
                const saveSuccess = saveTodos();
                
                if (!saveSuccess) {
                    todos = originalTodos;
                    return;
                }
                
                renderTodos();
            }
        }
    });

    loadTodos();
    renderTodos();
});
