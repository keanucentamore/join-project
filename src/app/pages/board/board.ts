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
}
