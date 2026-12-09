import { Routes } from '@angular/router';
import { Contacts } from './pages/contacts/contacts';

/** Listet alle Seiten der App mit ihrem Pfad auf. */
export const routes: Routes = [
    { path: '', redirectTo: 'contacts', pathMatch: 'full' },
    { path: 'contacts', component: Contacts },
];
