import { createSupabaseModel } from './_supabaseModel';

const Conversation = createSupabaseModel({
  table: 'conversations',
  relations: {
    participants: { table: 'users', localKey: 'participants', isArray: true },
    skillRequestId: { table: 'skill_requests', localKey: 'skillRequestId' },
  },
});

export default Conversation;
