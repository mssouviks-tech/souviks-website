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
- `{"action":"previewMissingProducts"}`: compares the published website `assets/data/products.json` against all processed Merchant Center products. It reports missing IDs and which are eligible for insertion into an India (`IN`) English (`en`) primary source. Read-only.
- `{"action":"previewExistingAvailability"}`: lists the non-archived existing Merchant Center product variants and reports their current availability by feed label and language. Read-only.
- `{"action":"syncExistingAvailability","confirm":"MARK_ALL_EXISTING_MERCHANT_PRODUCTS_IN_STOCK_5847229759"}`: owner-only action that inserts availability-only inputs into the existing API supplemental source `10806746732` for every non-archived processed product variant. It matches exact `offerId`, `contentLanguage` and `feedLabel`, and changes no price, title, image, link or identifier fields. Google’s feed rule already gives this supplemental source priority over both primary sources.
- `{"action":"syncMissingProducts","confirm":"SYNC_WEBSITE_MISSING_PRODUCTS_TO_MERCHANT_5847229759"}`: owner-only, explicit write action. Creates or reuses an API primary data source targeting India/English and inserts only active website products missing from Merchant Center that have a positive website selling price, a supported public image, brand, title, description and product URL. Availability is sent as `IN_STOCK`. It does not overwrite existing offer IDs or import unpriced products. Safe to rerun because inserts target the same offer/language/data-source identity.
- `{"action":"registerGcp","confirm":"REGISTER_IMAGE_HUNTER_507413_WITH_5847229759"}`: explicitly registers the configured Google Cloud project `image-hunter-507413` with Merchant Center account `5847229759`, using the owner-confirmed technical contact `souviksadhu98@gmail.com`. This calls Google’s `registerGcp` method; it does not change product data. It is restricted to the confirmed owner account and exact project/account pair.
- `{"action":"verifyRegistration"}`: reads the developer-registration resource and checks which Merchant Center account the calling Google Cloud project is registered to. Google’s verification response returns linked Cloud project numbers and does not expose the contact email itself.

Use the current Supabase Auth access token in the `Authorization: Bearer <access-token>` header. Do not call this function from public storefront pages.

## Write controls

The canonical website catalogue is the source for product identity, price, description, brand, image and stock fields. A one-time, owner-approved repository migration sets `availability`, `availability_status` and `stock_status` to `In Stock` for all active website products; the static-catalogue build then regenerates the public product projection and product pages.

The Merchant API write actions in this integration are `syncExistingAvailability` and `syncMissingProducts`. It writes eligible missing products to a dedicated API primary data source restricted to `feedLabel=IN`, `contentLanguage=en`, and country `IN`. `syncExistingAvailability` adds a higher-priority, availability-only supplemental input for each existing non-archived product variant; it does not change primary product input data. Products without a positive price, or with unsupported image formats, remain excluded until their website source records are fixed. Existing website-autofeed products should refresh their availability from the regenerated product pages; the existing file feed already supplies `IN_STOCK` for its current records.

Google requires a primary API data source to add new products; supplemental sources cannot create products. The existing API supplemental source remains linked first on the two current primary sources. The new primary source also references that supplemental source for future overlays. Do not insert missing products into the file-based data source.

## References

- [Merchant API authentication](https://developers.google.com/merchant/api/guides/quickstart/authentication)
- [Developer registration](https://developers.google.com/merchant/api/guides/quickstart/registration)
- [Merchant API data sources](https://developers.google.com/merchant/api/guides/data-sources/api-sources)
- [Frequent product updates](https://developers.google.com/merchant/api/guides/products/frequent-updates)
