-- Admin-managed shipment tracking and private delivery estimate / carrier invoice documents.
-- Customer visibility is mediated through authenticated Edge Functions; no direct table or bucket access is granted.

CREATE TABLE IF NOT EXISTS public.order_shipments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL UNIQUE REFERENCES public.orders(id) ON DELETE RESTRICT,
  carrier text,
  awb_number text,
  tracking_url text,
  tracking_status text NOT NULL DEFAULT 'pending'
    CHECK (tracking_status IN ('pending','booked','picked_up','in_transit','out_for_delivery','delivered','exception','returned')),
  estimated_delivery_date date,
  tracking_notes text,
  tracking_updated_at timestamptz,
  estimate_storage_path text,
  estimate_ocr_text text,
  estimate_detected_amount numeric(12,2)
    CHECK (estimate_detected_amount IS NULL OR estimate_detected_amount >= 0),
  product_invoice_storage_path text,
  product_invoice_number text,
  product_invoice_uploaded_at timestamptz,
  product_invoice_uploaded_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  carrier_invoice_storage_path text,
  carrier_invoice_uploaded_at timestamptz,
  carrier_invoice_uploaded_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT order_shipments_tracking_url_https
    CHECK (tracking_url IS NULL OR tracking_url ~* '^https://'),
  CONSTRAINT order_shipments_document_paths
    CHECK (
      (estimate_storage_path IS NULL OR estimate_storage_path LIKE order_id::text || '/estimates/%')
      AND
      (product_invoice_storage_path IS NULL OR product_invoice_storage_path LIKE order_id::text || '/product-invoices/%')
      AND
      (carrier_invoice_storage_path IS NULL OR carrier_invoice_storage_path LIKE order_id::text || '/carrier-invoices/%')
    )
);

CREATE INDEX IF NOT EXISTS order_shipments_tracking_status_updated_idx
  ON public.order_shipments(tracking_status, tracking_updated_at DESC);

ALTER TABLE public.order_shipments ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.order_shipments FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON TABLE public.order_shipments TO service_role;

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'order-documents',
  'order-documents',
  false,
  15728640,
  ARRAY['image/jpeg','image/png','image/webp','application/pdf']::text[]
)
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

COMMENT ON TABLE public.order_shipments IS
  'Staff-managed courier AWB, tracking status, estimate screenshot, Odoo product GST invoice and carrier invoice metadata. Customer access is mediated by Edge Functions.';
COMMENT ON COLUMN public.order_shipments.estimate_detected_amount IS
  'OCR candidate extracted from the uploaded estimate screenshot; staff must verify it before creating a Cashfree freight quotation.';
COMMENT ON COLUMN public.order_shipments.product_invoice_storage_path IS
  'Private customer-facing Odoo-issued Souviks GST invoice PDF, separate from carrier freight documents.';
COMMENT ON COLUMN public.order_shipments.carrier_invoice_storage_path IS
  'Private original carrier shipping invoice/document. This is separate from the Souviks product GST invoice.';
