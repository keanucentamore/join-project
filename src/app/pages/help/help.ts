import { Location } from '@angular/common';
import { Component, inject } from '@angular/core';

/** Explains how to use Join and leads back to the previous page. */
@Component({
    imports: [],
    selector: 'app-help',
    styleUrl: './help.scss',
    templateUrl: './help.html',
})
export class Help {
    private location = inject(Location);

    /** Goes back to the page the user visited before. */
    goBack() {
        this.location.back();
    }
}
