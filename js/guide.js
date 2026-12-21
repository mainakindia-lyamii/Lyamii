/* Momo, the Lyamii guide.
   A floating red panda explorer that shows visitors around the site, recommends
   tours and answers common questions. Everything runs in the browser; no
   data leaves the page. Edit the data blocks below to change what Momo knows. */
(function () {
  "use strict";
  if (window.__lyamiiGuide) { return; }
  window.__lyamiiGuide = true;

  var NAME = "Momo";
  var WA = "917319234506", MAIL = "namaste@lyamii.in", SUPPORT = "support@lyamii.in", PARTNER = "partnership@lyamii.in";
  var PHONE = "+91 73192 34506";

  /* ---------- What Momo knows ---------- */

  /* Tours: [name, page, days, price in EUR (0 = on request), style, route, extra search words] */
  var TOURS = [
    ["Golden Triangle", "golden-triangle.html", 6, 599, "cultural", "Delhi, Agra, Jaipur", "taj mahal first time bestseller"],
    ["Royal Rajasthan Explorer", "royal-rajasthan.html", 11, 1199, "cultural", "Jaipur, Pushkar, Jodhpur, Jaisalmer, Udaipur", "forts desert camel thar palace"],
    ["Kerala Country Tour", "kerala.html", 8, 799, "honeymoon", "Kochi, Munnar, Thekkady, Marari, Alleppey", "houseboat backwaters tea nature south"],
    ["Himalayan Escape", "himalayan-escape.html", 9, 799, "adventure", "Delhi, Rishikesh, Mussoorie, Shimla", "mountains hills himalaya yoga"],
    ["Incredible Northeast India", "northeast-india.html", 9, 999, "adventure", "Guwahati, Shillong, Cherrapunji, Dawki, Kaziranga", "meghalaya rhino root bridges offbeat waterfalls assam"],
    ["Varanasi & the Spiritual Ganges", "varanasi.html", 6, 649, "spiritual", "Delhi, Varanasi, Sarnath", "ganga aarti ghats banaras benares"],
    ["Kashmir: Paradise on Earth", "kashmir.html", 7, 899, "honeymoon", "Srinagar, Gulmarg, Pahalgam, Sonamarg", "dal lake shikara snow mountains"],
    ["Goa: Tropical India", "goa.html", 6, 549, "beach", "Panjim, Old Goa, North Goa, South Goa, Palolem", "beaches churches spice"],
    ["Andaman Islands", "andaman.html", 7, 999, "beach", "Port Blair, Havelock, Neil Island", "island snorkelling diving beaches"],
    ["Ladakh: Land of High Passes", "ladakh.html", 8, 1099, "adventure", "Leh, Nubra Valley, Pangong Lake", "mountains monasteries high altitude himalaya"],
    ["South India Temple & Heritage Trail", "south-india-temples.html", 10, 1099, "cultural", "Chennai, Mahabalipuram, Pondicherry, Thanjavur, Madurai, Rameswaram", "temples tamil nadu"],
    ["Buddhist India", "buddhist-india.html", 9, 999, "spiritual", "Varanasi, Sarnath, Bodh Gaya, Rajgir, Nalanda, Kushinagar", "buddha pilgrimage meditation"],
    ["Central India Wildlife Safari", "central-india-wildlife.html", 9, 1299, "wildlife", "Jabalpur, Kanha, Bandhavgarh, Khajuraho", "tiger safari jungle"],
    ["Darjeeling & Sikkim", "darjeeling-sikkim.html", 9, 999, "adventure", "Bagdogra, Darjeeling, Pelling, Gangtok, Tsomgo Lake", "tea toy train kanchenjunga himalaya mountains"],
    ["Karnataka: Lost Kingdoms & Coffee Hills", "karnataka.html", 10, 1099, "cultural", "Bengaluru, Mysuru, Coorg, Hampi, Badami", "mysore palace coffee ruins"],
    ["Golden Triangle with Tigers", "golden-triangle-ranthambore.html", 8, 0, "wildlife", "Delhi, Agra, Ranthambore, Jaipur", "tiger safari taj mahal"],
    ["Golden Triangle & Varanasi", "golden-triangle-varanasi.html", 9, 0, "cultural", "Delhi, Jaipur, Agra, Varanasi", "taj mahal ganga first time"],
    ["Mumbai, Ajanta & Ellora Caves", "mumbai-ajanta-ellora.html", 7, 0, "cultural", "Mumbai, Aurangabad, Ellora, Ajanta", "caves unesco bombay"],
    ["Golden Temple & Dharamshala", "amritsar-dharamshala.html", 8, 0, "spiritual", "Delhi, Amritsar, Dharamshala, McLeod Ganj", "sikh wagah tibetan dalai lama mountains"],
    ["Rishikesh Yoga & Wellness", "rishikesh-yoga-retreat.html", 7, 0, "spiritual", "Delhi, Haridwar, Rishikesh", "yoga meditation ayurveda wellness retreat"],
    ["Kerala Ayurveda & Backwaters", "kerala-ayurveda-wellness.html", 8, 0, "honeymoon", "Kochi, Kumarakom, Alleppey, Varkala", "ayurveda wellness spa houseboat beach relax"],
    ["Grand South India", "grand-south-india.html", 11, 0, "cultural", "Chennai, Madurai, Thekkady, Alleppey, Kochi", "temples backwaters kerala tamil nadu"],
    ["Spiti Valley Road Adventure", "spiti-valley.html", 9, 0, "adventure", "Manali, Kaza, Key, Tabo", "road trip mountains monasteries himalaya"],
    ["Gujarat: White Desert & Lions", "gujarat-kutch-gir.html", 10, 0, "cultural", "Ahmedabad, Bhuj, Rann of Kutch, Gir, Diu", "lions crafts salt desert offbeat"],
    ["Heart of India Heritage", "madhya-pradesh-heritage.html", 9, 0, "cultural", "Delhi, Gwalior, Orchha, Khajuraho, Sanchi, Bhopal", "madhya pradesh forts temples"],
    ["Odisha Temples & Craft Villages", "odisha-temples-crafts.html", 6, 0, "cultural", "Bhubaneswar, Puri, Konark, Chilika", "sun temple crafts pattachitra"],
    ["Kolkata & the Sundarbans", "kolkata-sundarbans.html", 7, 0, "wildlife", "Kolkata, Sundarbans, Shantiniketan", "calcutta mangroves tiger bengal"],
    ["Hampi Ruins & Goa Beaches", "hampi-goa.html", 8, 0, "beach", "Bengaluru, Hampi, Gokarna, Goa", "ruins beaches"],
    ["Hyderabad Food & Heritage", "hyderabad-telangana.html", 5, 0, "cultural", "Hyderabad, Warangal, Ramappa", "biryani food charminar golconda short"],
    ["Udaipur & Jodhpur Romance", "rajasthan-honeymoon.html", 8, 0, "honeymoon", "Udaipur, Kumbhalgarh, Jodhpur, Jaipur", "romantic couples lakes rajasthan"],
    ["Nepal Himalayan Highlights", "nepal.html", 7, 0, "adventure", "Kathmandu, Pokhara, Chitwan", "nepal himalaya abroad"],
    ["Bhutan: Land of the Thunder Dragon", "bhutan.html", 6, 0, "spiritual", "Paro, Thimphu, Punakha", "bhutan tiger's nest monastery abroad"],
    ["Sri Lanka Cultural Circle", "sri-lanka.html", 8, 0, "cultural", "Colombo, Sigiriya, Kandy, Nuwara Eliya, Galle", "sri lanka tea abroad"],
    ["Japan Highlights", "japan.html", 8, 0, "cultural", "Tokyo, Hakone, Kyoto, Osaka", "japan fuji abroad"],
    ["Thailand: Temples, Hills & Beaches", "thailand.html", 8, 0, "beach", "Bangkok, Chiang Mai, Phuket", "thailand elephants abroad"],
    ["South Korea: Seoul to Busan", "south-korea.html", 8, 0, "cultural", "Seoul, Gyeongju, Busan", "korea abroad"],
    ["Bali Escape, Indonesia", "indonesia.html", 7, 0, "beach", "Ubud, Seminyak, Nusa Penida", "bali indonesia abroad"]
  ];
  var ABROAD = /nepal|bhutan|sri-lanka|japan|thailand|south-korea|indonesia/;
  var STYLE_ICON = { cultural: "🏰", adventure: "🏔️", beach: "🏝️", spiritual: "🪔", wildlife: "🐅", honeymoon: "💞" };

  /* Best time to go: [label, months (1-12), search words, tour pages] */
  var SEASONS = [
    ["Rajasthan, the Golden Triangle and South India temples", "October to March", [10, 11, 12, 1, 2, 3], "rajasthan golden triangle delhi agra jaipur taj udaipur jodhpur temples tamil chennai madurai", "golden-triangle royal-rajasthan south-india-temples golden-triangle-varanasi rajasthan-honeymoon grand-south-india madhya-pradesh-heritage odisha-temples-crafts"],
    ["Kerala", "September to March", [9, 10, 11, 12, 1, 2, 3], "kerala kochi munnar alleppey backwaters houseboat", "kerala kerala-ayurveda-wellness"],
    ["Goa", "November to February", [11, 12, 1, 2], "goa", "goa hampi-goa"],
    ["the Andaman Islands", "October to May", [10, 11, 12, 1, 2, 3, 4, 5], "andaman havelock", "andaman"],
    ["the Himalayan foothills (Rishikesh, Mussoorie, Shimla)", "March to June and September to November", [3, 4, 5, 6, 9, 10, 11], "rishikesh mussoorie shimla himalayan foothills", "himalayan-escape rishikesh-yoga-retreat"],
    ["Darjeeling and Sikkim", "March to May and October to November", [3, 4, 5, 10, 11], "darjeeling sikkim gangtok", "darjeeling-sikkim"],
    ["Kashmir", "April to October", [4, 5, 6, 7, 8, 9, 10], "kashmir srinagar gulmarg", "kashmir"],
    ["Ladakh", "June to September", [6, 7, 8, 9], "ladakh leh spiti", "ladakh spiti-valley"],
    ["Northeast India", "October to April", [10, 11, 12, 1, 2, 3, 4], "northeast meghalaya shillong kaziranga assam", "northeast-india"],
    ["central India wildlife safaris", "November to June (parks close in the monsoon)", [11, 12, 1, 2, 3, 4, 5, 6], "safari tiger wildlife kanha bandhavgarh ranthambore", "central-india-wildlife golden-triangle-ranthambore"],
    ["Nepal", "October to November and March to May", [10, 11, 3, 4, 5], "nepal kathmandu pokhara", "nepal"],
    ["Bhutan", "March to May and September to November", [3, 4, 5, 9, 10, 11], "bhutan paro", "bhutan"],
    ["Sri Lanka (west and south)", "December to March", [12, 1, 2, 3], "sri lanka colombo galle", "sri-lanka"],
    ["Japan", "March to May and October to November", [3, 4, 5, 10, 11], "japan tokyo kyoto", "japan"],
    ["Thailand", "November to February", [11, 12, 1, 2], "thailand bangkok phuket", "thailand"],
    ["South Korea", "April to June and September to November", [4, 5, 6, 9, 10, 11], "korea seoul busan", "south-korea"],
    ["Bali", "April to October", [4, 5, 6, 7, 8, 9, 10], "bali indonesia ubud", "indonesia"]
  ];
  var MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

  /* Site pages, in the order of the guided tour. */
  var STOPS = [
    ["index.html", "Home", "🏠", "Our homepage: featured journeys, ideas by travel style, and stories from India."],
    ["tours.html", "Tours", "🧭", "Every ready-made journey across India and Asia. Filter by destination, travel style, length and budget."],
    ["experiences.html", "Experiences", "🎨", "Hands-on workshops with local masters, from Jaipur block printing to Darjeeling tea tasting."],
    ["india-map.html", "India Map", "🗺️", "An interactive 3D map of India. Turn it, filter places and tap a pin to discover landmarks."],
    ["plus.html", "Lyamii Plus", "👑", "Private journeys and palace stays, with personal care from arrival to departure."],
    ["blogs.html", "Blogs", "📖", "Travel stories and practical notes on festivals, food, trains, wildlife and etiquette."],
    ["comics.html", "Comics", "💭", "Illustrated stories of Indian myths, history and places. Read online or download."],
    ["travel-guide.html", "Travel Guide", "🧳", "Best time to go, visas, health, money, packing and etiquette, all in one place."],
    ["plan-my-trip.html", "Plan My Trip", "✍️", "Tell us your dates, interests and budget and we'll design a trip just for you."],
    ["faqs.html", "FAQs", "❓", "Quick answers about planning, booking and travelling with Lyamii."]
  ];
  var EXTRA_PAGES = {
    "about.html": ["About Us", "ℹ️", "Who we are, what we believe and where we travel."],
    "shop.html": ["Shop", "🛍️", "Handpicked crafts, textiles and gifts from artisans across India. Opening soon!"],
    "community.html": ["Community", "🤝", "A space for travellers, hosts and artisans. Coming soon."],
    "booking-policy.html": ["Booking Policy", "📄", "How booking, payment, changes and cancellations work."],
    "login.html": ["Sign in", "🔑", "Create an optional account or sign in."]
  };

  /* Workshops come from data/workshops.js when the page loads it. */
  var WORKSHOPS_FALLBACK = [
    ["Jaipur", "Hand Block Printing", "🖐️"], ["Jaipur", "Blue Pottery", "🏺"], ["Udaipur", "Miniature Painting", "🎨"],
    ["Delhi", "Indian Cooking Masterclass", "🍛"], ["Varanasi", "Banarasi Silk Weaving", "🧵"], ["Agra", "Marble Inlay Craft", "💎"],
    ["Mumbai", "Bollywood Dance Class", "💃"], ["Rishikesh", "Yoga & Ayurveda", "🧘"], ["Darjeeling", "Tea Picking & Tasting", "🍃"],
    ["Amritsar", "Langar Kitchen Experience", "🍲"], ["Dharamshala", "Tibetan Cooking & Momos", "🥟"], ["Kolkata", "Kumartuli Clay Idol Makers", "🏺"],
    ["Srinagar", "Papier-Mâché Art", "🖌️"], ["Gangtok", "Thangka Painting", "🖌️"], ["Bodh Gaya", "Guided Meditation", "🧘"]
  ];
  function workshops() {
    var w = window.LYAMII_WORKSHOPS;
    if (Array.isArray(w) && w.length) { return w.map(function (x) { return [x.city, x.title, x.icon || "🎨"]; }); }
    return WORKSHOPS_FALLBACK;
  }

  /* Answers to common questions: [pattern, answer, optional links [[label, href]]] */
  var FAQ = [
    [/\b(includ|included|cover)/, "Our prices are indicative starting prices per person, based on two travellers sharing a double room. They include standard accommodation and the planned land arrangements. Flights, personal expenses and optional activities may be extra.", [["Booking policy", "booking-policy.html"]]],
    [/\bflight|airfare|plane ticket/, "Flights aren't included in our starting prices, but we're happy to help you plan them. Domestic flights save time on long hops like Leh, Port Blair or Udaipur."],
    [/\bvisa|e-?visa|passport|entry requirement/, "Visa rules depend on your nationality. Many visitors can apply online for an Indian e-visa; please check the official government portal. Bhutan also needs a daily fee arranged through a licensed operator, and we can guide you.", [["Travel guide: visas", "travel-guide.html"]]],
    [/\binsurance/, "We strongly recommend travel insurance that covers cancellation, medical care and evacuation."],
    [/\bcustomi[sz]|tailor|change the itinerary|personali[sz]|my own trip|bespoke/, "Yes! Every itinerary can be customised to your dates, hotels and interests. Tell us what you'd like and we'll design it.", [["Plan my trip", "plan-my-trip.html"]]],
    [/\b(how (do|can) i )?(book|pay|payment|deposit|reserve)\b/, "It's simple: send an enquiry, get your itinerary and price, then confirm in writing. A deposit secures your booking and the balance is due before you travel.", [["Booking policy", "booking-policy.html"], ["Plan my trip", "plan-my-trip.html"]]],
    [/\bcancel|refund|change my booking|reschedul/, "You can change or cancel, though charges can apply depending on how close you are to departure. The full table is in our Booking Policy. For changes, email " + SUPPORT + " or message us on WhatsApp.", [["Booking policy", "booking-policy.html"]]],
    [/\b(kid|kids|child|children|family|elderly|older|senior|wheelchair|mobility)/, "Many trips can be adapted for children and older travellers. Just tell us ages and any mobility needs when you enquire. High-altitude Ladakh and the Tiger's Nest hike in Bhutan need good fitness."],
    [/\b(private|small group|group size|solo|alone|join a group)/, "Our trips run as private or small-group journeys. Tell us your group size and we'll suggest the best option."],
    [/\bweather|monsoon|rain/, "Monsoon season varies by region. If weather affects your trip, we'll work with you to rearrange it or find a comparable alternative. Ask me \"best time for Kerala\" (or any place) for the ideal months."],
    [/\b(vaccin|health|medic|doctor|sick|malaria)/, "Please speak to your doctor or a travel clinic a few weeks before you go. We can't give medical advice, but our Travel Guide has general health tips.", [["Travel guide", "travel-guide.html"]]],
    [/\b(safe|safety|scam|solo female)/, "India is welcoming and most trips go smoothly. Our Travel Guide has practical safety tips, and on a Lyamii trip you'll have local guides and a support number throughout.", [["Travel guide", "travel-guide.html"]]],
    [/\b(account|sign ?up|log ?in|register|password)/, "You don't need an account to enquire. If you'd like one, you can create it on the Sign in page.", [["Sign in", "login.html"]]],
    [/\b(support|while travel|emergency|during (my|the) trip)/, "You'll get our trip support contacts before you travel. You can also message us on WhatsApp anytime at " + PHONE + "."],
    [/\b(partner|partnership|guide job|hotel owner|travel agent|work with you|collaborat)/, "We'd love to hear from local guides, hosts, hotels and fellow agents! Write to " + PARTNER + ".", [["About us", "about.html"]]],
    [/\b(palace|luxury|lyamii plus|plus|premium|heritage hotel)\b/, "Lyamii Plus is our private-journey collection: palace stays, private transfers and personal care from arrival to departure.", [["Explore Lyamii Plus", "plus.html"]]],
    [/\b(shop|buy|souvenir|gift|merch)/, "The Lyamii Shop, with crafts, textiles and gifts from Indian artisans, is opening soon!", [["Peek at the shop", "shop.html"]]],
    [/\b(comic|myth|mytholog|story for kids)/, "We make illustrated comics on Indian myths and history, from Krishna and Ganesha to the Mauryas. Read online or download.", [["Read the comics", "comics.html"]]],
    [/\b(blog|stories|article|read about)/, "Our blog has stories and practical notes on festivals, street food, trains, weddings, wildlife and more.", [["Read the blogs", "blogs.html"]]],
    [/\b(map|3d)/, "Try our interactive 3D India map: turn it, filter places and tap a pin to discover landmarks.", [["Open the India map", "india-map.html"]]],
    [/\b(community|forum)/, "The Lyamii community for travellers, hosts and artisans is coming soon.", [["Community", "community.html"]]],
    [/\b(language|translat|italian|french|spanish|german|russian|chinese|japanese|portuguese)/, "Use the 🌐 language button in the header to read the site in Italian, French, Spanish, Russian, German, Chinese, Japanese or Portuguese."],
    [/\b(dark mode|theme|colour tone|color tone)/, "You can switch between Light, Warm and Dark tones with the colour button in the header."],
    [/\b(currency|euro|dollar|rupee|eur|usd|inr)\b/, "Tour prices on the site are shown in euros (€) per person. Ask us if you'd like a quote in another currency."],
    [/\b(what is lyamii|who are you guys|about lyamii|about you|company)/, "Lyamii designs personal journeys across India and Asia, working with local guides, drivers and hosts. We stay with you from your first message until you're home again.", [["About us", "about.html"]]],
    [/\b(workshop|experience|class|craft|cooking|hands-on|activity|activities)/, null]
  ];

  var GREETINGS = {
    "index.html": "Namaste! I'm " + NAME + ", your Lyamii guide. Want a quick tour of the site or a trip idea?",
    "tours.html": "So many journeys! Tell me what you love and I'll pick a few for you.",
    "experiences.html": "Fancy getting your hands dirty? Ask me for a workshop in any city.",
    "india-map.html": "Give the map a spin! Tap a pin, then ask me for tours nearby.",
    "plus.html": "Dreaming of a palace stay? I can connect you with our team.",
    "blogs.html": "Looking for a good read? Festivals, food and trains are favourites.",
    "comics.html": "I love these comics! Grab a cosy spot and a cup of Darjeeling tea.",
    "travel-guide.html": "Ask me the best month for any place. I've sniffed out them all.",
    "plan-my-trip.html": "Fill in the form, or let me ask you a few quick questions first.",
    "faqs.html": "Can't find your answer? Ask me, or I can get a human on WhatsApp.",
    "about.html": "Nice to meet you! We're a small team who love sharing India and Asia.",
    "shop.html": "The shop is almost ready. I've already picked my favourite scarf!",
    "booking-policy.html": "Policies can be dry. Ask me anything and I'll keep it short."
  };

  /* ---------- Helpers ---------- */
  var here = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  if (here.indexOf(".") === -1) { here += ".html"; }
  var store = {
    get: function (s, k) { try { return s.getItem(k); } catch (e) { return null; } },
    set: function (s, k, v) { try { s.setItem(k, v); } catch (e) {} },
    del: function (s, k) { try { s.removeItem(k); } catch (e) {} }
  };
  var LS = window.localStorage, SS = window.sessionStorage;
  var reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) { e.className = cls; }
    if (text != null) { e.textContent = text; }
    return e;
  }
  function decode(s) { return s.replace(/&amp;/g, "&"); }
  function price(t) { return t[3] ? "from €" + t[3].toLocaleString("en-US") : "price on request"; }
  function tourByFile(f) { for (var i = 0; i < TOURS.length; i++) { if (TOURS[i][1] === f) { return TOURS[i]; } } return null; }
  function seasonFor(file) {
    var k = file.replace(".html", "");
    for (var i = 0; i < SEASONS.length; i++) { if ((" " + SEASONS[i][4] + " ").indexOf(" " + k + " ") > -1) { return SEASONS[i]; } }
    return null;
  }
  function pageInfo(f) {
    for (var i = 0; i < STOPS.length; i++) { if (STOPS[i][0] === f) { return { n: STOPS[i][1], i: STOPS[i][2], d: STOPS[i][3] }; } }
    var x = EXTRA_PAGES[f]; return x ? { n: x[0], i: x[1], d: x[2] } : null;
  }
  function waLink(text) { return "https://wa.me/" + WA + "?text=" + encodeURIComponent(text || "Hello Lyamii! I have a question."); }
  var currentTour = tourByFile(here);
  var isBlog = !currentTour && !pageInfo(here) && document.querySelector("article, .story, .post") !== null;

  /* ---------- The red panda ---------- */
  /* Two poses in one drawing: sitting (front) and walking on four legs (side). */
  var SVG =
