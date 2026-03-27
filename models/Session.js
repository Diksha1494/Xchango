import { createSupabaseModel } from './_supabaseModel';

const Session = createSupabaseModel({
  table: 'sessions',
  relations: {
    requesterId: { table: 'users', localKey: 'requesterId' },
    providerId: { table: 'users', localKey: 'providerId' },
    emergencyId: { table: 'emergencies', localKey: 'emergencyId' },
  },
});

export default Session;
