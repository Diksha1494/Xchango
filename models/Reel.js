import { createSupabaseModel } from './_supabaseModel';

const Reel = createSupabaseModel({
  table: 'reels',
  relations: {
    userId: { table: 'users', localKey: 'userId' },
  },
});

export default Reel;
