import {
    Component,
    ElementRef,
    Injector,
    afterNextRender,
    effect,
    inject,
    input,
    signal,
    viewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Subtask } from '../../../../interfaces/subtask';

/** Input and list for the subtasks of a task, used inside the task form. */
@Component({
    imports: [FormsModule],
    selector: 'app-task-form-subtasks',
    styleUrl: './task-form-subtasks.scss',
    templateUrl: './task-form-subtasks.html',
})
export class TaskFormSubtasks {
    /** Subtask list of the task form, this component adds, changes and removes its entries. */
    subtasks = input<Subtask[]>([]);

    /** Text in the subtask input that is not added to the list yet. */
    subtaskTitle = '';

    /** Position of the subtask that is being edited, -1 if none is. */
    editIndex = signal(-1);

    /** Text in the edit input of the subtask that is being edited. */
    editTitle = '';

    /** Edit input in the template, undefined while no subtask is being edited. */
    editInput = viewChild<ElementRef<HTMLInputElement>>('editInput');

    /** Subtask list in the template, undefined while there are no subtasks. */
    list = viewChild<ElementRef<HTMLElement>>('list');

    /** Needed to wait for the next rendering outside of the constructor. */
    private injector = inject(Injector);

    /** Puts the cursor into the edit input as soon as it appears. */
    constructor() {
        effect(() => this.editInput()?.nativeElement.focus());
    }

    /** Empties the input and closes the edit input, called when the task form is cleared. */
    reset() {
        this.subtaskTitle = '';
        this.editTitle = '';
        this.editIndex.set(-1);
    }

    /** Adds the entered text as a new subtask and empties the input. */
    addSubtask() {
        const title = this.subtaskTitle.trim();
        if (title.length > 0) {
            this.subtasks().push({ title: title, done: false });
            afterNextRender(() => this.scrollToLastSubtask(), { injector: this.injector });
        }
        this.subtaskTitle = '';
    }

    /** Scrolls the list to its end, so a new subtask is visible. */
    private scrollToLastSubtask() {
        const list = this.list()?.nativeElement;
        list?.scrollTo({ top: list.scrollHeight });
    }

    /** Empties the subtask input without adding anything. */
    clearSubtask() {
        this.subtaskTitle = '';
    }

    /**
     * Removes one subtask from the list.
     * @param index - Position of the subtask in the list.
     */
    deleteSubtask(index: number) {
        this.subtasks().splice(index, 1);
        this.editIndex.set(-1);
    }

    /**
     * Opens one subtask for editing and copies its title into the edit input.
     * @param index - Position of the subtask in the list.
     */
    startEdit(index: number) {
        this.editTitle = this.subtasks()[index].title;
        this.editIndex.set(index);
    }

    /** Saves the edited title if it is not empty and closes the edit input. */
    saveEdit() {
        const title = this.editTitle.trim();
        if (title.length > 0) {
            this.subtasks()[this.editIndex()].title = title;
        }
        this.editIndex.set(-1);
    }
}
