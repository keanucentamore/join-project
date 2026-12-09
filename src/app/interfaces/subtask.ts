/** One small step of a task that can be checked off. */
export interface Subtask {
    /** Short text that describes the step. */
    title: string;
    /** True once the step is finished. */
    done: boolean;
}
