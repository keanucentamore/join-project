import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../shared/services/auth.service';
import { ContactService } from '../../shared/services/contact.service';

/** Header that every page shows above its content. */
@Component({
    host: { '(document:click)': 'closeMenu()' },
    imports: [RouterLink],
    selector: 'app-header',
    styleUrl: './header.scss',
    templateUrl: './header.html',
})
export class Header {
    authService = inject(AuthService);
    contactService = inject(ContactService);
    router = inject(Router);

    /** Tells whether the user menu is open. */
    isMenuOpen = signal(false);

    /** Returns the initials of the logged in user, "G" for a guest. */
    getInitials() {
        const user = this.authService.user();
        return user ? this.contactService.getInitials(user.name) : '';
    }

    /** Opens the user menu or closes it if it is already open. */
    toggleMenu() {
        this.isMenuOpen.set(!this.isMenuOpen());
    }

    /** Closes the user menu. */
    closeMenu() {
        this.isMenuOpen.set(false);
    }

    /** Logs the user out and opens the login page. */
    async logOut() {
        this.closeMenu();
        if (await this.authService.logOut()) {
            this.router.navigateByUrl('/login');
        }
    }
}
