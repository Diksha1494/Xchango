import { createSupabaseModel } from './_supabaseModel';

const User = createSupabaseModel({
  table: 'users',
  relations: {
    referredBy: { table: 'users', localKey: 'referredBy' },
  },
});

export default User;
