"""Writes the tour collection pages (rajasthan-tours, india-tours-10-days ...).
Days, routes, seasons and prices are read from each tour page, so run this again after changing a price:
    python3 tools/build-guides.py
"""
import re,html,json,os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
rd=lambda f:open(f,encoding='utf-8',newline='').read()
E=lambda t:html.escape(t,quote=False);A=lambda t:html.escape(t)
GUIDE=dict((u,(n,r)) for n,u,r in re.findall(r'\["([^"]+)", "([a-z-]+)", \d+, \d+, "[a-z]+", "([^"]+)"',rd('js/guide.js')))
def tour(u):
    s=rd(u+'.html');f=dict((k,html.unescape(v).strip()) for k,v in re.findall(r'<div><small>([^<]+)</small>([^<]*)</div>',s))
    m=re.search(r'<div class="pr">(€[\d,]+)',s);n,r=GUIDE[u]
    saf=os.path.exists('images/safari/%s-720.webp'%u)
    return dict(u=u,n=html.unescape(n),r=r.replace(', ',' → '),d=int(re.search(r'(\d+) Days',f['Duration'])[1]),dur=f['Duration'],best=f['Best time'],p=m[1] if m else '',
        img='images/safari/%s-720.webp'%u if saf else 'images/tours/card/%s.webp'%u)
INC='Our tours in India usually cover hotels with daily breakfast, a private air-conditioned car and driver, airport pickup and drop, local guides at the main sights and monument tickets. Flights, your visa, lunches, dinners and tips are extra. Each tour page has its own full list.'
BOOK=('How do I book?','Send us your rough dates and the tour you like. We reply within 24 hours with a day-by-day plan and a final price. Nothing is paid at the enquiry stage, and you can change the plan until you are happy with it.')
P=[]
def page(**k): P.append(k)
page(u='rajasthan-tours',t='Rajasthan Tour Packages: Private Trips Compared | Lyamii',d='Compare private Rajasthan tours from 4 to 11 days: Jaipur, Jodhpur, Udaipur, Jaisalmer and tiger safaris, with routes, seasons and starting prices.',
 h='Rajasthan tours',k='Forts, lakes and desert',img='royal-rajasthan',
 lead='Rajasthan is the India many people picture first: hill forts, painted houses, camels at dusk. It is also big. The trick is to choose fewer places and give each one time. Here are our private Rajasthan trips side by side, so you can see which one fits your days.',
 tours=[('royal-rajasthan','The full circle: five cities, the Thar Desert and the lakes of Udaipur. Choose this if Rajasthan is the whole trip.'),
  ('rajasthan-honeymoon','Lakes, a hill fort and the Blue City, without the long desert drive. Made for couples, good for anyone who likes a gentler pace.'),
  ('golden-triangle','Jaipur with Delhi and Agra. The right first taste if you have under a week.'),
  ('golden-triangle-ranthambore','The same classic route with two jeep safaris in tiger country.'),
  ('jawai','Leopards on granite hills, a short drive from Udaipur. Easy to add to any lake-side stay.'),
  ('ranthambore','A short safari break from Jaipur for travellers who already know the cities.')],
 pick=[('You have a week','Take the Golden Triangle, or Udaipur and Jodhpur if you have already seen the Taj Mahal.'),('You have ten days or more','Royal Rajasthan Explorer. It is the only one of these that reaches Jaisalmer and the dunes.'),('You want wildlife','Add Ranthambore for tigers or Jawai for leopards. Neither can be promised, so book more than one drive.'),('You want fewer drives','Stay with Udaipur, Jodhpur and Jaipur. Jaisalmer is worth it, but it is a long way west.')],
 body=[('When to go','October to March is the season. Days are warm and nights in the desert can be properly cold in December and January, so bring a jacket. April to June is very hot. The monsoon, from July, turns the hills around Udaipur green, but Ranthambore’s main zones close until October.'),
  ('How long do you need?','Allow two nights each for Jaipur, Jodhpur and Udaipur, and two for Jaisalmer if you go. Drives between cities usually take between four and six hours, so one-night stops every night soon feel like a road trip rather than a holiday.')],
 faq=[('How many days are enough for Rajasthan?','Seven or eight days are enough for Jaipur, Jodhpur and Udaipur. For Jaisalmer and the desert as well, plan ten or eleven.'),('Can I combine Rajasthan with the Taj Mahal?','Yes. Agra is a drive of about four to five hours from Jaipur, and most guests add it at the start or the end.'),('Is Rajasthan good for a first trip to India?','Yes. Roads, hotels and guides are used to international visitors, and the sights are close to the places you will stay.')],
 more=['rajasthan-more-than-i-imagined','best-time-to-visit-india','festivals/pushkar','royal'])
