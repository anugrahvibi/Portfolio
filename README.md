# Anugrah Vibi — Portfolio

A static portfolio site. `index.html` is the Aryan-style Playbook page deployed from the repository root.

- `clay.html` — previous Clay-inspired homepage
- `blue-designs-preview.html` — interactive blue design explorations
- `assets/` — portrait and page imagery
- `anugrahvibi.pdf` — CV served at `/anugrahvibi.pdf`
- `googlebb34048bcf2860ca.html`, `robots.txt`, `sitemap.xml` — root-level site verification and crawler files
- `references/` — saved design references; the Aryan site checkout is local-only and ignored by Git

## Publishing

Push to `Playbook` to deploy the site to Vercel production and publish a static mirror to `anugrahvibi.github.io` through the GitHub Actions workflow. The hosts deploy independently and may update at different times. The mirror uses the `PAGES_DEPLOY_KEY` repository secret and the write-enabled deploy key on the Pages repository. If either deployment fails, rerun or repair it before expecting both sites to match. Manually promoting or rolling back a Vercel deployment does not update the mirror; use a commit on `Playbook` to publish the same version to both.
