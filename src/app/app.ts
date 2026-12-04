import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './layout/header/header';
import { Sidebar } from './layout/sidebar/sidebar';

/** Root component that shows the sidebar, the header and the current route. */
@Component({
    imports: [Header, RouterOutlet, Sidebar],
    selector: 'app-root',
    styleUrl: './app.scss',
    templateUrl: './app.html',
})
export class App {}
