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
    /** The three priority buttons in the order they are shown, each with its label and icon. */
    priorities: { value: TaskPriority; label: string; icon: string }[] = [
        { value: 'urgent', label: 'Urgent', icon: 'assets/icons/priority-urgent.svg' },
        { value: 'medium', label: 'Medium', icon: 'assets/icons/priority-medium.svg' },
        { value: 'low', label: 'Low', icon: 'assets/icons/priority-low.svg' },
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
