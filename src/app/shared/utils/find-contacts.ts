import { Contact } from '../../interfaces/contact';

/** Returns the contacts with the given ids in that order and skips ids without a contact. */
export function findContacts(contacts: Contact[], ids: number[]): Contact[] {
    if (!Array.isArray(ids)) {
        return [];
    }
    return ids
        .map((id) => contacts.find((contact) => contact.id == id))
        .filter((contact): contact is Contact => contact != undefined);
}
