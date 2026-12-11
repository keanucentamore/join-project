import { Component, inject } from '@angular/core';
import { Task, TaskStatus } from '../../interfaces/task';
import { TaskService } from '../../shared/services/task.service';
import { TaskCard } from '../../shared/components/task-card/task-card';

/** Kanban board that shows all tasks in four columns. */
@Component({
    imports: [TaskCard],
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

    private taskService = inject(TaskService);

    /** All tasks loaded from Supabase by the task service. */
    tasks = this.taskService.tasks;

    /** Returns the tasks that belong in the column with the given status. */
    getTasksByStatus(status: TaskStatus): Task[] {
        return this.tasks().filter((task) => task.status == status);
    }
}
