import type { Config } from 'drizzle-kit';

export default {
  schema: './src/lib/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
  /* Il nome delle tabelle nel database è quello scritto nello schema, non
     quello inferito: se rinomini una proprietà TypeScript non vuoi una
     migrazione che rinomina una colonna in produzione. */
  strict: true,
  verbose: true,
} satisfies Config;
