import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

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

    /** Checks the fields before logging in; connected to the AuthService later. */
    onLogin() {
        if (!this.validateAll()) {
            return;
        }
    }

    /** Logs in as guest; connected to the AuthService later. */
    onGuestLogin() {}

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
