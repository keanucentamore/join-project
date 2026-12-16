import { Component, effect, input, model } from '@angular/core';

/** Date input in the format dd.mm.yyyy with a calendar, used inside the task form. */
@Component({
    imports: [],
    selector: 'app-task-form-date',
    styleUrl: './task-form-date.scss',
    templateUrl: './task-form-date.html',
})
export class TaskFormDate {
    /** Selected date as YYYY-MM-DD, empty while the text is not a complete date. */
    value = model('');

    /** Earliest date the calendar offers, as YYYY-MM-DD. */
    min = input('');

    /** True while the date is invalid, colors the border red. */
    hasError = input(false);

    /** Text in the input in the format dd.mm.yyyy, always set after the value. */
    text = model('');

    /** Shows a date that was set from outside, for example when a task is edited. */
    constructor() {
        effect(() => {
            if (this.value() != '') {
                this.text.set(this.toText(this.value()));
            }
        });
    }

    /** Empties the input, called when the task form is cleared. */
    reset() {
        this.text.set('');
    }

    /** Adds the dots while the user types and stores the date as soon as it is complete. */
    onInput(event: Event) {
        const field = event.target as HTMLInputElement;
        const isDeleting = (event as InputEvent).inputType?.startsWith('delete');
        if (!isDeleting) {
            field.value = this.addDots(field.value);
        }
        this.value.set(this.toIsoDate(field.value));
        this.text.set(field.value);
    }

    /** Takes over the date that was picked in the calendar. */
    onPick(event: Event) {
        const date = (event.target as HTMLInputElement).value;
        this.value.set(date);
        this.text.set(this.toText(date));
    }

    /** Adds a dot after a complete day or month and removes doubled dots. */
    private addDots(text: string): string {
        const isDayOrMonth = /^\d{2}(\.\d{2})?$/.test(text);
        return isDayOrMonth ? text + '.' : text.replace('..', '.');
    }

    /** Turns YYYY-MM-DD into dd.mm.yyyy. */
    private toText(date: string): string {
        return date.split('-').reverse().join('.');
    }

    /** Turns dd.mm.yyyy into YYYY-MM-DD, or returns an empty text if the date does not exist. */
    private toIsoDate(text: string): string {
        const parts = text.trim().match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})$/);
        if (!parts) {
            return '';
        }
        const iso = parts[3] + '-' + parts[2].padStart(2, '0') + '-' + parts[1].padStart(2, '0');
        const date = new Date(iso + 'T00:00:00Z');
        const exists = !isNaN(date.getTime()) && date.toISOString().startsWith(iso);
        return exists ? iso : '';
    }
}
