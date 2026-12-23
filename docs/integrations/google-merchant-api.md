# Google Merchant API integration

## Status

The `google-merchant-api` Supabase Edge Function is the server-side entry point for Souviks' Merchant Center integration. It reads the service-account JSON and Merchant Center account ID from Supabase Edge Function secrets.

Required secrets:

- `GOOGLE_MERCHANT_SERVICE_ACCOUNT_JSON`: complete Google service-account JSON.
- `GOOGLE_MERCHANT_ACCOUNT_ID`: Merchant Center account ID (5847229759).

Never commit credentials or service-account keys to this repository.

## Authentication and access control

The function requires a valid Supabase Auth JWT (`verify_jwt = true`) and additionally checks server-controlled `app_metadata` for the `admin` or `owner` role. It does not trust editable user metadata. Browser origins are restricted to the Souviks production website.

## Actions

POST JSON to `/functions/v1/google-merchant-api`:

- `{"action":"health"}`: checks that the secret exists, validates the JSON structure, and performs a Google service-account OAuth token exchange. It never returns the token or private key.
- `{"action":"inspect"}`: lists Merchant Center data sources and returns their type/configuration. It performs no writes.
- `{"action":"auditProducts","pageSize":1000}`: lists processed products with `offer_id`, `feed_label`, `content_language`, availability, primary source, archived flag and item-level issue count. Pass the returned `next_page_token` as `pageToken` to retrieve the next page. Read-only.
- `{"action":"registerGcp","confirm":"REGISTER_IMAGE_HUNTER_507413_WITH_5847229759"}`: explicitly registers the configured Google Cloud project `image-hunter-507413` with Merchant Center account `5847229759`, using the owner-confirmed technical contact `souviksadhu98@gmail.com`. This calls Google’s `registerGcp` method; it does not change product data. It is restricted to the confirmed owner account and exact project/account pair.
- `{"action":"verifyRegistration"}`: reads the developer-registration resource and checks which Merchant Center account the calling Google Cloud project is registered to. Google’s verification response returns linked Cloud project numbers and does not expose the contact email itself.

Use the current Supabase Auth access token in the `Authorization: Bearer <access-token>` header. Do not call this function from public storefront pages.

## Write controls

Product writes are intentionally not implemented in this deployment. Developer registration is a separate one-time account/project association and does not write product data. Merchant API product updates require an API-type source; Google does not permit `productInputs.patch` against file-upload sources. Before implementing availability writes, reconcile the exact `offerId` / `contentLanguage` / `feedLabel` combinations against the live catalogue and confirm stock or backorder status for each SKU. The existing API supplemental source is linked ahead of `self` on both primary sources, so any availability value inserted into it will override the primary-source value. Do not blanket-mark the catalogue in stock.

## References

- [Merchant API authentication](https://developers.google.com/merchant/api/guides/quickstart/authentication)
- [Developer registration](https://developers.google.com/merchant/api/guides/quickstart/registration)
- [Merchant API data sources](https://developers.google.com/merchant/api/guides/data-sources/api-sources)
- [Frequent product updates](https://developers.google.com/merchant/api/guides/products/frequent-updates)
