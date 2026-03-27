import { createSupabaseModel } from './_supabaseModel';

const Review = createSupabaseModel({
  table: 'reviews',
  relations: {
    fromUser: { table: 'users', localKey: 'fromUser' },
    toUser: { table: 'users', localKey: 'toUser' },
    skillRequestId: { table: 'skill_requests', localKey: 'skillRequestId' },
  },
});

export default Review;
