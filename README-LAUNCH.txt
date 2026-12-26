LYAMII WEBSITE: UPLOAD AND SETUP GUIDE
======================================

1. UPLOAD
   - Updating an existing site? KEEP the "private" folder that is already on the server. It holds
     your enquiries, accounts and settings. Replace everything else.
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
   - hPanel > Emails: create the mailbox no-reply@lyamii.in (and make sure namaste@lyamii.in exists).
   - Open private/config.php and check mail_to (where enquiries arrive) and mail_from.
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
   - If you edit either file, change its ?v= number in the pages so browsers fetch the new copy.
