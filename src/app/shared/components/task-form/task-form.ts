import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Contact } from '../../../interfaces/contact';
import { Subtask } from '../../../interfaces/subtask';
import { TaskCategory, TaskPriority } from '../../../interfaces/task';
import { ContactService } from '../../services/contact.service';
import { findContacts } from '../../utils/find-contacts';

/** Form for creating a task, used on the add-task page. */
@Component({
    host: { '(document:click)': 'closeDropdowns()' },
    imports: [FormsModule],
    selector: 'app-task-form',
    styleUrl: './task-form.scss',
    templateUrl: './task-form.html',
})
export class TaskForm {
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

    /** True while the assigned-to dropdown is open. */
    isAssignedOpen = signal(false);

    /** True while the category dropdown is open. */
    isCategoryOpen = signal(false);

    /** Values the user enters in the form, medium is the preselected priority. */
    formData = {
        title: '',
        description: '',
        dueDate: '',
        priority: 'medium' as TaskPriority,
        assignedTo: [] as number[],
        category: '' as TaskCategory | '',
        subtasks: [] as Subtask[],
    };

    /** Text in the subtask input that is not added to the list yet. */
    subtaskTitle = '';

    /** Position of the subtask that is being edited, -1 if none is. */
    editIndex = signal(-1);

    /** Text in the edit input of the subtask that is being edited. */
    editTitle = '';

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
    }

    /** Returns the label of the selected category, or the placeholder if none is selected. */
    getCategoryLabel(): string {
        const selected = this.categories.find(
            (category) => category.value == this.formData.category,
        );
        return selected ? selected.label : 'Select task category';
    }

    /** Adds the entered text as a new subtask and empties the input. */
    addSubtask() {
        const title = this.subtaskTitle.trim();
        if (title.length > 0) {
            this.formData.subtasks.push({ title: title, done: false });
        }
        this.subtaskTitle = '';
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
        this.formData.subtasks.splice(index, 1);
        this.editIndex.set(-1);
    }

    /**
     * Opens one subtask for editing and copies its title into the edit input.
     * @param index - Position of the subtask in the list.
     */
    startEdit(index: number) {
        this.editTitle = this.formData.subtasks[index].title;
        this.editIndex.set(index);
    }

    /** Saves the edited title if it is not empty and closes the edit input. */
    saveEdit() {
        const title = this.editTitle.trim();
        if (title.length > 0) {
            this.formData.subtasks[this.editIndex()].title = title;
        }
        this.editIndex.set(-1);
    }
}
