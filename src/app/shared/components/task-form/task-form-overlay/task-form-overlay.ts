import { Component, input, output } from '@angular/core';
import { Task, TaskStatus } from '../../../../interfaces/task';
import { TaskForm } from '../task-form';

/** Overlay that shows the task form above the board. */
@Component({
    imports: [TaskForm],
    selector: 'app-task-form-overlay',
    styleUrl: './task-form-overlay.scss',
    templateUrl: './task-form-overlay.html',
})
export class TaskFormOverlay {
    /** Board column the new task is saved in, passed on to the task form. */
    status = input<TaskStatus>('todo');

    /** Task that is edited, passed on to the task form; null while a new task is created. */
    task = input<Task | null>(null);

    /** Tells the board that the overlay should close. */
    closed = output<void>();

    /**
     * Closes the overlay if the click hit the dark background and not the card.
     * @param event - Click on the background or on something inside the card.
     */
    closeOnBackdrop(event: Event) {
        if (event.target == event.currentTarget) {
            this.closed.emit();
        }
    }
}
