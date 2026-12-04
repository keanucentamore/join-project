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

    /** First and last name: at least two words, only letters, hyphens and apostrophes. */
    private namePattern = /^[a-zA-ZÀ-ÖØ-öø-ÿ'-]+(\s+[a-zA-ZÀ-ÖØ-öø-ÿ'-]+)+$/;

    /** Email address with text before and after the @ and a domain ending like .de. */
    private emailPattern = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

    /** Phone number: optional + at the start, then at least six digits, spaces allowed. */
    private phonePattern = /^\+?\d[\d ]{5,}$/;

    /** Tells the contacts page that the overlay should close. */
    closed = output();
}