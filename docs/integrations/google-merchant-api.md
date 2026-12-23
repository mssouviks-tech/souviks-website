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
- `{"action":"verifyRegistration"}`: reads the existing developer-registration resource for Merchant Center account `5847229759` and checks which Merchant Center account the calling Google Cloud project is registered to. Owner-confirmed technical contact email: `souviksadhu98@gmail.com`. Google’s verification response returns linked Cloud project numbers and does not expose the contact email itself.

Use the current Supabase Auth access token in the `Authorization: Bearer <access-token>` header. Do not call this function from public storefront pages.

## Write controls

Product writes are intentionally not implemented in this initial deployment. Merchant API product updates require an API-type source; Google does not permit `productInputs.patch` against file-upload sources. Before implementing availability writes, inspect the real source configuration, determine product ownership and exact `offerId` / `contentLanguage` / `feedLabel` combinations, and ensure feed rules will not overwrite the update.

## References

- [Merchant API authentication](https://developers.google.com/merchant/api/guides/quickstart/authentication)
- [Developer registration](https://developers.google.com/merchant/api/guides/quickstart/registration)
- [Merchant API data sources](https://developers.google.com/merchant/api/guides/data-sources/api-sources)
- [Frequent product updates](https://developers.google.com/merchant/api/guides/products/frequent-updates)
