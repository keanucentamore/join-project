import { Component, computed, input, output } from '@angular/core';
import { Task, TaskStatus } from '../../../interfaces/task';

/** Small popup on mobile that moves a task to another board column. */
@Component({
    imports: [],
    selector: 'app-task-move-menu',
    styleUrl: './task-move-menu.scss',
    templateUrl: './task-move-menu.html',
})
export class TaskMoveMenu {
    /** The task that should be moved. */
    task = input.required<Task>();

    /** All board columns with their status and heading. */
    columns = input.required<{ status: TaskStatus; title: string }[]>();

    /** Sends the status of the column the user picked. */
    moved = output<TaskStatus>();

    /** Tells the board that the menu should close without moving the task. */
    closed = output<void>();

    /** All columns except the one the task is already in. */
    targetColumns = computed(() =>
        this.columns().filter((column) => column.status != this.task().status),
    );
}
