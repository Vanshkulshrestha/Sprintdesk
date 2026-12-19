import React, { useMemo } from 'react';
import { useBoardStore } from '../../store/boardStore';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { X, Search, Moon, Sun } from 'lucide-react';
import { Combobox } from '../Combobox';
import { Priority } from '../../types';
import { Badge } from '../ui/badge';
import { useTheme } from '../ThemeProvider';
import { cn } from '../../lib/utils';

const PRIORITIES: Priority[] = ['High', 'Medium', 'Low'];

export function Filters() {
  const {
    searchQuery,
    setSearchQuery,
    filters,
    setFilters,
    clearFilters,
    assignees,
    tags,
    generateMockTasks,
  } = useBoardStore();

  const { theme, setTheme } = useTheme();

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (searchQuery.trim().length > 0) count++;
    if (filters.assignee) count++;
    if (filters.tag) count++;
    if (filters.priority.length > 0 && filters.priority.length < 3) count++;
    return count;
  }, [searchQuery, filters]);

  const togglePriority = (p: Priority) => {
    const current = filters.priority;
    if (current.includes(p)) {
      setFilters({ priority: current.filter(x => x !== p) });
    } else {
      setFilters({ priority: [...current, p] });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.ctrlKey && e.shiftKey && e.key === 'G') {
      e.preventDefault();
      generateMockTasks();
    }
  };

  return (
    <div 
      className="sticky top-0 z-30 flex flex-col md:flex-row items-center justify-between gap-4 py-3.5 px-6 bg-background/95 backdrop-blur-md border-b shadow-sm"
      onKeyDown={handleKeyDown}
      tabIndex={-1}
    >
      <div className="flex items-center gap-3 pr-4 md:border-r border-border/50">
        <h1 className="text-[17px] font-bold tracking-tight bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">SprintDesk</h1>
      </div>

      <div className="flex flex-1 items-center gap-3 w-full md:w-auto overflow-x-auto custom-scrollbar pb-1 md:pb-0">
        <div className="relative w-full min-w-[200px] max-w-md shrink-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground/70" />
          <Input
            type="text"
            placeholder="Search tasks..."
            className="pl-9 bg-muted/30 border-muted-foreground/20 w-full focus-visible:ring-1 focus-visible:bg-background transition-colors h-9"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center border border-muted-foreground/20 rounded-md p-0.5 bg-muted/20">
            {PRIORITIES.map(p => {
              const isActive = filters.priority.includes(p) || filters.priority.length === 0;
              return (
                <Badge
                  key={p}
                  variant={isActive ? 'default' : 'outline'}
                  className={cn(
                    "cursor-pointer mr-0.5 last:mr-0 rounded-sm px-2.5 py-0.5 text-xs transition-colors",
                    isActive ? "bg-primary text-primary-foreground font-semibold" : "opacity-60 hover:opacity-100 hover:bg-muted font-medium border-transparent text-muted-foreground"
                  )}
                  onClick={() => togglePriority(p)}
                >
                  {p}
                </Badge>
              );
            })}
          </div>

          <div className="w-[140px]">
            <Combobox
              options={assignees.map(a => ({ id: a, label: a }))}
              value={filters.assignee}
              onChange={(val) => setFilters({ assignee: val })}
              placeholder="Assignee"
              allowClear
            />
          </div>

          <div className="w-[120px]">
            <Combobox
              options={tags.map(t => ({ id: t, label: t }))}
              value={filters.tag}
              onChange={(val) => setFilters({ tag: val })}
              placeholder="Tag"
              allowClear
            />
          </div>

          {activeFilterCount > 0 && (
            <Button
              variant="secondary"
              size="sm"
              onClick={clearFilters}
              className="text-muted-foreground hover:text-foreground h-9 px-3 rounded-md border border-border/50 bg-muted/30 hover:bg-muted font-medium text-xs transition-all"
            >
              Clear
              <span className="ml-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-muted-foreground/20 text-[10px]">
                {activeFilterCount}
              </span>
              <X className="ml-1.5 h-3.5 w-3.5 opacity-70" />
            </Button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0 border-l border-border/50 pl-4">
        <Button
          variant="ghost"
          size="icon"
          className="h-9 w-9 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          title="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
        </Button>
      </div>
    </div>
  );
}
