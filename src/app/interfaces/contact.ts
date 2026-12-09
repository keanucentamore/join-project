/** Beschreibt einen Kontakt, so wie er in der Datenbank gespeichert ist. */
export interface Contact {
    /** Eindeutige Nummer, die die Datenbank dem Kontakt gibt. */
    id: number;
    /** Vor- und Nachname des Kontakts. */
    name: string;
    /** E-Mail-Adresse des Kontakts. */
    email: string;
    /** Telefonnummer des Kontakts. */
    phone: string;
    /** Hex-Farbe des Kreises mit den Initialen des Kontakts. */
    color: string;
}
