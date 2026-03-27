import { createSupabaseModel } from './_supabaseModel';

const Report = createSupabaseModel({
  table: 'reports',
  relations: {
    reporterId: { table: 'users', localKey: 'reporterId' },
    targetUserId: { table: 'users', localKey: 'targetUserId' },
  },
});

export default Report;
