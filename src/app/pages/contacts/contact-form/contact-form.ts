import { Component, inject, input, output } from '@angular/core';
import { Contact } from '../../../interfaces/contact';
import { ContactService } from '../../../shared/services/contact.service';
import { FormsModule } from '@angular/forms';

/** Overlay with the form to add a new contact or edit an existing one. */
@Component({
    imports: [FormsModule],
    selector: 'app-contact-form',
    styleUrl: './contact-form.scss',
    templateUrl: './contact-form.html',
})
export class ContactForm {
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

    /** Tells the contacts page that the overlay should close. */
    closed = output();
}