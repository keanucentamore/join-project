import { Subtask } from './subtask';

/** Status of a task, which is also the board column it is shown in. */
export type TaskStatus = 'todo' | 'in-progress' | 'await-feedback' | 'done';

/** How important a task is. */
export type TaskPriority = 'urgent' | 'medium' | 'low';

/** Kind of work a task stands for. */
export type TaskCategory = 'technical-task' | 'user-story';

/** Describes one task as the app uses it. */
export interface Task {
    /** Unique number that the database gives the task. */
    id: number;
    /** Short name of the task. */
    title: string;
    /** Optional longer text about the task, empty if not set. */
    description: string;
    /** Date the task has to be finished, as YYYY-MM-DD. */
    dueDate: string;
    /** How important the task is. */
    priority: TaskPriority;
    /** Whether the task is a technical task or a user story. */
    category: TaskCategory;
    /** Column the task is shown in. */
    status: TaskStatus;
    /** Ids of the contacts the task is assigned to. */
    assignedTo: number[];
    /** Small steps of the task, empty if there are none. */
    subtasks: Subtask[];
}
