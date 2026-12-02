import { Component, computed, inject, signal } from '@angular/core';
import { ContactService } from '../../shared/services/contact.service';
import { MOCK_CONTACTS } from './mock-contacts';
import { Contact } from '../../interfaces/contact';
import { ContactGroup } from './contact-group';

/** Page that shows the contact list and the details of one contact. */
@Component({
    imports: [],
    selector: 'app-contacts',
    styleUrl: './contacts.scss',
    templateUrl: './contacts.html',
})
export class Contacts {
    private contactService = inject(ContactService);

    /** Contacts from Supabase, or the mock contacts while the table is still empty. */
    contacts = computed(() => {
        const loadedContacts = this.contactService.contacts();
        return loadedContacts.length > 0 ? loadedContacts : MOCK_CONTACTS;
    });

    /** Contacts sorted alphabetically by name. */
    sortedContacts = computed(() =>
        [...this.contacts()].sort((a, b) => a.name.localeCompare(b.name, 'de')),
    );

    /** Sorted contacts grouped by the first letter of their name. */
    contactGroups = computed(() => this.groupByFirstLetter(this.sortedContacts()));

    // NEU: ab hier
    /** Id of the contact shown in the detail view, or null if none is selected. */
    selectedContactId = signal<number | null>(null);

    /** The contact that is currently shown in the detail view. */
    selectedContact = computed(() =>
        this.contacts().find((contact) => contact.id == this.selectedContactId()),
    );

    /** Shows the details of the clicked contact. */
    selectContact(id: number) {
        this.selectedContactId.set(id);
    }
    // NEU: bis hier

    /** Splits sorted contacts into groups that share the same first letter. */
    private groupByFirstLetter(contacts: Contact[]): ContactGroup[] {
        const groups: ContactGroup[] = [];
        for (const contact of contacts) {
            const letter = contact.name.charAt(0).toUpperCase();
            const lastGroup = groups[groups.length - 1];
            if (lastGroup?.letter == letter) {
                lastGroup.contacts.push(contact);
            } else {
                groups.push({ letter: letter, contacts: [contact] });
            }
        }
        return groups;
    }

    /** Returns the uppercase first letters of the first and last name, e.g. "AM". */
    getInitials(name: string): string {
        const nameParts = name.trim().split(' ');
        const firstInitial = nameParts[0].charAt(0);
        const lastInitial = nameParts.length > 1 ? nameParts[nameParts.length - 1].charAt(0) : '';
        return (firstInitial + lastInitial).toUpperCase();
    }
}
