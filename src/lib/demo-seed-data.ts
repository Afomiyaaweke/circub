// ============================================================
// DEMO SEED DATA - "random people" content for the feed
// ============================================================
// Purpose: make the app feel alive for the first real visitors.
// Every demo account uses a reserved email domain
// (@seed.circub.test) so ALL of this content can be wiped with
// ONE call to /api/seed?code=...&mode=cleanup once real users
// have joined. Real accounts can never collide with it because
// the register endpoint refuses that domain.
//
// 26 accounts (18 local + 8 international) · feed posts (below + v284's
// "more posts on the feed" batch) · 58 local price posts (in
// demo-seed-local.ts) · seeded BOUNTIES for the Link tab (DEMO_QUESTS,
// v284: "add more post on the feed and link") ≈ 170+ content items.
// ============================================================

export interface DemoUser {
  username: string
  name: string
  avatarColor: string
  headline: string
  bio: string
  location: string
  accountType: 'PERSONAL' | 'COMPANY'
  companyName?: string
  companyIndustry?: string
  isLocal?: boolean
  verifiedLocal?: boolean
  idVerified?: boolean
  followers: number
  likes: number
  expertiseTags?: string
}

export interface DemoPost {
  u: string // author username
  c: string // content
  img?: string // optional photo, served from /public/seed-images
}