'<svg viewBox="0 0 140 120" aria-hidden="true" focusable="false">' +
'<defs>' +
 '<radialGradient id="lpFur" cx="45%" cy="35%" r="70%"><stop offset="0" stop-color="#f58a45"/><stop offset=".6" stop-color="#e0602a"/><stop offset="1" stop-color="#b8441b"/></radialGradient>' +
 '<linearGradient id="lpLens" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#bfe8ff"/><stop offset=".45" stop-color="#4a9be0"/><stop offset="1" stop-color="#1d5a9e"/></linearGradient>' +
 '<linearGradient id="lpTeal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22a3a3"/><stop offset="1" stop-color="#0f6f73"/></linearGradient>' +
'</defs>' +
'<ellipse class="lp-shadow" cx="70" cy="115" rx="38" ry="4.5" fill="#000" opacity=".22"/>' +
'<g class="lg-flip">' +

/* ===== SITTING (front) ===== */
'<g class="lp-sit"><g class="lp-breathe">' +
 /* tail curling round the left side */
 '<g class="lp-stail">' +
  '<path d="M54 104 C32 110 12 100 14 80 C16 64 30 58 40 66" stroke="#d9561f" stroke-width="18" fill="none" stroke-linecap="round"/>' +
  '<path d="M54 104 C32 110 12 100 14 80 C16 64 30 58 40 66" stroke="#6b2810" stroke-width="18" fill="none" stroke-dasharray="6 9" stroke-dashoffset="-4"/>' +
  '<path d="M54 104 C32 110 12 100 14 80" stroke="#f58a45" stroke-width="5" fill="none" opacity=".35" stroke-linecap="round"/>' +
 '</g>' +
 /* backpack peeking behind left shoulder */
 '<rect x="36" y="70" width="18" height="24" rx="6" fill="#2d6468"/><rect x="33" y="63" width="24" height="10" rx="5" fill="url(#lpTeal)"/><circle cx="36" cy="68" r="3.4" fill="none" stroke="#0d5558" stroke-width="1.4"/>' +
 /* body */
 '<ellipse cx="70" cy="90" rx="25" ry="22" fill="url(#lpFur)"/>' +
 '<ellipse cx="70" cy="93" rx="13" ry="15" fill="#f6e7d3"/>' +
 /* feet */
 '<g fill="#3a1b10"><ellipse cx="54" cy="107" rx="10" ry="8.5"/><ellipse cx="86" cy="107" rx="10" ry="8.5"/></g>' +
 '<g fill="#f19468"><ellipse cx="54" cy="109" rx="5.2" ry="4"/><ellipse cx="86" cy="109" rx="5.2" ry="4"/>' +
  '<circle cx="48.5" cy="103" r="1.9"/><circle cx="53" cy="101.3" r="1.9"/><circle cx="57.8" cy="101.6" r="1.9"/><circle cx="61" cy="104.4" r="1.7"/>' +
  '<circle cx="79" cy="104.4" r="1.7"/><circle cx="82.2" cy="101.6" r="1.9"/><circle cx="87" cy="101.3" r="1.9"/><circle cx="91.5" cy="103" r="1.9"/></g>' +
 /* resting left arm */
 '<path d="M51 78 q-7 14 1 24" stroke="#3a1b10" stroke-width="10" fill="none" stroke-linecap="round"/>' +
 /* camera on its strap */
 '<path d="M58 72 L84 92" stroke="#6b4428" stroke-width="2.4"/>' +
 '<g class="lp-cam"><rect x="77" y="88" width="17" height="12" rx="2.5" fill="#2b2522"/><rect x="77" y="88" width="17" height="3.4" rx="1.5" fill="#c9a053"/>' +
 '<circle cx="85.5" cy="94.5" r="4.3" fill="#18232f" stroke="#9aa3ab" stroke-width="1.2"/><circle cx="84.3" cy="93.3" r="1.2" fill="#8fd0ff"/>' +
 '<circle class="lp-flash" cx="85.5" cy="94.5" r="12" fill="#fffbe6" opacity="0"/></g>' +
 /* waving right arm */
 '<g class="lp-wave"><path d="M89 80 q11 -8 14 -22" stroke="#3a1b10" stroke-width="10.5" fill="none" stroke-linecap="round"/>' +
 '<circle cx="103.5" cy="56" r="6.6" fill="#3a1b10"/><ellipse cx="103.5" cy="57.5" rx="3.4" ry="2.8" fill="#f19468"/>' +
 '<g fill="#f19468"><circle cx="99.6" cy="53" r="1.3"/><circle cx="102.4" cy="51.4" r="1.3"/><circle cx="105.6" cy="51.4" r="1.3"/><circle cx="108" cy="53.4" r="1.2"/></g></g>' +
 /* bandana with compass */
 '<path d="M46 71 q24 11 48 0 l-3 7 q-21 9 -42 0z" fill="url(#lpTeal)"/>' +
 '<path d="M60 76 l12 17 l12 -17z" fill="#17898c"/>' +
 '<path d="M72 79 l1.3 3.6 l3.6 1.3 l-3.6 1.3 l-1.3 3.6 l-1.3 -3.6 l-3.6 -1.3 l3.6 -1.3z" fill="#f0c25a"/>' +
