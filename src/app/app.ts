import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { Header } from './layout/header/header';
import { Sidebar } from './layout/sidebar/sidebar';

/** Root component that shows the sidebar, the header and the current page. */
@Component({
    imports: [Header, RouterOutlet, Sidebar],
    selector: 'app-root',
    styleUrl: './app.scss',
    templateUrl: './app.html',
})
export class App {
    private router = inject(Router);

    /** Address of the current page, updated after every navigation. */
    private currentUrl = toSignal(
        this.router.events.pipe(
            filter((event) => event instanceof NavigationEnd),
            map((event) => event.urlAfterRedirects),
        ),
        { initialValue: this.router.url },
    );

    /** True on pages that are shown without sidebar and header, like login and sign up. */
    isAuthPage = computed(() => ['/login', '/sign-up'].includes(this.currentUrl()));
}