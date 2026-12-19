import { ColumnId } from '../types';

export const calculateDropIndicator = (
  e: React.DragEvent,
  columnId: ColumnId,
  tasks: string[]
): { index: number } => {
  const container = e.currentTarget as HTMLElement;
  const cards = Array.from(container.querySelectorAll('[data-task-id]'));
  
  // If the column is empty, drop at index 0
  if (cards.length === 0) {
    return { index: 0 };
  }

  // Find the closest card below the cursor
  let closestCard: Element | null = null;
  let closestOffset = Number.NEGATIVE_INFINITY;

  for (const card of cards) {
    const box = card.getBoundingClientRect();
    const offset = e.clientY - (box.top + box.height / 2);
    
    // We are above this card
    if (offset < 0 && offset > closestOffset) {
      closestOffset = offset;
      closestCard = card;
    }
  }

  if (closestCard) {
    const taskId = closestCard.getAttribute('data-task-id');
    const index = tasks.findIndex(id => id === taskId);
    return { index: index !== -1 ? index : tasks.length };
  }

  // If no card is below the cursor, drop at the end
  return { index: tasks.length };
};
