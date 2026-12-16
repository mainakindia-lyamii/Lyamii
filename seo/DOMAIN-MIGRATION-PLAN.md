# Lyamii: move from lyamii.in to a global domain

**Owner:** Head of SEO + Technical SEO lead · **Status:** ready to run once the domain is bought

## 1. Pick and buy the domain (you)
1. Check `lyamii.com` is free. If it is taken, use `lyamii.travel`; avoid hyphens and country domains. Any generic domain (.com, .travel, .co) works for international targeting.
2. Buy it **with the same registrar/host** (Hostinger) and add it to the existing hosting plan as a new website or domain alias.
3. Keep `lyamii.in` renewed for years. It stays as the redirecting brand domain for India.
4. Check the brand handle is clean on the new domain (not a lookalike site, no spam history). Look at its past in the Wayback Machine and Ahrefs before paying.

## 2. What changes in the code (about 540 URLs in 81 files)
| What | Where | How |
|---|---|---|
| canonical, og:url, og:image, JSON-LD, sitemap, robots `Sitemap:` line | all HTML, `sitemap.xml`, `robots.txt` | `python3 seo/migrate-domain.py https://lyamii.com --apply` |
| JS-built canonical for the 38 experience pages | `js/experience.js` | same script |
| Server default site URL | `api/_bootstrap.php` | same script, plus set `site_url` in `private/config.php` |
| Google and Instagram sign-in redirect URIs | Google Cloud and Meta consoles | add `https://lyamii.com/api/google.php` and `/api/instagram.php` **before** launch; both providers reject unknown redirects |
| Sender address | `private/config.php` `mail_from` | see Email below |

The script was tested on a copy: every URL is rewritten, nothing is left on the old domain, and no email address is touched. Run it without `--apply` first to see the count.

## 3. Email: keep it simple
The site shows `namaste@`, `support@` and `partnership@lyamii.in` about 560 times. **Leave these on `.in` for now.** Email isn't an SEO signal, and changing it means new mailboxes plus a risk of lost enquiries. Later, create the same mailboxes on the new domain, forward the old ones to them, and then switch the addresses in one pass.
Set SPF, DKIM and DMARC DNS records on the new domain before sending enquiry mail from it, or mail will land in spam.

## 4. Cut-over day
1. Upload the rewritten site to the new domain. Turn on SSL there first.
2. Test on the new domain: homepage, three tour pages, one experience page (`experience.html?x=udaipur-miniature-painting`), the enquiry form (`api/health.php?send=1`, then delete it), sign-in, `robots.txt`, `sitemap.xml`.
3. Add and verify the new domain in **Google Search Console**, **Bing Webmaster** and **Yandex Webmaster**. Submit the new sitemap.
4. Put `seo/htaccess-old-domain.txt` into the old domain's `.htaccess`. All 301s, same paths.
5. In Search Console on the **old** property, use **Change of Address** to point at the new one.
6. Lyamii social profiles (Instagram, Facebook bios), WhatsApp, Google Business Profile and any directory listings: change the website link to the new domain.

## 5. After the move (4–8 weeks)
- Expect a dip of 1–3 weeks in rankings; the old domain has little history, so the risk is small. Watch Search Console daily for week 1.
- Keep the 301s for **at least 12 months**, ideally forever.
- Confirm in Search Console that the old URLs drop out and the new ones are indexed.
- Request indexing for the homepage and the top 10 tours.
- Don't launch the language folders (`/ru/`, `/de/`…) on the same day. Move first, check it's stable for about a week, then start the translation rollout. Two big changes at once make problems hard to trace.

## 6. Risks
| Risk | Handling |
|---|---|
| New domain unavailable | `.travel` or another generic domain; same plan |
| Sign-in or enquiry form breaks | Redirect URIs added beforehand; test list in section 4 |
| Redirect loops or http/https mix | One host rule, test `curl -I` on 5 URLs on both domains |
| Lost old links | 301 keeps them; never remove |
| Rankings dip | Normal and short; don't change anything else for two weeks |
