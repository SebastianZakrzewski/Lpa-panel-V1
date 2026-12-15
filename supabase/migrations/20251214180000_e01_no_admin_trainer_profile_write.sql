-- E01.2: panel does not expose admin trainer profile updates (AD-35). Baseline production
-- policy allowed admin UPDATE; epic scope removes it without touching auth.users or hashes.

DROP POLICY IF EXISTS trainers_update_admin ON lpa.trainers;