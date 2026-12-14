import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TaskPriority } from '../../../interfaces/task';

/** Form for creating a task, used on the add-task page. */
@Component({
    imports: [FormsModule],
    selector: 'app-task-form',
    styleUrl: './task-form.scss',
    templateUrl: './task-form.html',
})
export class TaskForm {
    /** The three priority buttons in the order they are shown, each with its label. */
    priorities: { value: TaskPriority; label: string }[] = [
        { value: 'urgent', label: 'Urgent' },
        { value: 'medium', label: 'Medium' },
        { value: 'low', label: 'Low' },
    ];

    /** Values the user enters in the form, medium is the preselected priority. */
    formData = {
        title: '',
        description: '',
        dueDate: '',
        priority: 'medium' as TaskPriority,
    };

    /** Selects the priority of the clicked button. */
    setPriority(priority: TaskPriority) {
        this.formData.priority = priority;
    }
}
