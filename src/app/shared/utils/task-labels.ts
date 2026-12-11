import { TaskCategory, TaskPriority } from '../../interfaces/task';

/** Returns the readable label of a task category, e.g. "User Story". */
export function getCategoryLabel(category: TaskCategory): string {
    return category == 'user-story' ? 'User Story' : 'Technical Task';
}

/** Returns the readable label of a priority, e.g. "Medium". */
export function getPriorityLabel(priority: TaskPriority): string {
    return priority.charAt(0).toUpperCase() + priority.slice(1);
}

/** Returns the path of the icon that shows a priority. */
export function getPriorityIcon(priority: TaskPriority): string {
    return `assets/icons/priority-${priority}.svg`;
}
