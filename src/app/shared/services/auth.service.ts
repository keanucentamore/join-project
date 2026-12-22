import { Service, computed, inject, signal } from '@angular/core';
import { User as SupabaseUser } from '@supabase/supabase-js';
import { User } from '../../interfaces/user';
import { SupabaseService } from './supabase.service';

/** Knows who is logged in. */
@Service()
export class AuthService {
    /** Provides the Supabase client that manages the login. */
    private supabaseService = inject(SupabaseService);

    /** The user who is logged in, null if nobody is. */
    user = signal<User | null>(null);

    /** Id of the logged in user, only changes when somebody logs in or out. */
    userId = computed(() => this.user()?.id);

    /** Tells whether a request is running or the last request has failed. */
    status = signal<'idle' | 'loading' | 'error'>('idle');

    /** Updates the user at the start and after every login and logout. */
    constructor() {
        this.supabaseService.client.auth.onAuthStateChange((event, session) => {
            this.user.set(session ? this.toUser(session.user) : null);
        });
    }

    /**
     * Creates an account and returns its id, or null if it failed.
     * @param name - First and last name, stored with the account.
     * @param email - Email address of the new account.
     * @param password - Password of the new account.
     */
    async signUp(name: string, email: string, password: string) {
        this.status.set('loading');
        const { data, error } = await this.supabaseService.client.auth.signUp({
            email: email,
            password: password,
            options: { data: { name: name } },
        });
        if (error || !data.user) {
            this.status.set('error');
            return null;
        }
        this.status.set('idle');
        return data.user.id;
    }

    /**
     * Logs in with email and password and returns true if it worked.
     * @param email - Email address of the account.
     * @param password - Password of the account.
     */
    async logIn(email: string, password: string) {
        this.status.set('loading');
        const { error } = await this.supabaseService.client.auth.signInWithPassword({
            email: email,
            password: password,
        });
        this.status.set(error ? 'error' : 'idle');
        return error == null;
    }

    /** Logs in as a guest without an account and returns true if it worked. */
    async logInAsGuest() {
        this.status.set('loading');
        const { error } = await this.supabaseService.client.auth.signInAnonymously();
        this.status.set(error ? 'error' : 'idle');
        return error == null;
    }

    /** Logs the current user out and returns true if it worked. */
    async logOut() {
        this.status.set('loading');
        const { error } = await this.supabaseService.client.auth.signOut();
        this.status.set(error ? 'error' : 'idle');
        return error == null;
    }

    /** Asks Supabase whether somebody is logged in, also right after a reload. */
    async isLoggedIn() {
        const { data } = await this.supabaseService.client.auth.getSession();
        return data.session != null;
    }

    /**
     * Turns a user from Supabase into a user of the app.
     * @param supabaseUser - User as Supabase stores it.
     */
    private toUser(supabaseUser: SupabaseUser): User {
        const isGuest = supabaseUser.is_anonymous == true;
        return {
            id: supabaseUser.id,
            name: isGuest ? 'Guest' : supabaseUser.user_metadata['name'] || '',
            email: supabaseUser.email || '',
            isGuest: isGuest,
        };
    }
}