export const DEMO_USERS: DemoUser[] = [
  { username: 'selam_bekele', name: 'Selam Bekele', avatarColor: 'teal', headline: 'Home barista & coffee ceremony enthusiast', bio: 'I brew, I roast small batches, and I post way too many coffee photos. Bole based.', location: 'Bole, Addis Ababa', accountType: 'PERSONAL', isLocal: true, idVerified: true, followers: 1840, likes: 640, expertiseTags: 'Coffee,Food' },
  { username: 'dawit_tesfaye', name: 'Dawit Tesfaye', avatarColor: 'green', headline: 'Travel writer · wandering Ethiopia one town at a time', bio: 'Guidebook author. 60+ towns crossed. Ask me about routes, buses and hidden viewpoints.', location: 'Kazanchis, Addis Ababa', accountType: 'PERSONAL', isLocal: true, verifiedLocal: true, idVerified: true, followers: 2310, likes: 880, expertiseTags: 'Transportation,Accommodation' },
  { username: 'hanna_girma', name: 'Hanna Girma', avatarColor: 'pink', headline: 'Fashion designer · habesha threads, modern cuts', bio: 'Handwoven cotton, modern silhouettes. Habesha kemis reimagined for the city.', location: 'Piassa, Addis Ababa', accountType: 'PERSONAL', followers: 1520, likes: 720 },
  { username: 'yonas_ab', name: 'Yonas Abebe', avatarColor: 'purple', headline: 'Software developer · fintech', bio: 'Building payment tools for small merchants. Coffee powered, deadline driven.', location: 'Bole, Addis Ababa', accountType: 'PERSONAL', followers: 940, likes: 310 },
  { username: 'meron_tadesse', name: 'Meron Tadesse', avatarColor: 'amber', headline: 'Food blogger · Taste of Addis', bio: 'Eating my way through the city so you do not have to guess. New spot every Friday.', location: 'Kazanchis, Addis Ababa', accountType: 'PERSONAL', isLocal: true, verifiedLocal: true, followers: 2650, likes: 1130, expertiseTags: 'Restaurants,Food,Markets' },
  { username: 'samuel_k', name: 'Samuel Kebede', avatarColor: 'blue', headline: 'Photographer · streets & light', bio: 'Street photography around Merkato and Piassa. Prints available on request.', location: 'Entoto, Addis Ababa', accountType: 'PERSONAL', followers: 1290, likes: 540 },
  { username: 'beti_alemu', name: 'Bethlehem Alemu', avatarColor: 'orange', headline: 'AAU student · campus life & budget hacks', bio: 'Management student. Street food, shared rides, and stretching every birr.', location: 'Sidist Kilo, Addis Ababa', accountType: 'PERSONAL', followers: 460, likes: 190 },
  { username: 'robel_a', name: 'Robel Assefa', avatarColor: 'red', headline: 'Fitness coach · morning bootcamps', bio: 'Bootcamps at Friendship park. Your body carries you far - train it well.', location: 'Gerji, Addis Ababa', accountType: 'PERSONAL', followers: 780, likes: 260 },
  { username: 'tigist_n', name: 'Tigist Negash', avatarColor: 'purple', headline: 'Tailor & small business owner', bio: 'Custom dresses, uniforms, repairs. Merkato Dubai Tera, inside lane 4.', location: 'Merkato, Addis Ababa', accountType: 'PERSONAL', isLocal: true, followers: 640, likes: 380, expertiseTags: 'Clothing,Textiles,Services' },
  { username: 'abenezer_h', name: 'Abenezer Haile', avatarColor: 'green', headline: 'Rideshare & delivery driver', bio: 'On the road 12 hours a day - I know every shortcut and every pothole.', location: 'Saris, Addis Ababa', accountType: 'PERSONAL', isLocal: true, followers: 350, likes: 140, expertiseTags: 'Transportation' },
  { username: 'liya_m', name: 'Liya Mengistu', avatarColor: 'teal', headline: 'Product designer · simple things for hard problems', bio: 'Designing mobile-first products. Old Airport side, occasionally mentoring juniors.', location: 'Old Airport, Addis Ababa', accountType: 'PERSONAL', idVerified: true, followers: 1100, likes: 420 },
  { username: 'sheba_coffee', name: 'Sheba Coffee Traders', avatarColor: 'blue', headline: 'Specialty Ethiopian coffee, exported with care since 2012', bio: 'Working directly with Guji and Yirgacheffe washing stations. Samples for roasters.', location: 'Bole, Addis Ababa', accountType: 'COMPANY', companyName: 'Sheba Coffee Traders', companyIndustry: 'Agriculture & Export', followers: 1980, likes: 300 },
  { username: 'rahel_s', name: 'Rahel Solomon', avatarColor: 'pink', headline: 'Resident doctor · health tips in plain language', bio: 'Long shifts, short coffee breaks. Busting health myths one post at a time.', location: 'Kirkos, Addis Ababa', accountType: 'PERSONAL', idVerified: true, followers: 1740, likes: 690 },
  { username: 'bereket_d', name: 'Bereket Desta', avatarColor: 'amber', headline: 'Musician · masinko meets synth', bio: 'Weekend gigs around Megenagna. New single dropping soon.', location: 'Megenagna, Addis Ababa', accountType: 'PERSONAL', followers: 830, likes: 350 },
  { username: 'mahi_worku', name: 'Mahlet Worku', avatarColor: 'red', headline: 'Makeup artist · bridal & events', bio: 'Soft glam for weddings and photo days. Bookings open a month ahead.', location: 'Bole Medhanialem, Addis Ababa', accountType: 'PERSONAL', followers: 1360, likes: 610 },
  { username: 'nati_t', name: 'Nati Tsegaye', avatarColor: 'blue', headline: 'Streetwear & hooper', bio: 'Sneaker resell, game-day threads, and honest court reviews around the city.', location: 'Ayat, Addis Ababa', accountType: 'PERSONAL', followers: 520, likes: 210 },
  { username: 'kidist_fikru', name: 'Kidist Fikru', avatarColor: 'amber', headline: 'Baker at Honey & Dough', bio: 'Small batch cakes, cookies and honey bread. CMC pickup or delivery.', location: 'CMC, Addis Ababa', accountType: 'PERSONAL', isLocal: true, verifiedLocal: true, followers: 990, likes: 470, expertiseTags: 'Food,Restaurants' },
  { username: 'addis_fresh', name: 'Addis Fresh Market', avatarColor: 'green', headline: 'Fresh produce delivered to your door', bio: 'Fruits, vegetables and dairy from the cooperative to your kitchen. Same-day delivery.', location: 'Merkato, Addis Ababa', accountType: 'COMPANY', companyName: 'Addis Fresh Market', companyIndustry: 'Grocery & Delivery', followers: 1210, likes: 280 },
  // ---------- International voices (visitors + remote pros) ----------
  { username: 'sarah_mitchell', name: 'Sarah Mitchell', avatarColor: 'purple', headline: 'Digital nomad · product designer, currently Addis', bio: 'Working from a different city every few months. Currently obsessed with Ethiopian coffee and the wifi at Bole co-working spots.', location: 'Portland, USA · now Addis Ababa', accountType: 'PERSONAL', idVerified: true, followers: 2140, likes: 920, expertiseTags: 'Design,Remote Work' },
  { username: 'james_carter', name: 'James Carter', avatarColor: 'blue', headline: 'Travel blogger · The Long Route', bio: '42 countries and counting. Writing honest guides for slow travelers. Ethiopia leg: 3 weeks in.', location: 'London, UK', accountType: 'PERSONAL', isLocal: true, idVerified: true, followers: 1890, likes: 780, expertiseTags: 'Travel,Transportation' },
  { username: 'lena_fischer', name: 'Lena Fischer', avatarColor: 'teal', headline: 'Documentary photographer · Berlin', bio: 'Chasing light and stories. Currently shooting a series on Ethiopian craft markets.', location: 'Berlin, Germany', accountType: 'PERSONAL', followers: 1450, likes: 660, expertiseTags: 'Photography,Art' },
  { username: 'marco_rossi', name: 'Marco Rossi', avatarColor: 'red', headline: 'Chef · exploring East African kitchens', bio: 'Ten years in Italian kitchens, now studying spice routes and injera. Food is the best passport.', location: 'Bologna, Italy', accountType: 'PERSONAL', followers: 1120, likes: 540, expertiseTags: 'Restaurants,Food' },
  { username: 'aisha_khan', name: 'Aisha Khan', avatarColor: 'amber', headline: 'Commodity trader · Dubai ↔ Addis', bio: 'Moving coffee, spices and textiles between the Gulf and East Africa. Trade is about trust.', location: 'Dubai, UAE', accountType: 'PERSONAL', isLocal: true, idVerified: true, followers: 1670, likes: 610, expertiseTags: 'Business,Import & Export' },
  { username: 'kenji_tanaka', name: 'Kenji Tanaka', avatarColor: 'green', headline: 'Backpacker · 6 months across Africa', bio: 'Overlanding Cairo to Cape Town with a 12kg bag. Ethiopia week 2: the highlands stole my heart.', location: 'Osaka, Japan', accountType: 'PERSONAL', followers: 860, likes: 390 },
  { username: 'chloe_dubois', name: 'Chloe Dubois', avatarColor: 'pink', headline: 'NGO volunteer · education programs', bio: 'Volunteering with a girls education initiative. Learning Amharic one mispronounced word at a time.', location: 'Lyon, France', accountType: 'PERSONAL', followers: 640, likes: 280 },
  { username: 'carlos_mendes', name: 'Carlos Mendes', avatarColor: 'orange', headline: 'Football coach · youth academies', bio: 'Coaching clinics around East Africa. The talent here is real - the passion is on another level.', location: 'São Paulo, Brazil', accountType: 'PERSONAL', followers: 980, likes: 420 },
]

