import type { Db, Profile } from "./types";

const photo = (id: string) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=900&q=80`;

interface SeedProfileSpec {
  id: string;
  name: string;
  age: number;
  photoId: string;
  bio: string;
  affiliation: string;
  interests: string[];
  /** Profiles that have already liked the current user (server-side only). */
  likedYou?: boolean;
}

/**
 * 32 deterministic mock profiles. The 12 marked `likedYou: true` have already
 * liked the current user — this flag lives strictly on the server and is
 * stripped from every client-facing payload.
 */
const SEED_PROFILES: SeedProfileSpec[] = [
  { id: "p01", name: "Maya", age: 23, photoId: "photo-1494790108377-be9c29b29330", bio: "Matcha enthusiast who will absolutely judge your playlist. Ask me about my cat, Bento.", affiliation: "NYU '26", interests: ["Matcha", "Vinyl", "Film Photography", "Cats"], likedYou: true },
  { id: "p02", name: "Jordan", age: 25, photoId: "photo-1507003211169-0a1dd7228f2d", bio: "Weekend boulderer, weekday barista. I make a flat white that will change your life.", affiliation: "Brooklyn, NY", interests: ["Bouldering", "Coffee", "R&B", "Hiking"], likedYou: true },
  { id: "p03", name: "Sofia", age: 22, photoId: "photo-1534528741775-53994a69daeb", bio: "Design student obsessed with brutalist architecture and 2am studio visits.", affiliation: "Parsons '25", interests: ["Design", "Architecture", "Thrifting", "Espresso"], likedYou: true },
  { id: "p04", name: "Devon", age: 27, photoId: "photo-1531427186611-ecfd6d936c79", bio: "Vinyl collector with a weakness for late-night ramen. Sun's Out, Records Out.", affiliation: "Queens, NY", interests: ["Vinyl", "Ramen", "Cycling", "Jazz"], likedYou: true },
  { id: "p05", name: "Priya", age: 24, photoId: "photo-1531123897727-8f129e1688ce", bio: "Med student by day, pottery wheel gremlin by night. I will make you a lopsided mug.", affiliation: "Columbia '25", interests: ["Pottery", "Baking", "Medical Drama", "Yoga"], likedYou: true },
  { id: "p06", name: "Marcus", age: 26, photoId: "photo-1506794778202-cad84cf45f1d", bio: "Rec league basketball legend (in my own mind). Hot sauce collector, 40 bottles and counting.", affiliation: "Bronx, NY", interests: ["Basketball", "Hot Sauce", "Sneakers", "Podcasts"], likedYou: true },
  { id: "p07", name: "Elena", age: 23, photoId: "photo-1517841905240-472988babdf9", bio: "Ballet-trained, comedy-obsessed. I can teach you to waltz or ruin a joke, your pick.", affiliation: "Fordham '25", interests: ["Comedy", "Dance", "Musicals", "Aperol Spritz"], likedYou: true },
  { id: "p08", name: "Theo", age: 28, photoId: "photo-1519085360753-af0119f7cbe7", bio: "Software engineer who touches grass regularly. Ultimate frisbee on Saturdays, sourdough on Sundays.", affiliation: "Jersey City, NJ", interests: ["Frisbee", "Sourdough", "Board Games", "Tech"] },
  { id: "p09", name: "Amara", age: 22, photoId: "photo-1531746020798-e6953c6e8e04", bio: "Film photography and farmers markets. If you know a good bagel spot, that's basically a first date.", affiliation: "Hunter College '26", interests: ["Film Photography", "Farmers Markets", "Poetry", "Swimming"] },
  { id: "p10", name: "Leo", age: 24, photoId: "photo-1539571696357-5a69c17a67c6", bio: "Guitar in one hand, burrito in the other. Looking for someone to lose at pool with.", affiliation: "Williamsburg, BK", interests: ["Guitar", "Pool", "Tacos", "Skating"] },
  { id: "p11", name: "Naomi", age: 25, photoId: "photo-1487412720507-e7ab37603c6f", bio: "ER nurse running on adrenaline and iced lattes. I do trivia. I do not lose trivia.", affiliation: "Manhattan, NY", interests: ["Trivia", "True Crime", "Running", "Iced Lattes"], likedYou: true },
  { id: "p12", name: "Ravi", age: 27, photoId: "photo-1492562080023-ab3db95bfbce", bio: "Chef by trade, food-cart connoisseur by calling. Will travel three boroughs for good dumplings.", affiliation: "Astoria, Queens", interests: ["Cooking", "Dumplings", "Boxing", "Anime"] },
  { id: "p13", name: "Isla", age: 21, photoId: "photo-1508214751196-bcfd4ca60f91", bio: "Sophomore with a rooftop garden and strong opinions about oat milk. Plant parenthood level: expert.", affiliation: "NYU '27", interests: ["Gardening", "Oat Milk", "Watercolors", "Flea Markets"] },
  { id: "p14", name: "Owen", age: 26, photoId: "photo-1547425260-76bcadfb4f2c", bio: "Marathoner chasing a sub-3. Also chasing the best breakfast sandwich in the city. Both are hard.", affiliation: "Park Slope, BK", interests: ["Running", "Breakfast Sandwiches", "Podcasts", "Chess"] },
  { id: "p15", name: "Zara", age: 24, photoId: "photo-1544005313-94ddf0286df2", bio: "Fashion merchandiser who thrifts 90% of her wardrobe. Karaoke night is a personality trait.", affiliation: "FIT '24", interests: ["Thrifting", "Karaoke", "Runway", "Y2K Nostalgia"] },
  { id: "p16", name: "Caleb", age: 29, photoId: "photo-1560250097-0b93528c311a", bio: "Finance guy who escapes to the Catskills every chance he gets. Fly fishing > meetings.", affiliation: "FiDi, Manhattan", interests: ["Fly Fishing", "Hiking", "Whiskey", "Stoicism"] },
  { id: "p17", name: "Lucia", age: 23, photoId: "photo-1580489944761-15a19d654956", bio: "Bilingual bookworm running a silent book club with 200 members. Yes, we actually stay silent.", affiliation: "Brooklyn College '25", interests: ["Books", "Book Clubs", "Chai", "Museums"] },
  { id: "p18", name: "Ethan", age: 25, photoId: "photo-1552058544-f2b08422138a", bio: "Part-time DJ, full-time gym rat. My sets go hard and my protein shakes go down smooth.", affiliation: "Bushwick, BK", interests: ["DJing", "Gym", "Techno", "Meal Prep"] },
  { id: "p19", name: "Hana", age: 22, photoId: "photo-1573496359142-b8d87734a5a2", bio: "Korean food devotee and language learner on round four of Duolingo. My kimchi jjigae slaps.", affiliation: "Stony Brook '25", interests: ["Korean Food", "Languages", "K-Dramas", "Climbing"] },
  { id: "p20", name: "Andres", age: 28, photoId: "photo-1633332755192-727a05c4013d", bio: "Salsa dancer with two left feet two years ago — now I teach beginners. Growth is real.", affiliation: "Washington Heights", interests: ["Salsa", "Cooking", "Soccer", "Dominoes"] },
  { id: "p21", name: "Freya", age: 26, photoId: "photo-1438761681033-6461ffad8d80", bio: "Copywriter, cat mom, candle hoarder. I'll out-quote you at any office party.", affiliation: "Greenpoint, BK", interests: ["Writing", "Cats", "Candles", "Crossword"] },
  { id: "p22", name: "Kwame", age: 24, photoId: "photo-1521119989659-a83eee488004", bio: "Hooper, sneakerhead, and the undefeated Connect Four champion of my building's rooftop.", affiliation: "Harlem, NY", interests: ["Basketball", "Sneakers", "Connect Four", "Hip Hop"] },
  { id: "p23", name: "Mei", age: 23, photoId: "photo-1529626455594-4ff0802cfb7e", bio: "Biochem PhD student unwinding with pottery and punk rock. Yes, both. Sterile lab, loud music.", affiliation: "Cornell '27", interests: ["Pottery", "Punk Rock", "Science", "Bouldering"] },
  { id: "p24", name: "Jonah", age: 27, photoId: "photo-1472099645785-5658abf4ff4e", bio: "Woodworker making cutting boards nobody asked for. Campfire cooking is my love language.", affiliation: "Beacon, NY", interests: ["Woodworking", "Camping", "Craft Beer", "Grilling"] },
  { id: "p25", name: "Camille", age: 24, photoId: "photo-1502823403499-6ccfcf4fb453", bio: "Ballet flats, boxing gloves. I read one book a week and throw one mean right hook.", affiliation: "Soho, Manhattan", interests: ["Boxing", "Reading", "Ballet", "Oysters"] },
  { id: "p26", name: "Nikolai", age: 29, photoId: "photo-1522556189639-b150ed9c4330", bio: "Chess hustler from Union Square, data analyst by day. I'll teach you the Sicilian Defense.", affiliation: "East Village, NY", interests: ["Chess", "Data", "Espresso", "Cycling"] },
  { id: "p27", name: "Ines", age: 22, photoId: "photo-1520813792240-56fc4a3765a7", bio: "Marine bio undergrad saving up for dive school. The ocean is the whole personality, sorry.", affiliation: "Staten Island, NY", interests: ["Diving", "Ocean", "Surfing", "Seafood"] },
  { id: "p28", name: "Tobias", age: 26, photoId: "photo-1519345182560-3f2917c77afa", bio: "Indie game dev with strong opinions about ergonomics and weak opinions about dinner plans.", affiliation: "Murray Hill, NY", interests: ["Game Dev", "Retro Games", "Ramen", "Mech Keyboards"], likedYou: true },
  { id: "p29", name: "Aaliyah", age: 25, photoId: "photo-1573140247632-f8fd74997d5c", bio: "Event planner — I know every rooftop in this city and which ones have decent bathrooms.", affiliation: "Long Island City", interests: ["Events", "Rooftops", "Salsa", "Wine"], likedYou: true },
  { id: "p30", name: "Sebastián", age: 27, photoId: "photo-1502685104226-ee32379fefbe", bio: "Sous chef turned cyclist. My rest days involve farmers markets and overpriced olive oil.", affiliation: "Red Hook, BK", interests: ["Cycling", "Farmers Markets", "Olive Oil", "Wine"] },
  { id: "p31", name: "Noor", age: 24, photoId: "photo-1554151228-14d9def656e4", bio: "Law student who relaxes by doing crosswords in pen. Compliment my annotated library.", affiliation: "Cardozo '26", interests: ["Crosswords", "Law", "Chai", "Long Walks"], likedYou: true },
  { id: "p32", name: "Rowan", age: 28, photoId: "photo-1552374196-c4e7ffc6e126", bio: "Photographer with a film-only policy and a dog named Waffles. Waffles says hi.", affiliation: "Chinatown, NY", interests: ["Photography", "Dogs", "Hiking", "Stand-Up"], likedYou: true },
];

export function createSeedDb(): Db {
  const profiles: Profile[] = SEED_PROFILES.map(({ likedYou, photoId, ...spec }) => ({
    ...spec,
    photo: photo(photoId),
    hasLikedCurrentUser: likedYou ?? false,
  }));

  return {
    currentUser: {
      id: "user_0",
      name: "Alex",
      age: 24,
      photo: photo("photo-1500648767791-00dcc994a43e"),
      bio: "Coffee-fueled product nerd. Weekend bouldering, weeknight playlists. Send me your go-to karaoke song.",
      affiliation: "NYU '26",
      interests: ["Bouldering", "Playlists", "Coffee", "Photography"],
    },
    profiles,
    swipes: [],
    matches: [],
  };
}
