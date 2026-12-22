/** The person who is logged in, either with an account or as a guest. */
export interface User {
    /** Unique id that Supabase gives the account. */
    id: string;
    /** Name entered at sign up, or "Guest" for a guest. */
    name: string;
    /** Email address of the account, empty for a guest. */
    email: string;
    /** True for a guest without an own account. */
    isGuest: boolean;
}
