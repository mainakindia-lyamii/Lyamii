/* Lyamii guest reviews.
   Add only REAL reviews from guests who agreed to have them published.
   The reviews section stays hidden on the homepage until this list has at least one filled review.
   A review needs at least a name and text to appear. rating is 1 to 5 and may use halves (4.5); with 0 no stars are shown.
   An entry with an empty name or text shows as a "coming soon" slot on reviews.html.

   Copy this block for each review (remove the // at the start of each line):
   // {
   //   name: "Anna M.",                 // first name and initial is enough
   //   country: "Germany",              // shown with a flag
   //   cc: "DE",                        // two-letter country code for the flag
   //   trip: "Golden Triangle",         // tour or trip name
   //   tripUrl: "golden-triangle.html", // optional link to the tour page
   //   date: "2026-11",                 // year-month of travel
   //   rating: 5,                       // 1 to 5 stars
   //   title: "Our first trip to India", // optional short headline
   //   text: "The guest's own words, unedited apart from spelling.",
   //   photo: "images/reviews/anna.jpg", // optional square photo (about 200x200); leave "" for initials
   //   source: "WhatsApp"               // optional: where the review came from (Google, email, WhatsApp...)
   // },
*/
window.LYAMII_REVIEWS = [
  {
    name: "Sophie M.", country: "Italy", cc: "IT", rating: 5, source: "",
    trip: "", tripUrl: "", date: "", title: "", photo: "",
    text: "India was always on my bucket list, but I was nervous about planning everything myself. Lyamii made the entire journey so easy, from beautiful hotels to local experiences and wonderful food. I returned home with memories I will cherish forever."
  },
  {
    name: "James R.", country: "United Kingdom", cc: "GB", rating: 5, source: "",
    trip: "", tripUrl: "", date: "", title: "", photo: "",
    text: "Travelling through India with Lyamii was an incredible experience. Everything was thoughtfully organised, yet we still had the freedom to explore, meet local people and discover places beyond the usual tourist attractions. Highly recommended!"
  },
  {
    name: "Elena K.", country: "Germany", cc: "DE", rating: 4.5, source: "",
    trip: "", tripUrl: "", date: "", title: "", photo: "",
    text: "I loved how Lyamii introduced me to the real India, its traditions, people, food and incredible diversity. The team was always helpful, and I felt comfortable throughout the journey. It was much more than just a holiday."
  },
  {
    name: "Lucas B.", country: "France", cc: "FR", rating: 5, source: "",
    trip: "", tripUrl: "", date: "", title: "", photo: "",
    text: "From the colourful streets of Rajasthan to the peaceful beauty of the Ganges, every day brought something new. Lyamii took care of all the complicated arrangements and allowed me to simply enjoy the journey. I would happily travel with them again!"
  },
  {
    name: "Anna W.", country: "Poland", cc: "PL", rating: 5, source: "",
    trip: "", tripUrl: "", date: "", title: "", photo: "",
    text: "India can feel overwhelming when you visit for the first time, but Lyamii made everything surprisingly smooth and enjoyable. I especially loved the authentic cultural experiences and the personal attention throughout the trip. An unforgettable adventure!"
  },
  {
    name: "Moretti", country: "Italy", cc: "IT", rating: 5, source: "WhatsApp",
    trip: "", tripUrl: "", date: "", title: "", photo: "",
    text: "India was everything I imagined and so much more! From the beautiful streets of Jaipur to the magical evenings in Varanasi, every day brought a new surprise. Thank you, Lyamii, for showing me the India beyond postcards."
  },
  {
    name: "Martin W.", country: "Germany", cc: "DE", rating: 4.5, source: "WhatsApp",
    trip: "", tripUrl: "", date: "", title: "", photo: "",
    text: "Very well organised from beginning to end. Transport, accommodation and sightseeing were coordinated smoothly, and the team was always available whenever we needed assistance. I particularly appreciated the attention to small details."
  },
  {
    name: "Sophie B.", country: "United Kingdom", cc: "GB", rating: 5, source: "WhatsApp",
    trip: "", tripUrl: "", date: "", title: "", photo: "",
    text: "I travelled to India on my own and was initially a little nervous. The Lyamii team made me feel welcome and supported throughout the journey. I made wonderful memories and would absolutely recommend this experience."
  },
  {
    name: "Luca R.", country: "Italy", cc: "IT", rating: 4.5, source: "WhatsApp",
    trip: "", tripUrl: "", date: "", title: "", photo: "",
    text: "The food was incredible! I loved trying local dishes, visiting traditional markets and meeting people along the way. India has so many flavours and stories, and Lyamii helped me discover them beyond the typical tourist experiences."
  },
  {
    name: "Claire D.", country: "France", cc: "FR", rating: 5, source: "WhatsApp",
    trip: "", tripUrl: "", date: "", title: "", photo: "",
    text: "Honestly, Varanasi was an experience I will never forget. Watching the Ganga Aarti in the evening was deeply moving. The whole journey was beautifully organised, but it was these little cultural moments that made it special."
  },
  {
    name: "Anna K.", country: "Poland", cc: "PL", rating: 4, source: "WhatsApp",
    trip: "", tripUrl: "", date: "", title: "", photo: "",
    text: "Travelling through Rajasthan with Lyamii felt like stepping into another world. Beautiful forts, desert landscapes, colourful markets and wonderful hospitality. Everything was comfortable without losing the authentic travel experience."
  },
  {
    name: "Daniel M.", country: "Ireland", cc: "IE", rating: 4, source: "WhatsApp",
    trip: "", tripUrl: "", date: "", title: "", photo: "",
    text: "I loved how flexible the team was. We wanted to make a few changes during our trip, and they helped us work things out without unnecessary stress. India can be overwhelming at times, but having reliable local support makes a huge difference."
  },
  {
    name: "Elena G.", country: "Spain", cc: "ES", rating: 5, source: "WhatsApp",
    trip: "", tripUrl: "", date: "", title: "", photo: "",
    text: "I came for the monuments but fell in love with the people. The local experiences, traditional music, little villages and conversations were my favourite parts. India taught me that travelling is really about connecting with people."
  },
  {
    name: "Thomas A.", country: "Denmark", cc: "DK", rating: 4.5, source: "WhatsApp",
    trip: "", tripUrl: "", date: "", title: "", photo: "",
    text: "One of the most diverse holidays I have ever taken. We experienced historic cities, incredible architecture, wildlife and completely different landscapes within one trip. Lyamii did a great job bringing everything together."
  },
  {
    name: "Maria S.", country: "Austria", cc: "AT", rating: 4, source: "WhatsApp",
    trip: "", tripUrl: "", date: "", title: "", photo: "",
    text: "India was a beautiful surprise, sometimes chaotic, always colourful and full of life. What I appreciated most was the personal care from the Lyamii team. I returned home with hundreds of photographs and a strong desire to visit again!"
  },
];
