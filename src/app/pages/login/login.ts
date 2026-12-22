import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../shared/services/auth.service';

/** Names of the two input fields of the login form. */
type LoginField = 'email' | 'password';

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

    authService = inject(AuthService);
    private router = inject(Router);

    /** State of the login: running, wrong email or password, or failed guest login. */
    status = signal<'idle' | 'loading' | 'wrong-data' | 'guest-error'>('idle');

    /** Error message of each field, empty while the field is valid. */
    errors = signal({ email: '', password: '' });

    /** Email address with text before and after the @ and a domain ending like .de. */
    private emailPattern = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

    /** Checks one field and stores its error message in the errors signal. */
    validateField(field: LoginField) {
        const message = this.getErrorMessage(field);
        this.errors.update((errors) => ({ ...errors, [field]: message }));
    }

    /** Checks a field again while typing, but only if it already shows an error. */
    revalidateField(field: LoginField) {
        if (this.errors()[field]) {
            this.validateField(field);
        }
    }

    /** Checks both fields and returns true if the form is valid. */
    validateAll(): boolean {
        this.validateField('email');
        this.validateField('password');
        return this.errors().email == '' && this.errors().password == '';
    }

    /** Checks the fields, logs in with email and password and opens the app on success. */
    async onLogin() {
        if (this.status() == 'loading' || !this.validateAll()) {
            return;
        }
        this.status.set('loading');
        const email = this.formData.email.trim();
        const success = await this.authService.logIn(email, this.formData.password);
        this.finishLogin(success, 'wrong-data');
    }

    /** Logs in as guest and opens the app on success. */
    async onGuestLogin() {
        if (this.status() == 'loading') {
            return;
        }
        this.status.set('loading');
        this.finishLogin(await this.authService.logInAsGuest(), 'guest-error');
    }

    /** Opens the app after a successful login, otherwise shows the matching error. */
    private finishLogin(success: boolean, failure: 'wrong-data' | 'guest-error') {
        if (success) {
            this.router.navigateByUrl('/summary');
            return;
        }
        this.status.set(failure);
    }

    /** Returns the error message for a field, or an empty text if the value is valid. */
    private getErrorMessage(field: LoginField): string {
        const value = this.formData[field].trim();
        if (value == '') {
            return 'This field is required';
        }
        if (field == 'email' && !this.emailPattern.test(value)) {
            return 'Please enter a valid email address';
        }
        return '';
    }
}
