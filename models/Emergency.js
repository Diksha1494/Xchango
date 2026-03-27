import { createSupabaseModel } from './_supabaseModel';

const Emergency = createSupabaseModel({
  table: 'emergencies',
  relations: {
    postedBy: { table: 'users', localKey: 'postedBy' },
    userId: { table: 'users', localKey: 'userId' },
    helpedBy: { table: 'users', localKey: 'helpedBy' },
    responderId: { table: 'users', localKey: 'responderId' },
    targetedHelperIds: { table: 'users', localKey: 'targetedHelperIds', isArray: true },
    sessionId: { table: 'sessions', localKey: 'sessionId' },
  },
});

export default Emergency;
