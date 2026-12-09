import { Service } from '@angular/core';
import { createClient } from '@supabase/supabase-js';
import { environment } from '../../../environments/environment';

/** Erstellt den Supabase-Client einmal und stellt ihn der ganzen App bereit. */
@Service()
export class SupabaseService {
    /** Client, der die Anfragen an das Supabase-Projekt schickt. */
    client = createClient(environment.supabaseUrl, environment.supabaseKey);
}
