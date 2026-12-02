import { Contact } from '../../interfaces/contact';

/** A letter of the alphabet together with all contacts whose name starts with it. */
export interface ContactGroup {
    /** Uppercase first letter shared by all contacts in this group. */
    letter: string;
    /** Contacts of this group, already sorted by name. */
    contacts: Contact[];
}
