import { Service, inject, signal } from '@angular/core';
import { Subtask } from '../../interfaces/subtask';
import { Task, TaskCategory, TaskPriority, TaskStatus } from '../../interfaces/task';
import { SupabaseService } from './supabase.service';

/** One row of the tasks table with the column names of the database. */
interface TaskRow {
    id: number;
    title: string;
    description: string;
    due_date: string;
    priority: TaskPriority;
    category: TaskCategory;
    status: TaskStatus;
    assigned_to: number[];
    subtasks: Subtask[];
}

/** Reads and writes tasks in Supabase. */
@Service()
export class TaskService {
    private supabaseService = inject(SupabaseService);

    /** All tasks that the app currently shows. */
    tasks = signal<Task[]>([]);

    /** Tells whether a request is running or the last request has failed. */
    status = signal<'idle' | 'loading' | 'error'>('idle');

    /** Loads the tasks as soon as the service is created. */
    constructor() {
        this.loadTasks();
    }

    /** Loads all tasks from Supabase and stores them in the tasks signal. */
    async loadTasks() {
        this.status.set('loading');
        const { data, error } = await this.supabaseService.client.from('tasks').select('*');
        if (error) {
            this.status.set('error');
            return;
        }
        this.tasks.set(data.map((row: TaskRow) => this.toTask(row)));
        this.status.set('idle');
    }

    /** Turns a row of the tasks table into a task with camelCase names. */
    private toTask(row: TaskRow): Task {
        return {
            id: row.id,
            title: row.title,
            description: row.description,
            dueDate: row.due_date,
            priority: row.priority,
            category: row.category,
            status: row.status,
            assignedTo: row.assigned_to,
            subtasks: row.subtasks,
        };
    }
}
