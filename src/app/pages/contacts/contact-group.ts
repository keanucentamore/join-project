import { Contact } from '../../interfaces/contact';

/** One letter of the alphabet with all contacts whose name starts with it. */
export interface ContactGroup {
    /** Capital first letter that all contacts of this group share. */
    letter: string;
    /** Contacts of this group, already sorted by name. */
    contacts: Contact[];
}
