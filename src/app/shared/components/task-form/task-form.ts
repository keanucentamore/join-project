import { Component, OnInit, inject, input, output, signal, viewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Contact } from '../../../interfaces/contact';
import { Subtask } from '../../../interfaces/subtask';
import { Task, TaskCategory, TaskPriority, TaskStatus } from '../../../interfaces/task';
import { ContactService } from '../../services/contact.service';
import { TaskService } from '../../services/task.service';
import { findContacts } from '../../utils/find-contacts';
import { TaskFormDate } from './task-form-date/task-form-date';
import { TaskFormFooter } from './task-form-footer/task-form-footer';
import { TaskFormSubtasks } from './task-form-subtasks/task-form-subtasks';
import { TaskFormToast } from './task-form-toast/task-form-toast';

/** Highest number of assigned contacts shown as circles before a number like +2 replaces the rest. */
const MAX_VISIBLE_ASSIGNED = 4;

/** Form for creating a task, used on the add-task page. */
@Component({
    host: { '(document:click)': 'closeDropdowns()' },
    imports: [FormsModule, TaskFormDate, TaskFormFooter, TaskFormSubtasks, TaskFormToast],
    selector: 'app-task-form',
    styleUrl: './task-form.scss',
    templateUrl: './task-form.html',
})
export class TaskForm implements OnInit {
    /** Provides the contacts a task can be assigned to. */
    contactService = inject(ContactService);

    /** The three priority buttons in the order they are shown, each with its label. */
    priorities: { value: TaskPriority; label: string }[] = [
        { value: 'urgent', label: 'Urgent' },
        { value: 'medium', label: 'Medium' },
        { value: 'low', label: 'Low' },
    ];

    /** The two categories in the order the dropdown lists them, each with its label. */
    categories: { value: TaskCategory; label: string }[] = [
        { value: 'technical-task', label: 'Technical Task' },
        { value: 'user-story', label: 'User Story' },
    ];

    /** Saves the new task in Supabase. */
    taskService = inject(TaskService);

    /** Opens the board after a task has been saved. */
    router = inject(Router);

    /** Board column the new task is saved in, to do unless the board passes another one. */
    status = input<TaskStatus>('todo');

    /** True inside the overlay, there the buttons are not a fixed bar on mobile. */
    inOverlay = input(false);

    /** Task that is edited, null while a new task is created. */
    task = input<Task | null>(null);

    /** Tells the overlay that the cancel button was clicked. */
    canceled = output<void>();

    /** Tells the overlay that the task is saved and the toast was shown. */
    saved = output<void>();

    /** True while the task is being saved, disables the create button. */
    isSaving = signal(false);

    /** Which toast is shown: none, one of the two success messages or the error message. */
    toast = signal<'' | 'saved' | 'updated' | 'error'>('');

    /** True while the assigned-to dropdown is open. */
    isAssignedOpen = signal(false);

    /** True while the category dropdown is open. */
    isCategoryOpen = signal(false);

    /** Due date field, tells whether something was typed that is not a date. */
    dueDateField = viewChild(TaskFormDate);

    /** Values the user enters in the form, medium is the preselected priority. */
    formData = this.getEmptyFormData();

    /** Error message of each required field, empty while the field is valid. */
    errors = signal({
        title: '',
        dueDate: '',
        category: '',
    });

    /** Selects the priority of the clicked button. */
    setPriority(priority: TaskPriority) {
        this.formData.priority = priority;
    }

    /** Closes both dropdowns, called on every click outside of them. */
    closeDropdowns() {
        this.isAssignedOpen.set(false);
        this.isCategoryOpen.set(false);
    }

    /** Opens the assigned-to dropdown, or closes it if it is already open. */
    toggleAssigned() {
        this.isCategoryOpen.set(false);
        this.isAssignedOpen.update((isOpen) => !isOpen);
    }

    /** Returns true if the contact with this id is assigned to the task. */
    isAssigned(id: number): boolean {
        return this.formData.assignedTo.includes(id);
    }

    /** Returns the assigned contacts, in the order they were assigned. */
    getAssignedContacts(): Contact[] {
        return findContacts(this.contactService.contacts(), this.formData.assignedTo);
    }

    /** Returns the assigned contacts that are shown as circles below the dropdown. */
    getVisibleAssigned(): Contact[] {
        return this.getAssignedContacts().slice(0, MAX_VISIBLE_ASSIGNED);
    }

    /** Returns how many assigned contacts are not shown as a circle. */
    getHiddenAssignedCount(): number {
        return this.getAssignedContacts().length - this.getVisibleAssigned().length;
    }

    /** Assigns the clicked contact, or removes the contact if it is already assigned. */
    toggleContact(id: number) {
        if (this.isAssigned(id)) {
            this.formData.assignedTo = this.formData.assignedTo.filter(
                (assignedId) => assignedId != id,
            );
        } else {
            this.formData.assignedTo.push(id);
        }
    }

