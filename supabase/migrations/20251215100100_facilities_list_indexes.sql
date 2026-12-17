-- Partial list indexes for trainer and admin facility lists (separate from postal_code rollback).
CREATE INDEX IF NOT EXISTS facilities_owner_active_created_idx
  ON lpa.facilities (owner_trainer_id, created_at DESC, id DESC)
  WHERE archived_at IS NULL;

CREATE INDEX IF NOT EXISTS facilities_active_created_idx
  ON lpa.facilities (created_at DESC, id DESC)
  WHERE archived_at IS NULL;