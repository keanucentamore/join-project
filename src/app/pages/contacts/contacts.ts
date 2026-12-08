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

    /** Id des Kontakts in der Detailansicht, oder null, wenn keiner ausgewählt ist. */
    selectedContactId = signal<number | null>(null);

    /** Der Kontakt, der gerade in der Detailansicht gezeigt wird. */
    selectedContact = computed(() =>
        this.contacts().find((contact) => contact.id == this.selectedContactId()),
    );

    /** Ausgewählter Kontakt als Liste, damit die Details bei jedem Kontaktwechsel neu einfahren. */
    selectedContactAsList = computed(() => {
        const contact = this.selectedContact();
        return contact ? [contact] : [];
    });

    /** Zeigt die Details des angeklickten Kontakts. */
    selectContact(id: number) {
        this.selectedContactId.set(id);
    }

    /** Schließt die Detailansicht und zeigt wieder die Kontaktliste (nur am Handy). */
    closeDetail() {
        this.selectedContactId.set(null);
        this.closeOptionsMenu();
    }

    /** True, solange das Optionsmenü mit Bearbeiten und Löschen offen ist (nur am Handy). */
    isOptionsMenuOpen = signal(false);

    /** Öffnet das Optionsmenü des ausgewählten Kontakts (nur am Handy). */
    openOptionsMenu() {
        this.isOptionsMenuOpen.set(true);
    }

    /** Schließt das Optionsmenü des ausgewählten Kontakts (nur am Handy). */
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

    /** Löscht den ausgewählten Kontakt in Supabase, schließt das Formular und zeigt einen Toast. */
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
