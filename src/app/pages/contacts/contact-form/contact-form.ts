import { Component, input, output } from '@angular/core';
import { Contact } from '../../../interfaces/contact';

/** Overlay with the form to add a new contact or edit an existing one. */
@Component({
    imports: [],
    selector: 'app-contact-form',
    styleUrl: './contact-form.scss',
    templateUrl: './contact-form.html',
})
export class ContactForm {
    /** Decides whether the form adds a new contact or edits an existing one. */
    mode = input<'add' | 'edit'>('add');

    /** Contact that is edited, only set in edit mode. */
    contact = input<Contact>();

    /** Tells the contacts page that the overlay should close. */
    closed = output();
}