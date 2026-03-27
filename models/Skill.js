import { createSupabaseModel } from './_supabaseModel';

const Skill = createSupabaseModel({
  table: 'skills',
  relations: {
    postedBy: { table: 'users', localKey: 'postedBy' },
  },
});

export default Skill;
