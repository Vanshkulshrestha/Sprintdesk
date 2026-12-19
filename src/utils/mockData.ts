import { Task, ColumnId, Priority } from '../types';

const FIRST_NAMES = ['John', 'Sarah', 'Alex', 'Emma', 'Michael', 'Jessica', 'David', 'Olivia', 'James', 'Sophia'];
const LAST_NAMES = ['Doe', 'Lee', 'Kim', 'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller'];
const TAGS = ['Bug', 'Feature', 'Design', 'Docs', 'Enhancement', 'Refactor'];
const ADJECTIVES = ['Update', 'Fix', 'Create', 'Improve', 'Review', 'Design', 'Implement', 'Test', 'Document', 'Optimize'];
const NOUNS = ['Dashboard', 'API', 'Database', 'UI Component', 'Authentication', 'Navigation', 'Search', 'Filters', 'Export', 'Analytics'];

const getRandomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

const getRandomElement = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];

export const generateMockTask = (): Task => {
  const id = `task-${Date.now()}-${getRandomInt(1000, 9999)}`;
  const title = `${getRandomElement(ADJECTIVES)} ${getRandomElement(NOUNS)}`;
  const description = `This is an auto-generated description for the task: ${title}. Please ensure all requirements are met.`;
  const statuses: ColumnId[] = ['backlog', 'inProgress', 'done'];
  const status = getRandomElement(statuses);
  const priorities: Priority[] = ['Low', 'Medium', 'High'];
  const priority = getRandomElement(priorities);
  
  // Randomly assign a due date within the next 30 days or past 5 days, or null
  let dueDate: string | null = null;
  if (Math.random() > 0.3) {
    const date = new Date();
    date.setDate(date.getDate() + getRandomInt(-5, 30));
    dueDate = date.toISOString().split('T')[0];
  }

  const tag = Math.random() > 0.2 ? getRandomElement(TAGS) : null;
  const assignee = Math.random() > 0.2 ? `${getRandomElement(FIRST_NAMES)} ${getRandomElement(LAST_NAMES)}` : null;

  return {
    id,
    title,
    description,
    status,
    priority,
    dueDate,
    tag,
    assignee,
    createdAt: Date.now() - getRandomInt(0, 10000000),
  };
};

export const generateMockTasks = (count: number = 200): Task[] => {
  const tasks: Task[] = [];
  for (let i = 0; i < count; i++) {
    tasks.push(generateMockTask());
  }
  return tasks;
};
