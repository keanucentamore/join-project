import { Service } from '@angular/core';
import { createClient } from '@supabase/supabase-js';
import { environment } from '../../../environments/environment';

/** Creates the Supabase client once and provides it to the whole app. */
@Service()
export class SupabaseService {
    /** Client that sends the requests to the Supabase project. */
    client = createClient(environment.supabaseUrl, environment.supabaseKey);
}
