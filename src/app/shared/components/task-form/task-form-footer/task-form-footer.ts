import { Component, input, output } from '@angular/core';

/** Hint for the required fields and the two buttons at the end of the task form. */
@Component({
    imports: [],
    selector: 'app-task-form-footer',
    styleUrl: './task-form-footer.scss',
    templateUrl: './task-form-footer.html',
})
export class TaskFormFooter {
    /** True inside the overlay, there a cancel button replaces the clear button. */
    inOverlay = input(false);

    /** True while an existing task is edited, changes the text of the create button. */
    isEditing = input(false);

    /** True while the task is being saved, disables the create button. */
    isSaving = input(false);

    /** Tells the task form that the clear button was clicked. */
    cleared = output<void>();

    /** Tells the task form that the cancel button was clicked. */
    canceled = output<void>();
}
