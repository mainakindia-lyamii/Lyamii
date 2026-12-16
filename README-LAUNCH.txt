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
   - Test: open https://lyamii.in/api/health.php in your browser. Every line should say true.
     Add ?send=1 to the address to email yourself a test message, and check your inbox and spam.
   - When the test works, DELETE api/health.php.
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

4b. TRANSLATION (100 languages)
   - Every page has a "100 languages" button in the footer (and "100 languages..." at the bottom of the
     header language menu). It opens a searchable list; the visitor's choice is remembered.
   - IT WORKS WITH NO SETUP: without a key, the site uses Google's free Translate widget (no account, no cost).
     Note: Google no longer supports this widget officially; it still works but could stop one day. If it ever does,
     or if a visitor's ad blocker stops it, the page simply stays in English. Adding a key (below) avoids this.
   - OPTIONAL, for more control: add a key and text is translated on our own server through api/translate.php
     instead (the widget is then not used). Add the key to private/config.php under 'translate':
       Google Cloud Translation (needed for all 100 languages): enable "Cloud Translation API" at
         console.cloud.google.com, create an API key, then set 'provider' => 'google' and 'google_key' => 'your-key'
       DeepL covers only about 30 of the 100 languages. If you prefer DeepL for those, set 'provider' => 'deepl' and
         'deepl_key' => 'your-key' AND ALSO 'google_key' => 'your-key' so the other languages still work.
         (Without a google_key, languages DeepL lacks show "couldn't translate" and the page stays English.)
   - Every sentence is translated once and saved in private/lyamii.sqlite, so later visitors cost nothing.
   - 'daily_chars' is a safety limit (default 500,000 characters a day). With 100 languages you may want to raise it.
   - Arabic, Hebrew, Persian, Urdu, Pashto, Sindhi and Yiddish switch the page to right-to-left automatically.
   - Translations happen in the visitor's browser, so Google does not index translated pages.
   - Share a translated link with ?lang=, for example https://lyamii.in/?lang=hi
   - To add or remove a language: edit LIST in js/translate.js and $LANGS in api/translate.php (keep them in step).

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
