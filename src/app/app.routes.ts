import { Routes } from '@angular/router';
import { Contacts } from './pages/contacts/contacts';
import { Board } from './pages/board/board';
import { AddTask } from './pages/add-task/add-task';
import { Login } from './pages/login/login';
import { SignUp } from './pages/sign-up/sign-up';
import { Summary } from './pages/summary/summary';
import { Help } from './pages/help/help';
import { LegalNotice } from './pages/legal-notice/legal-notice';
import { PrivacyPolicy } from './pages/privacy-policy/privacy-policy';

/** Lists all pages of the app with their path. */
export const routes: Routes = [
    { path: '', redirectTo: 'contacts', pathMatch: 'full' },
    { path: 'summary', component: Summary },
    { path: 'contacts', component: Contacts },
    { path: 'board', component: Board },
    { path: 'add-task', component: AddTask },
    { path: 'help', component: Help },
    { path: 'legal-notice', component: LegalNotice },
    { path: 'privacy-policy', component: PrivacyPolicy },
    { path: 'login', component: Login },
    { path: 'sign-up', component: SignUp },
];