'</g>' +
 /* head */
 '<g class="lp-head">' +
  '<g class="lp-earL"><ellipse cx="44" cy="30" rx="12" ry="13" fill="#f6e7d3"/><ellipse cx="45" cy="32" rx="7.5" ry="8.5" fill="#a63c16"/></g>' +
  '<g class="lp-earR"><ellipse cx="96" cy="30" rx="12" ry="13" fill="#f6e7d3"/><ellipse cx="95" cy="32" rx="7.5" ry="8.5" fill="#a63c16"/></g>' +
  '<ellipse cx="70" cy="50" rx="31" ry="27" fill="url(#lpFur)"/>' +
  '<ellipse cx="46" cy="61" rx="7.5" ry="6.5" fill="#f6e7d3"/><ellipse cx="94" cy="61" rx="7.5" ry="6.5" fill="#f6e7d3"/>' +
  '<ellipse cx="56" cy="37.5" rx="6" ry="3.6" fill="#f6e7d3"/><ellipse cx="84" cy="37.5" rx="6" ry="3.6" fill="#f6e7d3"/>' +
  '<ellipse cx="70" cy="63" rx="14.5" ry="10.5" fill="#f6e7d3"/>' +
    /* eyes */
  '<g class="lg-eyes">' +
   '<circle cx="57" cy="48" r="7.6" fill="#fff"/><circle cx="83" cy="48" r="7.6" fill="#fff"/>' +
   '<g class="lg-pupils"><circle cx="57.6" cy="48.6" r="6.2" fill="#9a4a1c"/><circle cx="82.4" cy="48.6" r="6.2" fill="#9a4a1c"/>' +
   '<circle cx="57.6" cy="48.6" r="3.9" fill="#1b0d06"/><circle cx="82.4" cy="48.6" r="3.9" fill="#1b0d06"/>' +
   '<circle cx="59.4" cy="46.4" r="1.9" fill="#fff"/><circle cx="84.2" cy="46.4" r="1.9" fill="#fff"/></g>' +
   '<rect class="lg-lid" x="49" y="40" width="16" height="16.5" rx="8" fill="#e0602a"/><rect class="lg-lid" x="75" y="40" width="16" height="16.5" rx="8" fill="#e0602a"/>' +
  '</g>' +
  '<g class="lg-happy" stroke="#1b0d06" stroke-width="2.8" fill="none" stroke-linecap="round"><path d="M50.5 50 q6.5 -7 13 0"/><path d="M76.5 50 q6.5 -7 13 0"/></g>' +
  '<g class="lp-closed" stroke="#1b0d06" stroke-width="2.6" fill="none" stroke-linecap="round"><path d="M50.5 48 q6.5 6 13 0"/><path d="M76.5 48 q6.5 6 13 0"/></g>' +
  /* nose + mouth */
  '<path class="lp-nose" d="M64.5 57.5 q5.5 -3 11 0 q-1 5.2 -5.5 6.4 q-4.5 -1.2 -5.5 -6.4z" fill="#4a2a1f"/><ellipse cx="68" cy="57.6" rx="1.8" ry="1" fill="#fff" opacity=".5"/>' +
  '<g class="lg-mouth"><path d="M62.5 66 q7.5 10 15 0 q-7.5 3 -15 0z" fill="#7a2622"/><ellipse cx="70" cy="70.4" rx="3.6" ry="2.2" fill="#f2878a"/></g>' +
  '<ellipse class="lg-mouthO" cx="70" cy="68.5" rx="3.2" ry="3.8" fill="#7a2622"/>' +
  /* goggles on the forehead */
  '<path d="M40 33 q30 -16 60 0" stroke="#6b4428" stroke-width="5" fill="none" stroke-linecap="round"/>' +
  '<g stroke="#c48a2c" stroke-width="2.8"><circle cx="59" cy="27" r="8.6" fill="url(#lpLens)"/><circle cx="81" cy="27" r="8.6" fill="url(#lpLens)"/></g>' +
  '<path d="M67.5 27 h5" stroke="#c48a2c" stroke-width="2.6"/>' +
  '<path d="M53 31 l4 -5 l2 2 l3 -4 l4 7z M75 31 l4 -5 l2 2 l3 -4 l4 7z" fill="#fff" opacity=".75"/>' +
  '<path d="M54 24 q3 -3 6 -3 M76 24 q3 -3 6 -3" stroke="#fff" stroke-width="1.4" fill="none" stroke-linecap="round" opacity=".9"/>' +
 '</g>' +
