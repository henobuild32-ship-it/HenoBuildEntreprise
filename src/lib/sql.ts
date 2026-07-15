import { neon } from '@neondatabase/serverless';

// Single shared SQL client for the Neon database.
// Uses the DATABASE_URL provisioned by the Neon integration.
export const sql = neon(process.env.DATABASE_URL!);
