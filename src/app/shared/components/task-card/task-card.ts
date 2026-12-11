import { Component, computed, inject, input } from '@angular/core';
import { Contact } from '../../../interfaces/contact';
import { Task } from '../../../interfaces/task';
import { ContactService } from '../../services/contact.service';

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

    /** Returns the readable label for the category of the task. */
    getCategoryLabel(): string {
        return this.task().category == 'user-story' ? 'User Story' : 'Technical Task';
    }

    /** Returns the path of the icon that shows the priority of the task. */
    getPriorityIcon(): string {
        return `assets/icons/priority-${this.task().priority}.svg`;
    }
}
