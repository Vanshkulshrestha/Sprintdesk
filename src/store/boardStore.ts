import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { BoardState, ColumnId, Task, UndoAction, Priority, SortOption, DragState, DropIndicatorState } from '../types';
import { generateMockTasks } from '../utils/mockData';

const INITIAL_COLUMNS: ColumnId[] = ['backlog', 'inProgress', 'done'];

export const useBoardStore = create<BoardState>()(
  persist(
    (set, get) => ({
      tasks: {},
      columnTaskIds: {
        backlog: [],
        inProgress: [],
        done: [],
      },
      assignees: ['John Doe', 'Sarah Lee', 'Alex Kim'],
      tags: ['Bug', 'Feature', 'Design', 'Docs'],
      sortBy: {
        backlog: 'Default',
        inProgress: 'Default',
        done: 'Default',
      },

      searchQuery: '',
      filters: {
        priority: [],
        assignee: null,
        tag: null,
      },
      undoAction: null,
      
      selectedTaskId: null,
      isTaskPanelOpen: false,

      addTask: (columnId, taskData) => set((state) => {
        const id = `task-${Date.now()}`;
        const newTask: Task = {
          id,
          title: taskData?.title || 'New Task',
          description: taskData?.description || '',
          status: columnId,
          priority: (taskData?.priority || '') as Priority,
          dueDate: taskData?.dueDate || null,
          tag: taskData?.tag || null,
          assignee: taskData?.assignee || null,
          createdAt: Date.now(),
        };

        return {
          tasks: { ...state.tasks, [id]: newTask },
          columnTaskIds: {
            ...state.columnTaskIds,
            [columnId]: [id, ...state.columnTaskIds[columnId]],
          },
          selectedTaskId: id,
          isTaskPanelOpen: true,
        };
      }),

      updateTask: (taskId, updates) => set((state) => {
        const task = state.tasks[taskId];
        if (!task) return state;
        return {
          tasks: {
            ...state.tasks,
            [taskId]: { ...task, ...updates },
          },
        };
      }),

      deleteTask: (taskId) => set((state) => {
        const task = state.tasks[taskId];
        if (!task) return state;

        const originalColumnId = task.status;
        const columnArr = state.columnTaskIds[originalColumnId];
        const originalIndex = columnArr.indexOf(taskId);

        const newTasks = { ...state.tasks };
        delete newTasks[taskId];

        const newColumnTaskIds = { ...state.columnTaskIds };
        newColumnTaskIds[originalColumnId] = columnArr.filter(id => id !== taskId);

        return {
          tasks: newTasks,
          columnTaskIds: newColumnTaskIds,
          undoAction: {
            type: 'DELETE',
            data: {
              task,
              originalColumnId,
              originalIndex,
            },
            timestamp: Date.now(),
          },
        };
      }),

      moveTask: (taskId, destCol, insertBeforeTaskId) => set((state) => {
        const task = state.tasks[taskId];
        if (!task) return state;
        const sourceCol = task.status;

        // 1. Find the absolute original index in the source column (for undo purposes)
        const originalIndex = state.columnTaskIds[sourceCol].indexOf(taskId);

        // 2. Deep copy column arrays and forcibly remove the task from ALL columns to absolutely prevent duplication
        const newColumnTaskIds = {
          backlog: state.columnTaskIds.backlog.filter(id => id !== taskId),
          inProgress: state.columnTaskIds.inProgress.filter(id => id !== taskId),
          done: state.columnTaskIds.done.filter(id => id !== taskId),
        };

        // 3. Insert into destination column
        const destArr = newColumnTaskIds[destCol];
        let destIndex = destArr.length;
        
        if (insertBeforeTaskId) {
          if (insertBeforeTaskId === taskId) {
            // Snapping back to itself! We want to insert it back at its exact original position
            destIndex = originalIndex !== -1 ? originalIndex : destArr.length;
          } else {
            const insertIdx = destArr.indexOf(insertBeforeTaskId);
            if (insertIdx !== -1) {
              destIndex = insertIdx;
            }
          }
        }

        destArr.splice(destIndex, 0, taskId);

        // 4. Update task status
        const updatedTask = { ...task, status: destCol };

        return {
          columnTaskIds: newColumnTaskIds,
          tasks: { ...state.tasks, [taskId]: updatedTask },
          undoAction: {
            type: 'MOVE',
            data: {
              taskId,
              sourceColumn: sourceCol,
              sourceIndex: originalIndex !== -1 ? originalIndex : 0,
              destinationColumn: destCol,
              destinationIndex: destIndex,
            },
            timestamp: Date.now(),
          },
        };
      }),

      setSearchQuery: (query) => set({ searchQuery: query }),
      setFilters: (filters) => set((state) => ({ filters: { ...state.filters, ...filters } })),
      clearFilters: () => set({
        searchQuery: '',
        filters: { priority: [], assignee: null, tag: null },
      }),
      setSortBy: (columnId, sort) => set((state) => ({
        sortBy: { ...state.sortBy, [columnId]: sort },
      })),

      addAssignee: (name) => set((state) => {
        if (state.assignees.includes(name)) return state;
        return { assignees: [...state.assignees, name] };
      }),
      addTag: (tag) => set((state) => {
        if (state.tags.includes(tag)) return state;
        return { tags: [...state.tags, tag] };
      }),

      setUndoAction: (action) => set({ undoAction: action }),
      
      executeUndo: () => set((state) => {
        const { undoAction } = state;
        if (!undoAction) return state;

        if (undoAction.type === 'DELETE') {
          const { task, originalColumnId, originalIndex } = undoAction.data;
          const colTasks = Array.from(state.columnTaskIds[originalColumnId]);
          colTasks.splice(originalIndex, 0, task.id);
          return {
            tasks: { ...state.tasks, [task.id]: task },
            columnTaskIds: { ...state.columnTaskIds, [originalColumnId]: colTasks },
            undoAction: null,
          };
        }

        if (undoAction.type === 'MOVE') {
          const { taskId, sourceColumn, sourceIndex, destinationColumn, destinationIndex } = undoAction.data;
          
          const destArr = Array.from(state.columnTaskIds[destinationColumn]);
          
          // It's possible the task moved again, but for single-level undo we just assume state is predictable.
          // Wait, if it moved again, the index might be wrong. But undo is usually immediately clicked.
          const currentDestIndex = destArr.indexOf(taskId);
          if (currentDestIndex !== -1) {
            destArr.splice(currentDestIndex, 1);
          } else {
             destArr.splice(destinationIndex, 1);
          }

          const sourceArr = sourceColumn === destinationColumn ? destArr : Array.from(state.columnTaskIds[sourceColumn]);
          sourceArr.splice(sourceIndex, 0, taskId);

          const task = state.tasks[taskId];
          
          return {
            tasks: { ...state.tasks, [taskId]: { ...task, status: sourceColumn } },
            columnTaskIds: {
              ...state.columnTaskIds,
              [destinationColumn]: destArr,
              [sourceColumn]: sourceArr,
            },
            undoAction: null,
          };
        }

        return state;
      }),

      openTaskPanel: (taskId) => set({ selectedTaskId: taskId, isTaskPanelOpen: true }),
      closeTaskPanel: () => set({ isTaskPanelOpen: false }),

      generateMockTasks: () => set((state) => {
        const newTasks = generateMockTasks(200);
        const tasksRecord = { ...state.tasks };
        const colIds = { ...state.columnTaskIds };
        
        newTasks.forEach(t => {
          tasksRecord[t.id] = t;
          colIds[t.status] = [t.id, ...colIds[t.status]];
        });

        return {
          tasks: tasksRecord,
          columnTaskIds: colIds,
        };
      }),
    }),
    {
      name: 'sprintdesk-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        tasks: state.tasks,
        columnTaskIds: state.columnTaskIds,
        assignees: state.assignees,
        tags: state.tags,
        sortBy: state.sortBy,
      }),
    }
  )
);
