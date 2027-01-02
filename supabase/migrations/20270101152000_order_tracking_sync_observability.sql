-- Record the outcome of each Delhivery tracking check so an unknown AWB
-- is not displayed as though the manually entered status came from the carrier.
alter table public.order_shipments
    add column if not exists tracking_sync_state text not null default 'not_checked',
    add column if not exists tracking_sync_message text;

alter table public.order_shipments
    drop constraint if exists order_shipments_tracking_sync_state_check;

alter table public.order_shipments
    add constraint order_shipments_tracking_sync_state_check
    check (tracking_sync_state in (
        'not_checked',
        'not_configured',
        'synced',
        'awaiting_scan',
        'awb_not_found',
        'provider_error'
    ));

-- Earlier versions stored a sync timestamp when Delhivery returned no matching
-- shipment row. Mark those rows explicitly instead of implying that "in transit"
-- was a confirmed carrier scan.
update public.order_shipments
set tracking_sync_state = 'awaiting_scan',
    tracking_sync_message = 'The previous carrier check returned no scan details. Awaiting the first confirmed carrier update.'
where tracking_provider = 'delhivery'
  and tracking_last_synced_at is not null
  and tracking_provider_status is null
  and tracking_last_event_description is null
  and tracking_sync_state = 'not_checked';
