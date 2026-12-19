import React, { useState, useEffect, KeyboardEvent } from 'react';
import { useBoardStore } from '../../store/boardStore';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Combobox } from '../Combobox';
import { X, Calendar as CalendarIcon, Save } from 'lucide-react';
import { ColumnId, Priority } from '../../types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { format, isBefore, startOfToday } from 'date-fns';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../ui/alert-dialog';
import { cn } from '../../lib/utils';
import { Badge } from '../ui/badge';

const ALL_COLUMNS: { id: ColumnId; label: string }[] = [
  { id: 'backlog', label: 'Backlog' },
  { id: 'inProgress', label: 'In Progress' },
  { id: 'done', label: 'Done' },
];

const PRIORITIES: Priority[] = ['Low', 'Medium', 'High'];
const PRIORITY_COLORS = {
  High: 'bg-red-500 hover:bg-red-600 text-white',
  Medium: 'bg-orange-500 hover:bg-orange-600 text-white',
  Low: 'bg-emerald-500 hover:bg-emerald-600 text-white',
};

export function TaskPanel() {
  const { 
    selectedTaskId, 
    isTaskPanelOpen, 
    closeTaskPanel, 
    tasks, 
    updateTask, 
    moveTask,
    assignees,
    tags,
    addAssignee,
    addTag,
    columnTaskIds
  } = useBoardStore();

  const task = selectedTaskId ? tasks[selectedTaskId] : null;

  const [draftTitle, setDraftTitle] = useState('');
  const [draftDescription, setDraftDescription] = useState('');
  const [draftPriority, setDraftPriority] = useState<Priority>('Medium');
  const [draftDueDate, setDraftDueDate] = useState<string | null>(null);
  const [draftAssignee, setDraftAssignee] = useState<string | null>(null);
  const [draftTag, setDraftTag] = useState<string | null>(null);
  const [draftStatus, setDraftStatus] = useState<ColumnId>('backlog');
  
  const [titleError, setTitleError] = useState('');
  const [showDiscardAlert, setShowDiscardAlert] = useState(false);

  useEffect(() => {
    if (isTaskPanelOpen && task) {
      setDraftTitle(task.title);
      setDraftDescription(task.description);
      setDraftPriority(task.priority);
      setDraftDueDate(task.dueDate);
      setDraftAssignee(task.assignee);
      setDraftTag(task.tag);
      setDraftStatus(task.status);
      setTitleError('');
    }
  }, [isTaskPanelOpen, task]);

  const isDirty = task ? (
    draftTitle !== task.title || 
    draftDescription !== task.description ||
    draftPriority !== task.priority ||
    (draftDueDate || null) !== (task.dueDate || null) ||
    (draftAssignee || null) !== (task.assignee || null) ||
    (draftTag || null) !== (task.tag || null) ||
    draftStatus !== task.status
  ) : false;

  const attemptClose = () => {
    if (!isDirty) {
      closeTaskPanel();
    } else {
      setShowDiscardAlert(true);
    }
  };

  // Global Esc key listener
  useEffect(() => {
    const handleKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        const activeEl = document.activeElement as HTMLElement;
        const isInput = activeEl.tagName === 'INPUT' || activeEl.tagName === 'TEXTAREA' || activeEl.getAttribute('role') === 'combobox';
        
        if (isInput) {
          activeEl.blur();
          return;
        }
        
        if (isTaskPanelOpen) {
          attemptClose();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isTaskPanelOpen, isDirty, task]);

  if (!isTaskPanelOpen || !task) return null;

  const handleSaveDrafts = () => {
    if (!selectedTaskId || !task) return;

    if (!draftTitle.trim()) {
      setTitleError('Title is required');
      return;
    }

    if (draftStatus !== task.status) {
      moveTask(selectedTaskId, draftStatus, null);
    }

    updateTask(selectedTaskId, { 
      title: draftTitle.trim(),
      description: draftDescription.trim(),
      priority: draftPriority,
      dueDate: draftDueDate,
      assignee: draftAssignee,
      tag: draftTag
    });
    
    closeTaskPanel();
  };

  const handleDiscard = () => {
    setShowDiscardAlert(false);
    closeTaskPanel();
  };

  const handleTitleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSaveDrafts();
    }
  };

  const handleDescKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      e.preventDefault();
      handleSaveDrafts();
    }
  };

  const availableColumns = ALL_COLUMNS.filter(col => col.id !== draftStatus);
  const isOverdue = draftDueDate && isBefore(new Date(draftDueDate), startOfToday()) && draftStatus !== 'done';

  return (
    <>
      {/* Invisible backdrop for click-outside */}
      <div 
        className="fixed inset-0 z-40 bg-background/20 backdrop-blur-sm transition-opacity" 
        onClick={attemptClose}
      />

      <div 
        className="fixed top-0 right-0 h-full w-[450px] max-w-full bg-card border-l shadow-2xl z-50 flex flex-col animate-in slide-in-from-right-full duration-200"
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            if (e.target instanceof HTMLTextAreaElement) return;
            if (e.defaultPrevented) return;
            e.preventDefault();
            handleSaveDrafts();
          }
        }}
      >
        <div className="flex items-center justify-between p-5 border-b bg-muted/10">
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider pr-4">Task Details</h2>
          <Button variant="ghost" size="icon" onClick={attemptClose} className="shrink-0 text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar bg-background">
          
          {/* Metadata Section */}
          <div className="flex flex-wrap items-center gap-3 pb-2 border-b border-border/50">
            <Select value={draftStatus} onValueChange={(val: ColumnId) => setDraftStatus(val)}>
              <SelectTrigger className="w-auto h-8 text-xs bg-muted/30 border-0 hover:bg-muted/50 transition-colors">
                <SelectValue placeholder="Status">
                  {ALL_COLUMNS.find(c => c.id === draftStatus)?.label}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {availableColumns.map(col => (
                  <SelectItem key={col.id} value={col.id}>{col.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Badge variant="secondary" className={cn("text-[11px] px-2.5 py-0.5", PRIORITY_COLORS[draftPriority])}>
              {draftPriority} Priority
            </Badge>

            <div className="text-[11px] text-muted-foreground ml-auto font-medium">
              Created {format(new Date(task.createdAt), 'MMM d, yyyy')}
            </div>
          </div>

          {/* Title Draft */}
          <div className="space-y-1">
            <Textarea
              autoFocus
              value={draftTitle}
              onChange={e => {
                setDraftTitle(e.target.value);
                if (titleError) setTitleError('');
              }}
              onKeyDown={handleTitleKeyDown}
              placeholder="Task Title"
              className={cn(
                "resize-none font-semibold text-2xl min-h-[60px] border-0 px-0 shadow-none focus-visible:ring-0 placeholder:text-muted-foreground/50 bg-transparent rounded-none",
                titleError && "placeholder:text-destructive/50"
              )}
            />
            {titleError && (
              <p className="text-[11px] font-medium text-destructive px-1">{titleError}</p>
            )}
          </div>

          {/* Properties Card */}
          <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-4 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Assignee</label>
                <Combobox
                  options={assignees.map(a => ({ id: a, label: a }))}
                  value={draftAssignee}
                  onChange={val => setDraftAssignee(val)}
                  onCreate={name => {
                    addAssignee(name);
                    setDraftAssignee(name);
                  }}
                  placeholder="Unassigned"
                  allowClear
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Tag</label>
                <Combobox
                  options={tags.map(t => ({ id: t, label: t }))}
                  value={draftTag}
                  onChange={val => setDraftTag(val)}
                  onCreate={tag => {
                    addTag(tag);
                    setDraftTag(tag);
                  }}
                  placeholder="No Tag"
                  allowClear
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Due Date</label>
                <div className="relative">
                  <Input
                    type="date"
                    value={draftDueDate || ''}
                    onChange={e => setDraftDueDate(e.target.value || null)}
                    className={cn("w-full pl-8 h-9 text-sm transition-colors", isOverdue && "text-red-500 border-red-500/50 bg-red-500/5 focus-visible:ring-red-500")}
                  />
                  <CalendarIcon className={cn("absolute left-2.5 top-2.5 h-4 w-4", isOverdue ? "text-red-500" : "text-muted-foreground")} />
                </div>
              </div>
              
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Priority</label>
                <Select value={draftPriority} onValueChange={(val: Priority) => setDraftPriority(val)}>
                  <SelectTrigger className="h-9">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PRIORITIES.map(p => (
                      <SelectItem key={p} value={p}>{p}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Description Draft */}
          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Description</label>
              <span className="text-[10px] text-muted-foreground/60">Ctrl + Enter to save</span>
            </div>
            <Textarea
              value={draftDescription}
              onChange={e => setDraftDescription(e.target.value)}
              onKeyDown={handleDescKeyDown}
              className="min-h-[200px] resize-y leading-relaxed text-sm bg-muted/10 border-border/60 hover:bg-muted/20 transition-colors focus:bg-background"
              placeholder="Add a more detailed description..."
            />
          </div>
        </div>

        <div className="p-4 border-t bg-muted/10 flex items-center justify-end gap-3 z-10 shadow-[0_-4px_10px_-5px_rgba(0,0,0,0.05)]">
          <Button variant="outline" onClick={attemptClose} className="h-9 font-medium text-sm">
            Cancel
          </Button>
          <Button onClick={handleSaveDrafts} disabled={!isDirty} className="min-w-[120px] h-9 font-medium text-sm transition-all">
            <Save className="mr-2 h-4 w-4" />
            Save Changes
          </Button>
        </div>
      </div>

      <AlertDialog open={showDiscardAlert} onOpenChange={setShowDiscardAlert}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              You have unsaved changes.
            </AlertDialogTitle>
            <AlertDialogDescription>
              Save before closing?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex sm:justify-between items-center w-full sm:w-full">
            <Button variant="ghost" onClick={() => setShowDiscardAlert(false)}>
              Cancel
            </Button>
            <div className="flex items-center gap-2">
              <Button 
                variant="destructive"
                onClick={handleDiscard}
              >
                Discard
              </Button>
              <Button 
                variant="default"
                onClick={() => {
                  setShowDiscardAlert(false);
                  handleSaveDrafts();
                }}
              >
                Save & Close
              </Button>
            </div>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
