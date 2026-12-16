-- Close embedding similarity oracle: revoke match_tools_for_project execution from PUBLIC, anon,
-- and authenticated, revert SECURITY DEFINER back to SECURITY INVOKER, and allow service_role only.
-- Rollback:
--   grant execute on function public.match_tools_for_project(extensions.vector(1536), integer) to anon, authenticated;

alter function public.match_tools_for_project(extensions.vector(1536), integer) security invoker;

revoke execute on function public.match_tools_for_project(extensions.vector(1536), integer) from public, anon, authenticated;

grant execute on function public.match_tools_for_project(extensions.vector(1536), integer) to service_role;
