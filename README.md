# NEXAORA corporate website

The **public/** directory is the complete site for [nexaora.in](https://nexaora.in/). It contains the homepage, Products, Real Estate and their assets. The older index.html in the repository root is outside the deployed site.

## Local preview

From the repository root run `python -m http.server 8080 --directory public --bind 127.0.0.1` and visit [the homepage](http://127.0.0.1:8080/). Test Products from the navigation. Verify that the desktop and mobile menus omit Real Estate. Open [Real Estate](http://127.0.0.1:8080/real-estate/) directly. The production shortcut [nexaora.in/realestate](https://nexaora.in/realestate) is handled by Cloudflare via `public/_redirects`.

## Realty Desk

Open [the owner workspace](https://nexaora.in/realestate/desk/) or choose **Owner sign-in** in the property page footer. The desk uses a single owner account and private D1 storage. Use **Run agents** for an immediate review. A Cloudflare trigger runs at 03:30 UTC each day after activation. The direct form appears after owner setup. Existing email messages require manual import.

The backend bundle is in `services/realty/worker.mjs`. Deploy it separately to `nexaora-realty-api`, bound to the dedicated D1 database as `DB` on the route `nexaora.in/realestate/desk/api*`. The browser files in `public/realestate/desk` use that route. Keep setup files, environment secrets and records outside the repository. Use the private project source for a full rebuild. A static-only preview does not include the database or sign-in service.

## Update styles, scripts or branding

1. Edit the shared sources under `public/assets/` or the property page sources under `public/real-estate/`. The compact header image is `public/assets/images/nexaora-header.webp`.
2. Run `node scripts/sync-assets.mjs` to refresh the embedded styles, scripts, logos and icons in the three HTML pages. This keeps the site readable when the host cannot serve a shared asset.
3. Run `node scripts/sync-assets.mjs --check` and commit the updated HTML alongside its sources. No build step is required at the host.

## Publish

The existing Cloudflare Worker is `nexaora-website`. Its configuration is in `wrangler.jsonc`. Deploy from the repository root with `npx wrangler deploy --keep-vars` using an authorised account. For a static host, publish the entire contents of **public/** with all subdirectories intact. Uploading only an HTML file omits page links and property photos.

Verify the homepage, /products.html and /real-estate/ on the production domain. Check the logo, mobile navigation and property images. Verify the owner screen at /realestate/desk/. The direct form stores enquiries only on explicit submission. The email option creates an unsent draft for hello@nexaora.in.
