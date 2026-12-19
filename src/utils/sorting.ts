import { Task, SortOption, Priority } from '../types';

const priorityWeight: Record<Priority, number> = {
  High: 3,
  Medium: 2,
  Low: 1,
};

export const sortTasks = (tasks: Task[], sortOption: SortOption): Task[] => {
  // If Default, rely on the existing order from columnTaskIds.
  // The Column component will just map the IDs in order, so this function
  // might just return the tasks as they are for Default.
  if (sortOption === 'Default') {
    return tasks;
  }

  // Create a copy to avoid mutating the original array
  const sorted = [...tasks];

  if (sortOption === 'Priority') {
    sorted.sort((a, b) => {
      const weightA = priorityWeight[a.priority];
      const weightB = priorityWeight[b.priority];
      if (weightA !== weightB) {
        return weightB - weightA; // High to Low
      }
      return a.createdAt - b.createdAt; // Stable fallback
    });
  } else if (sortOption === 'DueDate') {
    sorted.sort((a, b) => {
      if (a.dueDate && b.dueDate) {
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      }
      if (a.dueDate && !b.dueDate) return -1;
      if (!a.dueDate && b.dueDate) return 1;
      return a.createdAt - b.createdAt; // Stable fallback
    });
  }

  return sorted;
};
