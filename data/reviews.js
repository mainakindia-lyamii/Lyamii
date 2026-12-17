/* Lyamii guest reviews.
   Add only REAL reviews from guests who agreed to have them published.
   The reviews section stays hidden on the homepage until this list has at least one filled review.
   A review needs at least a name and text to appear. rating (1 to 5) is optional: with 0 no stars are shown.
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
    name: "Sophie M.", country: "Italy", cc: "IT",
    trip: "", tripUrl: "", date: "", rating: 0, title: "", photo: "", source: "",
    text: "India was always on my bucket list, but I was nervous about planning everything myself. Lyamii made the entire journey so easy, from beautiful hotels to local experiences and wonderful food. I returned home with memories I will cherish forever."
  },
  {
    name: "James R.", country: "United Kingdom", cc: "GB",
    trip: "", tripUrl: "", date: "", rating: 0, title: "", photo: "", source: "",
    text: "Travelling through India with Lyamii was an incredible experience. Everything was thoughtfully organised, yet we still had the freedom to explore, meet local people and discover places beyond the usual tourist attractions. Highly recommended!"
  },
  {
    name: "Elena K.", country: "Germany", cc: "DE",
    trip: "", tripUrl: "", date: "", rating: 0, title: "", photo: "", source: "",
    text: "I loved how Lyamii introduced me to the real India, its traditions, people, food and incredible diversity. The team was always helpful, and I felt comfortable throughout the journey. It was much more than just a holiday."
  },
  {
    name: "Lucas B.", country: "France", cc: "FR",
    trip: "", tripUrl: "", date: "", rating: 0, title: "", photo: "", source: "",
    text: "From the colourful streets of Rajasthan to the peaceful beauty of the Ganges, every day brought something new. Lyamii took care of all the complicated arrangements and allowed me to simply enjoy the journey. I would happily travel with them again!"
  },
  {
    name: "Anna W.", country: "Poland", cc: "PL",
    trip: "", tripUrl: "", date: "", rating: 0, title: "", photo: "", source: "",
    text: "India can feel overwhelming when you visit for the first time, but Lyamii made everything surprisingly smooth and enjoyable. I especially loved the authentic cultural experiences and the personal attention throughout the trip. An unforgettable adventure!"
  },
];