export const DEMO_POSTS: DemoPost[] = [
  { u: 'kenji_tanaka', c: 'Camped at the crater rim last night - look how the moon looks at the camping site. Pitched the tent at 6pm, woke up to this and a million stars. Best free bed in Ethiopia.', img: '/seed-images/moon-camping.jpg' },
  { u: 'selam_bekele', c: 'Roasted my first batch of Yirgacheffe on the skillet this morning. Chocolate and citrus notes - the whole house smells like a cafe. Next batch I am trying Sidama.', img: '/seed-images/coffee-beans.jpg' },
  { u: 'meron_tadesse', c: 'New review: the shiro at that little spot behind Kadisco Hospital is unreal. 120 birr, comes with fresh injera and sides. Go before 1pm, it fills up fast.', img: '/seed-images/injera-platter.jpg' },
  { u: 'selam_bekele', c: 'Coffee ceremony at my place this Sunday, 3pm. Roasting on the pan, popcorn on the side, everyone welcome - bring a friend.', img: '/seed-images/coffee-ceremony.jpg' },
  { u: 'meron_tadesse', c: 'PSA: the fresh juice guys near Bole Medhanialem now do avocado-sprite mixes for 90 birr. Dangerous levels of good.', img: '/seed-images/avocado-juice.jpg' },
  { u: 'kidist_fikru', c: 'Honey bread is out of the oven. CMC pickup until 6pm, delivery for orders above 800 birr.', img: '/seed-images/honey-bread.jpg' },
  { u: 'abenezer_h', c: 'Fuel stations around Saris have shorter queues early morning. After 8am expect 20+ minutes. Plan your day.' },
  { u: 'dawit_tesfaye', c: 'Took the 6am bus to Bahir Dar. Smooth road, stopped at Debre Markos for lunch, arrived by 4. 1,800 birr. Way better than the night buses if you like scenery.' },
  { u: 'dawit_tesfaye', c: 'Hidden gem: Zengena Lake near Injibara. No resorts, no noise, just a perfect round crater lake and fish tibs at the village. Weekend trip from Addis is doable.', img: '/seed-images/crater-lake.jpg' },
  { u: 'yonas_ab', c: 'Our team is hiring two junior React developers. Remote-friendly, Addis office twice a week. Junior means junior - attitude over CV. DM me.' },
  { u: 'sheba_coffee', c: 'Harvest update: Guji lots are tasting exceptional this year. Washed process, 1,950 masl. Samples available for roasters - message us.' },
  { u: 'samuel_k', c: 'Merkato at 7am hits different. Light coming through the fabric stalls, everyone bargaining before breakfast. Shot a full roll.', img: '/seed-images/merkato-morning.jpg' },
  { u: 'hanna_girma', c: 'Finished a full habesha kemis in mint green with modern shoulders. The tilet weave took three weeks but worth every day. Ready for pickup Monday.', img: '/seed-images/habesha-dress.jpg' },
  { u: 'rahel_s', c: 'Reminder: malaria is still a thing in the lowlands. If you are heading to Gambella or Omo, take your prophylaxis and sleep under a net. Free advice from someone who sees the alternative.' },
  { u: 'beti_alemu', c: 'Student budget hack: four shared feris from Sidist Kilo to Piassa cost less than one delivery fee. Walk 10 minutes, save 60 birr, get your steps in.' },
  { u: 'robel_a', c: 'Bootcamp at Friendship park, Saturday 6:30am. Bring water and a mat. First session free - bring that friend who keeps postponing.' },
  { u: 'liya_m', c: 'Redesigning our onboarding and I keep coming back to one rule: if your aunt cannot use it on a small phone with 3G, it is not done.' },
  { u: 'bereket_d', c: 'Playing at Fendisha Friday night, 9pm. Masinko meets the synth pad. Come early, it gets packed.' },
  { u: 'tigist_n', c: 'Merkato price check: white cotton tilet per meter is up 15% since last month. Buy what you need early before the holidays push it higher.', img: '/seed-images/textiles.jpg' },
  { u: 'mahi_worku', c: 'Soft glam for a garden wedding tomorrow. The trick with our weather: set everything with a mist - humidity is the real enemy.' },
  { u: 'nati_t', c: 'Court review: the Ayat 45 meter public court got a new surface. Free before 9am, 50 birr per person after. Sneaker meetup there Sunday.', img: '/seed-images/sneakers.jpg' },
  { u: 'kidist_fikru', c: 'Testing a cardamom-spiced honey cake for the holiday season. Honest opinions needed - two tasting slots left this week.' },
  { u: 'addis_fresh', c: "Today's market basket: avocados 25 birr each, papaya 60/kg, fresh milk 95/liter. Order by 9pm for morning delivery.", img: '/seed-images/fresh-produce.jpg' },
  { u: 'dawit_tesfaye', c: 'Simien mountains in October = clear skies, baby geladas, and cold nights. Pack a real jacket, not a hoodie. The ridges past Sona are worth the detour.' },
  { u: 'meron_tadesse', c: 'Controversial: the best tibs in Addis is NOT in a restaurant. It is the late-night roadside grill near Megenagna 26. Charcoal, rosemary, no menu. 400 birr.' },
  { u: 'selam_bekele', c: 'The imported beans trend is cool but can we talk about how our own Guji naturals beat most of them? Drink local, friends.' },
  { u: 'yonas_ab', c: 'Power was out in Bole for 6 hours today. My laptop survived on the power bank and I finished the sprint. Small wins.' },
  { u: 'hanna_girma', c: 'Looking for an embroidery machine operator, 2 years experience preferred. Piassa workshop, fair pay, tea included. Message me.' },
  { u: 'rahel_s', c: "Water reminder this season: if your building's tank looks questionable, boil for real - a rolling boil, not just warm. Typhoid cases are climbing." },
  { u: 'samuel_k', c: 'Golden hour at Entoto is 6:10pm sharp this week. The eucalyptus backlights like gold thread. Free location tip for the photographers out there.', img: '/seed-images/entoto-view.jpg' },
  { u: 'beti_alemu', c: 'Library hack: the main library opens 8am and the reading room fills by 8:20 during exams. Set two alarms.' },
  { u: 'abenezer_h', c: 'Riders: avoid Ring Road eastbound near Gotera after 5pm - a morning accident has traffic crawling. Take the underpass route.' },
  { u: 'liya_m', c: 'Mentorship offer: 4 slots for junior designers building portfolios. We review one project per week, honest feedback only. Comment or DM.' },
  { u: 'sheba_coffee', c: 'Cupping open day at our Bole lab this Saturday, 10am. Free for cafe owners and home roasters. Taste 12 single origins side by side.' },
  { u: 'tigist_n', c: 'Wedding season is coming. Book your fittings NOW - last minute orders pay rush fees and stress fees.' },
  { u: 'nati_t', c: 'Anyone else think the new sports complex membership is worth 2,500/month? Courts, gym, pool. Genuinely asking before I commit.' },
  { u: 'mahi_worku', c: "Before/after from Saturday's bridal session. Skin prep is 80% of the job - moisturize, people!" },
  { u: 'robel_a', c: "Rest day is not laziness, it is training. Your muscles grow on the couch, not in the gym. Two rest days minimum, coach's orders." },
  { u: 'meron_tadesse', c: 'The food street near the stadium is now open till midnight on weekends. The late-night grills are elite budget food. Bring small notes.' },
  { u: 'dawit_tesfaye', c: 'Bus tip: buy Harar tickets at the station a day ahead, not the same morning. The 11am deluxe fills by 9. 2,200 birr, worth the AC.' },
  { u: 'bereket_d', c: 'Studio night. New track blends azmari rhythm with a slow synth build. Ethiopian sound does not need permission from anyone.' },
  { u: 'addis_fresh', c: 'New stock: Sidama honey, 700ml jars, 1,450 birr. From the woreda cooperative straight to your table. Limited this week.', img: '/seed-images/local-honey.jpg' },
  { u: 'rahel_s', c: 'Shift change thoughts: walking between Kirkos and the hospital in the rain at 11pm is not a health system, it is cardio.' },
  { u: 'kidist_fikru', c: "Recipe tip for home bakers: our tap water's chlorine kills yeast. Filter it or let it sit overnight and your dough will finally rise." },
  { u: 'samuel_k', c: 'Print sale: 20x30 street series prints, framed, 2,800 birr until Sunday. Piassa studio, come see them in person.' },
  { u: 'liya_m', c: 'Traffic app idea nobody will build: crowdsourced feris queue lengths. I would use it every single morning.' },
  { u: 'beti_alemu', c: 'A group of us split a ride to Bishoftu for the weekend, 900 each round trip. Crater lakes and hot springs for the price of two shishas.' },
  { u: 'yonas_ab', c: 'Fintech folks: local payment gateways just opened sandbox access. Weekend hackathon material right there.' },
  { u: 'tigist_n', c: 'Repair day at the shop - 12 items and counting. Fix your clothes, people, not everything deserves the bin.' },
  { u: 'hanna_girma', c: 'The netela restock arrived. Pure shema cotton, hand-fringed, four colors. 1,200 birr each and they disappear fast.' },
  { u: 'nati_t', c: 'Premier league derby watch party at the court Saturday. Projector, popcorn, small entry fee for the generator. Kickoff 4pm.' },
  { u: 'selam_bekele', c: "Grind size PSA for the moka pot users: if your coffee tastes bitter and angry, go coarser. You are extracting your patience, not flavor." },
  { u: 'abenezer_h', c: 'Delivery riders, respect the rain rules: plastic cover for the phone bag, spare mask, and never brake hard on painted lines. They are ice when wet.' },
  { u: 'mahi_worku', c: 'Booking December weddings already. The good makeup artists will be gone by November - plan accordingly.' },
  { u: 'meron_tadesse', c: 'The local version of fast food is 1,000x better: a clean gemuten at 250 birr with homemade awaze beats any burger chain. Fight me.' },
  { u: 'dawit_tesfaye', c: 'Five years writing about this country and I still find new viewpoints. This week: the rock church nobody talks about outside Adadi Mariam. Go on a weekday and have it to yourself.' },
  // ---------- v284 "more posts on the feed" batch ----------
  { u: 'tigist_n', c: 'Spice intel from Dubai Tera this morning: berbere powder 420/kg, mitmita 780/kg, korerima 350/kg. The berbere is up 40 birr since last month - buy now, the holiday curve only goes one way.', img: '/seed-images/berbere-spices.jpg' },
  { u: 'meron_tadesse', c: 'Kitfo price check across four spots: Kazanchis 850, Piassa 700, Bole 950, Merkato back lanes 550 for the SAME quality. The Merkato lane grinds their own mitmita. My full table is coming Friday.' },
  { u: 'beti_alemu', c: 'Textbook resale season: management 3rd year sets go 400-900 used depending on the margin notes. The copy shop near campus does spiral binding for 120 - cheaper than any reprint.' },
  { u: 'abenezer_h', c: 'Delivery fare snapshot for riders: Bole to CMC runs 190-240 across the apps right now, same route. Surge maps are NOT the same across platforms - check two before you accept.' },
  { u: 'samuel_k', c: 'Print shop pricing for the street series: matte A3 runs 180/copy at Piassa, 240 near Bole. Same paper. Walk the extra two streets, frame budget thanks you later.', img: '/seed-images/merkato-morning.jpg' },
  { u: 'addis_fresh', c: 'Wholesale drop this week: onions down to 38/kg at Shola gate (was 52), tomatoes steady 45, potatoes 30. The onion curve broke when the new harvest hit - stock up.' },
  { u: 'rahel_s', c: 'Pharmacy price comparison from my walk home: the same paracetamol brand runs 45 to 80 birr depending on the shelf. Generic equivalents run 15-25 and the active ingredient is identical. Ask for the generic name, not the brand.' },
  { u: 'sheba_coffee', c: 'Export desk note: Guji washed lots moved from $4.10 to $4.35/lb FOB this month. Roasters, lock your contracts before the harvest peak - the curve says the ceiling is not in yet.', img: '/seed-images/coffee-beans.jpg' },
  { u: 'yonas_ab', c: 'Laptop repair sanity check from three shops: RAM upgrade quotes ranged 2,800 to 4,500 for the same 8GB stick. The part retails at 2,100. Ask for the quote split into parts + labor and watch item one shrink.' },
  { u: 'hanna_girma', c: 'Wholesale fabric run: shema cotton per meter is 210 at the Dubai Tera wholesalers, 260 at the retail rows one lane over. Ten meters minimum for the wholesale desk - go with a friend and split.' },
  { u: 'kidist_fikru', c: 'Cake order math for the holiday season: a 1kg honey cake costs me 310 in butter and teff flour alone this year, up from 240. If your neighborhood baker raised prices, this is why - ingredients, not greed.', img: '/seed-images/honey-bread.jpg' },
  { u: 'nati_t', c: 'Sneaker arbitrage is REAL: the same court shoe runs 4,200 at Ayat resell rows and 5,600 at the mall stores. Checked five models this weekend - average gap 28%. Know your sizes and your spots.', img: '/seed-images/sneakers.jpg' },
  { u: 'dawit_tesfaye', c: 'Bahir Dar lodging spread for the holiday week: lakeside resorts quote 3,500/night, family guesthouses two streets inland run 900-1,200 with the same lake breakfast. Book the inland one, walk to the shore.' },
  { u: 'liya_m', c: 'Coworking day-pass survey for the designers asking: Bole spaces charge 250-400/day, two offer a weekly rate that works out to 150/day. The wifi speed difference between them? Bigger than the price difference.' },
  // ---------- International voices ----------
  { u: 'sarah_mitchell', c: 'Week 3 working from Addis: morning buna ceremony with my landlord, then three hours of deep work from a cafe in Bole. The internet is better than Bali, the coffee is not even a competition.' },
  { u: 'james_carter', c: 'Honest guide update: the Addis-Bahir Dar bus is genuinely one of the best value rides in Africa. 1,800 birr for 11 hours of Blue Nile gorge views. Read the full route guide on my blog tonight.' },
  { u: 'lena_fischer', c: 'Spent the morning in Merkato weaving alley. Three generations at one loom, thread flying at a speed my camera could barely catch. The craft here deserves a museum - and better export prices.' },
  { u: 'marco_rossi', c: 'Kitchen revelation: berbere and nduja have the same fermented-chili depth. Tonight I am folding mitmita into a ragù. Ethiopian-Italian fusion is not a trend, it is history on a plate.' },
  { u: 'aisha_khan', c: 'Dubai buyers keep asking about Guji naturals. To my Ethiopian partners: the specialty premium is real this season, keep your lots separated by washing station. Details pay.' },
  { u: 'kenji_tanaka', c: 'Overland day 38: crossed into Ethiopia from Kenya. Within one week I have seen geladas, eaten more injera than I can count, and been invited to two coffee ceremonies by strangers. Generosity level: maximum.' },
  { u: 'chloe_dubois', c: 'The girls in my class taught me five new Amharic words today and laughed at all five pronunciations. Worth it. Also: if anyone has beginner teaching materials in Amharic, I need them!' },
  { u: 'carlos_mendes', c: 'Ran a clinic in Addis this week - 40 kids, one ball, two hours of pure joy. If any local clubs want to partner on a youth tournament next month, my inbox is open.' },
  { u: 'sarah_mitchell', c: 'Nomad cost breakdown for Addis (monthly): cozy apartment 25,000 birr, food 8,000, transport 2,000, coworking 6,000. Roughly a third of my Portland burn rate, double the hospitality.' },
  { u: 'james_carter', c: 'Tourist trap check: the "castle tours" near Piassa quoted me 10x the local price. Walk two streets over and ask at the family-run guesthouse instead. Same castle, honest fare, better stories.' },
  { u: 'kenji_tanaka', c: 'The minibus taxi system terrified me on day one. Today I hand exact change and yell my destination like a local. Small victories. Also learned the hard way: rush hour is a contact sport.', img: '/seed-images/minibus-taxi.jpg' },
  { u: 'lena_fischer', c: 'Photo dump coming this weekend: Entoto at dawn, the Merkato spice quarter, and a weaver named Almaz who posed like she had done this her whole life. Because she has.' },
  { u: 'marco_rossi', c: 'Asked Meron where she eats and she said "somewhere you cannot pronounce." She was right and it was the best kitfo of my life. Follow the locals, not the reviews.' },
  { u: 'aisha_khan', c: 'Shipping note for small exporters: consolidated air freight from ADD to DXB is 30% cheaper if you book before the 25th. Two pallet spaces left in my consignment - message me.' },
  { u: 'chloe_dubois', c: 'Rainy season lesson from the volunteers who came before me: waterproof shoes, not cute shoes. The streets of Sidist Kilo do not care about your aesthetic.' },
  { u: 'carlos_mendes', c: 'Watched the local premier league derby today. The noise, the drums, the passion - reminds me of Estádio do Maracanã in the 90s. Football language is universal.' },
  { u: 'sarah_mitchell', c: 'Design critique nobody asked for: the new ride-hailing apps here are cleaner than most European ones. Ethiopia builds brilliant things quietly.' },
  { u: 'james_carter', c: 'Three weeks into Ethiopia and my notes app has 47 drafts. Simien mountains booked for next week - any tips for the Sona ridge route, send them my way.' },
  // ---------- v284 international batch ----------
  { u: 'aisha_khan', c: 'Freight desk: ADD to DXB air rates softened 8% this month - consolidations from 3.40/kg. Sea consols still crawl but the air premium narrowed. Small exporters, this is your window.', img: '/seed-images/berbere-spices.jpg' },
  { u: 'sarah_mitchell', c: 'Visitor cost intel: tourist SIM packages run 300-1,000 birr for the same data depending on the kiosk. The official store at Bole airport is NOT the cheapest - the mall carrier shops beat it by 40%. Activated in 10 minutes.' },
  { u: 'james_carter', c: 'Bus fare ledger from this route: Addis-Bahir Dar 1,800, Bahir Dar-Gondar 650, Gondar-Simien gate 900 shared. The deluxe surcharge is worth it ONLY on the gorge leg. Full breakdown on the blog tonight.' },
  { u: 'kenji_tanaka', c: 'Street food price log, week two: sambusa 15-25, firfir plate 90-150, roadside tea 10 everywhere EXCEPT Entoto road where it was 20 with a view. Cheap country, expensive viewpoints.', img: '/seed-images/injera-platter.jpg' },
  { u: 'lena_fischer', c: 'Craft price notes for the gallery back home: hand-thrown pottery runs 400-900 in Merkato and the SAME pieces tag 45+ euros in Berlin shops. The weavers deserve the margin - I am connecting two cooperatives with buyers this month.', img: '/seed-images/textiles.jpg' },
  { u: 'marco_rossi', c: 'Spice quarter economics: a restaurant-grade berbere supply costs 60% less per kilo when you buy the 5kg wholesale bag versus the retail half-kilo. Split a bag with another kitchen and you both eat cheaper. Math is flavor.', img: '/seed-images/berbere-spices.jpg' },
]

