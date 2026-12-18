import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

/** Shows the login form with email, password and guest login. */
@Component({
    imports: [FormsModule, RouterLink],
    selector: 'app-login',
    styleUrl: './login.scss',
    templateUrl: './login.html',
})
export class Login {
    /** Values of the email and password fields. */
    formData = { email: '', password: '' };

    /** Logs the user in with email and password; connected to the AuthService later. */
    onLogin() {}

    /** Logs in as guest; connected to the AuthService later. */
    onGuestLogin() {}
}