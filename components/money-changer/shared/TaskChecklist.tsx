import React from 'react';
import { Task } from '../../../types';

interface TaskChecklistProps {
    tasks: Task[];
    onToggle: (taskId: string) => void;
    isReadOnly?: boolean;
}

const TaskChecklist: React.FC<TaskChecklistProps> = ({ tasks, onToggle, isReadOnly = false }) => {
    if (tasks.length === 0) return null;

    return (
        <div className="mt-6 border-t pt-4">
            <h3 className="text-lg font-medium text-gray-800 mb-2">Stage Checklist</h3>
            <div className="space-y-2">
                {tasks.map(task => (
                    <label key={task.id} className={`flex items-center p-2 rounded-md ${isReadOnly ? 'cursor-not-allowed' : 'cursor-pointer hover:bg-gray-100'}`}>
                        <input
                            type="checkbox"
                            className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            checked={task.completed}
                            onChange={() => !isReadOnly && onToggle(task.id)}
                            disabled={isReadOnly}
                        />
                        <span className={`ml-3 text-sm ${task.completed ? 'text-gray-500 line-through' : 'text-gray-700'}`}>
                            {task.name}
                        </span>
                    </label>
                ))}
            </div>
        </div>
    );
};

export default TaskChecklist;
