import { Location } from '@angular/common';
import { Component, inject } from '@angular/core';

/** Shows how Join collects, uses and protects personal data, also without login. */
@Component({
    imports: [],
    selector: 'app-privacy-policy',
    styleUrl: './privacy-policy.scss',
    templateUrl: './privacy-policy.html',
})
export class PrivacyPolicy {
    private location = inject(Location);

    /** Goes back to the page the user visited before. */
    goBack() {
        this.location.back();
    }
}