page(u='south-india-tours',t='South India Tour Packages: Kerala to Tamil Nadu | Lyamii',d='Compare private South India tours: Kerala backwaters, Tamil Nadu temples, Hampi, Coorg and wildlife, from 4 to 11 days with routes and starting prices.',
 h='South India tours',k='Temples, tea and backwaters',img='kerala',
 lead='The south moves at a different speed. Mornings start with filter coffee, temples are still busy places of worship, and the roads run past rice fields and coconut palms. These are our private South India trips, from a short forest break to a full coast-to-coast journey.',
 tours=[('kerala','Tea hills, spice gardens, a quiet beach and a night on a houseboat. The easiest first trip in the south.'),
  ('grand-south-india','Tamil Nadu’s temples and Kerala’s backwaters in one journey, from the Bay of Bengal to the Arabian Sea.'),
  ('south-india-temples','For travellers who love architecture: Mahabalipuram, Thanjavur, Madurai and Rameswaram.'),
  ('karnataka','Mysore Palace, a coffee estate and the ruins of Hampi. Less visited and full of surprises.'),
  ('kerala-ayurveda-wellness','A slow week of Ayurveda, water and sea cliffs, for people who need a rest.'),
  ('hampi-goa','Boulders and temples first, then the beach.'),
  ('nagarhole-kabini','Elephants by the river, close enough to Bengaluru for a short break.')],
 pick=[('It is your first time','Kerala. Short drives, gentle hills and plenty of comfort.'),('You came for history','South India Temple & Heritage Trail, or Karnataka for Hampi.'),('You want both','Grand South India covers temples and backwaters in eleven days.'),('You want to switch off','Kerala Ayurveda & Backwaters. The pace is slow on purpose.')],
 body=[('When to go','October to March is the most comfortable time in most of the south. Tamil Nadu has its rains around October to December, so expect some showers there. Kerala’s main monsoon runs from June to September. It is green, quiet and the traditional season for Ayurveda.'),
  ('What to know before you go','Temples ask for covered shoulders and knees, and you leave your shoes at the gate. Some inner shrines are open to Hindus only; your guide will tell you where. Food is often rice-based and naturally vegetarian, and you can ask for it mild.')],
 faq=[('Is Kerala or Tamil Nadu better for a first visit?','Kerala is easier and more relaxed. Tamil Nadu has the greater temples. If you have eleven days you can see both.'),('How many days do I need for Kerala?','Seven or eight days let you see Kochi, the tea hills, the wildlife area at Thekkady, the backwaters and the beach without rushing.'),('Can I visit South India in summer?','April and May are hot and humid on the plains. The hills around Munnar and Coorg stay cooler, so we would keep you higher up.')],
 more=['kerala-backwaters-taught-me-to-slow-down','tamil-nadu-temple-travel-guide','festivals/onam','festivals/pongal'])