'</g>' +

/* ===== WALKING (side view, facing right) ===== */
'<g class="lp-walk"><g class="lp-bounce">' +
 '<g class="lp-wtail">' +
  '<path d="M44 78 C28 77 15 80 10 67 C7 57 13 48 20 52" stroke="#d9561f" stroke-width="19" fill="none" stroke-linecap="round"/>' +
  '<path d="M44 78 C28 77 15 80 10 67 C7 57 13 48 20 52" stroke="#6b2810" stroke-width="19" fill="none" stroke-dasharray="6 8.5" stroke-dashoffset="-3"/>' +
 '</g>' +
 '<g class="lp-leg lp-lfb"><rect x="44" y="83" width="11" height="25" rx="5.5" fill="#26110a"/><ellipse cx="51.5" cy="107.5" rx="7" ry="3.8" fill="#26110a"/></g>' +
 '<g class="lp-leg lp-lff"><rect x="85" y="83" width="11" height="25" rx="5.5" fill="#26110a"/><ellipse cx="92.5" cy="107.5" rx="7" ry="3.8" fill="#26110a"/></g>' +
 '<ellipse cx="66" cy="80" rx="33" ry="19" fill="url(#lpFur)"/>' +
 '<path d="M38 86 q28 15 57 0 q-4 8 -11 10 q-17 5 -35 0 q-8 -3 -11 -10z" fill="#3a1b10" opacity=".85"/>' +
 '<path d="M58 64 L60 97 M75 63 L73 97" stroke="#6b4428" stroke-width="2.6"/>' +
 '<rect x="50" y="59" width="30" height="16" rx="6.5" fill="#2d6468"/><rect x="48" y="52" width="33" height="10" rx="5" fill="url(#lpTeal)"/>' +
 '<circle cx="52" cy="57" r="3.3" fill="none" stroke="#0d5558" stroke-width="1.3"/><rect x="61" y="64" width="9" height="6.5" rx="1.6" fill="#c9a053"/>' +
 '<g class="lp-leg lp-lnb"><rect x="50" y="85" width="12" height="25" rx="6" fill="#3a1b10"/><ellipse cx="58" cy="110" rx="7.5" ry="4" fill="#3a1b10"/><ellipse cx="59" cy="111.6" rx="4" ry="1.6" fill="#f19468" opacity=".8"/></g>' +
 '<g class="lp-leg lp-lnf"><rect x="89" y="85" width="12" height="25" rx="6" fill="#3a1b10"/><ellipse cx="97" cy="110" rx="7.5" ry="4" fill="#3a1b10"/><ellipse cx="98" cy="111.6" rx="4" ry="1.6" fill="#f19468" opacity=".8"/></g>' +
 '<path d="M88 67 q7 11 17 13 l-4 11 q-11 -6 -17 -18z" fill="url(#lpTeal)"/><path d="M98 80 l1 2.6 l2.6 1 l-2.6 1 l-1 2.6 l-1 -2.6 l-2.6 -1 l2.6 -1z" fill="#f0c25a"/>' +
 '<g class="lp-whead">' +
  '<ellipse cx="97" cy="39" rx="9" ry="10" fill="#f6e7d3"/><ellipse cx="97.5" cy="41" rx="5.2" ry="6.2" fill="#a63c16"/>' +
  '<ellipse cx="108" cy="58" rx="23" ry="20" fill="url(#lpFur)"/>' +
  '<g class="lp-wear"><ellipse cx="114" cy="37" rx="9.5" ry="10.5" fill="#f6e7d3"/><ellipse cx="114" cy="39.5" rx="5.6" ry="6.6" fill="#a63c16"/></g>' +
  '<ellipse cx="124" cy="65.5" rx="11" ry="8" fill="#f6e7d3"/>' +
  '<ellipse cx="108" cy="68" rx="7.5" ry="6" fill="#f6e7d3"/>' +
  '<ellipse cx="118" cy="46.5" rx="4.8" ry="3" fill="#f6e7d3"/>' +
  '<circle cx="118" cy="55" r="5.8" fill="#fff"/><g class="lp-weye"><circle cx="119.4" cy="55.4" r="4.4" fill="#9a4a1c"/><circle cx="119.6" cy="55.5" r="2.8" fill="#1b0d06"/><circle cx="120.8" cy="53.8" r="1.4" fill="#fff"/></g>' +
  '<rect class="lg-lid" x="112" y="49" width="12" height="12.4" rx="6" fill="#e0602a"/>' +
  '<circle cx="133.5" cy="62" r="4" fill="#4a2a1f"/><circle cx="132.4" cy="60.8" r="1.1" fill="#fff" opacity=".5"/>' +
  '<path class="lp-wmouth" d="M124.5 70.5 q4.2 3.8 9 -0.8" stroke="#7a2622" stroke-width="1.9" fill="none" stroke-linecap="round"/>' +
  '<path d="M86 50 q14 -13 32 -9" stroke="#6b4428" stroke-width="4.2" fill="none" stroke-linecap="round"/>' +
  '<circle cx="110" cy="42" r="7.2" fill="url(#lpLens)" stroke="#c48a2c" stroke-width="2.5"/><path d="M106.2 44.8 l2.7 -3.5 l1.5 1.4 l2.2 -2.8 l2.6 4.9z" fill="#fff" opacity=".75"/>' +
 '</g>' +