    /** Opens the category dropdown, or closes it if it is already open. */
    toggleCategory() {
        this.isAssignedOpen.set(false);
        this.isCategoryOpen.update((isOpen) => !isOpen);
    }

    /** Selects the clicked category and closes the dropdown. */
    selectCategory(category: TaskCategory) {
        this.formData.category = category;
        this.isCategoryOpen.set(false);
        this.revalidate();
    }

    /** Returns the label of the selected category, or the placeholder if none is selected. */
    getCategoryLabel(): string {
        const selected = this.categories.find(
            (category) => category.value == this.formData.category,
        );
        return selected ? selected.label : 'Select task category';
    }

    /** Fills the form with the values of the task that is edited. */
    ngOnInit() {
        const task = this.task();
        if (task) {
            this.formData = this.getFormDataOf(task);
        }
    }

    /**
     * Returns the values of a task as form values, the lists are copied so the task stays unchanged.
     * @param task - Task that is edited.
     */
    private getFormDataOf(task: Task) {
        return {
            title: task.title,
            description: task.description,
            dueDate: task.dueDate,
            priority: task.priority,
            assignedTo: task.assignedTo.slice(),
            category: task.category as TaskCategory | '',
            subtasks: JSON.parse(JSON.stringify(task.subtasks)) as Subtask[],
        };
    }

    /** Empties all fields, removes the error messages and closes the dropdowns. */
    clearForm() {
        this.formData = this.getEmptyFormData();
        this.errors.set({ title: '', dueDate: '', category: '' });
        this.closeDropdowns();
    }

    /** Returns the values of an empty form. */
    private getEmptyFormData() {
        return {
            title: '',
            description: '',
            dueDate: '',
            priority: 'medium' as TaskPriority,
            assignedTo: [] as number[],
            category: '' as TaskCategory | '',
            subtasks: [] as Subtask[],
        };
    }

    /** Checks the form and saves the task, the create button is disabled meanwhile. */
    async onSubmit() {
        if (this.isSaving() || !this.validateAll()) {
            return;
        }
        this.isSaving.set(true);
        if (this.task()) {
            await this.taskService.updateTask(this.buildTask());
        } else {
            await this.taskService.addTask(this.buildTask());
        }
        this.showResult();
    }

    /** Shows the toast, opens the board after one second or enables the button again on error. */
    private showResult() {
        if (this.taskService.status() == 'error') {
            this.isSaving.set(false);
            this.toast.set('error');
            setTimeout(() => this.toast.set(''), 3000);
            return;
        }
        this.toast.set(this.task() ? 'updated' : 'saved');
        setTimeout(() => this.leaveForm(), 1000);
    }

    /** Tells the overlay that the task is saved and opens the board. */
    private leaveForm() {
        this.saved.emit();
        this.router.navigate(['/board']);
    }

    /** Returns the form values as a task, an edited task keeps its id and its column. */
    private buildTask(): Task {
        const task = this.task();
        return {
            id: task ? task.id : 0,
            title: this.formData.title.trim(),
            description: this.formData.description.trim(),
            dueDate: this.formData.dueDate,
            priority: this.formData.priority,
            category: this.formData.category as TaskCategory,
            status: task ? task.status : this.status(),
            assignedTo: this.formData.assignedTo,
            subtasks: this.formData.subtasks,
        };
    }

    /** Checks the required fields, stores their error messages and returns true if all are valid. */
    validateAll(): boolean {
        const errors = {
            title: this.getTitleError(),
            dueDate: this.getDueDateError(),
            category: this.getCategoryError(),
        };
        this.errors.set(errors);
        return errors.title == '' && errors.dueDate == '' && errors.category == '';
    }

    /** Checks the form again after a change, but only if it already shows an error. */
    revalidate() {
        const errors = this.errors();
        if (errors.title != '' || errors.dueDate != '' || errors.category != '') {
            this.validateAll();
        }
    }

    /** Returns the error message for the title, or an empty text if it is filled in. */
    private getTitleError(): string {
        return this.formData.title.trim() == '' ? 'This field is required' : '';
    }

    /** Returns the error message for the due date, or an empty text if it is today or later. */
    private getDueDateError(): string {
        if (this.formData.dueDate == '') {
            const isEmpty = !this.dueDateField()?.text();
            return isEmpty ? 'This field is required' : 'Please enter a valid date (dd.mm.yyyy)';
        }
        if (this.formData.dueDate < this.getToday()) {
            return 'Due date must not be in the past';
        }
        return '';
    }

    /** Returns the error message for the category, or an empty text if one is selected. */
    private getCategoryError(): string {
        return this.formData.category == '' ? 'This field is required' : '';
    }

    /** Returns today's date as YYYY-MM-DD, the same format the date input uses. */
    getToday(): string {
        const now = new Date();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        return now.getFullYear() + '-' + month + '-' + day;
    }
}
