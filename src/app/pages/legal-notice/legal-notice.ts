import { Location } from '@angular/common';
import { Component, inject } from '@angular/core';

/** Shows the imprint and the legal terms of Join, also without login. */
@Component({
    imports: [],
    selector: 'app-legal-notice',
    styleUrl: './legal-notice.scss',
    templateUrl: './legal-notice.html',
})
export class LegalNotice {
    private location = inject(Location);

    /** Goes back to the page the user visited before. */
    goBack() {
        this.location.back();
    }
}
