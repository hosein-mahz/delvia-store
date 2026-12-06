# QA Audit Report - Delvia Store

**Audit scope:** Production build and HTTP smoke tests, plus source-level tracing of cart, checkout, customer account/auth, admin isolation, and SEO behavior. No application code was changed during this audit.

**Environment note:** The production server was tested locally. `NEXT_PUBLIC_SITE_URL` was not configured in the audited environment, so URL-generation behavior below reflects the app's `http://localhost:3000` fallback; production behavior depends on setting that variable to the real HTTPS origin.

## 🔴 Critical Bugs (Breaks the app or blocks purchase)

- **No confirmed critical purchase-blocking bug found.** The production build completed, the storefront/cart/checkout routes responded successfully, and source tracing found guest orders remain unlinked to a customer while stock is checked and decremented inside a transaction.

## 🟠 High Priority (Bad UX, Security flaw, or SEO issue)

- **Canonical URLs are missing from page metadata:** Root and dynamic product metadata do not emit canonical alternates, and the tested product HTML had no `<link rel="canonical">`. This leaves duplicate URL variants without an explicit preferred URL for crawlers. -> Add canonical metadata for the root, storefront, and dynamic product routes using the configured production origin; verify rendered HTML contains the expected absolute canonical URL.

- **The public site URL silently falls back to localhost:** `getPublicSiteUrl()` falls back to `http://localhost:3000` when `NEXT_PUBLIC_SITE_URL` is unset. In this audit, generated sitemap/robots/schema URLs therefore used localhost rather than a public domain. If the variable is also absent or misconfigured in production, search engines will receive unusable public URLs. -> Require and validate `NEXT_PUBLIC_SITE_URL` for production, set it to the canonical HTTPS domain, and verify sitemap, robots, and JSON-LD output against that domain during deployment.

## 🟡 Medium Priority (Visual glitches, hydration warnings)

- **Selecting a saved address does not make the saved address authoritative at order creation:** Checkout validates that a submitted `savedAddressId` belongs to the current customer, but the order's shipping data is taken from the separately submitted address fields; the fetched saved-address record is not used to construct shipping data. If form state is stale or the request fields differ from the selected saved address, the order can be created with a different address than the selected one. -> Either use the validated database address as the shipping snapshot when a saved address is selected, or make the editable-address behavior explicit and validate/reconcile it on the server.

- **A customer with a one-word name cannot cleanly submit the profile form:** The profile form splits the stored name into first and last name. For a one-word name, the last-name field is empty, while the profile schema requires it. The customer may be unable to save otherwise-valid profile changes until they enter a last name. -> Allow a single-name customer if that is supported by the product requirements, or preserve/display a valid fallback and make the last-name requirement explicit.

- **Product Offer structured data uses a relative URL:** The Product JSON-LD's Offer `url` is generated as a path such as `/food/...`, rather than an absolute URL. This is less robust for consumers of the structured data. -> Emit an absolute URL based on the validated public site origin and test the resulting JSON-LD.

## 🔵 Low Priority (Minor improvements, typos)

- **Customer account journey could not be exercised with a customer account in the audit database:** The local database contained an OWNER and no CUSTOMER records. The unauthenticated `/account` redirect was verified, and customer role/ownership protections were traced in source, but a successful customer login/profile/order/address session was not exercised over HTTP. -> Seed or provision a non-production CUSTOMER test account and include authenticated customer journeys in the release smoke-test checklist.

- **Windows SWC native binding warning during build:** The environment reported that `@next/swc-win32-x64-msvc` was not a valid Win32 application; Next continued using WASM and the build passed. This was an environment warning, not a production route failure. -> Confirm the installed platform-specific SWC package and Node architecture in CI if build-time performance or reproducibility becomes an issue.

## ⚙️ Verification Commands Output

### Production build

Command: `npm run build`

Relevant output:

```text
⚠ Attempted to load @next/swc-win32-x64-msvc ... is not a valid Win32 application
✓ Compiled successfully in 24.2s
Finished TypeScript
✓ Generating static pages (27/27)
```

The SWC warning was non-fatal; the build completed successfully.

### Production HTTP smoke tests

The production server was started in the background with `npm run start`. HTTP status and redirect checks:

```text
GET /             -> 200 OK
GET /food         -> 200 OK
GET /cart         -> 200 OK
GET /checkout     -> 200 OK
GET /account      -> 307 Temporary Redirect
  Location: /auth/login?callbackUrl=%2Faccount
GET /admin        -> 307 Temporary Redirect
  Location: /login?callbackUrl=%2Fadmin
GET /sitemap.xml  -> 200 OK (application/xml)
GET /robots.txt   -> 200 OK (text/plain)
```

Supplementary product-route check:

```text
GET /food/chocolate/chocolate -> 200 OK
Product, FAQ, and Organization JSON-LD were present in the rendered page.
No canonical link was found in the tested product HTML.
```

### Sitemap validation

The sitemap response was parsed with Python's XML parser:

```text
XML parse: successful
Root element: urlset
URL entries: 4
```

The sitemap was valid XML and database-backed. In this local environment its generated absolute URLs used the localhost fallback because `NEXT_PUBLIC_SITE_URL` was unset.

### Source-level E2E trace

- **Cart:** The storefront layout wraps the header and routes in the shared `CartProvider`. Server and initial client render use the same empty state; local storage is restored after mount and published to consumers, avoiding a server/client markup mismatch in the inspected path. The add button is disabled for stock below one, and cart addition also checks stock. No confirmed cart hydration defect was found in this audit.
- **Guest checkout and stock:** A guest has no customer record, and order creation passes `customer?.id`, leaving nullable `userId` unset/null. Product stock is checked and decremented inside a Prisma transaction using a conditional update requiring sufficient stock; a failed conditional decrement throws and rolls back the transaction. No oversell flaw was identified in the inspected path.
- **Profile validation:** Empty phone values are intentionally accepted by the inspected Zod refinement; the one-word-name/required-last-name edge case is noted above. Password changes verify the current password.
- **Admin isolation:** The proxy checks roles for `/admin` and `/api/admin`, and server-side admin logic also performs database-backed authorization. Unauthenticated `/admin` was observed redirecting to the separate admin login route. A logged-in CUSTOMER request could not be performed because the audit database had no CUSTOMER account; customer rejection is based on source tracing, not a live authenticated HTTP test.
