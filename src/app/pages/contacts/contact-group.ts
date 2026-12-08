import { Contact } from '../../interfaces/contact';

/** Ein Buchstabe des Alphabets mit allen Kontakten, deren Name damit beginnt. */
export interface ContactGroup {
    /** Großer Anfangsbuchstabe, den alle Kontakte dieser Gruppe teilen. */
    letter: string;
    /** Kontakte dieser Gruppe, bereits nach Namen sortiert. */
    contacts: Contact[];
}
