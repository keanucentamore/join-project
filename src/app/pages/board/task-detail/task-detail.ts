import { DatePipe } from '@angular/common';
import { Component, computed, inject, input, output } from '@angular/core';
import { Task } from '../../../interfaces/task';
import { ContactService } from '../../../shared/services/contact.service';
import { TaskService } from '../../../shared/services/task.service';
import { findContacts } from '../../../shared/utils/find-contacts';
import {
    getCategoryLabel,
    getPriorityIcon,
    getPriorityLabel,
} from '../../../shared/utils/task-labels';

/** Overlay that shows all details of one task. */
@Component({
    imports: [DatePipe],
    selector: 'app-task-detail',
    styleUrl: './task-detail.scss',
    templateUrl: './task-detail.html',
})
export class TaskDetail {
    private taskService = inject(TaskService);

    /** The task whose details are shown. */
    task = input.required<Task>();

    /** Tells the board that the overlay should close. */
    closed = output<void>();

    /** Tells the board that the user wants to delete this task. */
    deleted = output<void>();

    /** Tells the board that the user wants to edit this task. */
    edited = output<void>();

    /** Gives access to all contacts and to the initials of a name. */
    contactService = inject(ContactService);

    /** Readable label of the task category. */
    categoryLabel = computed(() => getCategoryLabel(this.task().category));

    /** Readable label of the task priority, e.g. "Medium". */
    priorityLabel = computed(() => getPriorityLabel(this.task().priority));

    /** Path of the icon that shows the priority of the task. */
    priorityIcon = computed(() => getPriorityIcon(this.task().priority));

    /** Contacts the task is assigned to, in the order they were assigned. */
    assignedContacts = computed(() =>
        findContacts(this.contactService.contacts(), this.task().assignedTo),
    );

    /** Checks or unchecks the subtask at the given position and saves the task. */
    toggleSubtask(index: number) {
        const task = this.task();
        const subtasks = task.subtasks.map((subtask, position) =>
            position == index ? { ...subtask, done: !subtask.done } : subtask,
        );
        this.taskService.updateTask({ ...task, subtasks: subtasks });
    }
}
