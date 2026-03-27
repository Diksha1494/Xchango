import { createSupabaseModel } from './_supabaseModel';

const Community = createSupabaseModel({
  table: 'communities',
  relations: {
    members: { table: 'users', localKey: 'members', isArray: true },
  },
});

export default Community;
