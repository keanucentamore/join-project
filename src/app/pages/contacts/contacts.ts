import { Component, computed, inject } from '@angular/core';
import { ContactService } from '../../shared/services/contact.service';
import { MOCK_CONTACTS } from './mock-contacts';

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
}
