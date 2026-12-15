-- Revoke direct RPC execution of the trainers signup-defaults trigger function.
-- lpa.set_trainer_signup_defaults() is SECURITY DEFINER and must run only as the
-- AFTER INSERT trigger trainers_set_signup_defaults; triggers fire with the
-- definer's rights regardless of EXECUTE grants on callers (anon/authenticated).

REVOKE EXECUTE ON FUNCTION lpa.set_trainer_signup_defaults() FROM PUBLIC, anon, authenticated;