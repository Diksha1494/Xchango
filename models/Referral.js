import { createSupabaseModel } from './_supabaseModel';

const Referral = createSupabaseModel({
  table: 'referrals',
  relations: {
    referrerId: { table: 'users', localKey: 'referrerId' },
    refereeId: { table: 'users', localKey: 'refereeId' },
  },
});

export default Referral;
