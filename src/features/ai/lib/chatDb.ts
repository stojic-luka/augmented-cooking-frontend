import Dexie, { type EntityTable } from 'dexie';
import type { ChatSession, ChatMessage } from '../types';

export const chatDb = new Dexie('augmented-cooking-chat') as Dexie & {
  sessions: EntityTable<ChatSession, 'id'>;
  messages: EntityTable<ChatMessage, 'id'>;
};

chatDb.version(2).stores({
  sessions: 'id, userId, updatedAt, [userId+updatedAt]',
  messages: 'id, userId, sessionId, [userId+sessionId+createdAt]',
});