page(u='himalaya-tours',t='Himalaya Tours: India, Nepal & Bhutan Compared | Lyamii',d='Compare private Himalaya tours in Ladakh, Kashmir, Spiti, Sikkim, Nepal and Bhutan. See days, best months, altitude advice and starting prices.',
 h='Himalaya tours',k='Mountains, monasteries and lakes',img='ladakh',
 lead='The Himalaya is not one place. Ladakh is a high desert, Kashmir is lakes and orchards, Sikkim is forest and prayer flags. The best season changes with each. Use this page to match the mountains to your month.',
 tours=[('ladakh','Monasteries, sand dunes and Pangong Lake at high altitude. A summer trip.'),
  ('kashmir','A lake, a shikara and meadows under snowy peaks. The softest landing in the mountains.'),
  ('himalayan-escape','Rishikesh, Mussoorie and Shimla from Delhi, with no extreme altitude.'),
  ('darjeeling-sikkim','Tea estates, the toy train and views towards Kanchenjunga.'),
  ('spiti-valley','High villages and very old monasteries on rough mountain roads. For travellers who like an adventure.'),
  ('amritsar-dharamshala','The Golden Temple, then the Tibetan community of McLeod Ganj.'),
  ('nepal','Kathmandu’s temples, Annapurna views and a Chitwan safari.'),
  ('bhutan','Dzongs, forest and the hike to Tiger’s Nest.')],
 pick=[('You travel in June to September','Ladakh or Spiti. They sit behind the main ranges and get far less monsoon rain.'),('You travel in March to May','Kashmir from April, Sikkim, Nepal or Bhutan.'),('You travel in October or November','Darjeeling and Sikkim, Nepal or Bhutan, when the air is often at its clearest.'),('You worry about altitude','Himalayan Escape or Darjeeling. Leh is at about 3,500 metres and needs two easy days first.')],
 body=[('Altitude, honestly','Leh sits at about 3,500 metres and the passes go above 5,000. Healthy people get altitude sickness too. We plan rest days before the high roads, and we would rather change a plan than push through a headache. Talk to your doctor before you book if you have heart or lung problems or are pregnant.'),
  ('Permits','Foreign visitors need a special permit for areas such as Nubra, Pangong and parts of Sikkim. We arrange the permits your route needs, and they are included in our tour price. We need a clear passport copy in good time.')],
 faq=[('Which Himalaya tour is best for beginners?','Himalayan Escape and Kashmir. Both have comfortable hotels, and you never have to hike.'),('When is Ladakh open?','The tour runs from June to September, when the high passes are normally clear. Winter visits are possible by air, but they are a different, much colder trip.'),('Can I visit Kashmir as a foreign traveller?','Yes, foreign visitors do travel there. Some governments advise against parts of the region, and that can affect your insurance, so read your own government’s travel advice before you book. We will talk it through with you and suggest another valley if you prefer.'),('Do I need to be fit?','Not for most of these. They are car journeys with short walks. The Tiger’s Nest hike in Bhutan is the main exception: allow four to six hours there and back.')],
 more=['himalaya-permits-and-altitude-guide','quiet-morning-himalayas-india','festivals/hemis','hemis'])
page(u='india-honeymoon-packages',t='India Honeymoon Packages: 7 Private Trips | Lyamii',d='Private India honeymoon packages for couples: Udaipur, Kerala houseboats, Kashmir, Goa and the Andamans. Compare days, seasons and starting prices.',
 h='India honeymoon packages',k='Just the two of you',img='rajasthan-honeymoon',
 lead='A honeymoon in India can be a lake palace at dusk, a houseboat with no neighbours, or a beach you reach by ferry. What it should not be is a checklist. These private trips leave room for late breakfasts, and every one can be changed around you.',
 tours=[('rajasthan-honeymoon','Udaipur’s lakes, quiet Kumbhalgarh and Jodhpur’s rooftops, with a private dinner if you want one.'),
  ('kerala','Tea hills, a beach stay and one night on your own houseboat.'),
  ('kashmir','A shikara on Dal Lake, then mountain meadows. Loveliest from April to October.'),
  ('andaman','White sand and clear water at Havelock and Neil Islands.'),
  ('kerala-ayurveda-wellness','Massages, yoga by the water and early nights after a busy wedding.'),
  ('goa','Old Portuguese streets, then long beach days.'),
  ('indonesia','If you would rather leave India: Ubud, Seminyak and Nusa Penida in Bali.')],
 pick=[('You want romance and history','Udaipur & Jodhpur Romance.'),('You want nature and quiet','Kerala, or Kashmir if you marry in spring or summer.'),('You want a beach','The Andamans for swimming and snorkelling, Goa for food and evenings out.'),('You want palaces','Look at Lyamii Royal, our private palace journeys.')],
 body=[('When to go','For Rajasthan, Kerala and Goa, travel between October and March. December and early January are the busiest weeks, and the best rooms go first, so ask early. For a summer wedding, consider Kashmir, and check your government’s travel advice for the region first.'),
  ('Small things that matter','Tell us it is your honeymoon. We can ask hotels for a quieter room, plan a dinner for two, or keep a day completely empty. Hotels ask for both passports at check-in, so keep them handy.')],
 faq=[('How much does a honeymoon in India cost?','Our priced trips on this page start from €1,150 per person for six days, based on two people sharing. Better hotels or a private houseboat upgrade cost more, and we show you the difference before you decide.'),('How long should a honeymoon in India be?','Seven or eight days are comfortable for one region. For two regions, such as Rajasthan and Kerala, plan about two weeks.'),('Is India a good honeymoon destination in December?','Yes, for Rajasthan, Kerala, Goa and the Andamans. It is the busiest season, so book hotels early.')],
 more=['royal','kerala-backwaters-taught-me-to-slow-down','best-time-to-visit-india','festivals/goa-carnival'])
