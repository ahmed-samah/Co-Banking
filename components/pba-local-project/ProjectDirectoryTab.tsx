import React, { useState } from 'react';
import { useAppStore } from '../../state/store';
import { Project } from '../../types';
import { PlusIconOutline as PlusIcon, PencilIconOutline as PencilIcon, TrashIconOutline as TrashIcon } from '../icons';
import ProjectForm from './ProjectForm';

const ProjectDirectoryTab: React.FC = () => {
    const { projects, deleteProject } = useAppStore();
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingProject, setEditingProject] = useState<Project | null>(null);

    const handleOpenForm = (project: Project | null = null) => {
        setEditingProject(project);
        setIsFormOpen(true);
    };

    const handleDelete = (id: string) => {
        if (window.confirm('Are you sure you want to delete this project? This could affect existing transactions.')) {
            deleteProject(id);
        }
    };
    
    return (
        <div>
            <div className="flex justify-end mb-4">
                <button onClick={() => handleOpenForm()} className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                    <PlusIcon className="h-5 w-5 mr-2" />
                    New Project
                </button>
            </div>
            <div className="overflow-x-auto border rounded-lg">
                <table className="min-w-full bg-white">
                    <thead className="bg-gray-50">
                        <tr>
                            {['Code', 'Project Name', 'Manager', 'Start Date', 'End Date', 'Status', 'Actions'].map(h => (
                                <th key={h} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {projects.map(project => (
                            <tr key={project.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{project.projectCode}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{project.projectName}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{project.projectManager}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{project.startDate}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{project.endDate}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{project.status}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                    <button onClick={() => handleOpenForm(project)} className="text-indigo-600 hover:text-indigo-900 mr-4"><PencilIcon className="h-5 w-5" /></button>
                                    <button onClick={() => handleDelete(project.id)} className="text-red-600 hover:text-red-900"><TrashIcon className="h-5 w-5" /></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
             {isFormOpen && (
                <ProjectForm
                    isOpen={isFormOpen}
                    onClose={() => setIsFormOpen(false)}
                    project={editingProject}
                />
            )}
        </div>
    );
};

export default ProjectDirectoryTab;