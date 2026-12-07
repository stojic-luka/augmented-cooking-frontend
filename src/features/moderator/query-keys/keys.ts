export const moderatorKeys = {
  all: ['moderator'] as const,
  // Keep the infinite-query cache separate from the previous array-shaped
  // pending-recipes query cache.
  pendingRecipes: () => [...moderatorKeys.all, 'pending-recipes', 'infinite'] as const,
  pendingRecipeCount: () => [...moderatorKeys.all, 'pending-recipes', 'count'] as const,
  reviews: () => [...moderatorKeys.all, 'reviews'] as const,
  reports: () => [...moderatorKeys.all, 'reports'] as const,
  tickets: () => [...moderatorKeys.all, 'tickets'] as const,
  ticketMessages: (ticketId: string) => [...moderatorKeys.all, 'ticket-messages', ticketId] as const,
};
