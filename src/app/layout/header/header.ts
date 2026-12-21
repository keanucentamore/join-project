import { Component, inject } from '@angular/core';
import { AuthService } from '../../shared/services/auth.service';
import { ContactService } from '../../shared/services/contact.service';

/** Header that every page shows above its content. */
@Component({
    imports: [],
    selector: 'app-header',
    styleUrl: './header.scss',
    templateUrl: './header.html',
})
export class Header {
    authService = inject(AuthService);
    contactService = inject(ContactService);

    /** Returns the initials of the logged in user, "G" for a guest. */
    getInitials() {
        const user = this.authService.user();
        return user ? this.contactService.getInitials(user.name) : '';
    }
}
