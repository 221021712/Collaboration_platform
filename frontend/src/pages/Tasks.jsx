import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { tasksAPI, projectAPI, userAPI } from '../api';
import TaskModal from '../components/TaskModal';

const initialColumns = {
	pending: {
		name: 'To Do',
		items: [],
	},
	'in-progress': {
		name: 'In Progress',
		items: [],
	},
	done: {
		name: 'Done',
		items: [],
	},
};

export default function Tasks() {
	const [columns, setColumns] = useState(initialColumns);
	const [tasks, setTasks] = useState({});
	const [selectedTask, setSelectedTask] = useState(null);
	const [isModalOpen, setIsModalOpen] = useState(false);

	const fetchTasks = async () => {
		try {
			const userTasks = await tasksAPI.getTasksForUser();
			const tasksById = userTasks.reduce((acc, task) => {
				acc[task.id] = task;
				return acc;
			}, {});
			setTasks(tasksById);

			const newColumns = { ...initialColumns };
			newColumns.pending.items = userTasks
				.filter((task) => task.status === 'pending')
				.map((task) => task.id);
			newColumns['in-progress'].items = userTasks
				.filter((task) => task.status === 'in-progress')
				.map((task) => task.id);
			newColumns.done.items = userTasks
				.filter((task) => task.status === 'done')
				.map((task) => task.id);

			setColumns(newColumns);
		} catch (error) {
			console.error('Error fetching tasks:', error);
		}
	};

	useEffect(() => {
		fetchTasks();
	}, []);

	const onDragEnd = async (result, columns, setColumns) => {
		if (!result.destination) return;
		const { source, destination, draggableId } = result;

		if (source.droppableId !== destination.droppableId) {
			const sourceColumn = columns[source.droppableId];
			const destColumn = columns[destination.droppableId];
			const sourceItems = [...sourceColumn.items];
			const destItems = [...destColumn.items];
			const [removed] = sourceItems.splice(source.index, 1);
			destItems.splice(destination.index, 0, removed);

			setColumns({
				...columns,
				[source.droppableId]: {
					...sourceColumn,
					items: sourceItems,
				},
				[destination.droppableId]: {
					...destColumn,
					items: destItems,
				},
			});

			try {
				await projectAPI.updateTask(draggableId, {
					status: destination.droppableId,
				});
			} catch (error) {
				console.error('Error updating task status:', error);
				// Revert the state if the API call fails
				setColumns(columns);
			}
		} else {
			const column = columns[source.droppableId];
			const copiedItems = [...column.items];
			const [removed] = copiedItems.splice(source.index, 1);
			copiedItems.splice(destination.index, 0, removed);

			setColumns({
				...columns,
				[source.droppableId]: {
					...column,
					items: copiedItems,
				},
			});
		}
	};

	const handleViewTask = (task) => {
		setSelectedTask(task);
		setIsModalOpen(true);
	};

	const handleCloseModal = () => {
		setIsModalOpen(false);
		setSelectedTask(null);
	};

	const handleEditTask = () => {
		// To be implemented: open an edit modal
		console.log('Editing task:', selectedTask);
	};





	return (
		<div className="p-4">
			<div className="flex justify-between items-center mb-4">
				<h1 className="text-2xl font-bold">My Tasks</h1>
				{isManager && (
					<button
						onClick={() => handleOpenFormModal()}
						className="bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded"
					>
						Create Task
					</button>
				)}
			</div>
			<div className="flex justify-center">
				<DragDropContext onDragEnd={onDragEnd}>
					{Object.entries(columns).map(([columnId, column]) => (
						<div className="flex flex-col items-center" key={columnId}>
							<h2 className="text-lg font-semibold">{column.name}</h2>
							<div className="m-2">
								<Droppable droppableId={columnId} key={columnId} isDropDisabled={!isManager}>
									{(provided, snapshot) => (
										<div
											{...provided.droppableProps}
											ref={provided.innerRef}
											className={`p-4 w-80 min-h-[500px] rounded-md ${
												snapshot.isDraggingOver ? 'bg-blue-100' : 'bg-gray-100'
											}`}
										>
											{column.items.map((itemId, index) => {
												const task = tasks[itemId];
												if (!task) return null;
												return (
													<Draggable
														key={task.id}
														draggableId={String(task.id)}
														index={index}
														isDragDisabled={!isManager}
													>
														{(provided, snapshot) => (
															<div
																ref={provided.innerRef}
																{...provided.draggableProps}
																{...provided.dragHandleProps}
																className={`p-4 mb-4 rounded-md shadow-md bg-white ${
																	snapshot.isDragging ? 'ring-2 ring-blue-500' : ''
																}`}
															>
																<h3 className="font-bold">{task.title}</h3>
																<p className="text-sm text-gray-600">
																	{task.description}
																</p>
																<button
																	onClick={() => handleViewTask(task)}
																	className="mt-2 bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-1 px-2 rounded text-xs"
																>
																	View Details
																</button>
															</div>
														)}
													</Draggable>
												);
											})}
											{provided.placeholder}
										</div>
									)}
								</Droppable>
							</div>
						</div>
					))}
				</DragDropContext>
			</div>
			{isModalOpen && (
				<TaskModal
					task={selectedTask}
					onClose={handleCloseModal}
					onEdit={() => handleOpenFormModal(selectedTask)}
					isManager={isManager}
				/>
			)}
			{isFormModalOpen && isManager && (
				<TaskFormModal
					task={selectedTask}
					onSave={handleSaveTask}
					onClose={handleCloseFormModal}
					projects={projects}
					users={users}
				/>
			)}
		</div>
	);
}
