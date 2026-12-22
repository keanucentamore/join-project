import { Service, effect, inject, signal } from '@angular/core';
import { Subtask } from '../../interfaces/subtask';
import { Task, TaskCategory, TaskPriority, TaskStatus } from '../../interfaces/task';
import { AuthService } from './auth.service';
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

    /** Knows whether somebody is logged in. */
    private authService = inject(AuthService);

    /** All tasks that the app currently shows. */
    tasks = signal<Task[]>([]);

    /** Tells whether a request is running or the last request has failed. */
    status = signal<'idle' | 'loading' | 'error'>('idle');

    /** Loads the tasks after every login and removes them after a logout. */
    constructor() {
        effect(() => {
            if (this.authService.userId()) {
                this.loadTasks();
            } else {
                this.tasks.set([]);
            }
        });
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

    /** Saves a new task in Supabase, which assigns its id, and reloads the tasks. */
    async addTask(task: Task) {
        this.status.set('loading');
        const { error } = await this.supabaseService.client.from('tasks').insert(this.toRow(task));
        if (error) {
            this.status.set('error');
            return;
        }
        await this.loadTasks();
    }

    /** Saves the changed data of a task in Supabase and reloads the tasks. */
    async updateTask(task: Task) {
        this.status.set('loading');
        const { error } = await this.supabaseService.client
            .from('tasks')
            .update(this.toRow(task))
            .eq('id', task.id);
        if (error) {
            this.status.set('error');
            return;
        }
        await this.loadTasks();
    }

    /** Moves a task to another board column, saves the new status and tells whether it worked. */
    async updateTaskStatus(id: number, status: TaskStatus): Promise<boolean> {
        const previousTasks = this.tasks();
        this.tasks.update((tasks) => tasks.map((t) => (t.id == id ? { ...t, status: status } : t)));
        const { error } = await this.supabaseService.client
            .from('tasks')
            .update({ status: status })
            .eq('id', id);
        if (error) {
            this.tasks.set(previousTasks);
            this.status.set('error');
            return false;
        }
        return true;
    }

    /** Deletes a task in Supabase and reloads the tasks. */
    async deleteTask(id: number) {
        this.status.set('loading');
        const { error } = await this.supabaseService.client.from('tasks').delete().eq('id', id);
        if (error) {
            this.status.set('error');
            return;
        }
        await this.loadTasks();
    }

    /** Turns a task into a row for the tasks table, without the id. */
    private toRow(task: Task) {
        return {
            title: task.title,
            description: task.description,
            due_date: task.dueDate,
            priority: task.priority,
            category: task.category,
            status: task.status,
            assigned_to: task.assignedTo,
            subtasks: task.subtasks,
        };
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
