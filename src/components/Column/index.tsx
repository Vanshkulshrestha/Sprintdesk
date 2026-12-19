import React, { useMemo } from 'react';
import { ColumnId, DragState, DropIndicatorState, SortOption } from '../../types';
import { useBoardStore } from '../../store/boardStore';
import { TaskCard } from '../TaskCard';
import { Button } from '../ui/button';
import { Plus, ArrowDownUp } from 'lucide-react';
import { sortTasks } from '../../utils/sorting';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { useDebounce } from '../../hooks/useDebounce';
import { calculateDropIndicator } from '../../utils/dnd';

interface ColumnProps {
  id: ColumnId;
  title: string;
  draggedTask: DragState | null;
  dropIndicator: DropIndicatorState | null;
  onDragStart: (dragState: DragState) => void;
  onDragOverColumn: (e: React.DragEvent, columnId: ColumnId, visibleTaskIds: string[]) => void;
  onDragLeaveColumn: () => void;
  onDropTask: (columnId: ColumnId, insertBeforeTaskId: string | null) => void;
}

export function Column({
  id,
  title,
  draggedTask,
  dropIndicator,
  onDragStart,
  onDragOverColumn,
  onDragLeaveColumn,
  onDropTask
}: ColumnProps) {
  const columnTaskIds = useBoardStore(state => state.columnTaskIds[id]);
  const tasksRecord = useBoardStore(state => state.tasks);
  const sortBy = useBoardStore(state => state.sortBy[id]);
  const setSortBy = useBoardStore(state => state.setSortBy);
  const addTask = useBoardStore(state => state.addTask);
  
  const filters = useBoardStore(state => state.filters);
  const searchQuery = useBoardStore(state => state.searchQuery);
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  const visibleTasks = useMemo(() => {
    // 1. Gather tasks in this column
    const colTasks = columnTaskIds.map(taskId => tasksRecord[taskId]).filter(Boolean);

    // 2. Filter (AND Logic)
    const filtered = colTasks.filter(task => {
      // Search
      if (debouncedSearchQuery.trim()) {
        const query = debouncedSearchQuery.toLowerCase();
        if (!task.title.toLowerCase().includes(query)) return false;
      }

      // Priority
      if (filters.priority.length > 0) {
        if (!filters.priority.includes(task.priority)) return false;
      }

      // Assignee
      if (filters.assignee) {
        if (task.assignee !== filters.assignee) return false;
      }

      // Tag
      if (filters.tag) {
        if (task.tag !== filters.tag) return false;
      }

      return true;
    });

    // 3. Sort
    return sortTasks(filtered, sortBy);
  }, [columnTaskIds, tasksRecord, debouncedSearchQuery, filters, sortBy]);

  const visibleTaskIds = visibleTasks.map(t => t.id);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); // Necessary to allow dropping
    onDragOverColumn(e, id, visibleTaskIds);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const insertBeforeTaskId = dropIndicator?.index !== undefined && dropIndicator.index < visibleTasks.length 
      ? visibleTasks[dropIndicator.index].id 
      : null;
    onDropTask(id, insertBeforeTaskId);
  };

  return (
    <div 
      className="flex flex-col w-full min-w-[320px] max-w-[360px] bg-muted/30 rounded-xl p-3 h-fit max-h-full border border-border/50 shadow-sm"
    >
      <div className="flex items-center justify-between mb-4 px-1 sticky top-0 bg-transparent z-10 backdrop-blur-sm">
        <h2 className="font-semibold text-[15px] text-foreground flex items-center gap-2">
          {title}
          <span className="bg-primary/10 text-primary font-bold py-0.5 px-2.5 rounded-full text-[11px] leading-tight flex items-center justify-center">
            {visibleTasks.length}
          </span>
        </h2>
        
        <div className="flex items-center gap-0.5">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:bg-muted/50 rounded-md">
                <ArrowDownUp className="h-3.5 w-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Sort by</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setSortBy(id, 'Default')} className={sortBy === 'Default' ? 'bg-accent' : ''}>
                Default (Manual)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortBy(id, 'Priority')} className={sortBy === 'Priority' ? 'bg-accent' : ''}>
                Priority
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortBy(id, 'DueDate')} className={sortBy === 'DueDate' ? 'bg-accent' : ''}>
                Due Date
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          
          <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-md" onClick={() => addTask(id)}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div 
        className="flex-1 overflow-y-auto overflow-x-hidden min-h-[150px] rounded-lg p-1 custom-scrollbar"
        onDragOver={handleDragOver}
        onDragLeave={onDragLeaveColumn}
        onDrop={handleDrop}
      >
        {visibleTasks.length === 0 ? (
          <div className="h-[120px] flex items-center justify-center border-2 border-dashed border-border/60 rounded-lg bg-background/30 mt-1">
            <span className="text-[13px] text-muted-foreground text-center px-4 font-medium">
              No tasks here.<br/>Click Add Task to get started.
            </span>
          </div>
        ) : (
          <div className="flex flex-col gap-2 pb-1">
            {visibleTasks.map((task, index) => (
              <React.Fragment key={task.id}>
                {dropIndicator?.columnId === id && dropIndicator.index === index && (
                  <div className="h-1 w-full bg-primary rounded-full shadow-[0_0_8px_rgba(59,130,246,0.5)] my-0.5 transition-all" />
                )}
                
                <div className={draggedTask?.taskId === task.id ? 'opacity-40 grayscale-[0.2]' : ''}>
                  <TaskCard 
                    taskId={task.id} 
                    index={index} 
                    onDragStart={onDragStart} 
                  />
                </div>
              </React.Fragment>
            ))}
            
            {/* Drop indicator at the very bottom */}
            {dropIndicator?.columnId === id && dropIndicator.index === visibleTasks.length && (
              <div className="h-1 w-full bg-primary rounded-full shadow-[0_0_8px_rgba(59,130,246,0.5)] mt-1 transition-all" />
            )}
          </div>
        )}
      </div>
      
      <Button 
        variant="ghost" 
        className="mt-3 w-full justify-start text-muted-foreground hover:text-foreground hover:bg-muted/50 font-medium text-[13px]"
        onClick={() => addTask(id)}
      >
        <Plus className="mr-2 h-4 w-4" />
        Add Task
      </Button>
    </div>
  );
}
