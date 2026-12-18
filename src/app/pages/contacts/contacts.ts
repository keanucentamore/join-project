import { Component, computed, inject, signal } from '@angular/core';
import { ContactService } from '../../shared/services/contact.service';
import { ContactForm } from './contact-form/contact-form';
import { Contact } from '../../interfaces/contact';
import { ContactGroup } from './contact-group';
import { AuthService } from '../../shared/services/auth.service';

/** Page with the contact list and the details of one contact. */
@Component({
    imports: [ContactForm],
    selector: 'app-contacts',
    styleUrl: './contacts.scss',
    templateUrl: './contacts.html',
})
export class Contacts {
    contactService = inject(ContactService);

    authService = inject(AuthService);

    /** All contacts that the contact service loaded from Supabase. */
    contacts = this.contactService.contacts;

    /** Loading state of the contacts, used for messages in the list. */
    status = this.contactService.status;

    /** Contacts sorted alphabetically by name. */
    sortedContacts = computed(() =>
        [...this.contacts()].sort((a, b) => a.name.localeCompare(b.name, 'de')),
    );

    /** Sorted contacts, grouped by the first letter of their name. */
    contactGroups = computed(() => this.groupByFirstLetter(this.sortedContacts()));

    /** Id of the contact in the detail view, or null if none is selected. */
    selectedContactId = signal<number | null>(null);

    /** The contact that is currently shown in the detail view. */
    selectedContact = computed(() =>
        this.contacts().find((contact) => contact.id == this.selectedContactId()),
    );

    /** True if the contact belongs to the account that is logged in. */
    isOwnContact(contact: Contact): boolean {
        return contact.userId != null && contact.userId == this.authService.user()?.id;
    }

    /** True if the selected contact belongs to the logged in user and cannot be deleted. */
    isSelectedOwn = computed(() => {
        const contact = this.selectedContact();
        return contact != undefined && this.isOwnContact(contact);
    });

    /** Selected contact as a list, so the details slide in again on every contact change. */
    selectedContactAsList = computed(() => {
        const contact = this.selectedContact();
        return contact ? [contact] : [];
    });

    /** Shows the details of the clicked contact. */
    selectContact(id: number) {
        this.selectedContactId.set(id);
    }

    /** Closes the detail view and shows the contact list again (mobile only). */
    closeDetail() {
        this.selectedContactId.set(null);
        this.closeOptionsMenu();
    }

    /** True while the options menu with edit and delete is open (mobile only). */
    isOptionsMenuOpen = signal(false);

    /** Opens the options menu of the selected contact (mobile only). */
    openOptionsMenu() {
        this.isOptionsMenuOpen.set(true);
    }

    /** Closes the options menu of the selected contact (mobile only). */
    closeOptionsMenu() {
        this.isOptionsMenuOpen.set(false);
    }

    /** Splits sorted contacts into groups with the same first letter. */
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

    /** Mode of the contact form, or null while the form is closed. */
    formMode = signal<'add' | 'edit' | null>(null);

    /** Text of the toast message, empty while no toast is shown. */
    toastMessage = signal('');

    /** Timer that hides the toast, kept to restart it when a new toast appears. */
    private toastTimer?: ReturnType<typeof setTimeout>;

    /** Opens the empty form to add a new contact. */
    openAddForm() {
        this.formMode.set('add');
    }

    /** Opens the form to edit the selected contact. */
    openEditForm() {
        this.formMode.set('edit');
    }

    /** Closes the contact form. */
    closeForm() {
        this.formMode.set(null);
    }

    /** Shows a short success message for three seconds. */
    showToast(message: string) {
        clearTimeout(this.toastTimer);
        this.toastMessage.set(message);
        this.toastTimer = setTimeout(() => this.toastMessage.set(''), 3000);
    }

    /** Deletes the selected contact in Supabase, closes the form and shows a toast. */
    async deleteSelectedContact() {
        if (this.isSelectedOwn()) {
            return;
        }
        const id = this.selectedContactId();
        if (id == null) {
            return;
        }
        await this.contactService.deleteContact(id);
        if (this.contactService.status() == 'error') {
            this.showToast('The contact could not be deleted');
            return;
        }
        this.selectedContactId.set(null);
        this.closeForm();
        this.showToast('Contact successfully deleted');
    }
}