page(u='india-family-tours',t='India Family Tours: Private Trips with Children | Lyamii',d='Private India family tours with your own car and driver: forts, elephants, beaches and safaris. See which trips suit which ages, with prices and seasons.',
 h='India family tours',k='Trips that work for every age',img='golden-triangle-ranthambore',
 lead='Children often do better in India than their parents expect. There are elephants, forts to run through and somebody always ready to play cricket. What makes the difference is pace: shorter drives, a pool in the afternoon and a driver who does not mind another stop.',
 tours=[('golden-triangle','Short, famous and easy to follow. Rickshaws, forts and the Taj Mahal.'),
  ('golden-triangle-ranthambore','Adds jeep safaris, which are usually the part children talk about at home.'),
  ('kerala','A houseboat, a spice garden and a beach. Gentle driving and gentle food.'),
  ('goa','Beach mornings with a little history in between.'),
  ('jim-corbett','Forest, river and elephants, within reach of Delhi.'),
  ('royal-rajasthan','For families with older children who like castles and can manage longer drives.')],
 pick=[('Children under 6','Kerala or Goa. Fewer changes of hotel, more water.'),('Children 6 to 12','The Golden Triangle with Tigers.'),('Teenagers','Royal Rajasthan, or a cooking or block-printing workshop added to any route.'),('Three generations','Kerala, with ground-floor rooms and a slower day in the middle.')],
 body=[('How we plan for families','You travel in your own car, so naps and toilet stops are never a negotiation. Tell us your children’s ages and we will suggest connecting or family rooms, keep most drives under five hours, and leave some afternoons free. If you need a child seat, tell us when you enquire so we can check availability.'),
  ('Health and food','Stick to bottled or filtered water, wash hands often and start with simple dishes: rice, dal, plain bread, fruit you peel yourself. Speak to your doctor or travel clinic about vaccines six to eight weeks before you leave.')],
 faq=[('Is India safe for a family holiday?','Most family trips go smoothly. A private driver, local guides, well-chosen hotels and sensible care with food and water make a big difference. Our team can be reached at any hour while you travel.'),('What is the best age to take children to India?','There is no fixed age. From about six, children enjoy forts and safaris more. With younger ones, stay longer in fewer places.'),('Do children get a lower price?','It depends on their age and whether they share your room. Tell us their ages and we will show the child price clearly in your quote.')],
 more=['staying-healthy-in-india','what-to-pack-and-wear-in-india','experiences','wildlife'])