// Short realistic replies cycled across seeded posts
export const DEMO_COMMENTS: { u: string; c: string }[] = [
  { u: 'beti_alemu', c: 'Location? Need this in my life.' },
  { u: 'yonas_ab', c: 'Tried it last week - can confirm.' },
  { u: 'mahi_worku', c: 'Thanks for sharing, saving this.' },
  { u: 'samuel_k', c: 'DMed you about the details.' },
  { u: 'robel_a', c: 'This is the content I am here for.' },
  { u: 'liya_m', c: 'Adding it to my weekend list.' },
  { u: 'tigist_n', c: 'Facts. Been saying this for months.' },
  { u: 'nati_t', c: 'Wait really? Gotta try it.' },
  { u: 'rahel_s', c: 'Great tip, thank you.' },
  { u: 'addis_fresh', c: 'We are going this weekend then.' },
  { u: 'hanna_girma', c: 'Been there twice, no regrets.' },
  { u: 'abenezer_h', c: 'Heads up, the price went up slightly.' },
  { u: 'kidist_fikru', c: 'Screenshot taken. Booking soon.' },
  { u: 'meron_tadesse', c: 'Solid advice as always.' },
  { u: 'dawit_tesfaye', c: 'The last line is too true.' },
  { u: 'selam_bekele', c: 'Count me in for the next one.' },
  { u: 'bereket_d', c: 'Needed this today, thank you.' },
  { u: 'sheba_coffee', c: 'Sharing with the group chat.' },
  { u: 'rahel_s', c: 'Bookmarked for the holidays.' },
  { u: 'beti_alemu', c: 'Who else saw this late like me?' },
  { u: 'samuel_k', c: 'The photos you take there are unreal.' },
  { u: 'yonas_ab', c: 'Legend behavior, as usual.' },
  { u: 'mahi_worku', c: 'Can confirm, worth every birr.' },
  { u: 'robel_a', c: 'Bring the whole crew next time.' },
  { u: 'sarah_mitchell', c: 'As a visitor - this is exactly the kind of tip I needed, thank you!' },
  { u: 'james_carter', c: 'Adding this to my route notes immediately.' },
  { u: 'kenji_tanaka', c: 'Experienced this today. Can confirm it is true.' },
  { u: 'marco_rossi', c: 'This is why I follow locals, not guidebooks.' },
  { u: 'lena_fischer', c: 'Beautiful. Saving this one.' },
]

