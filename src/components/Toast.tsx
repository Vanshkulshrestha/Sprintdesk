import { useEffect, useState } from 'react';
import { useBoardStore } from '../store/boardStore';
import { Button } from './ui/button';
import { X } from 'lucide-react';

const COLUMN_NAMES = {
  backlog: 'Backlog',
  inProgress: 'In Progress',
  done: 'Done',
};

export function UndoToast() {
  const { undoAction, executeUndo, setUndoAction } = useBoardStore();
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    if (!undoAction) {
      setProgress(100);
      return;
    }

    const duration = 5000;
    const interval = 50;
    const steps = duration / interval;
    let currentStep = 0;

    const timer = setInterval(() => {
      currentStep++;
      setProgress(100 - (currentStep / steps) * 100);

      if (currentStep >= steps) {
        clearInterval(timer);
        setUndoAction(null);
      }
    }, interval);

    return () => clearInterval(timer);
  }, [undoAction, setUndoAction]);

  if (!undoAction) return null;

  const getMessage = () => {
    if (undoAction.type === 'DELETE') return 'Task deleted.';
    if (undoAction.type === 'MOVE') return `Moved to ${COLUMN_NAMES[undoAction.data.destinationColumn]}.`;
    return 'Action completed.';
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 w-80 bg-popover text-popover-foreground border shadow-lg rounded-lg overflow-hidden animate-in slide-in-from-bottom-4 fade-in">
      <div className="p-4 flex items-center justify-between">
        <span className="text-sm font-medium">{getMessage()}</span>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={executeUndo} className="h-8 font-semibold text-primary">
            Undo
          </Button>
          <Button variant="ghost" size="icon" onClick={() => setUndoAction(null)} className="h-8 w-8 text-muted-foreground">
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>
      <div className="h-1 bg-secondary w-full">
        <div 
          className="h-full bg-primary transition-all duration-75 ease-linear"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
