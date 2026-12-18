import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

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

    /** Registers the new user; checked and connected to the AuthService later. */
    onSignUp() {}
}
