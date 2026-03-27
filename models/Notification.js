import { createSupabaseModel } from './_supabaseModel';

const Notification = createSupabaseModel({
  table: 'notifications',
  relations: {
    userId: { table: 'users', localKey: 'userId' },
  },
});

export default Notification;
