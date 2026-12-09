import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

/** Sidebar mit der Navigation, die jede Seite neben ihrem Inhalt zeigt. */
@Component({
    imports: [RouterLink, RouterLinkActive],
    selector: 'app-sidebar',
    styleUrl: './sidebar.scss',
    templateUrl: './sidebar.html',
})
export class Sidebar {}
