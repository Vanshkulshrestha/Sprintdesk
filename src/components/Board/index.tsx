import React, { useState, useMemo } from 'react';
import { Column } from '../Column';
import { DragState, DropIndicatorState, ColumnId } from '../../types';
import { useBoardStore } from '../../store/boardStore';
import { calculateDropIndicator } from '../../utils/dnd';
import { Button } from '../ui/button';

export function Board() {
  const [draggedTask, setDraggedTask] = useState<DragState | null>(null);
  const [dropIndicator, setDropIndicator] = useState<DropIndicatorState | null>(null);

  const moveTask = useBoardStore(state => state.moveTask);
  const tasks = useBoardStore(state => state.tasks);
  const filters = useBoardStore(state => state.filters);
  const searchQuery = useBoardStore(state => state.searchQuery);
  const clearFilters = useBoardStore(state => state.clearFilters);

  const handleDragStart = (dragState: DragState) => {
    setDraggedTask(dragState);
  };

  const handleDragOverColumn = (e: React.DragEvent, columnId: ColumnId, visibleTaskIds: string[]) => {
    if (!draggedTask) return;
    const indicator = calculateDropIndicator(e, columnId, visibleTaskIds);
    setDropIndicator({ columnId, index: indicator.index });
  };

  const handleDragLeaveColumn = () => {
    setDropIndicator(null);
  };

  const handleDropTask = (columnId: ColumnId, insertBeforeTaskId: string | null) => {
    if (draggedTask) {
      moveTask(
        draggedTask.taskId,
        columnId,
        insertBeforeTaskId
      );
    }
    setDraggedTask(null);
    setDropIndicator(null);
  };

  const handleDragEndGlobal = () => {
    setDraggedTask(null);
    setDropIndicator(null);
  };

  // Compute No Results state
  const hasTasks = Object.keys(tasks).length > 0;
  const hasActiveFilters = searchQuery.trim().length > 0 || filters.assignee || filters.tag || filters.priority.length > 0;
  
  // Actually, to correctly know if ZERO tasks are visible, we could derive it here, 
  // but Column already filters. A simple global filter check:
  const noResults = useMemo(() => {
    if (!hasTasks || !hasActiveFilters) return false;
    
    let matchCount = 0;
    const query = searchQuery.trim().toLowerCase();
    
    Object.values(tasks).forEach(task => {
      if (query && !task.title.toLowerCase().includes(query)) return;
      if (filters.priority.length > 0 && !filters.priority.includes(task.priority)) return;
      if (filters.assignee && task.assignee !== filters.assignee) return;
      if (filters.tag && task.tag !== filters.tag) return;
      matchCount++;
    });
    
    return matchCount === 0;
  }, [tasks, searchQuery, filters, hasTasks, hasActiveFilters]);

  return (
    <div className="relative flex-1 overflow-x-auto overflow-y-hidden custom-scrollbar bg-background">
      <div 
        className="flex h-full p-6 gap-6 items-start w-max min-w-full"
        onDragEnd={handleDragEndGlobal}
      >
        <Column 
          id="backlog" 
          title="Backlog" 
          draggedTask={draggedTask}
          dropIndicator={dropIndicator}
          onDragStart={handleDragStart}
          onDragOverColumn={handleDragOverColumn}
          onDragLeaveColumn={handleDragLeaveColumn}
          onDropTask={handleDropTask}
        />
        <Column 
          id="inProgress" 
          title="In Progress" 
          draggedTask={draggedTask}
          dropIndicator={dropIndicator}
          onDragStart={handleDragStart}
          onDragOverColumn={handleDragOverColumn}
          onDragLeaveColumn={handleDragLeaveColumn}
          onDropTask={handleDropTask}
        />
        <Column 
          id="done" 
          title="Done" 
          draggedTask={draggedTask}
          dropIndicator={dropIndicator}
          onDragStart={handleDragStart}
          onDragOverColumn={handleDragOverColumn}
          onDragLeaveColumn={handleDragLeaveColumn}
          onDropTask={handleDropTask}
        />
      </div>

      {noResults && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <div className="flex flex-col items-center justify-center p-8 bg-card border rounded-xl shadow-lg max-w-md text-center">
            <h3 className="text-lg font-semibold mb-2">No tasks match your filters.</h3>
            <p className="text-muted-foreground mb-6">Try adjusting your search or filter criteria to find what you're looking for.</p>
            <Button onClick={clearFilters}>Clear Filters</Button>
          </div>
        </div>
      )}
    </div>
  );
}
