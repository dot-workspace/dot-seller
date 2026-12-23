alter table public.seller_traffic_events drop constraint if exists seller_traffic_events_kind_check;
alter table public.seller_traffic_events add constraint seller_traffic_events_kind_check
  check (kind in ('page_view', 'presence', 'crop_pdf', 'sort_pdf', 'courier_zip', 'merge_pdf', 'picklist'));
