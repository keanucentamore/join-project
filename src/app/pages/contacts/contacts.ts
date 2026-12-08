import { Component, computed, inject, signal } from '@angular/core';
import { ContactService } from '../../shared/services/contact.service';
import { ContactForm } from './contact-form/contact-form';
import { Contact } from '../../interfaces/contact';
import { ContactGroup } from './contact-group';

/** Seite mit der Kontaktliste und den Details eines Kontakts. */
@Component({
    imports: [ContactForm],
    selector: 'app-contacts',
    styleUrl: './contacts.scss',
    templateUrl: './contacts.html',
})
export class Contacts {
    contactService = inject(ContactService);

    /** Alle Kontakte, die der Contact-Service aus Supabase geladen hat. */
    contacts = this.contactService.contacts;

    /** Ladezustand der Kontakte, für Rückmeldungen in der Liste. */
    status = this.contactService.status;

    /** Kontakte alphabetisch nach Namen sortiert. */
    sortedContacts = computed(() =>
        [...this.contacts()].sort((a, b) => a.name.localeCompare(b.name, 'de')),
    );

    /** Sortierte Kontakte, gruppiert nach dem Anfangsbuchstaben ihres Namens. */
    contactGroups = computed(() => this.groupByFirstLetter(this.sortedContacts()));

    /** Id of the contact shown in the detail view, or null if none is selected. */
    selectedContactId = signal<number | null>(null);

    /** Der Kontakt, der gerade in der Detailansicht gezeigt wird. */
    selectedContact = computed(() =>
        this.contacts().find((contact) => contact.id == this.selectedContactId()),
    );

    /** Zeigt die Details des angeklickten Kontakts. */
    selectContact(id: number) {
        this.selectedContactId.set(id);
    }

    /** Closes the detail view and shows the contact list again (used on mobile). */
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

    /** Teilt sortierte Kontakte in Gruppen mit gleichem Anfangsbuchstaben auf. */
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

    /** Modus des Kontaktformulars, oder null, solange das Formular geschlossen ist. */
    formMode = signal<'add' | 'edit' | null>(null);

    /** Text der Toast-Meldung, leer solange kein Toast zu sehen ist. */
    toastMessage = signal('');

    /** Timer, der den Toast ausblendet; wird gemerkt, um ihn bei einem neuen Toast neu zu starten. */
    private toastTimer?: ReturnType<typeof setTimeout>;

    /** Öffnet das leere Formular, um einen neuen Kontakt anzulegen. */
    openAddForm() {
        this.formMode.set('add');
    }

    /** Öffnet das Formular, um den ausgewählten Kontakt zu bearbeiten. */
    openEditForm() {
        this.formMode.set('edit');
    }

    /** Schließt das Kontaktformular. */
    closeForm() {
        this.formMode.set(null);
    }

    /** Zeigt drei Sekunden lang eine kurze Erfolgsmeldung. */
    showToast(message: string) {
        clearTimeout(this.toastTimer);
        this.toastMessage.set(message);
        this.toastTimer = setTimeout(() => this.toastMessage.set(''), 3000);
    }

    /** Deletes the selected contact in Supabase, closes the form and shows a toast. */
    async deleteSelectedContact() {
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
