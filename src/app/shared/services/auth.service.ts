import { Service, inject, signal } from '@angular/core';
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

    /** Updates the user at the start and after every login and logout. */
    constructor() {
        this.supabaseService.client.auth.onAuthStateChange((event, session) => {
            this.user.set(session ? this.toUser(session.user) : null);
        });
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
