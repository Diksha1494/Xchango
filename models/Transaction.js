import { createSupabaseModel } from './_supabaseModel';

const Transaction = createSupabaseModel({
  table: 'transactions',
  relations: {
    userId: { table: 'users', localKey: 'userId' },
  },
});

export default Transaction;
