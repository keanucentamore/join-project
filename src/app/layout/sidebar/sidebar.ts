import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../shared/services/auth.service';

/** Sidebar with the navigation that every page shows next to its content. */
@Component({
    imports: [RouterLink, RouterLinkActive],
    selector: 'app-sidebar',
    styleUrl: './sidebar.scss',
    templateUrl: './sidebar.html',
})
export class Sidebar {
    /** Knows whether somebody is logged in, only then the menu is visible. */
    authService = inject(AuthService);
}
