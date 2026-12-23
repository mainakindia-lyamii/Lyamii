/* Mayu, the Lyamii guide.
   A floating baby peacock that shows visitors around the site, recommends
   tours and answers common questions. Everything runs in the browser; no
   data leaves the page. Edit the data blocks below to change what Mayu knows. */
(function () {
  "use strict";
  if (window.__lyamiiGuide) { return; }
  window.__lyamiiGuide = true;

  var NAME = "Mayu";
  var WA = "917319234506", MAIL = "namaste@lyamii.in", SUPPORT = "support@lyamii.in", PARTNER = "partnership@lyamii.in";
  var PHONE = "+91 73192 34506";

  /* ---------- What Mayu knows ---------- */

  /* Tours: [name, page, days, price in EUR (0 = on request), style, route, extra search words] */
  var TOURS = [
    ["Golden Triangle", "golden-triangle.html", 6, 1200, "cultural", "Delhi, Agra, Jaipur", "taj mahal first time bestseller"],
    ["Royal Rajasthan Explorer", "royal-rajasthan.html", 11, 1800, "cultural", "Jaipur, Pushkar, Jodhpur, Jaisalmer, Udaipur", "forts desert camel thar palace"],
    ["Kerala Country Tour", "kerala.html", 8, 1400, "honeymoon", "Kochi, Munnar, Thekkady, Marari, Alleppey", "houseboat backwaters tea nature south"],
    ["Himalayan Escape", "himalayan-escape.html", 9, 1400, "adventure", "Delhi, Rishikesh, Mussoorie, Shimla", "mountains hills himalaya yoga"],
    ["Incredible Northeast India", "northeast-india.html", 9, 1600, "adventure", "Guwahati, Shillong, Cherrapunji, Dawki, Kaziranga", "meghalaya rhino root bridges offbeat waterfalls assam"],
    ["Varanasi & the Spiritual Ganges", "varanasi.html", 6, 1250, "spiritual", "Delhi, Varanasi, Sarnath, Varanasi", "ganga aarti ghats banaras benares"],
    ["Kashmir: Paradise on Earth", "kashmir.html", 7, 1500, "honeymoon", "Srinagar, Sonamarg, Gulmarg, Pahalgam, Srinagar", "dal lake shikara snow mountains"],
    ["Goa: Tropical India", "goa.html", 6, 1150, "beach", "Panjim, Old Goa, North Goa, South Goa, Palolem", "beaches churches spice"],
    ["Andaman Islands: Tropical Paradise", "andaman.html", 7, 1600, "beach", "Port Blair, Havelock Island, Neil Island, Port Blair", "island snorkelling diving beaches"],
    ["Ladakh: The Land of High Passes", "ladakh.html", 8, 1700, "adventure", "Leh, Nubra Valley, Pangong Lake, Leh", "mountains monasteries high altitude himalaya"],
    ["South India Temple & Heritage Trail", "south-india-temples.html", 10, 1700, "cultural", "Chennai, Mahabalipuram, Pondicherry, Thanjavur, Madurai, Rameswaram", "temples tamil nadu"],
    ["Buddhist India: In the Footsteps of Buddha", "buddhist-india.html", 9, 1600, "spiritual", "Varanasi, Sarnath, Bodh Gaya, Rajgir, Nalanda, Kushinagar", "buddha pilgrimage meditation"],
    ["Central India Wildlife Safari", "central-india-wildlife.html", 9, 1900, "wildlife", "Jabalpur, Kanha National Park, Bandhavgarh National Park, Khajuraho", "tiger safari jungle"],
    ["Darjeeling & Sikkim Himalayan Journey", "darjeeling-sikkim.html", 9, 1600, "adventure", "Bagdogra, Darjeeling, Pelling, Gangtok, Tsomgo Lake", "tea toy train kanchenjunga himalaya mountains"],
    ["Karnataka: Lost Kingdoms & Coffee Hills", "karnataka.html", 10, 1700, "cultural", "Bengaluru, Mysuru, Coorg, Hampi, Badami", "mysore palace coffee ruins"],
    ["Golden Triangle with Tigers", "golden-triangle-ranthambore.html", 8, 0, "wildlife", "Delhi, Agra, Ranthambore, Jaipur", "tiger safari taj mahal"],
    ["Golden Triangle & Varanasi", "golden-triangle-varanasi.html", 9, 0, "cultural", "Delhi, Jaipur, Agra, Varanasi", "taj mahal ganga first time"],
    ["Mumbai, Ajanta & Ellora Caves", "mumbai-ajanta-ellora.html", 7, 0, "cultural", "Mumbai, Aurangabad, Ellora, Ajanta", "caves unesco bombay"],
    ["Golden Temple & Dharamshala", "amritsar-dharamshala.html", 8, 0, "spiritual", "Delhi, Amritsar, Dharamshala, McLeod Ganj", "sikh wagah tibetan dalai lama mountains"],
    ["Rishikesh Yoga & Wellness", "rishikesh-yoga-retreat.html", 7, 0, "spiritual", "Delhi, Haridwar, Rishikesh", "yoga meditation ayurveda wellness retreat"],
    ["Kerala Ayurveda & Backwaters", "kerala-ayurveda-wellness.html", 8, 0, "honeymoon", "Kochi, Kumarakom, Alleppey, Varkala", "ayurveda wellness spa houseboat beach relax"],
    ["Grand South India: Temples to Backwaters", "grand-south-india.html", 11, 0, "cultural", "Chennai, Madurai, Thekkady, Alleppey, Kochi", "temples backwaters kerala tamil nadu"],
    ["Spiti Valley Road Adventure", "spiti-valley.html", 11, 0, "adventure", "Manali, Kaza, Key, Tabo, Manali", "road trip mountains monasteries himalaya"],
    ["Gujarat: White Desert & Lions", "gujarat-kutch-gir.html", 10, 0, "cultural", "Ahmedabad, Bhuj, Rann of Kutch, Gir, Diu", "lions crafts salt desert offbeat"],
    ["Heart of India Heritage", "madhya-pradesh-heritage.html", 9, 0, "cultural", "Delhi, Gwalior, Orchha, Khajuraho, Sanchi, Bhopal", "madhya pradesh forts temples"],
    ["Odisha Temples & Craft Villages", "odisha-temples-crafts.html", 6, 0, "cultural", "Bhubaneswar, Puri, Konark, Chilika", "sun temple crafts pattachitra"],
    ["Kolkata & the Sundarbans", "kolkata-sundarbans.html", 7, 0, "wildlife", "Kolkata, Sundarbans, Shantiniketan, Kolkata", "calcutta mangroves tiger bengal"],
    ["Hampi Ruins & Goa Beaches", "hampi-goa.html", 8, 0, "beach", "Bengaluru, Hampi, Gokarna, Goa", "ruins beaches"],
    ["Hyderabad Food & Heritage", "hyderabad-telangana.html", 5, 0, "cultural", "Hyderabad, Warangal, Ramappa, Hyderabad", "biryani food charminar golconda short"],
    ["Udaipur & Jodhpur Romance", "rajasthan-honeymoon.html", 8, 0, "honeymoon", "Udaipur, Kumbhalgarh, Jodhpur, Jaipur", "romantic couples lakes rajasthan"],
    ["Nepal Himalayan Highlights", "nepal.html", 7, 0, "adventure", "Kathmandu, Pokhara, Chitwan", "nepal himalaya abroad"],
    ["Bhutan: Land of the Thunder Dragon", "bhutan.html", 6, 0, "spiritual", "Paro, Thimphu, Punakha, Paro", "bhutan tiger's nest monastery abroad"],
    ["Sri Lanka Cultural Circle", "sri-lanka.html", 8, 0, "cultural", "Colombo, Sigiriya, Kandy, Nuwara Eliya, Galle", "sri lanka tea abroad"],
    ["Japan Highlights", "japan.html", 8, 0, "cultural", "Tokyo, Hakone, Kyoto, Osaka", "japan fuji abroad"],
    ["Thailand: Temples, Hills & Beaches", "thailand.html", 8, 0, "beach", "Bangkok, Chiang Mai, Phuket", "thailand elephants abroad"],
    ["South Korea: Seoul to Busan", "south-korea.html", 8, 0, "cultural", "Seoul, Gyeongju, Busan", "korea abroad"],
    ["Bali Escape, Indonesia", "indonesia.html", 7, 0, "beach", "Ubud, Seminyak, Nusa Penida", "bali indonesia abroad"],
    ["Vietnam: Hanoi, Ha Long Bay & Hoi An", "vietnam.html", 8, 0, "cultural", "Hanoi, Ha Long Bay, Hoi An, Ho Chi Minh City", "vietnam ha long abroad"],
    ["Philippines: Island Hopping in Palawan & Cebu", "philippines.html", 8, 0, "beach", "Manila, El Nido, Coron, Cebu", "philippines palawan islands beaches abroad"],
    ["Kazakhstan: Almaty Lakes & Astana", "kazakhstan.html", 8, 0, "adventure", "Almaty, Charyn Canyon, Kolsai Lakes, Astana", "kazakhstan lakes canyon abroad"],
    ["Uzbekistan: Silk Road Cities", "uzbekistan.html", 8, 0, "cultural", "Tashkent, Samarkand, Bukhara, Khiva", "uzbekistan silk road samarkand abroad"],
    ["Mongolia: Steppe & Gobi Adventure", "mongolia.html", 11, 0, "adventure", "Ulaanbaatar, Kharkhorin, Gobi Desert", "mongolia gobi steppe abroad"],
    ["Laos: Luang Prabang & the Mekong", "laos.html", 7, 0, "spiritual", "Luang Prabang, Kuang Si Falls, Vientiane", "laos mekong abroad"],
    ["UAE: Dubai & Abu Dhabi", "uae.html", 6, 0, "city", "Dubai, Desert, Abu Dhabi", "dubai abu dhabi desert city abroad"],
    ["Malaysia & Singapore: Cities, Hills & Coast", "malaysia-singapore.html", 8, 0, "cultural", "Kuala Lumpur, Cameron Highlands, Penang, Singapore", "malaysia singapore abroad"],
    ["Ranthambore Tiger Safari", "ranthambore.html", 4, 0, "wildlife", "Jaipur, Ranthambore", "tiger tigers rajasthan safari fort wildlife safari national park"],
    ["Bandhavgarh Tiger Safari", "bandhavgarh.html", 4, 0, "wildlife", "Jabalpur, Bandhavgarh", "tiger tigers madhya pradesh safari wildlife safari national park"],
    ["Tadoba Tiger Safari", "tadoba.html", 4, 0, "wildlife", "Nagpur, Tadoba", "tiger tigers maharashtra safari wildlife safari national park"],
    ["Kaziranga Rhino Safari", "kaziranga.html", 5, 0, "wildlife", "Guwahati, Kaziranga", "rhino rhinos elephants assam safari wildlife safari national park"],
    ["Gir Asiatic Lion Safari", "gir.html", 4, 0, "wildlife", "Gir, Gujarat", "lion lions gujarat safari wildlife safari national park"],
    ["Hemis Snow Leopard Expedition", "hemis.html", 8, 0, "wildlife", "Leh, Hemis", "snow leopard ladakh winter expedition wildlife safari national park"],
    ["Jawai Leopard Safari", "jawai.html", 4, 0, "wildlife", "Udaipur, Jawai", "leopard leopards rajasthan safari wildlife safari national park"],
    ["Jim Corbett Safari", "jim-corbett.html", 5, 0, "wildlife", "Delhi, Jim Corbett", "tiger elephants birds uttarakhand safari wildlife safari national park"],
    ["Keoladeo Birding, Bharatpur", "keoladeo.html", 3, 0, "wildlife", "Agra, Bharatpur", "birds birding birdwatching wetlands wildlife safari national park"],
    ["Manas Safari", "manas.html", 4, 0, "wildlife", "Guwahati, Manas", "golden langur rhino assam safari wildlife safari national park"],
    ["Nagarhole & Kabini Safari", "nagarhole-kabini.html", 4, 0, "wildlife", "Bengaluru, Kabini", "elephants tiger leopard karnataka safari river wildlife safari national park"],
    ["Periyar Tiger Reserve", "periyar.html", 4, 0, "wildlife", "Thekkady, Periyar", "elephants boat kerala bamboo rafting wildlife safari national park"],
    ["Satpura Safari", "satpura.html", 4, 0, "wildlife", "Satpura, Madhya Pradesh", "walking safari canoe sloth bear leopard wildlife safari national park"],
    ["Sundarbans Boat Safari", "sundarbans.html", 4, 0, "wildlife", "Kolkata, Sundarbans", "tiger mangroves crocodile boat bengal wildlife safari national park"],
    ["Bhitarkanika Boat Safari", "bhitarkanika.html", 3, 0, "wildlife", "Odisha, Bhitarkanika", "crocodiles mangroves boat odisha wildlife safari national park"]
  ];
  var ABROAD = /nepal|bhutan|sri-lanka|japan|thailand|south-korea|indonesia|vietnam|philippines|kazakhstan|uzbekistan|mongolia|laos|uae|malaysia-singapore/;
  var STYLE_ICON = { cultural: "🏰", adventure: "🏔️", beach: "🏝️", spiritual: "🪔", wildlife: "🐅", honeymoon: "💞", city: "🏙️" };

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
    ["Northeast India", "October to April", [10, 11, 12, 1, 2, 3, 4], "northeast meghalaya shillong assam", "northeast-india"],
    ["tiger safaris (Ranthambore, Bandhavgarh, Tadoba and central India)", "October to June (most parks close in the monsoon, roughly July to September)", [10, 11, 12, 1, 2, 3, 4, 5, 6], "safari tiger tigers wildlife kanha bandhavgarh ranthambore tadoba corbett satpura jawai nagarhole kabini", "central-india-wildlife golden-triangle-ranthambore ranthambore bandhavgarh tadoba jim-corbett satpura jawai nagarhole-kabini"],
    ["Kaziranga and Manas", "November to April", [11, 12, 1, 2, 3, 4], "kaziranga rhino rhinos manas", "kaziranga manas"],
    ["Gir and its lions", "December to April", [12, 1, 2, 3, 4], "gir lion lions", "gir gujarat-kutch-gir"],
    ["Hemis snow leopards", "January to March", [1, 2, 3], "snow leopard hemis", "hemis"],
    ["birding at Keoladeo, Bharatpur", "November to February", [11, 12, 1, 2], "birds birding bharatpur keoladeo", "keoladeo"],
    ["the Sundarbans and Bhitarkanika mangroves", "November to March", [11, 12, 1, 2, 3], "sundarbans mangroves bhitarkanika crocodile", "sundarbans kolkata-sundarbans bhitarkanika"],
    ["Periyar", "October to March", [10, 11, 12, 1, 2, 3], "periyar thekkady", "periyar"],
    ["Nepal", "October to November and March to May", [10, 11, 3, 4, 5], "nepal kathmandu pokhara", "nepal"],
    ["Bhutan", "March to May and September to November", [3, 4, 5, 9, 10, 11], "bhutan paro", "bhutan"],
    ["Sri Lanka (west and south)", "December to March", [12, 1, 2, 3], "sri lanka colombo galle", "sri-lanka"],
    ["Japan", "March to May and October to November", [3, 4, 5, 10, 11], "japan tokyo kyoto", "japan"],
    ["Thailand", "November to February", [11, 12, 1, 2], "thailand bangkok phuket", "thailand"],
    ["South Korea", "April to June and September to November", [4, 5, 6, 9, 10, 11], "korea seoul busan", "south-korea"],
    ["Bali", "April to October", [4, 5, 6, 7, 8, 9, 10], "bali indonesia ubud", "indonesia"],
    ["Vietnam", "March to May and September to November", [3, 4, 5, 9, 10, 11], "vietnam hanoi", "vietnam"],
    ["the Philippines", "December to May", [12, 1, 2, 3, 4, 5], "philippines palawan cebu", "philippines"],
    ["Kazakhstan", "May to September", [5, 6, 7, 8, 9], "kazakhstan almaty", "kazakhstan"],
    ["Uzbekistan", "April to June and September to October", [4, 5, 6, 9, 10], "uzbekistan samarkand", "uzbekistan"],
    ["Mongolia", "June to September", [6, 7, 8, 9], "mongolia gobi", "mongolia"],
    ["Laos", "November to February", [11, 12, 1, 2], "laos luang prabang", "laos"],
    ["the UAE", "November to March", [11, 12, 1, 2, 3], "dubai uae abu dhabi", "uae"],
    ["Malaysia and Singapore", "March to September", [3, 4, 5, 6, 7, 8, 9], "malaysia singapore", "malaysia-singapore"]
  ];
  var MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

  /* Site pages, in the order of the guided tour. */
  var STOPS = [
    ["index.html", "Home", "🏠", "Our homepage: featured journeys, ideas by travel style, and stories from India."],
    ["tours.html", "Tours", "🧭", "Every ready-made journey across India and Asia. Filter by destination, travel style, length and budget."],
    ["wildlife.html", "Wildlife", "🐅", "15 safaris with naturalist guides: tigers, rhinos, Gir lions, snow leopards, mangroves and birds."],
    ["royal.html", "Royal", "👑", "Private journeys through India's heritage palaces, with your own chauffeur and personal care."],
    ["experiences.html", "Experiences", "🎨", "38 hands-on workshops with local makers in 35 Indian cities, from block printing to tea tasting."],
    ["india-map.html", "India Map", "🗺️", "An interactive 3D map of India. Turn it, filter places and tap a pin to discover landmarks."],
    ["before-you-go.html", "Essentials", "🧳", "Visas, the e-Arrival card, UPI and money, SIMs, trains, scams and emergency numbers, all in one place."],
    ["festivals.html", "Festivals", "🪔", "An illustrated guide to more than 140 festivals of India, with their stories, seasons and regions."],
    ["blogs.html", "Blogs", "📖", "Travel stories and practical notes on festivals, food, trains, wildlife and etiquette."],
    ["reviews.html", "Reviews", "⭐", "What international travellers say about their journeys with Lyamii, and a place to share yours."],
    ["plan-my-trip.html", "Plan My Trip", "✍️", "Tell us your dates, interests and budget and we'll design a trip just for you."],
    ["faqs.html", "FAQs", "❓", "Quick answers about planning, booking and travelling with Lyamii."]
  ];
  var EXTRA_PAGES = {
    "about.html": ["About Us", "ℹ️", "Who we are, what we believe and where we travel."],
    "comics.html": ["Comics", "💭", "Illustrated stories of Indian myths, history and places. Read online or download."],
    "travel-guide.html": ["Travel Guide", "🗓️", "Best time to go, visas, health, money, packing and etiquette."],
    "dmc.html": ["DMC", "🤝", "For travel agencies, agents and creators: white-label journeys in India and Asia."],
    "shop.html": ["Shop", "🛍️", "Handpicked crafts, textiles and gifts from artisans across India. Opening soon!"],
    "community.html": ["Community", "🌏", "A space for travellers, hosts and artisans. Coming soon."],
    "booking-policy.html": ["Booking Policy", "📄", "How booking, payment, changes and cancellations work."],
    "login.html": ["Sign in", "🔑", "Create an optional account or sign in."],
    "profile.html": ["Your profile", "👤", "Your Lyamii account."]
  };

  /* Workshops come from data/workshops.js when the page loads it. */
  var WORKSHOPS_FALLBACK = [
    ["Udaipur", "Miniature Painting", "🎨"],
    ["Kolkata", "Kumartuli Clay Idol Makers", "🏺"],
    ["Agra", "Zardozi Embroidery", "🧵"],
    ["Vrindavan", "Gaushala Visit & Cow Care", "🐄"],
    ["Jaipur", "Blue Pottery", "🏺"],
    ["Jaipur", "Hand Block Printing", "🖐️"],
    ["Delhi", "Indian Cooking Masterclass", "🍛"],
    ["Varanasi", "Banarasi Silk Weaving", "🧵"],
    ["Varanasi", "Brass Aarti Lamp Making", "🪔"],
    ["Mumbai", "Bollywood Dance Class", "💃"],
    ["Jodhpur", "Tie-Dye Bandhani", "🎨"],
    ["Jaisalmer", "Desert Folk Music Session", "🪘"],
    ["Pushkar", "Natural Dyeing", "🌿"],
    ["Agra", "Marble Inlay Craft", "💎"],
    ["Amritsar", "Langar Kitchen Experience", "🍲"],
    ["Rishikesh", "Yoga & Ayurveda", "🧘"],
    ["Dharamshala", "Tibetan Cooking & Momos", "🥟"],
    ["Shimla", "Himachali Food Trail", "🍲"],
    ["Manali", "Kullu Shawl Weaving", "🧣"],
    ["Leh", "Ladakhi Home Cooking", "🥘"],
    ["Srinagar", "Papier-Mâché Art", "🖌️"],
    ["Darjeeling", "Tea Picking & Tasting", "🍃"],
    ["Gangtok", "Thangka Painting", "🖌️"],
    ["Bodh Gaya", "Guided Meditation", "🧘"],
    ["Khajuraho", "Stone Carving", "🗿"],
    ["Ahmedabad", "Kite Making", "🪁"],
    ["Aurangabad", "Himroo Weaving", "🧵"],
    ["Hyderabad", "Bidri Metal Craft", "⚒️"],
    ["Panaji, Goa", "Goan Cooking Class", "🦐"],
    ["Hampi", "Stone Craft", "🗿"],
    ["Bengaluru", "South Indian Filter Coffee", "☕"],
    ["Mysuru", "Incense Making", "🌸"],
    ["Chennai", "Kolam Floor Art", "🌀"],
    ["Puducherry", "Pottery Studio", "🏺"],
    ["Madurai", "Flower Garland Making", "🌼"],
    ["Kochi", "Kathakali Makeup", "🎭"],
    ["Munnar", "Spice Garden Walk", "🌶️"],
    ["Alleppey", "Coir Making", "🥥"]
  ];
  function workshops() {
    var w = window.LYAMII_WORKSHOPS;
    if (Array.isArray(w) && w.length) { return w.map(function (x) { return [x.city, x.title, x.icon || "🎨"]; }); }
    return WORKSHOPS_FALLBACK;
  }

  /* Answers to common questions: [pattern, answer, optional links [[label, href]]] */
  var FAQ = [
    [/\b(includ|included|cover)/, "Our prices are guide prices per person, based on two people sharing a double room. They include accommodation, the planned land arrangements, and the train tickets, ferries and permits listed for your tour. Flights, personal expenses and optional activities are extra.", [["Booking policy", "booking-policy.html"]]],
    [/\b(price on request|on request)\b/, "Safaris and some trips depend on season, permits and group size, so we price them for your exact dates. Send an enquiry and we'll reply with a clear price.", [["Plan my trip", "plan-my-trip.html"]]],
    [/\bflight|airfare|plane ticket/, "International and domestic flights aren't included in our starting prices, but we're happy to help you plan them."],
    [/\be-?arrival|arrival card/, "Since October 2025, all foreign visitors fill in a free e-Arrival card online within 72 hours before landing in India.", [["Essentials", "before-you-go.html"]]],
    [/\bvisa|e-?visa|passport|entry requirement/, "Most visitors need a visa for India, and citizens of many countries can apply online for an e-Visa on the official government portal. Your passport should be valid for at least six months after you arrive, with two blank pages.", [["Essentials", "before-you-go.html"]]],
    [/\bpermit/, "Some areas, such as parts of Ladakh, Sikkim and the Northeast, need special permits for foreign visitors. Safari permits are limited too. Where your trip needs one, we tell you and arrange it."],
    [/\binsurance/, "We strongly recommend travel insurance that covers cancellation, medical care and evacuation."],
    [/\bcustomi[sz]|tailor|change the itinerary|personali[sz]|my own trip|bespoke/, "Yes! Every itinerary can be changed to suit your dates, hotel preferences and the people travelling. Tell us what you'd like and we'll design it.", [["Plan my trip", "plan-my-trip.html"]]],
    [/\b(how (do|can) i )?(book|pay|payment|deposit|reserve)\b/, "It's simple: send an enquiry, get your itinerary and price, then confirm in writing. A deposit secures your booking and the balance is due before you travel. We never take card details through this website.", [["Booking policy", "booking-policy.html"], ["Plan my trip", "plan-my-trip.html"]]],
    [/\bcancel|refund|change my booking|reschedul/, "You can change your booking, subject to availability. Cancellation charges depend on how early you tell us: from 10% at 45 days or more before departure, up to 100% inside 7 days. Refunds go back to the payment method you used.", [["Booking policy", "booking-policy.html"]]],
    [/^(?!.*\b(bargain|haggl|packing|pack)).*\b(tip|tips|tipping)\b/, "Tips are personal and not usually part of the package. Our Essentials page has a simple guide.", [["Essentials", "before-you-go.html"]]],
    [/\b(upi|cash|card|atm|rupee|money)\b/, "India uses the rupee (₹). Cards work in hotels and larger shops, but carry some cash for markets, rickshaws and tips. Many visitors can pay by UPI through UPI One World.", [["Essentials", "before-you-go.html"]]],
    [/\b(sim|esim|phone|internet|mobile data|wifi|wi-fi)\b/, "An eSIM is easiest if your phone supports it; a local SIM is cheaper for longer trips. Signal can be weak in mountains, national parks and on some train routes.", [["Essentials", "before-you-go.html"]]],
    [/\b(kid|kids|child|children|family|elderly|older|senior|wheelchair|mobility)/, "Many trips can be adapted for children and older travellers. Just tell us ages and any mobility needs when you enquire."],
    [/\b(solo|alone|by myself)\b/, "Yes, we plan private trips for one, with a driver, local guides and support throughout."],
    [/\b(private|small group|group size|join a group)/, "Our trips run as private or small-group journeys. Tell us your group size and we'll suggest the best option."],
    [/\b(how long|how many days|trip length)\b/, "A week covers one region well. Two to three weeks lets you combine regions without rushing."],
    [/\b(airport|pick ?up|arrival|driver)\b/, "Your driver waits in the arrivals hall with a sign showing your name. We send their name and phone number before you fly."],
    [/\b(hotel|hotels|stay|accommodation)\b/, "Handpicked stays that match your style, from comfortable city hotels to heritage havelis, palaces, houseboats and jungle lodges."],
    [/\b(vegetarian|vegan|allerg|diet|halal|gluten)/, "Of course. Tell us your dietary needs and we pass them on to hotels, hosts and guides."],
    [/\b(pack|packing|wear|clothes|dress)\b/, "Light layers, clothes that cover shoulders and knees, comfortable walking shoes and a warm layer for mornings or the mountains. On safari, neutral colours, a hat and a scarf against dust."],
    [/\bweather|monsoon|rain/, "Monsoon season varies by region. If weather affects your trip, we'll work with you to rearrange it or find a comparable alternative. Ask me \"best time for Kerala\" (or any place) for the ideal months."],
    [/\b(altitude|acclimati)/, "It can matter: Leh is about 3,500 metres high, so our Ladakh and Spiti itineraries start with rest days to acclimatise."],
    [/\b(vaccin|health|medic|doctor|sick|malaria|water safe|food safe)/, "Please speak to your doctor or a travel clinic a few weeks before you go; we can't give medical advice. Drink bottled or filtered water and choose freshly cooked food.", [["Essentials", "before-you-go.html"]]],
    [/\b(emergency|police|ambulance|112)\b/, "In an emergency, call 112, India's emergency number, then contact your Lyamii team."],
    [/\b(safe|safety|scam|scams)/, "Millions of visitors travel safely every year. Usual city sense, a trusted driver and good local guides make it easy. Watch out for the classics: \"your hotel is closed\", fake ticket offices and pushy shopping detours.", [["Essentials", "before-you-go.html"]]],
    [/\b(temple etiquette|etiquette|temple rules|shoes)\b/, "At temples, remove your shoes, cover shoulders and knees, and follow any signs about photography."],
    [/\b(see a tiger|tiger sighting|guarantee)/, "No one can promise a sighting, but several drives in a good season give you a strong chance. Ranthambore, Bandhavgarh and Tadoba are three of the best reserves.", [["Wildlife safaris", "wildlife.html"]]],
    [/\b(park|parks) (open|close|closed)|national parks? open/, "Most national parks are open from October to June. Many core zones close in the monsoon, roughly July to September."],
    [/\b(account|sign ?up|log ?in|register|password|profile)\b/, "You don't need an account to enquire. If you'd like one, you can create it on the Sign in page.", [["Sign in", "login.html"]]],
    [/\b(privacy|personal data|my data|gdpr)\b/, "We only use your information to reply to you, plan and run your trip, and meet legal duties. We never sell it.", [["Privacy policy", "privacy.html"]]],
    [/\b(support|while travel|during (my|the) trip)/, "You'll get our trip support contacts before you travel, and you can message us on WhatsApp any time at " + PHONE + "."],
    [/\b(dmc|travel agen|agency|agencies|b2b|white.?label|creator|influencer)/, "Lyamii DMC works with travel agencies, overseas agents and travel creators: white-label journeys in India and Asia, fast quotes and a ground team that looks after your clients.", [["Lyamii DMC", "dmc.html"]]],
    [/\b(partner|partnership|guide job|hotel owner|work with you|collaborat|host)/, "We'd love to hear from local guides, hosts and hotels! Write to " + PARTNER + ".", [["About us", "about.html"]]],
    [/\b(palace|luxury|royal|premium|heritage hotel)\b/, "Lyamii Royal is our collection of private journeys through India's heritage palaces and royal residences, with private transfers and personal care, from €5,200 per guest.", [["Explore Lyamii Royal", "royal.html"]]],
    [/\b(review|reviews|testimonial|feedback|rating)/, "You can read what travellers say about their journeys with us, and share your own experience.", [["Reviews", "reviews.html"]]],
    [/\b(festival|festivals|diwali|holi|durga puja|onam|hornbill|losar|pongal|navratri)/, "Our illustrated Festivals guide covers more than 140 festivals of India, with their stories, seasons and regions. Planning around one? Tell us and we'll build your trip around it.", [["Festivals of India", "festivals.html"]]],
    [/\b(€1|1 euro|one euro|cheap gift|small gift|stocking filler)/, "Our €1 corner has bindis, bookmarks, keychains, chai sachets and postcards. Tuck them into any order; they ride in the same box, so delivery doesn't change. On their own, pick at least 5.", [["€1 gifts", "shop.html#one"]]],
    [/\b(antique|antiques|vintage)\b/, "Our antiques are vintage finds under 100 years old, dated by our team, because Indian law doesn't allow older antiquities to leave the country. Each is one of a kind, and we can hold one for 48 hours.", [["Antiques shelf", "shop.html#shop"]]],
    [/\b(deliver|delivery|shipping|ship to|courier|tracking|customs|duty|duties)\b/, "Shop orders are delivered to your door, tracked and insured: about 3–5 days in India, 7–12 days to Europe and the UK, 8–14 to the USA. We pack, ship and do the customs paperwork. Free delivery to Europe, the UK and the USA over €150.", [["Delivery & returns", "shop.html#delivery"]]],
    [/\b(return|returns|exchange|broken|damaged)\b/, "Shop items can be returned within 14 days of delivery. If something arrives damaged, send us a photo within 7 days and we replace or refund it, no need to send it back.", [["Delivery & returns", "shop.html#delivery"]]],
    [/\b(size|sizes|kurta|saree|sari|stole|shawl|attire|clothes to buy|jewel|jewellery|jewelry|earring|bangle)\b/, "The shop has kurtas, stoles, shawls, sarees, mojaris and silver, kundan and temple jewellery. Sizes are listed on each piece; need something custom? Add a note to your order and we'll ask the maker.", [["Shop attire & jewellery", "shop.html#shop"]]],
    [/\b(shop|buy|souvenir|gift|merch|bazaar|order)\b/, "The Lyamii Shop is open! Attire, décor, jewellery, vintage finds and €1 gifts from Indian makers. Fair prices, doorstep delivery, and we handle all the packing and paperwork.", [["Visit the shop", "shop.html"]]],
    [/\b(taj mahal)\b/, "The Taj Mahal is closed on Fridays. Go at sunrise for soft light and fewer crowds. It's in Agra, about 3 hours from Delhi by road or under 2 by fast train.", [["Golden Triangle tour", "golden-triangle.html"]]],
    [/\b(train|trains|railway|rail)\b/, "Indian trains are an adventure in the best way. Book early: tickets open 60 days ahead and go fast. AC classes (1A, 2A, 3A) are comfy for overnight trips.", [["India train guide", "india-train-travel-guide.html"]]],
    [/\b(adapter|plug|socket|voltage|charger)\b/, "India uses 230V with type C, D and M sockets. A universal adapter does the trick; most hotels have a few spare too."],
    [/\b(time zone|timezone|ist|what time is it|time in india)\b/, "India runs on IST, GMT+5:30. Yes, the half hour is real. It confused me for years. 🕰️"],
    [/\b(hindi|phrases|useful words|say hello|how do you say)\b/, "Handy words: Namaste (hello), Dhanyavaad (thank you), Kitna? (how much?), Accha (okay / nice / really?), Bas (enough!), and the most useful: Chai milega? (Can I get chai?) ☕"],
    [/\b(food|eat|cuisine|dish|dishes|street food|spicy|curry|biryani|dosa)\b/, "India's food changes every 100 km! Try dosa in the south, biryani in Hyderabad, momos in the Himalaya and chaat in Delhi. Ask for 'less spicy' (kam teekha) if you're new to chilli. 🌶️", [["Street food guide", "indian-street-food-guide-for-foreigners.html"]]],
    [/\b(alcohol|beer|wine|drink alcohol|liquor|bar|bars|dry state)\b/, "Alcohol is easy to find in most cities and hotels. A few states, like Gujarat and Bihar, are 'dry', and some holy towns are alcohol-free. Your guide will always tell you."],
    [/\b(drone|photo|photograph|photography|camera)\b/, "Photos are welcome almost everywhere, but always ask before photographing people, and check signs in temples. Drones need government permission in India, so leave yours at home."],
    [/\b(yoga|ayurveda|wellness|meditat|retreat|spa)\b/, "Rishikesh is the yoga capital, and Kerala is home to Ayurveda. We can add a retreat to any trip, from 3 days to 3 weeks.", [["Rishikesh yoga", "rishikesh-yoga-retreat.html"], ["Kerala Ayurveda", "kerala-ayurveda-wellness.html"]]],
    [/\b(honeymoon|romantic|couple|anniversary|propose|proposal)\b/, "Romance mode on! 💞 Rajasthan's palaces, Kerala houseboats or the Andaman beaches are our favourite honeymoons. We love arranging little surprises too.", [["Rajasthan honeymoon", "rajasthan-honeymoon.html"]]],
    [/\b(women|woman|female|girl) (travel|travelling|traveling|solo|alone|safe)|\bsolo (female|woman)/, "Lots of women travel India happily. Dress modestly, use trusted transport, and our team is a WhatsApp away the whole trip.", [["Women's travel guide", "women-travelling-in-india-guide.html"]]],
    [/\b(lgbt|gay|lesbian|queer|same.sex)\b/, "Everyone is welcome with Lyamii. 🏳️‍🌈 Same-sex relationships are legal in India; public displays of affection are best kept low-key for everyone, and we choose friendly hotels."],
    [/\b(crowd|crowds|busy|quiet|offbeat|off the beaten|hidden gem|less touristy)\b/, "For quieter India, try Spiti, the Northeast, Odisha or Karnataka's Hampi. Stunning, and nobody elbows you for the photo.", [["Spiti Valley", "spiti-valley.html"], ["Northeast India", "northeast-india.html"]]],
    [/\b(snow|ski|skiing|cold|winter sport)\b/, "For snow, think Kashmir (Gulmarg skiing, December to March), Himachal or Sikkim. Bring layers. Lots of layers.", [["Kashmir", "kashmir.html"]]],
    [/\b(cow|cows|monkey|monkeys|elephant|elephants)\b/, "Cows have right of way, monkeys have no manners and elephants have excellent memories. Keep snacks out of sight near monkeys. Trust me. 🐒"],
    [/\b(traffic|honk|honking|drive myself|self.drive|rent a car)\b/, "Indian traffic is a beautiful, honking dance. We recommend a private driver rather than self-drive; it's affordable and much less stressful. 🚗"],
    [/\b(how are you|how r u|how's it going|how are things|wassup|what's up|sup)\b/, "I'm feather-fantastic, thank you! 🦚 Even better now you're here. Where are we travelling today?"],
    [/\b(love you|i love you|marry me|you're cute|you are cute|so cute|adorable)\b/, "Stop it, you'll make my crest blush! 💚 I love helping you too. Shall we find you a trip?"],
    [/\b(are you single|boyfriend|girlfriend|date me)\b/, "My heart belongs to monsoon clouds and mango season. 🥭 But I'd love to plan your romantic trip!"],
    [/\b(bored|boring|sad|tired|stressed)\b/, "Oh no! Here's my cure: close your eyes, imagine a Kerala houseboat, a coconut in hand, no emails. Better? 🥥 I can make it real."],
    [/\b(hungry|starving|snack)\b/, "Me too, always! Our street food guide will make it worse. Sorry in advance. 🍛", [["Street food guide", "indian-street-food-guide-for-foreigners.html"]]],
    [/\b(sing|song|dance for me|dance)\b/, "🎶 Dhin-dhin-dha, dhin-dhin-dha… That's all I know. I'm better at dancing in the rain. 💃"],
    [/\b(how old are you|your age|birthday)\b/, "I'm a baby peacock, so young enough to still be growing my tail, old enough to know every tour on this site. 🦚"],
    [/\b(where do you live|your home|where are you from)\b/, "I live right here in the corner of your screen, with a lovely view of Lyamii. Before that? Rajasthan, among the forts."],
    [/\b(meaning of|what does lyamii mean|why lyamii)\b/, "Lyamii is our little name for big journeys across India and Asia. I just like how it sounds when you say it with a smile. 😊"],
    [/\b(comic|myth|mytholog|story for kids)/, "We make illustrated comics on Indian myths and history, from Krishna and Ganesha to the Mauryas. Read online or download.", [["Read the comics", "comics.html"]]],
    [/\b(blog|stories|article|read about)/, "Our blog has stories and practical notes on festivals, street food, trains, weddings, wildlife and more.", [["Read the blogs", "blogs.html"]]],
    [/\b(map|3d)\b/, "Try our interactive 3D India map: turn it, filter places and tap a pin to discover landmarks.", [["Open the India map", "india-map.html"]]],
    [/\b(community|forum)/, "The Lyamii community for travellers, hosts and artisans is coming soon.", [["Community", "community.html"]]],
    [/\b(language|translat|italian|french|spanish|german|russian|chinese|japanese|portuguese)/, "Use the language button at the top of any page to read the site in nine languages."],
    [/\b(dark mode|theme|colour tone|color tone)/, "You can switch between Light, Warm and Dark tones with the colour button in the header."],
    [/\b(currency|euro|euros|dollar|eur|usd|inr|gbp|aud|cad)\b/, "Our website shows guide prices per person in euros (€). Your final price is the one in your itinerary."],
    [/\b(what is lyamii|who are you guys|about lyamii|about you|company)/, "Lyamii designs personal journeys across India and Asia, working with local guides, drivers and hosts. We stay with you from your first message until you're home again.", [["About us", "about.html"]]],
    [/\b(water|tap water|bottled water|drinking water)\b/, "Drink bottled or filtered water, and skip ice from street stalls. Many hotels give you free refills, so bring a reusable bottle. 💧"],
    [/\b(toilet|toilets|restroom|bathroom|loo)\b/, "Hotels, restaurants and monuments have Western-style toilets. Carry tissues and hand gel for road stops; our drivers know the cleanest ones."],
    [/\b(bargain|bargaining|haggle|haggling|negotiate)\b/, "In markets, bargaining is part of the fun: start around half, smile, and settle somewhere in the middle. Fixed-price shops and our online shop don't haggle. 😉"],
    [/\b(laundry|washing clothes)\b/, "Almost every hotel offers laundry, often back the same day and very affordable. Pack light!"],
    [/\b(domestic flight|internal flight|fly within|baggage|luggage allowance|luggage limit)\b/, "Domestic flights in India usually allow 15 kg checked and 7 kg in the cabin. Keep power banks in your hand luggage. We can book flights within India for you."],
    [/\b(uber|ola|taxi|cab|rickshaw|tuk.?tuk|auto)\b/, "Uber and Ola work in most cities. Autorickshaws are fun for short hops; agree the fare first or ask for the meter. On our tours, your private driver does the hard work. 🛺", [["Getting around cities", "getting-around-indian-cities.html"]]],
    [/\b(sleeper|1a|2a|3a|train class|overnight train)\b/, "On overnight trains, 1A has private cabins, 2A has curtained berths, and 3A is cosier and cheaper. Bedding comes included in AC classes.", [["India train guide", "india-train-travel-guide.html"]]],
    [/\b(cricket|ipl)\b/, "Cricket is India's other religion! 🏏 The IPL runs roughly March to May. We can try to get you match tickets; ask early."],
    [/\b(bollywood|movie|movies|cinema|film)\b/, "Watching a Bollywood film in an Indian cinema is an experience: whistles, cheers and a long interval with samosas. Mumbai has studio tours too. 🎬"],
    [/\b(religion|religions|hindu|muslim|sikh|buddhis\w*|jain|christian)\b/, "India is home to Hindus, Muslims, Sikhs, Christians, Buddhists, Jains and more, often side by side. Visitors are welcome at most places of worship; just dress modestly and follow local customs.", [["Buddhist India", "buddhist-india.html"]]],
    [/\b(languages? (spoken|do they speak)|speak english|english spoken)\b/, "India has 22 official languages and hundreds more. English is widely spoken in hotels, shops and by our guides, so you'll be fine."],
    [/\b(capital|population|how big is india)\b/, "New Delhi is India's capital. With over 1.4 billion people, India is the world's most populous country, and about 3.3 million km² in size. Big place. Many snacks."],
    [/\b(jet ?lag)\b/, "Tip for jet lag: plan an easy first day, get outside in daylight, and stay awake until local evening. A short Delhi food walk works wonders. 😴"],
    [/\b(pet|pets|dog|dogs|cat)\b/, "We love pets, but travelling with them in India is tricky: few hotels and monuments allow them. Better to leave them with a cuddly sitter. 🐶"],
    [/\b(student|students|discount|cheaper for kids|child price)\b/, "Children usually travel at a reduced price when sharing a room with adults. Ask us for a family or group quote."],
    [/\b(group|groups|friends trip|team trip|corporate|incentive)\b/, "We plan trips for friends, families, clubs and companies. Tell us the group size and dates and we'll build something special.", [["Plan my trip", "plan-my-trip.html"]]],
    [/\b(wedding|indian wedding|marriage)\b/, "Indian weddings are a riot of colour, music and food. We can arrange a wedding experience, and our guide explains what to wear.", [["Attending an Indian wedding", "attending-indian-wedding-travel-guide.html"]]],
    [/\b(village|rural|homestay|responsible|sustainab\w*|eco)\b/, "We love responsible travel: homestays, village walks, local guides and craft workshops where your money stays in the community.", [["Responsible village tourism", "responsible-village-tourism-india.html"]]],
    [/\b(volunteer|volunteering|charity|ngo)\b/, "We can add visits to trusted community projects, but we avoid orphanage tourism. Ask us for ethical options."],
    [/\b(trek|trekking|hike|hiking|climb)\b/, "Great treks: Ladakh's Markha Valley, Sikkim's Goecha La, Nepal's Annapurna and gentle walks around Rishikesh and Munnar. Tell us your fitness level.", [["Himalayan Escape", "himalayan-escape.html"]]],
    [/\b(rafting|adventure sport|paraglid\w*|scuba|diving|snorkel|surf)\b/, "Adventure ideas: rafting in Rishikesh, paragliding in Bir, diving and snorkelling in the Andamans, surfing in Goa or Kerala's Varkala."],
    [/\b(beach|beaches|seaside|coast)\b(?!.*\b(tour|trip)\b)/, "Best beaches: Goa for fun, the Andamans for turquoise water, Kerala's Varkala for cliffs, Gokarna for chill. Sri Lanka and Thailand are close too. 🏖️", [["Goa", "goa.html"], ["Andaman", "andaman.html"]]],
    [/\b(mountain|mountains|hill station|hills)\b/, "For mountains: Ladakh and Spiti for drama, Himachal and Uttarakhand for greenery, Darjeeling and Sikkim for tea and Kanchenjunga views. 🏔️", [["Himalayan Escape", "himalayan-escape.html"]]],
    [/\b(itinerary|plan for \d+|days in india|(\d+) ?days?)\b/, null],
    [/\b(diwali)\b/, "Diwali, the festival of lights, falls in October or November. Cities glow with lamps and fireworks; Jaipur and Varanasi are magical. 🪔", [["Festivals of India", "festivals.html"]]],
    [/\b(holi)\b/, "Holi, the festival of colours, is in March. Mathura, Vrindavan and Jaipur are the most famous places to play. Wear old white clothes! 🌈", [["My first Holi", "first-holi-in-india-festival-of-colours.html"]]],
    [/\b(christmas|new year|new year's eve)\b/, "For Christmas and New Year, Goa, Kerala and Rajasthan are lovely, but book early: it's peak season and hotels fill fast. 🎄"],
    [/\b(summer holiday|school holiday|july|august)\b(?!.*\b(best|when)\b)/, "In July and August, think Ladakh, Spiti, Bhutan, Bali or Mongolia, which are at their best while the monsoon soaks the plains."],
    [/\b(sunrise|sunset)\b/, "Favourite sunrises: the Taj Mahal, Varanasi's ghats and Tiger Hill in Darjeeling. Sunsets: Udaipur's Lake Pichola, Jaisalmer's dunes and any Goa beach. 🌅"],
    [/\b(tea|chai|coffee)\b/, "Chai is everywhere, sweet and spiced. Tea lovers should visit Darjeeling, Munnar or Assam; coffee lovers, Coorg in Karnataka. ☕"],
    [/\b(street food safe|delhi belly|stomach|diarrh\w*)\b/, "Eat where it's busy and freshly cooked, peel your fruit, and start gently. Our guides know the safe and delicious spots. Pack rehydration salts just in case.", [["Staying healthy", "staying-healthy-in-india.html"]]],
    [/\b(heat|hot|temperature|humid)\b/, "April to June gets very hot on the plains (often 40°C+). Head to the mountains then, or travel October to March when it's pleasant almost everywhere. ☀️"],
    [/\b(smog|pollution|air quality)\b/, "Air quality in north Indian cities can be poor around November and December. Kerala, Goa, the mountains and the south are usually much clearer."],
    [/\b(credit card|visa card|mastercard|amex|pay by card)\b/, "Visa and Mastercard work widely; Amex less so. Tell your bank you're travelling, and keep some cash for small shops."],
    [/\b(contact lens|medicine|medication|prescription|pharmacy)\b/, "Bring enough of your medicines in their original packaging, with a copy of the prescription. Pharmacies are everywhere in cities for basics."],
    [/\b(gift for host|what to bring as gift|present for)\b/, "A small gift from home (chocolates, biscuits, a local souvenir) is always welcome when visiting a family. Give and receive with your right hand."],
    [/\b(left hand|right hand|head wobble|nod|gesture)\b/, "Little etiquette tips: eat and give with your right hand, avoid pointing your feet at people or shrines, and the head wobble usually means 'yes' or 'okay'. 🙂"],
    [/\b(open (on|today)|opening hours|closed on)\b/, "Most monuments open from sunrise to sunset. The Taj Mahal closes on Fridays, and many museums close on Mondays. Your guide plans around this."],
    [/\b(workshop|experience|class|craft|cooking|hands-on|activity|activities)/, null]
  ];

  var GREETINGS = {
    "index.html": ["Hello again! 🦚 I'm right here whenever you'd like a quick tour or a trip idea.", "Welcome! I'd offer you chai, but my wings are terrible at pouring. ☕", "Namaste! I've memorised every tour on this site. My brain is small, but very well organised.", "Psst… the Taj Mahal is open today. Not for me though, they have a strict no-peacocks policy. 🦚"],
    "tours.html": ["So many journeys! Tell me what you love and I'll pick a few for you.", "Scrolling through tours? Careful, it's how all my best holidays started. 🗺️", "Too many choices? Tell me beaches, tigers or palaces and I'll narrow it down faster than a Delhi rickshaw.", "I'd book them all, but I only get pocket money in birdseed."],
    "experiences.html": ["Fancy getting your hands dirty? Ask me for a workshop in any city.", "Pottery, cooking, block printing… I tried them all. The potter still finds feathers in his clay. 🏺", "Fun fact: I once took a cooking class in Jaipur. I'm now banned from the chilli shelf. 🌶️"],
    "india-map.html": ["Give the map a spin! Tap a pin, then ask me for tours nearby.", "Spin the map! Don't worry, I've already got dizzy for you. 🌀", "India is huge. I flew it once and needed three naps and a samosa."],
    "royal.html": ["Dreaming of a palace stay? I can connect you with our Royal team.", "Palaces, butlers, rose petals… I'd fit right in. Peacocks are basically royalty with better outfits. 👑", "Rajasthan's palaces have peacocks on the walls. Some of them are my relatives. Very proud family."],
    "plus.html": ["Dreaming of a palace stay? I can connect you with our Royal team."],
    "wildlife.html": ["Tigers, rhinos, lions or snow leopards? Ask me the best season for any safari. 🐅", "Binoculars ready! The tigers here are shy. The monkeys are not. Hide your snacks. 🐒", "Safari tip from a bird: sit still, stay quiet, and never wear a hat that looks like lunch.", "I spotted a tiger once. Well, it spotted me first. We agreed to stay friends from a distance. 🐅"],
    "before-you-go.html": ["Getting ready for India? Ask me about visas, the e-Arrival card, money or SIMs.", "Packing list check: passport, adapter, sunscreen, patience for traffic, and room for shopping. 🧳", "Before you go: learn one word. 'Accha'. It means yes, okay, nice, really? and sometimes 'I have no idea'."],
    "festivals.html": ["So many festivals! Tell me one you love and I'll help you plan a trip around it. 🪔", "India has a festival almost every week. My calendar is just glitter and sweets. 🎉", "Holi tip: wear white, expect rainbow. I was pink for a week. Worth it. 🌈"],
    "dmc.html": ["Working with clients? Our DMC team replies fast. I can connect you.", "Agents and creators welcome! Our team answers faster than I can fan my tail. And that's fast. 🦚"],
    "reviews.html": ["So many happy travellers! Ask me anything, or share your own story.", "Reading reviews? I wrote none of them. I tried, but typing with wings takes forever. ✍️"],
    "blogs.html": ["Looking for a good read? Festivals, food and trains are favourites.", "Grab a chai and a story. The field guides are great, I've read them twice, once upside down. 📚", "Got a travel story? Upload your PDF at the bottom. I promise not to peck at it."],
    "comics.html": ["I love these comics! Krishna wears a peacock feather, so he's my favourite.", "Ganesha wrote the Mahabharata with a broken tusk. I can't even write a postcard with a feather. ✍️", "These comics have gods, demons and heroes. And zero peacock villains. As it should be."],
    "travel-guide.html": ["Ask me the best month for any place. I've flown over them all.", "Monsoon, summer, winter… India has six seasons and I have an outfit for each. ☀️🌧️❄️"],
    "plan-my-trip.html": ["Fill in the form, or let me ask you a few quick questions first.", "Planning a trip? I'm taking notes. Very serious notes. With a very small pencil. 📝", "Tell us your dream trip. Ours is a rainy day in Kerala and unlimited banana chips."],
    "faqs.html": ["Can't find your answer? Ask me, or I can get a human on WhatsApp.", "Questions are my favourite food. Right after seeds. And mango. Okay, third favourite. 🥭"],
    "about.html": ["Nice to meet you! We're a small team who love sharing India and Asia.", "Meet the team! I'm the only one with feathers, but they let me sit in on meetings. 🦚"],
    "team.html": ["Meet the humans behind Lyamii. I'm the unofficial office mascot. Unpaid. Mostly snacks."],
    "shop.html": ["Welcome to the bazaar! No haggling needed. I already argued the prices down with my cutest face. 🛍️", "Bindis, bangles and €1 gifts! I'd buy everything, but I keep forgetting where I left my wallet.", "We deliver to your door, so your suitcase can finally relax. 🧳", "The antiques here are vintage, not ancient. Like me: young, but full of stories."],
    "booking-policy.html": ["Policies can be dry. Ask me anything and I'll keep it short.", "Booking rules, explained by a peacock: ask, get a plan, say yes, pack. Done. 🧳", "Try the cancellation calculator. It's the most fun maths I've ever done. Which says a lot about my week."],
    "terms.html": ["Terms and conditions! I read all of them. Twice. Ask me for the short version. 📜", "Legal pages make me sleepy, so I put the important bits in the 'In short' boxes. You're welcome. 😴"],
    "privacy.html": ["Your data stays safe with us. I can't even remember where I hid my seeds, so I'm no threat. 🔒", "Privacy policy, in one line: we use your info to plan your trip, and we never sell it. 🛡️"],
    "login.html": ["Signing in? Don't worry, I won't peek at your password. I'm looking at the ceiling. 👀"],
    "profile.html": ["Your little corner of Lyamii! Saved trips look happiest when they become booked trips. 😉"],
    "community.html": ["The community is coming soon. I'm already practising my welcome dance. 💃"],
    "404.html": ["Oops, this page flew away. Happens to me too. Let me help you find your way. 🧭"]
  };
  var TOUR_LINES = ["Ooh, good choice. I'd pack already, but I'd only bring feathers.", "This trip has my official tail-shake of approval. 🦚", "Plot twist: you'll come home with more souvenirs than clothes.", "My cousins live near here. They'll pretend not to know me. Typical peacocks.", "Warning: side effects include falling in love with India. 💚"];
  var BLOG_LINES = ["Enjoying the story? Ask me about tours to this place when you're done reading. 📖", "Good read, right? I cried a little at the chai part. Peacocks are very emotional. 🥲", "Reading on the sofa now, travelling there next? I can make that happen. ✈️", "Grab a snack, this one's a page-turner. I'll guard the comments. 🦚"];
  var FEST_LINES = ["What a beautiful festival! 🪔 Would you like to experience it in person? I can help you plan a trip around it.", "Festivals in India come with sweets, music and very loud joy. Bring earplugs and an empty stomach. 🎶", "I've danced at this one. Well, I flapped enthusiastically. Close enough. 💃"];
  var ANY_LINES = ["Hi there! Need a hand? I'm small, but I know this site by heart. 🦚", "Exploring? I'm right here if you get lost. I have an excellent sense of direction. Mostly.", "Namaste! Ask me anything. Except maths. I count on my feathers and lose track at 200."];
  function pick(a) { return Array.isArray(a) ? a[Math.floor(Math.random() * a.length)] : a; }

  /* ---------- Helpers ---------- */
  /* The site root, worked out from this script's address, so links work from sub-folders too. */
  var BASE = (function () {
    var src = (document.currentScript && document.currentScript.src) || "";
    return src ? src.replace(/js\/guide\.js.*$/, "") : "";
  })();
  function url(p) { return !p || /^(https?:|mailto:|tel:|#)/.test(p) ? p : BASE + p; }
  var inSub = /\/festivals\//.test(location.pathname);
  var here = inSub ? "festival" : (location.pathname.split("/").pop() || "index.html").toLowerCase();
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

  /* ---------- Getting to know the visitor (kept only in their own browser) ---------- */
  function cookieName() {
    var m = document.cookie.match(/(?:^|; )lyamii_name=([^;]*)/);
    try { return m ? decodeURIComponent(m[1].replace(/\+/g, " ")) : ""; } catch (e) { return ""; }
  }
  var visitor = store.get(LS, "lg-name") || cookieName();
  function withName(sep) { return visitor ? (sep || ", ") + visitor.split(" ")[0] : ""; }
  function partOfDay() { var h = new Date().getHours(); return h < 5 ? "Hello" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening"; }
  var lastTour = tourByFile(store.get(LS, "lg-last-tour") || "");
  if (currentTour) { store.set(LS, "lg-last-tour", currentTour[1]); }
  var newSession = !store.get(SS, "lg-session");
  if (newSession) { store.set(SS, "lg-session", "1"); store.set(LS, "lg-visits", String((parseInt(store.get(LS, "lg-visits"), 10) || 0) + 1)); }
  var returning = (parseInt(store.get(LS, "lg-visits"), 10) || 1) > 1;
  var awaitingName = false;
  var NOT_NAMES = /\b(hi|hey|hello|namaste|yes|no|ok|okay|sure|thanks|thank|tour|tours|trip|help|india|price|book|visa|best|time|show|around|recommend|what|where|when|how|why|who|can|please|skip|later|nothing|workshop|beach|safari|interested|looking|fine|good|great|well|new|here|from|planning|going|travel|travelling|traveling|a|an|the|just|not|back|happy|excited|curious|confused|lost|bored|ready|done|cool|nice|wow|bye|food|yoga|temple|temples|mountains?|honeymoon|family|kids|solo)\b/i;
  function cleanName(raw) {
    var n = String(raw || "").trim().replace(/[.!]+$/, "");
    if (!/^[\p{L}][\p{L}'’ -]{0,24}$/u.test(n) || n.split(/\s+/).length > 2 || NOT_NAMES.test(n)) { return ""; }
    return n.split(/\s+/).map(function (w) { return w.charAt(0).toUpperCase() + w.slice(1); }).join(" ");
  }
  function rememberName(n) {
    visitor = n; store.set(LS, "lg-name", n); awaitingName = false;
    mood("happy", 1600); react("love", 200); react("twirl", 2600);
    bot("Lovely to meet you, " + n.split(" ")[0] + "! 🙏 Welcome to the Lyamii family. Where shall we begin?");
    defaultChips();
  }
  var isBlog = !currentTour && !pageInfo(here) && document.querySelector("article, .story, .post") !== null;

  /* ---------- The peacock ---------- */
  /* One drawing: the tail is built from eye-spot feathers that fan open and close. */
  function buildPeacock() {
    /* One tail feather pointing straight up from its base at (0,0). */
    function feather(L, i, a, row) {
      var e = -L + 13;              /* centre of the eye spot */
      return '<g class="lf" style="--a:' + a + 'deg;--i:' + i + '" transform="translate(80 102)"><g class="lfr">' +
        '<path d="M0 0 L0 ' + (e + 6) + '" stroke="#efe3c4" stroke-width="1.3" stroke-linecap="round"/>' +
        '<path d="M0 ' + (e + 15) + ' C-11 ' + (e + 6) + ' -13 ' + (e - 10) + ' 0 ' + (e - 17) + ' C13 ' + (e - 10) + ' 11 ' + (e + 6) + ' 0 ' + (e + 15) + 'z" fill="url(#lmVane' + row + ')" stroke="#2f7d3a" stroke-opacity=".35" stroke-width=".6"/>' +
        '<path d="M0 ' + (e + 14) + ' L0 ' + (e - 15) + '" stroke="#fff7d6" stroke-width=".5" opacity=".6"/>' +
        '<ellipse cx="0" cy="' + e + '" rx="7.6" ry="9.4" fill="url(#lmEye)"/>' +
        '<path d="M0 ' + (e + 2.5) + ' c-3.2 -1 -3.8 -5.6 0 -7.4 c3.8 1.8 3.2 6.4 0 7.4z" fill="#0d1f73"/>' +
        '<ellipse class="gl" cx="-2" cy="' + (e - 3.5) + '" rx="2.1" ry="2.8" fill="#fff"/>' +
        '</g></g>';
    }
    var back = '', front = '', i;
    for (i = 0; i < 15; i++) { back += feather(82, i, -91 + i * 13, 'A'); }
    for (i = 0; i < 12; i++) { front += feather(64, i + 2, -77 + i * 14, 'B'); }

    return '<svg viewBox="-12 -10 184 150" overflow="visible" aria-hidden="true" focusable="false">' +
    '<defs>' +
     '<radialGradient id="lmEye" cx="50%" cy="56%" r="55%"><stop offset="0" stop-color="#1a37c9"/><stop offset=".4" stop-color="#2f7bff"/><stop offset=".53" stop-color="#14d6d9"/><stop offset=".7" stop-color="#2fbf5e"/><stop offset=".85" stop-color="#f1b43a"/><stop offset="1" stop-color="#b9d84c"/></radialGradient>' +
     '<linearGradient id="lmVaneA" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#4fb44a" stop-opacity=".3"/><stop offset=".45" stop-color="#86d24e"/><stop offset="1" stop-color="#f0d65a"/></linearGradient>' +
     '<linearGradient id="lmVaneB" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#1fa38a" stop-opacity=".35"/><stop offset=".45" stop-color="#4cc77a"/><stop offset="1" stop-color="#c8e05a"/></linearGradient>' +
     '<radialGradient id="lmCream" cx="45%" cy="35%" r="70%"><stop offset="0" stop-color="#fffaf0"/><stop offset=".7" stop-color="#f2e4cc"/><stop offset="1" stop-color="#dcc6a3"/></radialGradient>' +
     '<linearGradient id="lmCrown" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1fc1b0"/><stop offset=".55" stop-color="#1b8fd0"/><stop offset="1" stop-color="#2f4fc9"/></linearGradient>' +
     '<radialGradient id="lmIris" cx="50%" cy="38%" r="65%"><stop offset="0" stop-color="#c8dbff"/><stop offset=".45" stop-color="#6d86e0"/><stop offset="1" stop-color="#232a6e"/></radialGradient>' +
     '<linearGradient id="lmWing" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2fb39a"/><stop offset="1" stop-color="#1d6f5a"/></linearGradient>' +
     '<radialGradient id="lmFanBase" cx="50%" cy="100%" r="100%"><stop offset=".25" stop-color="#1c8f7a"/><stop offset=".7" stop-color="#3fb36a" stop-opacity=".85"/><stop offset="1" stop-color="#9fd35a" stop-opacity="0"/></radialGradient>' +
     '<pattern id="lmDots" width="5" height="5" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r=".75" fill="#e9fbff" opacity=".85"/><circle cx="4" cy="3.8" r=".5" fill="#e9fbff" opacity=".6"/></pattern>' +
     '<radialGradient id="lmSclera" cx="45%" cy="40%" r="60%"><stop offset=".55" stop-color="#ffffff"/><stop offset="1" stop-color="#e3e0f4"/></radialGradient>' +
     '<radialGradient id="lmLensC" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#9fe0ff"/><stop offset=".5" stop-color="#2f6fd0"/><stop offset="1" stop-color="#0c1f4a"/></radialGradient>' +
     '<radialGradient id="lmFlash"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#fffbe0" stop-opacity=".9"/><stop offset="1" stop-color="#fff6c4" stop-opacity="0"/></radialGradient>' +
     '<clipPath id="lmEyeClip"><circle cx="64" cy="70" r="11.6"/><circle cx="96" cy="70" r="11.6"/></clipPath>' +
     '<pattern id="lmScale" width="5" height="4" patternUnits="userSpaceOnUse"><path d="M0 4 q2.5 -4 5 0" stroke="#bfefe2" stroke-width=".55" fill="none" opacity=".7"/></pattern>' +
    '</defs>' +
    '<ellipse class="lp-shadow" cx="80" cy="135" rx="30" ry="3.6" fill="#000" opacity=".2"/>' +
    '<g class="lm-all">' +
     '<g class="lm-tail"><g class="lm-fanbase"><path d="M80 102 m-58 0 a58 58 0 0 1 116 0z" fill="url(#lmFanBase)"/></g>' + back + front + '</g>' +
     /* legs */
     '<g class="lm-legL"><path d="M73 118 L72 131" stroke="#e8955a" stroke-width="3" stroke-linecap="round"/><path d="M72 131 l-5 2.6 M72 131 l0 3 M72 131 l5 2.4" stroke="#e8955a" stroke-width="2.3" stroke-linecap="round"/></g>' +
     '<g class="lm-legR"><path d="M87 118 L88 131" stroke="#e8955a" stroke-width="3" stroke-linecap="round"/><path d="M88 131 l-5 2.4 M88 131 l0 3 M88 131 l5 2.6" stroke="#e8955a" stroke-width="2.3" stroke-linecap="round"/></g>' +
     '<g class="lm-bob">' +
      /* body */
      '<ellipse cx="80" cy="106" rx="21" ry="19" fill="url(#lmCream)" stroke="#b89a72" stroke-opacity=".25" stroke-width=".8"/>' +
      '<ellipse cx="80" cy="108" rx="15" ry="14" fill="url(#lmScale)"/>' +
      '<ellipse cx="75" cy="101" rx="7" ry="4.5" fill="#fff" opacity=".45"/>' +
      '<g class="lm-wingL"><path d="M62 96 C52 104 54 120 66 123 C70 114 70 102 62 96z" fill="url(#lmWing)"/><path d="M62 96 C52 104 54 120 66 123 C70 114 70 102 62 96z" fill="url(#lmScale)"/><path d="M60 100 C56 106 57 114 62 119" stroke="#d9fff4" stroke-width=".8" fill="none" opacity=".5"/></g>' +
      '<g class="lm-wingR"><path d="M98 96 C108 104 106 120 94 123 C90 114 90 102 98 96z" fill="url(#lmWing)"/><path d="M98 96 C108 104 106 120 94 123 C90 114 90 102 98 96z" fill="url(#lmScale)"/><path d="M100 100 C104 106 103 114 98 119" stroke="#d9fff4" stroke-width=".8" fill="none" opacity=".5"/></g>' +
      /* camera on a strap round her neck */
      '<g class="lm-cam">' +
       '<path d="M70 88 L74.5 110.5 M90 88 L85.5 110.5" stroke="#7a4e2d" stroke-width="1.9" stroke-linecap="round"/>' +
       '<rect x="76.4" y="107.6" width="7.2" height="3.2" rx="1" fill="#2d3240"/>' +
       '<rect x="71.6" y="109.6" width="16.8" height="11.4" rx="3" fill="#2d3240"/>' +
       '<rect x="71.6" y="109.6" width="16.8" height="3.4" rx="1.6" fill="#d4a84e"/>' +
       '<rect x="84.6" y="110.4" width="2.6" height="1.6" rx=".5" fill="#fff6d8"/>' +
       '<circle cx="80" cy="116" r="4.4" fill="#141a26" stroke="#b8c0c9" stroke-width="1.2"/>' +
       '<circle cx="80" cy="116" r="2.5" fill="url(#lmLensC)"/><circle cx="78.9" cy="114.9" r=".9" fill="#fff"/>' +
       '<circle class="lm-flash" cx="80" cy="116" r="15" fill="url(#lmFlash)"/>' +
      '</g>' +
      /* head */
      '<g class="lm-head"><g class="lm-gaze">' +
       '<g class="lm-crest">' +
        '<path d="M80 40 C79 30 74 22 70 15 M80 40 C80 28 80 20 80 11 M80 40 C81 30 86 22 90 15" stroke="#e7dcc0" stroke-width="1.3" fill="none" stroke-linecap="round"/>' +
        '<path d="M74 24 l-2 -1 M77.5 22 l-1.8 -1.2 M80 24 l-1.6 -1 M80 20 l1.6 -1 M83 24 l1.8 -1.2 M86.5 23.5 l2 -1" stroke="#e7dcc0" stroke-width=".7" stroke-linecap="round"/>' +
        '<g><ellipse cx="70" cy="14" rx="3.6" ry="4.4" fill="url(#lmEye)" transform="rotate(-25 70 14)"/><ellipse cx="80" cy="10" rx="3.6" ry="4.4" fill="url(#lmEye)"/><ellipse cx="90" cy="14" rx="3.6" ry="4.4" fill="url(#lmEye)" transform="rotate(25 90 14)"/>' +
        '<circle cx="69.4" cy="12.8" r=".9" fill="#fff"/><circle cx="79.3" cy="8.8" r=".9" fill="#fff"/><circle cx="89.3" cy="12.8" r=".9" fill="#fff"/></g>' +
       '</g>' +
       '<circle cx="80" cy="66" r="30" fill="url(#lmCream)" stroke="#b89a72" stroke-opacity=".25" stroke-width=".8"/>' +
       '<path d="M52 53 C55 31 105 31 108 53 C100 47 91 50 86.5 64 L80 78 L73.5 64 C69 50 60 47 52 53z" fill="url(#lmCrown)"/>' +
       '<path d="M52 53 C55 31 105 31 108 53 C100 47 91 50 86.5 64 L80 78 L73.5 64 C69 50 60 47 52 53z" fill="url(#lmDots)"/>' +
       '<path d="M58 42 q10 -6 20 -6" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".45"/>' +
       '<ellipse cx="56" cy="84" rx="6" ry="3.6" fill="#f59c9c" opacity=".5"/><ellipse cx="104" cy="84" rx="6" ry="3.6" fill="#f59c9c" opacity=".5"/>' +
       /* eyes: irises move inside the whites to follow the pointer */
       '<g class="lg-eyes">' +
        '<ellipse cx="64" cy="70" rx="14.2" ry="13.8" fill="#6f61b8" opacity=".26"/><ellipse cx="96" cy="70" rx="14.2" ry="13.8" fill="#6f61b8" opacity=".26"/>' +
        '<circle cx="64" cy="70" r="11.6" fill="url(#lmSclera)"/><circle cx="96" cy="70" r="11.6" fill="url(#lmSclera)"/>' +
        '<g clip-path="url(#lmEyeClip)">' +
         '<g class="lg-pupils">' +
          '<circle cx="64" cy="70.6" r="9.4" fill="url(#lmIris)" stroke="#1b1f5c" stroke-width=".9"/><circle cx="96" cy="70.6" r="9.4" fill="url(#lmIris)" stroke="#1b1f5c" stroke-width=".9"/>' +
          '<circle cx="64" cy="71" r="5.8" fill="#0a0c22"/><circle cx="96" cy="71" r="5.8" fill="#0a0c22"/>' +
          '<path d="M57.5 74 a7 7 0 0 0 13 0" stroke="#9fb6ff" stroke-width="1" fill="none" opacity=".7"/><path d="M89.5 74 a7 7 0 0 0 13 0" stroke="#9fb6ff" stroke-width="1" fill="none" opacity=".7"/>' +
         '</g>' +
         '<g class="lm-shine"><circle cx="67.6" cy="66.4" r="3.4" fill="#fff"/><circle cx="99.6" cy="66.4" r="3.4" fill="#fff"/>' +
         '<circle cx="61" cy="74.2" r="1.5" fill="#fff" opacity=".9"/><circle cx="93" cy="74.2" r="1.5" fill="#fff" opacity=".9"/></g>' +
        '</g>' +
        '<path d="M55 79 q9 4 18 0 M87 79 q9 4 18 0" stroke="#c9a987" stroke-width=".8" fill="none" opacity=".6"/>' +
        '<g stroke="#1a1633" stroke-width="1.7" fill="none" stroke-linecap="round"><path d="M53 64 q-4 -2 -5.6 -6.2"/><path d="M55.6 60.4 q-2.6 -3 -2.9 -7.2"/><path d="M59 58.4 q-1 -3.4 0 -6.6"/><path d="M107 64 q4 -2 5.6 -6.2"/><path d="M104.4 60.4 q2.6 -3 2.9 -7.2"/><path d="M101 58.4 q1 -3.4 0 -6.6"/></g>' +
        '<ellipse class="lg-lid" cx="64" cy="70" rx="12.4" ry="12.4" fill="#f3e6cf"/><ellipse class="lg-lid lm-lidR" cx="96" cy="70" rx="12.4" ry="12.4" fill="#f3e6cf"/>' +
       '</g>' +
       '<g class="lg-happy" stroke="#1a1633" stroke-width="2.8" fill="none" stroke-linecap="round"><path d="M55 72 q9 -10 18 0"/><path d="M87 72 q9 -10 18 0"/><path d="M54 70 l-3 -2 M106 70 l3 -2"/></g>' +
       '<g class="lp-closed" stroke="#1a1633" stroke-width="2.6" fill="none" stroke-linecap="round"><path d="M55 70 q9 7 18 0"/><path d="M87 70 q9 7 18 0"/><path d="M55 70 l-3 -2.5 M105 70 l3 -2.5"/></g>' +
       /* beak and mouth */
       '<g class="lg-mouth"><path d="M74.5 80 Q80 76.5 85.5 80 Q82.5 86 80 88 Q77.5 86 74.5 80z" fill="#f3ae85"/><path d="M76 80.5 Q80 79 84 80.5" stroke="#fff" stroke-width=".9" fill="none" opacity=".6"/><path d="M76.5 85 q3.5 3 7 0" stroke="#c46a5a" stroke-width="1.2" fill="none" stroke-linecap="round"/></g>' +
       /* binoculars and sunglasses sit on her eyes */
       '<g class="lm-prop lm-bino"><rect x="74" y="66" width="12" height="8" rx="2" fill="#2d3240"/>' +
        '<circle cx="64" cy="70" r="13" fill="#2d3240" stroke="#8a929c" stroke-width="1.4"/><circle cx="96" cy="70" r="13" fill="#2d3240" stroke="#8a929c" stroke-width="1.4"/>' +
        '<circle cx="64" cy="70" r="8.6" fill="url(#lmLensC)"/><circle cx="96" cy="70" r="8.6" fill="url(#lmLensC)"/><circle cx="61" cy="66.6" r="2.4" fill="#fff" opacity=".85"/><circle cx="93" cy="66.6" r="2.4" fill="#fff" opacity=".85"/></g>' +
       '<g class="lm-prop lm-shades"><path d="M50 63 H76 Q76 80 64 80 Q50 80 50 63z M84 63 H110 Q110 80 96 80 Q84 80 84 63z" fill="#1d2330"/><path d="M76 66 Q80 63 84 66" stroke="#1d2330" stroke-width="2.4" fill="none"/><path d="M50 64 L46 60 M110 64 L114 60" stroke="#1d2330" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M54 66 l8 0 M88 66 l8 0" stroke="#9fe0ff" stroke-width="2" stroke-linecap="round" opacity=".7"/></g>' +
       '<g class="lg-mouthO"><path d="M74.5 80 Q80 76.5 85.5 80 Q82.5 86 80 88 Q77.5 86 74.5 80z" fill="#f3ae85"/><ellipse cx="80" cy="87" rx="2.6" ry="2.4" fill="#8a3b3b"/></g>' +
      '</g></g>' +
      /* wings folded together for namaste */
      '<g class="lm-pray">' +
       '<path d="M79.6 111 C70.4 110 68.4 98.5 74.6 89 C77 86.4 79.6 87.4 79.6 90.4z" fill="url(#lmWing)"/><path d="M79.6 111 C70.4 110 68.4 98.5 74.6 89 C77 86.4 79.6 87.4 79.6 90.4z" fill="url(#lmScale)"/>' +
       '<path d="M80.4 111 C89.6 110 91.6 98.5 85.4 89 C83 86.4 80.4 87.4 80.4 90.4z" fill="url(#lmWing)"/><path d="M80.4 111 C89.6 110 91.6 98.5 85.4 89 C83 86.4 80.4 87.4 80.4 90.4z" fill="url(#lmScale)"/>' +
       '<path d="M76 93 C73 98 73.5 104 76.5 108 M84 93 C87 98 86.5 104 83.5 108" stroke="#d9fff4" stroke-width=".8" fill="none" opacity=".6"/>' +
      '</g>' +
      /* props she holds: a notepad and pencil, a map, a cup of chai */
      '<g class="lm-prop lm-note">' +
       '<g transform="rotate(-6 80 110)"><rect x="66" y="98" width="28" height="24" rx="2.4" fill="#fffaf0" stroke="#c9a26a" stroke-width=".9"/>' +
       '<rect x="66" y="98" width="28" height="4.2" rx="1.6" fill="#4f9d2d"/>' +
       '<g fill="#fffaf0" stroke="#7a5a3a" stroke-width=".5"><circle cx="70" cy="98.6" r="1.1"/><circle cx="75" cy="98.6" r="1.1"/><circle cx="80" cy="98.6" r="1.1"/><circle cx="85" cy="98.6" r="1.1"/><circle cx="90" cy="98.6" r="1.1"/></g>' +
       '<g stroke="#5b6fd6" stroke-width="1.1" stroke-linecap="round" fill="none"><path class="ln" style="--d:0s" d="M70 107 q2 -1.4 4 0 t4 0 t4 0 t4 0 t3 0"/><path class="ln" style="--d:.6s" d="M70 111.5 q2 -1.4 4 0 t4 0 t4 0 t4 0"/><path class="ln" style="--d:1.2s" d="M70 116 q2 -1.4 4 0 t4 0 t4 0 t4 0 t3 0"/></g>' +
       '<path class="lm-tick" d="M82 116 l3 3 l6 -7" stroke="#2f9d4a" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>' +
       '<g class="lm-pencil"><g class="lm-pencilT"><path d="M92 114 L102 98" stroke="#f3b63a" stroke-width="3.4" stroke-linecap="round"/><path d="M101.2 99.4 L103.4 95.8" stroke="#ee8fa6" stroke-width="3.4" stroke-linecap="round"/><path d="M92.6 113 L90.6 116.6" stroke="#3a2a1a" stroke-width="1.4" stroke-linecap="round"/></g></g>' +
      '</g>' +
      '<g class="lm-prop lm-map"><g class="lm-mapS">' +
       '<path d="M56 96 L68 93 L80 96 L92 93 L104 96 L104 121 L92 118 L80 121 L68 118 L56 121z" fill="#f6ecd2" stroke="#b58b52" stroke-width=".9"/>' +
       '<path d="M68 93 V118 M80 96 V121 M92 93 V118" stroke="#b58b52" stroke-width=".6" opacity=".7"/>' +
       '<path d="M72 99 C78 97 84 99 85 104 C86 109 83 112 81 117 C79 113 76 110 73 108 C70 106 69 101 72 99z" fill="#8fcf7a" opacity=".9"/>' +
       '<path d="M60 112 q6 -4 12 0 t12 0" stroke="#5aa8d6" stroke-width=".9" fill="none" stroke-dasharray="1.6 1.6"/>' +
       '<g class="lm-pin"><path d="M79 101 c-3 0 -4.6 2.2 -4.6 4.2 c0 3 4.6 7.4 4.6 7.4 s4.6 -4.4 4.6 -7.4 c0 -2 -1.6 -4.2 -4.6 -4.2z" fill="#e2483d" stroke="#8d2a22" stroke-width=".6"/><circle cx="79" cy="105.4" r="1.6" fill="#fff"/></g>' +
      '</g></g>' +
      '<g class="lm-prop lm-chai">' +
       '<path d="M93 104 L107 104 L105 117 Q100 120 95 117z" fill="#c96b3c" stroke="#7a3a1c" stroke-width=".8"/><path d="M93 104 Q100 107 107 104" stroke="#f2d2a8" stroke-width="1.6" fill="none"/>' +
       '<g stroke="#fff" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".85"><path class="stm" style="--d:0s" d="M97 101 q-2 -3 0 -6 t0 -6"/><path class="stm" style="--d:.5s" d="M101 101 q2 -3 0 -6 t0 -6"/><path class="stm" style="--d:1s" d="M104.5 101 q-2 -3 0 -6 t0 -6"/></g>' +
      '</g>' +
     '</g>' +
    '</g>' +
    /* sparkles that twinkle round the tail */
    '<g class="lm-sparks" fill="#fff6c4">' +
     '<path class="sp" style="--d:0s" d="M14 52 l1.2 3.3 l3.3 1.2 l-3.3 1.2 l-1.2 3.3 l-1.2 -3.3 l-3.3 -1.2 l3.3 -1.2z"/>' +
     '<path class="sp" style="--d:.9s" d="M146 46 l1 2.8 l2.8 1 l-2.8 1 l-1 2.8 l-1 -2.8 l-2.8 -1 l2.8 -1z"/>' +
     '<path class="sp" style="--d:1.7s" d="M40 6 l.9 2.4 l2.4 .9 l-2.4 .9 l-.9 2.4 l-.9 -2.4 l-2.4 -.9 l2.4 -.9z"/>' +
     '<path class="sp" style="--d:2.4s" d="M122 4 l1.1 3 l3 1.1 l-3 1.1 l-1.1 3 l-1.1 -3 l-3 -1.1 l3 -1.1z"/>' +
     '<path class="sp" style="--d:1.2s" d="M4 92 l.9 2.4 l2.4 .9 l-2.4 .9 l-.9 2.4 l-.9 -2.4 l-2.4 -.9 l2.4 -.9z"/>' +
    '</g>' +
    '<g class="lm-prop lm-umb"><g class="lm-rain" stroke="#6fb8e8" stroke-width="1.3" stroke-linecap="round"><path style="--d:0s" d="M8 -6 l-2 7"/><path style="--d:.3s" d="M28 -10 l-2 7"/><path style="--d:.6s" d="M136 -8 l-2 7"/><path style="--d:.15s" d="M152 -4 l-2 7"/><path style="--d:.45s" d="M2 30 l-2 7"/><path style="--d:.75s" d="M158 26 l-2 7"/></g>' +
     '<g class="lm-umbO"><path d="M112 26 L104 112" stroke="#7a4e2d" stroke-width="2.2" stroke-linecap="round"/><path d="M104 112 q-1 5 -5 4" stroke="#7a4e2d" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
     '<path d="M66 30 Q112 -16 158 30 Q150 24 143 30 Q135 23 127 30 Q119 23 112 30 Q104 23 96 30 Q88 23 81 30 Q73 24 66 30z" fill="#e2483d" stroke="#8d2a22" stroke-width=".8"/>' +
     '<path d="M112 30 Q112 -6 112 -10 M96 30 Q100 2 112 -10 M127 30 Q124 2 112 -10" stroke="#f6c25a" stroke-width="1.4" fill="none"/><circle cx="112" cy="-11" r="2" fill="#f6c25a"/></g></g>' +
    '<g class="lm-prop lm-hearts" fill="#ff6b8a"><path class="ht" style="--d:0s" d="M112 40 c-3 -4 -9 -1 -6 4 l6 6 l6 -6 c3 -5 -3 -8 -6 -4z"/><path class="ht" style="--d:.45s" d="M44 34 c-2.4 -3 -7 -.8 -4.8 3.2 l4.8 4.8 l4.8 -4.8 c2.2 -4 -2.4 -6.2 -4.8 -3.2z"/><path class="ht" style="--d:.9s" d="M126 18 c-2 -2.6 -6 -.6 -4 2.6 l4 4 l4 -4 c2 -3.2 -2 -5.2 -4 -2.6z"/></g>' +
    '<g class="lm-prop lm-think" fill="#fff" stroke="#8a93a6" stroke-width="1"><circle style="--d:0s" cx="110" cy="40" r="2.6"/><circle style="--d:.25s" cx="119" cy="29" r="3.8"/><g style="--d:.5s" class="tb"><ellipse cx="136" cy="12" rx="15" ry="10.5"/><g fill="#8a93a6" stroke="none"><circle class="td" style="--d:.6s" cx="130" cy="12" r="1.7"/><circle class="td" style="--d:.8s" cx="136" cy="12" r="1.7"/><circle class="td" style="--d:1s" cx="142" cy="12" r="1.7"/></g></g></g>' +
    '<g class="lp-zz" fill="#5d6670" font-weight="700" font-family="system-ui,sans-serif"><text x="108" y="38" font-size="11">z</text><text x="116" y="27" font-size="14">z</text><text x="126" y="14" font-size="17">Z</text></g>' +
    '</svg>';
  }
  var SVG = buildPeacock();

  /* ---------- Build the UI ---------- */
  var root = el("div"); root.id = "lg";
  var me = el("button", "lg-me"); me.type = "button";
  me.setAttribute("aria-label", "Chat with " + NAME + ", the Lyamii guide");
  me.setAttribute("aria-expanded", "false");
  me.innerHTML = SVG;
  var tag = el("span", "lg-tag", NAME);
  var back = el("button", "lg-back"); back.type = "button"; back.textContent = "🦚 " + NAME;
  back.setAttribute("aria-label", "Bring back " + NAME);
  root.appendChild(me); root.appendChild(tag); root.appendChild(back);

  var bubble = el("div", "lg-bubble"); bubble.setAttribute("role", "status");
  var bText = el("div"); var bActs = el("div", "lg-bacts");
  var bX = el("button", "lg-bx", "✕"); bX.type = "button"; bX.setAttribute("aria-label", "Dismiss");
  bubble.appendChild(bX); bubble.appendChild(bText); bubble.appendChild(bActs);

  var panel = el("div", "lg-panel");
  panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", NAME + ", Lyamii guide chat");
  var head = el("div", "lg-head");
  var av = el("div", "lg-av"); var avImg = el("img"); avImg.src = url("images/mayu-avatar.webp"); avImg.alt = ""; av.appendChild(avImg);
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
  var size = function () { return root.offsetWidth || 128; };
  var tall = function () { return root.offsetHeight || 104; };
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
    lookAhead(nx < pos.x ? -1 : 1);
    place(nx);
    walkT = setTimeout(function () {
      root.classList.remove("walking"); root.style.transitionDuration = "";
      flash("settle", 500); layout();
      if (gazePt && Date.now() - lastMove < 6000) { lookAt(gazePt[0], gazePt[1]); } else { setGaze(0, 0, 0); }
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
  /* Little things a peacock does while waiting. "display" is the full tail show. */
  var ANTICS = ["display", "display", "namaste", "namaste", "photo", "dance", "flap", "wink", "look", "preen", "crest", "hop", "wave", "wave", "scout", "map", "chai", "twirl", "jot"];
  var ANTIC_MS = { display: 2600, namaste: 2700, photo: 1500, dance: 1300, flap: 1100, wink: 700, look: 2200, preen: 1500, crest: 1200,
    wave: 1900, scout: 2800, map: 3000, chai: 3200, twirl: 1500, jot: 2200, shades: 3200, umbrella: 3400, love: 2200, yawn: 2000 };
  var busyAntic = false;
  function antic(name) {
    name = name || ANTICS[Math.floor(Math.random() * ANTICS.length)];
    if (name === "hop") { hop(); return; }
    if (busyAntic) { return; }
    busyAntic = true; setTimeout(function () { busyAntic = false; }, ANTIC_MS[name] || 1500);
    if (name === "display") { setTimeout(function () { mood("happy", 1400); }, 500); }
    /* namaste: wings meet, a gentle bow with closed smiling eyes, then back up */
    if (name === "namaste") { setTimeout(function () { mood("happy", 1350); }, 700); }
    if (name === "photo") { setTimeout(function () { mood("happy", 800); }, 650); }
    /* where she looks while holding a prop */
    if (name === "map" || name === "jot") { setGaze(0.1, 1, 0.9); setTimeout(function () { setGaze(0, 0, 0); }, ANTIC_MS[name]); }
    if (name === "chai") { setTimeout(function () { mood("happy", 900); }, 1700); }
    if (name === "twirl" || name === "love" || name === "shades") { setTimeout(function () { mood("happy", 1200); }, 500); }
    flash("act-" + name, ANTIC_MS[name] || 1500);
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
  function wave() { antic(Math.random() < 0.6 ? "display" : "flap"); }
  function namaste() { busyAntic = false; antic("namaste"); }
  function react(name, delay) { setTimeout(function () { if (root.classList.contains("away")) { return; } busyAntic = false; antic(name); }, delay || 0); }
  /* Topics she acts out while answering */
  var REACT = [[/\b(beach|beaches|goa|andaman|island|islands|sun|sunny|bali|philippines|maldives)\b/, "shades"],
    [/\b(monsoon|rain|rains|rainy|weather|umbrella|wet season)\b/, "umbrella"],
    [/\b(safari|safaris|tiger|tigers|wildlife|leopard|rhino|lion|lions|elephant|bird|birds|birding|national park|jungle)\b/, "scout"],
    [/\b(map|route|itinerary|where (should|to)|recommend|suggest|plan|which (place|region))\b/, "map"],
    [/\b(tea|chai|coffee|food|eat|cuisine|cooking)\b/, "chai"],
    [/\b(thank|thanks|thx|love|lovely|amazing|awesome|wonderful|great|cute)\b/, "love"]];

  /* Mayu watches the pointer: her irises move inside her eyes and her head turns to follow. */
  var lastMove = 0, gazeRaf = 0, gazePt = null, gazeHome = null;
  function setGaze(ux, uy, k) {
    var st = root.style;
    st.setProperty("--px", (ux * 3.2 * k).toFixed(2)); st.setProperty("--py", (uy * 3 * k).toFixed(2));
    st.setProperty("--sx", (ux * 1.1 * k).toFixed(2)); st.setProperty("--sy", (uy * 1 * k).toFixed(2));
    st.setProperty("--gx", (ux * 2.8 * k).toFixed(2)); st.setProperty("--gy", (uy * 2 * k).toFixed(2));
    st.setProperty("--gr", (ux * 7 * k).toFixed(2));
  }
  function lookAt(x, y) {
    var r = me.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height * 0.48;
    var dx = x - cx, dy = y - cy, d = Math.sqrt(dx * dx + dy * dy) || 1;
    setGaze(dx / d, dy / d, Math.min(1, d / 150));
  }
  function track(e) {
    lastMove = Date.now(); gazePt = [e.clientX, e.clientY];
    clearTimeout(gazeHome);
    gazeHome = setTimeout(function () { setGaze(0, 0, 0); }, 6000);
    if (gazeRaf) { return; }
    gazeRaf = requestAnimationFrame(function () { gazeRaf = 0; if (gazePt) { lookAt(gazePt[0], gazePt[1]); } });
  }
  document.addEventListener("pointermove", track, { passive: true });
  document.addEventListener("pointerdown", track, { passive: true });
  document.addEventListener("mouseout", function (e) { if (!e.relatedTarget) { clearTimeout(gazeHome); gazeHome = setTimeout(function () { setGaze(0, 0, 0); }, 800); } });
  /* While walking she watches the pointer if it moved lately, otherwise the path ahead. */
  function lookAhead(dir) { if (Date.now() - lastMove > 2500) { setGaze(dir, 0.15, 1); } else if (gazePt) { lookAt(gazePt[0], gazePt[1]); } }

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

  /* After a long quiet spell Mayu tucks in for a nap, and wakes with a start. */
  var idleT;
  function wake() {
    if (!root.classList.contains("sleeping")) { return; }
    root.classList.remove("sleeping"); mood("surprised", 700);
    setTimeout(hop, 250);
  }
  function resetIdle() {
    wake(); clearTimeout(idleT);
    idleT = setTimeout(function () {
      if (!isOpen && !document.hidden && !root.classList.contains("walking") && !reduced) { hideBubble(); react("yawn"); setTimeout(function () { if (!isOpen) { root.classList.add("sleeping"); } }, 2000); }
    }, 60000);
  }
  ["pointerdown", "keydown", "scroll", "pointermove"].forEach(function (ev) {
    var t = 0;
    window.addEventListener(ev, function () { var n = Date.now(); if (n - t > 400) { t = n; resetIdle(); } }, { passive: true });
  });
  resetIdle();
  /* A happy wiggle when the pointer comes to say hello. */
  me.addEventListener("pointerenter", function () { if (!drag && !root.classList.contains("walking")) { mood("happy", 1100); antic(["display", "namaste", "wink"][Math.floor(Math.random() * 3)]); } });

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
    if (/namaste/i.test(text)) { namaste(); } else if (/welcome back|hello|hi\b/i.test(text)) { react("wave"); } else { wave(); }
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
    setTimeout(namaste, 300);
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
    say("I'm back! 🦚 Click me whenever you need a hand.");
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
      var pic = el("img", "lg-pic"); pic.src = url(m.i); pic.alt = NAME + ", the Lyamii peacock"; log.appendChild(pic);
    }
    if (m.t) {
      var b = el("div", "lg-msg " + m.w);
      b.appendChild(document.createTextNode(m.t));
      if (m.l && m.l.length) {
        m.l.forEach(function (l, i) {
          b.appendChild(document.createTextNode(i ? "  ·  " : "\n"));
          var a = el("a", null, l[0] + " →"); a.href = url(l[1]);
          if (/^https?:/.test(l[1])) { a.target = "_blank"; a.rel = "noopener"; }
          b.appendChild(a);
        });
      }
      log.appendChild(b);
    }
    if (m.c && m.c.length) {
      var wrap = el("div", "lg-cards");
      m.c.forEach(function (c) {
        var a = el("a", "lg-card"); a.href = url(c[3]);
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
        root.classList.add("thinking");
        if (!reduced) { setGaze(0.55, -1, 0.9); }
        var wait = reduced ? 150 : Math.min(1300, 450 + (text || "").length * 6);
        setTimeout(function () {
          ty.remove(); root.classList.remove("thinking"); setGaze(0, 0, 0);
          root.classList.add("talking"); setTimeout(function () { root.classList.remove("talking"); }, 700);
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
    if (currentTour) {
      var s = seasonFor(currentTour[1]);
      bot((returning ? partOfDay() + withName() + ", welcome back! 🙏 " : "Namaste, and welcome to Lyamii! 🙏 I'm " + NAME + ", your little guide. ") +
        "You're looking at " + decode(currentTour[0]) + ": " + currentTour[2] + " days, " + price(currentTour) + "." + (s ? " The best time to go is " + s[1] + "." : ""), null, null, returning ? null : "images/mayu.webp");
      bot("Ask me anything about it, or I can send your enquiry straight to our team. 😊");
      return;
    }
    if (returning) {
      bot(partOfDay() + withName() + ", welcome back to Lyamii! 🦚 It's so lovely to see you again.", null, null, "images/mayu.webp");
      if (lastTour) {
        bot("Last time you were looking at " + decode(lastTour[0]) + ". Shall we carry on from there, or explore something new?", null, [tourCard(lastTour, new Date().getMonth() + 1)]);
      } else {
        bot("What would you like to explore today? Tap an option below or just type.");
      }
      return;
    }
    bot("Namaste" + withName() + ", and welcome to Lyamii! 🙏\nI'm " + NAME + ", your little guide. I'm here to help you explore our platform, discover journeys across India and Asia, and plan a trip that feels truly yours.", null, null, "images/mayu.webp");
    if (visitor) {
      bot("What brings you here today? Tap an option below or just type. 😊");
    } else {
      bot("What brings you here today? Tap an option below or just type. 😊\nAnd if you like, tell me your name so I can greet you properly.");
      awaitingName = 3; /* listen for a name over the next few messages */
    }
  }

  /* ---------- Flows ---------- */
  function startSiteTour() {
    store.set(SS, "lg-tour", "0");
    var i = idxOf(here);
    bot("Follow my feathers! 🦚 Here's everything on Lyamii. Tap any stop, or follow me one page at a time.", null,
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
    bot("Off we go to " + STOPS[i][1] + "! 🦚");
    queue.then(function () { setTimeout(function () { location.href = url(STOPS[i][0]); }, 500); });
  }
  function tourArrive(i) {
    var s = STOPS[i], next = STOPS[i + 1];
    var acts = [];
    if (next) { acts.push(["Next: " + next[1] + " →", function () { goStop(i + 1); }]); }
    else { acts.push(["Plan my trip", function () { location.href = url("plan-my-trip.html"); }]); }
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
      react("twirl", 300);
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
        try { dlg.showModal(); } catch (e) { location.href = url("plan-my-trip.html"); }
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

  /* ---------- Places: "tell me about X", "what to see in X", "how many days for X" ---------- */
  var PLACES = [
    [/\b(rajasthan)\b/, "Rajasthan", "The land of kings: hilltop forts, painted havelis, camel rides in the Thar desert and palace hotels. Jaipur is pink, Jodhpur blue, Udaipur all lakes, Jaisalmer pure gold.", "10–14 days", "royal-rajasthan.html"],
    [/\b(jaipur|pink city)\b/, "Jaipur", "The Pink City: Amber Fort, Hawa Mahal, the City Palace and bazaars full of block prints and gems. Ideal for a first taste of Rajasthan.", "2–3 days", "golden-triangle.html"],
    [/\b(udaipur|city of lakes)\b/, "Udaipur", "The most romantic city in India: Lake Pichola, the City Palace, sunset boat rides and rooftop dinners.", "2–3 days", "royal-rajasthan.html"],
    [/\b(jodhpur|blue city)\b/, "Jodhpur", "The Blue City under the mighty Mehrangarh Fort. Great for a zipline over the ramparts and the best makhaniya lassi.", "1–2 days", "royal-rajasthan.html"],
    [/\b(jaisalmer|thar|desert|camel)\b/, "Jaisalmer and the Thar", "A golden fort that people still live in, carved havelis, and a night under the stars at a desert camp with camels and folk music.", "2 days", "royal-rajasthan.html"],
    [/\b(agra|taj)\b/, "Agra", "Home of the Taj Mahal (closed Fridays), plus Agra Fort and the ghost city of Fatehpur Sikri nearby. Sunrise at the Taj is unforgettable.", "1–2 days", "golden-triangle.html"],
    [/\b(delhi|new delhi)\b/, "Delhi", "Old Delhi's spice lanes and Jama Masjid, Mughal tombs like Humayun's, Qutub Minar, and some of India's best food.", "2–3 days", "golden-triangle.html"],
    [/\b(varanasi|benaras|banaras|kashi|ganges|ganga)\b/, "Varanasi", "One of the oldest living cities on earth: sunrise boat rides on the Ganges, the evening aarti on the ghats, and narrow lanes full of silk and sweets.", "2–3 days", "varanasi.html"],
    [/\b(kerala|backwater|backwaters|alleppey|alappuzha|munnar|kochi|cochin)\b/, "Kerala", "God's Own Country: houseboats on the backwaters, tea hills in Munnar, spice gardens, Ayurveda and Kathakali dancers in Kochi.", "7–10 days", "kerala.html"],
    [/\b(goa)\b/, "Goa", "Beaches, Portuguese churches, spice farms, seafood and sunsets. North Goa is lively, the south is calm and lovely.", "3–5 days", "goa.html"],
    [/\b(ladakh|leh)\b/, "Ladakh", "High desert, monasteries, blue lakes like Pangong and roads over the world's highest passes. Plan rest days for the altitude.", "7–10 days", "ladakh.html"],
    [/\b(spiti)\b/, "Spiti Valley", "Remote, raw and beautiful: cliff-top monasteries, fossil villages and starry skies. For travellers who like the road less taken.", "10–12 days", "spiti-valley.html"],
    [/\b(kashmir|srinagar|gulmarg|dal lake)\b/, "Kashmir", "Houseboats on Dal Lake, Mughal gardens, shikara rides and meadows in Gulmarg and Pahalgam. Snow in winter, flowers in spring.", "5–7 days", "kashmir.html"],
    [/\b(rishikesh)\b/, "Rishikesh", "The yoga capital of the world on the Ganges: ashrams, evening aarti, rafting and hikes in the foothills.", "3–5 days", "rishikesh-yoga-retreat.html"],
    [/\b(darjeeling|sikkim|gangtok)\b/, "Darjeeling and Sikkim", "Tea gardens, the toy train, monasteries and Kanchenjunga at sunrise.", "6–8 days", "darjeeling-sikkim.html"],
    [/\b(northeast|meghalaya|shillong|cherrapunji|assam|nagaland|arunachal)\b/, "Northeast India", "Living root bridges, the wettest place on earth, crystal rivers at Dawki, rhinos in Kaziranga and tribal festivals like Hornbill.", "8–12 days", "northeast-india.html"],
    [/\b(kolkata|calcutta)\b/, "Kolkata", "India's cultural capital: colonial streets, Durga Puja, the Howrah Bridge, sweets like rosogolla and the gateway to the Sundarbans.", "2–3 days", "kolkata-sundarbans.html"],
    [/\b(mumbai|bombay)\b/, "Mumbai", "The city that never sleeps: Gateway of India, Marine Drive, Bollywood, street food and day trips to the Ajanta and Ellora caves.", "2–3 days", "mumbai-ajanta-ellora.html"],
    [/\b(hampi)\b/, "Hampi", "A boulder-strewn kingdom of ruined temples and royal bazaars. Rent a bicycle and get lost.", "2–3 days", "hampi-goa.html"],
    [/\b(tamil nadu|madurai|chennai|thanjavur|mahabalipuram|pondicherry|puducherry)\b/, "Tamil Nadu", "Towering temple gateways in Madurai and Thanjavur, shore temples at Mahabalipuram and French-flavoured Pondicherry.", "7–10 days", "south-india-temples.html"],
    [/\b(karnataka|mysore|mysuru|coorg|bangalore|bengaluru)\b/, "Karnataka", "Mysuru's palace, coffee hills in Coorg, Hampi's ruins and tiger country at Kabini.", "7–10 days", "karnataka.html"],
    [/\b(odisha|orissa|puri|konark|bhubaneswar)\b/, "Odisha", "The Sun Temple of Konark, Puri's Jagannath temple, craft villages and quiet beaches.", "5–7 days", "odisha-temples-crafts.html"],
    [/\b(gujarat|kutch|rann)\b/, "Gujarat", "The white salt desert of Kutch, Asiatic lions at Gir, stepwells and the best embroidery in India.", "7–9 days", "gujarat-kutch-gir.html"],
    [/\b(andaman|havelock|neil island)\b/, "the Andaman Islands", "Turquoise water, Radhanagar beach, snorkelling, diving and a slower pace of life.", "5–7 days", "andaman.html"],
    [/\b(amritsar|golden temple|dharamshala|mcleod)\b/, "Amritsar and Dharamshala", "The Golden Temple and its free community kitchen, the Wagah border ceremony, then the Dalai Lama's hill town.", "5–6 days", "amritsar-dharamshala.html"],
    [/\b(madhya pradesh|khajuraho|orchha|gwalior)\b/, "Madhya Pradesh", "Khajuraho's carved temples, Orchha's palaces and some of India's best tiger reserves.", "6–9 days", "madhya-pradesh-heritage.html"],
    [/\b(hyderabad|telangana|charminar)\b/, "Hyderabad", "Charminar, Golconda Fort, pearls and the best biryani you'll ever eat.", "2–3 days", "hyderabad-telangana.html"],
    [/\b(nepal|kathmandu|pokhara)\b/, "Nepal", "Kathmandu's temples, lakeside Pokhara, Himalayan views and treks from easy to epic.", "7–12 days", "nepal.html"],
    [/\b(bhutan|paro|thimphu)\b/, "Bhutan", "The land of Gross National Happiness: the Tiger's Nest monastery, dzongs and pristine valleys. Visitors pay a daily sustainable development fee, which we include in your quote.", "5–8 days", "bhutan.html"],
    [/\b(sri lanka|ceylon)\b/, "Sri Lanka", "Ancient Sigiriya, tea country trains, leopards in Yala and golden beaches in the south.", "8–12 days", "sri-lanka.html"]
  ];
  var TYPO = [[/\bkerela\b/g, "kerala"], [/\brajastan|rajsthan|rajastahn\b/g, "rajasthan"], [/\bladak\b/g, "ladakh"], [/\bvaranashi|varansi|varnasi\b/g, "varanasi"], [/\bjaypur\b/g, "jaipur"], [/\bdehli|dilli\b/g, "delhi"], [/\bdarjiling|darjeling\b/g, "darjeeling"], [/\bkashmeer\b/g, "kashmir"], [/\btaj mahel|tajmahal\b/g, "taj mahal"], [/\bvisas\b/g, "visa"], [/\bsafary|safarai\b/g, "safari"], [/\btigar|tiger's\b/g, "tiger"], [/\bhimalayas|himalya\b/g, "himalaya"], [/\bbudjet\b/g, "budget"], [/\bwether|whether in\b/g, "weather"], [/\bresturant|restaraunt\b/g, "restaurant"], [/\brecomend|reccomend\b/g, "recommend"], [/\bitenary|itinery|itinerery\b/g, "itinerary"], [/\bhoneymon\b/g, "honeymoon"], [/\bu\b/g, "you"], [/\bur\b/g, "your"], [/\bpls|plz\b/g, "please"]];
  function fixTypos(q) { TYPO.forEach(function (t) { q = q.replace(t[0], t[1]); }); return q; }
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
    var q = fixTypos(norm(text));

    /* names: "my name is Priya", "I'm Priya", "call me Priya", or just "Priya" when asked */
    var nameM = text.match(/^(?:my name is|my name's|i am|i'm|im|call me|this is|it's|its)\s+(.+)$/i);
    var nm = nameM ? cleanName(nameM[1]) : (awaitingName && text.split(/\s+/).length <= 2 ? cleanName(text) : "");
    if (nm && !nameM && (scoreTours(q).length || findWorkshops(q).length || MONTHS.some(function (m) { return q.indexOf(" " + m.slice(0, 3)) > -1; }) || SEASONS.some(function (x) { return (" " + x[3] + " ").indexOf(q) > -1; }))) { nm = ""; }
    if (nm && !nameM && (FAQ.some(function (f) { return f[1] && f[0].test(q); }) || PLACES.some(function (x) { return x[0].test(q); }) || /\b(tips?|ideas?|help|info|options?|price|cost|time|days?|weeks?)\b/.test(q))) { nm = ""; }
    if (nm) { rememberName(nm); return; }
    for (var ri = 0; ri < REACT.length; ri++) { if (REACT[ri][0].test(q)) { react(REACT[ri][1], REACT[ri][1] === "love" ? 2800 : 700); break; } }
    if (awaitingName) { awaitingName--; }
    mood(null);

    /* small talk */
    if (/^ (hi|hello|hey|hiya|namaste|namaskar|hola|ciao|bonjour|yo|good (morning|afternoon|evening))\b/.test(q) && q.length < 30) {
      namaste(); bot("Namaste" + withName() + "! 🙏 So lovely to have you here. Where would you like to travel?"); defaultChips(); return;
    }
    if (/\b(thank|thanks|thx|cheers|great|awesome|perfect|cool)\b/.test(q) && q.length < 40) {
      namaste(); bot("It's my pleasure" + withName() + "! 🦚💚 Anything else I can help with?"); defaultChips(); return;
    }
    if (/\b(bye|goodbye|see you|later)\b/.test(q) && q.length < 25) { mood("happy", 1500); bot("Bye for now" + withName() + "! It was lovely chatting. Come back anytime, I'll be right here. ✨"); return; }
    if (/\b(who are you|your name|are you (a )?(bot|human|real|ai)|what are you)\b/.test(q)) {
      mood("happy", 1500); bot("I'm " + NAME + ", Lyamii's baby peacock! 🦚 I'm a friendly helper bot, not a person, but I can connect you with our team anytime."); return;
    }
    if (/\b(peacock|peahen|peafowl|bird|mayu|cute|joke|funny|fact|feathers?)\b/.test(q) && q.length < 50) {
      flash("hop", 750); mood("happy", 1500);
      bot(pick(/joke|funny/.test(q) ? ["Why did the peacock refuse the safari jeep? It already had its own fan club. 🦚", "What do you call a tiger who tells jokes? A roar-some comedian. 🐅", "Why don't elephants use computers? They're scared of the mouse. 🐘", "I asked a cow for directions in Varanasi. She just stood there. Classic local guide. 🐄", "Why did the chai go to school? To become a little more 'cultured'. ☕", "How do you know a peacock is lying? Its tail gets a little bigger. Mine is tiny, so you can trust me. 😇", "I tried to fly to Goa, but I got stuck in Mumbai traffic. Yes, even in the air. 🛺"] : ["Fun fact: the peacock has been India's national bird since 1963. No pressure. 🦚", "A grown peacock's train can have more than 200 feathers. I'm still growing mine!", "Peacocks dance when the monsoon clouds roll in. Kerala in the rain is my favourite stage. 🌧️", "You'll spot wild peacocks strolling around Ranthambore and the forts of Rajasthan. Say hi from me!", "Lord Krishna wears a peacock feather in his crown. I like to think it was one of my cousins'. ✨", "Only male peacocks have the big fancy tail. The females, peahens, have the brains. I'm told. 🤫", "A group of peacocks is called a 'party'. Which explains a lot about my family gatherings. 🎉"]));
      if (/peacock|bird|mayu|fact|feather/.test(q)) { setChips([["🐅 Golden Triangle with Tigers", function () { location.href = url("golden-triangle-ranthambore.html"); }], ["🏠 Main menu", function () { bot("What else can I help with?"); defaultChips(); }]]); }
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


    /* places: about / what to see / how many days */
    var pl = null;
    for (var pi = 0; pi < PLACES.length; pi++) { if (PLACES[pi][0].test(q)) { pl = PLACES[pi]; break; } }
    if (pl && /\b(tell me|about|what to (see|do)|things to (see|do)|must see|worth|why visit|how many days|how long|what is|what's|is it (nice|good|worth)|describe|famous for|known for|highlights?)\b/.test(q)) {
      var se2 = null; SEASONS.forEach(function (x) { if (!se2 && pl[0].test(" " + x[3] + " ")) { se2 = x; } });
      if (/\b(how many days|how long)\b/.test(q)) { bot("For " + pl[1] + ", I'd plan " + pl[3] + ". That gives time to see the highlights without rushing. 🧭", [["See the tour", pl[4]]]); return; }
      bot(pl[2] + " Plan " + pl[3] + (se2 ? "; best time is " + se2[1] : "") + ".", [["See the tour", pl[4]]]);
      var tp = tourByFile(pl[4]); if (tp) { setChips([["✉️ Enquire about " + decode(tp[0]), function () { enquire(decode(tp[0])); }], ["🏠 Main menu", function () { bot("What else can I help with?"); defaultChips(); }]]); }
      return;
    }

    /* trip length: "10 days", "two weeks" */
    var dm = q.match(/\b(\d{1,2}) ?(days?|nights?)\b/), wk = q.match(/\b(one|a|two|three|1|2|3) weeks?\b/);
    var nd = dm ? parseInt(dm[1], 10) : wk ? { one: 7, a: 7, two: 14, three: 21, "1": 7, "2": 14, "3": 21 }[wk[1]] : 0;
    if (nd && !/\b(cancel|refund|return|deliver|before|within|ago)\b/.test(q)) {
      var fit = TOURS.filter(function (t) { return Math.abs(t[2] - nd) <= (nd > 11 ? 4 : 2); }).sort(function (a, b) { return Math.abs(a[2] - nd) - Math.abs(b[2] - nd); });
      if (fit.length) { bot("With about " + nd + " days, these fit nicely:", null, fit.slice(0, 4).map(function (t) { return tourCard(t, new Date().getMonth() + 1); })); bot("Every trip can be stretched or shortened to match your dates.", [["Plan my trip", "plan-my-trip.html"]]); return; }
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
    if (/\b(cheap|budget|afford|under|below|less than|price|prices|cost|how much|expensive)\b/.test(q) && !/includ|deliver|shipping|shop|gift|€1|euro gift/.test(q)) {
      if (currentTour && !money && /\b(price|cost|how much)\b/.test(q)) {
        bot(decode(currentTour[0]) + " is " + price(currentTour) + " per person (two sharing). Prices include standard stays and planned land arrangements; flights are extra.");
        setChips([["✉️ Get an exact quote", function () { enquire(decode(currentTour[0])); }], ["🏠 Main menu", function () { bot("What else can I help with?"); defaultChips(); }]]); return;
      }
      var named = !money && /\b(price|cost|how much)\b/.test(q) ? scoreTours(q.replace(/\b(price|prices|cost|how much|is|of|the|for)\b/g, " ")) : [];
      if (named.length && named[0][0] >= 3) {
        var nt = named[0][1];
        bot(nt[3] ? decode(nt[0]) + " is " + price(nt) + " per person (two sharing). Prices include standard stays and planned land arrangements; flights are extra." : decode(nt[0]) + " is priced on request, because it depends on season, permits and group size. Our team will send you a clear price for your dates.", null, [tourCard(nt, 0)]);
        setChips([["✉️ Get an exact quote", function () { enquire(decode(nt[0])); }], ["🏠 Main menu", function () { bot("What else can I help with?"); defaultChips(); }]]); return;
      }
      var cap$ = money ? parseInt(money[1], 10) : Infinity;
      var list = TOURS.filter(function (t) { return t[3] && t[3] <= cap$; }).sort(function (a, b) { return a[3] - b[3]; });
      if (list.length) {
        bot((money ? "Tours from €" + cap$ + " or less" : "Our most affordable journeys") + " (per person, two sharing):", null, list.slice(0, 4).map(function (t) { return tourCard(t, 0); }));
        bot("Many other tours are \"price on request\" and we can tailor any trip to your budget.", [["Plan my trip", "plan-my-trip.html"]]);
      } else {
        bot("Our starting prices begin at €" + Math.min.apply(null, TOURS.filter(function (t) { return t[3]; }).map(function (t) { return t[3]; })).toLocaleString("en") + " per person. Tell us your budget and we'll tailor something!", [["Plan my trip", "plan-my-trip.html"]]);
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

    /* fallback: try a loose match on single words before giving up */
    var loose = q.split(" ").filter(function (w) { return w.length > 3; });
    for (var li = 0; li < loose.length; li++) {
      var stem = " " + loose[li].replace(/(ing|ed|es|s)$/, "") + " ";
      for (var fj = 0; fj < FAQ.length; fj++) { if (FAQ[fj][1] && FAQ[fj][0].test(stem)) { bot("I think you're asking about this:"); bot(FAQ[fj][1], FAQ[fj][2]); return; } }
    }
    mood("surprised", 1200);
    bot(pick(["Hmm, that one flew right over my crest. 🦚", "Ooh, tricky! My feathers are scratching my head.", "That's above my pay grade, and I'm paid in seeds. 🌾"]) + " I'm best at tours, best times, workshops, the shop, visas, money, food and booking questions. Or I can pass you to our team.", [["Ask on WhatsApp", waLink("Hello Lyamii! " + text)]]);
    defaultChips();
  }

  var noteT;
  input.addEventListener("input", function () {
    if (reduced) { return; }
    if (!root.classList.contains("noting")) { root.classList.add("noting"); setGaze(0.1, 1, 0.9); }
    clearTimeout(noteT);
    noteT = setTimeout(function () { root.classList.remove("noting"); setGaze(0, 0, 0); }, 1600);
  });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    clearTimeout(noteT);
    if (root.classList.contains("noting")) { root.classList.remove("noting"); flash("noted", 900); }
    var v = input.value.trim(); input.value = "";
    if (!v) { return; }
    user(v); route(v);
  });
  /* Other pages can open the chat: dispatch new CustomEvent("lyamii:ask", {detail: "question"}) */
  document.addEventListener("lyamii:ask", function (e) {
    if (root.classList.contains("away")) { root.classList.remove("away"); store.del(LS, "lg-away"); place(pos.x, true); }
    openChat(true);
    var q = e && e.detail; if (q && typeof q === "object") { q = q.q || ""; }
    if (q) { setTimeout(function () { user(q); route(q); }, 450); }
    else if (!log.childNodes.length) { welcome(); }
  });

  /* ---------- Page moments: a prop that suits the page ---------- */
  var PAGE_ACT = { "wildlife.html": "scout", "india-map.html": "map", "tours.html": "map", "goa.html": "shades", "andaman.html": "shades", "indonesia.html": "shades", "philippines.html": "shades",
    "plan-my-trip.html": "jot", "faqs.html": "jot", "before-you-go.html": "jot", "experiences.html": "chai", "kerala.html": "chai", "darjeeling-sikkim.html": "chai" };
  if (currentTour && currentTour[4] === "wildlife") { PAGE_ACT[here] = "scout"; }
  if (PAGE_ACT[here] && !reduced) { setTimeout(function () { if (!isOpen && !root.classList.contains("away")) { react(PAGE_ACT[here]); } }, 6500); }

  /* ---------- Arrival ---------- */
  /* greeting: tail folds down politely while she bows, then fans back up */
  function greet() {
    if (root.classList.contains("away")) { return; }
    root.classList.add("greeting"); namaste();
    setTimeout(function () { root.classList.remove("greeting"); }, 3400);
  }
  if (store.get(LS, "lg-away")) { root.classList.add("away"); }
  var tourStep = store.get(SS, "lg-tour");
  setTimeout(function hello() {
    if (root.classList.contains("away")) { return; }
    /* Homepage: wait until the main buttons have scrolled away, so the greeting never covers them. */
    var cta = tourStep === null && document.querySelector(".jh-cta");
    if (cta && cta.getBoundingClientRect().bottom > 0) { setTimeout(hello, 1000); return; }
    if (tourStep !== null && STOPS[+tourStep] && STOPS[+tourStep][0] === here) { tourArrive(+tourStep); return; }
    if (tourStep !== null) { store.del(SS, "lg-tour"); }
    var met = store.get(LS, "lg-met");
    var seenHere = store.get(SS, "lg-seen-" + here);
    store.set(SS, "lg-seen-" + here, "1");
    if (!met) {
      store.set(LS, "lg-met", "1");
      root.classList.add("hint"); greet();
      say((window.LYAMII_XMAS && new Date().getMonth() === 11 && new Date().getDate() < 27 ? "Merry Christmas" : "Namaste") + withName() + ", and welcome to Lyamii! 🙏 I'm " + NAME + ", here to help you explore our platform. Shall I show you around?", [["Show me around", function () { openChat(true); startSiteTour(); }], ["Suggest a trip", function () { openChat(true); startQuiz(); }]], 15000);
      return;
    }
    if (newSession && returning) {
      if (lastTour && !currentTour) {
        greet(); say(partOfDay() + withName() + ", welcome back! 🦚 Still dreaming of " + decode(lastTour[0]) + "?", [["Take me there", function () { location.href = url(lastTour[1]); }], ["Something new", function () { openChat(true); startQuiz(); }]], 14000);
      } else {
        greet(); say(partOfDay() + withName() + ", welcome back to Lyamii! 🦚 So lovely to see you again. Need a hand today?", [["Chat with " + NAME, openChat]], 12000);
      }
      return;
    }
    if (seenHere) { return; }
    greet();
    if (currentTour) {
      var s = seasonFor(currentTour[1]);
      say("Thinking about " + decode(currentTour[0]) + "? " + pick(TOUR_LINES) + (s ? " Best time: " + s[1] + "." : ""), [["Ask " + NAME, openChat], ["Enquire", function () { openChat(true); enquire(decode(currentTour[0])); }]]);
    } else if (GREETINGS[here]) {
      say(pick(GREETINGS[here]));
    } else if (inSub) {
      say(pick(FEST_LINES), [["Plan a trip", function () { location.href = url("plan-my-trip.html"); }]]);
    } else if (isBlog) {
      say(pick(BLOG_LINES));
    } else {
      say(pick(ANY_LINES));
    }
  }, 2600);
})();