page(u='india-tours-one-week',t='7-Day India Tours: Best One-Week Itineraries | Lyamii',d='One week in India? Compare private 6 to 8 day tours: Golden Triangle, Kerala, Varanasi, Kashmir and Goa, with day counts, seasons and starting prices.',
 h='One week in India',k='6 to 8 days, done properly',img='golden-triangle',
 lead='A week is enough to fall for one part of India. It is not enough for all of it. Pick a single region, fly in and out of the nearest airport, and you will spend your days in places rather than on roads.',
 tours=[('golden-triangle','Delhi, Agra and Jaipur in six days. The classic first week.'),
  ('varanasi','The Ganges at dawn, Sarnath and old lanes. For travellers drawn to the spiritual side.'),
  ('kerala','Eight days of hills, forest, backwaters and beach.'),
  ('golden-triangle-ranthambore','Eight days with the Taj Mahal and tiger country.'),
  ('rajasthan-honeymoon','Eight days between Udaipur, Jodhpur and Jaipur.'),
  ('kashmir','Seven days in the mountains, for spring and summer.'),
  ('goa','Six easy days by the sea.')],
 pick=[('You have never been to India','Golden Triangle. If you have eight days, take the version with Ranthambore.'),('You have seen the Taj Mahal','Kerala, or Udaipur and Jodhpur.'),('You travel from June to September','Kashmir. Much of the rest of India is hot or wet then.'),('You want rest','Goa, or Kerala with one stop fewer.')],
 body=[('Making a short trip work','Arrive in the evening if you can and sleep before the first sights. Leave the last night in the city you fly from. Avoid adding a second region: an internal flight looks short, but with transfers it takes most of a day.'),
  ('A note on the Taj Mahal','It is closed on Fridays. If your week is fixed, tell us the dates first and we will turn the route around so that you do not miss it.')],
 faq=[('Is 7 days enough for India?','Yes, for one region. The Golden Triangle fits in six days, and Kerala or a short Rajasthan trip fits in eight.'),('What is the best one-week itinerary for a first visit?','Delhi, Agra and Jaipur. The distances are short and you see Mughal, Rajput and modern India in one loop.'),('How much does a week in India cost?','Our priced trips on this page start from €1,150 per person, based on two people sharing, without international flights.')],
 more=['my-first-48-hours-in-india','india-e-visa-guide','best-time-to-visit-india','festivals/taj-mahotsav'])
page(u='india-tours-10-days',t='10-Day India Tours: Itineraries Compared | Lyamii',d='Compare private India tours of 9 to 11 days: Rajasthan, Golden Triangle with Varanasi, South India, the Himalaya and wildlife. Routes and prices.',
 h='10 days in India',k='9 to 11 days, one good story',img='royal-rajasthan',
 lead='Ten days is a good length for India. You have time for two sides of a region, a slow afternoon and a day when nothing goes to plan. Here is how our private trips of nine to eleven days compare.',
 tours=[('golden-triangle-varanasi','The Taj Mahal, Jaipur and the Ganges. The strongest ten days for a first visit.'),
  ('royal-rajasthan','Five cities, the desert and the lakes.'),
  ('grand-south-india','Temples to backwaters across two states.'),
  ('himalayan-escape','Rishikesh, Mussoorie and Shimla. Cooler air when the plains heat up.'),
  ('northeast-india','Living root bridges, waterfalls and rhinos. For a second or third trip.'),
  ('central-india-wildlife','Kanha, Bandhavgarh and the temples of Khajuraho.'),
  ('south-india-temples','Ten days among the great temples of Tamil Nadu.'),
  ('madhya-pradesh-heritage','Orchha, Khajuraho and Sanchi, with very few crowds.'),
  ('gujarat-kutch-gir','The white salt desert, craft villages and Asiatic lions.')],
 pick=[('It is your first time','Golden Triangle & Varanasi.'),('You love forts and colour','Royal Rajasthan Explorer.'),('You came for wildlife','Central India, or Gujarat for lions.'),('You want somewhere quiet','Northeast India or Madhya Pradesh.')],
 body=[('One region or two?','In ten days you can join two neighbours, such as the Golden Triangle and Varanasi. We would not join Rajasthan and Kerala: you would lose a day or more to airports. For both, plan about two weeks.'),
  ('When to go','October to March suits most of these. The Himalayan trip is best from March to June and September to November. Central India’s parks are open from the autumn until June, and tiger sightings are often better in the hot months.')],
 faq=[('Is 10 days enough to see India?','It is enough to see one or two regions well. India is about nine times the size of Germany, so choosing is part of the plan.'),('What is the best 10-day itinerary for first-timers?','Delhi, Jaipur, Agra and Varanasi. You get the Taj Mahal, Rajput forts and the Ganges with sensible travel times.'),('What does a 10-day India tour cost?','Our priced trips on this page start from €1,400 per person, based on two people sharing, without international flights.')],
 more=['india-travel-guide-first-time-visitors','best-time-to-visit-india','money-in-india-guide','festivals'])
