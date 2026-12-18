import { Routes } from '@angular/router';
import { Contacts } from './pages/contacts/contacts';
import { Board } from './pages/board/board';
import { AddTask } from './pages/add-task/add-task';
import { Login } from './pages/login/login';
import { SignUp } from './pages/sign-up/sign-up';

/** Lists all pages of the app with their path. */
export const routes: Routes = [
    { path: '', redirectTo: 'contacts', pathMatch: 'full' },
    { path: 'contacts', component: Contacts },
    { path: 'board', component: Board },
    { path: 'add-task', component: AddTask },
    { path: 'login', component: Login },
    { path: 'sign-up', component: SignUp },
];
