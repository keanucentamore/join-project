import { Component, computed, inject, signal } from '@angular/core';
import { Task, TaskStatus } from '../../interfaces/task';
import { TaskService } from '../../shared/services/task.service';
import { TaskCard } from '../../shared/components/task-card/task-card';
import { TaskDetail } from './task-detail/task-detail';
import { TaskMoveMenu } from './task-move-menu/task-move-menu';
import { FormsModule } from '@angular/forms';
import { TaskFormOverlay } from '../../shared/components/task-form/task-form-overlay/task-form-overlay';

/** Kanban board that shows all tasks in four columns. */
@Component({
    imports: [TaskCard, TaskDetail, TaskMoveMenu, FormsModule, TaskFormOverlay],
    selector: 'app-board',
    styleUrl: './board.scss',
    templateUrl: './board.html',
})
export class Board {
    private taskService = inject(TaskService);

    /** Timer that hides the toast, kept to restart it when a new toast appears. */
    private toastTimer?: ReturnType<typeof setTimeout>;

    /** The four board columns in the order they are shown, each with its status and heading. */
    columns: { status: TaskStatus; title: string }[] = [
        { status: 'todo', title: 'To do' },
        { status: 'in-progress', title: 'In progress' },
        { status: 'await-feedback', title: 'Await feedback' },
        { status: 'done', title: 'Done' },
    ];

    /** All tasks loaded from Supabase by the task service. */
    tasks = this.taskService.tasks;

    /** Id of the task shown in the detail overlay, or null if none is open. */
    selectedTaskId = signal<number | null>(null);

    /** The task shown in the detail overlay. */
    selectedTask = computed(() => this.tasks().find((task) => task.id == this.selectedTaskId()));

    /** Id of the task that is edited in the form overlay, or null while it is closed. */
    editingTaskId = signal<number | null>(null);

    /** The task that is edited in the form overlay. */
    editingTask = computed(() => this.tasks().find((task) => task.id == this.editingTaskId()));

    /** Text of the toast message, empty while no toast is shown. */
    toastMessage = signal('');

    /** Id of the task that is being dragged, or null while nothing is dragged. */
    draggedTaskId = signal<number | null>(null);

    /** The task that is being dragged. */
    draggedTask = computed(() => this.tasks().find((task) => task.id == this.draggedTaskId()));

    /** Status of the column the dragged card is over, used for the dashed highlight. */
    dragOverStatus = signal<TaskStatus | null>(null);

    /** Id of the task whose move menu is open, or null while the menu is closed. */
    movingTaskId = signal<number | null>(null);

    /** The task whose move menu is open. */
    movingTask = computed(() => this.tasks().find((task) => task.id == this.movingTaskId()));

    /** Text typed into the search field. */
    searchTerm = signal('');

    /** Tasks whose title or description contain the search term, or all tasks if it is empty. */
    filteredTasks = computed(() => {
        const term = this.searchTerm().trim().toLowerCase();
        if (term == '') {
            return this.tasks();
        }
        return this.tasks().filter((task) => this.matchesSearch(task, term));
    });

    /** Tells whether a search is active but no task matches it. */
    noResults = computed(() => this.searchTerm().trim() != '' && this.filteredTasks().length == 0);

    /** Status of the column the add task overlay saves into, or null while it is closed. */
    addTaskStatus = signal<TaskStatus | null>(null);

    /** Opens the add task overlay for the column with the given status. */
    openAddTask(status: TaskStatus) {
        this.addTaskStatus.set(status);
    }

    /** Closes the add task overlay. */
    closeAddTask() {
        this.addTaskStatus.set(null);
    }

    /** Returns the tasks that belong in the column with the given status. */
    getTasksByStatus(status: TaskStatus): Task[] {
        return this.filteredTasks().filter((task) => task.status == status);
    }

    /** Opens the detail overlay of the clicked task. */
    openTask(id: number) {
        this.selectedTaskId.set(id);
    }

    /** Closes the detail overlay. */
    closeTask() {
        this.selectedTaskId.set(null);
    }

    /** Closes the detail overlay and opens the form overlay to edit the selected task. */
    editSelectedTask() {
        this.editingTaskId.set(this.selectedTaskId());
        this.closeTask();
    }

    /** Closes the form overlay and shows the edited task in the detail overlay again. */
    closeEditTask() {
        this.selectedTaskId.set(this.editingTaskId());
        this.editingTaskId.set(null);
    }

    /** Deletes the task shown in the overlay, closes the overlay and shows a toast. */
    async deleteSelectedTask() {
        const id = this.selectedTaskId();
        if (id == null) {
            return;
        }
        this.closeTask();
        await this.taskService.deleteTask(id);
        if (this.taskService.status() == 'error') {
            this.showToast('The task could not be deleted');
            return;
        }
        this.showToast('Task successfully deleted');
    }

    /** Remembers the dragged task; Firefox only starts dragging when data is set. */
    startDrag(event: DragEvent, id: number) {
        event.dataTransfer?.setData('text/plain', String(id));
        this.draggedTaskId.set(id);
    }

    /** Forgets the dragged task and removes the highlight. */
    endDrag() {
        this.draggedTaskId.set(null);
        this.dragOverStatus.set(null);
    }

    /** Allows dropping on the column and marks it as the current drop target. */
    allowDrop(event: DragEvent, status: TaskStatus) {
        event.preventDefault();
        this.dragOverStatus.set(status);
    }

    /** Removes the highlight when the dragged card really leaves the column. */
    leaveColumn(event: DragEvent) {
        const column = event.currentTarget as HTMLElement;
        if (!column.contains(event.relatedTarget as Node)) {
            this.dragOverStatus.set(null);
        }
    }

    /** Tells whether the dashed drop box is shown in the column with the given status. */
    showDropHighlight(status: TaskStatus): boolean {
        return this.dragOverStatus() == status && this.draggedTask()?.status != status;
    }

    /** Moves the dragged task into the column it was dropped on and saves the new status. */
    async dropTask(event: DragEvent, status: TaskStatus) {
        event.preventDefault();
        const task = this.draggedTask();
        this.endDrag();
        if (!task || task.status == status) {
            return;
        }
        const saved = await this.taskService.updateTaskStatus(task.id, status);
        if (!saved) {
            this.showToast('The task could not be moved');
        }
    }

    /** Opens the mobile move menu for the given task. */
    openMoveMenu(id: number) {
        this.movingTaskId.set(id);
    }

    /** Closes the mobile move menu. */
    closeMoveMenu() {
        this.movingTaskId.set(null);
    }

    /** Moves the task from the move menu into the chosen column and shows a toast. */
    async moveTask(status: TaskStatus) {
        const id = this.movingTaskId();
        this.closeMoveMenu();
        if (id == null) {
            return;
        }
        const saved = await this.taskService.updateTaskStatus(id, status);
        this.showToast(saved ? 'Task successfully moved' : 'The task could not be moved');
    }

    /** Shows a toast with the given message for three seconds. */
    showToast(message: string) {
        clearTimeout(this.toastTimer);
        this.toastMessage.set(message);
        this.toastTimer = setTimeout(() => this.toastMessage.set(''), 3000);
    }

    /** Tells whether the title or description of a task contains the search term. */
    private matchesSearch(task: Task, term: string): boolean {
        const title = task.title.toLowerCase();
        const description = task.description.toLowerCase();
        return title.includes(term) || description.includes(term);
    }
}
