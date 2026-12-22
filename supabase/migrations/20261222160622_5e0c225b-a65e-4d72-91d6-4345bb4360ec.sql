CREATE TYPE public.booking_status AS ENUM ('en_attente','confirmee','annulee','terminee');
CREATE TYPE public.payment_status AS ENUM ('non_paye','acompte_paye','solde_paye','rembourse');

ALTER TABLE public.pages
  ADD COLUMN nightly_rate_cents integer,
  ADD COLUMN capacity integer NOT NULL DEFAULT 2,
  ADD COLUMN airbnb_url text NOT NULL DEFAULT '',
  ADD COLUMN is_bookable boolean NOT NULL DEFAULT true;

CREATE TABLE public.availability_blocks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES public.pages(id) ON DELETE CASCADE,
  start_date date NOT NULL,
  end_date date NOT NULL,
  reason text NOT NULL DEFAULT 'fermeture',
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX availability_blocks_room_idx ON public.availability_blocks (room_id, start_date);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.availability_blocks TO authenticated;
GRANT ALL ON public.availability_blocks TO service_role;
ALTER TABLE public.availability_blocks ENABLE ROW LEVEL SECURITY;
CREATE POLICY blocks_staff ON public.availability_blocks FOR ALL TO authenticated USING (public.is_editor()) WITH CHECK (public.is_editor());

CREATE TABLE public.bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  room_id uuid NOT NULL REFERENCES public.pages(id) ON DELETE RESTRICT,
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL DEFAULT '',
  check_in date NOT NULL,
  check_out date NOT NULL,
  guests integer NOT NULL DEFAULT 1,
  nightly_rate_cents integer NOT NULL,
  total_cents integer NOT NULL,
  deposit_cents integer NOT NULL DEFAULT 0,
  balance_cents integer NOT NULL DEFAULT 0,
  status public.booking_status NOT NULL DEFAULT 'en_attente',
  payment_status public.payment_status NOT NULL DEFAULT 'non_paye',
  deposit_paid_at timestamptz,
  deposit_method text NOT NULL DEFAULT '',
  balance_paid_at timestamptz,
  balance_method text NOT NULL DEFAULT '',
  refunded_at timestamptz,
  stripe_session_id text,
  stripe_payment_intent_id text,
  notes text NOT NULL DEFAULT '',
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX bookings_room_idx ON public.bookings (room_id, check_in);
CREATE INDEX bookings_deposit_paid_idx ON public.bookings (deposit_paid_at);
CREATE INDEX bookings_balance_paid_idx ON public.bookings (balance_paid_at);
CREATE UNIQUE INDEX bookings_stripe_session_idx ON public.bookings (stripe_session_id) WHERE stripe_session_id IS NOT NULL;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bookings TO authenticated;
GRANT ALL ON public.bookings TO service_role;
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
CREATE POLICY bookings_staff ON public.bookings FOR ALL TO authenticated USING (public.is_editor()) WITH CHECK (public.is_editor());

CREATE OR REPLACE FUNCTION public.booking_guard() RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  IF NEW.check_out <= NEW.check_in THEN RAISE EXCEPTION 'DATES_INVALIDES'; END IF;
  IF NEW.guests < 1 THEN RAISE EXCEPTION 'VOYAGEURS_INVALIDES'; END IF;
  IF NEW.total_cents < 0 OR NEW.nightly_rate_cents < 0 THEN RAISE EXCEPTION 'MONTANT_INVALIDE'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.pages p WHERE p.id = NEW.room_id AND p.template = 'room') THEN RAISE EXCEPTION 'CHAMBRE_INVALIDE'; END IF;
  -- Deposit is 30 % of the total, the balance is the rest.
  NEW.deposit_cents := round(NEW.total_cents * 0.30);
  NEW.balance_cents := NEW.total_cents - NEW.deposit_cents;
  IF NEW.status <> 'annulee' THEN
    PERFORM pg_advisory_xact_lock(hashtext(NEW.room_id::text));
    IF EXISTS (
      SELECT 1 FROM public.bookings b
      WHERE b.room_id = NEW.room_id AND b.id <> NEW.id
        AND b.check_in < NEW.check_out AND b.check_out > NEW.check_in
        AND (b.status IN ('confirmee','terminee') OR (b.status = 'en_attente' AND b.expires_at > now()))
    ) OR EXISTS (
      SELECT 1 FROM public.availability_blocks k
      WHERE k.room_id = NEW.room_id AND k.start_date < NEW.check_out AND k.end_date > NEW.check_in
    ) THEN RAISE EXCEPTION 'DATES_INDISPONIBLES'; END IF;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER bookings_guard BEFORE INSERT OR UPDATE ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.booking_guard();
CREATE TRIGGER bookings_touch BEFORE UPDATE ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE OR REPLACE FUNCTION public.block_guard() RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $$
BEGIN
  IF NEW.end_date <= NEW.start_date THEN RAISE EXCEPTION 'DATES_INVALIDES'; END IF;
  IF NEW.reason NOT IN ('fermeture','airbnb','entretien','autre') THEN RAISE EXCEPTION 'MOTIF_INVALIDE'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.pages p WHERE p.id = NEW.room_id AND p.template = 'room') THEN RAISE EXCEPTION 'CHAMBRE_INVALIDE'; END IF;
  PERFORM pg_advisory_xact_lock(hashtext(NEW.room_id::text));
  IF EXISTS (
    SELECT 1 FROM public.bookings b
    WHERE b.room_id = NEW.room_id AND b.check_in < NEW.end_date AND b.check_out > NEW.start_date
      AND (b.status IN ('confirmee','terminee') OR (b.status = 'en_attente' AND b.expires_at > now()))
  ) THEN RAISE EXCEPTION 'RESERVATION_EXISTANTE'; END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER blocks_guard BEFORE INSERT OR UPDATE ON public.availability_blocks FOR EACH ROW EXECUTE FUNCTION public.block_guard();
CREATE TRIGGER blocks_touch BEFORE UPDATE ON public.availability_blocks FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE OR REPLACE FUNCTION public.validate_cms_row() RETURNS trigger LANGUAGE plpgsql SET search_path TO 'public' AS $function$
BEGIN
  IF TG_TABLE_NAME IN ('pages','posts') THEN
    IF NEW.slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' OR NEW.slug IN ('admin','reset-password','articles','chambres','reserver') THEN RAISE EXCEPTION 'Slug invalide ou réservé'; END IF;
    IF length(trim(NEW.title))=0 THEN RAISE EXCEPTION 'Titre obligatoire'; END IF;
    IF TG_TABLE_NAME='posts' THEN
      IF NEW.status='published' AND NEW.published_at IS NULL THEN NEW.published_at=now(); END IF;
    ELSE
      IF NEW.nightly_rate_cents IS NOT NULL AND NEW.nightly_rate_cents < 0 THEN RAISE EXCEPTION 'Tarif invalide'; END IF;
      IF NEW.capacity < 1 THEN RAISE EXCEPTION 'Capacité invalide'; END IF;
      IF NEW.airbnb_url <> '' AND NEW.airbnb_url !~ '^https://' THEN RAISE EXCEPTION 'Lien Airbnb invalide'; END IF;
    END IF;
  ELSIF TG_TABLE_NAME='menus' THEN
    IF NEW.location NOT IN ('header','footer') THEN RAISE EXCEPTION 'Emplacement invalide'; END IF;
    IF NEW.url !~ '^(https?://|/|mailto:|tel:|#)' THEN RAISE EXCEPTION 'URL invalide'; END IF;
  END IF;
  RETURN NEW;
END $function$;