page(u='first-time-india-tours',t='First Trip to India: Best Tours for Beginners | Lyamii',d='Planning a first trip to India? Compare our easiest private tours, see how many days you need and get honest advice on visas, money, food and safety.',
 h='Your first trip to India',k='Where to start',img='golden-triangle-varanasi',
 lead='You are not the only one who has opened twenty tabs and closed them all. India is large, loud and generous, and the first plan is the hardest. Start here: five routes that work well for a first visit, and straight answers to the worries we hear most.',
 tours=[('golden-triangle','Six days, short drives, the big three. If you are unsure, choose this.'),
  ('golden-triangle-varanasi','Nine days. The same route with the Ganges at dawn as the last chapter.'),
  ('kerala','Eight days of green hills and water. A calmer introduction.'),
  ('golden-triangle-ranthambore','Eight days with two jeep safaris.'),
  ('royal-rajasthan','Eleven days if you want to go deeper from the start.')],
 pick=[('You feel nervous','Kerala. Fewer crowds and a slower rhythm.'),('You want the Taj Mahal','Any of the Golden Triangle routes.'),('You travel alone','The Golden Triangle, with a guide in each city and a driver who stays with you.'),('You have two weeks','Golden Triangle & Varanasi, then a flight to Kerala. Ask us to join them.')],
 body=[('Before you book','Most visitors need a visa, and many nationalities can apply for an e-Visa online. Use only the official government site. Check that your passport is valid for at least six months and has two blank pages. Choose October to March if your dates are free.'),
  ('What the first day is like','Airports are calmer than you expect; the drive out is not. Your driver waits at arrivals with your name. We keep the first afternoon light, so you can sleep, eat something simple and take a short walk before the sightseeing begins.')],
 faq=[('How many days do I need for a first trip to India?','Six to ten. Six cover Delhi, Agra and Jaipur, and nine or ten let you add Varanasi or a safari.'),('Is India safe for first-time visitors?','Most visits go smoothly. The usual problems are traffic, upset stomachs and pushy sales talk rather than danger. A private driver, local guides and our 24/7 contact take care of much of it.'),('Should I book a private tour or travel on my own?','Independent travel is possible and rewarding if you have time. For a week or ten days, a private tour saves you most of the logistics, and you can still ask for free days.')],
 more=['india-travel-guide-first-time-visitors','india-e-visa-guide','my-first-48-hours-in-india','before-you-go'])

T=rd('golden-triangle.html')
HEADEND=T.index('</head>');BODY=T.index('<body>');HERO=re.search(r'<header class="phero[^>]*>',T).start();FOOT=T.index('<footer id="contact"')
def head(p,ld):
    h=T[:HEADEND]
    h=re.sub(r'<title>.*?</title>',lambda m:'<title>'+E(p['t'])+'</title>',h)
    h=re.sub(r'(name="description" content=")[^"]*',lambda m:m[1]+A(p['d']),h)
    h=re.sub(r'(property="og:title" content=")[^"]*',lambda m:m[1]+A(p['t'].replace(' | Lyamii','')),h)
    h=re.sub(r'(property="og:description" content=")[^"]*',lambda m:m[1]+A(p['d']),h)
    h=h.replace('https://lyamii.in/images/tours/golden-triangle.jpg','https://lyamii.in/images/tours/%s.jpg'%p['img']).replace('https://lyamii.in/golden-triangle"','https://lyamii.in/%s"'%p['u'])
    h=re.sub(r'<link rel="stylesheet" href="css/tour-(hero|detail)\.css[^>]*>\n?','',h)
    h=re.sub(r'<script type="application/ld\+json">.*?</script>',lambda m:'<script type="application/ld+json">'+json.dumps(ld,ensure_ascii=False).replace('<','\\u003c')+'</script>',h,flags=re.S)
    return h+'<link rel="stylesheet" href="css/collections.css?v=1">\n'
def label(u):
    s=rd(u+'.html');return html.unescape(re.sub('<[^>]+>','',re.search(r'<h1[^>]*>(.*?)</h1>',s,re.S)[1])).strip()
