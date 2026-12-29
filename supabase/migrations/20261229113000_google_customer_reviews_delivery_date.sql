-- Recent delivery estimate used by the Google Customer Reviews opt-in.
-- Optional for pickup orders or cases where no current carrier estimate is available.
alter table public.orders
  add column if not exists estimated_delivery_date date;

comment on column public.orders.estimated_delivery_date is
  'Recent estimated delivery date supplied by the checkout delivery estimator; used for Google Customer Reviews survey opt-in.';
