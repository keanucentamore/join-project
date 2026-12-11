import { Component, computed, inject, input } from '@angular/core';
import { Contact } from '../../../interfaces/contact';
import { Task } from '../../../interfaces/task';
import { ContactService } from '../../services/contact.service';
import { getCategoryLabel, getPriorityIcon } from '../../utils/task-labels';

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

    /** Gives access to all contacts and to the initials of a name. */
    contactService = inject(ContactService);

    /** Contacts the task is assigned to, in the order they were assigned. */
    assignedContacts = computed(() => {
        const contacts = this.contactService.contacts();
        return this.task()
            .assignedTo.map((id) => contacts.find((contact) => contact.id == id))
            .filter((contact): contact is Contact => contact != undefined);
    });

    /** Readable label of the task category. */
    categoryLabel = computed(() => getCategoryLabel(this.task().category));

    /** Path of the icon that shows the priority of the task. */
    priorityIcon = computed(() => getPriorityIcon(this.task().priority));
}
