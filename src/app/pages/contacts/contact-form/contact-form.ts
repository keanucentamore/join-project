import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { Contact } from '../../../interfaces/contact';
import { ContactService } from '../../../shared/services/contact.service';
import { FormsModule } from '@angular/forms';

/** Namen der drei Eingabefelder des Kontaktformulars. */
type ContactFormField = 'name' | 'email' | 'phone';

/** Overlay mit dem Formular, um einen neuen Kontakt anzulegen oder einen bestehenden zu bearbeiten. */
@Component({
    imports: [FormsModule],
    selector: 'app-contact-form',
    styleUrl: './contact-form.scss',
    templateUrl: './contact-form.html',
})
export class ContactForm implements OnInit {
    contactService = inject(ContactService);

    /** Legt fest, ob das Formular einen neuen Kontakt anlegt oder einen bestehenden bearbeitet. */
    mode = input<'add' | 'edit'>('add');

    /** Kontakt, der bearbeitet wird, nur im Bearbeiten-Modus gesetzt. */
    contact = input<Contact>();

    /** Werte, die der User in die drei Eingabefelder tippt. */
    formData = {
        name: '',
        email: '',
        phone: '',
    };

    /** Fehlermeldung jedes Felds, leer solange das Feld gültig ist. */
    errors = signal({
        name: '',
        email: '',
        phone: '',
    });

    /** Meldung, die erscheint, wenn Supabase den Kontakt nicht speichern konnte. */
    saveError = signal('');

    /** True, während der Kontakt gespeichert wird, sperrt den Speichern-Button. */
    isSaving = signal(false);

    /** Vor- und Nachname: mindestens zwei Wörter, nur Buchstaben, Bindestriche und Apostrophe. */
    private namePattern = /^[a-zA-ZÀ-ÖØ-öø-ÿ'-]+(\s+[a-zA-ZÀ-ÖØ-öø-ÿ'-]+)+$/;

    /** E-Mail-Adresse mit Text vor und nach dem @ und einer Domain-Endung wie .de. */
    private emailPattern = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

    /** Telefonnummer: optional + am Anfang, dann mindestens sechs Ziffern, Leerzeichen erlaubt. */
    private phonePattern = /^\+?\d[\d ]{5,}$/;

    /** Meldet der Kontaktseite, dass das Overlay schließen soll. */
    closed = output();

    /** Meldet der Kontaktseite, welche Erfolgsmeldung sie zeigen soll. */
    saved = output<string>();

    /** Meldet der Kontaktseite, dass der bearbeitete Kontakt gelöscht werden soll. */
    deleted = output();

    /** Füllt beim Öffnen die Felder mit den Daten des bearbeiteten Kontakts. */
    ngOnInit() {
        const editedContact = this.contact();
        if (this.mode() == 'edit' && editedContact) {
            this.formData = {
                name: editedContact.name,
                email: editedContact.email,
                phone: editedContact.phone,
            };
        }
    }

    /** Prüft ein Feld und speichert seine Fehlermeldung im errors-Signal. */
    validateField(field: ContactFormField) {
        const message = this.getErrorMessage(field);
        this.errors.update((errors) => ({ ...errors, [field]: message }));
    }

    /** Prüft alle Felder und gibt true zurück, wenn das ganze Formular gültig ist. */
    validateAll(): boolean {
        this.validateField('name');
        this.validateField('email');
        this.validateField('phone');
        const errors = this.errors();
        return errors.name == '' && errors.email == '' && errors.phone == '';
    }

    /** Prüft ein Feld beim Tippen erneut, aber nur wenn es schon einen Fehler zeigt. */
    revalidateField(field: ContactFormField) {
        if (this.errors()[field]) {
            this.validateField(field);
        }
    }

    /** Prüft das Formular, speichert den Kontakt in Supabase und schließt bei Erfolg das Overlay. */
    async onSubmit() {
        if (this.isSaving()) {
            return;
        }
        if (!this.validateAll()) {
            return;
        }
        this.saveError.set('');
        const name = this.formData.name.trim();
        const email = this.formData.email.trim();
        const phone = this.formData.phone.trim();
        const editedContact = this.contact();
        this.isSaving.set(true);
        if (this.mode() == 'edit' && editedContact) {
            await this.contactService.updateContact(editedContact.id, name, email, phone);
        } else {
            await this.contactService.addContact(name, email, phone);
        }
        this.isSaving.set(false);
        if (this.contactService.status() == 'error') {
            this.saveError.set('The contact could not be saved. Please try again.');
            return;
        }
        const message = this.mode() == 'add' ? 'Contact successfully created' : 'Contact successfully updated';
        this.saved.emit(message);
        this.closed.emit();
    }


    /** Gibt die Fehlermeldung für ein Feld zurück, oder einen leeren Text, wenn der Wert gültig ist. */
    private getErrorMessage(field: ContactFormField): string {
        const value = this.formData[field].trim();
        if (value == '') {
            return 'This field is required';
        }
        if (field == 'name' && !this.namePattern.test(value)) {
            return 'Please enter first and last name without numbers';
        }
        if (field == 'email' && !this.emailPattern.test(value)) {
            return 'Please enter a valid email address';
        }
        if (field == 'phone' && !this.phonePattern.test(value)) {
            return 'Please enter only numbers, optionally starting with +';
        }
        return '';
    }
}