import { Component, computed, inject } from '@angular/core';
import { TaskStatus } from '../../interfaces/task';
import { TaskService } from '../../shared/services/task.service';

/** Shows key numbers about all tasks at a glance. */
@Component({
    imports: [],
    selector: 'app-summary',
    styleUrl: './summary.scss',
    templateUrl: './summary.html',
})
export class Summary {
    private taskService = inject(TaskService);

    /** Number of tasks in the To do column. */
    todoCount = computed(() => this.countByStatus('todo'));

    /** Number of tasks in the In progress column. */
    inProgressCount = computed(() => this.countByStatus('in-progress'));

    /** Number of tasks in the Await feedback column. */
    awaitFeedbackCount = computed(() => this.countByStatus('await-feedback'));

    /** Number of tasks in the Done column. */
    doneCount = computed(() => this.countByStatus('done'));

    /** Number of all tasks on the board. */
    boardCount = computed(() => this.taskService.tasks().length);

    /** Counts the tasks that have the given status. */
    private countByStatus(status: TaskStatus): number {
        return this.taskService.tasks().filter((task) => task.status == status).length;
    }
}
