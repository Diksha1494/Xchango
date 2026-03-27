import { createSupabaseModel } from './_supabaseModel';

const SkillRequest = createSupabaseModel({
  table: 'skill_requests',
  relations: {
    skillId: { table: 'skills', localKey: 'skillId' },
    requesterId: { table: 'users', localKey: 'requesterId' },
    teacherId: { table: 'users', localKey: 'teacherId' },
    conversationId: { table: 'conversations', localKey: 'conversationId' },
  },
});

export default SkillRequest;
