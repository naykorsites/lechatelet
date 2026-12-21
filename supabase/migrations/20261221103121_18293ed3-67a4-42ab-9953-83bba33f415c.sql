CREATE OR REPLACE FUNCTION public.validate_cms_row() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
  IF TG_TABLE_NAME IN ('pages','posts') THEN
    IF NEW.slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' OR NEW.slug IN ('admin','reset-password','articles','chambres') THEN RAISE EXCEPTION 'Slug invalide ou réservé'; END IF;
    IF length(trim(NEW.title))=0 THEN RAISE EXCEPTION 'Titre obligatoire'; END IF;
    IF TG_TABLE_NAME='posts' THEN
      IF NEW.status='published' AND NEW.published_at IS NULL THEN NEW.published_at=now(); END IF;
    END IF;
  ELSIF TG_TABLE_NAME='menus' THEN
    IF NEW.location NOT IN ('header','footer') THEN RAISE EXCEPTION 'Emplacement invalide'; END IF;
    IF NEW.url !~ '^(https?://|/|mailto:|tel:|#)' THEN RAISE EXCEPTION 'URL invalide'; END IF;
  END IF;
  RETURN NEW;
END $$;