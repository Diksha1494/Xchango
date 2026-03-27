import { createSupabaseModel } from './_supabaseModel';

const Subscription = createSupabaseModel({
  table: 'subscriptions',
  relations: {
    userId: { table: 'users', localKey: 'userId' },
  },
});

export default Subscription;
