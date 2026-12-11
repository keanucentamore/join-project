import { Component, computed, input, output } from '@angular/core';
import { Task } from '../../../interfaces/task';
import { getCategoryLabel } from '../../../shared/utils/task-labels';

/** Overlay that shows all details of one task. */
@Component({
    imports: [],
    selector: 'app-task-detail',
    styleUrl: './task-detail.scss',
    templateUrl: './task-detail.html',
})
export class TaskDetail {
    /** The task whose details are shown. */
    task = input.required<Task>();

    /** Tells the board that the overlay should close. */
    closed = output<void>();

    /** Readable label of the task category. */
    categoryLabel = computed(() => getCategoryLabel(this.task().category));
}
