import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

/** Form for creating a task, used on the add-task page. */
@Component({
    imports: [FormsModule],
    selector: 'app-task-form',
    styleUrl: './task-form.scss',
    templateUrl: './task-form.html',
})
export class TaskForm {
    /** Values the user types into the form fields. */
    formData = {
        title: '',
        description: '',
        dueDate: '',
    };
}
