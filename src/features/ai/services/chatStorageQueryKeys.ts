export const aiChatKeys = {
  all: ['ai-chat'] as const,
  sessions: (userId: string) => [...aiChatKeys.all, 'sessions', userId] as const,
  messages: (userId: string, sessionId: string) => [...aiChatKeys.all, 'messages', userId, sessionId] as const,
};
