import { 
    DashboardView, 
    TasksView, 
    CalendarView, 
    AnalyticsView, 
    TaskList 
} from './components.js';
import { generateId, saveToStorage, loadFromStorage } from './utils.js';

class TaskFlowProApp {
    constructor() {
        this.state = {
            currentView: 'dashboard',
            tasks: [],
            projects: ['Personal', 'Trabajo'],
            categories: ['General', 'Urgente', 'Importante'],
            statistics: {
                totalTasks: 0,
                completedTasks: 0,
                todayTasks: 0,
                completionRate: 0
            },
            settings: {
                theme: 'light',
                notifications: true
            }
        };
        
        this.init();
    }

    init() {
        this.loadData();
        this.updateStatistics();
        this.setupEventListeners();
        this.render();
    }

    loadData() {
        this.state.tasks = loadFromStorage('taskflow_tasks', []);
        this.state.projects = loadFromStorage('taskflow_projects', ['Personal', 'Trabajo']);
        this.state.settings = loadFromStorage('taskflow_settings', {
            theme: 'light',
            notifications: true
        });
        
        // Añadir tareas de ejemplo si no hay datos
        if (this.state.tasks.length === 0) {
            this.state.tasks = [
                {
                    id: generateId(),
                    text: 'Bienvenido a TaskFlow Pro',
                    description: 'Esta es tu primera tarea de ejemplo',
                    project: 'Personal',
                    category: 'General',
                    priority: 'medium',
                    completed: false,
                    createdAt: new Date().toISOString(),
                    dueDate: null
                },
                {
                    id: generateId(),
                    text: 'Explorar las funcionalidades',
                    description: 'Familiarízate con todas las opciones disponibles',
                    project: 'Personal',
                    category: 'Importante',
                    priority: 'high',
                    completed: false,
                    createdAt: new Date().toISOString(),
                    dueDate: null
                }
            ];
            this.saveData();
        }
    }

    saveData() {
        saveToStorage('taskflow_tasks', this.state.tasks);
        saveToStorage('taskflow_projects', this.state.projects);
        saveToStorage('taskflow_settings', this.state.settings);
    }

    updateStatistics() {
        const totalTasks = this.state.tasks.length;
        const completedTasks = this.state.tasks.filter(task => task.completed).length;
        const todayTasks = this.state.tasks.filter(task => {
            const today = new Date().toDateString();
            const taskDate = new Date(task.createdAt).toDateString();
            return today === taskDate;
        }).length;

        this.state.statistics = {
            totalTasks,
            completedTasks,
            todayTasks,
            completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
        };
    }

    setupEventListeners() {
        // Navigation
        document.querySelectorAll('[data-view]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const view = e.target.closest('[data-view]').dataset.view;
                this.switchView(view);
            });
        });

        // Theme toggle
        const themeToggle = document.getElementById('themeToggle');
        if (themeToggle) {
            themeToggle.addEventListener('click', () => this.toggleTheme());
        }

        // Settings button
        const settingsBtn = document.getElementById('settingsBtn');
        if (settingsBtn) {
            settingsBtn.addEventListener('click', () => this.openSettings());
        }

        // Add task button
        const addTaskBtn = document.getElementById('addTaskBtn');
        if (addTaskBtn) {
            addTaskBtn.addEventListener('click', () => this.openTaskModal());
        }

        // Task form
        document.addEventListener('submit', (e) => {
            if (e.target.id === 'taskForm') {
                e.preventDefault();
                this.addTask(e.target);
            }
        });
    }

    switchView(viewName) {
        this.state.currentView = viewName;
        
        // Update navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        document.querySelector(`[data-view="${viewName}"]`).classList.add('active');
        
        // Update breadcrumb
        const breadcrumb = document.getElementById('currentView');
        if (breadcrumb) {
            breadcrumb.textContent = this.getViewTitle(viewName);
        }
        
        this.render();
    }

    getViewTitle(viewName) {
        const titles = {
            dashboard: 'Dashboard',
            tasks: 'Mis Tareas',
            calendar: 'Calendario',
            analytics: 'Analíticas'
        };
        return titles[viewName] || 'TaskFlow Pro';
    }

    render() {
        const contentContainer = document.getElementById('contentContainer');
        if (!contentContainer) return;

        let content = '';
        
        switch (this.state.currentView) {
            case 'dashboard':
                content = DashboardView(this.state);
                break;
            case 'tasks':
                content = TasksView(this.state);
                break;
            case 'calendar':
                content = CalendarView(this.state);
                break;
            case 'analytics':
                content = AnalyticsView(this.state);
                break;
            default:
                content = DashboardView(this.state);
        }

        contentContainer.innerHTML = content;
        this.bindDynamicEvents();
    }

    bindDynamicEvents() {
        // Task form after render
        const taskForm = document.getElementById('taskForm');
        if (taskForm) {
            taskForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addTask(e.target);
            });
        }
    }

    addTask(form) {
        const formData = new FormData(form);
        const taskText = formData.get('taskText') || document.getElementById('taskText').value;
        const project = formData.get('project') || document.getElementById('projectSelect')?.value || 'Personal';
        
        if (!taskText.trim()) return;

        const newTask = {
            id: generateId(),
            text: taskText.trim(),
            description: '',
            project: project,
            category: 'General',
            priority: 'medium',
            completed: false,
            createdAt: new Date().toISOString(),
            dueDate: null
        };

        this.state.tasks.unshift(newTask);
        this.updateStatistics();
        this.saveData();
        form.reset();
        this.render();
    }

    toggleTask(taskId) {
        const task = this.state.tasks.find(t => t.id === taskId);
        if (task) {
            task.completed = !task.completed;
            this.updateStatistics();
            this.saveData();
            this.render();
        }
    }

    deleteTask(taskId) {
        if (confirm('¿Estás seguro de que quieres eliminar esta tarea?')) {
            this.state.tasks = this.state.tasks.filter(t => t.id !== taskId);
            this.updateStatistics();
            this.saveData();
            this.render();
        }
    }

    toggleTheme() {
        const currentTheme = this.state.settings.theme;
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        
        this.state.settings.theme = newTheme;
        document.documentElement.setAttribute('data-theme', newTheme);
        
        const themeIcon = document.querySelector('#themeToggle i');
        if (themeIcon) {
            themeIcon.className = newTheme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
        }
        
        this.saveData();
    }

    openSettings() {
        const modal = document.getElementById('settingsModal');
        if (modal) {
            modal.classList.add('active');
        }
    }

    openTaskModal() {
        const modal = document.getElementById('taskModal');
        if (modal) {
            modal.classList.add('active');
        }
    }

    // Global methods for onclick handlers
    toggleTaskCompletion(taskId) {
        this.toggleTask(taskId);
    }

    editTask(taskId) {
        console.log('Edit task:', taskId);
        // TODO: Implement edit functionality
    }

    deleteTask(taskId) {
        this.deleteTask(taskId);
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.TaskFlowPro = new TaskFlowProApp();
});