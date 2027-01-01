LYAMII WEBSITE: UPLOAD AND SETUP GUIDE
======================================

1. UPLOAD
   - This zip is a COMPLETE NEW SITE with an empty "private" folder. Use it on an empty public_html.
   - Never extract it over a running site: Hostinger replaces whole folders, so the "private" folder there
     (accounts, enquiries, trips, travel files, settings) would be lost. For later updates use a zip
     without "private", or keep a copy of the "private" folder first.
   - Unzip this folder on your computer (turn on "show hidden files" so you can see .htaccess).
   - In Hostinger hPanel open Websites > Manage > File Manager > public_html.
   - Delete the default placeholder file, then upload EVERYTHING in this folder,
     including the hidden .htaccess file and the folders: api, private, images, data, comics, js.
   - Open your domain. index.html is the homepage.
   - Addresses show without .html (lyamii.in/tours). The hidden .htaccess file does this, so always upload it with the pages.

2. TURN ON HTTPS
   - hPanel > Security > SSL: activate the free SSL for your domain.
   - Nothing else to do: .htaccess already sends every visitor to https://lyamii.in.

3. SET UP ENQUIRY EMAILS (so every enquiry reaches you)
   - hPanel > Emails: make sure the mailbox namaste@lyamii.in exists. Enquiries go there, and nothing needs
     to be set up for that.
   - Other settings (optional): rename private/config.example.php to config.php and fill in what you need.
     Wherever these notes say private/config.php, that is the file.
   - Test: send yourself an enquiry from the website. You should get two emails: the enquiry
     (at mail_to) and the confirmation (at the address you typed). Check the spam folder too.
   - Enquiry forms email you through api/enquiry.php. If the server is unavailable the form
     opens the visitor's email app instead, so nothing is lost.
   - Newsletter sign-ups are also saved in private/subscribers.csv (download it from File Manager).
   - Every enquiry is also saved in private/enquiries.csv. Check it weekly against your inbox.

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

4c. GUEST TRIPS, MY PROFILE AND THE TEAM PAGE
   - The first visit after an update prepares the accounts database by itself. A copy of the old one is
     saved first in private/backups. Nobody has to do anything.
   - Guests see a trip only after they confirm their email address. Older accounts are asked once, on
     their profile page. A trip belongs to the guest whose confirmed email is the same as the trip's email.
   - Add and change trips at https://lyamii.in/team-desk (it isn't linked from the website).
     First time: press "Send the code", read the code in the namaste@lyamii.in mailbox (the mail_to address
     in private/config.php), and choose a team password of at least 12 characters.
     No email? The same code is in private/team-code.txt for 30 minutes.
   - The team page still uses private/trips.json, so trips typed there by hand keep working. Every change
     first saves a copy in private/backups (the last 40 are kept).
   - Team password forgotten, or someone left the team? Use "Forgotten the team password?" on that page.
     It signs everybody out.
   - Guests can fill in a travel file on their profile (passport, visa, flights, health, emergency contact).
     It is stored encrypted. The key is private/details.key, which the website makes by itself.
     NEVER delete or replace that file: without it, no saved travel file can be opened again.
     When you download private/lyamii.sqlite as a backup, download private/details.key too, and keep the
     two in different places. The team page does not show travel files.
   - PAST GUESTS: send them  https://lyamii.in/add-tour
     They sign up (or sign in), add the tour they did with you, and can add photos, a story and a share link.
     You get an email at the mail_to address each time a guest adds a tour, so you can check it against your
     records. You get another email when a guest lets Lyamii show their tour and photos, and when they take
     that back. Use a guest's photos only while that permission is on.
     Photos are in private/photos, one folder for each guest. Copy that folder too when you make a backup,
     and never delete it: photos can't be brought back without it.
   - The website's fonts are in the fonts folder. The Indian ones hold only the letters used on the Languages
     page: after adding new words in an Indian script there, run python3 tools/build-fonts.py india
   - The list of tours for the team page and profile is data/tour-list.js. After changing tours.html run
     node tools/build-tour-list.js
   - New places on the trip map: add them to js/places.js as "Name": [latitude, longitude].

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
   - Homepage "Stories of India" 3D book: after adding a comic, run  python3 tools/build-stories.py
     (it makes the preview pages in images/comic-pages and updates the covers row and the counts).

7. AFTER LAUNCH
   - Add the site to Google Search Console and submit https://lyamii.in/sitemap.xml
   - Keep private/ and api/ exactly as uploaded. The private folder is blocked from the web.

8. CHRISTMAS DECORATIONS
   - Files: css/christmas.css and js/christmas.js. They show by themselves from 1 December to 6 January.
   - Change the dates at the top of js/christmas.js. Add ?xmas=on or ?xmas=off to any address to preview.
   - The pages do not link these two files any more: js/site.js loads them after the page is ready, and only from
     November to January (or with ?xmas=on). If you edit either file, change its number in the V list in js/site.js,
     then change the ?v= number of js/site.js in the pages.
   - Mayu the peacock (css/guide.css and js/guide.js) is loaded the same way and has its number in the same list.

9. TOUR PHOTOS AND NAMES
   - Each tour photo exists twice: images/tours/NAME.jpg (full size) and images/tours/w/NAME.webp (960 pixels wide,
     used on the tour page). When you replace a photo, replace both. If the small one is missing, the page uses the full one.
   - images/wide holds the smaller WebP copies used as wide backgrounds and on the workshop pages.
   - A tour's name appears in several places: tours.html, index.html, data/tour-list.js, the tour's own page and
     the pages that recommend it. Change all of them together. The web address of a tour never has to change.
   - Extra search words for a tour (for example "taj mahal") are in the ALSO list in tours.html.

10. NEW YEAR DECORATIONS
   - Files: css/newyear.css and js/newyear.js. They replace the Christmas ones from 27 December to 15 January, every year.
   - Change the dates in site-config.js (LYAMII_NEWYEAR). Add ?newyear=on or ?newyear=off to any address to preview.
