import { Routes } from '@angular/router';
import { Contacts } from './pages/contacts/contacts';
import { Board } from './pages/board/board';

/** Listet alle Seiten der App mit ihrem Pfad auf. */
export const routes: Routes = [
    { path: '', redirectTo: 'contacts', pathMatch: 'full' },
    { path: 'contacts', component: Contacts },
    { path: 'board', component: Board },
];
