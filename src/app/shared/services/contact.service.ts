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

    /** Avatar colors from the Figma design that new contacts get in turn. */
    private avatarColors = [
        '#ff7a00',
        '#ff5eb3',
        '#6e52ff',
        '#9327ff',
        '#00bee8',
        '#1fd7c1',
        '#ff745e',
        '#ffa35e',
        '#fc71ff',
        '#ffc701',
        '#0038ff',
        '#c3ff2b',
        '#ffe62b',
        '#ff4646',
        '#ffbb2b',
    ];

    /** Loads the contacts and listens for changes as soon as the service is created. */
    constructor() {
        this.loadContacts();
        this.subscribeToChanges();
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
            .insert({ name: name, email: email, phone: phone, color: this.getNextColor() });
        if (error) {
            this.status.set('error');
            return;
        }
        await this.loadContacts();
    }

    /** Saves the changed data of a contact in Supabase and reloads the contacts. */
    async updateContact(id: number, name: string, email: string, phone: string) {
        this.status.set('loading');
        const { error } = await this.supabaseService.client
            .from('contacts')
            .update({ name: name, email: email, phone: phone })
            .eq('id', id);
        if (error) {
            this.status.set('error');
            return;
        }
        await this.loadContacts();
    }

    /** Deletes a contact in Supabase and reloads the contacts. */
    async deleteContact(id: number) {
        this.status.set('loading');
        const { error } = await this.supabaseService.client.from('contacts').delete().eq('id', id);
        if (error) {
            this.status.set('error');
            return;
        }
        await this.loadContacts();
    }

    /** Returns the uppercase first letters of the first and last name, e.g. "AM". */
    getInitials(name: string): string {
        const nameParts = name.trim().split(' ');
        const firstInitial = nameParts[0].charAt(0);
        const lastInitial = nameParts.length > 1 ? nameParts[nameParts.length - 1].charAt(0) : '';
        return (firstInitial + lastInitial).toUpperCase();
    }

    /** Reloads the contacts whenever a contact is added, changed or deleted in Supabase. */
    private subscribeToChanges() {
        this.supabaseService.client
            .channel('contacts-changes')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'contacts' }, () => {
                this.loadContacts();
            })
            .subscribe();
    }

    /** Returns the avatar color for the next new contact. */
    private getNextColor() {
        const index = this.contacts().length % this.avatarColors.length;
        return this.avatarColors[index];
    }
}
