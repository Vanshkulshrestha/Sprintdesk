import React from 'react';
import { Board } from './components/Board';
import { Filters } from './components/Filters';
import { TaskPanel } from './components/TaskPanel';
import { UndoToast } from './components/Toast';
import { ThemeProvider } from './components/ThemeProvider';

function App() {
  return (
    <ThemeProvider defaultTheme="light" storageKey="sprintdesk-theme">
      <div className="flex flex-col h-screen w-full bg-background text-foreground overflow-hidden font-sans">
        <Filters />
        <Board />
        <TaskPanel />
        <UndoToast />
      </div>
    </ThemeProvider>
  );
}

export default App;
