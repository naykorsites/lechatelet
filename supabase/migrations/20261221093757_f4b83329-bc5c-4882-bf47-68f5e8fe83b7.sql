CREATE POLICY cms_media_read ON storage.objects FOR SELECT TO authenticated USING(bucket_id='media' AND public.is_editor());
CREATE POLICY cms_media_insert ON storage.objects FOR INSERT TO authenticated WITH CHECK(bucket_id='media' AND public.is_editor());
CREATE POLICY cms_media_update ON storage.objects FOR UPDATE TO authenticated USING(bucket_id='media' AND public.is_editor()) WITH CHECK(bucket_id='media' AND public.is_editor());
CREATE POLICY cms_media_delete ON storage.objects FOR DELETE TO authenticated USING(bucket_id='media' AND public.is_editor());
CREATE FUNCTION public.cms_bootstrap_admin() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN IF lower(NEW.email)='naykor@hotmail.fr' AND NEW.email_confirmed_at IS NOT NULL THEN INSERT INTO public.user_roles(user_id,role) VALUES(NEW.id,'admin') ON CONFLICT(user_id,role) DO NOTHING; END IF; RETURN NEW; END $$;
REVOKE ALL ON FUNCTION public.cms_bootstrap_admin() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER cms_bootstrap_admin AFTER INSERT OR UPDATE OF email_confirmed_at ON auth.users FOR EACH ROW EXECUTE FUNCTION public.cms_bootstrap_admin();