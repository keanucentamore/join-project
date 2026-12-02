import { Service, inject, signal } from '@angular/core';
import { Contact } from '../../interfaces/contact';
import { SupabaseService } from './supabase.service';

/** Reads and writes contacts in Supabase. */
@Service()
export class ContactService {
    private supabaseService = inject(SupabaseService);

    /** All contacts that the app currently shows. */
    contacts = signal<Contact[]>([]);

    /** Tells whether a request is running or the last request has failed. */
    status = signal<'idle' | 'loading' | 'error'>('idle');

    /** Loads the contacts as soon as the service is created. */
    constructor() {
        this.loadContacts();
    }

    /** Loads all contacts from Supabase and stores them in the contacts signal. */
    async loadContacts() {
        this.status.set('loading');
        const { data, error } = await this.supabaseService.client.from('contacts').select('*');
        if (error) {
            this.status.set('error');
            return;
        }
        this.contacts.set(data);
        this.status.set('idle');
    }

    /** Saves a new contact in Supabase and reloads the contacts. */
    async addContact(name: string, email: string, phone: string) {
        this.status.set('loading');
        const { error } = await this.supabaseService.client
            .from('contacts')
            .insert({ name: name, email: email, phone: phone });
        if (error) {
            this.status.set('error');
            return;
        }
        await this.loadContacts();
    }
}
