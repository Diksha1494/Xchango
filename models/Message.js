import { createSupabaseModel } from './_supabaseModel';

const Message = createSupabaseModel({
  table: 'messages',
  relations: {
    conversationId: { table: 'conversations', localKey: 'conversationId' },
    senderId: { table: 'users', localKey: 'senderId' },
    receiverId: { table: 'users', localKey: 'receiverId' },
  },
});

export default Message;
