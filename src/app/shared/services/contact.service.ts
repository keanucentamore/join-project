import { Service, inject, signal } from '@angular/core';
import { Contact } from '../../interfaces/contact';
import { SupabaseService } from './supabase.service';

/** Reads and writes contacts in Supabase. */
@Service()
export class ContactService {
    private supabaseService = inject(SupabaseService);

    /** All contacts that the app currently shows. */
    contacts = signal<Contact[]>([]);

    /** Loads the contacts as soon as the service is created. */
    constructor() {
        this.loadContacts();
    }

    /** Loads all contacts from Supabase and stores them in the contacts signal. */
    async loadContacts() {
        const { data, error } = await this.supabaseService.client.from('contacts').select('*');
        if (error) {
            return;
        }
        this.contacts.set(data);
    }
}