NAMES={'royal':'Lyamii Royal: private palace journeys','before-you-go':'Essentials before you go','experiences':'38 hands-on workshops','wildlife':'All wildlife safaris','festivals':'The 2027 festival calendar'}
SHORT={p['u']:p['h'] for p in P}
for p in P:
    ts=[dict(tour(u),why=w) for u,w in p['tours']];url='https://lyamii.in/'+p['u']
    pr=sorted(int(t['p'][1:].replace(',','')) for t in ts if t['p'])
    for m in re.findall(r'start from €([\d,]+)',' '.join(a for _,a in p['faq'])): assert int(m.replace(',',''))==pr[0],(p['u'],m,pr[0])
    faq=p['faq']+[('What is included in the price?',INC),BOOK]
    ld={'@context':'https://schema.org','@graph':[
     {'@type':'CollectionPage','@id':url,'url':url,'name':p['t'].replace(' | Lyamii',''),'description':p['d'],'isPartOf':{'@type':'WebSite','@id':'https://lyamii.in/#website','name':'Lyamii','url':'https://lyamii.in/'},
      'mainEntity':{'@type':'ItemList','itemListElement':[{'@type':'ListItem','position':i+1,'name':t['n'],'url':'https://lyamii.in/'+t['u']} for i,t in enumerate(ts)]}},
     {'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':i+1,'name':n,'item':x} for i,(n,x) in enumerate([('Home','https://lyamii.in/'),('Tours','https://lyamii.in/tours'),(p['h'],url)])]},
     {'@type':'FAQPage','mainEntity':[{'@type':'Question','name':q,'acceptedAnswer':{'@type':'Answer','text':a}} for q,a in faq]}]}
    top=T[BODY:HERO]
    wa='https://wa.me/917319234506?text='+__import__('urllib.parse').parse.quote("Hello Lyamii! I'm looking at your page “%s” and would like some help choosing."%p['h'])
    m='<header class="cl-hero" style="background-image:linear-gradient(90deg,rgba(8,12,10,.86),rgba(8,12,10,.45)),url(images/tours/%s.jpg)"><div class="wrap"><nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a> / <a href="tours">Tours</a> / %s</nav><p class="cl-k">%s</p><h1>%s</h1><p class="cl-lead">%s</p>'%(p['img'],E(p['h']),E(p['k']),E(p['h']),E(p['lead']))
    m+='<div class="cl-cta"><button class="btn green" type="button" data-enq>Get a free plan and price</button><a class="btn line" href="%s" target="_blank" rel="noopener">Ask on WhatsApp</a></div><ul class="cl-tr"><li>Your own car and driver</li><li>Reply within 24 hours</li><li>No payment to enquire</li></ul></div></header>\n'%A(wa)
    m+='<main class="wrap cl">\n<section aria-labelledby="cmp"><h2 id="cmp">Compare the tours</h2><div class="cl-tb" tabindex="0" role="region" aria-label="Tour comparison"><table><thead><tr><th scope="col">Tour</th><th scope="col">Days</th><th scope="col">Best time</th><th scope="col">From, per person</th></tr></thead><tbody>'
    m+=''.join('<tr><th scope="row"><a href="%s">%s</a><small>%s</small></th><td>%d</td><td>%s</td><td>%s</td></tr>'%(t['u'],E(t['n']),E(t['r']),t['d'],E(t['best']),'<b>%s</b>'%t['p'] if t['p'] else 'On request') for t in ts)
    m+='</tbody></table></div><p class="cl-n">Starting prices per person, based on two people sharing a double room, without flights. “On request” means the price depends on your dates and hotels; we send it with your plan.</p></section>\n'
    m+='<section aria-labelledby="pick"><h2 id="pick">Which one is right for you?</h2><dl class="cl-pick">'+''.join('<div><dt>%s</dt><dd>%s</dd></div>'%(E(a),E(b)) for a,b in p['pick'])+'</dl></section>\n'
    m+='<section aria-labelledby="look"><h2 id="look">A closer look</h2><div class="cl-g">'+''.join('<a class="cl-c" href="%s"><img src="%s" alt="%s" width="640" height="480" loading="lazy" decoding="async"><span class="cl-t"><b>%s</b><small>%s</small><span>%s</span><em>%s</em></span></a>'%(t['u'],t['img'],A(t['n']),E(t['n']),E(t['dur']),E(t['why']),'From '+t['p'] if t['p'] else 'Price on request') for t in ts)+'</div></section>\n'
    m+='<div class="cl-two">'+''.join('<section><h2>%s</h2><p>%s</p></section>'%(E(a),E(b)) for a,b in p['body'])+'</div>\n'
    m+='<section class="cl-ask"><div><h2>Not sure yet? Tell us three things.</h2><p>Your month, your number of days and what you would hate to miss. A person in our team, not a robot, writes back with a plan and a price.</p></div><button class="btn green" type="button" data-enq>Get a free plan and price</button></section>\n'
    m+='<section aria-labelledby="qa"><h2 id="qa">Questions we often hear</h2>'+''.join('<details%s><summary>%s</summary><p>%s</p></details>'%(' open' if i==0 else '',E(q),E(a)) for i,(q,a) in enumerate(faq))+'</section>\n'
    m+='<section class="cl-more"><div><h2>Read next</h2><ul>'+''.join('<li><a href="%s">%s</a></li>'%(u,E(NAMES.get(u) or label(u))) for u in p['more'])+'</ul></div><div><h2>Other ways to choose</h2><ul>'+''.join('<li><a href="%s">%s</a></li>'%(u,E(n)) for u,n in SHORT.items() if u!=p['u'])+'</ul></div></section>\n</main>\n'
    tail=T[FOOT:];tail=re.sub(r'<script src="js/tour-(hero|detail)\.js[^>]*></script>\n?','',tail)
    tail,n=re.subn(r'TOUR="[^"]*"',lambda x:'TOUR='+json.dumps(p['h']),tail);assert n==1
    open(p['u']+'.html','w',encoding='utf-8',newline='').write(head(p,ld)+'</head>\n'+top+m+tail)
    print(p['u'],len(ts),'tours, from',pr[0] if pr else '-')
