# NEXAORA corporate website

The **public/** directory is the complete site for [nexaora.in](https://nexaora.in/). It contains the homepage, Products, Real Estate and their assets. The older index.html in the repository root is outside the deployed site.

## Local preview

From the repository root run `python -m http.server 8080 --directory public --bind 127.0.0.1` and visit [the homepage](http://127.0.0.1:8080/). Test Products from the navigation. Verify that the desktop and mobile menus omit Real Estate. Open [Real Estate](http://127.0.0.1:8080/real-estate/) directly. The production shortcut [nexaora.in/realestate](https://nexaora.in/realestate) is handled by Cloudflare via `public/_redirects`.

## Realty Desk

Open [the owner shortcut](https://nexaora.in/realestate/desk) or choose **Owner sign-in** in the property page footer. Sign in with the owner's ChatGPT account. In the private desk, select **Run agents** to refresh matches, follow-up drafts and the briefing. The public site only links to the sign-in page. It holds no credentials and makes no requests to the private desk API.

The buyer form prepares an email. Use **Import enquiry** in Realty Desk to add received requests. Keep the desk owner-only, and update both the footer link and the two desk redirects together if the hosted address changes.

## Update styles, scripts or branding

1. Edit the shared sources under `public/assets/` or the property page sources under `public/real-estate/`. The compact header image is `public/assets/images/nexaora-header.webp`.
2. Run `node scripts/sync-assets.mjs` to refresh the embedded styles, scripts, logos and icons in the three HTML pages. This keeps the site readable when the host cannot serve a shared asset.
3. Run `node scripts/sync-assets.mjs --check` and commit the updated HTML alongside its sources. No build step is required at the host.

## Publish

The existing Cloudflare Worker is `nexaora-website`. Its configuration is in `wrangler.jsonc`. Deploy from the repository root with `npx wrangler deploy --keep-vars` using an authorised account. For a static host, publish the entire contents of **public/** with all subdirectories intact. Uploading only an HTML file omits page links and property photos.

Verify the homepage, /products.html and /real-estate/ on the production domain. Check the logo, mobile navigation and property images. The property enquiry form prepares an email draft for hello@nexaora.in and never sends it automatically.
