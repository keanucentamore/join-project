import { Routes } from '@angular/router';
import { Contacts } from './pages/contacts/contacts';

/** Lists every page of the app with its path. */
export const routes: Routes = [
    { path: '', redirectTo: 'contacts', pathMatch: 'full' },
    { path: 'contacts', component: Contacts },
];