# link lists on the homepage, the tours page and each tour
L='<!--ways--><section class="ways" aria-labelledby="ways-h"><div class="sh"><h2 id="ways-h">Find your kind of trip</h2></div><div class="ways-g">'+''.join('<a href="%s"><b>%s</b><small>%s</small></a>'%(p['u'],E(p['h']),E(p['k'])) for p in P)+'</div></section><!--/ways-->'
CSS='<style>.ways{padding:30px 0}.ways .sh{margin-bottom:16px}.ways-g{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}.ways-g a{padding:16px 18px;border:1px solid var(--line);border-radius:16px;background:var(--surface);color:var(--ink);text-decoration:none;transition:border-color .2s,transform .2s}.ways-g a:hover{border-color:var(--green);transform:translateY(-2px)}.ways-g b{display:block;font-size:15.5px}.ways-g small{color:var(--muted);font-size:13px}@media(max-width:900px){.ways-g{grid-template-columns:1fr 1fr}}@media(max-width:420px){.ways-g a{padding:13px 14px}}</style>\n'
for f,before in (('index.html',' <section id="reviews"'),('tours.html','<section class="wrap alltours"')):
    s=rd(f);s=re.sub(r'<!--ways-->[\s\S]*?<!--/ways-->\n?','',s)
    if '.ways-g{' not in s: s=s.replace('</head>',CSS+'</head>',1)
    assert s.count(before)==1,f
    open(f,'w',encoding='utf-8',newline='').write(s.replace(before,L+'\n'+before))
IN={}
for p in P:
    for u,_ in p['tours']: IN.setdefault(u,[]).append(p)
for u,ps in IN.items():
    s=rd(u+'.html');s=re.sub(r'<!--cmp-->[\s\S]*?<!--/cmp-->','',s)
    x='<!--cmp--><p>Still comparing? See '+', '.join('<a href="%s">%s</a>'%(p['u'],E(p['h'][0].lower()+p['h'][1:] if p['h'][:4] in('Your','One ') else p['h'])) for p in ps[:3])+'.</p><!--/cmp-->'
    i=s.index('<div class="more alsol">');j=s.index('</div>\n',i)
    open(u+'.html','w',encoding='utf-8',newline='').write(s[:j]+x+s[j:])
sm=rd('sitemap.xml')
for p in P:
    if p['u']+'<' not in sm: sm=sm.replace('</urlset>','<url><loc>https://lyamii.in/%s</loc><lastmod>2026-12-24</lastmod></url>\n</urlset>'%p['u'])
open('sitemap.xml','w',newline='').write(sm)
