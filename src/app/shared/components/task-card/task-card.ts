import { Component, input } from '@angular/core';
import { Task } from '../../../interfaces/task';

/** Small card that shows the most important facts of one task on the board. */
@Component({
    imports: [],
    selector: 'app-task-card',
    styleUrl: './task-card.scss',
    templateUrl: './task-card.html',
})
export class TaskCard {
    /** The task this card shows. */
    task = input.required<Task>();

    /** Returns the readable label for the category of the task. */
    getCategoryLabel(): string {
        return this.task().category == 'user-story' ? 'User Story' : 'Technical Task';
    }
}
