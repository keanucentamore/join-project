import { Service, inject, signal } from '@angular/core';
import { Contact } from '../../interfaces/contact';
import { SupabaseService } from './supabase.service';

/** Liest und speichert Kontakte in Supabase. */
@Service()
export class ContactService {
    private supabaseService = inject(SupabaseService);

    /** Alle Kontakte, die die App gerade zeigt. */
    contacts = signal<Contact[]>([]);

    /** Zeigt an, ob gerade eine Anfrage läuft oder die letzte Anfrage fehlgeschlagen ist. */
    status = signal<'idle' | 'loading' | 'error'>('idle');

    /** Avatar-Farben aus dem Figma, die neue Kontakte der Reihe nach bekommen. */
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

    /** Lädt die Kontakte, sobald der Service erstellt wird. */
    constructor() {
        this.loadContacts();
    }

    /** Lädt alle Kontakte aus Supabase und speichert sie im contacts-Signal. */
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

    /** Speichert einen neuen Kontakt in Supabase und lädt die Kontakte neu. */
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

    /** Speichert die geänderten Daten eines Kontakts in Supabase und lädt die Kontakte neu. */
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

    /** Löscht einen Kontakt in Supabase und lädt die Kontakte neu. */
    async deleteContact(id: number) {
        this.status.set('loading');
        const { error } = await this.supabaseService.client.from('contacts').delete().eq('id', id);
        if (error) {
            this.status.set('error');
            return;
        }
        await this.loadContacts();
    }

    /** Gibt die großen Anfangsbuchstaben von Vor- und Nachname zurück, z. B. „AM“. */
    getInitials(name: string): string {
        const nameParts = name.trim().split(' ');
        const firstInitial = nameParts[0].charAt(0);
        const lastInitial = nameParts.length > 1 ? nameParts[nameParts.length - 1].charAt(0) : '';
        return (firstInitial + lastInitial).toUpperCase();
    }

    /** Gibt die Avatar-Farbe für den nächsten neuen Kontakt zurück. */
    private getNextColor() {
        const index = this.contacts().length % this.avatarColors.length;
        return this.avatarColors[index];
    }
}
