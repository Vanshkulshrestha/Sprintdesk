import React, { useState, KeyboardEvent, useEffect, useRef } from 'react';
import { ComboboxOption } from '../../types';
import { Input } from '../ui/input';
import { Button } from '../ui/button';
import { ChevronDown, Check, Plus } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';

interface ComboboxProps {
  options: ComboboxOption[];
  value: string | null;
  onChange: (value: string | null) => void;
  onCreate?: (name: string) => void;
  placeholder?: string;
  createPrefix?: string;
  renderOption?: (option: ComboboxOption) => React.ReactNode;
  renderValue?: (value: string) => React.ReactNode;
  allowClear?: boolean;
}

export function Combobox({
  options,
  value,
  onChange,
  onCreate,
  placeholder = 'Select...',
  createPrefix = 'Create',
  renderOption,
  renderValue,
  allowClear = true,
}: ComboboxProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const listRef = useRef<HTMLUListElement>(null);

  const filteredOptions = options.filter(opt =>
    opt.label.toLowerCase().includes(search.toLowerCase())
  );

  const exactMatch = options.find(opt => opt.label.toLowerCase() === search.toLowerCase().trim());
  const canCreate = onCreate && search.trim().length > 0 && !exactMatch;

  const totalItems = filteredOptions.length + (canCreate ? 1 : 0);

  useEffect(() => {
    if (isOpen) {
      setSearch('');
      setHighlightedIndex(0);
    }
  }, [isOpen]);

  const handleSelect = (selectedValue: string) => {
    onChange(selectedValue);
    setIsOpen(false);
  };

  const handleCreate = () => {
    if (canCreate && onCreate) {
      onCreate(search.trim());
      onChange(search.trim());
      setIsOpen(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault();
        setIsOpen(true);
      }
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      setIsOpen(false);
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIndex(prev => (prev < totalItems - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIndex(prev => (prev > 0 ? prev - 1 : 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (highlightedIndex < filteredOptions.length) {
        handleSelect(filteredOptions[highlightedIndex].label);
      } else if (canCreate) {
        handleCreate();
      }
    }
  };

  const selectedOption = options.find(opt => opt.label === value);

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={isOpen}
          className={cn("w-full justify-between font-normal", !value && "text-muted-foreground")}
        >
          {value ? (renderValue ? renderValue(value) : selectedOption?.label || value) : placeholder}
          <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>

      <PopoverContent className="w-[--radix-popover-trigger-width] min-w-[200px] p-0" align="start">
        <div className="flex items-center border-b px-3">
          <Input
            autoFocus
            className="flex h-9 w-full rounded-md bg-transparent py-3 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50 border-0 focus-visible:ring-0 focus-visible:ring-offset-0 px-0"
            placeholder="Search..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>
        <ul ref={listRef} className="max-h-[300px] overflow-y-auto p-1">
          {allowClear && value && search.length === 0 && (
            <li
              className={cn(
                "relative flex w-full cursor-pointer select-none items-center rounded-sm py-1.5 px-2 text-sm outline-none",
                highlightedIndex === 0 && "bg-accent text-accent-foreground"
              )}
              onClick={() => handleSelect('')}
              onMouseEnter={() => setHighlightedIndex(0)}
            >
              Clear selection
            </li>
          )}
          
          {filteredOptions.length === 0 && !canCreate && (
            <li className="py-6 text-center text-sm text-muted-foreground">
              No results found.
            </li>
          )}
          
          {filteredOptions.map((option, index) => {
            const actualIndex = (allowClear && value && search.length === 0) ? index + 1 : index;
            return (
              <li
                key={option.id}
                className={cn(
                  "relative flex w-full cursor-pointer select-none items-center rounded-sm py-1.5 px-2 text-sm outline-none",
                  highlightedIndex === actualIndex && "bg-accent text-accent-foreground"
                )}
                onClick={() => handleSelect(option.label)}
                onMouseEnter={() => setHighlightedIndex(actualIndex)}
              >
                <Check
                  className={cn(
                    "mr-2 h-4 w-4",
                    value === option.label ? "opacity-100" : "opacity-0"
                  )}
                />
                {renderOption ? renderOption(option) : option.label}
              </li>
            );
          })}
          
          {canCreate && (
            <li
              className={cn(
                "relative flex w-full cursor-pointer select-none items-center rounded-sm py-1.5 px-2 text-sm outline-none text-primary",
                highlightedIndex === totalItems - 1 && "bg-accent"
              )}
              onClick={handleCreate}
              onMouseEnter={() => setHighlightedIndex(totalItems - 1)}
            >
              <Plus className="mr-2 h-4 w-4" />
              {createPrefix} "{search.trim()}"
            </li>
          )}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
