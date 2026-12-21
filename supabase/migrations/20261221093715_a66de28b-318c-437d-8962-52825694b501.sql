ALTER FUNCTION public.has_role(uuid,public.app_role) SECURITY INVOKER; ALTER FUNCTION public.is_editor() SECURITY INVOKER;
ALTER POLICY profile_own_read ON public.profiles USING(id=(SELECT auth.uid()));
ALTER POLICY profile_own_update ON public.profiles USING(id=(SELECT auth.uid())) WITH CHECK(id=(SELECT auth.uid()));
ALTER POLICY roles_own_read ON public.user_roles USING(user_id=(SELECT auth.uid()));