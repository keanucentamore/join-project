import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

/** Sidebar with the navigation that every page shows next to its content. */
@Component({
    imports: [RouterLink, RouterLinkActive],
    selector: 'app-sidebar',
    styleUrl: './sidebar.scss',
    templateUrl: './sidebar.html',
})
export class Sidebar {}
