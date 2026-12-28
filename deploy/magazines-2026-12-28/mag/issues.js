/* Lyamii Magazines. Newest first. The Magazines page, the home page and the counts all read this list.
   A magazine listed here is left out of the Comics page automatically.
   id     folder name inside mag/pages, holding 1.webp, 2.webp … and small copies 1-s.webp, 2-s.webp …
   ink    main colour of the magazine       pages  number of pages, cover included
   inside [page, title] for each page       trip   where the "plan it" link goes */
window.LYAMII_MAGAZINES = [
  { id: "birds-of-india", title: "Birds of India", sub: "A Traveller’s Book of Wings", ink: "#0b4a4d", pages: 12, pdf: "/comics/birds-of-india.pdf",
    about: "Nine birds worth the journey, from the peacock of Ranthambore to the Amur falcons that rest in Nagaland, with where and when to see each one.",
    trip: ["Wildlife trips", "/wildlife"],
    inside: [[2, "Where to find them"], [3, "Peacock"], [4, "Sarus crane"], [5, "Great hornbill"], [6, "Himalayan monal"], [7, "Flamingo"], [8, "Kingfisher"], [9, "Great Indian bustard"], [10, "Amur falcon"], [11, "Only in India"], [12, "The good birdwatcher"]] },
  { id: "wild-kingdom", title: "India’s Wild Kingdom", sub: "A Journey Through India’s Extraordinary Wildlife", ink: "#7a1f14", pages: 20, pdf: "/comics/wild-kingdom.pdf",
    about: "Tigers with names, a cat that dives for fish and a dolphin that sees with sound. Twenty pages on the animals of India and how to meet them kindly.",
    trip: ["Safaris", "/wildlife"],
    inside: [[2, "The Bengal tiger"], [3, "One night with the tigress"], [4, "Ten legends"], [5, "The Asiatic lion"], [6, "The old roads: elephants"], [7, "Armour in the grass: rhinos"], [8, "Ghost of the high passes: snow leopard"], [9, "Red panda"], [10, "The neighbour: leopard"], [11, "Sees with sound: river dolphin"], [12, "Baghrol: the fishing cat"], [13, "Honey and ants: sloth bear"], [14, "Gaur"], [15, "Voices in the canopy"], [16, "King cobra and gharial"], [17, "Rain dancer: peafowl"], [18, "Wings over India"], [19, "Gardens under the sea"], [20, "Keep it wild"]] },
  { id: "festivals-traveller", title: "Festivals of India", sub: "A Traveller’s Book of Celebrations", ink: "#6d0f24", pages: 12, pdf: "/comics/festivals-traveller.pdf",
    about: "A year of celebrations with the 2027 dates, what happens at each one, and how to be a good guest when a whole city is dancing.",
    trip: ["Festival guide", "/festivals"],
    inside: [[2, "The festival year"], [3, "Holi"], [4, "Thrissur Pooram"], [5, "Hemis Tsechu"], [6, "Onam"], [7, "Ganesh Chaturthi"], [8, "Durga Puja"], [9, "Diwali"], [10, "Pushkar Camel Fair"], [11, "Theyyam and the Hornbill Festival"], [12, "The good guest"]] }
];
