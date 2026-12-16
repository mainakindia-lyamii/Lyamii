LYAMII WEBSITE: UPLOAD AND SETUP GUIDE
======================================

1. UPLOAD
   - Unzip this folder on your computer (turn on "show hidden files" so you can see .htaccess).
   - In Hostinger hPanel open Websites > Manage > File Manager > public_html.
   - Delete the default placeholder file, then upload EVERYTHING in this folder,
     including the hidden .htaccess file and the folders: api, private, images, data, comics, js.
   - Open your domain. index.html is the homepage.

2. TURN ON HTTPS
   - hPanel > Security > SSL: activate the free SSL for your domain.
   - Then open .htaccess in File Manager and remove the "#" at the start of the three
     lines under "Turn on after SSL is active".

3. SET UP ENQUIRY EMAILS (so every enquiry reaches you)
   - hPanel > Emails: create the mailbox no-reply@lyamii.in (and make sure namaste@lyamii.in exists).
   - Open private/config.php and check mail_to (where enquiries arrive) and mail_from.
   - Test: on the live site click "Enquire Now", fill in the form and press "Send enquiry".
     The message should reach namaste@lyamii.in within a few minutes (check spam too).
   - Enquiry forms email you through api/enquiry.php. If the server is unavailable the form
     opens the visitor's email app instead, so nothing is lost.
   - Newsletter sign-ups are also saved in private/subscribers.csv (download it from File Manager).

4. SIGN-IN (login.html)
   - Email and password accounts work as soon as the files are uploaded.
     Accounts are stored in private/lyamii.sqlite. Download a copy now and then as a backup.
   - Google sign-in: go to console.cloud.google.com > APIs and Services > Credentials >
     Create credentials > OAuth client ID > Web application. Under "Authorized redirect URIs" add
     https://lyamii.in/api/google.php  then paste the client ID and secret into private/config.php.
   - Instagram sign-in: create an app at developers.facebook.com, add "Instagram API with Instagram
     Login", add the redirect URL https://lyamii.in/api/instagram.php, and paste the app ID and
     secret into private/config.php. Note: this works for Instagram Business or Creator accounts only,
     and Meta may need to review your app before the public can use it. Instagram does not share
     an email address.
   - Until a provider is set up, its button shows "(coming soon)".

4b. TRANSLATION (Italian, French, Spanish, Russian, German, Chinese, Japanese, Portuguese)
   - The language button in the header translates the whole site on demand through api/translate.php.
   - Choose ONE provider and paste its key into private/config.php under 'translate':
       DeepL (recommended, free plan available): create an API key at deepl.com/pro-api, then set
         'provider' => 'deepl' and 'deepl_key' => 'your-key'   (free keys end in :fx)
       Google Cloud Translation: enable "Cloud Translation API" at console.cloud.google.com, create an
         API key, then set 'provider' => 'google' and 'google_key' => 'your-key'
   - Every sentence is translated once and saved in private/lyamii.sqlite, so later visitors cost nothing.
   - 'daily_chars' is a safety limit (default 500,000 characters a day). Raise or lower it as you like.
   - Until a key is added, choosing a language shows "Translation isn't switched on yet".
   - Translations happen in the visitor's browser, so Google does not index translated pages.
   - Share a translated link with ?lang=, for example https://lyamii.in/?lang=it

5. SOCIAL LINKS
   - Open site-config.js, paste each full web address between the quotes and save.
     Icons with an empty address stay hidden.

6. EDITING CONTENT
   - Workshops: data/workshops.js
   - Blog stories: data/blogs.js
   - Comics: data/comics.js (put PDF files in the comics folder and set the pdf path)

7. AFTER LAUNCH
   - Add the site to Google Search Console and submit https://lyamii.in/sitemap.xml
   - Keep private/ and api/ exactly as uploaded. The private folder is blocked from the web.

8. INSTALLABLE APP (PWA)
   - Files: manifest.webmanifest (app name, colours, icons), sw.js (offline behaviour),
     offline.html (shown when there is no internet), js/pwa.js (install link), images/icons/.
   - The app works only on https://lyamii.in (SSL must be active).
   - Android: visitors see "Install the Lyamii app" in the footer, or use the browser menu > Install app.
     iPhone: the footer link shows how to use Share > Add to Home Screen.
   - Pages a visitor has opened are kept for offline use. Enquiry forms, sign-in and translation always need internet.
   - If you ever change sw.js, raise VERSION at the top by one (v1 -> v2).
   - To replace the app icon: put a square PNG at images/icons/icon-512.png (512x512) and icon-192.png (192x192).

9. MY PROFILE PAGE (profile.html)
   - Guests open it from "Hi, <name>" in the header after signing in. Signed-out visitors are sent to the sign-in page.
   - It shows: Live trip (today's plan, call the guide, message Lyamii, emergency 112), Upcoming trips
     (dates, route, countdown, and a "Ready to travel?" checklist the guest ticks off), Past trips (with
     "Write a review" and "Go again"), My details (phone, country, food and health needs, interests,
     travel pace, room) and Help.
   - To show a booked trip: in Hostinger File Manager, copy private/trips.example.json to private/trips.json
     and add one block per trip. "email" must be the email the guest signs in with. The page decides by
     itself whether a trip is Upcoming, Live or Past, using India time.
   - Check trips.json at jsonlint.com before saving: one missing comma hides every trip.
   - The guest's details and checklist ticks are stored in private/lyamii.sqlite with their account.
   - The upload zip never contains private/trips.json, so uploading a new zip won't wipe your trips.
