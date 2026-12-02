import { Service } from '@angular/core';
import { createClient } from '@supabase/supabase-js';
import { environment } from '../../../environments/environment';

/** Creates the Supabase client once and shares it with the whole app. */
@Service()
export class SupabaseService {
    /** Client that sends requests to the Supabase project. */
    client = createClient(environment.supabaseUrl, environment.supabaseKey);
}
