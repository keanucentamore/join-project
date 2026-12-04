import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { Contact } from '../../../interfaces/contact';
import { ContactService } from '../../../shared/services/contact.service';
import { FormsModule } from '@angular/forms';

/** Names of the three input fields of the contact form. */
type ContactFormField = 'name' | 'email' | 'phone';

/** Overlay with the form to add a new contact or edit an existing one. */
@Component({
    imports: [FormsModule],
    selector: 'app-contact-form',
    styleUrl: './contact-form.scss',
    templateUrl: './contact-form.html',
})
export class ContactForm implements OnInit {
    contactService = inject(ContactService);

    /** Decides whether the form adds a new contact or edits an existing one. */
    mode = input<'add' | 'edit'>('add');

    /** Contact that is edited, only set in edit mode. */
    contact = input<Contact>();

    /** Values that the user types into the three input fields. */
    formData = {
        name: '',
        email: '',
        phone: '',
    };

    /** Error message of each field, empty while the field is valid. */
    errors = signal({
        name: '',
        email: '',
        phone: '',
    });

    /** Message shown when Supabase could not save the contact. */
    saveError = signal('');

    /** True while the contact is being saved, disables the save button. */
    isSaving = signal(false);

    /** First and last name: at least two words, only letters, hyphens and apostrophes. */
    private namePattern = /^[a-zA-ZÀ-ÖØ-öø-ÿ'-]+(\s+[a-zA-ZÀ-ÖØ-öø-ÿ'-]+)+$/;

    /** Email address with text before and after the @ and a domain ending like .de. */
    private emailPattern = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

    /** Phone number: optional + at the start, then at least six digits, spaces allowed. */
    private phonePattern = /^\+?\d[\d ]{5,}$/;

    /** Tells the contacts page that the overlay should close. */
    closed = output();

    /** Tells the contacts page which success message it should show. */
    saved = output<string>();

    /** Tells the contacts page that the edited contact should be deleted. */
    deleted = output();

    /** Fills the fields with the data of the edited contact when the form opens. */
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

    /** Checks one field and stores its error message in the errors signal. */
    validateField(field: ContactFormField) {
        const message = this.getErrorMessage(field);
        this.errors.update((errors) => ({ ...errors, [field]: message }));
    }

    /** Checks all fields and returns true if the whole form is valid. */
    validateAll(): boolean {
        this.validateField('name');
        this.validateField('email');
        this.validateField('phone');
        const errors = this.errors();
        return errors.name == '' && errors.email == '' && errors.phone == '';
    }

    /** Checks a field again while typing, but only if it already shows an error. */
    revalidateField(field: ContactFormField) {
        if (this.errors()[field]) {
            this.validateField(field);
        }
    }

    /** Validates the form, saves the contact in Supabase and closes the overlay on success. */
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


    /** Returns the error message for one field, or an empty string if the value is valid. */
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