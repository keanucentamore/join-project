import { Service, signal } from '@angular/core';
import { Contact } from '../../interfaces/contact';

/** Reads and writes contacts in Supabase. */
@Service()
export class ContactService {
    /** All contacts that the app currently shows. */
    contacts = signal<Contact[]>([]);
}
