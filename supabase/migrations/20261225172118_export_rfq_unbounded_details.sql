-- Keep full international export requirements in the sales CRM.
-- The public lead RPC retains its existing rate limit and duplicate-reference protection.
-- lead_details is TEXT; the former 4,000-character left() call silently discarded RFQ content.
CREATE OR REPLACE FUNCTION public.record_website_lead_details(
    p_lead_reference text,
    p_lead_type text,
    p_attribution jsonb DEFAULT '{}'::jsonb,
    p_details jsonb DEFAULT '{}'::jsonb
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'pg_catalog'
AS $function$
DECLARE
    v_result jsonb;
BEGIN
    IF coalesce(p_lead_type, '') NOT IN ('contact', 'request_part', 'rfq_guest') THEN
        RETURN pg_catalog.jsonb_build_object('recorded', false, 'reason', 'invalid_lead_type');
    END IF;

    v_result := public.record_website_lead(p_lead_reference, p_lead_type, coalesce(p_attribution, '{}'::jsonb));

    IF v_result ->> 'recorded' = 'true' THEN
        UPDATE public.sales_leads AS l SET
            customer_name = NULLIF(pg_catalog.left(pg_catalog.btrim(coalesce(p_details ->> 'customer_name', '')), 120), ''),
            customer_phone = NULLIF(pg_catalog.left(pg_catalog.btrim(coalesce(p_details ->> 'customer_phone', '')), 40), ''),
            customer_email = NULLIF(pg_catalog.left(pg_catalog.btrim(coalesce(p_details ->> 'customer_email', '')), 254), ''),
            company = NULLIF(pg_catalog.left(pg_catalog.btrim(coalesce(p_details ->> 'company', '')), 160), ''),
            lead_details = NULLIF(pg_catalog.btrim(coalesce(p_details ->> 'lead_details', '')), ''),
            contact_intent_visitor_id = CASE
                WHEN coalesce(p_attribution ->> 'visitor_id', '') ~* '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'
                    THEN (p_attribution ->> 'visitor_id')::uuid
                ELSE l.contact_intent_visitor_id
            END,
            updated_at = now()
        WHERE l.lead_reference = pg_catalog.left(pg_catalog.btrim(coalesce(p_lead_reference, '')), 60)
          AND l.lead_type = p_lead_type;
    END IF;

    RETURN v_result;
END;
$function$;

REVOKE ALL ON FUNCTION public.record_website_lead_details(text, text, jsonb, jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_website_lead_details(text, text, jsonb, jsonb) TO anon, authenticated, service_role;