// Accepted connections between demo accounts (indices into DEMO_USERS).
// 0-17 are the local Addis accounts, 18-25 the international voices.
export const DEMO_CONNECTION_PAIRS: [number, number][] = [
  [0, 4], [1, 9], [2, 17], [3, 10], [4, 17], [5, 12], [6, 15], [7, 13],
  [8, 9], [11, 16], [1, 5], [2, 13], [3, 7], [14, 16],
  [1, 19], [0, 22], [4, 21], [5, 20], [10, 18], [2, 24], [7, 25],
  [11, 23], [9, 22], [17, 25], [18, 19], [20, 23],
]

// Likes per post (cycled): how many demo users liked post i
export const LIKE_PATTERN = [3, 8, 5, 12, 2, 9, 6, 14, 4, 10, 7, 1, 11, 5, 13, 8, 3, 9, 6, 12, 4, 7, 2, 10, 8, 5, 9, 13, 3, 6, 11, 1, 7, 12, 4, 9, 5, 10, 2, 8, 6, 14, 3, 7, 4, 11, 9, 5, 8, 12, 6, 3, 10, 7, 9]

// ============================================================
// v284 SEEDED BOUNTIES for the LINK TAB ("add more post on the feed
// and link"). The board used to boot empty except for whatever real
// users / probes posted - first visitors saw a bare swipe deck. These
// 16 bounties ride the SAME demo wipe: every poster and claimer is a
// demo account, mode=cleanup removes them with everything else.
// Tiers follow the platform rate cards (Hunter under $15, Helper
// $15-30, Scout $30+ - tierOf() derives from the USD-normalized
// amount), asks cover MONEY / BUSINESS / RESEARCH, currencies cover
// the picker list. A few quests carry no deadline and a few carry one
// claim, so the deck looks lived-in without faking activity.
// ============================================================

