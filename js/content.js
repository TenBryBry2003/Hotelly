// Everything you might want to edit by hand lives in this file.
// Dates: change nights and stay together. Prices: per night before tax, read from Google Hotels on Dec 22, 2026 for the night of Dec 28.
window.CONTENT = {
  checked: 'Dec 22, 2026',
  nights: 1,
  stay: 'Dec 28 to 29',
  // Google Hotels link settings for these dates: two adults, or two adults and three kids.
  search: { two: 'CAESCgoCCAMKAggDEAEaHBIaEhQKBwjqDxAMGBwSBwjqDxAMGB0YATICCAEqCQoFOgNVU0QaAA', five: 'CAESHAoCCAMKAggDCgQIAhAMCgQIAhAMCgQIAhAMEAEaHBIaEhQKBwjqDxAMGBwSBwjqDxAMGB0YATICCAEqCQoFOgNVU0QaAA' },
  tax: { downtown: 0.189, other: 0.174 },
  parkingGuess: 65,

  weather: [
    { day: 'Mon', date: 'Dec 28', hi: 38, lo: 29, sky: 'Some cloud, dry' },
    { day: 'Tue', date: 'Dec 29', hi: 29, lo: 25, sky: 'Colder, dry' }
  ],

  hoods: {
    loop:        { name: 'The Loop',      color: '#e2574c', feel: 'Downtown', blurb: 'Skyscrapers, the Bean, the Art Institute and the ice rink. Every train line meets here. Quieter after dinner.' },
    rivernorth:  { name: 'River North',   color: '#f08a3c', feel: 'Downtown', blurb: 'The most restaurants within a short walk of anywhere on this map. Lively, central and easy without a car.' },
    magmile:     { name: 'Mag Mile',      color: '#e8649a', feel: 'Downtown', blurb: 'Big stores, holiday lights and the lakefront, with Navy Pier at the end. A longer walk to the trains.' },
    goldcoast:   { name: 'Gold Coast',    color: '#b06fc9', feel: 'Quaint',   blurb: 'Old mansions and leafy side streets, right beside downtown. Red Line around the corner.' },
    oldtown:     { name: 'Old Town',      color: '#e3b23c', feel: 'Quaint',   blurb: 'Brick lanes, Victorian cottages and The Second City. No hotel listed here yet, but great for a wander.' },
    lincolnpark: { name: 'Lincoln Park',  color: '#4fa56b', feel: 'Quaint',   blurb: 'The free zoo, ZooLights, a glass conservatory and pretty brownstones along the park.' },
    lakeview:    { name: 'Lakeview',      color: '#3f8fce', feel: 'Quaint',   blurb: 'Wrigley Field, a Christmas market and relaxed neighborhood food.' },
    wicker:      { name: 'Wicker Park',   color: '#8a78d6', feel: 'Quaint',   blurb: 'Vintage shops, record stores, tacos and pizza. A fun one for teenagers.' },
    westloop:    { name: 'West Loop',     color: '#d9713f', feel: 'Downtown', blurb: 'Old warehouses turned into Chicago’s best-known restaurant streets.' },
    southloop:   { name: 'South Loop',    color: '#2fa3a0', feel: 'Downtown', blurb: 'Closest to the Field Museum and Shedd Aquarium. Calm, with lake views.' },
    chinatown:   { name: 'Chinatown',     color: '#cf3f54', feel: 'Quaint',   blurb: 'Dumplings, bakeries and bubble tea, one short Red Line ride from the Loop.' },
    hydepark:    { name: 'Hyde Park',     color: '#7a9a45', feel: 'Quaint',   blurb: 'Bookshops and the science museum. Lovely, but far from downtown.' }
  },

  // one = one room that Google showed for 2 adults and 3 children on that night (null = no price shown)
  // two = the two-person rate; two rooms cost twice this
  hotels: [
    { id: 'hpwicker', name: 'Hyatt Place Wicker Park', full: 'Hyatt Place Wicker Park Chicago', ll: [-87.66731, 41.910398], hood: 'wicker', zone: 'other', stars: 3, rate: 4.5, reviews: '524',
      one: 193, bed: 'Two queens plus a sofa bed', cancel: 'Free to cancel until Dec 26, and some sites were showing $163', two: 149,
      park: 55, parkNote: 'Valet only, with in-and-out. Rate comes from guest reports and booking sites, so confirm it. There is a height limit.',
      perks: ['Free breakfast', 'Gym', 'Restaurant', 'Pets OK'], why: 'A family of five fits in one room, with breakfast, for less than most two-room stays.' },
    { id: 'bwriver', name: 'Best Western River North', full: 'Best Western River North Hotel Chicago', ll: [-87.631985, 41.892131], hood: 'rivernorth', zone: 'downtown', stars: 3, rate: 3.9, reviews: '2.6K',
      one: null, maybe: 'The suites that sleep five looked sold out for Monday night. Worth a call.', two: 109,
      park: 52, parkNote: 'On site, $52 a night on the hotel’s own page.',
      perks: ['Indoor pool', 'Gym', 'Restaurant'], why: 'An affordable way to be right in the middle of things, with an indoor pool.' },
    { id: 'hawthorne', name: 'Hawthorne Terrace', full: 'Best Western Plus Hawthorne Terrace Hotel Chicago', ll: [-87.645954, 41.944114], hood: 'lakeview', zone: 'other', stars: 3, rate: 4.4, reviews: '1.6K',
      one: 246, bed: 'Junior suite with a sofa bed', cancel: 'Free to cancel until Dec 25', two: 180,
      park: 40, parkNote: '$40 a night with tax included, in-and-out allowed, EV charging. Arrange it with the hotel ahead of time.',
      perks: ['Free breakfast', 'Hot tub', 'Pets OK', 'EV charging'], why: 'A real neighborhood stay near the Wrigley Christmas market, with some of the cheapest parking here.' },
    { id: 'silversmith', name: 'Silversmith Hotel', full: 'Silversmith Hotel Chicago', ll: [-87.626658, 41.881684], hood: 'loop', zone: 'downtown', stars: 4, rate: 4.4, reviews: '1.7K',
      one: 286, bed: 'One-bedroom suite with two double beds, sold for five guests', cancel: 'Free to cancel only until Dec 22, so treat it as final', two: 191,
      park: 55, parkNote: 'Self-park at 55 E Monroe for $55, or hotel valet for $79.',
      perks: ['Bar', 'Gym', 'Laundry'], why: 'Three minutes from the trains and five from the Bean and the ice rink. The easiest place to leave the car parked.' },
    { id: 'loews', name: 'Loews Chicago', full: 'Loews Chicago Hotel', ll: [-87.618831, 41.889966], hood: 'magmile', zone: 'downtown', stars: 4, rate: 4.6, reviews: '4.3K',
      one: 350, bed: 'Sold for two adults and three kids. Confirm the beds', cancel: 'Free to cancel until Dec 26', two: null,
      park: 63, parkNote: 'Self-park $63 at AMC River East, or valet $85. Both include in-and-out.',
      perks: ['Restaurant', 'Bar', 'Gym', 'Pets OK'], why: 'The highest-rated hotel here with a room for five, though you pay for it. The pool may be closed until Dec 31.' },
    { id: 'embassymm', name: 'Embassy Suites Mag Mile', full: 'Embassy Suites by Hilton Chicago Downtown Magnificent Mile', ll: [-87.619668, 41.891504], hood: 'magmile', zone: 'downtown', stars: 4, rate: 4.2, reviews: '4.4K',
      one: null, maybe: 'Suites with two doubles and a sofa bed are listed for six, but no price came up for this night. Worth a call.', two: 197,
      park: 65, parkNote: 'Self-park only, $65 a day.',
      perks: ['Free breakfast', 'Indoor pool', 'Gym', 'Pets OK'], why: 'Two-room suites, free breakfast and a pool, with Navy Pier down the street.' },
    { id: 'embassyrn', name: 'Embassy Suites River North', full: 'Embassy Suites by Hilton Chicago Downtown River North', ll: [-87.628579, 41.892874], hood: 'rivernorth', zone: 'downtown', stars: 4, rate: 4.1, reviews: '4.3K',
      one: null, maybe: 'Suites with two doubles are listed for five or six, but no price came up for this night. Worth a call.', two: 243,
      park: 79, parkNote: 'Valet only, $79 with in-and-out. Nothing taller than 6 ft 8 in.',
      perks: ['Free breakfast', 'Evening reception', 'Two-room suites'], why: 'Two minutes from the Red Line, with a cooked breakfast and the most food nearby of any hotel here.' },
    { id: 'homewood', name: 'Homewood Suites South Loop', full: 'Homewood Suites by Hilton Chicago Downtown South Loop', ll: [-87.625306, 41.869177], hood: 'southloop', zone: 'downtown', stars: 3, rate: 4.0, reviews: '1.2K',
      one: null, maybe: 'Suites with two queens sleep six, but no price came up for five on this night. Worth a call.', two: 148,
      park: 70, parkNote: 'Valet only, $70 a day.',
      perks: ['Free breakfast', 'Restaurant', 'Gym', 'Pets OK'], why: 'A 15-minute walk to the Field Museum, with Red, Green and Orange trains four minutes away.' },
    { id: 'hyatthouse', name: 'Hyatt House West Loop', full: 'Hyatt House Chicago West Loop Fulton Market', ll: [-87.655234, 41.883265], hood: 'westloop', zone: 'downtown', stars: 3, rate: 4.3, reviews: '842',
      one: 219, bed: 'Sold for five with breakfast. The studio with two queens and a sofa bed was $249', cancel: 'Free to cancel until Dec 26', two: 189,
      park: 72, parkNote: 'Valet around the clock, $72.',
      perks: ['Free breakfast', 'Indoor pool'], why: 'For a trip planned around dinner. Randolph Street’s restaurants start a few blocks away.' },
    { id: 'lincoln', name: 'Hotel Lincoln', full: 'Hotel Lincoln Chicago', ll: [-87.634549, 41.915336], hood: 'lincolnpark', zone: 'other', stars: 4, rate: 4.2, reviews: '2.6K',
      one: null, two: 129,
      park: 35, parkNote: 'Self-park $35 or valet $75, on Hyatt’s own page.',
      perks: ['Pets OK'], why: 'Across from the park and ten minutes on foot from ZooLights, with the cheapest self-parking here.' },
    { id: 'swissotel', name: 'Swissôtel Chicago', full: 'Swissotel Chicago', ll: [-87.619523, 41.887347], hood: 'loop', zone: 'downtown', stars: 4, rate: 4.3, reviews: '6.7K',
      one: null, two: 207, park: 70, parkNote: 'Self-park $70, valet $87, each for 24 hours.',
      perks: ['Spa', 'Bar', 'Gym', 'Pets OK'], why: 'A glass tower on the river. Nine minutes on foot to Millennium Park.' },
    { id: 'blackstone', name: 'The Blackstone', full: 'The Blackstone Autograph Collection Chicago', ll: [-87.624791, 41.873356], hood: 'loop', zone: 'downtown', stars: 4, rate: 4.4, reviews: '2.6K',
      one: null, two: 162, park: 72, parkNote: 'Self-park $72 at the Hilton garage across the street, or valet $82. The valet closes at midnight on Mondays.',
      perks: ['Restaurant', 'Bar', 'Gym', 'Pets OK'], why: 'A grand old hotel facing Grant Park, with the Bean 14 minutes up the street.' },
    { id: 'fairfield', name: 'Fairfield Inn Mag Mile', full: 'Fairfield Inn & Suites Chicago Downtown Magnificent Mile', ll: [-87.6222, 41.8934], hood: 'magmile', zone: 'downtown', stars: 3, rate: 4.3, reviews: '1.5K',
      one: null, two: 123, park: null, parkNote: 'Paid parking, but the rate is not confirmed.',
      perks: ['Free breakfast', 'Gym', 'Laundry'], why: 'Simple, well liked, and breakfast is included. Two rooms still come in reasonably low.' },
    { id: 'robey', name: 'The Robey', full: 'The Robey Chicago', ll: [-87.6777, 41.9107], hood: 'wicker', zone: 'other', stars: 3, rate: 4.5, reviews: '1.4K',
      one: null, two: 183, park: null, parkNote: 'Parking is offered, but the rate is not confirmed.',
      perks: [], why: 'A slim art deco tower on the liveliest corner in Wicker Park, two minutes from the Blue Line.' },
    { id: 'blake', name: 'Hotel Blake', full: 'Hilton Vacation Club Hotel Blake Chicago', ll: [-87.6291, 41.8756], hood: 'loop', zone: 'downtown', stars: 5, rate: 4.6, reviews: '2.1K',
      one: null, two: 153, park: null, parkNote: 'Parking is offered, but the rate is not confirmed.',
      perks: ['Gym'], why: 'Top guest ratings, on a handsome old printing-house street with three train stops within three minutes.' },
    { id: 'emily', name: 'The Emily Hotel', full: 'The Emily Hotel Chicago', ll: [-87.6519, 41.8868], hood: 'westloop', zone: 'downtown', stars: 4, rate: 4.1, reviews: '631',
      one: null, two: 159, park: 82, parkNote: 'Valet, $82 a night.',
      perks: [], why: 'In the thick of Fulton Market, two minutes from the Morgan station.' },
    { id: 'springhill', name: 'SpringHill Suites Chinatown', full: 'SpringHill Suites Chicago Chinatown', ll: [-87.631508, 41.849716], hood: 'chinatown', zone: 'downtown', stars: 3, rate: 4.5, reviews: '692',
      one: null, two: 159, park: null, parkNote: 'Uses the Wentworth garage next door. Spaces are limited, and no rate is posted.',
      perks: ['Free breakfast'], why: 'Dumplings around the corner, breakfast included, and the Red Line six minutes away.' },
    { id: 'claridge', name: 'Claridge House', full: 'Claridge House Chicago Tapestry Collection by Hilton', ll: [-87.630445, 41.905224], hood: 'goldcoast', zone: 'downtown', stars: 4, rate: 4.0, reviews: '1.2K',
      one: null, two: 101, park: null, parkNote: 'No posted parking rate found.',
      perks: [], why: 'A pretty residential street, the Red Line two minutes away, and a low price for two rooms.' }
  ],

  sights: [
    { id: 'zoolights', name: 'ZooLights', ll: [-87.633766, 41.921255], icon: 'zoo', kind: 'winter', price: '$7 to $20', when: '4:30 to 9 pm, last entry 8 pm', text: 'Lincoln Park Zoo covered in lights. Free Mondays do not include Dec 28, so buy tickets.', url: 'https://www.lpzoo.org/event/zoolights/', book: true },
    { id: 'market', name: 'Christkindlmarket Wrigleyville', ll: [-87.656929, 41.94816], icon: 'mug', kind: 'winter', price: 'Free entry', when: '11 am to 9 pm on Dec 28, 29 and 30', text: 'Wooden huts, hot cocoa and ornaments beside Wrigley Field, open through Dec 31. The downtown market closes Dec 24.', url: 'https://www.christkindlmarket.com/wrigleyville/' },
    { id: 'daley', photo: 'market', name: 'Christkindlmarket at Daley Plaza', ll: [-87.6301, 41.8837], icon: 'mug', kind: 'winter', price: 'Free entry', when: 'Last day is Dec 24, usually until 4 pm', text: 'The original downtown market, with the big wooden huts and boot mugs. It closes for the season on Dec 24, so after that go to the Wrigleyville one.', url: 'https://www.christkindlmarket.com/' },
    { id: 'rink', name: 'Millennium Park ice rink', ll: [-87.623783, 41.882606], icon: 'skate', kind: 'winter', price: 'Rentals $18 to $22', when: '90-minute sessions from 11 am to 9 pm', text: 'Skating beside the Bean. You need to reserve a time. A mild day could soften the ice.', url: 'https://www.chicago.gov/city/en/depts/dca/supp_info/millennium_park_ice_rink.html', book: true },
    { id: 'ribbon', name: 'Maggie Daley skating ribbon', ll: [-87.619539, 41.883529], icon: 'skate', kind: 'winter', price: 'Own skates $5 or less', when: 'Timed sessions, open through Mar 7', text: 'A winding ice path through the park instead of a flat rink. Reservations required.', url: 'https://maggiedaleypark.com/', book: true },
    { id: 'macys', name: 'Macy’s Great Tree', ll: [-87.6273, 41.8837], icon: 'tree', kind: 'winter', price: 'Free to look', when: 'Up through Jan 17', text: 'A tree about 45 feet tall inside the old Marshall Field’s, with lunch under it in the Walnut Room.', url: 'https://macysrestaurants.com/walnut-room/', book: true },
    { id: 'driehaus', name: 'Nutcracker at the Driehaus', ll: [-87.626503, 41.894283], icon: 'museum', kind: 'winter', price: 'Ticketed', when: 'Closed Mon and Tue. Open Wed to Sun', text: 'A Gilded Age mansion dressed for The Nutcracker, through Jan 3.', url: 'https://driehausmuseum.org/' },
    { id: 'bean', name: 'Cloud Gate, the Bean', ll: [-87.623338, 41.882686], icon: 'bean', kind: 'see', price: 'Free', when: 'Daily', text: 'The mirrored sculpture everyone photographs. It is next to the ice rink, so do both.', url: 'https://www.google.com/maps/search/?api=1&query=Cloud+Gate+Chicago' },
    { id: 'artinst', name: 'Art Institute', ll: [-87.623069, 41.879607], icon: 'museum', kind: 'indoors', price: 'Ticketed', when: 'Mon 11 am to 5 pm, closed Tue', text: 'One of the few big art museums that opens on Mondays. Confirm holiday-week hours.', url: 'https://www.artic.edu/visit', book: true },
    { id: 'field', name: 'Field Museum', ll: [-87.616889, 41.866221], icon: 'museum', kind: 'indoors', price: 'Ticketed', when: '9 am to 9 pm on Dec 28 and 29', text: 'Sue the T. rex, and rare late nights this week, with last entry at 8 pm.', url: 'https://www.fieldmuseum.org/our-events', book: true },
    { id: 'shedd', name: 'Shedd Aquarium', ll: [-87.61405, 41.8676], icon: 'fish', kind: 'indoors', price: 'Ticketed', when: 'Listed as 9 am to 6 pm, confirm first', text: 'Belugas and penguins beside the lake, a short walk from the Field Museum.', url: 'https://www.sheddaquarium.org/', book: true },
    { id: 'msi', name: 'Science and Industry', ll: [-87.5829, 41.7906], icon: 'museum', kind: 'indoors', price: 'Ticketed', when: 'Listed as 9:30 am to 5:30 pm, confirm first', text: 'A submarine, a coal mine and trees from around the world. It is far south, but Metra Electric stops a short walk away.', url: 'https://www.griffinmsi.org/' },
    { id: 'obama', name: 'Obama Presidential Center', ll: [-87.58588, 41.78624], icon: 'tower', kind: 'see', price: 'Campus free, museum $23 to $30', when: 'Campus 6 am to 9 pm. Museum Mon 1 to 8, Tue 10 to 5', text: 'New in 2026, in Jackson Park. The grounds, playground and library branch are free. Museum tickets are timed and often gone months ahead, so check before making the trip. Metra Electric to 59th Street is much quicker than the L. Pair it with Science and Industry nearby.', url: 'https://www.obama.org/visit/' },
    { id: 'c360', name: '360 Chicago', ll: [-87.623177, 41.898979], icon: 'tower', kind: 'see', price: 'Ticketed', when: 'Daily 9 am to 11 pm, last entry 10 pm', text: 'The view up the lakeshore from the old Hancock tower. Sunset is at 4:26 pm.', url: 'https://360chicago.com/' },
    { id: 'skydeck', name: 'Skydeck', ll: [-87.635897, 41.878882], icon: 'tower', kind: 'see', price: 'Ticketed', when: 'Check hours', text: 'Glass boxes that hang off the 103rd floor of Willis Tower.', url: 'https://theskydeck.com/' },
    { id: 'navypier', name: 'Navy Pier wheel', ll: [-87.607475, 41.891704], icon: 'wheel', kind: 'see', price: 'Ticketed ride', when: 'Pier open 11 am to 8 pm Sun to Thu', text: 'The cabins are enclosed, so it works in winter.', url: 'https://navypier.org/' },
    { id: 'history', name: 'Chicago History Museum', ll: [-87.631513, 41.91199], icon: 'museum', kind: 'indoors', price: 'Ticketed', when: 'Open Mon, Dec 28. Tue 9:30 am to 4:30 pm', text: 'Small, warm and rarely crowded. Next to Lincoln Park.', url: 'https://www.chicagohistory.org/visit-us/' },
    { id: 'secondcity', name: 'The Second City', ll: [-87.634892, 41.911611], icon: 'mask', kind: 'night', price: 'Ticketed', when: 'Check show times', text: 'The comedy theater where a lot of Saturday Night Live got its start. Some shows are for adults, so check the age guidance.', url: 'https://www.secondcity.com/', book: true },
    { id: 'conserv', name: 'Lincoln Park Conservatory', ll: [-87.6353, 41.9241], icon: 'leaf', kind: 'indoors', price: 'Check entry', when: 'Check days and hours', text: 'A warm glasshouse full of palms, steps from the zoo.', url: 'https://lincolnparkconservancy.org/' },
    { id: 'chinatown', name: 'Chinatown Square', ll: [-87.6322, 41.8527], icon: 'bowl', kind: 'see', price: 'Free', when: 'Daily', text: 'Bakeries, dumplings and bubble tea by the Red Line.', url: 'https://www.google.com/maps/search/?api=1&query=Chinatown+Square+Chicago' },
    { id: 'milwaukee', name: 'Milwaukee Avenue shops', ll: [-87.6772, 41.9099], icon: 'bag', kind: 'see', price: 'Free', when: 'Most shops daily', text: 'Vintage, vinyl and coffee, all on one diagonal street.', url: 'https://www.google.com/maps/search/?api=1&query=Milwaukee+Avenue+shops+Wicker+Park+Chicago' },
    { id: 'reckless', name: 'Reckless Records, Loop', ll: [-87.625934, 41.881348], icon: 'vinyl', kind: 'records', price: 'Free to browse', when: 'Daily 10 am to 7 pm', text: 'New and used across every genre, and the easiest to reach. It moved recently, so go to 33 S. Wabash.', url: 'https://www.reckless.com/' },
    { id: 'recklessw', name: 'Reckless Records, Wicker Park', ll: [-87.671902, 41.907004], icon: 'vinyl', kind: 'records', price: 'Free to browse', when: 'Daily 10 am to 7 pm', text: 'The best all-rounder, with deep used bins. Shuga and Dusty Groove are a short walk away.', url: 'https://www.reckless.com/' },
    { id: 'shuga', name: 'Shuga Records', ll: [-87.669075, 41.90486], icon: 'vinyl', kind: 'records', price: 'Free to browse', when: 'Daily 10 am to 7 pm', text: 'Rock, metal, soul and rarities at 1272 N. Milwaukee.', url: 'https://shugarecords.com/' },
    { id: 'dusty', name: 'Dusty Groove', ll: [-87.667851, 41.902173], icon: 'vinyl', kind: 'records', price: 'Free to browse', when: 'Listed as daily, check hours', text: 'The one for jazz, soul, funk and Brazilian records.', url: 'https://www.dustygroove.com/' },
    { id: 'recklessl', name: 'Reckless Records, Lakeview', ll: [-87.652687, 41.939629], icon: 'vinyl', kind: 'records', price: 'Free to browse', when: 'Daily 10 am to 7 pm', text: 'On Belmont, a block from the train and easy to pair with the Wrigleyville market.', url: 'https://www.reckless.com/' },
    { id: 'gramaphone', name: 'Gramaphone Records', ll: [-87.645723, 41.934111], icon: 'vinyl', kind: 'records', price: 'Free to browse', when: 'Closed Mon to Wed. Open Thu to Sun, noon to 6', text: 'The house music shop, where Chicago DJs have dug for decades.', url: 'https://gramaphonerecords.com/' }
  ],

  // Personal picks. Locations come from OpenStreetMap; ring ahead for a big group.
  picks: [
    ['Pequod’s Pizzeria', -87.664338, 41.921954, 'Deep dish with a caramelized crust'], ['Portillo’s', -87.631524, 41.893465, 'Hot dogs, beef and a cake shake'],
    ['Girl & The Goat', -87.647939, 41.884112, 'Shared plates, book ahead'], ['Au Cheval', -87.647601, 41.884707, 'The famous burger, expect a wait'],
    ['Lou Mitchell’s', -87.642134, 41.877825, 'Old-school breakfast'], ['Ann Sather', -87.644961, 41.943791, 'Giant cinnamon rolls'],
    ['The Chicago Diner', -87.649248, 41.944023, 'Vegetarian comfort food'], ['Tango Sur', -87.663925, 41.950765, 'Argentine steak'],
    ['Twin Anchors', -87.638379, 41.912721, 'Ribs in an old tavern'], ['Cafe Ba-Ba-Reeba!', -87.648722, 41.918976, 'Tapas for a group'],
    ['Big Star', -87.677127, 41.909176, 'Tacos'], ['Piece', -87.676064, 41.910294, 'Thin-crust pizza and beer'],
    ['Small Cheval', -87.681547, 41.912869, 'Au Cheval’s burger, more casual'], ['MingHin Cuisine', -87.634828, 41.85336, 'Dim sum'],
    ['Qing Xiang Yuan', -87.632012, 41.855198, 'Soup dumplings'], ['Quartino', -87.628305, 41.893437, 'Italian to share'],
    ['Eataly', -87.626379, 41.892163, 'Something for everyone'], ['The Purple Pig', -87.624604, 41.890749, 'Mediterranean small plates'],
    ['Wildberry', -87.622817, 41.884679, 'Pancakes by the park'], ['Yolk', -87.624539, 41.868826, 'Big breakfasts'],
    ['Greek Islands', -87.64751, 41.878984, 'Big tables in Greektown'], ['Frontera Grill', -87.630923, 41.890538, 'Mexican'],
    ['Lao Sze Chuan', -87.63501, 41.853324, 'Spicy Sichuan'], ['Yolk Streeterville', -87.618096, 41.892163, 'Big breakfasts']
  ],

  plan: [
    { title: 'Monday', note: 'Sunset is at 4:26 pm. Check-in is usually 3 or 4 pm.', steps: [
      { t: 'On arrival', what: 'Drop the bags and the car', how: 'Most hotels hold luggage before check-in.' },
      { t: '2:30 pm', what: 'The Bean and the ice rink', at: 'rink', how: 'They are side by side. Reserve a skating time first.' },
      { t: '5 pm', what: 'Christmas market at Wrigley', at: 'market', how: 'Open until 9. Snack here, eat later.' },
      { t: '7 pm', what: 'ZooLights', at: 'zoolights', how: 'Last entry is 8 pm.' },
      { t: '8:30 pm', what: 'Deep dish dinner', how: 'Allow 45 minutes for the pizza to bake, and check the kitchen’s closing time.' },
      { t: 'Too cold?', what: 'Field Museum late night', at: 'field', how: 'Swap it in for the lights. Open until 9, last entry 8.' } ] },
    { title: 'Tuesday', note: 'Check-out is usually 11 or noon. Ask the hotel to hold the bags.', steps: [
      { t: '8:30 am', what: 'Pancakes', how: 'Turn on Food and look for the pancake icons.' },
      { t: '10 am', what: 'The view from 360 Chicago', at: 'c360', how: 'Opens at 9.' },
      { t: '11:30 am', what: 'The Great Tree at Macy’s', at: 'macys', how: 'Reckless Records is three blocks away.' },
      { t: 'More time?', what: 'Field Museum', at: 'field', how: 'Open 9 to 9. The Art Institute is closed on Tuesdays.' } ] }
  ],

  todo: [
    ['hotel', 'Compare cancellation dates before booking.'],
    ['fit', 'Confirm the room allows everyone in your group.'],
    ['park', 'Ask if parking tax is included and if cars can come and go.'],
    ['skate', 'Reserve skating times.'],
    ['zoo', 'Buy ZooLights tickets.']
  ],

  // Things modeled in 3D. px sets how big each looks; main ones show even when zoomed out.
  landmarks: {
    // real: a fixed size on the map, this many times life size. foot corrects the model's width, depth and height to the real building. clears: half its width and depth in meters, where grey buildings are left out.
    skydeck: { ll: [-87.635897, 41.878882], main: 1, real: 1.15, foot: [.74, .74], clears: [42, 42] }, c360: { ll: [-87.623177, 41.898979], main: 1, real: 1.15, foot: [.84, .52], clears: [48, 31] },
    bean: { ll: [-87.6231, 41.8836], px: 60, main: 1 }, navypier: { ll: [-87.6055, 41.8917], px: 84, main: 1 },
    wrigley: { ll: [-87.6549, 41.9487], px: 92, main: 1, name: 'Wrigley Field', fact: 'Home of the Cubs since 1916. The red sign was put up in the 1930s.' },
    market: { ll: [-87.6582, 41.9474], px: 62 }, zoolights: { ll: [-87.6335, 41.9213], px: 70, main: 1 },
    rink: { ll: [-87.6240, 41.8817], px: 58 }, ribbon: { ll: [-87.6193, 41.8835], px: 56 }, macys: { ll: [-87.6275, 41.8838], px: 54 },
    artinst: { ll: [-87.6229, 41.8795], px: 66 }, field: { ll: [-87.6169, 41.8662], px: 78, main: 1 }, shedd: { ll: [-87.6137, 41.8678], px: 54 },
    msi: { ll: [-87.5829, 41.7906], px: 80, main: 1 }, driehaus: { ll: [-87.6262, 41.8944], px: 38 }, history: { ll: [-87.6313, 41.9121], px: 46 },
    secondcity: { ll: [-87.6349, 41.9116], px: 44 }, conserv: { ll: [-87.6353, 41.9244], px: 52 }, chinatown: { ll: [-87.6322, 41.8526], px: 64, main: 1 }, milwaukee: { ll: [-87.6772, 41.9086], px: 52 },
    watertower: { ll: [-87.6244, 41.8972], px: 34, name: 'Water Tower', fact: 'One of the few buildings here to survive the Great Chicago Fire of 1871.' },
    marina: { ll: [-87.6287, 41.8881], main: 1, real: 1.15, foot: [1, 1], clears: [57, 25], name: 'Marina City', fact: 'The corncob towers, from the 1960s. The lower floors are all parking.' },
    fountain: { ll: [-87.6189, 41.8758], px: 50, name: 'Buckingham Fountain', fact: 'One of the largest fountains in the world. The water is off in winter.' },
    theatre: { ll: [-87.6279, 41.8857], px: 38, name: 'Chicago Theatre', fact: 'Opened in 1921. The six-story sign is one of the city’s favorite photos.' },
    stregis: { ll: [-87.617415, 41.887246], main: 1, real: 1.15, foot: [1, 1], clears: [56, 22], name: 'St. Regis Chicago', fact: 'Three wavy blue glass towers by the architect Jeanne Gang.' },
    mart: { ll: [-87.6353, 41.8885], main: 1, real: 1.15, foot: [1.32, 1.7, 1.18], clears: [103, 60], name: 'Merchandise Mart', fact: 'Opened in 1930, when it was the largest building in the world.' },
    soldier: { ll: [-87.6167, 41.8623], px: 74, name: 'Soldier Field', fact: 'Home of the Bears, with 1920s columns around a modern bowl.' },
    adler: { ll: [-87.6068, 41.8663], px: 44, name: 'Adler Planetarium', fact: 'The first planetarium in America. The skyline view outside is free.' },
    daley: { ll: [-87.6301, 41.8838], px: 58, model: 'market' }, obama: { ll: [-87.58588, 41.78624], px: 66, main: 1 },
    reckless: { ll: [-87.625934, 41.8811], px: 24, model: 'record' }, recklessw: { ll: [-87.671902, 41.907004], px: 24, model: 'record' }, shuga: { ll: [-87.669075, 41.90486], px: 24, model: 'record' },
    dusty: { ll: [-87.667851, 41.902173], px: 24, model: 'record' }, recklessl: { ll: [-87.652687, 41.939629], px: 24, model: 'record' }, gramaphone: { ll: [-87.645723, 41.934111], px: 24, model: 'record' },
    rate: { ll: [-87.6339, 41.83], px: 80, main: 1, name: 'Rate Field', fact: 'Home of the White Sox since 1991. The scoreboard sets off fireworks after home runs.' },
    robie: { ll: [-87.59597, 41.78984], px: 46, name: 'Robie House', fact: 'Frank Lloyd Wright’s Prairie-style landmark, finished in 1910.' },
    chapel: { ll: [-87.5966, 41.7882], px: 46, name: 'Rockefeller Chapel', fact: 'The University of Chicago’s chapel, with 72 bells in its tower.' },
    greenmill: { ll: [-87.6599, 41.9692], px: 50, main: 1, name: 'The Green Mill', fact: 'An Uptown jazz club that opened in 1907. Al Capone’s crew had a regular booth.' },
    lighthouse: { ll: [-87.5925, 41.8893], px: 40, main: 1, name: 'Chicago Harbor Light', fact: 'It has guided boats into the harbor since the 1890s.' }
  },

  // Hidden extras.
  secrets: {
    goat: { ll: [-87.6528, 41.9465], px: 24, say: 'The billy goat. The curse is over, he just likes it here.' },
    dibs: { ll: [-87.6745, 41.9032], px: 22, say: 'Dibs! In Chicago, a chair in a shoveled spot means hands off.' },
    monster: { ll: [-87.5985, 41.9085], px: 58, say: 'You found the Lake Michigan monster. She says hello.' }
  },
  lines: { red: '#c8102e', blue: '#0a9fdc', brown: '#6b3d1e', green: '#0a9a48', orange: '#f1592a', pink: '#e27ea6', purple: '#522398' },

  food: {
    pizza: ['Pizza', '#d4213d'], burger: ['Burgers', '#b5651d'], hotdog: ['Hot dogs and beef', '#c8431f'], taco: ['Mexican', '#e08a00'], noodle: ['Noodles and dumplings', '#a83264'],
    sushi: ['Sushi', '#e0607a'], breakfast: ['Breakfast', '#d99a00'], italian: ['Italian', '#2f8f5b'], greek: ['Mediterranean', '#2f7fb8'], indian: ['Indian', '#c96a1b'], chicken: ['Chicken', '#c98a2b'],
    bbq: ['Barbecue', '#8f3b1f'], steak: ['Steak and grill', '#7a2f2f'], seafood: ['Seafood', '#2a7f9e'], sandwich: ['Sandwiches and salads', '#6f8f2f'], eat: ['Restaurant', '#12443a'],
    coffee: ['Coffee', '#7a4a24'], tea: ['Tea, boba and juice', '#8a6fc0'], sweet: ['Bakery and sweets', '#d9608f'], icecream: ['Ice cream', '#e58fb5'], bar: ['Bar', '#5b5fa8']
  }
};
