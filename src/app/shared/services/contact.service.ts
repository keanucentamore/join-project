import { Service, effect, inject, signal } from '@angular/core';
import { Contact } from '../../interfaces/contact';
import { AuthService } from './auth.service';
import { SupabaseService } from './supabase.service';

/** Reads and writes contacts in Supabase. */
@Service()
export class ContactService {
    private supabaseService = inject(SupabaseService);

    /** Knows whether somebody is logged in. */
    private authService = inject(AuthService);

    /** All contacts that the app currently shows. */
    contacts = signal<Contact[]>([]);

    /** Tells whether a request is running or the last request has failed. */
    status = signal<'idle' | 'loading' | 'error'>('idle');

    /** Avatar colors from Figma that new contacts get one after another. */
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

    /** Loads the contacts after every login and removes them after a logout. */
    constructor() {
        effect(() => {
            if (this.authService.userId()) {
                this.loadContacts();
            } else {
                this.contacts.set([]);
            }
        });
    }

    /** Loads all contacts from Supabase and stores them in the contacts signal. */
    async loadContacts() {
        this.status.set('loading');
        const { data, error } = await this.supabaseService.client.from('contacts').select('*');
        if (error) {
            this.status.set('error');
            return;
        }
        this.contacts.set(data.map((row) => this.toContact(row)));
        this.status.set('idle');
    }

    /** Saves a new contact in Supabase, optionally linked to an account, and reloads the contacts. */
    async addContact(name: string, email: string, phone: string, userId: string | null = null) {
        await this.loadContacts();
        this.status.set('loading');
        const { error } = await this.supabaseService.client.from('contacts').insert({
            name: name,
            email: email,
            phone: phone,
            color: this.getNextColor(),
            user_id: userId,
        });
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

    /** Returns the capital initials of first and last name, e.g. "AM". */
    getInitials(name: string): string {
        const nameParts = name.trim().split(' ');
        const firstInitial = nameParts[0].charAt(0);
        const lastInitial = nameParts.length > 1 ? nameParts[nameParts.length - 1].charAt(0) : '';
        return (firstInitial + lastInitial).toUpperCase();
    }

    /** Turns a row from Supabase into a contact and renames user_id to userId. */
    private toContact(row: Omit<Contact, 'userId'> & { user_id: string | null }): Contact {
        const { user_id, ...contact } = row;
        return { ...contact, userId: user_id };
    }

    /** Returns the avatar color for the next new contact. */
    private getNextColor() {
        const index = this.contacts().length % this.avatarColors.length;
        return this.avatarColors[index];
    }
}