export interface DemoQuest {
  u: string // poster username (must exist in DEMO_USERS)
  title: string
  details?: string
  location: string
  deadlineText?: string // '' = no fixed deadline (v245 optional)
  bounty: number
  currency?: string // default USD (BOUNTY_CURRENCY_DEFAULT)
  asks?: string // comma list from QUEST_ASK_TYPES, default 'MONEY'
  contact: string
  claimBy?: string // ONE demo claimer username (not the poster)
}

export const DEMO_QUESTS: DemoQuest[] = [
  // ---- Hunter lane (under $15) ----
  { u: 'meron_tadesse', title: 'Shelf prices for 10 cooking items at Merkato Dubai Tera', details: 'Photo of each shelf tag with the shop name visible. One afternoon of walking, same-week payment. My Friday review needs real numbers, not guesses.', location: 'Merkato, Addis Ababa', deadlineText: 'This Friday', bounty: 500, currency: 'ETB', contact: '@meront (Telegram)', claimBy: 'beti_alemu' },
  { u: 'sheba_coffee', title: 'Collect roasted-bean menu prices from 12 Bole cafes', details: 'For each cafe: price per 250g bag, grind options, origin listed. A photo of the menu or shelf tag is enough.', location: 'Bole, Addis Ababa', deadlineText: '', bounty: 12, currency: 'USD', contact: 'samples@shebacoffee.example', claimBy: 'sarah_mitchell' },
  { u: 'beti_alemu', title: 'Campus textbook resale price list - Sidist Kilo', details: 'What used management and engineering year-books actually go for around campus. 10 titles minimum, condition noted.', location: 'Sidist Kilo, Addis Ababa', deadlineText: 'Sunday', bounty: 300, currency: 'ETB', asks: 'RESEARCH', contact: '@beti_a (Telegram)' },
  { u: 'nati_t', title: 'Sneaker price check: 5 court models, Ayat rows vs mall stores', details: 'Same model, both locations, photo of the tag each time. Resell rows against retail - I am settling a bet and writing a guide.', location: 'Ayat, Addis Ababa', deadlineText: '', bounty: 400, currency: 'ETB', contact: '+251 91 200 4455', claimBy: 'abenezer_h' },
  { u: 'liya_m', title: 'Coworking day-pass prices - 7 spaces between Bole and Old Airport', details: 'Day pass, weekly rate if published, and the wifi speed test result if they let you run one. Designers keep asking me - I want one honest table.', location: 'Bole, Addis Ababa', deadlineText: 'End of month', bounty: 10, currency: 'USD', asks: 'RESEARCH', contact: '@liyam (Telegram)' },
  { u: 'samuel_k', title: 'A3 print + frame quotes from 6 Piassa print shops', details: 'Matte and gloss per copy, frame add-on, turnaround days. Artists deserve the real spread, not the first quote.', location: 'Piassa, Addis Ababa', deadlineText: '', bounty: 350, currency: 'ETB', contact: 'prints@samuelk.example' },
  // ---- Helper lane ($15-30) ----
  { u: 'james_carter', title: 'Photograph and price 10 family guesthouses in Bahir Dar', details: 'Room photo, nightly rate for this season, breakfast included or not. The blog route guide links to honest beds only.', location: 'Bahir Dar', deadlineText: 'Next Tuesday', bounty: 25, currency: 'USD', contact: 'route@longroute.example', claimBy: 'dawit_tesfaye' },
  { u: 'rahel_s', title: 'Pharmacy price comparison - 8 common medicines, 4 Kirkos pharmacies', details: 'Generic name, strength, unit price per pharmacy. Anonymized into a plain-language post - no shop names published, just the spread.', location: 'Kirkos, Addis Ababa', deadlineText: '', bounty: 1200, currency: 'ETB', asks: 'MONEY,RESEARCH', contact: '@rahel_s (Telegram)' },
  { u: 'hanna_girma', title: 'Find wholesale shema cotton suppliers + price per meter', details: 'Minimum order, price breaks per 10m, weave types in stock. A real supplier contact beats ten window shoppers.', location: 'Merkato, Addis Ababa', deadlineText: 'This week', bounty: 900, currency: 'ETB', asks: 'BUSINESS', contact: '+251 91 445 7788', claimBy: 'tigist_n' },
  { u: 'lena_fischer', title: 'Document 6 craft workshops with maker prices (weaving, pottery)', details: 'The maker, the craft, what a piece costs at the workshop door versus the market stall. My Berlin gallery buys direct - fair margins need fair data.', location: 'Merkato, Addis Ababa', deadlineText: '', bounty: 22, currency: 'EUR', asks: 'RESEARCH', contact: '@lenaf (Telegram)', claimBy: 'samuel_k' },
  { u: 'addis_fresh', title: '5:30am wholesale produce prices at Shola market - one week of mornings', details: 'Onion, tomato, potato, banana per kg at gate opening, before the retail buyers arrive. One morning per item is fine, all five in one week.', location: 'Shola, Addis Ababa', deadlineText: '7 days', bounty: 800, currency: 'ETB', contact: 'orders@addisfresh.example', claimBy: 'abenezer_h' },
  // ---- Scout lane ($30+) ----
  { u: 'marco_rossi', title: 'Spice quarter deep dive: 20 spices, prices and stall photos', details: 'Retail half-kilo AND wholesale 5kg price for each, stall name, photos. My fusion menu costings and the story I write both need the real spread.', location: 'Merkato spice quarter, Addis Ababa', deadlineText: 'This month', bounty: 45, currency: 'USD', contact: '@marcor (Telegram)', claimBy: 'meron_tadesse' },
  { u: 'yonas_ab', title: 'Map mobile-money agent fees across 10 agents (Bole + Megenagna)', details: 'Cash-out fee tiers per agent, deposit fees if any, queue time at peak. Building a merchant tool - the fee map is the moat.', location: 'Bole, Addis Ababa', deadlineText: '', bounty: 35, currency: 'USD', asks: 'MONEY,RESEARCH', contact: 'fintech@yonas.example' },
  { u: 'chloe_dubois', title: 'School supply price survey - 6 shops, Sidist Kilo + Piassa', details: 'Exercise books, pens, backpacks, geometry sets - unit price per shop. Our NGO budget line is built on guesses; make it built on prices.', location: 'Sidist Kilo, Addis Ababa', deadlineText: 'Two weeks', bounty: 30, currency: 'GBP', asks: 'RESEARCH', contact: '@chloed (Telegram)', claimBy: 'beti_alemu' },
  { u: 'tigist_n', title: 'Find 3 sewing-machine repair shops + service price list', details: 'Brand coverage, service call price, common part prices. The right shop becomes my workshop partner - steady work for whoever finds them.', location: 'Merkato, Addis Ababa', deadlineText: '', bounty: 1500, currency: 'ETB', asks: 'MONEY,BUSINESS', contact: '+251 91 550 2334' },
  { u: 'aisha_khan', title: 'Freight forwarder quotes: ADD to DXB, 500kg air consignment', details: 'Three forwarders, rate per kg, clearance fees, timeline. I consolidate monthly - the best quote gets the standing contract.', location: 'Bole, Addis Ababa', deadlineText: '10 days', bounty: 220, currency: 'AED', contact: 'trade@aishak.example' },
]
