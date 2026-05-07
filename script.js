// Data structure
        let appData = {
            lists: [],
            currentTheme: 'light'
        };

        let pendingDelete = null;

        // Load from localStorage
        function loadData() {
            const saved = localStorage.getItem('smartTodoApp');
            if (saved) {
                appData = JSON.parse(saved);
                applyTheme(appData.currentTheme);
            } else {
                // Create default list
                appData.lists = [{
                    id: 'default',
                    name: 'My Tasks',
                    tasks: [
                        {
                            id: 'task1',
                            text: 'Welcome to SmartTodo! 🎉',
                            completed: false,
                            priority: 'high',
                            color: '#ef4444',
                            dueDate: new Date().toISOString().split('T')[0],
                            createdAt: Date.now()
                        },
                        {
                            id: 'task2',
                            text: 'Try dragging tasks to reorder',
                            completed: false,
                            priority: 'medium',
                            color: '#f59e0b',
                            dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
                            createdAt: Date.now()
                        },
                        {
                            id: 'task3',
                            text: 'Click the color button to change task color',
                            completed: false,
                            priority: 'low',
                            color: '#10b981',
                            dueDate: new Date(Date.now() + 172800000).toISOString().split('T')[0],
                            createdAt: Date.now()
                        }
                    ]
                }];
                appData.currentTheme = 'light';
                saveData();
            }
            render();
        }

        function saveData() {
            localStorage.setItem('smartTodoApp', JSON.stringify(appData));
        }

        function applyTheme(theme) {
            document.documentElement.setAttribute('data-theme', theme);
            appData.currentTheme = theme;
            saveData();
        }

        function toggleTheme() {
            const newTheme = appData.currentTheme === 'light' ? 'dark' : 'light';
            applyTheme(newTheme);
            render();
        }

        // Modal confirmation
        function showConfirmModal(message, onConfirm) {
            const modal = document.createElement('div');
            modal.className = 'modal-overlay';
            modal.innerHTML = `
                <div class="modal">
                    <h3>⚠️ Confirm Deletion</h3>
                    <p>${message}</p>
                    <div class="modal-buttons">
                        <button class="modal-btn modal-btn-cancel">Cancel</button>
                        <button class="modal-btn modal-btn-confirm">Delete</button>
                    </div>
                </div>
            `;
            
            document.body.appendChild(modal);
            
            const cancelBtn = modal.querySelector('.modal-btn-cancel');
            const confirmBtn = modal.querySelector('.modal-btn-confirm');
            
            cancelBtn.onclick = () => modal.remove();
            confirmBtn.onclick = () => {
                onConfirm();
                modal.remove();
            };
            
            modal.onclick = (e) => {
                if (e.target === modal) modal.remove();
            };
        }

        // Create new list
        function createNewList() {
            const listName = prompt('Enter list name:', 'New List');
            if (!listName || !listName.trim()) return;
            
            appData.lists.push({
                id: Date.now().toString(),
                name: listName.trim(),
                tasks: []
            });
            saveData();
            render();
            showToast(`✨ List "${listName}" created!`);
        }

        // Delete list
        function deleteList(listId) {
            const list = appData.lists.find(l => l.id === listId);
            if (!list) return;
            
            showConfirmModal(`Delete entire list "${list.name}"? This action cannot be undone.`, () => {
                appData.lists = appData.lists.filter(l => l.id !== listId);
                saveData();
                render();
                showToast(`🗑️ List "${list.name}" deleted`);
            });
        }

        // Edit list name
        function editListName(listId, currentName) {
            const newName = prompt('Enter new list name:', currentName);
            if (newName && newName.trim()) {
                const list = appData.lists.find(l => l.id === listId);
                if (list) {
                    list.name = newName.trim();
                    saveData();
                    render();
                    showToast(`✏️ List renamed to "${newName.trim()}"`);
                }
            }
        }

        // Add task
        function addTask(listId, taskText, priority) {
            if (!taskText.trim()) {
                showToast('Please enter a task', 'error');
                return;
            }

            const list = appData.lists.find(l => l.id === listId);
            if (list) {
                const newTask = {
                    id: Date.now().toString() + Math.random(),
                    text: taskText.trim(),
                    completed: false,
                    priority: priority,
                    color: priority === 'high' ? '#ef4444' : (priority === 'medium' ? '#f59e0b' : '#10b981'),
                    dueDate: new Date().toISOString().split('T')[0],
                    createdAt: Date.now()
                };
                list.tasks.push(newTask);
                sortTasksByPriority(list.tasks);
                saveData();
                render();
                showToast(`✅ Task added!`);
            }
        }

        // Delete task
        function deleteTask(listId, taskId) {
            const list = appData.lists.find(l => l.id === listId);
            if (list) {
                const task = list.tasks.find(t => t.id === taskId);
                if (task) {
                    showConfirmModal(`Delete task "${task.text}"?`, () => {
                        list.tasks = list.tasks.filter(t => t.id !== taskId);
                        saveData();
                        render();
                        showToast(`🗑️ Task deleted`);
                    });
                }
            }
        }

        // Toggle complete
        function toggleComplete(listId, taskId) {
            const list = appData.lists.find(l => l.id === listId);
            if (list) {
                const task = list.tasks.find(t => t.id === taskId);
                if (task) {
                    task.completed = !task.completed;
                    sortTasksByPriority(list.tasks);
                    saveData();
                    render();
                    if (task.completed) {
                        showToast(`🎉 Completed: ${task.text}`);
                    }
                }
            }
        }

        // Edit task text
        function editTask(listId, taskId, currentText) {
            const newText = prompt('Edit task:', currentText);
            if (newText && newText.trim()) {
                const list = appData.lists.find(l => l.id === listId);
                if (list) {
                    const task = list.tasks.find(t => t.id === taskId);
                    if (task) {
                        task.text = newText.trim();
                        saveData();
                        render();
                        showToast(`✏️ Task updated`);
                    }
                }
            }
        }

        function formatDate(dateString) {
            const date = new Date(dateString);
            const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
            const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            
            const dayName = days[date.getDay()];
            const day = date.getDate();
            const month = months[date.getMonth()];
            const year = date.getFullYear();
            
            return `${dayName}, ${day} ${month} ${year}`;
        }

        function editTaskColor(listId, taskId, currentColor) {
            const colorPicker = document.createElement('input');
            colorPicker.type = 'color';
            colorPicker.value = currentColor;
            colorPicker.style.position = 'fixed';
            colorPicker.style.top = '50%';
            colorPicker.style.left = '50%';
            colorPicker.style.transform = 'translate(-50%, -50%)';
            colorPicker.style.zIndex = '10000';
            colorPicker.style.width = '60px';
            colorPicker.style.height = '60px';
            colorPicker.style.border = 'none';
            colorPicker.style.cursor = 'pointer';
            
            colorPicker.addEventListener('input', (e) => {
                const list = appData.lists.find(l => l.id === listId);
                if (list) {
                    const task = list.tasks.find(t => t.id === taskId);
                    if (task) {
                        task.color = e.target.value;
                        saveData();
                        render();
                        showToast(`🎨 Color updated`);
                    }
                }
            });
            
            // Close color picker after color selection
            colorPicker.addEventListener('change', () => {
                setTimeout(() => colorPicker.remove(), 100);
            });
            
            // Close when clicking outside (optional)
            const closeOnClickOutside = (e) => {
                if (!colorPicker.contains(e.target)) {
                    colorPicker.remove();
                    document.removeEventListener('click', closeOnClickOutside);
                }
            };
            setTimeout(() => document.addEventListener('click', closeOnClickOutside), 100);
            
            document.body.appendChild(colorPicker);
            colorPicker.click();
        }

        // Edit task priority
        function editPriority(listId, taskId, newPriority) {
            const list = appData.lists.find(l => l.id === listId);
            if (list) {
                const task = list.tasks.find(t => t.id === taskId);
                if (task) {
                    task.priority = newPriority;
                    sortTasksByPriority(list.tasks);
                    saveData();
                    render();
                    showToast(`🏷️ Priority changed to ${newPriority}`);
                }
            }
        }

        // Sort tasks by priority (high > medium > low)
        function sortTasksByPriority(tasks) {
            const priorityOrder = { high: 3, medium: 2, low: 1 };
            tasks.sort((a, b) => {
                if (a.completed !== b.completed) return a.completed ? 1 : -1;
                return priorityOrder[b.priority] - priorityOrder[a.priority];
            });
        }

        // Drag and drop reordering
        let draggedTask = null;

        function onDragStart(e, listId, taskId) {
            draggedTask = { listId, taskId };
            e.target.classList.add('dragging');
            e.dataTransfer.effectAllowed = 'move';
        }

        function onDragOver(e) {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
        }

        function onDrop(e, targetListId, targetTaskId) {
            e.preventDefault();
            if (!draggedTask) return;
            
            if (draggedTask.listId === targetListId) {
                const list = appData.lists.find(l => l.id === targetListId);
                if (list) {
                    const draggedIndex = list.tasks.findIndex(t => t.id === draggedTask.taskId);
                    const targetIndex = list.tasks.findIndex(t => t.id === targetTaskId);
                    
                    if (draggedIndex !== -1 && targetIndex !== -1 && draggedIndex !== targetIndex) {
                        const [movedTask] = list.tasks.splice(draggedIndex, 1);
                        list.tasks.splice(targetIndex, 0, movedTask);
                        saveData();
                        render();
                        showToast('↕️ Task reordered');
                    }
                }
            }
            draggedTask = null;
        }

        function onDragEnd(e) {
            e.target.classList.remove('dragging');
            draggedTask = null;
        }

        // Show toast notification
        let toastTimeout;
        function showToast(message, type = 'success') {
            const existingToast = document.querySelector('.toast');
            if (existingToast) existingToast.remove();
            if (toastTimeout) clearTimeout(toastTimeout);
            
            const toast = document.createElement('div');
            toast.className = 'toast';
            toast.textContent = message;
            document.body.appendChild(toast);
            
            toastTimeout = setTimeout(() => {
                toast.remove();
            }, 2500);
        }

        // Get priority badge color
        function getPriorityColor(priority) {
            switch(priority) {
                case 'high': return '#ef4444';
                case 'medium': return '#f59e0b';
                case 'low': return '#10b981';
                default: return '#64748b';
            }
        }

        // Calculate progress
        function getProgress(list) {
            if (list.tasks.length === 0) return 0;
            const completed = list.tasks.filter(t => t.completed).length;
            return (completed / list.tasks.length) * 100;
        }

        // Check if task is overdue
        function isOverdue(dueDate) {
            const today = new Date().toISOString().split('T')[0];
            return new Date(dueDate) < new Date(today);
        }

        // Escape HTML
        function escapeHtml(str) {
            if (!str) return '';
            return str.replace(/[&<>]/g, function(m) {
                if (m === '&') return '&amp;';
                if (m === '<') return '&lt;';
                if (m === '>') return '&gt;';
                return m;
            });
        }

        // Render the entire app
        function render() {
            const container = document.getElementById('listsContainer');
            if (!container) return;
            
            container.innerHTML = '';
            
            if (appData.lists.length === 0) {
                container.innerHTML = `
                    <div class="empty-state">
                        <div class="empty-state-icon">📋</div>
                        <p>No lists yet. Click "Create New List" to get started!</p>
                    </div>
                `;
                return;
            }
            
            appData.lists.forEach(list => {
                const progress = getProgress(list);
                const completedCount = list.tasks.filter(t => t.completed).length;
                
                const listCard = document.createElement('div');
                listCard.className = 'list-card';
                
                listCard.innerHTML = `
                    <div class="list-header">
                        <div class="list-info">
                            <div class="list-title-wrapper">
                                <span class="list-icon">📋</span>
                                <div class="list-title" onclick="editListName('${list.id}', '${escapeHtml(list.name).replace(/'/g, "\\'")}')">
                                    ${escapeHtml(list.name)}
                                </div>
                            </div>
                            <div class="stats">
                                <span class="task-count">${completedCount}/${list.tasks.length} tasks</span>
                                <div class="progress-container">
                                    <div class="progress-bar">
                                        <div class="progress-fill" style="width: ${progress}%"></div>
                                    </div>
                                    <span class="progress-text">${Math.round(progress)}%</span>
                                </div>
                            </div>
                        </div>
                        <button class="delete-list-btn" onclick="deleteList('${list.id}')">
                            🗑️ Delete List
                        </button>
                    </div>
                    
                    <div class="task-input-area">
                        <input type="text" class="task-input" id="taskInput_${list.id}" placeholder="Write a new task..." onkeypress="if(event.key==='Enter') addTaskFromInput('${list.id}')">
                        <select class="priority-select" id="prioritySelect_${list.id}">
                            <option value="high">🔴 High Priority</option>
                            <option value="medium">🟡 Medium Priority</option>
                            <option value="low">🟢 Low Priority</option>
                        </select>
                        <button class="add-task-btn" onclick="addTaskFromInput('${list.id}')">
                            ➕ Add Task
                        </button>
                    </div>
                    
                    <div class="tasks-list" id="tasksList_${list.id}">
                        ${list.tasks.length === 0 ? 
                            '<div class="empty-state"><div class="empty-state-icon">✨</div><p>No tasks yet. Add your first task above!</p></div>' : 
                            list.tasks.map(task => `
                                <div class="task-item" 
                                     draggable="true"
                                     ondragstart="onDragStart(event, '${list.id}', '${task.id}')"
                                     ondragover="onDragOver(event)"
                                     ondrop="onDrop(event, '${list.id}', '${task.id}')"
                                     ondragend="onDragEnd(event)"
                                     style="border-left-color: ${task.color || getPriorityColor(task.priority)}">
                                    <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''} onchange="toggleComplete('${list.id}', '${task.id}')">
                                    <div class="task-content">
                                        <div class="task-text ${task.completed ? 'completed' : ''}">${escapeHtml(task.text)}</div>
                                        <div class="task-meta">
                                            <select class="priority-badge" style="background: ${getPriorityColor(task.priority)}" onchange="editPriority('${list.id}', '${task.id}', this.value)">
                                                <option value="high" ${task.priority === 'high' ? 'selected' : ''}>High</option>
                                                <option value="medium" ${task.priority === 'medium' ? 'selected' : ''}>Medium</option>
                                                <option value="low" ${task.priority === 'low' ? 'selected' : ''}>Low</option>
                                            </select>
                                            <span class="due-date ${isOverdue(task.dueDate) && !task.completed ? 'overdue' : ''}">
                                                📅${formatDate(task.dueDate)}
                                            </span>
                                        </div>
                                    </div>
                                    <div class="task-actions">
                                        <button class="task-action-btn color-picker-btn" onclick="editTaskColor('${list.id}', '${task.id}', '${task.color || getPriorityColor(task.priority)}')" title="Change color">
                                            🎨
                                        </button>
                                        <button class="task-action-btn" onclick="editTask('${list.id}', '${task.id}', '${escapeHtml(task.text).replace(/'/g, "\\'")}')" title="Edit task">
                                            ✏️
                                        </button>
                                        <button class="task-action-btn" onclick="deleteTask('${list.id}', '${task.id}')" title="Delete task">
                                            🗑️
                                        </button>
                                    </div>
                                </div>
                            `).join('')
                        }
                    </div>
                `;
                
                container.appendChild(listCard);
            });
        }
        
        function addTaskFromInput(listId) {
            const input = document.getElementById(`taskInput_${listId}`);
            const prioritySelect = document.getElementById(`prioritySelect_${listId}`);
            
            if (input && prioritySelect) {
                addTask(listId, input.value, prioritySelect.value);
                input.value = '';
                input.focus();
            }
        }
        
        // Initialize
        loadData();
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter') {
                const activeList = appData.lists[0];
                if (activeList) {
                    const input = document.getElementById(`taskInput_${activeList.id}`);
                    if (input && document.activeElement !== input) {
                        input.focus();
                        showToast('⌨️ Type your task and press Enter');
                    }
                }
            }
        });