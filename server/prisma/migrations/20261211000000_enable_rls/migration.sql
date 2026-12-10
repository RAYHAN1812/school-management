-- Supabase exposes every table in the public schema through its REST API to
-- anyone holding the publishable (anon) key, which ships in the client bundle.
-- Enable row-level security with no policies so that API returns nothing.
-- The app connects as the table owner through Prisma, which bypasses RLS,
-- so the API and tests are unaffected. On plain PostgreSQL this is harmless.
DO $$
DECLARE t record;
BEGIN
  FOR t IN SELECT tablename FROM pg_tables WHERE schemaname = 'public' LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t.tablename);
  END LOOP;
END $$;
