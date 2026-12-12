export const todoKeys = {
  all: ['todo'] as const,
  tasks: (userId: string | undefined) =>
    [...todoKeys.all, 'tasks', userId] as const,
  lists: (userId: string | undefined) =>
    [...todoKeys.all, 'lists', userId] as const,
  columns: (userId: string | undefined) =>
    [...todoKeys.all, 'columns', userId] as const,
};
