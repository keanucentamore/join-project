import { Component, computed, inject, signal } from '@angular/core';
import { Task, TaskStatus } from '../../interfaces/task';
import { TaskService } from '../../shared/services/task.service';
import { TaskCard } from '../../shared/components/task-card/task-card';
import { TaskDetail } from './task-detail/task-detail';

/** Kanban board that shows all tasks in four columns. */
@Component({
    imports: [TaskCard, TaskDetail],
    selector: 'app-board',
    styleUrl: './board.scss',
    templateUrl: './board.html',
})
export class Board {
    private taskService = inject(TaskService);

    /** Timer that hides the toast, kept to restart it when a new toast appears. */
    private toastTimer?: ReturnType<typeof setTimeout>;

    /** The four board columns in the order they are shown, each with its status and heading. */
    columns: { status: TaskStatus; title: string }[] = [
        { status: 'todo', title: 'To do' },
        { status: 'in-progress', title: 'In progress' },
        { status: 'await-feedback', title: 'Await feedback' },
        { status: 'done', title: 'Done' },
    ];

    /** All tasks loaded from Supabase by the task service. */
    tasks = this.taskService.tasks;

    /** Id of the task shown in the detail overlay, or null if none is open. */
    selectedTaskId = signal<number | null>(null);

    /** The task shown in the detail overlay. */
    selectedTask = computed(() => this.tasks().find((task) => task.id == this.selectedTaskId()));

    /** Text of the toast message, empty while no toast is shown. */
    toastMessage = signal('');

    /** Returns the tasks that belong in the column with the given status. */
    getTasksByStatus(status: TaskStatus): Task[] {
        return this.tasks().filter((task) => task.status == status);
    }

    /** Opens the detail overlay of the clicked task. */
    openTask(id: number) {
        this.selectedTaskId.set(id);
    }

    /** Closes the detail overlay. */
    closeTask() {
        this.selectedTaskId.set(null);
    }

    /** Deletes the task shown in the overlay, closes the overlay and shows a toast. */
    async deleteSelectedTask() {
        const id = this.selectedTaskId();
        if (id == null) {
            return;
        }
        this.closeTask();
        await this.taskService.deleteTask(id);
        if (this.taskService.status() == 'error') {
            this.showToast('The task could not be deleted');
            return;
        }
        this.showToast('Task successfully deleted');
    }

    /** Shows a toast with the given message for three seconds. */
    showToast(message: string) {
        clearTimeout(this.toastTimer);
        this.toastMessage.set(message);
        this.toastTimer = setTimeout(() => this.toastMessage.set(''), 3000);
    }
}
