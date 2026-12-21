import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TaskStatus } from '../../interfaces/task';
import { AuthService } from '../../shared/services/auth.service';
import { TaskService } from '../../shared/services/task.service';

/** Shows key numbers about all tasks at a glance and greets the user. */
@Component({
    imports: [DatePipe, RouterLink],
    selector: 'app-summary',
    styleUrl: './summary.scss',
    templateUrl: './summary.html',
})
export class Summary {
    private taskService = inject(TaskService);
    private authService = inject(AuthService);

    /** True once the summary was opened, so the mobile greeting only shows the first time. */
    private static introShown = false;

    /** True if the full screen greeting is shown on mobile this time. */
    showIntro = !Summary.introShown;

    /** Greeting that fits the current time of day. */
    greeting = this.getDaytimeGreeting();

    /** Name of the logged in user, empty for guests so they only see the greeting. */
    userName = computed(() => {
        const user = this.authService.user();
        return user && !user.isGuest ? user.name : '';
    });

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

    /** Number of tasks that are not done and have the priority urgent. */
    urgentCount = computed(
        () =>
            this.taskService
                .tasks()
                .filter((task) => task.status != 'done' && task.priority == 'urgent').length,
    );

    /** Tasks that are not done and are due today or later. */
    private upcomingTasks = computed(() =>
        this.taskService
            .tasks()
            .filter((task) => task.status != 'done' && task.dueDate >= this.todayAsText()),
    );

    /** Earliest due date of the upcoming tasks as YYYY-MM-DD, empty if there is none. */
    nextDeadline = computed(() => {
        const dates = this.upcomingTasks().map((task) => task.dueDate);
        return dates.sort()[0] ?? '';
    });

    /** Remembers that the summary was opened, so the mobile greeting is not shown again. */
    constructor() {
        Summary.introShown = true;
    }

    /** Counts the tasks that have the given status. */
    private countByStatus(status: TaskStatus): number {
        return this.taskService.tasks().filter((task) => task.status == status).length;
    }

    /** Returns today's date as YYYY-MM-DD, like the due dates of the tasks. */
    private todayAsText(): string {
        const today = new Date();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        return `${today.getFullYear()}-${month}-${day}`;
    }

    /** Returns Good morning, Good afternoon or Good evening depending on the current hour. */
    private getDaytimeGreeting(): string {
        const hour = new Date().getHours();
        if (hour >= 5 && hour < 12) {
            return 'Good morning';
        }
        if (hour >= 12 && hour < 18) {
            return 'Good afternoon';
        }
        return 'Good evening';
    }
}
