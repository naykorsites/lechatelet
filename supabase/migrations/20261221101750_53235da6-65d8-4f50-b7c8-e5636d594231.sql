ALTER TABLE public.pages
  ADD COLUMN excerpt text NOT NULL DEFAULT '',
  ADD COLUMN gallery text[] NOT NULL DEFAULT '{}',
  ADD COLUMN price text NOT NULL DEFAULT '',
  ADD COLUMN amenities text[] NOT NULL DEFAULT '{}',
  ADD COLUMN order_index integer NOT NULL DEFAULT 0;
CREATE INDEX pages_template_order_idx ON public.pages(template, order_index);

CREATE TABLE public.contact_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 120),
  email text NOT NULL CHECK (char_length(email) BETWEEN 3 AND 255),
  phone text NOT NULL DEFAULT '' CHECK (char_length(phone) <= 40),
  dates text NOT NULL DEFAULT '' CHECK (char_length(dates) <= 120),
  message text NOT NULL CHECK (char_length(message) BETWEEN 1 AND 3000),
  is_read boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.contact_messages TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.contact_messages TO authenticated;
GRANT ALL ON public.contact_messages TO service_role;
ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY contact_public_insert ON public.contact_messages FOR INSERT TO anon, authenticated
  WITH CHECK (is_read = false AND email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$');
CREATE POLICY contact_staff_read ON public.contact_messages FOR SELECT TO authenticated USING (public.is_editor());
CREATE POLICY contact_staff_update ON public.contact_messages FOR UPDATE TO authenticated USING (public.is_editor()) WITH CHECK (public.is_editor());
CREATE POLICY contact_staff_delete ON public.contact_messages FOR DELETE TO authenticated USING (public.is_editor());
CREATE INDEX contact_messages_created_idx ON public.contact_messages(created_at DESC);
CREATE TRIGGER contact_messages_updated BEFORE UPDATE ON public.contact_messages FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE OR REPLACE FUNCTION public.validate_cms_row() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN IF TG_TABLE_NAME IN ('pages','posts') THEN IF NEW.slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' OR NEW.slug IN ('admin','reset-password','articles','chambres') THEN RAISE EXCEPTION 'Slug invalide ou réservé'; END IF; IF length(trim(NEW.title))=0 THEN RAISE EXCEPTION 'Titre obligatoire'; END IF; IF TG_TABLE_NAME='posts' AND NEW.status='published' AND NEW.published_at IS NULL THEN NEW.published_at=now(); END IF; ELSIF TG_TABLE_NAME='menus' THEN IF NEW.location NOT IN ('header','footer') THEN RAISE EXCEPTION 'Emplacement invalide'; END IF; IF NEW.url !~ '^(https?://|/|mailto:|tel:|#)' THEN RAISE EXCEPTION 'URL invalide'; END IF; END IF; RETURN NEW; END $$;