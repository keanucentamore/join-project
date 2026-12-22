import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../shared/services/auth.service';
import { ContactService } from '../../shared/services/contact.service';
/** Names of the four input fields of the sign up form. */
type SignUpField = 'name' | 'email' | 'password' | 'confirmPassword';

/** Shows the sign up form with name, email, password and the privacy policy checkbox. */
@Component({
    imports: [FormsModule, RouterLink],
    selector: 'app-sign-up',
    styleUrl: './sign-up.scss',
    templateUrl: './sign-up.html',
})
export class SignUp {
    /** Values of the four input fields and the privacy policy checkbox. */
    formData = { name: '', email: '', password: '', confirmPassword: '', acceptPrivacy: false };
    authService = inject(AuthService);
    contactService = inject(ContactService);
    private router = inject(Router);

    /** State of the sign up: running, failed or done; locks the button and shows the toast. */
    status = signal<'idle' | 'loading' | 'error' | 'success'>('idle');

    /** Error message of each field, empty while the field is valid. */
    errors = signal<Record<SignUpField, string>>({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
    });

    /** Which password fields are shown as plain text. */
    shownPasswords = signal({ password: false, confirmPassword: false });

    /** First and last name: at least two words, only letters, hyphens and apostrophes. */
    private namePattern = /^[a-zA-ZÀ-ÖØ-öø-ÿ'-]+(\s+[a-zA-ZÀ-ÖØ-öø-ÿ'-]+)+$/;

    /** Email address with text before and after the @ and a domain ending like .de. */
    private emailPattern = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

    /** Checks one field and stores its error message in the errors signal. */
    validateField(field: SignUpField) {
        const message = this.getErrorMessage(field);
        this.errors.update((errors) => ({ ...errors, [field]: message }));
    }

    /** Checks a field again while typing, but only if it already shows an error. */
    revalidateField(field: SignUpField) {
        if (this.errors()[field]) {
            this.validateField(field);
        }
    }

    /** Shows or hides one password field as plain text. */
    togglePassword(field: 'password' | 'confirmPassword') {
        this.shownPasswords.update((shown) => ({ ...shown, [field]: !shown[field] }));
    }

    /** Checks all four fields and returns true if the whole form is valid. */
    validateAll(): boolean {
        const fields: SignUpField[] = ['name', 'email', 'password', 'confirmPassword'];
        fields.forEach((field) => this.validateField(field));
        return Object.values(this.errors()).every((message) => message == '');
    }

    /** True when every field is filled and the checkbox is ticked; enables the button. */
    isComplete(): boolean {
        const { name, email, password, confirmPassword, acceptPrivacy } = this.formData;
        const values = [name, email, password, confirmPassword];
        return acceptPrivacy && values.every((value) => value.trim() != '');
    }

    /** Checks the fields, registers the user, creates the own contact and shows the toast. */
    async onSignUp() {
        if (this.status() == 'loading' || !this.validateAll()) {
            return;
        }
        this.status.set('loading');
        const name = this.formData.name.trim();
        const email = this.formData.email.trim();
        const userId = await this.authService.signUp(name, email, this.formData.password);
        if (userId) {
            await this.contactService.addContact(name, email, '', userId);
        }
        this.finishSignUp(userId != null);
    }

    /** Shows the toast and goes to the login on success, otherwise shows the error. */
    private finishSignUp(success: boolean) {
        this.status.set(success ? 'success' : 'error');
        if (success) {
            setTimeout(() => this.router.navigateByUrl('/login'), 1500);
        }
    }

    /** Returns the error message for a field, or an empty text if the value is valid. */
    private getErrorMessage(field: SignUpField): string {
        if (this.formData[field].trim() == '') {
            return 'This field is required';
        }
        return this.getFormatError(field);
    }

    /** Returns the error for a filled field whose value has the wrong format. */
    private getFormatError(field: SignUpField): string {
        const { name, email, password, confirmPassword } = this.formData;
        if (field == 'name' && !this.namePattern.test(name.trim())) {
            return 'Please enter first and last name';
        }
        if (field == 'email' && !this.emailPattern.test(email.trim())) {
            return 'Please enter a valid email address';
        }
        if (field == 'password' && password.length < 6) {
            return 'Please use at least 6 characters';
        }
        if (field == 'confirmPassword' && confirmPassword != password) {
            return "Your passwords don't match";
        }
        return '';
    }
}
