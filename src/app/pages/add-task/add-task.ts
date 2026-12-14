import { Component } from '@angular/core';
import { TaskForm } from '../../shared/components/task-form/task-form';

/** Page for creating a new task. */
@Component({
    imports: [TaskForm],
    selector: 'app-add-task',
    styleUrl: './add-task.scss',
    templateUrl: './add-task.html',
})
export class AddTask {}
