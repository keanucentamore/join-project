import { Component, computed, inject, input, output } from '@angular/core';
import { Task } from '../../../interfaces/task';
import { ContactService } from '../../services/contact.service';
import { findContacts } from '../../utils/find-contacts';
import { getCategoryLabel, getPriorityIcon } from '../../utils/task-labels';

/** Highest number of contacts a card shows before a number like +2 replaces the rest. */
const MAX_VISIBLE_CONTACTS = 3;

/** Small card that shows the most important facts of one task on the board. */
@Component({
    imports: [],
    selector: 'app-task-card',
    styleUrl: './task-card.scss',
    templateUrl: './task-card.html',
})
export class TaskCard {
    /** The task this card shows. */
    task = input.required<Task>();

    /** Tells the board that the move menu of this task should open. */
    moveClicked = output<void>();

    /** Gives access to all contacts and to the initials of a name. */
    contactService = inject(ContactService);

    /** Contacts the task is assigned to, in the order they were assigned. */
    assignedContacts = computed(() =>
        findContacts(this.contactService.contacts(), this.task().assignedTo),
    );

    /** The first assigned contacts, as many as the card shows. */
    visibleContacts = computed(() => this.assignedContacts().slice(0, MAX_VISIBLE_CONTACTS));

    /** Number of assigned contacts the card does not show as a circle. */
    hiddenContactsCount = computed(
        () => this.assignedContacts().length - this.visibleContacts().length,
    );

    /** Readable label of the task category. */
    categoryLabel = computed(() => getCategoryLabel(this.task().category));

    /** Path of the icon that shows the priority of the task. */
    priorityIcon = computed(() => getPriorityIcon(this.task().priority));

    /** Number of finished subtasks of the task. */
    doneSubtasks = computed(() => this.task().subtasks.filter((subtask) => subtask.done).length);

    /** Width of the filled part of the progress bar in percent. */
    progressPercent = computed(() => {
        const total = this.task().subtasks.length;
        return total == 0 ? 0 : (this.doneSubtasks() / total) * 100;
    });

    /** Asks the board to open the move menu without also opening the task detail. */
    openMoveMenu(event: Event) {
        event.stopPropagation();
        this.moveClicked.emit();
    }
}
