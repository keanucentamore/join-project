import { Component } from '@angular/core';
import { TaskStatus } from '../../interfaces/task';

/** Kanban board that shows all tasks in four columns. */
@Component({
    imports: [],
    selector: 'app-board',
    styleUrl: './board.scss',
    templateUrl: './board.html',
})
export class Board {
    /** The four board columns in the order they are shown, each with its status and heading. */
    columns: { status: TaskStatus; title: string }[] = [
        { status: 'todo', title: 'To do' },
        { status: 'in-progress', title: 'In progress' },
        { status: 'await-feedback', title: 'Await feedback' },
        { status: 'done', title: 'Done' },
    ];
}
