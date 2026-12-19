export type Priority = 'Low' | 'Medium' | 'High';
export type ColumnId = 'backlog' | 'inProgress' | 'done';
export type SortOption = 'Default' | 'Priority' | 'DueDate';

export interface Task {
  id: string;
  title: string;
  description: string;
  status: ColumnId;
  priority: Priority;
  dueDate: string | null; // ISO Date string
  tag: string | null;
  assignee: string | null;
  createdAt: number;
}

export type UndoAction = 
  | {
      type: 'DELETE';
      data: {
        task: Task;
        originalColumnId: ColumnId;
        originalIndex: number;
      };
      timestamp: number;
    }
  | {
      type: 'MOVE';
      data: {
        taskId: string;
        sourceColumn: ColumnId;
        sourceIndex: number;
        destinationColumn: ColumnId;
        destinationIndex: number;
      };
      timestamp: number;
    };

export interface ComboboxOption {
  id: string;
  label: string;
}

export interface DragState {
  taskId: string;
  sourceColumn: ColumnId;
  sourceIndex: number;
}

export interface DropIndicatorState {
  columnId: ColumnId;
  index: number;
}

export interface BoardState {
  tasks: Record<string, Task>;
  columnTaskIds: Record<ColumnId, string[]>;
  assignees: string[];
  tags: string[];
  sortBy: Record<ColumnId, SortOption>;
  searchQuery: string;
  filters: {
    priority: Priority[];
    assignee: string | null;
    tag: string | null;
  };
  undoAction: UndoAction | null;
  selectedTaskId: string | null;
  isTaskPanelOpen: boolean;

  addTask: (columnId: ColumnId, taskData?: Partial<Task>) => void;
  updateTask: (taskId: string, updates: Partial<Task>) => void;
  deleteTask: (taskId: string) => void;
  moveTask: (taskId: string, destCol: ColumnId, insertBeforeTaskId: string | null) => void;
  setSearchQuery: (query: string) => void;
  setFilters: (filters: Partial<BoardState['filters']>) => void;
  clearFilters: () => void;
  setSortBy: (columnId: ColumnId, sort: SortOption) => void;
  addAssignee: (name: string) => void;
  addTag: (tag: string) => void;
  setUndoAction: (action: UndoAction | null) => void;
  executeUndo: () => void;
  openTaskPanel: (taskId: string) => void;
  closeTaskPanel: () => void;
  generateMockTasks: () => void;
}
