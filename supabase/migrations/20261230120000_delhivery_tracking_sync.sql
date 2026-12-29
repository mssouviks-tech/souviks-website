-- Provider status metadata for automatic Delhivery tracking refresh in customer accounts.
-- Shipment rows remain private and are only exposed through authenticated Edge Functions.

ALTER TABLE public.order_shipments
  ADD COLUMN IF NOT EXISTS tracking_provider text NOT NULL DEFAULT 'manual',
  ADD COLUMN IF NOT EXISTS tracking_provider_status text,
  ADD COLUMN IF NOT EXISTS tracking_last_synced_at timestamptz,
  ADD COLUMN IF NOT EXISTS tracking_last_event_at timestamptz,
  ADD COLUMN IF NOT EXISTS tracking_last_event_description text,
  ADD COLUMN IF NOT EXISTS tracking_last_event_location text;

ALTER TABLE public.order_shipments
  ADD CONSTRAINT order_shipments_tracking_provider_check
  CHECK (tracking_provider IN ('manual', 'delhivery'));

COMMENT ON COLUMN public.order_shipments.tracking_provider IS
  'Source of the latest shipment status: manual staff entry or Delhivery B2C tracking API.';
COMMENT ON COLUMN public.order_shipments.tracking_provider_status IS
  'Raw latest Delhivery shipment status, retained for diagnostic context while the customer sees a simplified status.';
COMMENT ON COLUMN public.order_shipments.tracking_last_synced_at IS
  'Last successful Delhivery tracking API request processed for this AWB; used to enforce a five-minute refresh cooldown.';
COMMENT ON COLUMN public.order_shipments.tracking_last_event_description IS
  'Latest carrier scan instruction or status description shown in the customer account.';
COMMENT ON COLUMN public.order_shipments.tracking_last_event_location IS
  'Latest carrier scan location shown in the customer account.';
