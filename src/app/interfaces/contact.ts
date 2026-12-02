/** Describes one contact as it is stored in the database. */
export interface Contact {
    /** Unique number that the database assigns to the contact. */
    id: number;
    /** First and last name of the contact. */
    name: string;
    /** Email address of the contact. */
    email: string;
    /** Phone number of the contact. */
    phone: string;
    /** Hex color of the circle with the initials of the contact. */
    color: string;
}