'</g></g>' +
'</g>' +
'<g class="lp-zz" fill="#5d6670" font-weight="700" font-family="system-ui,sans-serif"><text x="96" y="30" font-size="11">z</text><text x="104" y="20" font-size="14">z</text><text x="114" y="8" font-size="17">Z</text></g>' +
'</svg>';

  /* ---------- Build the UI ---------- */
  var root = el("div"); root.id = "lg";
  var me = el("button", "lg-me"); me.type = "button";
  me.setAttribute("aria-label", "Chat with " + NAME + ", the Lyamii guide");
  me.setAttribute("aria-expanded", "false");
  me.innerHTML = SVG;
  var tag = el("span", "lg-tag", NAME);
  var back = el("button", "lg-back"); back.type = "button"; back.textContent = "🐾 " + NAME;
  back.setAttribute("aria-label", "Bring back " + NAME);
  root.appendChild(me); root.appendChild(tag); root.appendChild(back);

  var bubble = el("div", "lg-bubble"); bubble.setAttribute("role", "status");
  var bText = el("div"); var bActs = el("div", "lg-bacts");
  var bX = el("button", "lg-bx", "✕"); bX.type = "button"; bX.setAttribute("aria-label", "Dismiss");
  bubble.appendChild(bX); bubble.appendChild(bText); bubble.appendChild(bActs);

  var panel = el("div", "lg-panel");
  panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", NAME + ", Lyamii guide chat");
  var head = el("div", "lg-head");
  var av = el("div", "lg-av"); var avImg = el("img"); avImg.src = "images/momo-avatar.webp"; avImg.alt = ""; av.appendChild(avImg);
  var ht = el("div"); ht.appendChild(el("b", null, NAME)); ht.appendChild(el("small", null, "Your Lyamii guide "));
  var hb = el("div", "lg-hb");
  var bReset = el("button", null, "↺"); bReset.type = "button"; bReset.title = "Start over"; bReset.setAttribute("aria-label", "Start over");
  var bHide = el("button", null, "⌄"); bHide.type = "button"; bHide.title = "Hide " + NAME; bHide.setAttribute("aria-label", "Hide " + NAME);
  var bClose = el("button", null, "✕"); bClose.type = "button"; bClose.title = "Close"; bClose.setAttribute("aria-label", "Close chat");
  hb.appendChild(bReset); hb.appendChild(bHide); hb.appendChild(bClose);
  head.appendChild(av); head.appendChild(ht); head.appendChild(hb);
  var log = el("div", "lg-log"); log.setAttribute("aria-live", "polite");
  var chips = el("div", "lg-chips");
  var form = el("form", "lg-form");
  var input = el("input"); input.type = "text"; input.placeholder = "Ask me anything…"; input.setAttribute("aria-label", "Message " + NAME); input.maxLength = 300; input.autocomplete = "off";
  var send = el("button", null, "➤"); send.type = "submit"; send.setAttribute("aria-label", "Send");
  form.appendChild(input); form.appendChild(send);
  var foot = el("div", "lg-foot", "Need a person? WhatsApp " + PHONE);
  panel.appendChild(head); panel.appendChild(log); panel.appendChild(chips); panel.appendChild(form); panel.appendChild(foot);

  document.body.appendChild(root); document.body.appendChild(bubble); document.body.appendChild(panel);

  /* ---------- Position, wandering and dragging ---------- */
  var size = function () { return root.offsetWidth || 100; };
  var tall = function () { return root.offsetHeight || 86; };
  var home = parseFloat(store.get(LS, "lg-x"));
  var pos = { x: isNaN(home) ? 18 : home, y: 18 };
  function clampX(x) { return Math.max(8, Math.min(window.innerWidth - size() - 8, x)); }
  function place(x, instant) {
    if (instant) { root.classList.add("nomove"); }
    pos.x = clampX(x);
    root.style.setProperty("--lg-x", pos.x + "px");
    if (instant) { void root.offsetWidth; root.classList.remove("nomove"); }
    layout();
  }
  function rect() { return { x: pos.x, w: size(), h: tall() }; }
  function layout() {
    var r = rect(), vw = window.innerWidth;
    var bw = bubble.offsetWidth || 260;
    var bl = Math.max(12, Math.min(vw - bw - 12, r.x + r.w * 0.55));
    bubble.style.left = bl + "px";
    bubble.style.bottom = (pos.y + r.h + 6) + "px";
    bubble.style.borderRadius = bl > r.x + r.w * 0.3 ? "18px 18px 18px 6px" : "18px";
    if (vw > 600) {
      var pw = panel.offsetWidth || 370;
      panel.style.left = Math.max(12, Math.min(vw - pw - 12, r.x)) + "px";
      panel.style.bottom = (pos.y + r.h + 12) + "px";
    }
  }
  place(pos.x, true);
  window.addEventListener("resize", function () { place(pos.x, true); });

  var anchor = pos.x, wanderT = null, busy = false, walkT = null;
  function canAct() { return !reduced && !isOpen && !busy && !drag && !root.classList.contains("away") && !root.classList.contains("sleeping") && !document.hidden; }
  /* Walk on four legs to x at a steady pace, then sit back down. */
  function walkTo(x, done) {
    var nx = clampX(x), dist = Math.abs(nx - pos.x);
    if (dist < 16) { if (done) { done(); } return; }
    var secs = Math.max(0.9, dist / 85);
    clearTimeout(walkT);
    root.classList.toggle("left", nx < pos.x);
    root.style.transitionDuration = secs + "s";
    root.classList.add("walking");
    place(nx);
    walkT = setTimeout(function () {
      root.classList.remove("walking"); root.style.transitionDuration = "";
      flash("settle", 500); layout();
      if (done) { done(); }
    }, secs * 1000);
  }
  function wander() {
    clearTimeout(wanderT);
    wanderT = setTimeout(function () {
      if (canAct() && !bubble.classList.contains("on")) {
        if (Math.random() < 0.55) {
          var span = Math.min(260, window.innerWidth * 0.3);
          var nx = anchor + (Math.random() * 2 - 1) * span;
          /* stay clear of the WhatsApp button on the right */
          nx = Math.min(nx, window.innerWidth - size() - 96);
          walkTo(nx);
        } else {
          antic();
        }
      }
      wander();
    }, 5000 + Math.random() * 6000);
  }
  /* Little things a red panda does while waiting. */
  var ANTICS = ["wave", "swish", "photo", "look", "sniff", "ears", "hop", "stretch"];
  function antic(name) {
    name = name || ANTICS[Math.floor(Math.random() * ANTICS.length)];
    if (name === "hop") { hop(); return; }
    if (name === "photo") { flash("act-photo", 1400); setTimeout(function () { mood("happy", 900); }, 500); return; }
    flash("act-" + name, name === "look" ? 2200 : 1600);
  }
  wander();

  var drag = null, moved = false;
  me.addEventListener("pointerdown", function (e) {
    if (e.button !== 0) { return; }
    drag = { sx: e.clientX, x0: pos.x }; moved = false;
    me.setPointerCapture && me.setPointerCapture(e.pointerId);
  });
  me.addEventListener("pointermove", function (e) {
    if (!drag) { return; }
    var dx = e.clientX - drag.sx;
    if (!moved && Math.abs(dx) > 6) { moved = true; wake(); clearTimeout(walkT); root.style.transitionDuration = ""; root.classList.add("dragging", "walking"); mood("surprised", 600); }
    if (moved) { root.classList.toggle("left", dx < 0); pos.x = clampX(drag.x0 + dx); root.style.setProperty("--lg-x", pos.x + "px"); layout(); }
  });
  function endDrag() {
    if (!drag) { return; }
    drag = null;
    if (moved) { root.classList.remove("dragging", "walking"); anchor = pos.x; store.set(LS, "lg-x", String(Math.round(pos.x))); hop(); }
  }
  me.addEventListener("pointerup", endDrag);
  me.addEventListener("pointercancel", endDrag);

  /* ---------- Moods ---------- */
  var moodT;
  function mood(m, ms) {
    root.classList.remove("surprised", "happy"); clearTimeout(moodT);
    if (m) { root.classList.add(m); moodT = setTimeout(function () { root.classList.remove(m); }, ms || 1500); }
  }
  function flash(c, ms) { root.classList.remove(c); void root.offsetWidth; root.classList.add(c); setTimeout(function () { root.classList.remove(c); }, ms); }
  function hop() { flash("hop", 750); }
  function wave() { flash("act-wave", 1600); }

  /* Eyes follow the pointer. */
  var pupils = me.querySelector(".lg-pupils"), eyeRaf = 0;
  document.addEventListener("pointermove", function (e) {
    if (eyeRaf) { return; }
    eyeRaf = requestAnimationFrame(function () {
      eyeRaf = 0;
      var r = me.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * 0.4;
      var dx = e.clientX - cx, dy = e.clientY - cy, d = Math.sqrt(dx * dx + dy * dy) || 1;
      var k = Math.min(1, d / 220), flip = root.classList.contains("left") ? -1 : 1;
      pupils.style.transform = "translate(" + (dx / d * 2.6 * k * flip) + "px," + (dy / d * 3 * k) + "px)";
    });
  }, { passive: true });

  /* React to scrolling: look surprised on a fast fling, and say hi at the bottom. */
  var lastY = window.scrollY, lastT = Date.now(), saidBottom = false;
  window.addEventListener("scroll", function () {
    var now = Date.now(), dy = window.scrollY - lastY, v = Math.abs(dy) / Math.max(16, now - lastT);
    lastY = window.scrollY; lastT = now;
    if (v > 4 && !isOpen) { mood("surprised", 700); }
    if (!saidBottom && !isOpen && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 40 && document.documentElement.scrollHeight > window.innerHeight * 2) {
      saidBottom = true;
      if (!store.get(SS, "lg-bottom-" + here)) {
        store.set(SS, "lg-bottom-" + here, "1");
        say("You made it to the bottom! 🎉 Want me to suggest where to go next?", [["Suggest a trip", function () { openChat(true); startQuiz(); }], ["Show me around", function () { openChat(true); startSiteTour(); }]]);
      }
    }
  }, { passive: true });

  /* After a long quiet spell Momo curls up for a nap, and wakes with a start. */
  var idleT;
  function wake() {
    if (!root.classList.contains("sleeping")) { return; }
    root.classList.remove("sleeping"); mood("surprised", 700);
    setTimeout(hop, 250);
  }
  function resetIdle() {
    wake(); clearTimeout(idleT);
    idleT = setTimeout(function () {
      if (!isOpen && !document.hidden && !root.classList.contains("walking") && !reduced) { hideBubble(); root.classList.add("sleeping"); }
    }, 60000);
  }
  ["pointerdown", "keydown", "scroll", "pointermove"].forEach(function (ev) {
    var t = 0;
    window.addEventListener(ev, function () { var n = Date.now(); if (n - t > 400) { t = n; resetIdle(); } }, { passive: true });
  });
  resetIdle();
  /* A happy wiggle when the pointer comes to say hello. */
  me.addEventListener("pointerenter", function () { if (!drag && !root.classList.contains("walking")) { mood("happy", 1100); antic(Math.random() < 0.5 ? "wave" : "swish"); } });

  /* ---------- Speech bubble ---------- */
  var bubbleT;
  function say(text, acts, ms) {
    if (isOpen || root.classList.contains("away")) { return; }
    bText.textContent = text;
    bActs.textContent = "";
    (acts || []).forEach(function (a, i) {
      var b = el("button", "lg-chip" + (i === 0 ? " solid" : ""), a[0]); b.type = "button";
      b.addEventListener("click", function () { hideBubble(); a[1](); });
      bActs.appendChild(b);
    });
    bActs.style.display = acts && acts.length ? "" : "none";
    bubble.classList.add("on"); layout();
    root.classList.add("talking"); setTimeout(function () { root.classList.remove("talking"); }, Math.min(2400, text.length * 35));
    wave();
    clearTimeout(bubbleT);
    bubbleT = setTimeout(hideBubble, ms || 11000);
  }
  function hideBubble() { bubble.classList.remove("on"); clearTimeout(bubbleT); }
  bX.addEventListener("click", hideBubble);
  bubble.addEventListener("mouseenter", function () { clearTimeout(bubbleT); });
  bubble.addEventListener("mouseleave", function () { bubbleT = setTimeout(hideBubble, 5000); });

  /* ---------- Chat ---------- */
  var isOpen = false, history = [];
  try { history = JSON.parse(store.get(SS, "lg-log") || "[]"); } catch (e) { history = []; }
  function save() { store.set(SS, "lg-log", JSON.stringify(history.slice(-40))); }

  function openChat(quiet) {
    if (isOpen) { return; }
    isOpen = true; hideBubble(); root.classList.remove("hint"); wake();
    if (root.classList.contains("walking")) { clearTimeout(walkT); root.classList.remove("walking"); root.style.transitionDuration = ""; place(parseFloat(getComputedStyle(root).left), true); }
    setTimeout(wave, 300);
    panel.classList.add("on"); me.setAttribute("aria-expanded", "true");
    layout(); hop();
    if (!log.childNodes.length) {
      if (history.length) { history.forEach(function (m) { render(m, true); }); scroll(); }
      else if (quiet !== true) { welcome(); }
    }
    if (!chips.childNodes.length) { defaultChips(); }
    setTimeout(function () { if (window.innerWidth > 600) { input.focus(); } }, 250);
  }
  function closeChat() {
    if (!isOpen) { return; }
    isOpen = false; panel.classList.remove("on"); me.setAttribute("aria-expanded", "false");
    me.focus({ preventScroll: true });
  }
  me.addEventListener("click", function (e) {
    if (moved) { e.preventDefault(); moved = false; return; }
    isOpen ? closeChat() : openChat();
  });
  bClose.addEventListener("click", closeChat);
  bHide.addEventListener("click", function () {
    closeChat(); hideBubble(); root.classList.add("away"); store.set(LS, "lg-away", "1");
  });
  back.addEventListener("click", function () {
    root.classList.remove("away"); store.del(LS, "lg-away"); place(pos.x, true); hop();
    say("I'm back! 🐾 Click me whenever you need a hand.");
  });
  bReset.addEventListener("click", function () {
    history = []; save(); log.textContent = ""; store.del(SS, "lg-tour"); welcome(); defaultChips();
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && isOpen) { closeChat(); } });
  document.addEventListener("pointerdown", function (e) {
    if (isOpen && window.innerWidth > 600 && !panel.contains(e.target) && !root.contains(e.target)) { closeChat(); }
  });

  function scroll() { log.scrollTop = log.scrollHeight; }
  /* m = {w: "bot"|"me", t: text, l: [[label, href]], c: [[icon, title, sub, href]]} */
  function render(m) {
    if (m.i) {
      var pic = el("img", "lg-pic"); pic.src = m.i; pic.alt = NAME + ", the Lyamii red panda, waving"; log.appendChild(pic);
    }
    if (m.t) {
      var b = el("div", "lg-msg " + m.w);
      b.appendChild(document.createTextNode(m.t));
      if (m.l && m.l.length) {
        m.l.forEach(function (l, i) {
          b.appendChild(document.createTextNode(i ? "  ·  " : "\n"));
          var a = el("a", null, l[0] + " →"); a.href = l[1];
          if (/^https?:/.test(l[1])) { a.target = "_blank"; a.rel = "noopener"; }
          b.appendChild(a);
        });
      }
      log.appendChild(b);
    }
    if (m.c && m.c.length) {
      var wrap = el("div", "lg-cards");
      m.c.forEach(function (c) {
        var a = el("a", "lg-card"); a.href = c[3];
        if (/^https?:/.test(c[3])) { a.target = "_blank"; a.rel = "noopener"; }
        a.appendChild(el("span", "lg-ci", c[0]));
        var t = el("span"); t.appendChild(el("b", null, c[1])); if (c[2]) { t.appendChild(el("small", null, c[2])); }
        a.appendChild(t); a.appendChild(el("span", "lg-go", "→"));
        wrap.appendChild(a);
      });
      log.appendChild(wrap);
    }
  }
  function push(m) { history.push(m); save(); render(m); scroll(); }
  function user(text) { push({ w: "me", t: text }); }

  var queue = Promise.resolve();
  /* Bot replies arrive one after another with a short "typing" pause. */
  function bot(text, links, cards, img) {
    queue = queue.then(function () {
      return new Promise(function (res) {
        var ty = el("div", "lg-typing"); ty.innerHTML = "<i></i><i></i><i></i>"; log.appendChild(ty); scroll();
        root.classList.add("talking");
        var wait = reduced ? 150 : Math.min(1100, 350 + (text || "").length * 6);
        setTimeout(function () {
          ty.remove(); root.classList.remove("talking");
          push({ w: "bot", t: text, l: links, c: cards, i: img });
          res();
        }, wait);
      });
    });
    return queue;
  }
  function setChips(list) {
    chips.textContent = "";
    list.forEach(function (c) {
      var b = el("button", "lg-chip", c[0]); b.type = "button";
      b.addEventListener("click", function () {
        user(c[0]);
        if (typeof c[1] === "function") { c[1](); } else { route(c[1] || c[0]); }
      });
      chips.appendChild(b);
    });
  }
  function defaultChips() {
    var list = [["🧭 Show me around", startSiteTour], ["✨ Recommend a trip", startQuiz], ["📅 Best time to go", function () { askMonth(); }], ["🎨 Workshops", "workshops"], ["💬 Talk to a human", "contact"]];
    if (currentTour) { list.unshift(["✉️ Enquire about this tour", function () { enquire(decode(currentTour[0])); }]); }
    setChips(list);
  }

  function welcome() {
    var t = "Namaste! 🙏 I'm " + NAME + ", Lyamii's red panda explorer. I can show you around, suggest a trip, or answer quick questions.";
    if (currentTour) {
      var s = seasonFor(currentTour[1]);
      t = "Namaste! 🙏 I'm " + NAME + ". You're looking at " + decode(currentTour[0]) + " (" + currentTour[2] + " days, " + price(currentTour) + ")." + (s ? " Best time to go: " + s[1] + "." : "") + " Ask me anything about it!";
    }
    bot(t, null, null, "images/momo.webp");
  }

  /* ---------- Flows ---------- */
  function startSiteTour() {
    store.set(SS, "lg-tour", "0");
    var i = idxOf(here);
    bot("Follow my paw prints! 🐾 Here's everything on Lyamii. Tap any stop, or follow me one page at a time.", null,
      STOPS.map(function (s) { return [s[2], s[1], s[3], s[0]]; }));
    var next = i > -1 ? i + 1 : 0;
    if (next < STOPS.length) {
      setChips([["Start the guided walk: " + STOPS[next][1] + " →", function () { goStop(next); }], ["Maybe later", function () { store.del(SS, "lg-tour"); bot("No problem! I'll be right here."); defaultChips(); }]]);
    }
  }
  function idxOf(f) { for (var i = 0; i < STOPS.length; i++) { if (STOPS[i][0] === f) { return i; } } return -1; }
  function goStop(i) {
    store.set(SS, "lg-tour", String(i));
    if (STOPS[i][0] === here) { tourArrive(i); return; }
    bot("Off we go to " + STOPS[i][1] + "! 🐾");
    queue.then(function () { setTimeout(function () { location.href = STOPS[i][0]; }, 500); });
  }
  function tourArrive(i) {
    var s = STOPS[i], next = STOPS[i + 1];
    var acts = [];
    if (next) { acts.push(["Next: " + next[1] + " →", function () { goStop(i + 1); }]); }
    else { acts.push(["Plan my trip", function () { location.href = "plan-my-trip.html"; }]); }
    acts.push([next ? "End tour" : "Done", function () { store.del(SS, "lg-tour"); say(next ? "Tour ended. Click me anytime!" : "That's the whole tour! 🎉"); }]);
    var t = s[2] + " " + s[1] + ": " + s[3] + (next ? "" : " That was our last stop. Thanks for walking with me!");
    if (!next) { store.del(SS, "lg-tour"); }
    if (isOpen) {
      bot(t);
      setChips(acts.map(function (a) { return [a[0], a[1]]; }));
    } else {
      say(t, acts, 20000);
    }
  }

  var quiz = {};
  function startQuiz() {
    quiz = {};
    bot("Let's find your perfect trip! What kind of travel makes you happiest?");
    setChips([
      ["🏰 Culture & history", function () { quizLen("cultural"); }],
      ["🏔️ Mountains & adventure", function () { quizLen("adventure"); }],
      ["🏝️ Beaches & islands", function () { quizLen("beach"); }],
      ["🪔 Spiritual & wellness", function () { quizLen("spiritual"); }],
      ["🐅 Wildlife", function () { quizLen("wildlife"); }],
      ["💞 Romantic getaway", function () { quizLen("honeymoon"); }],
      ["🌏 Beyond India", function () { quizLen("abroad"); }]
    ]);
  }
  function quizLen(style) {
    quiz.style = style;
    bot("Lovely choice! And how much time do you have?");
    setChips([["Up to a week", function () { quizDone(7); }], ["8 to 9 days", function () { quizDone(9); }], ["10 days or more", function () { quizDone(99); }], ["Flexible", function () { quizDone(0); }]]);
  }
  function quizDone(len) {
    var m = new Date().getMonth() + 1;
    var scored = TOURS.map(function (t) {
      var s = 0, abroad = ABROAD.test(t[1]);
      if (quiz.style === "abroad") { s += abroad ? 5 : 0; } else { s += t[4] === quiz.style ? 5 : 0; s += abroad ? -1 : 0; }
      if (len === 7) { s += t[2] <= 7 ? 3 : t[2] <= 8 ? 1 : -2; }
      else if (len === 9) { s += t[2] >= 8 && t[2] <= 9 ? 3 : 0; }
      else if (len === 99) { s += t[2] >= 10 ? 3 : t[2] >= 9 ? 1 : -1; }
      var se = seasonFor(t[1]); if (se && se[2].indexOf(m) > -1) { s += 1.5; }
      if (t[3]) { s += 0.3; }
      return [s, t];
    }).filter(function (x) { return x[0] >= 4; }).sort(function (a, b) { return b[0] - a[0]; }).slice(0, 3);
    if (!scored.length) {
      bot("Hmm, nothing fits that perfectly, so let our team design one just for you!", [["Plan my trip", "plan-my-trip.html"]]);
    } else {
      bot("Here are my top picks for you. The ✓ ones are in season right now:", null, scored.map(function (x) { return tourCard(x[1], m); }));
      bot("Every trip can be customised. Want help with one of these?");
    }
    setChips([["✉️ Enquire now", function () { enquire(""); }], ["🔁 Try again", startQuiz], ["🏠 Main menu", function () { bot("What else can I do for you?"); defaultChips(); }]]);
  }
  function tourCard(t, m) {
    var se = seasonFor(t[1]), ok = se && m && se[2].indexOf(m) > -1;
    return [STYLE_ICON[t[4]] || "🧭", decode(t[0]), t[2] + " days · " + price(t) + (ok ? " · ✓ in season" : ""), t[1]];
  }

  function askMonth() {
    bot("When are you thinking of travelling?");
    var m = new Date().getMonth();
    var list = [];
    for (var i = 0; i < 4; i++) { var k = (m + i) % 12; list.push([cap(MONTHS[k]), (function (k) { return function () { bestInMonth(k + 1); }; })(k)]); }
    list.push(["Another month…", function () { bot("Just type a month, like \"July\", or a place, like \"best time for Ladakh\"."); }]);
    setChips(list);
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function bestInMonth(mo) {
    var good = SEASONS.filter(function (s) { return s[2].indexOf(mo) > -1; });
    var name = cap(MONTHS[mo - 1]);
    if (!good.length) { bot("That's a tricky month almost everywhere. Ask our team for ideas!"); return; }
    bot("In " + name + ", these are great: " + good.slice(0, 6).map(function (s) { return s[0]; }).join("; ") + ".");
    var tours = [];
    good.forEach(function (s) { s[4].split(" ").forEach(function (f) { var t = tourByFile(f + ".html"); if (t && tours.indexOf(t) < 0) { tours.push(t); } }); });
    tours.sort(function (a, b) { return (b[3] ? 1 : 0) - (a[3] ? 1 : 0); });
    if (tours.length) { bot("A few tours to match:", null, tours.slice(0, 3).map(function (t) { return tourCard(t, mo); })); }
    setChips([["✨ Recommend a trip", startQuiz], ["📅 Another month", askMonth], ["🏠 Main menu", function () { bot("What else can I help with?"); defaultChips(); }]]);
  }

  function enquire(topic) {
    var dlg = document.getElementById("enq");
    if (dlg && typeof dlg.showModal === "function") {
      bot("Opening the enquiry form for you ✉️");
      queue.then(function () {
        closeChat();
        var t = document.getElementById("etopic"); if (t && topic) { t.value = topic; }
        try { dlg.showModal(); } catch (e) { location.href = "plan-my-trip.html"; }
      });
    } else {
      bot("Our team will reply with a tailored plan.", [["Plan my trip", "plan-my-trip.html"], ["WhatsApp us", waLink(topic ? "Hello Lyamii! I'd like to enquire about " + topic + "." : "")]]);
    }
  }

  function contact() {
    bot("Our team would love to help! 💚", [["WhatsApp " + PHONE, waLink()], ["Email " + MAIL, "mailto:" + MAIL]]);
    bot("Trip enquiries: " + MAIL + "\nExisting bookings: " + SUPPORT + "\nPartnerships: " + PARTNER);
    setChips([["✉️ Send an enquiry", function () { enquire(currentTour ? decode(currentTour[0]) : ""); }], ["🏠 Main menu", function () { bot("What else can I do?"); defaultChips(); }]]);
  }

  /* ---------- Understanding free text ---------- */
  function norm(s) { return " " + s.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9'€ -]+/g, " ").replace(/\s+/g, " ").trim() + " "; }
  function words(s) { return norm(s).trim().split(" ").filter(function (w) { return w.length > 2 && STOP.indexOf(w) < 0; }); }
  var STOP = ["the", "and", "for", "you", "your", "are", "can", "what", "how", "want", "with", "any", "tour", "tours", "trip", "trips", "show", "about", "best", "time", "visit", "india", "indian", "there", "have", "some", "like", "would", "please", "tell", "where", "which", "does", "get", "see", "lyamii", "days", "day", "week", "travel", "go", "going", "into", "more", "from", "that", "this", "one", "need", "good", "nice", "love"];
  var SYN = { tiger: "wildlife safari", tigers: "wildlife safari", safari: "wildlife", animals: "wildlife", taj: "golden triangle agra", honeymoon: "romantic couples honeymoon", romantic: "honeymoon", couple: "honeymoon", beach: "beach beaches", beaches: "beach", island: "beach island", mountain: "mountains himalaya", mountains: "himalaya", hills: "mountains", trek: "adventure mountains", trekking: "adventure mountains", yoga: "yoga spiritual wellness", temple: "temples", temples: "temples spiritual", spiritual: "spiritual", culture: "cultural", history: "cultural heritage", heritage: "cultural", food: "food biryani", relax: "beach wellness", wellness: "wellness ayurveda", desert: "desert thar", snow: "kashmir mountains", abroad: "abroad", international: "abroad", asia: "abroad" };

  function scoreTours(q) {
    var ws = words(q), extra = [];
    ws.forEach(function (w) { if (SYN[w]) { extra = extra.concat(SYN[w].split(" ")); } });
    ws = ws.concat(extra);
    if (!ws.length) { return []; }
    return TOURS.map(function (t) {
      var hay = norm(decode(t[0]) + " " + t[5] + " " + t[6] + " " + t[4] + " " + t[1].replace(/[-.]/g, " ")), s = 0;
      ws.forEach(function (w) { if (hay.indexOf(" " + w) > -1) { s += norm(decode(t[0])).indexOf(" " + w) > -1 ? 3 : 1.5; } });
      return [s, t];
    }).filter(function (x) { return x[0] >= 1.5; }).sort(function (a, b) { return b[0] - a[0] || (b[1][3] ? 1 : 0) - (a[1][3] ? 1 : 0); });
  }
  function findWorkshops(q) {
    var ws = words(q).filter(function (w) { return ["workshop", "workshops", "experience", "experiences", "class", "classes", "craft", "crafts", "hands-on", "activity", "activities"].indexOf(w) < 0; });
    var all = workshops();
    if (!ws.length) { return []; }
    return all.filter(function (x) { var h = norm(x[0] + " " + x[1]); return ws.some(function (w) { return h.indexOf(" " + w.replace(/s$/, "")) > -1; }); });
  }

  function route(raw) {
    var text = String(raw || "").trim().slice(0, 300);
    if (!text) { return; }
    var q = norm(text);
    mood(null);

    /* small talk */
    if (/^ (hi|hello|hey|hiya|namaste|namaskar|hola|ciao|bonjour|yo|good (morning|afternoon|evening))\b/.test(q) && q.length < 30) {
      flash("hop", 750); bot("Namaste! 🙏 Lovely to meet you. Where would you like to travel?"); defaultChips(); return;
    }
    if (/\b(thank|thanks|thx|cheers|great|awesome|perfect|cool)\b/.test(q) && q.length < 40) {
      mood("happy", 1800); bot("Happy to help! 🐾🧡 Anything else?"); defaultChips(); return;
    }
    if (/\b(bye|goodbye|see you|later)\b/.test(q) && q.length < 25) { mood("happy", 1500); bot("Bye for now! Click me anytime. Have a wonderful day ✨"); return; }
    if (/\b(who are you|your name|are you (a )?(bot|human|real|ai)|what are you)\b/.test(q)) {
      mood("happy", 1500); bot("I'm " + NAME + ", Lyamii's red panda explorer! 🐾 I'm a friendly helper bot, not a person, but I can connect you with our team anytime."); return;
    }
    if (/\b(panda|red panda|momo|cute|joke|funny|fact)\b/.test(q) && q.length < 50) {
      flash("hop", 750); mood("happy", 1500);
      bot(["Fun fact: red pandas like me live in the eastern Himalaya, including Sikkim and Darjeeling. Our Darjeeling & Sikkim tour passes right through my neighbourhood! 🏔️", "Did you know? The red panda is the state animal of Sikkim. Yes, I'm basically royalty. 👑", "Why do I wear goggles? Because every trip with Lyamii is a little adventure! 🥽", "I use my fluffy tail as a blanket on cold mountain nights. Very handy in Ladakh. 🌙"][Math.floor(Math.random() * 4)]);
      if (/panda|momo|fact/.test(q)) { setChips([["🏔️ Darjeeling & Sikkim tour", function () { location.href = "darjeeling-sikkim.html"; }], ["🏠 Main menu", function () { bot("What else can I help with?"); defaultChips(); }]]); }
      return;
    }

    /* human / contact */
    if (q === " contact " || /\b(human|person|agent|someone|whatsapp|phone|call|email|e-mail|contact|reach you|talk to|speak to|number)\b/.test(q)) { contact(); return; }

    /* enquiry */
    if (/\b(enquir|inquir|quote|send (a )?request|book (this|it|now)|get a price)\b/.test(q)) { enquire(currentTour ? decode(currentTour[0]) : ""); return; }

    /* show around / navigation */
    if (/\b(show me around|site tour|guide me|walk me|around the site|what can i (do|find)|what('s| is) (on|here)|pages|menu|navigate|where (do|can) i find)\b/.test(q)) { startSiteTour(); return; }
    for (var p in EXTRA_PAGES) { /* direct page requests like "about page" */
      if (EXTRA_PAGES.hasOwnProperty(p) && q.indexOf(" " + EXTRA_PAGES[p][0].toLowerCase().split(" ")[0] + " page") > -1) { bot(EXTRA_PAGES[p][2], [[EXTRA_PAGES[p][0], p]]); return; }
    }

    /* recommend */
    if (/\b(recommend|suggest|suggestion|ideas?|inspire|help me (choose|pick|decide)|where should|not sure where|first time|what should i)\b/.test(q) && !/\bworkshop/.test(q)) {
      if (/\bfirst time\b/.test(q)) {
        bot("For a first trip, the Golden Triangle is the classic: Delhi, the Taj Mahal and Jaipur in 6 days. Add Varanasi or tigers for a richer journey.", null, ["golden-triangle.html", "golden-triangle-varanasi.html", "golden-triangle-ranthambore.html"].map(function (f) { return tourCard(tourByFile(f), new Date().getMonth() + 1); }));
        bot("Our first-timer's guide is worth a read too.", [["India guide for first-time visitors", "india-travel-guide-first-time-visitors.html"]]);
        return;
      }
      startQuiz(); return;
    }

    /* months and best time */
    var mo = -1;
    MONTHS.forEach(function (m, i) {
      if (m === "may") { if (/ (in|during|early|late|mid|end of|until|till|by) may | may (to|or|and|until) /.test(q) || q === " may ") { mo = 5; } return; }
      if (q.indexOf(" " + m) > -1 || q.indexOf(" " + m.slice(0, 3) + " ") > -1) { mo = i + 1; }
    });
    if (/\b(best time|when (should|to)|which month|season|weather in|climate)\b/.test(q) || (mo > 0 && /\b(where|go|visit|travel|trip|in)\b/.test(q))) {
      var sMatch = null;
      SEASONS.forEach(function (s) { s[3].split(" ").forEach(function (w) { if (w.length > 2 && q.indexOf(" " + w) > -1) { sMatch = sMatch || s; } }); });
      if (!sMatch && currentTour && mo < 0) { sMatch = seasonFor(currentTour[1]); }
      if (sMatch && mo < 0) {
        bot("The best time for " + sMatch[0] + " is " + sMatch[1] + ". ☀️", [["Travel guide", "travel-guide.html"]]);
        var ts = sMatch[4].split(" ").map(function (f) { return tourByFile(f + ".html"); }).filter(Boolean).slice(0, 3);
        if (ts.length) { bot("Tours there:", null, ts.map(function (t) { return tourCard(t, 0); })); }
        return;
      }
      if (sMatch && mo > 0) {
        var ok = sMatch[2].indexOf(mo) > -1;
        bot(ok ? "Yes! " + cap(MONTHS[mo - 1]) + " is a good time for " + sMatch[0] + " (best: " + sMatch[1] + ")." : cap(MONTHS[mo - 1]) + " isn't ideal for " + sMatch[0] + ". The best time is " + sMatch[1] + ". Want ideas that suit " + cap(MONTHS[mo - 1]) + " instead?");
        if (!ok) { setChips([["Ideas for " + cap(MONTHS[mo - 1]), function () { bestInMonth(mo); }], ["🏠 Main menu", function () { bot("What else can I help with?"); defaultChips(); }]]); }
        return;
      }
      if (mo > 0) { bestInMonth(mo); return; }
      askMonth(); return;
    }

    /* budget */
    var money = q.match(/(?:€|eur|euro|usd|\$)?\s?(\d{3,5})\s?(?:€|eur|euros?|usd|dollars?)?/);
    if (/\b(cheap|budget|afford|under|below|less than|price|prices|cost|how much|expensive)\b/.test(q) && !/includ/.test(q)) {
      if (currentTour && !money && /\b(price|cost|how much)\b/.test(q)) {
        bot(decode(currentTour[0]) + " is " + price(currentTour) + " per person (two sharing). Prices include standard stays and planned land arrangements; flights are extra.");
        setChips([["✉️ Get an exact quote", function () { enquire(decode(currentTour[0])); }], ["🏠 Main menu", function () { bot("What else can I help with?"); defaultChips(); }]]); return;
      }
      var cap$ = money ? parseInt(money[1], 10) : 800;
      var list = TOURS.filter(function (t) { return t[3] && t[3] <= cap$; }).sort(function (a, b) { return a[3] - b[3]; });
      if (list.length) {
        bot((money ? "Tours from €" + cap$ + " or less" : "Our most affordable journeys") + " (per person, two sharing):", null, list.slice(0, 4).map(function (t) { return tourCard(t, 0); }));
        bot("Many other tours are \"price on request\" and we can tailor any trip to your budget.", [["Plan my trip", "plan-my-trip.html"]]);
      } else {
        bot("Our starting prices begin at €549 per person. Tell us your budget and we'll tailor something!", [["Plan my trip", "plan-my-trip.html"]]);
      }
      return;
    }

    /* workshops */
    if (text === "workshops" || /\b(workshop|experience|class|craft|cooking|pottery|painting|weaving|hands-on|activity|activities|dance)\b/.test(q)) {
      var found = findWorkshops(q);
      if (text === "workshops" || !found.length) {
        var all = workshops();
        bot("We run " + all.length + " hands-on workshops with local masters. A few favourites:", null, all.slice(0, 5).map(function (w) { return [w[2], w[1], w[0], "experiences.html"]; }));
        bot("Ask me for a city (like \"workshops in Jaipur\") or see them all.", [["All experiences", "experiences.html"]]);
      } else {
        bot("Here's what I found:", null, found.slice(0, 5).map(function (w) { return [w[2], w[1], w[0], "experiences.html"]; }));
        bot("Workshops can be added to any trip!", [["All experiences", "experiences.html"]]);
      }
      return;
    }
    if (text === "contact") { contact(); return; }

    /* FAQs */
    for (var i = 0; i < FAQ.length; i++) {
      if (FAQ[i][1] && FAQ[i][0].test(q)) { bot(FAQ[i][1], FAQ[i][2]); return; }
    }

    /* tour search */
    var hits = scoreTours(q);
    if (hits.length) {
      bot(hits.length === 1 ? "This one looks perfect:" : "Here's what I found:", null, hits.slice(0, 3).map(function (x) { return tourCard(x[1], new Date().getMonth() + 1); }));
      if (hits.length > 3) { bot("There's more on our tours page.", [["See all tours", "tours.html"]]); }
      return;
    }

    /* fallback */
    mood("surprised", 1200);
    bot("Hmm, my fluffy ears didn't quite catch that. 🐾 I'm best at tours, best times to visit, workshops and booking questions. Or I can pass you to our team.", [["Ask on WhatsApp", waLink("Hello Lyamii! " + text)]]);
    defaultChips();
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var v = input.value.trim(); input.value = "";
    if (!v) { return; }
    user(v); route(v);
  });

  /* ---------- Arrival ---------- */
  if (store.get(LS, "lg-away")) { root.classList.add("away"); }
  var tourStep = store.get(SS, "lg-tour");
  setTimeout(function () {
    if (root.classList.contains("away")) { return; }
    if (tourStep !== null && STOPS[+tourStep] && STOPS[+tourStep][0] === here) { tourArrive(+tourStep); return; }
    if (tourStep !== null) { store.del(SS, "lg-tour"); }
    var met = store.get(LS, "lg-met");
    var seenHere = store.get(SS, "lg-seen-" + here);
    store.set(SS, "lg-seen-" + here, "1");
    if (!met) {
      store.set(LS, "lg-met", "1");
      root.classList.add("hint");
      say("Namaste! 🙏 I'm " + NAME + ", your little Lyamii guide. Shall I show you around?", [["Show me around", function () { openChat(true); startSiteTour(); }], ["Suggest a trip", function () { openChat(true); startQuiz(); }]], 14000);
      return;
    }
    if (seenHere) { return; }
    if (currentTour) {
      var s = seasonFor(currentTour[1]);
      say("Thinking about " + decode(currentTour[0]) + "?" + (s ? " Best time: " + s[1] + "." : "") + " I can answer questions or send an enquiry.", [["Ask " + NAME, openChat], ["Enquire", function () { openChat(true); enquire(decode(currentTour[0])); }]]);
    } else if (GREETINGS[here]) {
      say(GREETINGS[here]);
    } else if (isBlog) {
      say("Enjoying the story? Ask me about tours to this place when you're done reading. 📖");
    }
  }, 2600);
})();
