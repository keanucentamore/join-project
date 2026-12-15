import { Component, input } from '@angular/core';

/** Message that appears after the task form has tried to save a task. */
@Component({
    imports: [],
    selector: 'app-task-form-toast',
    styleUrl: './task-form-toast.scss',
    templateUrl: './task-form-toast.html',
})
export class TaskFormToast {
    /** Decides whether the toast reports a new task, a changed task or a failed save. */
    type = input<'saved' | 'updated' | 'error'>('saved');
}
