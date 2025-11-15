import { formatDate } from './utils.js';

export const DashboardView = (state) => {
    return `
        <div class="dashboard">
            <h2>Dashboard</h2>
            <div class="metrics">
                <div class="metric">
                    <h3>Total: ${state.statistics.totalTasks}</h3>
                </div>
                <div class="metric">
                    <h3>Completadas: ${state.statistics.completedTasks}</h3>
                </div>
            </div>
        </div>
    `;
};

export const TasksView = (state) => {
    return `
        <div class="tasks">
            <h2>Mis Tareas</h2>
            ${TaskList(state.tasks)}
        </div>
    `;
};

export const TaskList = (tasks) => {
    if (!tasks || tasks.length === 0) {
        return '<p>No hay tareas</p>';
    }

    return `
        <ul class="task-list">
            ${tasks.map(task => TaskItem(task)).join('')}
        </ul>
    `;
};

export const TaskItem = (task) => {
    return `
        <li class="task-item ${task.completed ? 'completed' : ''}">
            <input type="checkbox" 
                   ${task.completed ? 'checked' : ''}
                   onchange="window.TaskFlowPro.toggleTask('${task.id}')">
            <span class="task-text">${task.text}</span>
            <button onclick="window.TaskFlowPro.deleteTask('${task.id}')">Delete</button>
        </li>
    `;
};

export const CalendarView = () => {
    return '<div class="calendar"><h2>Calendario</h2></div>';
};

export const AnalyticsView = () => {
    return '<div class="analytics"><h2>Analíticas</h2></div>';
};