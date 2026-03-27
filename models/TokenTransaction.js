import { createSupabaseModel } from './_supabaseModel';

const TokenTransaction = createSupabaseModel({
  table: 'token_transactions',
  relations: {
    userId: { table: 'users', localKey: 'userId' },
  },
});

export default TokenTransaction;
