import React, { useState, KeyboardEvent } from 'react';
import { DragState } from '../../types';
import { useBoardStore } from '../../store/boardStore';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { Trash2, Calendar, Tag as TagIcon } from 'lucide-react';
import { stringToColor, getInitials } from '../../utils/colors';
import { useOutsideClick } from '../../hooks/useOutsideClick';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '../ui/alert-dialog';
import { cn } from '../../lib/utils';
import { format, isBefore, startOfToday } from 'date-fns';

interface TaskCardProps {
  taskId: string;
  index: number;
  onDragStart: (dragState: DragState) => void;
}

const PRIORITY_COLORS = {
  High: 'bg-red-500 hover:bg-red-600 text-white',
  Medium: 'bg-orange-500 hover:bg-orange-600 text-white',
  Low: 'bg-emerald-500 hover:bg-emerald-600 text-white',
};

export const TaskCard = React.memo(({ taskId, index, onDragStart }: TaskCardProps) => {
  const task = useBoardStore(state => state.tasks[taskId]);
  const updateTask = useBoardStore(state => state.updateTask);
  const deleteTask = useBoardStore(state => state.deleteTask);
  const openTaskPanel = useBoardStore(state => state.openTaskPanel);

  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState('');

  if (!task) return null;

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setEditTitle(task.title);
    setIsEditing(true);
  };

  const handleSaveTitle = () => {
    if (editTitle.trim() && editTitle.trim() !== task.title) {
      updateTask(taskId, { title: editTitle.trim() });
    }
    setIsEditing(false);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      e.currentTarget.blur(); // Triggers onBlur which calls handleSaveTitle
    } else if (e.key === 'Escape') {
      setIsEditing(false);
    }
  };

  const handleDragStartEvent = (e: React.DragEvent) => {
    if (isEditing) {
      e.preventDefault();
      return;
    }
    e.dataTransfer.setData('text/plain', taskId);
    e.dataTransfer.effectAllowed = 'move';
    
    setTimeout(() => {
      onDragStart({ taskId, sourceColumn: task.status, sourceIndex: index });
    }, 0);
  };

  const isOverdue = task.dueDate && isBefore(new Date(task.dueDate), startOfToday()) && task.status !== 'done';

  const handleClick = () => {
    if (!isEditing) openTaskPanel(taskId);
  };

  return (
    <div
      className={cn(
        "group relative flex flex-col gap-2.5 rounded-lg border bg-card text-card-foreground shadow-sm p-4",
        "cursor-pointer active:cursor-grabbing hover:border-primary/30 transition-all duration-200",
        !isEditing && "hover:-translate-y-0.5 hover:shadow-md"
      )}
      role="button"
      tabIndex={0}
      draggable={!isEditing}
      onDragStart={handleDragStartEvent}
      onClick={handleClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleClick();
        }
      }}
      data-task-id={taskId}
    >
      {!isEditing && (
        <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10" onClick={e => e.stopPropagation()}>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive hover:bg-destructive/10">
                <Trash2 className="h-4 w-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete this task?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. You will have 5 seconds to undo this action.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => deleteTask(taskId)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                  Yes, delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      )}

      {isEditing ? (
        <div className="w-full" onClick={e => e.stopPropagation()}>
          <textarea
            autoFocus
            className="w-full min-h-[60px] p-2 text-sm bg-background border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-primary font-medium"
            value={editTitle}
            onChange={e => setEditTitle(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={handleSaveTitle}
          />
        </div>
      ) : (
        <h3 
          className="font-semibold text-sm leading-snug flex-1 select-none text-foreground/90 pr-8"
          onDoubleClick={handleDoubleClick}
        >
          {task.title}
        </h3>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Badge variant="secondary" className={cn("text-[10px] px-1.5 py-0 uppercase tracking-wider font-semibold", PRIORITY_COLORS[task.priority])}>
          {task.priority}
        </Badge>
        
        {task.tag && (
          <div className="flex items-center text-[11px] font-medium text-muted-foreground bg-muted px-1.5 py-0.5 rounded-sm">
            <TagIcon className="h-3 w-3 mr-1 opacity-70" />
            <span className="truncate max-w-[80px]">{task.tag}</span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between mt-1">
        {task.dueDate ? (
          <div className={cn("flex items-center text-[11px] font-medium", isOverdue ? "text-red-500" : "text-muted-foreground")}>
            <Calendar className="h-3 w-3 mr-1.5 opacity-70" />
            {format(new Date(task.dueDate), 'MMM d')}
          </div>
        ) : <div />}

        {task.assignee && (
          <div 
            className="flex items-center justify-center w-6 h-6 rounded-full text-[10px] font-bold text-white shadow-sm ring-1 ring-background"
            style={{ backgroundColor: stringToColor(task.assignee) }}
            title={task.assignee}
          >
            {getInitials(task.assignee)}
          </div>
        )}
      </div>
    </div>
  );
}, (prevProps, nextProps) => {
  return prevProps.taskId === nextProps.taskId && prevProps.index === nextProps.index;
});
