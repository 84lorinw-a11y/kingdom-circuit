"use strict";

console.info("Kingdom Circuit production multipage build loaded");
const BASE = "/";
const LIVE_EVENTS_URL = `${BASE}events.json`;
const LIVE_ARTISTS_URL = `${BASE}config/artists.json`;
const SITE_BUILD = "production-v4-indie-tribe-dedupe";
const SUPPLEMENTAL_EVENTS_URL = `${BASE}supplemental-events.json?v=2`;
const RUN_STATUS_URL = `${BASE}run-status.json`;
const FALLBACK_EVENT_IMAGE = `${BASE}assets/event-fallback.webp`;
const ARTIST_SUBMISSION_ENDPOINT = "https://formspree.io/f/mljreawj";
const VERIFIED_ARTIST_IMAGE_ENDPOINT = "https://open.voidware.de/artist/";
let PLATFORM_ICON_SEQUENCE = 0;
const STATE_NAMES = {AL:"Alabama",AK:"Alaska",AZ:"Arizona",AR:"Arkansas",CA:"California",CO:"Colorado",CT:"Connecticut",DE:"Delaware",DC:"District of Columbia",FL:"Florida",GA:"Georgia",HI:"Hawaii",ID:"Idaho",IL:"Illinois",IN:"Indiana",IA:"Iowa",KS:"Kansas",KY:"Kentucky",LA:"Louisiana",ME:"Maine",MD:"Maryland",MA:"Massachusetts",MI:"Michigan",MN:"Minnesota",MS:"Mississippi",MO:"Missouri",MT:"Montana",NE:"Nebraska",NV:"Nevada",NH:"New Hampshire",NJ:"New Jersey",NM:"New Mexico",NY:"New York",NC:"North Carolina",ND:"North Dakota",OH:"Ohio",OK:"Oklahoma",OR:"Oregon",PA:"Pennsylvania",RI:"Rhode Island",SC:"South Carolina",SD:"South Dakota",TN:"Tennessee",TX:"Texas",UT:"Utah",VT:"Vermont",VA:"Virginia",WA:"Washington",WV:"West Virginia",WI:"Wisconsin",WY:"Wyoming",PR:"Puerto Rico",AB:"Alberta",BC:"British Columbia",MB:"Manitoba",NB:"New Brunswick",NL:"Newfoundland and Labrador",NS:"Nova Scotia",NT:"Northwest Territories",NU:"Nunavut",ON:"Ontario",PE:"Prince Edward Island",QC:"Quebec",SK:"Saskatchewan",YT:"Yukon"};
const CANADIAN_CODES = ["AB", "BC", "MB", "NB", "NL", "NS", "NT", "NU", "ON", "PE", "QC", "SK", "YT"];
// Artist source registry imported from Book4.xlsx. Only rows marked Verified are enriched.
const ARTIST_ROSTER_ORDER = [
  "Lecrae",
  "Hulvey",
  "KB",
  "Caleb Gordon",
  "Andy Mineo",
  "nobigdyl.",
  "1K Phew",
  "Miles Minnick",
  "Jon Keith",
  "Tedashii",
  "Trip Lee",
  "FLAME",
  "Scootie Wop",
  "Aaron Cole",
  "WHATUPRG",
  "Anike",
  "Limoblaze",
  "Jackie Hill Perry",
  "Social Club Misfits",
  "Steven Malcolm",
  "GAWVI",
  "EGR",
  "Mike Malagies",
  "Fern",
  "Marty",
  "BrvndonP",
  "Skema Boy",
  "Zauntee",
  "Bizzle",
  "Derek Minor",
  "Canon",
  "Parris Chariz",
  "Aklesso",
  "Tommy Zuko",
  "Sevin",
  "Da' T.R.U.T.H.",
  "Wordsplayed",
  "Forrest Frank",
  "indie tribe.",
  "Brenno",
  "Shepherd",
  "Kai Uriah",
  "Hyper Fenton",
  "Brea Miles",
  "Issac Mansfield",
  "Tylan1k",
  "Jabari Heavens",
  "Rhema Soul",
  "Shonlock",
  "Viktory",
  "T-Bone",
  "Bishop Freeze",
  "808 BEEZY",
  "Mike Teezy",
  "Porsha Love",
  "Nicky Gracious",
  "ASAP Preach",
  "Kijan Boone",
  "Don Ready",
  "Y Shadey",
  "Dante' Pride",
  "Rare of Breed",
  "Brother Bo",
  "Tommy Chapa",
  "B. Cody Shields",
  "Santana Rose",
  "DJ Winn",
  "REDEEMED",
  "Rua Young",
  "Kurtis Hoppie",
  "Nu Tone",
  "Holy Gabbana",
  "Christopher Syncere",
  "K-SEE",
  "Gospel Gangstaz",
  "Wuhsahbee",
  "Kelo",
  "DKG Kie",
  "Braille",
  "Canton Jones",
  "Jay-Way",
  "Stixx aka Conejo",
  "Ruslan",
  "J J L",
  "Priest Jones",
  "Corincris",
  "F’rael",
  "Sis N Lil Bro",
  "Kaboose",
  "TRU-SERVA",
  "VVS Big Rock",
  "Sway GTTB",
  "Kashh Kade",
  "RÆL The Artist",
  "JustChris",
  "Stovetop",
  "yumiya!",
  "Linga TheBoss",
  "Petrina DeLacey",
  "Queen Lee",
  "Biancallove",
  "Joz",
  "G.E.S.",
  "Yasmine Jinelle",
  "Lyric The Geenyus",
  "Afeni",
  "Alexus Snow",
  "Neisha Glow",
  "Deonte Hall",
  "Alex Jean",
  "gio.",
  "Torey D'Shaun",
  "GRITS",
  "NF",
  "Nic D",
  "Manafest",
  "Pastor Mike Jr.",
  "Nesk Only",
  "Futuristic",
  "Sondae",
  "Dee-1",
  "Kieran the Light",
  "Childlike CiCi",
  "Yung Kriss",
  "Eluzai",
  "tylerhateslife",
  "Gavin the HotRod",
  "S.B.G.",
  "Aha Gazelle",
  "LaNell Grant",
  "Mogli the Iceburg",
  "EmanuelDaProphet",
  "Reece Lache'",
  "Datin",
  "Aasha Marie",
  "DJ Mykael V",
  "Heesun Lee",
  "Ryan Trey",
  "Jered Sanders",
  "Toschii",
  "Eli Montanna",
  "JWoodz",
  "Kaden Jordan",
  "JIMMY ROCK",
  "CJ Emulous",
  "NXTMIKE",
  "CHVRCH562",
  "Mission",
  "BigBreeze",
  "C4 Crotona",
  "Nathan Davis Jr.",
  "MAYIA",
  "Trendsetter Sense",
  "Monster Tarver",
  "Lul DreDay",
  "Brinson",
  "Alex Zurdo",
  "Key'ijah",
  "Tha inspiration",
  "NISSI SHALOM",
  "SteveUnordinary",
  "JJ Chosen",
  "Generation Recovery",
  "IFearGod",
  "Hy Chu",
  "Vennisay",
  "Scarlito Jr.",
  "J Reborn",
  "Dre Skywalker",
  "Gabriel Katon",
  "Red Tips",
  "Dell Mac",
  "Tommy Royale",
  "Ty Brasel",
  "J. Monty",
  "180MINDSET",
  "N!X",
  "D Riddick",
  "Howard Langford",
  "Lj the Messenger",
  "DEON",
  "Man Of FAITH",
  "Bobby Real Montgomery",
  "DJ Promote",
  "Eli Williams",
  "JBthaPreacher",
  "HeiressIrami",
  "GIOVANI",
  "aftrthght",
  "Rio 24k",
  "christrebel",
  "DaeShawn Forrest",
  "Kevi Morse",
  "Jamil",
  "Zenwi",
  "JAYLXN",
  "Nehemiah",
  "Wiff.P",
  "Dondrae",
  "H.U.R.T.",
  "Kenny Jenkins",
  "Xerogangg",
  "Dontae",
  "MikeySoChristian",
  "Arize",
  "Drew Ava",
  "Mike Servin",
  "KG Santiago",
  "Da Young Disciples",
  "B-Wade SBG",
  "Big Rev.",
  "L.O.G.",
  "KTMoney",
  "A.I. The Anomaly",
  "Selah the Corner",
  "Bumps INF",
  "Young Bro",
  "KJ-52",
  "Eshon Burgundy",
  "Sho Baraka",
  "Shai Linne",
  "Thi'sl",
  "Swoope",
  "George.Rose",
  "Xay Hill",
  "R-Swift",
  "Not Klyde",
  "404 Chew",
  "Bill B.",
  "G3rm 43",
  "GiNŌSKŌ",
  "I.A.N.",
  "IDEGO",
  "Megan Tossi",
  "mica",
  "Nat Lauren",
  "Peair",
  "Razzie",
  "Saint Jones",
  "Tay Stunna",
  "YakiTheKid",
  "Chris Caro",
  "EJ Swavv",
  "J.Solo",
  "Tds Cam",
  "Kham",
  "TuKool Tiff",
  "Tylynn",
  "De'Aris",
  "Will Kellum",
  "Jonah Daniel",
  "outr.cty",
  "B. Cooper",
  "YP aka Young Paul",
  "Untidld",
  "Kvng Flvcko",
  "Adriel Cruz",
  "Drea LP",
  "Solachi Voz",
  "Jekasole",
  "Mahogany Jones",
  "Shy Speaks",
  "Serious Voice",
  "Tarcea Renee",
  "Carita Cole",
  "Dice Gamble",
  "Keiana",
  "Licy Be",
  "Mike REAL",
  "Dre Murray",
  "S.O.",
  "Reconcile",
  "Corey Paul",
  "Cutright",
  "J-Phish",
  "B4L Lil Don",
  "T Log",
  "Tony Tillman",
  "Dillon Chase",
  "Json",
  "Stephen the Levite",
  "350",
  "Battz",
  "De La Cruz",
  "Q-Flo",
  "Swaizy",
  "J.List",
  "D-Maub",
  "K-Drama",
  "Taelor Gray",
  "ZEE",
  "TJ Carroll",
  "Pishko",
  "Mouthpi3ce",
  "Deraj",
  "Mr. Del",
  "Fresh IE",
  "Applejaxx",
  "Fedel",
  "Brandon Trejo",
  "Isaiah Robin",
  "Guvna B",
  "Still Shadey",
  "Feed'Em",
  "Reblah",
  "Triple O",
  "Dwayne Tryumf",
  "Manny Montes",
  "Rubinsky RBK",
  "Ariel Kelly",
  "Von Won",
  "Lil Ziggy",
  "Young Jayden",
  "Dougie D",
  "DJ Bryce G",
  "Starringo",
  "Adrion Butler",
  "Garko",
  "A3",
  "DASON*",
  "TUVÍ",
  "Epho",
  "Jxdy",
  "DJ Geech",
  "Stellar Flo",
  "Bo Fisher",
  "TVNK",
  "EliiSetApart",
  "K'nek",
  "Darius Mullin",
  "tonyxtrotter",
  "Milla",
  "Prodigal",
  "DJ CAM",
  "DJ Mr.E",
  "Ally Minju",
  "Bobby Bendito",
  "Xeem",
  "Th3 Saga",
  "Toyalove",
  "626authentic",
  "B.E.R.I.D.O.X.",
  "TBlessing",
  "ZEKE",
  "Nigil Lee",
  "Shaquille Jones",
  "Oracle The Messenger",
  "Bruh",
  "Joshua Penn",
  "PressNJ",
  "Mic Esco",
  "Sir James",
  "Big Lek",
  "TruthSoldier",
  "SOC Driz",
  "Justo Chalaire",
  "Kyaliyah",
  "Ahmad Nelson",
  "Taylented",
  "ricko!",
  "Rainbow Israel",
  "Viktor",
  "Zay Lowly",
  "Gregg Styles",
  "Amos Salem",
  "Chosen Few",
  "JJ Stone",
  "MARV",
  "Nate Period",
  "Kevin \"KC\" Campbell",
  "Crown One",
  "Lady Cam",
  "Believin Stephen",
  "Ryan Ellis",
  "Kemara Lynn",
  "R3st0red",
  "Altar Ego",
  "Trexyn",
  "QEW",
  "Jayy Brown",
  "One8tea",
  "J Lubamba",
  "Veshone",
  "Kaden Michael",
  "TheReal D.TeL",
  "joshua 1.9",
  "Saltie the Salt Shaker",
  "Mark the Prophet",
  "Brother Q",
  "Carlos Cristo",
  "zealous.",
  "Tradition",
  "MNTIS",
  "Ant Lee",
  "KDfromthepack",
  "Fame Holiday",
  "Matthew Plante",
  "GODINA",
  "Lyrical Disciple",
  "Scribe Music",
  "C-DOT",
  "Spencer Xavier",
  "Zaire Ink",
  "Biz Nico",
  "Nick Betzing",
  "DIE-REK",
  "Ayomilly",
  "Daniel Saad",
  "BrandyIn",
  "Loupin",
  "Jon Corbin",
  "Kojo Dave",
  "elllli",
  "GZeal",
  "Semajay ThegospelRapper",
  "HisnameJirr",
  "G!nG",
  "SYL noiZ",
  "Lathan Warlick",
  "Austin White 711",
  "Levi Todd",
  "47Quay",
  "Jay Manwell",
  "HypemanPrince",
  "FSG LEXY",
  "Aable",
  "F.L.O.G.I.C.",
  "DreBeeze Da Godson",
  "Cyfë II",
  "Cellus Hamilton",
  "Joey DeVille",
  "OGK Joshua",
  "Jason Terrell",
  "TruWerdz",
  "DYP",
  "Kalculus",
  "Sb Tone",
  "Chris Elijah",
  "joshuaa*",
  "King Hez",
  "VerbPro 12:4",
  "Ryder4Christ",
  "Miz Tiffany",
  "Mynista",
  "Plain James",
  "Marqus Anthony",
  "J68",
  "Lyrical Levite",
  "BIG FIL",
  "WXLF",
  "IAMBARABBAS",
  "King James Version",
  "just stevie",
  "Isaiah Flames",
  "Damac",
  "LnT",
  "Lowkey Christian Rapper",
  "Anewmefr",
  "Jah Heer",
  "Da Representa",
  "King Chav",
  "King Kami",
  "iNTELLECT",
  "ILISH",
  "E BELL",
  "Lu Bennett",
  "2Timothy",
  "JM3",
  "Hi-Lite Real",
  "Habibi Matt",
  "Justin Martyr",
  "K. Cartel",
  "SAINT RJ",
  "Crash Muzic",
  "NoaJ",
  "Yasherr",
  "A-Dub White",
  "Christ Saved JV",
  "YungSoloman",
  "Zae Ortiz",
  "J.Fieldz",
  "Lil Raskull",
  "Dedge P",
  "Cadence",
  "Joshua Kriese",
  "Zono",
  "Malachi Divine",
  "JustMic",
  "Sincere Truth",
  "peace2irin",
  "TruthWon",
  "Blayne",
  "Profound Artist",
  "RaJan Monroe",
  "Reborn tha Rebizzle",
  "YoshuaTheMessenger",
  "MVRCO",
  "FEARLESS4REAL",
  "Issa Rebel",
  "33EDD",
  "Mendo",
  "The Minista",
  "Jefedapreacher",
  "Sean Campbell",
  "Juel Anthony",
  "Prince Petey",
  "JoDavSco",
  "Hope Deala",
  "Foreword Nation",
  "Dame Minor",
  "Ambassador Ox",
  "Ray2k",
  "Jerrell Golden",
  "Kingdom Key",
  "LIKTHEARTIST",
  "GODBL3SS",
  "Holy YDFC",
  "WARD",
  "Proclaim",
  "Anomilli",
  "eCsiLe",
  "G.G.G.",
  "Tiburon Tha Rapper",
  "Byron Tobias",
  "Teibo",
  "Crusif",
  "Oryan Latin",
  "JusJames",
  "D.I.D.A.C.T.I.C.",
  "JDaven",
  ".Fable.",
  "Landy"
];
const VERIFIED_ARTIST_REGISTRY = {
  "808 beezy": {
    "aliases": [
      "808 BEEZY",
      "808 Beezy"
    ],
    "website": "https://www.808beezy.com/",
    "instagramProfile": "https://www.instagram.com/808beezy/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/3CltJZLndpJKtpUyRVBB1k",
    "youtubeProfile": "https://www.youtube.com/@808_BEEZY",
    "officialImageSource": "https://www.808beezy.com/",
    "imageUrl": "assets/artists/808-beezy-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "lecrae": {
    "aliases": [
      "Lecrae"
    ],
    "website": "https://lecrae.com",
    "instagramProfile": "https://www.instagram.com/lecrae/",
    "spotifyProfile": "https://open.spotify.com/artist/1CFCsEqKrCyvAFKOATQHiW",
    "youtubeProfile": "https://www.youtube.com/@lecraeofficial",
    "officialImageSource": "https://lecrae.com",
    "imageUrl": "assets/artists/lecrae-saved.webp",
    "imagePosition": "center",
    "state": "GA",
    "country": "US",
    "label": "Reach Records",
    "sourceRegistryVerified": true
  },
  "hulvey": {
    "aliases": [
      "Hulvey"
    ],
    "website": "https://hulvey.com",
    "instagramProfile": "https://www.instagram.com/hulvey/",
    "spotifyProfile": "https://open.spotify.com/artist/3zSrc5vUlUxyDdS0KrxFJO",
    "youtubeProfile": "https://www.youtube.com/@hulvey",
    "officialImageSource": "https://hulvey.com",
    "imageUrl": "assets/artists/hulvey-saved.webp",
    "imagePosition": "center",
    "label": "Reach Records",
    "sourceRegistryVerified": true
  },
  "kb": {
    "aliases": [
      "KB"
    ],
    "website": "https://www.whoiskb.com",
    "instagramProfile": "https://www.instagram.com/kb_hga/",
    "spotifyProfile": "https://open.spotify.com/artist/77IKXFvO7SpWrq8hflrUXc",
    "youtubeProfile": "https://www.youtube.com/@KB_HGA",
    "officialImageSource": "https://www.whoiskb.com",
    "imageUrl": "assets/artists/kb-saved.jpg",
    "imagePosition": "center",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "caleb gordon": {
    "aliases": [
      "Caleb Gordon"
    ],
    "website": "https://tprlive.co/collections/caleb-gordon-the-eden-experience",
    "instagramProfile": "https://www.instagram.com/calebfromeden",
    "spotifyProfile": "https://open.spotify.com/artist/6s3XaJkcT7464G4oII9V41",
    "youtubeProfile": "https://www.youtube.com/@CalebGordon",
    "officialImageSource": "https://tprlive.co/collections/caleb-gordon-the-eden-experience",
    "imageUrl": "assets/artists/caleb-gordon-primary.jpg",
    "imagePosition": "center",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "andy mineo": {
    "aliases": [
      "Andy Mineo"
    ],
    "website": "https://andymineo.com",
    "instagramProfile": "https://www.instagram.com/andymineo/",
    "spotifyProfile": "https://open.spotify.com/artist/1TMrnxBwZfmfRxsGzkNIHw",
    "youtubeProfile": "https://www.youtube.com/@AndyMineo",
    "officialImageSource": "https://andymineo.com",
    "imageUrl": "assets/artists/andy-mineo-saved.webp",
    "imagePosition": "center",
    "state": "GA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "nobigdyl.": {
    "aliases": [
      "nobigdyl.",
      "nobigdyl"
    ],
    "website": "https://www.dyllie.com/",
    "instagramProfile": "https://www.instagram.com/nobigdyl/",
    "spotifyProfile": "https://open.spotify.com/artist/2d8NsBa8O4C6bgQatFP5V4",
    "youtubeProfile": "https://www.youtube.com/@nobigdyl.official",
    "officialImageSource": "https://www.instagram.com/nobigdyl/",
    "imageUrl": "assets/artists/nobigdyl-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "1k phew": {
    "aliases": [
      "1K Phew",
      "1K PHEW",
      "1KPhew"
    ],
    "website": "https://www.1kphew.com/",
    "instagramProfile": "https://www.instagram.com/1kphew/",
    "spotifyProfile": "https://open.spotify.com/artist/6CQGrt3AJ2gx5oMSR0mwbl",
    "youtubeProfile": "https://www.youtube.com/@Phewskii",
    "officialImageSource": "https://www.1kphew.com/bio",
    "imageUrl": "assets/artists/1k-phew-owner-oct13.png",
    "imagePosition": "50% 0%",
    "state": "GA",
    "country": "US",
    "label": "Reach Records",
    "sourceRegistryVerified": true
  },
  "miles minnick": {
    "aliases": [
      "Miles Minnick"
    ],
    "website": "https://milesminnick.com/",
    "instagramProfile": "https://www.instagram.com/miles.minnick/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/1VEtrxO5KlDXfYGKBI6Ldr",
    "youtubeProfile": "https://www.youtube.com/@MilesMinnick",
    "officialImageSource": "https://milesminnick.com/",
    "imageUrl": "assets/artists/miles-minnick-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "jon keith": {
    "aliases": [
      "Jon Keith"
    ],
    "website": "https://alienzalive.com/artist/jon-keith/",
    "instagramProfile": "https://www.instagram.com/jonkeith/",
    "spotifyProfile": "https://open.spotify.com/artist/0PUc1lwaZpPJaMr0v4Gdvo",
    "youtubeProfile": "https://www.youtube.com/@JonKeith",
    "officialImageSource": "https://music.apple.com/us/artist/jon-keith/1139914139",
    "imageUrl": "assets/artists/jon-keith-saved.webp",
    "imagePosition": "center",
    "state": "TN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "tedashii": {
    "aliases": [
      "Tedashii"
    ],
    "website": "https://www.reachrecords.com/artists/tedashii/",
    "instagramProfile": "https://www.instagram.com/tedashii/",
    "spotifyProfile": "https://open.spotify.com/artist/4c6lhwoOrmgNWvl0GxHlW1",
    "youtubeProfile": "https://www.youtube.com/@tedashii_116",
    "officialImageSource": "https://www.reachrecords.com/artists/tedashii/",
    "imageUrl": "assets/artists/tedashii-saved.jpg",
    "imagePosition": "center",
    "state": "GA",
    "country": "US",
    "label": "Reach Records",
    "sourceRegistryVerified": true
  },
  "trip lee": {
    "aliases": [
      "Trip Lee"
    ],
    "website": "https://builttobrag.com/",
    "instagramProfile": "https://www.instagram.com/triplee/",
    "spotifyProfile": "https://open.spotify.com/artist/12H1Dmi64fAmmARrsyVFzy",
    "youtubeProfile": "https://www.youtube.com/@triplee_116",
    "officialImageSource": "https://builttobrag.com/",
    "imageUrl": "assets/artists/trip-lee-saved.webp",
    "imagePosition": "center",
    "label": "Reach Records",
    "sourceRegistryVerified": true
  },
  "flame": {
    "aliases": [
      "FLAME",
      "Flame"
    ],
    "website": "https://www.instagram.com/flame314/",
    "instagramProfile": "https://www.instagram.com/flame314/",
    "spotifyProfile": "https://open.spotify.com/artist/2s6kyMmJZFgPCHXU0QxJLp",
    "youtubeProfile": "https://www.youtube.com/@ClearSightMusic",
    "officialImageSource": "https://www.instagram.com/flame314/",
    "imageUrl": "assets/artists/flame-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "scootie wop": {
    "aliases": [
      "Scootie Wop"
    ],
    "website": "https://starrbaby.com/",
    "instagramProfile": "https://www.instagram.com/starrbaby.wrld/",
    "spotifyProfile": "https://open.spotify.com/artist/1JAoqu34UmPWUUAjLMXt5I",
    "youtubeProfile": "https://www.youtube.com/channel/UCxiuNRFW37J9uXL6SGCW0MQ",
    "officialImageSource": "https://starrbaby.com/",
    "imageUrl": "assets/artists/scootie-wop-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "aaron cole": {
    "aliases": [
      "Aaron Cole"
    ],
    "website": "https://www.iamaaroncole.com/",
    "instagramProfile": "https://www.instagram.com/iamaaroncole/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/0OQ8y7heASb1vEX5WXvjCr",
    "youtubeProfile": "https://www.youtube.com/channel/UCFV59kjh9BTGJGYwfrQ247Q",
    "officialImageSource": "https://www.iamaaroncole.com/",
    "imageUrl": "assets/artists/aaron-cole-saved.webp",
    "imagePosition": "center",
    "state": "TN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "whatuprg": {
    "aliases": [
      "WHATUPRG",
      "WHATUPRG?"
    ],
    "website": "https://www.reachrecords.com/artists/whatuprg/",
    "instagramProfile": "https://www.instagram.com/whatuprg/",
    "spotifyProfile": "https://open.spotify.com/artist/6YgYm3f9ifsz4OwQt8jql7",
    "youtubeProfile": "https://www.youtube.com/@WHATUPRG",
    "officialImageSource": "https://www.reachrecords.com/artists/whatuprg/",
    "imageUrl": "assets/artists/whatuprg-saved.jpg",
    "imagePosition": "center",
    "label": "Reach Records",
    "sourceRegistryVerified": true
  },
  "anike": {
    "aliases": [
      "Anike",
      "Wande"
    ],
    "website": "https://anike.net/",
    "instagramProfile": "https://www.instagram.com/anike/",
    "spotifyProfile": "https://open.spotify.com/artist/0GdzQJqgRL5SHp7kXOKba0",
    "youtubeProfile": "https://www.youtube.com/c/wandeisola",
    "officialImageSource": "https://anike.net/",
    "imageUrl": "assets/artists/anike-saved.webp",
    "imagePosition": "center",
    "label": "Reach Records",
    "sourceRegistryVerified": true
  },
  "limoblaze": {
    "aliases": [
      "Limoblaze"
    ],
    "website": "https://www.limoblaze.com/",
    "instagramProfile": "https://www.instagram.com/limoblaze_/",
    "spotifyProfile": "https://open.spotify.com/artist/0liXA3xwx6pncxYQA30ahT",
    "youtubeProfile": "https://www.youtube.com/@limoblaze",
    "officialImageSource": "https://www.limoblaze.com/",
    "imageUrl": "assets/artists/limoblaze-saved.webp",
    "imagePosition": "center",
    "state": "ENG",
    "country": "GB",
    "label": "Reach Records",
    "sourceRegistryVerified": true
  },
  "jackie hill perry": {
    "aliases": [
      "Jackie Hill Perry",
      "Jackie Hill-Perry"
    ],
    "website": "https://www.jackiehillperry.com/",
    "instagramProfile": "https://www.instagram.com/jackiehillperry/",
    "spotifyProfile": "https://open.spotify.com/artist/0Lf9qKpKwy6fJtfM7UWLV0",
    "youtubeProfile": "https://www.youtube.com/@jackiehillperrychannel",
    "officialImageSource": "https://www.jackiehillperry.com/",
    "imageUrl": "assets/artists/jackie-hill-perry-saved.webp",
    "imagePosition": "center",
    "state": "GA",
    "country": "US",
    "label": "Reach Records",
    "sourceRegistryVerified": true
  },
  "social club misfits": {
    "aliases": [
      "Social Club Misfits",
      "Social Club"
    ],
    "website": "https://socialclubmisfits.com/",
    "instagramProfile": "https://www.instagram.com/socialclubmisfits/",
    "spotifyProfile": "https://open.spotify.com/artist/0wnsM0ziqToBwQeEbH0akL",
    "youtubeProfile": "https://www.youtube.com/@socialclubmisfits",
    "officialImageSource": "https://socialclubmisfits.com/",
    "imageUrl": "assets/artists/social-club-misfits-saved.webp",
    "imagePosition": "center",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "steven malcolm": {
    "aliases": [
      "Steven Malcolm"
    ],
    "website": "https://stevenmalcolm.com/",
    "instagramProfile": "https://www.instagram.com/stevenmalcolmmusic/",
    "spotifyProfile": "https://open.spotify.com/artist/5yqWHaDl8ZrYgeKANLyIv8",
    "youtubeProfile": "https://www.youtube.com/c/StevenMalcolm",
    "officialImageSource": "https://stevenmalcolm.com/",
    "imageUrl": "assets/artists/steven-malcolm-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "gawvi": {
    "aliases": [
      "GAWVI",
      "Gawvi"
    ],
    "website": "https://www.gawvi.co/",
    "instagramProfile": "https://www.instagram.com/gawvi/",
    "spotifyProfile": "https://open.spotify.com/artist/0oPd8f0W82Tgrazx2PYNab",
    "youtubeProfile": "https://www.youtube.com/@GAWVI",
    "officialImageSource": "https://www.gawvi.co/",
    "imageUrl": "assets/artists/gawvi-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "egr": {
    "aliases": [
      "EGR",
      "EGR MUZIK",
      "EGRxOFFICIAL"
    ],
    "website": "https://www.youtube.com/@EGRxOFFICIAL",
    "instagramProfile": "https://www.instagram.com/egrxofficial/",
    "spotifyProfile": "https://open.spotify.com/artist/4EJIkbig1thbV3C3B68c56",
    "youtubeProfile": "https://www.youtube.com/@EGRxOFFICIAL",
    "officialImageSource": "https://open.spotify.com/artist/4EJIkbig1thbV3C3B68c56",
    "imageUrl": "assets/artists/egr-spotify-primary.jpg",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "mike malagies": {
    "aliases": [
      "Mike Malagies"
    ],
    "website": "https://www.mikemalagiesofficial.com/",
    "instagramProfile": "https://www.instagram.com/mikemalagies/",
    "spotifyProfile": "https://open.spotify.com/artist/6Ms95MzjHZvqs79Nw3hXrx",
    "youtubeProfile": "https://www.youtube.com/channel/UCLbkU1IRos-VlB7fwACr_YQ",
    "officialImageSource": "https://www.mikemalagiesofficial.com/",
    "imageUrl": "assets/artists/mike-malagies-official-hires-oct22.webp",
    "imagePosition": "50% 35%",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "fern": {
    "aliases": [
      "Fern",
      "Fern of Social Club Misfits"
    ],
    "website": "https://fernofficial.com/",
    "instagramProfile": "https://www.instagram.com/fernie_sc/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/0aDl6JJeQf1eZ35ymzirwp",
    "youtubeProfile": "https://www.youtube.com/channel/UCjB6amZ5v-e6H8lK2HerjmQ",
    "officialImageSource": "https://fernofficial.com/",
    "imageUrl": "assets/artists/fern-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "marty": {
    "aliases": [
      "Marty",
      "Marty of Social Club Misfits",
      "Marty Mar"
    ],
    "website": "https://www.instagram.com/deathbymartymar/?hl=en",
    "instagramProfile": "https://www.instagram.com/deathbymartymar/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/5BfKKSmpGmj2moMNlaWeJK",
    "youtubeProfile": "https://www.youtube.com/@deathbymartymar",
    "officialImageSource": "Owner-provided photo; requested natural clarity cleanup and close crop, October 19, 2026",
    "imageUrl": "assets/artists/marty-cleaned-oct19.png",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "brvndonp": {
    "aliases": [
      "BrvndonP",
      "Brvndon P"
    ],
    "website": "https://iambrvndonp.com/",
    "instagramProfile": "https://www.instagram.com/iambrvndonp/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/0hO40pJ3oZNnq7joT2xQGy",
    "youtubeProfile": "https://www.youtube.com/@BRVNDONP",
    "officialImageSource": "https://iambrvndonp.com/",
    "imageUrl": "assets/artists/brvndonp-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "skema boy": {
    "aliases": [
      "Skema Boy"
    ],
    "website": "https://rixonentertainment.com/skema-boy",
    "instagramProfile": "https://www.instagram.com/skema.boy/",
    "spotifyProfile": "https://open.spotify.com/artist/1KTljUXZGt7HkAFFEnDBn1",
    "youtubeProfile": "https://www.youtube.com/@skemaboy",
    "officialImageSource": "https://rixonentertainment.com/skema-boy",
    "imageUrl": "assets/artists/skema-boy.webp",
    "imagePosition": "center",
    "state": "CA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "zauntee": {
    "aliases": [
      "Zauntee"
    ],
    "website": "https://www.zauntee.com/",
    "instagramProfile": "https://www.instagram.com/zauntee/",
    "spotifyProfile": "https://open.spotify.com/artist/7jyr9Co4MKL1iWML1G7vch",
    "youtubeProfile": "https://www.youtube.com/@zauntee",
    "officialImageSource": "https://www.zauntee.com/",
    "imageUrl": "assets/artists/zauntee.webp",
    "imagePosition": "50% 32%",
    "state": "TN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "bizzle": {
    "aliases": [
      "Bizzle"
    ],
    "website": "https://bizzle.vip/",
    "instagramProfile": "https://www.instagram.com/bizzle/",
    "spotifyProfile": "https://open.spotify.com/artist/0P8V2XSw1mIo8739T1qjzr",
    "youtubeProfile": "https://www.youtube.com/user/playbizzle21",
    "officialImageSource": "https://open.spotify.com/artist/0P8V2XSw1mIo8739T1qjzr",
    "imageUrl": "assets/artists/bizzle.webp",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "derek minor": {
    "aliases": [
      "Derek Minor"
    ],
    "website": "https://derekminor.com/",
    "instagramProfile": "https://www.instagram.com/thederekminor/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/3fn8lZLy7Q61AXCWWPYC4B",
    "youtubeProfile": "https://www.youtube.com/@derekminor",
    "officialImageSource": "https://derekminor.com/",
    "imageUrl": "assets/artists/derek-minor-saved.webp",
    "imagePosition": "center",
    "label": "Reflection Music Group",
    "sourceRegistryVerified": true
  },
  "canon": {
    "aliases": [
      "Canon"
    ],
    "website": "https://www.getthecanon.com/",
    "instagramProfile": "https://www.instagram.com/getthecanon/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/1dIjbaW9JTTQQ7ufrQnGsq",
    "youtubeProfile": "https://www.youtube.com/@getthecanon",
    "officialImageSource": "https://www.getthecanon.com/",
    "imageUrl": "assets/artists/canon-saved.webp",
    "imagePosition": "center",
    "state": "AZ",
    "country": "US",
    "label": "Reflection Music Group",
    "sourceRegistryVerified": true
  },
  "parris chariz": {
    "aliases": [
      "Parris Chariz"
    ],
    "website": "https://www.instagram.com/parrischariz/?hl=en",
    "instagramProfile": "https://www.instagram.com/parrischariz/",
    "spotifyProfile": "https://open.spotify.com/artist/2Vt6gyhUH7Vj2cybfQWOqM",
    "youtubeProfile": "https://www.youtube.com/@parrischariz",
    "officialImageSource": "https://www.instagram.com/parrischariz/?hl=en",
    "imageUrl": "assets/artists/parris-chariz-saved.jpg",
    "imagePosition": "center",
    "state": "TN",
    "country": "US",
    "label": "Reflection Music Group",
    "sourceRegistryVerified": true
  },
  "aklesso": {
    "aliases": [
      "Aklesso"
    ],
    "website": "https://www.aklesso.com/",
    "instagramProfile": "https://www.instagram.com/aklesso/",
    "spotifyProfile": "https://open.spotify.com/artist/7r3HxO330lmabOprT2MMFK",
    "youtubeProfile": "https://www.youtube.com/@aklesso",
    "officialImageSource": "https://www.aklesso.com/",
    "imageUrl": "assets/artists/aklesso-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "tommy zuko": {
    "aliases": [
      "Tommy Zuko"
    ],
    "website": "https://www.tommyzuko.com/",
    "instagramProfile": "https://www.instagram.com/tommyzuko/",
    "spotifyProfile": "https://open.spotify.com/artist/6GEZnFo9mFSItpAWzswBpT",
    "youtubeProfile": "https://www.youtube.com/@TommyZuko",
    "officialImageSource": "https://www.tommyzuko.com/",
    "imageUrl": "assets/artists/tommy-zuko-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "sevin": {
    "aliases": [
      "Sevin",
      "Sevin Duce",
      "Sevin HOG MOB",
      "HOG MOB Ministries",
      "HOG MOB"
    ],
    "website": "https://hogmob.com/sevin/",
    "instagramProfile": "https://www.instagram.com/sevinhogmob/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/1I402d4s0Xe8EntQI3u96l",
    "youtubeProfile": "https://www.youtube.com/@HOGMOBSEVIN",
    "officialImageSource": "https://hogmob.com/sevin/",
    "imageUrl": "assets/artists/sevin.webp",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "da' t.r.u.t.h.": {
    "aliases": [
      "Da' T.R.U.T.H.",
      "Da Truth",
      "Da T.R.U.T.H."
    ],
    "website": "https://www.instagram.com/datruthonduty/?hl=en",
    "instagramProfile": "https://www.instagram.com/datruthonduty/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/2ISIE0MEDMdAF2LDMLrVD4",
    "youtubeProfile": "https://www.youtube.com/channel/UCnJCP07fWQ5BIFd7toUnxKg",
    "officialImageSource": "https://www.instagram.com/datruthonduty/?hl=en",
    "imageUrl": "assets/artists/da-t-r-u-t-h-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "wordsplayed": {
    "aliases": [
      "Wordsplayed",
      "Wordsplayed.",
      "Wordsplayed?"
    ],
    "website": "https://wordsplayed.neocities.org/",
    "instagramProfile": "https://www.instagram.com/wordsplayed/",
    "spotifyProfile": "https://open.spotify.com/artist/0AKzJfX9rdEu8WOqeBLEaO",
    "youtubeProfile": "https://music.youtube.com/@wordsplayedworldwide",
    "officialImageSource": "https://wordsplayed.neocities.org/",
    "imageUrl": "assets/artists/wordsplayed-saved.webp",
    "imagePosition": "center",
    "state": "GA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "forrest frank": {
    "aliases": [
      "Forrest Frank"
    ],
    "website": "https://forrestfrank.com/",
    "instagramProfile": "https://www.instagram.com/hiforrest/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/1scVfBymTr3CeZ4imMj1QJ",
    "youtubeProfile": "https://www.youtube.com/@hiforrest",
    "officialImageSource": "https://forrestfrank.com/",
    "imageUrl": "assets/artists/forrest-frank-saved.webp",
    "imagePosition": "center",
    "state": "TX",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "indie tribe.": {
    "aliases": [
      "indie tribe.",
      "indie tribe",
      "Indie Tribe"
    ],
    "website": "https://indietribe.us/",
    "instagramProfile": "https://www.instagram.com/indiextribe/",
    "spotifyProfile": "https://open.spotify.com/artist/1sPm31qmcbk9EFoRCS8eRl",
    "youtubeProfile": "https://www.youtube.com/@indietribe",
    "officialImageSource": "https://www.instagram.com/indiextribe/",
    "imageUrl": "assets/artists/indie-tribe-saved.webp",
    "imagePosition": "center",
    "state": "TN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "brenno": {
    "aliases": [
      "Brenno"
    ],
    "website": "https://www.brennomusic.live/",
    "instagramProfile": "https://www.instagram.com/brenno.music/",
    "spotifyProfile": "https://open.spotify.com/artist/7lBcEp7abNiq3WyHT3RRqV",
    "youtubeProfile": "https://www.youtube.com/@brenno.music1/videos",
    "officialImageSource": "https://www.instagram.com/brenno.music/",
    "imageUrl": "assets/artists/brenno-saved.jpg",
    "imagePosition": "center",
    "state": "MI",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "shepherd": {
    "aliases": [
      "Shepherd",
      "Shepherd."
    ],
    "website": "https://www.shepherd.live/",
    "instagramProfile": "https://www.instagram.com/shepherd_music/",
    "spotifyProfile": "https://open.spotify.com/artist/0YHuTR40zc9yqfoSSArQxU",
    "youtubeProfile": "https://www.youtube.com/channel/UCc6gnoGyHriWXsAEX-OcueQ",
    "officialImageSource": "https://www.instagram.com/shepherd_music/",
    "imageUrl": "assets/artists/shepherd-saved.webp",
    "imagePosition": "center",
    "label": "Familia Forever",
    "sourceRegistryVerified": true
  },
  "kai uriah": {
    "aliases": [
      "Kai Uriah"
    ],
    "website": "https://www.instagram.com/kaiuriah/?hl=en",
    "instagramProfile": "https://www.instagram.com/kaiuriah/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/6IdKInshEI8ywJ99v6gVKM",
    "youtubeProfile": "https://www.youtube.com/@kaiuriah",
    "officialImageSource": "https://www.instagram.com/kaiuriah/?hl=en",
    "imageUrl": "assets/artists/kai-uriah-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "hyper fenton": {
    "aliases": [
      "Hyper Fenton",
      "Seth Fenton"
    ],
    "website": "https://hyperfenton.com/",
    "instagramProfile": "https://www.instagram.com/hyperfenton/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/2q5QIs6iibW6xyHZZRSeh2",
    "youtubeProfile": "https://music.youtube.com/playlist?list=OLAK5uy_mriMUrHlhyB3ejFMfLTlJohVxDbdscX5s",
    "officialImageSource": "https://www.instagram.com/hyperfenton/?hl=en",
    "imageUrl": "assets/artists/hyper-fenton-saved.webp",
    "imagePosition": "center",
    "state": "TX",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "brea miles": {
    "aliases": [
      "Brea Miles"
    ],
    "website": "https://www.alwaysbrea.com/",
    "instagramProfile": "https://www.instagram.com/alwaysbrea",
    "spotifyProfile": "https://open.spotify.com/artist/2S8dO0fwL0qup5Eo7OHs5i",
    "youtubeProfile": "https://www.youtube.com/breamiles",
    "officialImageSource": "https://www.instagram.com/alwaysbrea",
    "imageUrl": "assets/artists/brea-miles-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "issac mansfield": {
    "aliases": [
      "Issac Mansfield",
      "Isaac Mansfield"
    ],
    "website": "https://www.issacmansfield.com/",
    "instagramProfile": "https://www.instagram.com/issacmansfield/",
    "spotifyProfile": "https://open.spotify.com/artist/1QgXbOPk6XpELZrJOzz33w",
    "youtubeProfile": "https://www.youtube.com/@issac.mansfield/featured",
    "officialImageSource": "https://www.issacmansfield.com/",
    "imageUrl": "assets/artists/issac-mansfield-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "tylan1k": {
    "aliases": [
      "Tylan1k",
      "tylan1k"
    ],
    "website": "https://www.instagram.com/tylanthechosen1/?hl=en",
    "instagramProfile": "https://www.instagram.com/tylanthechosen1/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/6PY88og97O47AlwuyFFRhr",
    "youtubeProfile": "https://www.youtube.com/channel/UCeJ8yMp5bJjTxBp_COGNB6w",
    "officialImageSource": "https://www.instagram.com/tylanthechosen1/?hl=en",
    "imageUrl": "assets/artists/tylan1k-saved.jpg",
    "imagePosition": "center",
    "label": "RMG Amplify",
    "sourceRegistryVerified": true
  },
  "jabari heavens": {
    "aliases": [
      "Jabari Heavens"
    ],
    "website": "https://www.instagram.com/jabariheavens/",
    "instagramProfile": "https://www.instagram.com/jabariheavens/",
    "spotifyProfile": "https://open.spotify.com/artist/2ORjCgiRF9ZIK4gak1CsYP",
    "youtubeProfile": "https://www.youtube.com/@JabariHeavens",
    "officialImageSource": "https://www.instagram.com/jabariheavens/",
    "imageUrl": "assets/artists/jabari-heavens-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "rhema soul": {
    "aliases": [
      "Rhema Soul"
    ],
    "website": "https://en.wikipedia.org/wiki/Rhema_Soul",
    "instagramProfile": "https://www.instagram.com/rhemasoul/",
    "spotifyProfile": "https://open.spotify.com/artist/6kqgFtlPJHyqqffmlDTTzd",
    "youtubeProfile": "https://www.youtube.com/@RhemaSoul/featured",
    "officialImageSource": "https://www.instagram.com/rhemasoul/",
    "imageUrl": "assets/artists/rhema-soul-saved.jpg",
    "imagePosition": "center",
    "label": "Good City Music",
    "sourceRegistryVerified": true
  },
  "shonlock": {
    "aliases": [
      "Shonlock"
    ],
    "website": "https://www.shonlock.com/",
    "instagramProfile": "https://www.instagram.com/shonlock/",
    "spotifyProfile": "https://open.spotify.com/artist/0Fs18mA7TFMvYVRNX4dNTt",
    "youtubeProfile": "https://music.youtube.com/@Shonlock",
    "officialImageSource": "https://www.instagram.com/shonlock/",
    "imageUrl": "assets/artists/shonlock-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "viktory": {
    "aliases": [
      "Viktory"
    ],
    "website": "https://en.wikipedia.org/wiki/Viktory",
    "instagramProfile": "https://www.instagram.com/viktoryr4/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/7jKYoI3eKh85xfqK7TAlN5",
    "youtubeProfile": "https://www.youtube.com/@ViktoriousMusic",
    "officialImageSource": "https://www.instagram.com/viktoryr4/?hl=en",
    "imageUrl": "assets/artists/viktory-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "t-bone": {
    "aliases": [
      "T-Bone",
      "T Bone",
      "Rene Sotomayor"
    ],
    "website": "https://houseoftbone.com/",
    "instagramProfile": "https://www.instagram.com/tboneoficial/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/6h2GxbU7emrTikSWxbMyxd",
    "youtubeProfile": "https://www.youtube.com/channel/UCxQgnrqdZe_2qAR9jzyVmmg",
    "officialImageSource": "https://www.instagram.com/tboneoficial/?hl=en",
    "imageUrl": "assets/artists/t-bone-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "bishop freeze": {
    "aliases": [
      "Bishop Freeze"
    ],
    "website": "https://www.sozomissions.com/music/bishop-freeze",
    "instagramProfile": "https://www.instagram.com/bishopfreeze_/",
    "spotifyProfile": "https://open.spotify.com/artist/1epkzUW5gL4DHjW8rlPa3P",
    "youtubeProfile": "https://www.youtube.com/@sozomissions",
    "officialImageSource": "https://www.instagram.com/bishopfreeze_/",
    "imageUrl": "assets/artists/bishop-freeze-saved.webp",
    "imagePosition": "center",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "mike teezy": {
    "aliases": [
      "Mike Teezy"
    ],
    "website": "https://www.miketeezymusic.com/",
    "instagramProfile": "https://www.instagram.com/officialmiketeezy/",
    "spotifyProfile": "https://open.spotify.com/artist/6tO2zQcTIRfR2Xdsm9XnL7",
    "youtubeProfile": "https://www.youtube.com/@MikeTeezy",
    "officialImageSource": "https://www.miketeezymusic.com/",
    "imageUrl": "assets/artists/mike-teezy-saved.png",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "porsha love": {
    "aliases": [
      "Porsha Love"
    ],
    "website": "https://linktr.ee/iamporshalove",
    "instagramProfile": "https://www.instagram.com/iamporshalove/",
    "spotifyProfile": "https://open.spotify.com/artist/09TMRjnEN1r9vDFa4XmbbG",
    "youtubeProfile": "https://www.youtube.com/@iamporshalove",
    "officialImageSource": "https://www.instagram.com/porshalove/",
    "imageUrl": "assets/artists/porsha-love-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "nicky gracious": {
    "aliases": [
      "Nicky Gracious"
    ],
    "website": "https://nickygraciousmusic.com/",
    "instagramProfile": "https://www.instagram.com/nickygracious/",
    "spotifyProfile": "https://open.spotify.com/artist/1cqd5cMI5u75NOH7SSfde2",
    "youtubeProfile": "https://www.youtube.com/@NickyGraciousMusic",
    "officialImageSource": "https://nickygraciousmusic.com/",
    "imageUrl": "assets/artists/nicky-gracious-saved.webp",
    "imagePosition": "center",
    "state": "IN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "asap preach": {
    "aliases": [
      "ASAP Preach",
      "A.S.A.P. Preach"
    ],
    "website": "https://asappreachmusic.com/",
    "instagramProfile": "https://www.instagram.com/asappreach/",
    "spotifyProfile": "https://open.spotify.com/artist/32Sk85U3n2U9ji9PxvGAUC",
    "youtubeProfile": "https://www.youtube.com/@OfficialASAPPreach",
    "officialImageSource": "https://asappreachmusic.com/",
    "imageUrl": "assets/artists/asap-preach-saved.webp",
    "imagePosition": "center",
    "state": "TX",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "kijan boone": {
    "aliases": [
      "Kijan Boone"
    ],
    "website": "https://linktr.ee/kijanboone",
    "instagramProfile": "https://www.instagram.com/kijanboone/",
    "spotifyProfile": "https://open.spotify.com/artist/3dAXZ2iCLGeHz5IMhAi12V",
    "youtubeProfile": "https://www.youtube.com/@kijanboone1",
    "officialImageSource": "https://www.instagram.com/kijanboone/",
    "imageUrl": "assets/artists/kijan-boone-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "don ready": {
    "aliases": [
      "Don Ready"
    ],
    "website": "https://www.donreadymusic.com/",
    "instagramProfile": "https://www.instagram.com/donreadymusic",
    "spotifyProfile": "https://open.spotify.com/artist/5kQnpfa9Qp5lNSOThWVnFl",
    "youtubeProfile": "https://www.youtube.com/@donreadymusic",
    "officialImageSource": "https://www.instagram.com/donreadymusic/",
    "imageUrl": "assets/artists/don-ready-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "y shadey": {
    "aliases": [
      "Y Shadey"
    ],
    "website": "https://www.instagram.com/y.shadey/?hl=en",
    "instagramProfile": "https://www.instagram.com/y.shadey/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/2NSMsMCNZzqNA1jlVO9M9t",
    "youtubeProfile": "https://www.youtube.com/@YShadey",
    "officialImageSource": "https://www.instagram.com/yshadey/",
    "imageUrl": "assets/artists/y-shadey-saved.jpg",
    "imagePosition": "center",
    "country": "GB",
    "sourceRegistryVerified": true
  },
  "dante' pride": {
    "aliases": [
      "Dante' Pride",
      "Dante Pride"
    ],
    "website": "https://www.dantepride.com/",
    "instagramProfile": "https://www.instagram.com/iamdantepride/",
    "spotifyProfile": "https://open.spotify.com/artist/3KF3FfIlybRWFHZNhLKi4G",
    "youtubeProfile": "https://www.youtube.com/@DantePride",
    "officialImageSource": "https://www.instagram.com/dantepride/",
    "imageUrl": "assets/artists/dante-pride-saved.jpg",
    "imagePosition": "center",
    "state": "GA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "rare of breed": {
    "aliases": [
      "Rare of Breed",
      "RareofBreed"
    ],
    "website": "https://rareofbreed.com/",
    "instagramProfile": "https://www.instagram.com/rareofbreed/",
    "spotifyProfile": "https://open.spotify.com/artist/3GdRdoJomMK2f8xGjEZbHH",
    "youtubeProfile": "https://www.youtube.com/@rareofbreed",
    "officialImageSource": "https://www.instagram.com/rareofbreed/",
    "imageUrl": "assets/artists/rare-of-breed-primary.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "brother bo": {
    "aliases": [
      "Brother Bo"
    ],
    "website": "https://www.youtube.com/c/BrotherBoMusic",
    "instagramProfile": "https://www.instagram.com/brotherbo/",
    "spotifyProfile": "https://open.spotify.com/artist/3cmp77GMj0JNM3YHYquhMo",
    "youtubeProfile": "https://www.youtube.com/@BrotherBoMusic",
    "officialImageSource": "https://www.youtube.com/c/BrotherBoMusic",
    "imageUrl": "assets/artists/brother-bo-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "tommy chapa": {
    "aliases": [
      "Tommy Chapa"
    ],
    "website": "https://music.apple.com/us/artist/tommy-chapa/1508864414",
    "instagramProfile": "https://www.instagram.com/tommychapa/",
    "spotifyProfile": "https://open.spotify.com/artist/2ROy7S3IGOr7Slnm2Ua2n2",
    "youtubeProfile": "https://www.youtube.com/@tommychapa5419",
    "officialImageSource": "https://music.apple.com/us/artist/tommy-chapa/1508864414",
    "imageUrl": "assets/artists/tommy-chapa-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "b. cody shields": {
    "aliases": [
      "B. Cody Shields",
      "B Cody Shields"
    ],
    "website": "https://thisishismusic.com/pages/about",
    "instagramProfile": "https://www.instagram.com/bcodyshields/",
    "spotifyProfile": "https://open.spotify.com/artist/4chyF3tNUYqQdgS0SQtOT6",
    "youtubeProfile": "https://www.youtube.com/@b.codyshields",
    "officialImageSource": "https://thisishismusic.com/pages/about",
    "imageUrl": "assets/artists/b-cody-shields-saved.jpg",
    "imagePosition": "center",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "santana rose": {
    "aliases": [
      "Santana Rose"
    ],
    "website": "https://www.youtube.com/@SantanaRoseMusic",
    "instagramProfile": "https://www.instagram.com/santanarose/",
    "spotifyProfile": "https://open.spotify.com/artist/0gV7fgKsqj3KAk1gF2HIbH",
    "youtubeProfile": "https://www.youtube.com/@SantanaRoseMusic",
    "officialImageSource": "https://www.youtube.com/@SantanaRoseMusic",
    "imageUrl": "assets/artists/santana-rose-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "dj winn": {
    "aliases": [
      "DJ Winn",
      "DJ WINN"
    ],
    "website": "https://poplme.co/djwinn/share",
    "instagramProfile": "https://www.instagram.com/djwinn/",
    "spotifyProfile": "https://open.spotify.com/artist/5lo8uBARuLLVmRDXYDx7eQ",
    "youtubeProfile": "https://www.youtube.com/@DJWINN",
    "officialImageSource": "https://www.instagram.com/djwinn/",
    "imageUrl": "assets/artists/dj-winn-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "redeemed": {
    "aliases": [
      "REDEEMED",
      "Redeemed Muzic"
    ],
    "website": "https://www.youtube.com/@redeemedmuzic",
    "instagramProfile": "https://www.instagram.com/redeemedmuzic33/",
    "spotifyProfile": "https://open.spotify.com/artist/240g9DqmeKizlyyCZtL22Y",
    "youtubeProfile": "https://www.youtube.com/@redeemedmuzic",
    "officialImageSource": "https://www.youtube.com/@redeemedmuzic",
    "imageUrl": "assets/artists/redeemed-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "rua young": {
    "aliases": [
      "Rua Young",
      "RUA YOUNG"
    ],
    "website": "https://www.ruayoung.com/",
    "instagramProfile": "https://www.instagram.com/ruayoung",
    "spotifyProfile": "https://open.spotify.com/artist/6i1jJEMjPbIki7mpvE0QQ1",
    "youtubeProfile": "https://www.youtube.com/@RUAYOUNG",
    "officialImageSource": "https://www.ruayoung.com/",
    "imageUrl": "assets/artists/rua-young-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "kurtis hoppie": {
    "aliases": [
      "Kurtis Hoppie"
    ],
    "website": "https://www.thekurtishoppie.com/",
    "instagramProfile": "https://www.instagram.com/thekurtishoppie/",
    "spotifyProfile": "https://open.spotify.com/artist/2eR1Z2cyHOS4gFgA2GbRl8",
    "youtubeProfile": "https://www.youtube.com/channel/UCIR10g1HVLaYF2vHuBa6u7A",
    "officialImageSource": "https://www.thekurtishoppie.com/",
    "imageUrl": "assets/artists/kurtis-hoppie-primary.jpg",
    "imagePosition": "50% 22%",
    "state": "ID",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "nu tone": {
    "aliases": [
      "Nu Tone",
      "NuTone"
    ],
    "website": "https://www.instagram.com/nutonemuzic/?hl=en",
    "instagramProfile": "https://www.instagram.com/nutonemuzic/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/4FWnJfV0P82pAx3nD0ZarA",
    "youtubeProfile": "https://www.youtube.com/@nutonevevo2074",
    "officialImageSource": "https://www.instagram.com/nutonemuzic/?hl=en",
    "imageUrl": "assets/artists/nu-tone-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "holy gabbana": {
    "aliases": [
      "Holy Gabbana"
    ],
    "website": "https://holygabbana.com/",
    "instagramProfile": "https://www.instagram.com/holygabbana/",
    "spotifyProfile": "https://open.spotify.com/artist/0FTHAY097uQnnn3D2egtZZ",
    "youtubeProfile": "https://www.youtube.com/channel/UCWC_nNYA2abh8744tp5JX1g",
    "officialImageSource": "https://holygabbana.com/",
    "imageUrl": "assets/artists/holy-gabbana-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "christopher syncere": {
    "aliases": [
      "Christopher Syncere"
    ],
    "website": "https://www.instagram.com/christophersyncere/",
    "instagramProfile": "https://www.instagram.com/christophersyncere/",
    "spotifyProfile": "https://open.spotify.com/artist/6oTjD6G08PuR7EjE0AjL5u",
    "youtubeProfile": "https://www.youtube.com/c/ChristopherSyncere",
    "officialImageSource": "https://www.instagram.com/christophersyncere/",
    "imageUrl": "assets/artists/christopher-syncere-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "k-see": {
    "aliases": [
      "K-SEE",
      "K SEE"
    ],
    "website": "https://www.instagram.com/kseemusic1/?hl=en",
    "instagramProfile": "https://www.instagram.com/kseemusic1/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/3Pa1wXxunsWmALJOnjbfbQ",
    "youtubeProfile": "https://www.youtube.com/@k-seemusic3177",
    "officialImageSource": "https://www.instagram.com/kseemusic1/?hl=en",
    "imageUrl": "assets/artists/k-see-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "gospel gangstaz": {
    "aliases": [
      "Gospel Gangstaz"
    ],
    "website": "https://en.wikipedia.org/wiki/Gospel_Gangstaz",
    "instagramProfile": "",
    "spotifyProfile": "https://open.spotify.com/artist/0XioBTfH5k3aCyS9AsbDbE",
    "youtubeProfile": "https://www.youtube.com/channel/UCFzDxXG9164E1B13A582j5Q",
    "officialImageSource": "https://open.spotify.com/artist/0XioBTfH5k3aCyS9AsbDbE",
    "imageUrl": "assets/artists/gospel-gangstaz-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "wuhsahbee": {
    "aliases": [
      "Wuhsahbee"
    ],
    "website": "https://www.instagram.com/wuhsahbee/",
    "instagramProfile": "https://www.instagram.com/wuhsahbee/",
    "spotifyProfile": "https://open.spotify.com/artist/6Xg1qxN1cKliOVzRLA4lDK",
    "youtubeProfile": "https://www.youtube.com/channel/UCxYy0QJZrz4JRq6Jn0MevBQ",
    "officialImageSource": "https://www.instagram.com/wuhsahbee/",
    "imageUrl": "assets/artists/wuhsahbee-saved.jpg",
    "imagePosition": "center",
    "state": "NY",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "kelo": {
    "aliases": [
      "Kelo"
    ],
    "website": "https://www.instagram.com/cutthecho/",
    "instagramProfile": "https://www.instagram.com/cutthecho/",
    "spotifyProfile": "https://open.spotify.com/artist/6j8t8rQzrAtRx5tYImodgd",
    "youtubeProfile": "https://www.youtube.com/channel/UCAvlfmD2aiqXxxknr-9VSVg",
    "officialImageSource": "https://www.instagram.com/cutthecho/",
    "imageUrl": "assets/artists/kelo-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "dkg kie": {
    "aliases": [
      "DKG Kie"
    ],
    "website": "https://www.dkgkiemerch.com/",
    "instagramProfile": "https://www.instagram.com/dkg.kie",
    "spotifyProfile": "https://open.spotify.com/artist/1eeYg6dFkaRT5GA0lsCVHA",
    "youtubeProfile": "https://www.youtube.com/@dkgkie",
    "officialImageSource": "https://www.instagram.com/dkg.kie",
    "imageUrl": "assets/artists/dkg-kie-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "braille": {
    "aliases": [
      "Braille"
    ],
    "website": "https://www.humblebeast.com/music/braille",
    "instagramProfile": "https://www.instagram.com/bryanbraille/",
    "spotifyProfile": "https://open.spotify.com/artist/6RYTz1tFNDF2qP0mwqEwDO",
    "youtubeProfile": "https://www.youtube.com/@bryanbraille",
    "officialImageSource": "https://www.humblebeast.com/music/braille",
    "imageUrl": "assets/artists/braille-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "canton jones": {
    "aliases": [
      "Canton Jones"
    ],
    "website": "https://www.instagram.com/thecantonjones/?hl=en",
    "instagramProfile": "https://www.instagram.com/thecantonjones/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/3nzEXHMRFWTw4zt3pVRv6V",
    "youtubeProfile": "https://www.youtube.com/@CantonJones1",
    "officialImageSource": "https://www.instagram.com/thecantonjones/?hl=en",
    "imageUrl": "assets/artists/canton-jones-saved.webp",
    "imagePosition": "center",
    "state": "GA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "jay-way": {
    "aliases": [
      "Jay-Way",
      "Jay Way"
    ],
    "website": "https://www.jaywaythealien.com/",
    "instagramProfile": "https://www.instagram.com/JayWayTheAlien",
    "spotifyProfile": "https://open.spotify.com/artist/1RDbE3dM2bNNSTh88R4MQ7",
    "youtubeProfile": "https://www.youtube.com/@JayWayTheAlien",
    "officialImageSource": "https://www.jaywaythealien.com/",
    "imageUrl": "assets/artists/jay-way-saved.webp",
    "imagePosition": "center",
    "state": "NH",
    "country": "NL",
    "sourceRegistryVerified": true
  },
  "stixx aka conejo": {
    "aliases": [
      "Stixx aka Conejo",
      "Stixx"
    ],
    "website": "https://linktr.ee/stixxwym",
    "instagramProfile": "https://www.instagram.com/stixxwym",
    "spotifyProfile": "https://open.spotify.com/artist/3khYLvZ6GmLlPMPlTfMTBr",
    "youtubeProfile": "https://www.youtube.com/@stixxwym/videos",
    "officialImageSource": "https://linktr.ee/stixxwym",
    "imageUrl": "assets/artists/stixx-aka-conejo-saved.webp",
    "imagePosition": "center",
    "state": "MI",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "ruslan": {
    "aliases": [
      "Ruslan",
      "Ruslan KD"
    ],
    "website": "https://www.instagram.com/ruslankd/?hl=en",
    "instagramProfile": "https://www.instagram.com/ruslankd/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/2GEXrCflKZ5S5ZHBM4LNcV",
    "youtubeProfile": "https://www.youtube.com/@RuslanKD/featured",
    "officialImageSource": "https://www.instagram.com/ruslankd/?hl=en",
    "imageUrl": "assets/artists/ruslan-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "j j l": {
    "aliases": [
      "J J L",
      "JJL"
    ],
    "website": "https://www.instagram.com/jjl_music/?hl=en",
    "instagramProfile": "https://www.instagram.com/jjl_music/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/5saP6cHfo2flMEQuAJITBS",
    "youtubeProfile": "https://music.youtube.com/channel/UC0vTVAlJijP9UvlEeezSmjw",
    "officialImageSource": "https://open.spotify.com/artist/5saP6cHfo2flMEQuAJITBS",
    "imageUrl": "assets/artists/j-j-l-saved.webp",
    "imagePosition": "center",
    "state": "MN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "priest jones": {
    "aliases": [
      "Priest Jones"
    ],
    "website": "https://www.instagram.com/priestjonesmn/",
    "instagramProfile": "https://www.instagram.com/priestjonesmn/",
    "spotifyProfile": "https://open.spotify.com/artist/6GZw5pNbFDBOr6h8ha48BX",
    "youtubeProfile": "https://www.youtube.com/channel/UCJ1QKIUrg93G-BJJ2cV-4fw",
    "officialImageSource": "https://open.spotify.com/artist/6GZw5pNbFDBOr6h8ha48BX",
    "imageUrl": "assets/artists/priest-jones-saved.webp",
    "imagePosition": "center",
    "state": "MN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "corincris": {
    "aliases": [
      "Corincris"
    ],
    "website": "https://www.cockybeliefproduction.com/",
    "instagramProfile": "https://www.instagram.com/corincris/",
    "spotifyProfile": "https://open.spotify.com/artist/3HPj0fTgMGByddrYrdNPLn",
    "youtubeProfile": "https://www.youtube.com/@corincris",
    "officialImageSource": "https://www.cockybeliefproduction.com/",
    "imageUrl": "assets/artists/corincris-saved.webp",
    "imagePosition": "center",
    "state": "MN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "f’rael": {
    "aliases": [
      "F’rael",
      "F'rael",
      "Frael"
    ],
    "website": "https://www.instagram.com/fraelmusic/",
    "instagramProfile": "https://www.instagram.com/fraelmusic/",
    "spotifyProfile": "https://open.spotify.com/artist/1bjGUP5zjge68RaUaBSPvW",
    "youtubeProfile": "https://www.youtube.com/channel/UCuvrJ4Mvi90DWdb9pg98rYw",
    "officialImageSource": "https://www.instagram.com/fraelmusic/",
    "imageUrl": "assets/artists/f-rael-saved.webp",
    "imagePosition": "center",
    "state": "MN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "sis n lil bro": {
    "aliases": [
      "Sis N Lil Bro",
      "Sis N' Lil Bro",
      "Sis N’ Lil Bro"
    ],
    "website": "https://www.instagram.com/wesisnlilbro/",
    "instagramProfile": "https://www.instagram.com/wesisnlilbro/",
    "spotifyProfile": "https://open.spotify.com/artist/1Ep8bP4kvEagicoKdAVU9P",
    "youtubeProfile": "https://www.youtube.com/channel/UCw4Y1XT0kIff0f3kmrs8tSw",
    "officialImageSource": "https://www.instagram.com/wesisnlilbro/",
    "imageUrl": "assets/artists/sis-n-lil-bro-saved.webp",
    "imagePosition": "center",
    "state": "MN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "kaboose": {
    "aliases": [
      "Kaboose"
    ],
    "website": "https://syntaxrecords.com/artist/kaboose/",
    "instagramProfile": "https://www.instagram.com/kaboose.hiphop/",
    "spotifyProfile": "https://open.spotify.com/artist/2zD5NNTrgXT3o2RVrRBvv1",
    "youtubeProfile": "https://music.youtube.com/channel/UCIWddYLDHGIGZJHQ_G46noQ",
    "officialImageSource": "https://open.spotify.com/artist/2zD5NNTrgXT3o2RVrRBvv1",
    "imageUrl": "assets/artists/kaboose-saved.webp",
    "imagePosition": "center",
    "state": "MN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "tru-serva": {
    "aliases": [
      "TRU-SERVA",
      "Tru-Serva",
      "Tru Serva"
    ],
    "website": "https://www.iamtruserva.com/",
    "instagramProfile": "https://www.instagram.com/truserva/",
    "spotifyProfile": "https://open.spotify.com/artist/3LzTEdiDZnEA721VqMYpdV",
    "youtubeProfile": "https://www.youtube.com/@truserva",
    "officialImageSource": "https://www.iamtruserva.com/",
    "imageUrl": "assets/artists/tru-serva-saved.webp",
    "imagePosition": "center",
    "state": "MN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "vvs big rock": {
    "aliases": [
      "VVS Big Rock"
    ],
    "website": "https://www.instagram.com/vvs_bigrock/",
    "instagramProfile": "https://www.instagram.com/vvs_bigrock/",
    "spotifyProfile": "https://open.spotify.com/artist/6it0bpgV8V5yuk2rnraE9M",
    "youtubeProfile": "https://www.youtube.com/channel/UCxhWF02oh4FyuAPVBt8GM7g",
    "officialImageSource": "https://www.instagram.com/vvs_bigrock/",
    "imageUrl": "assets/artists/vvs-big-rock-saved.jpg",
    "imagePosition": "center",
    "state": "WI",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "sway gttb": {
    "aliases": [
      "Sway GTTB",
      "Sway God Took The Burden"
    ],
    "website": "https://www.instagram.com/swaygodtooktheburden.wav/",
    "instagramProfile": "https://www.instagram.com/swaygodtooktheburden.wav/",
    "spotifyProfile": "https://open.spotify.com/artist/3b15IaMeDOJZggq75TNNo9",
    "youtubeProfile": "https://www.youtube.com/@SwayGTTBmusic",
    "officialImageSource": "https://www.instagram.com/swaygodtooktheburden.wav/",
    "imageUrl": "assets/artists/sway-gttb-official-2026-10-16.jpg",
    "imagePosition": "50% 40%",
    "state": "ND",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "kashh kade": {
    "aliases": [
      "Kashh Kade"
    ],
    "website": "https://www.instagram.com/kashhkade/",
    "instagramProfile": "https://www.instagram.com/kashhkade/",
    "spotifyProfile": "https://open.spotify.com/artist/029BjbYHANOxmuCPJM96dI",
    "youtubeProfile": "https://music.youtube.com/channel/UCtWViuucqKR9F_orE7COgJg",
    "officialImageSource": "https://open.spotify.com/artist/029BjbYHANOxmuCPJM96dI",
    "imageUrl": "assets/artists/kashh-kade-saved.webp",
    "imagePosition": "center",
    "state": "WI",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "ræl the artist": {
    "aliases": [
      "RÆL The Artist",
      "RAEL The Artist"
    ],
    "website": "https://www.instagram.com/raeltheartist/",
    "instagramProfile": "https://www.instagram.com/raeltheartist/",
    "spotifyProfile": "https://open.spotify.com/artist/72sxxRJ2zqNEvYeol2HnxG",
    "youtubeProfile": "https://www.youtube.com/channel/UCD1fVGfBT6eL5HrglzXxv_g",
    "officialImageSource": "https://www.instagram.com/raeltheartist/",
    "imageUrl": "assets/artists/r-l-the-artist-saved.jpg",
    "imagePosition": "center",
    "state": "WI",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "justchris": {
    "aliases": [
      "JustChris",
      "Just Chris"
    ],
    "website": "https://justchristheartist.com/",
    "instagramProfile": "https://www.instagram.com/theartist_just_chris/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/16LhY0I4oG7q889kRgNQrQ",
    "youtubeProfile": "https://www.youtube.com/channel/UCyPYU39mHibFDcDloaAVSXQ",
    "officialImageSource": "https://justchristheartist.com/",
    "imageUrl": "assets/artists/justchris-saved.webp",
    "imagePosition": "center",
    "state": "WI",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "stovetop": {
    "aliases": [
      "Stovetop"
    ],
    "website": "https://www.stovetop-music.com/",
    "instagramProfile": "https://www.instagram.com/the_stovetop",
    "spotifyProfile": "https://open.spotify.com/artist/77scLrsYfUOMsmq18ZtoCB",
    "youtubeProfile": "https://www.youtube.com/channel/UC1DIn6CtH_V3cRE9zC6Ozcg",
    "officialImageSource": "https://www.stovetop-music.com/",
    "imageUrl": "assets/artists/stovetop-saved.jpg",
    "imagePosition": "center",
    "state": "MN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "yumiya!": {
    "aliases": [
      "yumiya!",
      "yumiya"
    ],
    "website": "https://www.instagram.com/yayayumiya/?hl=en",
    "instagramProfile": "https://www.instagram.com/yayayumiya/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/1s4YH0vODE4nW0bREPt4GG",
    "youtubeProfile": "https://www.youtube.com/@yayayumiya",
    "officialImageSource": "https://www.instagram.com/yayayumiya/?hl=en",
    "imageUrl": "assets/artists/yumiya-primary.jpg",
    "imagePosition": "center",
    "state": "GA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "linga theboss": {
    "aliases": [
      "Linga TheBoss",
      "Linga The Boss"
    ],
    "website": "https://www.lingatheboss.com/",
    "instagramProfile": "https://www.instagram.com/lingatheboss/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/5jCTpUeZQ61zaoSYgYV2cY",
    "youtubeProfile": "https://www.youtube.com/channel/UCBXlPLlFhymj2JRsva5fpLg",
    "officialImageSource": "https://www.lingatheboss.com/",
    "imageUrl": "assets/artists/linga-theboss-saved.jpg",
    "imagePosition": "center",
    "state": "TN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "petrina delacey": {
    "aliases": [
      "Petrina DeLacey"
    ],
    "website": "https://www.instagram.com/petrinadelacey/?hl=en",
    "instagramProfile": "https://www.instagram.com/petrinadelacey/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/00iDXs6D2a9UZCtqnDMGnY",
    "youtubeProfile": "https://www.youtube.com/channel/UCj6WadEE7fr76voQd3TBqKg",
    "officialImageSource": "https://www.instagram.com/petrinadelacey/?hl=en",
    "imageUrl": "assets/artists/petrina-delacey-saved.webp",
    "imagePosition": "center",
    "state": "CA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "queen lee": {
    "aliases": [
      "Queen Lee"
    ],
    "website": "https://www.instagram.com/iamceoaaliyah/?hl=en",
    "instagramProfile": "https://www.instagram.com/iamceoaaliyah/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/0ESxKUSobqG0GkLrxg77XS",
    "youtubeProfile": "https://www.youtube.com/@IamQueenLee",
    "officialImageSource": "https://www.instagram.com/iamceoaaliyah/?hl=en",
    "imageUrl": "assets/artists/queen-lee-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "biancallove": {
    "aliases": [
      "Biancallove",
      "Bianca Love"
    ],
    "website": "https://biancallove.com/",
    "instagramProfile": "https://www.instagram.com/biancallove/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/590hZkpFHGkCc4iBpDKXrY",
    "youtubeProfile": "https://www.youtube.com/channel/UCnZnD0K3pRkpwhn-EY24WAg",
    "officialImageSource": "https://biancallove.com/",
    "imageUrl": "assets/artists/biancallove-saved.jpg",
    "imagePosition": "center",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "joz": {
    "aliases": [
      "Joz",
      "Southside Joz"
    ],
    "website": "https://linktr.ee/southsideJoz",
    "instagramProfile": "https://www.instagram.com/southsidejoz/",
    "spotifyProfile": "https://open.spotify.com/artist/298PjvlXBVauDcpCjrl257",
    "youtubeProfile": "https://www.youtube.com/@SouthsideJoz",
    "officialImageSource": "https://open.spotify.com/artist/298PjvlXBVauDcpCjrl257",
    "imageUrl": "assets/artists/joz-spotify-primary.jpg",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "g.e.s.": {
    "aliases": [
      "G.E.S.",
      "G.E.S",
      "GES"
    ],
    "website": "https://www.instagram.com/gesmusicc/reels/",
    "instagramProfile": "https://www.instagram.com/gesmusicc/reels/",
    "spotifyProfile": "https://open.spotify.com/artist/1r0gAOldNSTyidXhWLDHTF",
    "youtubeProfile": "https://www.youtube.com/@gesmusiccc",
    "officialImageSource": "https://www.instagram.com/gesmusicc/reels/",
    "imageUrl": "assets/artists/g-e-s-voyagela-portrait.jpg",
    "imagePosition": "55% 25%",
    "sourceRegistryVerified": true
  },
  "yasmine jinelle": {
    "aliases": [
      "Yasmine Jinelle"
    ],
    "website": "https://www.instagram.com/yasminejinelle/",
    "instagramProfile": "https://www.instagram.com/yasminejinelle/",
    "spotifyProfile": "https://open.spotify.com/artist/3OCiWnwCNh7AzwVfKBai2i",
    "youtubeProfile": "https://music.youtube.com/channel/UCw3I0TR2c2xpB2TifYZPY2w",
    "officialImageSource": "https://www.instagram.com/yasminejinelle/",
    "imageUrl": "assets/artists/yasmine-jinelle-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "lyric the geenyus": {
    "aliases": [
      "Lyric The Geenyus"
    ],
    "website": "https://www.instagram.com/lyricthegeenyus/",
    "instagramProfile": "https://www.instagram.com/lyricthegeenyus/",
    "spotifyProfile": "https://open.spotify.com/artist/6Fo6hgETL8pUsJb4hoQhwv",
    "youtubeProfile": "https://www.youtube.com/channel/UCVopgdRdnJRERs14HHBwb9w",
    "officialImageSource": "https://www.instagram.com/lyricthegeenyus/",
    "imageUrl": "assets/artists/lyric-the-geenyus-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "afeni": {
    "aliases": [
      "Afeni"
    ],
    "website": "https://www.instagram.com/afenifrl/",
    "instagramProfile": "https://www.instagram.com/afenifrl/",
    "spotifyProfile": "https://open.spotify.com/artist/3x6BDfLBgSZo72lry8q2CL",
    "youtubeProfile": "https://www.youtube.com/channel/UC7ijuNEvB9WHgYsDcGtnGhw",
    "officialImageSource": "https://www.instagram.com/afenifrl/",
    "imageUrl": "assets/artists/afeni-official-2026-10-16.jpg",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "alexus snow": {
    "aliases": [
      "Alexus Snow"
    ],
    "website": "https://www.instagram.com/lifeofalexussnow/",
    "instagramProfile": "https://www.instagram.com/lifeofalexussnow/",
    "spotifyProfile": "https://open.spotify.com/artist/2XXLCJp5BnNxYmqxUA8gMV",
    "youtubeProfile": "https://www.youtube.com/channel/UCXAoqYA_PGKl0qLifTmijeg",
    "officialImageSource": "https://www.instagram.com/lifeofalexussnow/",
    "imageUrl": "assets/artists/alexus-snow-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "neisha glow": {
    "aliases": [
      "Neisha Glow"
    ],
    "website": "https://www.instagram.com/neishaglow/",
    "instagramProfile": "https://www.instagram.com/neishaglow/",
    "spotifyProfile": "https://open.spotify.com/artist/4VwM177wgcyEEDgKuuAhDz",
    "youtubeProfile": "https://www.youtube.com/@neishaglow/videos",
    "officialImageSource": "https://www.instagram.com/neishaglow/",
    "imageUrl": "assets/artists/neisha-glow-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "deonte hall": {
    "aliases": [
      "Deonte Hall"
    ],
    "website": "https://www.instagram.com/deontehall100",
    "instagramProfile": "https://www.instagram.com/deontehall100",
    "spotifyProfile": "https://open.spotify.com/artist/1o4z5bdBNIeJZGIHeseIhf",
    "youtubeProfile": "https://www.youtube.com/@deontehallofficial",
    "officialImageSource": "https://deontehall.com/index.php/about-deonte/",
    "imageUrl": "assets/artists/deonte-hall-saved.webp",
    "imagePosition": "center",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "alex jean": {
    "aliases": [
      "Alex Jean"
    ],
    "website": "https://alienzalive.com/artist/alex-jean/",
    "instagramProfile": "https://www.instagram.com/meaningalex/",
    "spotifyProfile": "https://open.spotify.com/artist/5qSM9F3Ei58tG08tXrJjSi",
    "youtubeProfile": "https://www.youtube.com/@Meaningalex",
    "officialImageSource": "https://alienzalive.com/artist/alex-jean/",
    "imageUrl": "assets/artists/alex-jean-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "gio.": {
    "aliases": [
      "gio.",
      "gio"
    ],
    "website": "https://www.wassupgio.com/",
    "instagramProfile": "https://www.instagram.com/wassupgio/",
    "spotifyProfile": "https://open.spotify.com/artist/5GevjOibFX6uwZ1mTYfhbn",
    "youtubeProfile": "https://www.youtube.com/channel/UCQm0f2MItHBDSLJ0GL4OaqA",
    "officialImageSource": "https://www.wassupgio.com/",
    "imageUrl": "assets/artists/gio-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "torey d'shaun": {
    "aliases": [
      "Torey D'Shaun",
      "Torey D'Shawn"
    ],
    "website": "https://toreydshaun.com/",
    "instagramProfile": "https://www.instagram.com/toreydshaun/",
    "spotifyProfile": "https://open.spotify.com/artist/78DvQP3rczGqfgEiLfFnCD",
    "youtubeProfile": "https://www.youtube.com/@toreydshaun",
    "officialImageSource": "https://toreydshaun.com/",
    "imageUrl": "assets/artists/torey-d-shaun-saved.jpg",
    "imagePosition": "center",
    "state": "IL",
    "country": "US",
    "label": "Reflection Music Group",
    "sourceRegistryVerified": true
  },
  "grits": {
    "aliases": [
      "GRITS",
      "Grits"
    ],
    "website": "https://www.instagram.com/officialgrits/",
    "instagramProfile": "https://www.instagram.com/officialgrits/",
    "spotifyProfile": "https://open.spotify.com/artist/6aUgzC0cMh0StjV7LyFEDr",
    "youtubeProfile": "https://music.youtube.com/@OfficialGRITS7",
    "officialImageSource": "https://www.instagram.com/officialgrits/",
    "imageUrl": "assets/artists/grits-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "nf": {
    "aliases": [
      "NF",
      "NF Real Music"
    ],
    "website": "https://www.nfrealmusic.com/",
    "instagramProfile": "https://www.instagram.com/nfrealmusic",
    "spotifyProfile": "https://open.spotify.com/artist/6fOMl44jA4Sp5b9PpYCkzz",
    "youtubeProfile": "https://www.youtube.com/channel/UCoRR6OLuIZ2-5VxtnQIaN2w",
    "officialImageSource": "https://www.nfrealmusic.com/",
    "imageUrl": "assets/artists/nf-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "nic d": {
    "aliases": [
      "Nic D",
      "NicD"
    ],
    "website": "https://www.instagram.com/iamnicd/?hl=en",
    "instagramProfile": "https://www.instagram.com/iamnicd/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/1XlLhtgJjC4ROQZilBZAvw",
    "youtubeProfile": "https://www.youtube.com/@iamnicd",
    "officialImageSource": "https://www.instagram.com/iamnicd/",
    "imageUrl": "assets/artists/nic-d-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "manafest": {
    "aliases": [
      "Manafest"
    ],
    "website": "https://manafest.com/",
    "instagramProfile": "https://www.instagram.com/manafest/",
    "spotifyProfile": "https://open.spotify.com/artist/4uOFEWy9mIcvQbr03IbPcL",
    "youtubeProfile": "https://www.youtube.com/@Manafest",
    "officialImageSource": "https://www.manafest.com/go",
    "imageUrl": "assets/artists/manafest-saved.jpg",
    "imagePosition": "center",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "pastor mike jr.": {
    "aliases": [
      "Pastor Mike Jr.",
      "Pastor Mike Jr",
      "PMJ"
    ],
    "website": "https://pastormikejr.com/",
    "instagramProfile": "https://www.instagram.com/pastormikejr",
    "spotifyProfile": "https://open.spotify.com/artist/1aNtFg4D7HdF8jOppyKpUS",
    "youtubeProfile": "https://www.youtube.com/channel/UCFS_59ybiLbrsZQ4tmghriQ",
    "officialImageSource": "https://pastormikejr.com/",
    "imageUrl": "assets/artists/pastor-mike-jr-saved.webp",
    "imagePosition": "center",
    "state": "AL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "nesk only": {
    "aliases": [
      "Nesk Only",
      "NESK ONLY"
    ],
    "website": "https://www.instagram.com/neskonly/?hl=en",
    "instagramProfile": "https://www.instagram.com/neskonly/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/4cR4F4mNehTHO2ut89kN00",
    "youtubeProfile": "https://www.youtube.com/@neskonly",
    "officialImageSource": "https://www.instagram.com/neskonly/",
    "imageUrl": "assets/artists/nesk-only-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "futuristic": {
    "aliases": [
      "Futuristic"
    ],
    "website": "https://futuristic.set.bio/",
    "instagramProfile": "https://www.instagram.com/onlyfuturistic",
    "spotifyProfile": "https://open.spotify.com/artist/5Z5jUyiNvFaqp0EVyLNf0p",
    "youtubeProfile": "https://www.youtube.com/channel/UCsHn-BXIByTjQaIf5CnZItw",
    "officialImageSource": "https://futuristic.set.bio/",
    "imageUrl": "assets/artists/futuristic-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "sondae": {
    "aliases": [
      "Sondae"
    ],
    "website": "https://www.instagram.com/thesondae/?hl=en",
    "instagramProfile": "https://www.instagram.com/thesondae/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/2PCl4hx9Qds8sjcnoWUdqp",
    "youtubeProfile": "https://www.youtube.com/@Sondae",
    "officialImageSource": "https://www.instagram.com/thesondae/",
    "imageUrl": "assets/artists/sondae-saved.webp",
    "imagePosition": "center",
    "state": "ENG",
    "country": "GB",
    "sourceRegistryVerified": true
  },
  "dee-1": {
    "aliases": [
      "Dee-1",
      "Dee 1"
    ],
    "website": "https://www.dee1music.com/",
    "instagramProfile": "https://www.instagram.com/dee1music/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/5qEZVKHzNjB8k5tAT41Iox",
    "youtubeProfile": "https://www.youtube.com/user/dee1music",
    "officialImageSource": "https://www.dee1music.com/",
    "imageUrl": "assets/artists/dee-1-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "kieran the light": {
    "aliases": [
      "Kieran the Light"
    ],
    "website": "https://www.instagram.com/kieranthelight/?hl=en",
    "instagramProfile": "https://www.instagram.com/kieranthelight/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/7pDD4BBx6S42ZX513NQdp1",
    "youtubeProfile": "https://www.youtube.com/@KieranTheLightOfficial",
    "officialImageSource": "https://www.instagram.com/kieranthelight/",
    "imageUrl": "assets/artists/kieran-the-light-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "childlike cici": {
    "aliases": [
      "Childlike CiCi",
      "Childlike Cici"
    ],
    "website": "https://www.childlikecici.com/",
    "instagramProfile": "https://www.instagram.com/childlikecici",
    "spotifyProfile": "https://open.spotify.com/artist/1cgfDToH1viXSfFzd5WOz1",
    "youtubeProfile": "https://www.youtube.com/@childlikecici",
    "officialImageSource": "https://www.childlikecici.com/",
    "imageUrl": "assets/artists/childlike-cici-saved.webp",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "yung kriss": {
    "aliases": [
      "Yung Kriss"
    ],
    "website": "https://www.yungkriss.com/",
    "instagramProfile": "https://www.instagram.com/yungkriss",
    "spotifyProfile": "https://open.spotify.com/artist/3JCk8XWIBcpA10QeM5tkbP",
    "youtubeProfile": "https://www.youtube.com/@YungKriss",
    "officialImageSource": "https://www.yungkriss.com/",
    "imageUrl": "assets/artists/yung-kriss-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "eluzai": {
    "aliases": [
      "Eluzai"
    ],
    "website": "https://www.instagram.com/the_eluzai/?hl=en",
    "instagramProfile": "https://www.instagram.com/the_eluzai/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/2N0c1H0QXGAfZQHASg7ir4",
    "youtubeProfile": "https://www.youtube.com/@eluzai",
    "officialImageSource": "https://www.instagram.com/the_eluzai/",
    "imageUrl": "assets/artists/eluzai-saved.webp",
    "imagePosition": "center",
    "state": "PA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "tylerhateslife": {
    "aliases": [
      "tylerhateslife",
      "Tyler Hates Life"
    ],
    "website": "https://www.instagram.com/tylerhateslife/?hl=en",
    "instagramProfile": "https://www.instagram.com/tylerhateslife/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/4z85Glof8wylJsLi93ukHm",
    "youtubeProfile": "https://www.youtube.com/@tylerhateslife1225",
    "officialImageSource": "https://www.instagram.com/tylerhateslife/",
    "imageUrl": "assets/artists/tylerhateslife-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "gavin the hotrod": {
    "aliases": [
      "Gavin the HotRod",
      "Gavin The HotRod"
    ],
    "website": "https://www.instagram.com/gavinthehotrod/",
    "instagramProfile": "https://www.instagram.com/gavinthehotrod/",
    "spotifyProfile": "https://open.spotify.com/artist/4PRtvcfM2vKDdLFAyGUMP7",
    "youtubeProfile": "https://www.youtube.com/channel/UC1RVgR716WN7mlx_1nXfZIA",
    "officialImageSource": "https://www.instagram.com/gavinthehotrod/",
    "imageUrl": "assets/artists/gavin-the-hotrod-saved.jpg",
    "imagePosition": "center",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "s.b.g.": {
    "aliases": [
      "S.B.G.",
      "SBG"
    ],
    "website": "https://www.instagram.com/official_s.b.g/",
    "instagramProfile": "https://www.instagram.com/official_s.b.g/",
    "spotifyProfile": "https://open.spotify.com/artist/6pK1mujh4dbxSysAJGVRzU",
    "youtubeProfile": "https://www.youtube.com/@official_s.b.g",
    "officialImageSource": "https://www.instagram.com/official_s.b.g/",
    "imageUrl": "assets/artists/s-b-g-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "aha gazelle": {
    "aliases": [
      "Aha Gazelle"
    ],
    "website": "https://www.itsahaman.com/",
    "instagramProfile": "https://www.instagram.com/ahagazelle",
    "spotifyProfile": "https://open.spotify.com/artist/7suLW93RkuQKWb4WTI5F14",
    "youtubeProfile": "https://www.youtube.com/channel/UCyfn6btWx4tB2RZy2nh27hw",
    "officialImageSource": "https://www.itsahaman.com/",
    "imageUrl": "assets/artists/aha-gazelle-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "lanell grant": {
    "aliases": [
      "LaNell Grant",
      "Lanell Grant"
    ],
    "website": "https://www.lanellgrant.com/",
    "instagramProfile": "https://www.instagram.com/lanellgrant/",
    "spotifyProfile": "https://open.spotify.com/artist/5HEhEhQL9w4ofcJ9kURFNQ",
    "youtubeProfile": "https://www.youtube.com/channel/UCo2499xJPW6P5_DTIJOSGzQ",
    "officialImageSource": "https://www.instagram.com/lanellgrant/",
    "imageUrl": "assets/artists/lanell-grant-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "mogli the iceburg": {
    "aliases": [
      "Mogli the Iceburg",
      "Mogli The Iceburg"
    ],
    "website": "https://www.instagram.com/moglitheiceburg/?hl=en",
    "instagramProfile": "https://www.instagram.com/moglitheiceburg/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/1SZikSUx9fZ2cUFjrmM6Sy",
    "youtubeProfile": "https://www.youtube.com/@moglitheiceburgYT",
    "officialImageSource": "https://www.instagram.com/moglitheiceburg/",
    "imageUrl": "assets/artists/mogli-the-iceburg-saved.webp",
    "imagePosition": "center",
    "state": "TN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "emanueldaprophet": {
    "aliases": [
      "EmanuelDaProphet",
      "Emanuel Da Prophet"
    ],
    "website": "https://www.instagram.com/emanueldaprophet/?hl=en",
    "instagramProfile": "https://www.instagram.com/emanueldaprophet/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/5P0vV6Fw0YTdumAPZSkkuC",
    "youtubeProfile": "https://www.youtube.com/@Emanueldaprophet",
    "officialImageSource": "https://www.instagram.com/emanueldaprophet/",
    "imageUrl": "assets/artists/emanueldaprophet-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "reece lache'": {
    "aliases": [
      "Reece Lache'",
      "Reece Lache"
    ],
    "website": "https://reecelache.com/",
    "instagramProfile": "https://www.instagram.com/reecelache/",
    "spotifyProfile": "https://open.spotify.com/artist/4JM7nxReyQzeaaafLkhQYe",
    "youtubeProfile": "https://www.youtube.com/@reecelache",
    "officialImageSource": "https://reecelache.com/",
    "imageUrl": "assets/artists/reece-lache-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "datin": {
    "aliases": [
      "Datin"
    ],
    "website": "https://www.themenacemovement.com/datin/",
    "instagramProfile": "https://www.instagram.com/datin_tripled/",
    "spotifyProfile": "https://open.spotify.com/artist/2ZNeZlHauwGYZ9XADyjSL4",
    "youtubeProfile": "https://www.youtube.com/@MenaceMovement",
    "officialImageSource": "https://www.instagram.com/datin_tripled/",
    "imageUrl": "assets/artists/datin-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "aasha marie": {
    "aliases": [
      "Aasha Marie"
    ],
    "website": "https://www.aashamarie.com/",
    "instagramProfile": "https://www.instagram.com/aasha.marie/",
    "spotifyProfile": "https://open.spotify.com/artist/2vJp4tlU8SMa4L8Rqc7bPv",
    "youtubeProfile": "https://www.youtube.com/channel/UCVhvyWAwPMLLJO013XmxR0Q",
    "officialImageSource": "https://www.aashamarie.com/",
    "imageUrl": "assets/artists/aasha-marie-saved.webp",
    "imagePosition": "center",
    "state": "FL",
    "country": "US",
    "label": "Reflection Music Group",
    "sourceRegistryVerified": true
  },
  "dj mykael v": {
    "aliases": [
      "DJ Mykael V",
      "DJ Mykael V Super Set"
    ],
    "website": "https://www.mykaelv.com/",
    "instagramProfile": "https://www.instagram.com/djmykaelv",
    "spotifyProfile": "https://open.spotify.com/artist/2WLOBjz9WOZrJcbS2w93zt",
    "youtubeProfile": "https://www.youtube.com/channel/UCMyVefu0Bw781NptODKb1hg",
    "officialImageSource": "https://www.mykaelv.com/",
    "imageUrl": "assets/artists/dj-mykael-v-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "heesun lee": {
    "aliases": [
      "Heesun Lee"
    ],
    "website": "https://www.heesunlee.com/",
    "instagramProfile": "https://www.instagram.com/msheesunlee/",
    "spotifyProfile": "https://open.spotify.com/artist/6T86uN02MAjAayagSHKIpA",
    "youtubeProfile": "https://www.youtube.com/@heesunleemusic",
    "officialImageSource": "https://www.heesunlee.com/",
    "imageUrl": "assets/artists/heesun-lee-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "ryan trey": {
    "aliases": [
      "Ryan Trey"
    ],
    "website": "https://www.ryantrey.com/",
    "instagramProfile": "https://www.instagram.com/ryantrey/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/5YHM0i7v5TqqibZhS0YiuX",
    "youtubeProfile": "https://www.youtube.com/channel/UCRn4v23xA7Z9MVSY1ToU_DA",
    "officialImageSource": "https://www.instagram.com/ryantrey/",
    "imageUrl": "assets/artists/ryan-trey-saved.jpg",
    "imagePosition": "center",
    "state": "GA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "jered sanders": {
    "aliases": [
      "Jered Sanders"
    ],
    "website": "https://www.instagram.com/jeredsanders/?hl=en",
    "instagramProfile": "https://www.instagram.com/jeredsanders/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/4kjg5xFLFVfWJFus3mwV5e",
    "youtubeProfile": "https://www.youtube.com/user/jeredsandersmusic",
    "officialImageSource": "https://www.instagram.com/jeredsanders/",
    "imageUrl": "assets/artists/jered-sanders-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "toschii": {
    "aliases": [
      "Toschii"
    ],
    "website": "https://www.instagram.com/toschiiofficial/?hl=en",
    "instagramProfile": "https://www.instagram.com/toschiiofficial/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/6wSzNgiOUV0rPug9vMP3ze",
    "youtubeProfile": "https://music.youtube.com/@ToschiiMusic",
    "officialImageSource": "https://www.instagram.com/toschiiofficial/",
    "imageUrl": "assets/artists/toschii-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "eli montanna": {
    "aliases": [
      "Eli Montanna",
      "ELI MONTANNA"
    ],
    "website": "https://www.instagram.com/elimontanna/",
    "instagramProfile": "https://www.instagram.com/elimontanna/",
    "spotifyProfile": "https://open.spotify.com/artist/6ppWmncyPtRcMeuaX43GVJ",
    "youtubeProfile": "https://www.youtube.com/channel/UCx056Cz75a8ro65Uun3dhFQ",
    "officialImageSource": "https://www.instagram.com/elimontanna/",
    "imageUrl": "assets/artists/eli-montanna-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "jwoodz": {
    "aliases": [
      "JWoodz",
      "J Woodz",
      "JWOODZ",
      "JWoods"
    ],
    "website": "https://www.instagram.com/jwoodzmuzic/",
    "instagramProfile": "https://www.instagram.com/jwoodzmuzic/",
    "spotifyProfile": "https://open.spotify.com/artist/1euV2O9oyOrwbwOoakx45f",
    "youtubeProfile": "https://www.youtube.com/channel/UC05qM50ZPmHvEjr8Sae3t7A",
    "officialImageSource": "https://www.instagram.com/jwoodzmuzic/",
    "imageUrl": "assets/artists/jwoodz-saved.webp",
    "imagePosition": "center",
    "state": "TX",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "kaden jordan": {
    "aliases": [
      "Kaden Jordan"
    ],
    "website": "https://kadenjordan.com/en-usd",
    "instagramProfile": "https://www.instagram.com/kadenjordann",
    "spotifyProfile": "https://open.spotify.com/artist/0mbpzxELAS9luV27PUDEZH",
    "youtubeProfile": "https://www.youtube.com/channel/UCHhuDxHS1hkCnWh2izXYkfg",
    "officialImageSource": "https://kadenjordan.com/",
    "imageUrl": "assets/artists/kaden-jordan-saved.webp",
    "imagePosition": "center",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "jimmy rock": {
    "aliases": [
      "JIMMY ROCK",
      "Jimmy Rock"
    ],
    "website": "https://www.instagram.com/jimmyrock/",
    "instagramProfile": "https://www.instagram.com/jimmyrock/",
    "spotifyProfile": "https://open.spotify.com/artist/6YN7TGi4ZlsAy38fZVPvkN",
    "youtubeProfile": "https://www.youtube.com/channel/UCCLbaoGsC-0wnAvr0Q3OMdg",
    "officialImageSource": "https://www.instagram.com/jimmyrock/",
    "imageUrl": "assets/artists/jimmy-rock-instagram-profile.jpg",
    "imagePosition": "50% 25%",
    "state": "OH",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "cj emulous": {
    "aliases": [
      "CJ Emulous",
      "C.J. Emulous",
      "CJ Emulous GLO.",
      "CJ Emulous GLO"
    ],
    "website": "https://www.cjemulous.com/",
    "instagramProfile": "https://www.instagram.com/cjemulous",
    "spotifyProfile": "https://open.spotify.com/artist/5Jgv9sRXt4V3TwSU1H41eQ",
    "youtubeProfile": "https://www.youtube.com/user/HisImageM",
    "officialImageSource": "https://www.cjemulous.com/",
    "imageUrl": "assets/artists/cj-emulous-official-performance-oct10.jpeg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "nxtmike": {
    "aliases": [
      "NXTMIKE"
    ],
    "website": "https://www.nxtmike.com/",
    "instagramProfile": "https://www.instagram.com/NXTMIKE_",
    "spotifyProfile": "https://open.spotify.com/artist/2yMOYu5UEVMeoZmBczRR5g",
    "youtubeProfile": "https://www.youtube.com/NXTMIKE",
    "officialImageSource": "https://www.nxtmike.com/about",
    "imageUrl": "assets/artists/nxtmike-about.webp",
    "imagePosition": "50% 15%",
    "state": "NC",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "chvrch562": {
    "aliases": [
      "CHVRCH562"
    ],
    "website": "https://www.instagram.com/chvrch562/",
    "instagramProfile": "https://www.instagram.com/chvrch562/",
    "spotifyProfile": "https://open.spotify.com/artist/5kQpwGLE4RmDMsIPqJ4Y5i",
    "youtubeProfile": "https://www.youtube.com/channel/UCpOq5kyjcag3fOkfOjG8qxw",
    "officialImageSource": "https://www.instagram.com/chvrch562/",
    "imageUrl": "assets/artists/chvrch562-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "mission": {
    "aliases": [
      "Mission"
    ],
    "website": "https://www.instagram.com/missionismusic/?hl=en",
    "instagramProfile": "https://www.instagram.com/missionismusic/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/02gxa3HE5O0zBKRjeDh6Ba",
    "youtubeProfile": "https://www.youtube.com/channel/UCBaU_Xh4fyokc-ckyCeYv3w",
    "officialImageSource": "https://www.instagram.com/missionismusic/?hl=en",
    "imageUrl": "assets/artists/mission-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "bigbreeze": {
    "aliases": [
      "BigBreeze",
      "Big Breeze"
    ],
    "website": "https://mokbpresents.com/artist/bigbreeze/",
    "instagramProfile": "https://www.instagram.com/_markelofficial/",
    "spotifyProfile": "https://open.spotify.com/artist/7wrWSJHfACjw7s7gYXOXTt",
    "youtubeProfile": "https://www.youtube.com/@TheOfficialMarkel",
    "officialImageSource": "https://open.spotify.com/artist/7wrWSJHfACjw7s7gYXOXTt",
    "imageUrl": "assets/artists/bigbreeze-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "c4 crotona": {
    "aliases": [
      "C4 Crotona"
    ],
    "website": "https://www.themenacemovement.com/c4-crotona/",
    "instagramProfile": "https://www.instagram.com/c4crotona_/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/1WlJORCWCG2F0TBI4sReri",
    "youtubeProfile": "https://www.youtube.com/@C4Crotona",
    "officialImageSource": "https://www.themenacemovement.com/c4-crotona/",
    "imageUrl": "assets/artists/c4-crotona-saved.webp",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "nathan davis jr.": {
    "aliases": [
      "Nathan Davis Jr.",
      "Nathan Davis Jr"
    ],
    "website": "https://www.iamndj.com/",
    "instagramProfile": "https://www.instagram.com/nathandavisjrndj",
    "spotifyProfile": "https://open.spotify.com/artist/24p0hSTqoxNsy89rKNrSDj",
    "youtubeProfile": "https://www.youtube.com/c/NathanDavisJr",
    "officialImageSource": "https://www.iamndj.com/",
    "imageUrl": "assets/artists/nathan-davis-jr-saved.webp",
    "imagePosition": "center",
    "state": "CA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "mayia": {
    "aliases": [
      "MAYIA",
      "Mayia"
    ],
    "website": "https://www.instagram.com/mayiawarren/?hl=en",
    "instagramProfile": "https://www.instagram.com/mayiawarren/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/6jwSYdglftKLb8vhvAfNag",
    "youtubeProfile": "https://www.youtube.com/@OFFICIALMAYIAWARREN",
    "officialImageSource": "https://www.instagram.com/mayiawarren/?hl=en",
    "imageUrl": "assets/artists/mayia-saved.webp",
    "imagePosition": "center",
    "state": "NC",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "trendsetter sense": {
    "aliases": [
      "Trendsetter Sense",
      "DJ Trendsetter Sense"
    ],
    "website": "https://www.instagram.com/trendsettersense/?hl=en",
    "instagramProfile": "https://www.instagram.com/trendsettersense/",
    "spotifyProfile": "https://open.spotify.com/artist/2zcu7rparMOCBU7ZaBMb4N",
    "youtubeProfile": "https://www.youtube.com/@TrendsetterSense/about",
    "officialImageSource": "https://www.instagram.com/trendsettersense/?hl=en",
    "imageUrl": "assets/artists/trendsetter-sense-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "monster tarver": {
    "aliases": [
      "Monster Tarver",
      "Tyrone Evans"
    ],
    "website": "https://www.themenacemovement.com/monster-tarver/",
    "instagramProfile": "https://www.instagram.com/monstertarver/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/2jsFUZcvMqEU9ay3BWHgAg",
    "youtubeProfile": "https://www.youtube.com/channel/UC8sHqu7bM_zfOK1dazpcOBw",
    "officialImageSource": "https://www.themenacemovement.com/monster-tarver/",
    "imageUrl": "assets/artists/monster-tarver-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "lul dreday": {
    "aliases": [
      "Lul DreDay",
      "Lul Dreday"
    ],
    "website": "https://www.instagram.com/luldreday/?hl=en",
    "instagramProfile": "https://www.instagram.com/luldreday/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/3iJk6wDUly0uF53bdlBfvT",
    "youtubeProfile": "https://www.youtube.com/channel/UC8Oiej_PXzv88c_M33KjBJg",
    "officialImageSource": "https://www.instagram.com/luldreday/?hl=en",
    "imageUrl": "assets/artists/lul-dreday-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "brinson": {
    "aliases": [
      "Brinson"
    ],
    "website": "https://godchaserz.com/",
    "instagramProfile": "https://www.instagram.com/godchaserz/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/2KuGCEmfjdATgtfBlmFMxS",
    "youtubeProfile": "https://www.youtube.com/user/BrinsonVEVO",
    "officialImageSource": "https://godchaserz.com/",
    "imageUrl": "assets/artists/brinson-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "alex zurdo": {
    "aliases": [
      "Alex Zurdo"
    ],
    "website": "https://www.alexzurdomusic.com/site/",
    "instagramProfile": "https://www.instagram.com/alexzurdomusic/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/0WI8OfWCRvK4nGHmKfFQmd",
    "youtubeProfile": "https://www.youtube.com/user/ALEXZURDOMUSIC",
    "officialImageSource": "https://www.alexzurdomusic.com/site/",
    "imageUrl": "assets/artists/alex-zurdo-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "key'ijah": {
    "aliases": [
      "Key'ijah"
    ],
    "website": "https://www.instagram.com/iamkeyijah/?hl=en",
    "instagramProfile": "https://www.instagram.com/iamkeyijah/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/5bLqm0pB0l0J5hRMXajA0S",
    "youtubeProfile": "https://www.youtube.com/@Official_Keyijah",
    "officialImageSource": "https://www.instagram.com/iamkeyijah/?hl=en",
    "imageUrl": "assets/artists/key-ijah-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "tha inspiration": {
    "aliases": [
      "Tha inspiration"
    ],
    "website": "https://www.instagram.com/tha.inspirati0n/",
    "instagramProfile": "https://www.instagram.com/tha.inspirati0n/",
    "spotifyProfile": "https://open.spotify.com/artist/1Jrih9sEoE7aI00lQ6dciO",
    "youtubeProfile": "https://www.youtube.com/@Thainspiration",
    "officialImageSource": "https://www.instagram.com/tha.inspirati0n/",
    "imageUrl": "assets/artists/tha-inspiration-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "nissi shalom": {
    "aliases": [
      "NISSI SHALOM"
    ],
    "website": "https://www.instagram.com/itsnissishalom/",
    "instagramProfile": "https://www.instagram.com/itsnissishalom/",
    "spotifyProfile": "https://open.spotify.com/artist/4WGlZzRh7PszMcCdPV80tj",
    "youtubeProfile": "https://www.youtube.com/@RighteousTM633",
    "officialImageSource": "https://www.instagram.com/itsnissishalom/",
    "imageUrl": "assets/artists/nissi-shalom-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "steveunordinary": {
    "aliases": [
      "SteveUnordinary"
    ],
    "website": "https://www.instagram.com/steveunordinary/?hl=en",
    "instagramProfile": "https://www.instagram.com/steveunordinary/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/3EcMKVigl7YMEeDmWGcezy",
    "youtubeProfile": "https://www.youtube.com/c/SteveOrdinary/videos",
    "officialImageSource": "https://www.instagram.com/steveunordinary/?hl=en",
    "imageUrl": "assets/artists/steveunordinary-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "jj chosen": {
    "aliases": [
      "JJ Chosen"
    ],
    "website": "https://www.instagram.com/jjchosenofficial/",
    "instagramProfile": "https://www.instagram.com/jjchosenofficial/",
    "spotifyProfile": "https://open.spotify.com/artist/62xS59NTx0ruEKAvlQshqB",
    "youtubeProfile": "https://www.youtube.com/channel/UCqTS2tmNKlvu8YNbX_7vGuQ",
    "officialImageSource": "https://www.instagram.com/jjchosenofficial/",
    "imageUrl": "assets/artists/jj-chosen-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "generation recovery": {
    "aliases": [
      "Generation Recovery"
    ],
    "website": "https://www.instagram.com/generationrecoverymusic/?hl=en",
    "instagramProfile": "https://www.instagram.com/generationrecoverymusic/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/3S5xX5qyLz6rHm9iobW1jS",
    "youtubeProfile": "",
    "officialImageSource": "https://www.instagram.com/generationrecoverymusic/?hl=en",
    "imageUrl": "assets/artists/generation-recovery-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "ifeargod": {
    "aliases": [
      "IFearGod"
    ],
    "website": "https://www.instagram.com/ifeargod3/",
    "instagramProfile": "https://www.instagram.com/ifeargod3/",
    "spotifyProfile": "https://open.spotify.com/artist/2UVyRB0Sb8BJQeuK3lmziU",
    "youtubeProfile": "https://www.youtube.com/channel/UC0WGs4a9ylf2cIlefObDZKw",
    "officialImageSource": "https://www.instagram.com/ifeargod3/",
    "imageUrl": "assets/artists/ifeargod-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "hy chu": {
    "aliases": [
      "Hy Chu"
    ],
    "website": "https://www.instagram.com/therealhychu/",
    "instagramProfile": "https://www.instagram.com/therealhychu/",
    "spotifyProfile": "https://open.spotify.com/artist/0dwtjZ8Egrjgf2Nf9DlaZk",
    "youtubeProfile": "https://www.youtube.com/channel/UC0GMYFL2ubouuGSxnmBTg8Q",
    "officialImageSource": "https://www.instagram.com/therealhychu/",
    "imageUrl": "assets/artists/hy-chu-saved.webp",
    "imagePosition": "center",
    "state": "CA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "vennisay": {
    "aliases": [
      "Vennisay"
    ],
    "website": "https://www.instagram.com/vennisay/?hl=en",
    "instagramProfile": "https://www.instagram.com/vennisay/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/47fuPz0K0cyruPcpXiBo2W",
    "youtubeProfile": "https://www.youtube.com/channel/UCRi6WTcaC__0ZWq_d2xJ_qw",
    "officialImageSource": "https://www.instagram.com/vennisay/?hl=en",
    "imageUrl": "assets/artists/vennisay-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "scarlito jr.": {
    "aliases": [
      "Scarlito Jr.",
      "Scarlito Jr"
    ],
    "website": "https://www.instagram.com/scarlitojr/",
    "instagramProfile": "https://www.instagram.com/scarlitojr/",
    "spotifyProfile": "https://open.spotify.com/artist/46UmMAKrHKTvwKAV5mrNsi",
    "youtubeProfile": "https://music.youtube.com/channel/UCSt6mc5-My-19YkXmMKhgFw",
    "officialImageSource": "https://www.instagram.com/scarlitojr/",
    "imageUrl": "assets/artists/scarlito-jr-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "j reborn": {
    "aliases": [
      "J Reborn"
    ],
    "website": "https://www.instagram.com/jreborn_official/",
    "instagramProfile": "https://www.instagram.com/jreborn_official/",
    "spotifyProfile": "https://open.spotify.com/artist/6qDQ0Rnp9bj86ZcsI4UkEX",
    "youtubeProfile": "https://www.youtube.com/channel/UCa2iewWs6MlV092uo0zulfQ",
    "officialImageSource": "https://www.instagram.com/jreborn_official/",
    "imageUrl": "assets/artists/j-reborn-saved.webp",
    "imagePosition": "center",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "dre skywalker": {
    "aliases": [
      "Dre Skywalker"
    ],
    "website": "https://www.instagram.com/dreskywalkerofficial/",
    "instagramProfile": "https://www.instagram.com/dreskywalkerofficial/",
    "spotifyProfile": "https://open.spotify.com/artist/6qE9NgK1b0kDnGUnGVh4zS",
    "youtubeProfile": "https://www.youtube.com/@Dre.Skywalker",
    "officialImageSource": "https://www.instagram.com/dreskywalkerofficial/",
    "imageUrl": "assets/artists/dre-skywalker-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "gabriel katon": {
    "aliases": [
      "Gabriel Katon"
    ],
    "website": "https://www.instagram.com/gabriel.katon/",
    "instagramProfile": "https://www.instagram.com/gabriel.katon/",
    "spotifyProfile": "https://open.spotify.com/artist/5G1xrscxyvpYHX72E108iW",
    "youtubeProfile": "https://www.youtube.com/channel/UCytJ0RS91XUJf4wYrmt3prQ",
    "officialImageSource": "https://www.instagram.com/gabriel.katon/",
    "imageUrl": "assets/artists/gabriel-katon-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "red tips": {
    "aliases": [
      "Red Tips"
    ],
    "website": "https://redtips.world/",
    "instagramProfile": "https://www.instagram.com/redtips.music/",
    "spotifyProfile": "https://open.spotify.com/artist/0e6JPJ634Hw3I95aKMEaD7",
    "youtubeProfile": "https://www.youtube.com/channel/UC1q_9w95T3eprZwAFTXyrUg",
    "officialImageSource": "https://www.instagram.com/redtips.music/",
    "imageUrl": "assets/artists/red-tips-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "dell mac": {
    "aliases": [
      "Dell Mac"
    ],
    "website": "https://www.instagram.com/dellmac301/?hl=en",
    "instagramProfile": "https://www.instagram.com/dellmac301/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/1EswPCHgI3tydeJlDVMEFl",
    "youtubeProfile": "https://www.youtube.com/channel/UClRb8RvKMxpM7rFlsd6P8RQ",
    "officialImageSource": "https://www.instagram.com/dellmac301/?hl=en",
    "imageUrl": "assets/artists/dell-mac-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "tommy royale": {
    "aliases": [
      "Tommy Royale"
    ],
    "website": "https://www.instagram.com/iamtommyroyale/?hl=en",
    "instagramProfile": "https://www.instagram.com/iamtommyroyale/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/0gqbW7Uf6BAWiAh5C6jlPs",
    "youtubeProfile": "https://music.youtube.com/channel/UC3CXVdZvDlK4HZtyuav26LQ",
    "officialImageSource": "https://www.instagram.com/iamtommyroyale/?hl=en",
    "imageUrl": "assets/artists/tommy-royale-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "ty brasel": {
    "aliases": [
      "Ty Brasel"
    ],
    "website": "https://youngtyman.com/",
    "instagramProfile": "https://www.instagram.com/Ty_Brasel",
    "spotifyProfile": "https://open.spotify.com/artist/419NjKezGEJOVPtiymCp2p",
    "youtubeProfile": "https://www.youtube.com/c/TyBrasel/about",
    "officialImageSource": "https://www.instagram.com/Ty_Brasel",
    "imageUrl": "assets/artists/ty-brasel-official-portrait-2026-10-13.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "j. monty": {
    "aliases": [
      "J. Monty",
      "J Monty"
    ],
    "website": "https://www.instagram.com/jmontystudios/?hl=en",
    "instagramProfile": "https://www.instagram.com/jmontystudios/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/65qv2AiHO3xVWAs4SCKx4O",
    "youtubeProfile": "https://www.youtube.com/@JMontystudios",
    "officialImageSource": "https://www.instagram.com/jmontystudios/?hl=en",
    "imageUrl": "assets/artists/j-monty-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "180mindset": {
    "aliases": [
      "180MINDSET",
      "180Mindset",
      "180 Mindset"
    ],
    "website": "https://linktr.ee/180mindsetmusic",
    "instagramProfile": "https://www.instagram.com/180mindset_/",
    "spotifyProfile": "https://open.spotify.com/artist/5TXulgcmXEBOWsKfTgkHIK",
    "youtubeProfile": "https://www.youtube.com/channel/UC4lBjJla_Acc-DFbKLXLvDQ?app=desktop",
    "officialImageSource": "https://open.spotify.com/artist/5TXulgcmXEBOWsKfTgkHIK",
    "imageUrl": "assets/artists/180mindset-primary.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "n!x": {
    "aliases": [
      "N!X"
    ],
    "website": "https://www.instagram.com/nixfromthe301/?hl=en",
    "instagramProfile": "https://www.instagram.com/nixfromthe301/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/5Lm6f1hGukpsGFbS2K5hKn",
    "youtubeProfile": "https://www.youtube.com/@Nixfromthe301",
    "officialImageSource": "https://open.spotify.com/artist/5Lm6f1hGukpsGFbS2K5hKn",
    "imageUrl": "assets/artists/n-x-spotify.jpg",
    "imagePosition": "50% 25%",
    "sourceRegistryVerified": true
  },
  "d riddick": {
    "aliases": [
      "D Riddick",
      "D. Riddick"
    ],
    "website": "https://linktr.ee/DRIDDICK",
    "instagramProfile": "https://www.instagram.com/driddickmusic/",
    "spotifyProfile": "https://open.spotify.com/artist/0Q6VFs5LFRjY42zvUmYRVx",
    "youtubeProfile": "https://www.youtube.com/channel/UCGp2WyPotoQRT0L58cM-j1A",
    "officialImageSource": "https://open.spotify.com/artist/0Q6VFs5LFRjY42zvUmYRVx",
    "imageUrl": "assets/artists/d-riddick-spotify.jpg",
    "imagePosition": "50% 25%",
    "sourceRegistryVerified": true
  },
  "howard langford": {
    "aliases": [
      "Howard Langford"
    ],
    "website": "https://www.instagram.com/howard_langfordiii/",
    "instagramProfile": "https://www.instagram.com/howard_langfordiii/",
    "spotifyProfile": "https://open.spotify.com/artist/6mpv6UPxnAAOGbp5JmMHbY",
    "youtubeProfile": "https://www.youtube.com/@howardlangfordmusic",
    "officialImageSource": "https://open.spotify.com/artist/6mpv6UPxnAAOGbp5JmMHbY",
    "imageUrl": "assets/artists/howard-langford-spotify.jpg",
    "imagePosition": "50% 25%",
    "sourceRegistryVerified": true
  },
  "lj the messenger": {
    "aliases": [
      "Lj the Messenger"
    ],
    "website": "https://www.instagram.com/ljthemessenger/",
    "instagramProfile": "https://www.instagram.com/ljthemessenger/",
    "spotifyProfile": "https://open.spotify.com/artist/1wxZ1Mv6pAQbaqh30Nq6hB",
    "youtubeProfile": "https://www.youtube.com/@ljthemessenger",
    "officialImageSource": "https://open.spotify.com/artist/1wxZ1Mv6pAQbaqh30Nq6hB",
    "imageUrl": "assets/artists/lj-the-messenger-spotify.jpg",
    "imagePosition": "50% 25%",
    "state": "WI",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "deon": {
    "aliases": [
      "DEON"
    ],
    "website": "https://www.instagram.com/wayofdeon/?hl=en",
    "instagramProfile": "https://www.instagram.com/wayofdeon/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/4kt0dkHxgthY7GMdG4G5dh",
    "youtubeProfile": "https://www.youtube.com/channel/UC7syo-HdRcOJ-2EdT0HMKVg",
    "officialImageSource": "https://open.spotify.com/artist/4kt0dkHxgthY7GMdG4G5dh",
    "imageUrl": "assets/artists/deon-spotify.jpg",
    "imagePosition": "50% 25%",
    "sourceRegistryVerified": true
  },
  "man of faith": {
    "aliases": [
      "Man Of FAITH"
    ],
    "website": "https://www.manoffaithmusic.com/home",
    "instagramProfile": "https://www.instagram.com/realmanoffaith",
    "spotifyProfile": "https://open.spotify.com/artist/1N0uKYpKssjI5qrebCKMPo",
    "youtubeProfile": "https://www.youtube.com/channel/UChxkZuakN_vF7zTuo7BN2Uw",
    "officialImageSource": "https://open.spotify.com/artist/1N0uKYpKssjI5qrebCKMPo",
    "imageUrl": "assets/artists/man-of-faith-primary.jpg",
    "imagePosition": "50% 0%",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "bobby real montgomery": {
    "aliases": [
      "Bobby Real Montgomery"
    ],
    "website": "https://www.n1m.com/bobbyrealmontgomery",
    "instagramProfile": "https://www.instagram.com/bobbyrealmontgomery/",
    "spotifyProfile": "https://open.spotify.com/artist/35u7n4Uh12dckKc6CbDYzR",
    "youtubeProfile": "https://www.youtube.com/@bobbyrealmontgomery",
    "officialImageSource": "assets/artists/bobby-real-montgomery-artist-supplied.png",
    "imageUrl": "assets/artists/bobby-real-montgomery-artist-supplied.png",
    "imagePosition": "50% 0%",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "dj promote": {
    "aliases": [
      "DJ Promote"
    ],
    "website": "https://www.instagram.com/djpromote/",
    "instagramProfile": "https://www.instagram.com/djpromote/",
    "spotifyProfile": "https://open.spotify.com/artist/1Uj1FslyKX0hOI9jM4ITDJ",
    "youtubeProfile": "https://www.youtube.com/djpromote",
    "officialImageSource": "https://www.instagram.com/djpromote/p/Caqy1SesDBK/",
    "imageUrl": "assets/artists/dj-promote-primary.jpg",
    "imagePosition": "50% 35%",
    "state": "TX",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "eli williams": {
    "aliases": [
      "Eli Williams",
      "DJ Eli Williams"
    ],
    "website": "https://www.instagram.com/eliwilliamssss/",
    "instagramProfile": "https://www.instagram.com/eliwilliamssss/",
    "spotifyProfile": "https://open.spotify.com/artist/6cpRgzScOKkKse4SlMd97y",
    "youtubeProfile": "https://www.youtube.com/channel/UCfJc87Y4aHptUDMGrwxZNkg",
    "officialImageSource": "https://www.instagram.com/eliwilliamssss/p/Ddj51oflvyO/",
    "imageUrl": "assets/artists/dj-eli-williams-primary.jpg",
    "imagePosition": "50% 20%",
    "sourceRegistryVerified": true
  },
  "jbthapreacher": {
    "aliases": [
      "JBthaPreacher",
      "JBthePreacher",
      "JB Tha Preacher",
      "JB the Preacher"
    ],
    "website": "https://www.instagram.com/jbthapreacher/?hl=en",
    "instagramProfile": "https://www.instagram.com/jbthapreacher/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/6ShMmu8ZCu6MUoJfui5YK6",
    "youtubeProfile": "https://music.youtube.com/channel/UCgA6yMDyea-g30NpEgB_tkg",
    "officialImageSource": "https://open.spotify.com/artist/6ShMmu8ZCu6MUoJfui5YK6",
    "imageUrl": "assets/artists/jbthapreacher-primary.jpg",
    "imagePosition": "50% 20%",
    "state": "CA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "heiressirami": {
    "aliases": [
      "HeiressIrami",
      "Heiress Irami"
    ],
    "website": "https://linktr.ee/heiressirami?ltsid=99850e3d-fa84-43c4-96fc-d4db3d4e3f45",
    "instagramProfile": "https://www.instagram.com/itsheiressirami/",
    "spotifyProfile": "https://open.spotify.com/artist/5kq0WAm6kDMOKtF499g0eg",
    "youtubeProfile": "https://www.youtube.com/@ItsHeiressirami",
    "officialImageSource": "assets/artists/heiressirami-owner-supplied.png",
    "imageUrl": "assets/artists/heiressirami-owner-supplied.png",
    "imagePosition": "50% 35%",
    "state": "VA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "giovani": {
    "aliases": [
      "GIOVANI",
      "Giovani Santiago"
    ],
    "website": "https://www.instagram.com/giovani.music/",
    "instagramProfile": "https://www.instagram.com/giovani.music/",
    "spotifyProfile": "https://open.spotify.com/artist/24ChasRK4LlBoGdhRvSCRG",
    "youtubeProfile": "https://www.youtube.com/@giovanimusic",
    "officialImageSource": "https://i.scdn.co/image/ab6761670000ecd462ecb68de69b8e7cd581bf91",
    "imageUrl": "assets/artists/giovani-primary.jpg",
    "imagePosition": "45% 40%",
    "sourceRegistryVerified": true
  },
  "aftrthght": {
    "aliases": [
      "aftrthght"
    ],
    "website": "https://www.instagram.com/aftrthght/",
    "instagramProfile": "https://www.instagram.com/aftrthght/",
    "spotifyProfile": "https://open.spotify.com/artist/0m4Lfr9tvsHyYOUWhsbSKY",
    "youtubeProfile": "https://www.youtube.com/channel/UC-DgRUfLZdZKE24F0bMDgog",
    "officialImageSource": "https://www.instagram.com/aftrthght/p/DbWrsRYuOqd/",
    "imageUrl": "assets/artists/aftrthght-instagram-portrait.jpg",
    "imagePosition": "50% 55%",
    "sourceRegistryVerified": true
  },
  "rio 24k": {
    "aliases": [
      "Rio 24k"
    ],
    "website": "https://www.instagram.com/rio_24k/",
    "instagramProfile": "https://www.instagram.com/rio_24k/",
    "spotifyProfile": "https://open.spotify.com/artist/6VLGDCGey64ClZ2qsWusGv",
    "youtubeProfile": "https://www.youtube.com/channel/UCy-zFguTOr3gYc5-6gywM2A",
    "officialImageSource": "https://www.instagram.com/rio_24k/",
    "imageUrl": "assets/artists/rio-24k-approved-oct2.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "christrebel": {
    "aliases": [
      "christrebel"
    ],
    "website": "https://www.instagram.com/christrebel/",
    "instagramProfile": "https://www.instagram.com/christrebel/",
    "spotifyProfile": "https://open.spotify.com/artist/3DRD5UjpSvCHkYvNj8PYuS",
    "youtubeProfile": "https://www.youtube.com/@christrebel",
    "officialImageSource": "https://www.instagram.com/christrebel/",
    "imageUrl": "assets/artists/christrebel-approved-oct2.png",
    "imagePosition": "50% 0%",
    "state": "NJ",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "daeshawn forrest": {
    "aliases": [
      "DaeShawn Forrest",
      "Daeshawn Forrest"
    ],
    "website": "https://www.instagram.com/daeshawnforrest/",
    "instagramProfile": "https://www.instagram.com/daeshawnforrest/",
    "spotifyProfile": "https://open.spotify.com/artist/2XdyspU05FgF3PTKuJ7UBK",
    "youtubeProfile": "https://www.youtube.com/@DaeShawnForrest",
    "officialImageSource": "https://www.instagram.com/daeshawnforrest/",
    "imageUrl": "assets/artists/daeshawn-forrest-approved-oct2.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "kevi morse": {
    "aliases": [
      "Kevi Morse"
    ],
    "website": "https://www.instagram.com/iamkevimorse/",
    "instagramProfile": "https://www.instagram.com/iamkevimorse/",
    "spotifyProfile": "https://open.spotify.com/artist/5SdVvihy2l8X53RTh3uW0l",
    "youtubeProfile": "https://www.youtube.com/@KeviMorse",
    "officialImageSource": "https://www.instagram.com/iamkevimorse/",
    "imageUrl": "assets/artists/kevi-morse-approved-oct2.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "jamil": {
    "aliases": [
      "Jamil"
    ],
    "website": "https://linktr.ee/jamilofficial",
    "instagramProfile": "https://www.instagram.com/jamilofficial/reels/",
    "spotifyProfile": "https://open.spotify.com/artist/4JDmvmyrWfrOVik0WkuoSu",
    "youtubeProfile": "https://www.youtube.com/@jamilofficialmusic",
    "officialImageSource": "https://linktr.ee/jamilofficial?utm_source=ig&utm_medium=social&utm_content=link_in_bio&fbclid=PAZXh0bgNhZW0DMTAwAHBkb2YCc3J0YwZhcHBfaWQPOTM2NjE5NzQzMzkyNDU5AAGnSSIuTJzcuDcu0gUrgT7bkRrUTydrhDQKWu9ZkizlPim2puv6P3Q1QG8C-MU_aem_h3k6MBUaAPf4j1LhwVrhRw",
    "imageUrl": "assets/artists/jamil-approved-oct2.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "zenwi": {
    "aliases": [
      "Zenwi"
    ],
    "website": "https://www.instagram.com/zenwiofficial/",
    "instagramProfile": "https://www.instagram.com/zenwiofficial/",
    "spotifyProfile": "https://open.spotify.com/artist/4Kna9Cbz08tcCg6wPU0umo",
    "youtubeProfile": "https://www.youtube.com/@Zenwiofficial",
    "officialImageSource": "https://www.instagram.com/zenwiofficial/",
    "imageUrl": "assets/artists/zenwi-approved-oct2.jpg",
    "imagePosition": "50% 25%",
    "state": "FL",
    "country": "US",
    "label": "Zyatid Records",
    "sourceRegistryVerified": true
  },
  "jaylxn": {
    "aliases": [
      "JAYLXN",
      "Jaylxn",
      "Jaylxn; JAYLXN"
    ],
    "website": "https://linktr.ee/jaylxn7",
    "instagramProfile": "https://www.instagram.com/jaylxn.7/",
    "spotifyProfile": "https://open.spotify.com/artist/3KtSyUubWkv2gpAHQhrrig",
    "youtubeProfile": "https://www.youtube.com/channel/UCRUlW4aTIVlV_BK4R7UDNCw",
    "officialImageSource": "https://www.instagram.com/jaylxn.7/",
    "imageUrl": "assets/artists/jaylxn-approved-oct2.jpg",
    "imagePosition": "50% 30%",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "nehemiah": {
    "aliases": [
      "Nehemiah",
      "its_nehe02",
      "Nehemiah; its_nehe02"
    ],
    "website": "https://linktr.ee/nehemiah02",
    "instagramProfile": "https://www.instagram.com/its_nehe02/",
    "spotifyProfile": "https://open.spotify.com/artist/7fdG0HcxQczr1nxVlX4BYj",
    "youtubeProfile": "https://music.youtube.com/channel/UCHnQofOxuVcQuq-gyhzO3Tw",
    "officialImageSource": "https://www.instagram.com/its_nehe02/",
    "imageUrl": "assets/artists/nehemiah-approved-oct2.jpg",
    "imagePosition": "50% 20%",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "wiff.p": {
    "aliases": [
      "Wiff.P",
      "Wiff Paul",
      "Wiff.P; Wiff Paul"
    ],
    "website": "https://www.instagram.com/wiff.p/",
    "instagramProfile": "https://www.instagram.com/wiff.p/",
    "spotifyProfile": "https://open.spotify.com/artist/1YgeYoQhwplwgLQj0gpogs",
    "youtubeProfile": "https://www.youtube.com/channel/UCHqUPmNbIMp_CKMWnZPWmwQ",
    "officialImageSource": "https://www.instagram.com/crownless_kingz/p/CnvVQOzMIej/",
    "imageUrl": "assets/artists/wiff-p-live-performance.webp",
    "imagePosition": "50% 0%",
    "label": "Crownless Kingz",
    "sourceRegistryVerified": true
  },
  "dondrae": {
    "aliases": [
      "Dondrae",
      "HypeGodDrae",
      "Dondrae; HypeGodDrae"
    ],
    "website": "https://hyperfollow.com/dondrae",
    "instagramProfile": "https://www.instagram.com/iamdondrae/",
    "spotifyProfile": "https://open.spotify.com/artist/2AVqUkF20rb8UuA4J6jEaz",
    "youtubeProfile": "https://www.youtube.com/@dondrae7791",
    "officialImageSource": "https://www.instagram.com/iamdondrae/",
    "imageUrl": "assets/artists/dondrae-approved-oct2.jpg",
    "imagePosition": "50% 25%",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "h.u.r.t.": {
    "aliases": [
      "H.U.R.T.",
      "HURT",
      "HURT RPH",
      "H.U.R.T.; HURT; HURT RPH"
    ],
    "website": "https://linktr.ee/hurt_rph",
    "instagramProfile": "https://www.instagram.com/hurt_rph/",
    "spotifyProfile": "https://open.spotify.com/artist/1mOPjLn8di3tMig4uO4Fgq",
    "youtubeProfile": "https://www.youtube.com/c/RPHEXPERIENCE",
    "officialImageSource": "https://www.instagram.com/hurt_rph/",
    "imageUrl": "assets/artists/h-u-r-t-approved-oct2.jpg",
    "imagePosition": "50% 30%",
    "label": "RPH",
    "sourceRegistryVerified": true
  },
  "kenny jenkins": {
    "aliases": [
      "Kenny Jenkins",
      "Malaki The Messenger",
      "Jesus Junki3",
      "Kenny Jenkins; Malaki The Messenger; Jesus Junki3"
    ],
    "website": "https://www.jesusjunki3movement.org/",
    "instagramProfile": "https://www.instagram.com/jesusjunki3_mtm/",
    "spotifyProfile": "https://open.spotify.com/artist/0jsCVNpeQcIkpAZjDIFhOC",
    "youtubeProfile": "https://www.youtube.com/@Kenny_Jenkins/playlists",
    "officialImageSource": "https://www.instagram.com/jesusjunki3_mtm/",
    "imageUrl": "assets/artists/kenny-jenkins-approved-oct2.jpg",
    "imagePosition": "50% 20%",
    "label": "Jesus Junki3 Movement",
    "sourceRegistryVerified": true
  },
  "xerogangg": {
    "aliases": [
      "Xerogangg",
      "XeroGangg",
      "Xerogangg; XeroGangg"
    ],
    "website": "https://www.xerogangg.com/",
    "instagramProfile": "https://www.instagram.com/xerogangg/",
    "spotifyProfile": "https://open.spotify.com/artist/1sq5xsce5ii8YhcTdaWWRw",
    "youtubeProfile": "https://www.youtube.com/channel/UCt80G2WMW5iNgU_ID8So05g",
    "officialImageSource": "https://www.instagram.com/xerogangg/",
    "imageUrl": "assets/artists/xerogangg-approved-oct2.jpg",
    "imagePosition": "50% 15%",
    "sourceRegistryVerified": true
  },
  "dontae": {
    "aliases": [
      "Dontae",
      "HogMob Dontae",
      "Dontae Ralston",
      "Dontae; HogMob Dontae; Dontae Ralston"
    ],
    "website": "https://linktr.ee/hogmob_dontae",
    "instagramProfile": "https://www.instagram.com/hogmob_dontae/",
    "spotifyProfile": "https://open.spotify.com/artist/70AObzxCT4x5E2JotLVZKF",
    "youtubeProfile": "https://www.youtube.com/playlist?list=PLM2fwrC5RrszW42dkY6tUOi6AKMSor3UZ",
    "officialImageSource": "https://www.instagram.com/hogmob_dontae/",
    "imageUrl": "assets/artists/dontae-approved-oct2.jpg",
    "imagePosition": "50% 30%",
    "state": "CA",
    "label": "HOGMOB Ministries",
    "sourceRegistryVerified": true
  },
  "mikeysochristian": {
    "aliases": [
      "MikeySoChristian",
      "Mikey So Christian",
      "MikeySoChristian; Mikey So Christian"
    ],
    "website": "https://linktr.ee/mikeysochristian",
    "instagramProfile": "https://www.instagram.com/mikeysochristian/",
    "spotifyProfile": "https://open.spotify.com/artist/006WEcVc11G2pFBmuNAjLU",
    "youtubeProfile": "https://www.youtube.com/@MikeySoChristian",
    "officialImageSource": "https://www.instagram.com/mikeysochristian/",
    "imageUrl": "assets/artists/mikeysochristian-approved-oct2.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "arize": {
    "aliases": [
      "Arize",
      "Arize209",
      "Alex Lisea",
      "Arize; Arize209; Alex Lisea"
    ],
    "website": "https://linktr.ee/arize209",
    "instagramProfile": "https://www.instagram.com/arize209/",
    "spotifyProfile": "https://open.spotify.com/artist/3HAB7efekWyjbapGBloqg9",
    "youtubeProfile": "https://www.youtube.com/user/RizeNShineRecords",
    "officialImageSource": "https://www.instagram.com/arize209/",
    "imageUrl": "assets/artists/arize-approved-oct2.jpg",
    "imagePosition": "50% 30%",
    "state": "CA",
    "country": "US",
    "label": "Rize N Shine",
    "sourceRegistryVerified": true
  },
  "drew ava": {
    "aliases": [
      "Drew Ava",
      "DrewAva",
      "Drew Ava; DrewAva"
    ],
    "website": "https://linktr.ee/Drewava",
    "instagramProfile": "https://www.instagram.com/officialdrewava/",
    "spotifyProfile": "https://open.spotify.com/artist/1kuocA53e2MltklnSFSiGR",
    "youtubeProfile": "https://www.youtube.com/c/DrewAva",
    "officialImageSource": "https://www.instagram.com/officialdrewava/",
    "imageUrl": "assets/artists/drew-ava-approved-oct2.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "mike servin": {
    "aliases": [
      "Mike Servin"
    ],
    "website": "https://mikeservin.com/",
    "instagramProfile": "https://www.instagram.com/servinmike20/",
    "spotifyProfile": "https://open.spotify.com/artist/11pxA7iRT74yfvdJPbUym8",
    "youtubeProfile": "https://www.youtube.com/@ServinMike20",
    "officialImageSource": "https://www.instagram.com/servinmike20/",
    "imageUrl": "assets/artists/mike-servin-approved-oct2.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "kg santiago": {
    "aliases": [
      "KG Santiago",
      "K.G. Santiago",
      "KG Santiago; K.G. Santiago"
    ],
    "website": "https://open.spotify.com/artist/1lHtwwAfyruKIskYFkIZ0T",
    "instagramProfile": "",
    "spotifyProfile": "https://open.spotify.com/artist/1lHtwwAfyruKIskYFkIZ0T",
    "youtubeProfile": "https://www.youtube.com/channel/UCQH15gaajVwKtOSxq1EEKMQ",
    "officialImageSource": "https://open.spotify.com/artist/1lHtwwAfyruKIskYFkIZ0T",
    "imageUrl": "assets/artists/kg-santiago-approved-oct2.png",
    "imagePosition": "100% 45%",
    "label": "KMF / God First Muzic",
    "sourceRegistryVerified": true
  },
  "da young disciples": {
    "aliases": [
      "Da Young Disciples",
      "DaYoungDisciples",
      "Da Young Disciples; DaYoungDisciples"
    ],
    "website": "https://linktr.ee/dayoungdisciples",
    "instagramProfile": "https://www.instagram.com/da_young_disciples/",
    "spotifyProfile": "https://open.spotify.com/artist/4YoQDM4ZScfTxngKQUS7SV",
    "youtubeProfile": "https://www.youtube.com/@dayoungdisciples",
    "officialImageSource": "https://www.instagram.com/da_young_disciples/",
    "imageUrl": "assets/artists/da-young-disciples-approved-oct2.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "b-wade sbg": {
    "aliases": [
      "B-Wade SBG",
      "B Wade SBG",
      "Bobby Wade Sr.",
      "B-Wade SBG; B Wade SBG; Bobby Wade Sr."
    ],
    "website": "https://www.instagram.com/b.wade_sbg_music/",
    "instagramProfile": "https://www.instagram.com/b.wade_sbg_music/",
    "spotifyProfile": "https://open.spotify.com/artist/7dCWCRBrs0KKv90NHuo1n9",
    "youtubeProfile": "https://www.youtube.com/channel/UCEh_A-AMAN6CJLfdfYl5zhA",
    "officialImageSource": "https://www.instagram.com/b.wade_sbg_music/",
    "imageUrl": "assets/artists/b-wade-sbg-approved-oct2.jpg",
    "imagePosition": "50% 0%",
    "label": "Resurrection Records",
    "sourceRegistryVerified": true
  },
  "big rev.": {
    "aliases": [
      "Big Rev.",
      "Big Rev",
      "John Michael Blount",
      "Big Rev.; Big Rev; John Michael Blount"
    ],
    "website": "https://niyacrims21.wixsite.com/bigrevnsonministry",
    "instagramProfile": "https://www.instagram.com/bigrev0723/",
    "spotifyProfile": "https://open.spotify.com/artist/0TxHiR55tyx1SDAk9x5PKu",
    "youtubeProfile": "https://www.youtube.com/@bigrev.1464",
    "officialImageSource": "https://www.instagram.com/bigrev0723/",
    "imageUrl": "assets/artists/big-rev-approved-oct2.jpg",
    "imagePosition": "50% 30%",
    "label": "Resurrection Records",
    "sourceRegistryVerified": true
  },
  "l.o.g.": {
    "aliases": [
      "L.O.G.",
      "LOG918",
      "Logan Scott",
      "L.O.G.; LOG918; Logan Scott"
    ],
    "website": "https://www.instagram.com/l.o.g.918/",
    "instagramProfile": "https://www.instagram.com/l.o.g.918/",
    "spotifyProfile": "",
    "youtubeProfile": "https://www.youtube.com/@LOG918",
    "officialImageSource": "https://www.instagram.com/l.o.g.918/",
    "imageUrl": "assets/artists/l-o-g-approved-oct2.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "a.i. the anomaly": {
    "aliases": [
      "A.I. The Anomaly",
      "AI The Anomaly"
    ],
    "website": "https://www.aitheanomaly.com/",
    "instagramProfile": "https://www.instagram.com/aitheanomaly/",
    "spotifyProfile": "https://open.spotify.com/artist/6HvphSwjzZrs93AEtL2ZIm",
    "youtubeProfile": "https://www.youtube.com/channel/UCoRopeFhNhRbocpiXV0hqyw",
    "officialImageSource": "https://www.instagram.com/aitheanomaly/",
    "imageUrl": "assets/artists/a-i-the-anomaly-verified-oct3.jpg",
    "imagePosition": "50% 80%",
    "state": "NY",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "selah the corner": {
    "aliases": [
      "Selah the Corner"
    ],
    "website": "https://www.instagram.com/iamthacorner/",
    "instagramProfile": "https://www.instagram.com/iamthacorner/",
    "spotifyProfile": "https://open.spotify.com/artist/5RGpSLDa24rgCKsKIiGuwn",
    "youtubeProfile": "",
    "officialImageSource": "https://www.instagram.com/iamthacorner/",
    "imageUrl": "assets/artists/selah-the-corner-verified-oct3.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "bumps inf": {
    "aliases": [
      "Bumps INF",
      "Bumps Inf"
    ],
    "website": "https://linktr.ee/Bumpsinf",
    "instagramProfile": "https://www.instagram.com/bumpsinf/",
    "spotifyProfile": "https://open.spotify.com/artist/0kbnFIVENMVtl0VBSwdysP",
    "youtubeProfile": "https://youtube.com/user/MsBumpsinf",
    "officialImageSource": "https://www.instagram.com/bumpsinf/",
    "imageUrl": "assets/artists/bumps-inf-verified-oct3.jpg",
    "imagePosition": "50% 28%",
    "sourceRegistryVerified": true
  },
  "young bro": {
    "aliases": [
      "Young Bro",
      "Young Bro 356"
    ],
    "website": "https://linktr.ee/youngbro",
    "instagramProfile": "https://www.instagram.com/youngbro356/",
    "spotifyProfile": "https://open.spotify.com/artist/1fZhopeuReQRdzwwJ8leIQ",
    "youtubeProfile": "https://www.youtube.com/youngbro",
    "officialImageSource": "https://www.instagram.com/youngbro356/",
    "imageUrl": "assets/artists/young-bro-verified-oct3.jpg",
    "imagePosition": "50% 18%",
    "sourceRegistryVerified": true
  },
  "kj-52": {
    "aliases": [
      "KJ-52",
      "KJ52",
      "KJ 52"
    ],
    "website": "https://www.kj52.com",
    "instagramProfile": "https://www.instagram.com/kj52instagram/",
    "spotifyProfile": "https://open.spotify.com/artist/0kSHocNBxQeP9pr25l1scP",
    "youtubeProfile": "https://www.youtube.com/channel/UC2IaDmgY_Jfq_JYTzHLQZlQ",
    "officialImageSource": "https://www.instagram.com/kj52instagram/",
    "imageUrl": "assets/artists/kj-52-verified-oct3.jpg",
    "imagePosition": "70% center",
    "sourceRegistryVerified": true
  },
  "eshon burgundy": {
    "aliases": [
      "Eshon Burgundy"
    ],
    "website": "https://linktr.ee/eshonbombay",
    "instagramProfile": "https://www.instagram.com/eshonburgundy/",
    "spotifyProfile": "https://open.spotify.com/artist/25VsRrXJg8wvvMSSVwmp8E",
    "youtubeProfile": "https://www.youtube.com/channel/UCAN1_L-yvQTLl-DAcxrZCPA",
    "officialImageSource": "https://www.instagram.com/eshonburgundy/",
    "imageUrl": "assets/artists/eshon-burgundy-verified-oct3.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "sho baraka": {
    "aliases": [
      "Sho Baraka"
    ],
    "website": "https://www.shobaraka.com",
    "instagramProfile": "https://www.instagram.com/amishobaraka/",
    "spotifyProfile": "https://open.spotify.com/artist/3dpswct31rsudWf8ZASWZe",
    "youtubeProfile": "https://www.youtube.com/shobarakashow",
    "officialImageSource": "https://www.instagram.com/amishobaraka/",
    "imageUrl": "assets/artists/sho-baraka-verified-oct3.jpg",
    "imagePosition": "center",
    "state": "GA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "shai linne": {
    "aliases": [
      "Shai Linne"
    ],
    "website": "https://linktr.ee/shailinne",
    "instagramProfile": "https://www.instagram.com/shailinne/",
    "spotifyProfile": "https://open.spotify.com/artist/5IOZCSuYRrid1baINgoKIQ",
    "youtubeProfile": "https://www.youtube.com/channel/UC2nhpzxan_LZWRAJ9KSjbNw",
    "officialImageSource": "https://www.instagram.com/shailinne/",
    "imageUrl": "assets/artists/shai-linne-verified-oct3.jpg",
    "imagePosition": "center",
    "state": "TX",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "thi'sl": {
    "aliases": [
      "Thi'sl",
      "Thizl"
    ],
    "website": "https://www.instagram.com/thisl/",
    "instagramProfile": "https://www.instagram.com/thisl/",
    "spotifyProfile": "https://open.spotify.com/artist/1Q45nhioxaxZTDjR0iaMWp",
    "youtubeProfile": "https://www.youtube.com/channel/UChqRQXhfwRHcv2YrGdiSxfw",
    "officialImageSource": "https://www.instagram.com/thisl/",
    "imageUrl": "assets/artists/thi-sl-verified-oct3.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "swoope": {
    "aliases": [
      "Swoope"
    ],
    "website": "https://www.instagram.com/mrswoope/",
    "instagramProfile": "https://www.instagram.com/mrswoope/",
    "spotifyProfile": "https://open.spotify.com/artist/78ZdtwvDD5zTElro6EGkcU",
    "youtubeProfile": "https://www.youtube.com/mrswoope",
    "officialImageSource": "https://www.instagram.com/mrswoope/",
    "imageUrl": "assets/artists/swoope-verified-oct3.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "george.rose": {
    "aliases": [
      "George.Rose",
      "George Rose"
    ],
    "website": "https://linktr.ee/george.rose.music",
    "instagramProfile": "https://www.instagram.com/george.rose.music/",
    "spotifyProfile": "https://open.spotify.com/artist/7AJE27ja4FObVGxuaC5mLr",
    "youtubeProfile": "https://www.youtube.com/@George.Rose.Music.",
    "officialImageSource": "https://www.instagram.com/george.rose.music/",
    "imageUrl": "assets/artists/george-rose-verified-oct3.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "xay hill": {
    "aliases": [
      "Xay Hill"
    ],
    "website": "https://linktr.ee/Xayhill",
    "instagramProfile": "https://www.instagram.com/_xayhill/",
    "spotifyProfile": "https://open.spotify.com/artist/6e7kIHb5oTfOJY5IzLyzR6",
    "youtubeProfile": "https://youtube.com/channel/UCH-Wq1UCu81QmF7QiXr0wOw",
    "officialImageSource": "https://www.instagram.com/_xayhill/",
    "imageUrl": "assets/artists/xay-hill-verified-oct3.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "r-swift": {
    "aliases": [
      "R-Swift",
      "R Swift"
    ],
    "website": "https://linktr.ee/officialrswift",
    "instagramProfile": "https://www.instagram.com/officialrswift/",
    "spotifyProfile": "https://open.spotify.com/artist/7gZ8kNeMcOD0Fm4b9xyOLX",
    "youtubeProfile": "https://music.youtube.com/channel/UCcjWPJgS54QtkFzGcoSlvdA",
    "officialImageSource": "https://www.instagram.com/officialrswift/",
    "imageUrl": "assets/artists/r-swift-verified-oct3.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "not klyde": {
    "aliases": [
      "Not Klyde"
    ],
    "website": "https://www.instagram.com/notklyde/",
    "instagramProfile": "https://www.instagram.com/notklyde/",
    "spotifyProfile": "https://open.spotify.com/artist/052Mwr5vCyfzG81pUr19Kw",
    "youtubeProfile": "https://www.youtube.com/channel/UCh0k4s0fHQ5reL4kcJrqNNQ",
    "officialImageSource": "https://www.instagram.com/notklyde/reel/DduULqLySN-/",
    "imageUrl": "assets/artists/not-klyde-red-hair-instagram-oct7.jpg",
    "imagePosition": "50% 32%",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "404 chew": {
    "aliases": [
      "404 Chew"
    ],
    "website": "https://linktr.ee/chew404",
    "instagramProfile": "https://www.instagram.com/404.chew/",
    "spotifyProfile": "https://open.spotify.com/artist/2JBd00q6CqrSTCUhHvRLKZ",
    "youtubeProfile": "https://youtube.com/@chew990",
    "officialImageSource": "https://youtube.com/@chew990",
    "imageUrl": "assets/artists/404-chew-approved-oct3.jpg",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "bill b.": {
    "aliases": [
      "Bill B."
    ],
    "website": "https://linktr.ee/BillB",
    "instagramProfile": "https://www.instagram.com/revbillb/",
    "spotifyProfile": "https://open.spotify.com/artist/5JVL64s0ciD2Q3y9PQ0vQr",
    "youtubeProfile": "https://youtube.com/channel/UC6tofIyVXMC2DRT2UtVYgZA",
    "officialImageSource": "https://open.spotify.com/artist/5JVL64s0ciD2Q3y9PQ0vQr",
    "imageUrl": "assets/artists/bill-b-approved-oct3.jpg",
    "imagePosition": "50% 20%",
    "state": "TX",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "g3rm 43": {
    "aliases": [
      "G3rm 43",
      "Germ 43"
    ],
    "website": "https://www.instagram.com/g3rm_43/",
    "instagramProfile": "https://www.instagram.com/g3rm_43/",
    "spotifyProfile": "https://open.spotify.com/artist/6gNVFFfulzlq8a2dozyazB",
    "youtubeProfile": "https://www.youtube.com/channel/UCjVcqPQNy6h7F1qMKFR_Wtw",
    "officialImageSource": "https://open.spotify.com/artist/6gNVFFfulzlq8a2dozyazB",
    "imageUrl": "assets/artists/g3rm-43-approved-oct3.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "ginōskō": {
    "aliases": [
      "GiNŌSKŌ",
      "Ginosko"
    ],
    "website": "https://www.instagram.com/ginoskotmu/",
    "instagramProfile": "https://www.instagram.com/ginoskotmu/",
    "spotifyProfile": "https://open.spotify.com/artist/09HCa0qbD9LBBWnThqkzek",
    "youtubeProfile": "https://www.youtube.com/channel/UCKqI2S46qdkP6MC54VZgWeg",
    "officialImageSource": "https://open.spotify.com/artist/09HCa0qbD9LBBWnThqkzek",
    "imageUrl": "assets/artists/gin-sk-approved-oct3.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "i.a.n.": {
    "aliases": [
      "I.A.N.",
      "IAN"
    ],
    "website": "https://www.instagram.com/iamnew.ian/",
    "instagramProfile": "https://www.instagram.com/iamnew.ian/",
    "spotifyProfile": "https://open.spotify.com/artist/1GjxoJRaYmaCJpLnE54Bgm",
    "youtubeProfile": "https://www.youtube.com/channel/UCO9wwxxLLneylDvfy5qoTUA",
    "officialImageSource": "https://open.spotify.com/artist/1GjxoJRaYmaCJpLnE54Bgm",
    "imageUrl": "assets/artists/i-a-n-approved-oct3.jpg",
    "imagePosition": "50% 45%",
    "sourceRegistryVerified": true
  },
  "idego": {
    "aliases": [
      "IDEGO"
    ],
    "website": "https://sc.lnk.to/IDEGO",
    "instagramProfile": "https://www.instagram.com/theidego/",
    "spotifyProfile": "https://open.spotify.com/artist/0SOCaAojYo3R05ZYfzHENe",
    "youtubeProfile": "https://www.youtube.com/@theidego",
    "officialImageSource": "https://open.spotify.com/artist/0SOCaAojYo3R05ZYfzHENe",
    "imageUrl": "assets/artists/idego-approved-oct3.jpg",
    "imagePosition": "50% 20%",
    "state": "TN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "megan tossi": {
    "aliases": [
      "Megan Tossi"
    ],
    "website": "https://linktr.ee/MeganTossi",
    "instagramProfile": "https://www.instagram.com/megantossi/",
    "spotifyProfile": "https://open.spotify.com/artist/0HIS9IUNYWbIZi9vaqSerc",
    "youtubeProfile": "https://www.youtube.com/channel/UCwmZlx-ZHVL3yAB1-E4hBUA",
    "officialImageSource": "https://www.youtube.com/channel/UCwmZlx-ZHVL3yAB1-E4hBUA",
    "imageUrl": "assets/artists/megan-tossi-approved-oct3.jpg",
    "imagePosition": "50% 20%",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "mica": {
    "aliases": [
      "mica",
      "Mica"
    ],
    "website": "https://linktr.ee/literallymica",
    "instagramProfile": "https://www.instagram.com/literallymica/",
    "spotifyProfile": "https://open.spotify.com/artist/3GBiV1yd57hmUUwL9odA6m",
    "youtubeProfile": "https://www.youtube.com/channel/UCKY2GdM1zPTofff_4zpSKWQ",
    "officialImageSource": "https://linktr.ee/literallymica",
    "imageUrl": "assets/artists/mica-approved-oct3.jpg",
    "imagePosition": "50% 15%",
    "sourceRegistryVerified": true
  },
  "nat lauren": {
    "aliases": [
      "Nat Lauren"
    ],
    "website": "https://linktr.ee/natlauren",
    "instagramProfile": "https://www.instagram.com/iam.natlauren/",
    "spotifyProfile": "https://open.spotify.com/artist/2snS4684SFSBRAB9LIvSDL",
    "youtubeProfile": "https://www.youtube.com/channel/UCK-fp0Qi29PckAbh9-76cLQ",
    "officialImageSource": "https://open.spotify.com/artist/2snS4684SFSBRAB9LIvSDL",
    "imageUrl": "assets/artists/nat-lauren-approved-oct3.jpg",
    "imagePosition": "50% 15%",
    "sourceRegistryVerified": true
  },
  "peair": {
    "aliases": [
      "Peair"
    ],
    "website": "https://linktr.ee/Peair",
    "instagramProfile": "https://www.instagram.com/peairmusic/",
    "spotifyProfile": "https://open.spotify.com/artist/3yrzspu8ndyO3cRSM0jjoj",
    "youtubeProfile": "https://music.youtube.com/channel/UCmir-887dUEKK1_20xLBGHg",
    "officialImageSource": "https://open.spotify.com/artist/3yrzspu8ndyO3cRSM0jjoj",
    "imageUrl": "assets/artists/peair-approved-oct3.jpg",
    "imagePosition": "50% 20%",
    "sourceRegistryVerified": true
  },
  "razzie": {
    "aliases": [
      "Razzie"
    ],
    "website": "https://www.fvr.fan/razzie",
    "instagramProfile": "https://www.instagram.com/therealrazzie/",
    "spotifyProfile": "https://open.spotify.com/artist/3eMYXpbZpFOWTz36jMozU3",
    "youtubeProfile": "https://www.youtube.com/channel/UCw505w30wwQgHDZRoDLbyiQ",
    "officialImageSource": "https://open.spotify.com/artist/3eMYXpbZpFOWTz36jMozU3",
    "imageUrl": "assets/artists/razzie-approved-oct3.jpg",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "saint jones": {
    "aliases": [
      "Saint Jones"
    ],
    "website": "https://linktr.ee/thesaintjones",
    "instagramProfile": "https://www.instagram.com/thesaintjones/",
    "spotifyProfile": "https://open.spotify.com/artist/7sNVxt5zzaC77z1CIKP8NC",
    "youtubeProfile": "https://youtube.com/@saintjones",
    "officialImageSource": "https://open.spotify.com/artist/7sNVxt5zzaC77z1CIKP8NC",
    "imageUrl": "assets/artists/saint-jones-approved-oct3.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "tay stunna": {
    "aliases": [
      "Tay Stunna"
    ],
    "website": "https://linktr.ee/Tay__Stunna",
    "instagramProfile": "https://www.instagram.com/taystunnaofficial/",
    "spotifyProfile": "https://open.spotify.com/artist/61VjSNGhMpoJ8xsVZkXP4A",
    "youtubeProfile": "https://www.youtube.com/@TayStunnaOfficial",
    "officialImageSource": "https://open.spotify.com/artist/61VjSNGhMpoJ8xsVZkXP4A",
    "imageUrl": "assets/artists/tay-stunna-approved-oct3.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "yakithekid": {
    "aliases": [
      "YakiTheKid",
      "Yaki The Kid"
    ],
    "website": "https://linktr.ee/YakiTheKid",
    "instagramProfile": "https://www.instagram.com/yakithekid/",
    "spotifyProfile": "https://open.spotify.com/artist/2VCsArc21YuehXYWTaSna2",
    "youtubeProfile": "https://youtube.com/channel/UCYy1p9oQsY4YjyAZWD2HFQQ",
    "officialImageSource": "https://open.spotify.com/artist/2VCsArc21YuehXYWTaSna2",
    "imageUrl": "assets/artists/yakithekid-approved-oct3.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "chris caro": {
    "aliases": [
      "Chris Caro"
    ],
    "website": "https://fvr.fan/chriscaro",
    "instagramProfile": "https://www.instagram.com/ccaromusic/",
    "spotifyProfile": "https://open.spotify.com/artist/2uOE5DW2uxL7dnyKh50s85",
    "youtubeProfile": "https://www.youtube.com/channel/UCc3Oqg2OQ1fjsXNYBcY_HJw",
    "officialImageSource": "https://open.spotify.com/artist/2uOE5DW2uxL7dnyKh50s85",
    "imageUrl": "assets/artists/chris-caro-approved-oct3.jpg",
    "imagePosition": "50% 30%",
    "state": "QC",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "ej swavv": {
    "aliases": [
      "EJ Swavv"
    ],
    "website": "https://bio.to/EJSwavvMusic",
    "instagramProfile": "https://www.instagram.com/ej_swavvbeats/",
    "spotifyProfile": "https://open.spotify.com/artist/3hi8ye8HnAzsAzShlhuWfk",
    "youtubeProfile": "https://www.youtube.com/channel/UCChCnmPw-zC0i4NMCh1OXxQ",
    "officialImageSource": "https://open.spotify.com/artist/3hi8ye8HnAzsAzShlhuWfk",
    "imageUrl": "assets/artists/ej-swavv-approved-oct3.jpg",
    "imagePosition": "50% 30%",
    "state": "IA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "j.solo": {
    "aliases": [
      "J.Solo",
      "J Solo"
    ],
    "website": "https://linktr.ee/officialJSolo",
    "instagramProfile": "https://www.instagram.com/jsolo717/",
    "spotifyProfile": "https://open.spotify.com/artist/544KtDoHawEu4FS7uaMUBj",
    "youtubeProfile": "https://youtube.com/@JSolo717",
    "officialImageSource": "https://open.spotify.com/artist/544KtDoHawEu4FS7uaMUBj",
    "imageUrl": "assets/artists/j-solo-approved-oct3.jpg",
    "imagePosition": "50% 15%",
    "sourceRegistryVerified": true
  },
  "tds cam": {
    "aliases": [
      "Tds Cam",
      "TDS Cam"
    ],
    "website": "https://tdscam.onuniverse.com",
    "instagramProfile": "https://www.instagram.com/tds_cam/",
    "spotifyProfile": "https://open.spotify.com/artist/5q4hnN0uz6odNPqIs40XbT",
    "youtubeProfile": "https://youtube.com/channel/UCPXVLvtQ93E5HO0fC4QqPAQ",
    "officialImageSource": "https://open.spotify.com/artist/5q4hnN0uz6odNPqIs40XbT",
    "imageUrl": "assets/artists/tds-cam-approved-oct3.jpg",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "kham": {
    "aliases": [
      "Kham"
    ],
    "website": "https://www.instagram.com/khamraps/",
    "instagramProfile": "https://www.instagram.com/khamraps/",
    "spotifyProfile": "https://open.spotify.com/artist/5G8KfxzfIdxP6dnA3Hl1De",
    "youtubeProfile": "https://www.youtube.com/channel/UCFAI2sd4ZL1ydN3MJjJY2Lg",
    "officialImageSource": "https://www.youtube.com/channel/UCFAI2sd4ZL1ydN3MJjJY2Lg",
    "imageUrl": "assets/artists/kham-approved-oct3.jpg",
    "imagePosition": "50% 15%",
    "sourceRegistryVerified": true
  },
  "tukool tiff": {
    "aliases": [
      "TuKool Tiff"
    ],
    "website": "https://beacons.ai/tukooltiff",
    "instagramProfile": "https://www.instagram.com/tukooltiff/",
    "spotifyProfile": "https://open.spotify.com/artist/50YX6wIj2UNBUvYs13U61H",
    "youtubeProfile": "https://www.youtube.com/@TuKoolTiff",
    "officialImageSource": "https://open.spotify.com/artist/50YX6wIj2UNBUvYs13U61H",
    "imageUrl": "assets/artists/tukool-tiff-approved-oct3.jpg",
    "imagePosition": "50% 20%",
    "state": "NC",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "tylynn": {
    "aliases": [
      "Tylynn"
    ],
    "website": "https://www.justtylynn.com/",
    "instagramProfile": "https://www.instagram.com/justtylynn/",
    "spotifyProfile": "https://open.spotify.com/artist/3WYqnlpg5qWHujbvTFqUMg",
    "youtubeProfile": "https://youtube.com/channel/UCaPs1E2a9kYJSpjK4dm91Yg",
    "officialImageSource": "https://open.spotify.com/artist/3WYqnlpg5qWHujbvTFqUMg",
    "imageUrl": "assets/artists/tylynn-approved-oct3.jpg",
    "imagePosition": "50% 15%",
    "sourceRegistryVerified": true
  },
  "de'aris": {
    "aliases": [
      "De'Aris",
      "DeAris"
    ],
    "website": "https://linktr.ee/lvnwaterstudios",
    "instagramProfile": "https://www.instagram.com/dearismusic/",
    "spotifyProfile": "https://open.spotify.com/artist/4TyB7OBEDgGW7tIG6jgYAz",
    "youtubeProfile": "https://www.youtube.com/@dearismusic",
    "officialImageSource": "https://open.spotify.com/artist/4TyB7OBEDgGW7tIG6jgYAz",
    "imageUrl": "assets/artists/de-aris-approved-oct3.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "will kellum": {
    "aliases": [
      "Will Kellum"
    ],
    "website": "https://beacons.ai/willkellum",
    "instagramProfile": "https://www.instagram.com/willkellum/",
    "spotifyProfile": "https://open.spotify.com/artist/6Bkf6jGjP12SdXs9otgLJ1",
    "youtubeProfile": "https://www.youtube.com/c/WillKellum",
    "officialImageSource": "https://open.spotify.com/artist/6Bkf6jGjP12SdXs9otgLJ1",
    "imageUrl": "assets/artists/will-kellum-approved-oct3.jpg",
    "imagePosition": "50% 15%",
    "sourceRegistryVerified": true
  },
  "jonah daniel": {
    "aliases": [
      "Jonah Daniel"
    ],
    "website": "https://linktr.ee/jonahdaniel",
    "instagramProfile": "https://www.instagram.com/iamjonahdaniel/",
    "spotifyProfile": "https://open.spotify.com/artist/73CLBNL3pNWBhIjm9Z5CLw",
    "youtubeProfile": "https://www.youtube.com/channel/UCieN8yESSu53UbY2n2rh4nw",
    "officialImageSource": "https://open.spotify.com/artist/73CLBNL3pNWBhIjm9Z5CLw",
    "imageUrl": "assets/artists/jonah-daniel-approved-oct3.jpg",
    "imagePosition": "50% 30%",
    "state": "TX",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "outr.cty": {
    "aliases": [
      "outr.cty",
      "outr cty"
    ],
    "website": "https://linktr.ee/iamoutercity",
    "instagramProfile": "https://www.instagram.com/outr.cty/",
    "spotifyProfile": "https://open.spotify.com/artist/44p6xbyBk8khm2UotlfH2w",
    "youtubeProfile": "https://www.youtube.com/channel/UCRvgDY36Hb64Gqq_cQqODtQ",
    "officialImageSource": "https://open.spotify.com/artist/44p6xbyBk8khm2UotlfH2w",
    "imageUrl": "assets/artists/outr-cty-approved-oct3.jpg",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "b. cooper": {
    "aliases": [
      "B. Cooper",
      "B Cooper"
    ],
    "website": "https://www.iambcooper.com/",
    "instagramProfile": "https://www.instagram.com/iambcooper/",
    "spotifyProfile": "https://open.spotify.com/artist/68PZRIV4P3i1WDizC3PlDq",
    "youtubeProfile": "https://youtube.com/iambcooper",
    "officialImageSource": "https://open.spotify.com/artist/68PZRIV4P3i1WDizC3PlDq",
    "imageUrl": "assets/artists/b-cooper-approved-oct3.jpg",
    "imagePosition": "50% 15%",
    "sourceRegistryVerified": true
  },
  "yp aka young paul": {
    "aliases": [
      "YP aka Young Paul",
      "Young Paul",
      "YP"
    ],
    "website": "https://linktr.ee/ypakayoungpaul",
    "instagramProfile": "https://www.instagram.com/ypakayoungpaul/",
    "spotifyProfile": "https://open.spotify.com/artist/5rEAZYrahTLTvcgv0DgOJQ",
    "youtubeProfile": "https://www.youtube.com/channel/UCFotsLQcBL6nxKPKGvUcJcg",
    "officialImageSource": "https://open.spotify.com/artist/5rEAZYrahTLTvcgv0DgOJQ",
    "imageUrl": "assets/artists/yp-aka-young-paul-approved-oct3.jpg",
    "imagePosition": "50% 15%",
    "state": "NY",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "untidld": {
    "aliases": [
      "Untidld"
    ],
    "website": "https://fvr.fan/untidld",
    "instagramProfile": "https://www.instagram.com/_untidld/",
    "spotifyProfile": "https://open.spotify.com/artist/6dFi6zWjAsSJeEpZ5IYPtU",
    "youtubeProfile": "https://youtube.com/channel/UCKXKfLGVtLUwEirorSsxgdQ",
    "officialImageSource": "https://open.spotify.com/artist/6dFi6zWjAsSJeEpZ5IYPtU",
    "imageUrl": "assets/artists/untidld-approved-oct3.jpg",
    "imagePosition": "50% 15%",
    "state": "PA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "kvng flvcko": {
    "aliases": [
      "Kvng Flvcko"
    ],
    "website": "https://www.fvr.fan/kvngflvcko",
    "instagramProfile": "https://www.instagram.com/kvngflvcko_/",
    "spotifyProfile": "https://open.spotify.com/artist/5MyAYoSRFgOtLO1Y68mtXJ",
    "youtubeProfile": "https://www.youtube.com/@KVNGFLVCKO/shorts",
    "officialImageSource": "https://www.youtube.com/@KVNGFLVCKO/shorts",
    "imageUrl": "assets/artists/kvng-flvcko-approved-oct5.jpg",
    "imagePosition": "50% 15%",
    "sourceRegistryVerified": true
  },
  "adriel cruz": {
    "aliases": [
      "Adriel Cruz"
    ],
    "website": "https://www.instagram.com/adrielcruznow/",
    "instagramProfile": "https://www.instagram.com/adrielcruznow/",
    "spotifyProfile": "https://open.spotify.com/artist/1aBDTgXnbKTDCUubYLbtoa",
    "youtubeProfile": "https://www.youtube.com/user/Skripmusic",
    "officialImageSource": "https://www.instagram.com/p/DOfP-G-kXaG/",
    "imageUrl": "assets/artists/adriel-cruz-instagram-performance-oct7.jpg",
    "imagePosition": "50% 12%",
    "sourceRegistryVerified": true
  },
  "drea lp": {
    "aliases": [
      "Drea LP"
    ],
    "website": "https://drealp.com",
    "instagramProfile": "https://www.instagram.com/drea.lp/",
    "spotifyProfile": "https://open.spotify.com/artist/57wFLw8hxfu7CVqJ7iPm8Q",
    "youtubeProfile": "https://youtube.com/@Drealp",
    "officialImageSource": "https://drealp.com",
    "imageUrl": "assets/artists/drea-lp-approved-oct5.webp",
    "imagePosition": "50% 25%",
    "state": "MD",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "solachi voz": {
    "aliases": [
      "Solachi Voz"
    ],
    "website": "https://www.solachivoz.com/about",
    "instagramProfile": "https://www.instagram.com/solachivoz/",
    "spotifyProfile": "https://open.spotify.com/artist/0rAGfuDA6xM9nZ0Rz751Gy",
    "youtubeProfile": "https://www.youtube.com/@SolachiVoz",
    "officialImageSource": "https://open.spotify.com/artist/0rAGfuDA6xM9nZ0Rz751Gy",
    "imageUrl": "assets/artists/solachi-voz-approved-oct5.jpg",
    "imagePosition": "50% 15%",
    "sourceRegistryVerified": true
  },
  "jekasole": {
    "aliases": [
      "Jekasole"
    ],
    "website": "https://jekagotsole.com/bio",
    "instagramProfile": "https://www.instagram.com/jekagotsole/",
    "spotifyProfile": "https://open.spotify.com/artist/6n0IUD1yLutKG8sWtKkjly",
    "youtubeProfile": "https://www.youtube.com/@jekasole",
    "officialImageSource": "https://www.youtube.com/@jekasole",
    "imageUrl": "assets/artists/jekasole-approved-oct5.jpg",
    "imagePosition": "50% 15%",
    "sourceRegistryVerified": true
  },
  "mahogany jones": {
    "aliases": [
      "Mahogany Jones"
    ],
    "website": "https://www.instagram.com/realmahoganyjones/?hl=en",
    "instagramProfile": "https://www.instagram.com/realmahoganyjones/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/6dj1ndizPRd8Ip0x0RE0AC",
    "youtubeProfile": "https://www.youtube.com/@MahoganyJonztv",
    "officialImageSource": "https://open.spotify.com/artist/6dj1ndizPRd8Ip0x0RE0AC",
    "imageUrl": "assets/artists/mahogany-jones-approved-oct5.jpg",
    "imagePosition": "50% 15%",
    "state": "MI",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "shy speaks": {
    "aliases": [
      "Shy Speaks"
    ],
    "website": "https://shyspeaks.com/links",
    "instagramProfile": "https://www.instagram.com/shyspeaks/",
    "spotifyProfile": "https://open.spotify.com/artist/1qH7l0NhbPqaVbDWiw4JLf",
    "youtubeProfile": "https://www.youtube.com/user/TheShySpeaks",
    "officialImageSource": "https://shyspeaks.com/links",
    "imageUrl": "assets/artists/shy-speaks-approved-oct5.webp",
    "imagePosition": "55% 25%",
    "state": "TX",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "serious voice": {
    "aliases": [
      "Serious Voice"
    ],
    "website": "https://svnyonagain.site",
    "instagramProfile": "https://www.instagram.com/seriousvoiceny/",
    "spotifyProfile": "https://open.spotify.com/artist/2YaqNjnPWfX88DCbFK0Z79",
    "youtubeProfile": "https://www.youtube.com/@SERIOUSVOICETV",
    "officialImageSource": "https://open.spotify.com/artist/2YaqNjnPWfX88DCbFK0Z79",
    "imageUrl": "assets/artists/serious-voice-approved-oct5.jpg",
    "imagePosition": "50% 20%",
    "sourceRegistryVerified": true
  },
  "tarcea renee": {
    "aliases": [
      "Tarcea Renee"
    ],
    "website": "https://tarcearenee.com/about",
    "instagramProfile": "https://www.instagram.com/tarcearenee/",
    "spotifyProfile": "https://open.spotify.com/artist/5jv3xaqB33eLwFCgEfgJi1",
    "youtubeProfile": "https://www.youtube.com/@TarceaRenee",
    "officialImageSource": "https://open.spotify.com/artist/5jv3xaqB33eLwFCgEfgJi1",
    "imageUrl": "assets/artists/tarcea-renee-approved-oct5.jpg",
    "imagePosition": "50% 80%",
    "state": "MO",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "carita cole": {
    "aliases": [
      "Carita Cole"
    ],
    "website": "https://www.instagram.com/caritacole_/",
    "instagramProfile": "https://www.instagram.com/caritacole_/",
    "spotifyProfile": "https://open.spotify.com/artist/2c7e8ZahYAOI3o4Tm5fdBK",
    "youtubeProfile": "https://www.youtube.com/channel/UCJ-LJT9zonTWjvk4UcGuXZw",
    "officialImageSource": "https://www.youtube.com/channel/UCJ-LJT9zonTWjvk4UcGuXZw",
    "imageUrl": "assets/artists/carita-cole-approved-oct5.jpg",
    "imagePosition": "50% 15%",
    "state": "TN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "dice gamble": {
    "aliases": [
      "Dice Gamble"
    ],
    "website": "https://www.instagram.com/dicegamble/",
    "instagramProfile": "https://www.instagram.com/dicegamble/",
    "spotifyProfile": "https://open.spotify.com/artist/5nNVouwxoP6Z1hTTvnvOlu",
    "youtubeProfile": "https://www.youtube.com/@DiceGamble",
    "officialImageSource": "https://www.youtube.com/@DiceGamble",
    "imageUrl": "assets/artists/dice-gamble-approved-oct5.jpg",
    "imagePosition": "50% 80%",
    "sourceRegistryVerified": true
  },
  "keiana": {
    "aliases": [
      "Keiana"
    ],
    "website": "https://linktr.ee/iamkeianaparks",
    "instagramProfile": "https://www.instagram.com/iamkeianaparks/",
    "spotifyProfile": "https://open.spotify.com/artist/4pWsoAdiDxhcUGWHNu5TaD",
    "youtubeProfile": "",
    "officialImageSource": "https://open.spotify.com/artist/4pWsoAdiDxhcUGWHNu5TaD",
    "imageUrl": "assets/artists/keiana-approved-oct5.jpg",
    "imagePosition": "50% 20%",
    "sourceRegistryVerified": true
  },
  "licy be": {
    "aliases": [
      "Licy Be"
    ],
    "website": "https://linktr.ee/licybe",
    "instagramProfile": "https://www.instagram.com/licybe/",
    "spotifyProfile": "https://open.spotify.com/artist/7m7GQd520oNXZWZzcYDdVA",
    "youtubeProfile": "https://www.youtube.com/licybe",
    "officialImageSource": "https://open.spotify.com/artist/7m7GQd520oNXZWZzcYDdVA",
    "imageUrl": "assets/artists/licy-be-approved-oct5.jpg",
    "imagePosition": "50% 15%",
    "sourceRegistryVerified": true
  },
  "mike real": {
    "aliases": [
      "Mike REAL",
      "Mike Real"
    ],
    "website": "https://linktr.ee/mikerealmusic",
    "instagramProfile": "https://www.instagram.com/mikereal314/",
    "spotifyProfile": "https://open.spotify.com/artist/788zSEjPOynLFO3sTQGUi4",
    "youtubeProfile": "https://www.youtube.com/playlist?list=PLmrP8vNkMdwOt1X0GPABd0WcQJShdiklC",
    "officialImageSource": "https://open.spotify.com/artist/788zSEjPOynLFO3sTQGUi4",
    "imageUrl": "assets/artists/mike-real-approved-oct5.jpg",
    "imagePosition": "62% 20%",
    "sourceRegistryVerified": true
  },
  "dre murray": {
    "aliases": [
      "Dre Murray"
    ],
    "website": "https://www.dremurray.com",
    "instagramProfile": "https://www.instagram.com/dremurray22/",
    "spotifyProfile": "https://open.spotify.com/artist/5Q45hW4q5wKLjtnJlSgeq0",
    "youtubeProfile": "https://music.youtube.com/channel/UCwGJVI_5ZGC7DFo-gQl_qIQ",
    "officialImageSource": "https://open.spotify.com/artist/5Q45hW4q5wKLjtnJlSgeq0",
    "imageUrl": "assets/artists/dre-murray-approved-oct5.webp",
    "imagePosition": "50% 15%",
    "sourceRegistryVerified": true
  },
  "s.o.": {
    "aliases": [
      "S.O.",
      "SO"
    ],
    "website": "https://iamsothekid.com/",
    "instagramProfile": "https://www.instagram.com/sothekid/",
    "spotifyProfile": "https://open.spotify.com/artist/6nELoJ6eMXfYHX5xocKf33",
    "youtubeProfile": "https://www.youtube.com/c/SOthekid",
    "officialImageSource": "https://open.spotify.com/artist/6nELoJ6eMXfYHX5xocKf33",
    "imageUrl": "assets/artists/s-o-approved-oct5.jpg",
    "imagePosition": "50% 15%",
    "state": "TX",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "reconcile": {
    "aliases": [
      "Reconcile"
    ],
    "website": "https://www.instagram.com/reconcileus/",
    "instagramProfile": "https://www.instagram.com/reconcileus/",
    "spotifyProfile": "https://open.spotify.com/artist/205ryRzLS0HTtASNep0wUm",
    "youtubeProfile": "https://www.youtube.com/channel/UCtdDqD_VaiwwskWiIYY9U9g",
    "officialImageSource": "https://www.youtube.com/channel/UCtdDqD_VaiwwskWiIYY9U9g",
    "imageUrl": "assets/artists/reconcile-approved-oct5.jpg",
    "imagePosition": "45% 20%",
    "sourceRegistryVerified": true
  },
  "corey paul": {
    "aliases": [
      "Corey Paul"
    ],
    "website": "https://www.instagram.com/coreypaulmusic/",
    "instagramProfile": "https://www.instagram.com/coreypaulmusic/",
    "spotifyProfile": "https://open.spotify.com/artist/25ksFneQI7WRWIerxd8eg0",
    "youtubeProfile": "https://www.youtube.com/channel/UC0g5Ms9PQgHFob1rVm3kxLw",
    "officialImageSource": "https://www.youtube.com/channel/UC0g5Ms9PQgHFob1rVm3kxLw",
    "imageUrl": "assets/artists/corey-paul-approved-oct5.jpg",
    "imagePosition": "50% 15%",
    "sourceRegistryVerified": true
  },
  "von won": {
    "aliases": [
      "Von Won",
      "Vaughaligan Walwyn"
    ],
    "website": "https://www.grownandsaved.com/vonwon",
    "instagramProfile": "https://www.instagram.com/vonwon/",
    "spotifyProfile": "https://open.spotify.com/artist/1EC0mp5R5buOgwRqIzsBhP",
    "youtubeProfile": "https://www.youtube.com/@vonwontv",
    "officialImageSource": "https://www.grownandsaved.com/vonwon",
    "imageUrl": "assets/artists/von-won-approved-oct6.webp",
    "imagePosition": "38% 0%",
    "state": "TX",
    "country": "US",
    "label": "Grown And Saved",
    "sourceRegistryVerified": true
  },
  "lil ziggy": {
    "aliases": [
      "Lil Ziggy",
      "IAmLilZiggy"
    ],
    "website": "https://www.grownandsaved.com/lilziggy",
    "instagramProfile": "https://www.instagram.com/iamlilziggy/",
    "spotifyProfile": "https://open.spotify.com/artist/6FVO4hAwXNMd5Vw2kez3AK",
    "youtubeProfile": "https://www.youtube.com/@IAmLilZiggy",
    "officialImageSource": "https://www.grownandsaved.com/lilziggy",
    "imageUrl": "assets/artists/lil-ziggy-approved-oct6.webp",
    "imagePosition": "50% 0%",
    "state": "TX",
    "country": "US",
    "label": "Grown And Saved",
    "sourceRegistryVerified": true
  },
  "young jayden": {
    "aliases": [
      "Young Jayden",
      "YoungJayden",
      "Jayden Taylor"
    ],
    "website": "https://www.grownandsaved.com/youngjayden",
    "instagramProfile": "https://www.instagram.com/youngjaydenofficial/",
    "spotifyProfile": "https://open.spotify.com/artist/71psHOFpUnBhrv1ExhHwXH",
    "youtubeProfile": "https://www.youtube.com/@Youngjayden-777",
    "officialImageSource": "https://www.grownandsaved.com/youngjayden",
    "imageUrl": "assets/artists/young-jayden-approved-oct6.webp",
    "imagePosition": "58% 0%",
    "state": "TX",
    "country": "US",
    "label": "Grown And Saved / God Wave",
    "sourceRegistryVerified": true
  },
  "dougie d": {
    "aliases": [
      "Dougie D",
      "Douglas Hordge"
    ],
    "website": "https://www.grownandsaved.com/dougied",
    "instagramProfile": "https://www.instagram.com/tharealdougied/",
    "spotifyProfile": "https://open.spotify.com/artist/4tJS4icDFUodDyEgo77pdF",
    "youtubeProfile": "https://www.youtube.com/channel/UC0fs28BHXP78G1kNYIEwYVQ",
    "officialImageSource": "https://www.grownandsaved.com/dougied",
    "imageUrl": "assets/artists/dougie-d-approved-oct6.webp",
    "imagePosition": "48% 0%",
    "state": "TX",
    "country": "US",
    "label": "Grown And Saved",
    "sourceRegistryVerified": true
  },
  "ktmoney": {
    "aliases": [
      "KTMoney",
      "KT Money"
    ],
    "website": "https://linktr.ee/ktmoneyofficial",
    "instagramProfile": "https://www.instagram.com/ktmoneyofficial/",
    "spotifyProfile": "https://open.spotify.com/artist/6o1yNU7w2XTwdBnmpqZYlF",
    "youtubeProfile": "https://www.youtube.com/@ktmoneyofficial",
    "officialImageSource": "https://www.instagram.com/ktmoneyofficial/",
    "imageUrl": "assets/artists/kt-money-approved-oct2.jpg",
    "imagePosition": "50% 20%",
    "sourceRegistryVerified": true
  },
  "cutright": {
    "aliases": [
      "Cutright",
      "Mister Cutright"
    ],
    "website": "https://www.instagram.com/mistercutright/",
    "instagramProfile": "https://www.instagram.com/mistercutright/",
    "spotifyProfile": "https://open.spotify.com/artist/0Dt2s4Xri6vm6DfilZyjvQ",
    "youtubeProfile": "https://www.youtube.com/@mistercutright",
    "officialImageSource": "https://open.spotify.com/artist/0Dt2s4Xri6vm6DfilZyjvQ",
    "imageUrl": "assets/artists/cutright-spotify-portrait-oct7.jpg",
    "imagePosition": "50% 20%",
    "sourceRegistryVerified": true
  },
  "j-phish": {
    "aliases": [
      "J-Phish",
      "J Phish"
    ],
    "website": "https://www.instagram.com/dudeitsphilcook/",
    "instagramProfile": "https://www.instagram.com/dudeitsphilcook/",
    "spotifyProfile": "https://open.spotify.com/artist/2ywgji4PasTLKpHKNHJxSN",
    "youtubeProfile": "https://www.youtube.com/@JPhish",
    "officialImageSource": "https://open.spotify.com/artist/2ywgji4PasTLKpHKNHJxSN",
    "imageUrl": "assets/artists/j-phish-official-spotify-portrait-oct7.jpg",
    "imagePosition": "45% 20%",
    "sourceRegistryVerified": true
  },
  "b4l lil don": {
    "aliases": [
      "B4L Lil Don",
      "b4l.lildon",
      "B4L LilDon"
    ],
    "website": "https://www.instagram.com/b4l.lildon/",
    "instagramProfile": "https://www.instagram.com/b4l.lildon/",
    "spotifyProfile": "https://open.spotify.com/artist/7h6DXdckG9luuTbush9wGe",
    "youtubeProfile": "https://www.youtube.com/@b4llildon123",
    "officialImageSource": "https://www.instagram.com/p/DbE12VnEV_N/",
    "imageUrl": "assets/artists/b4l-lildon-official-instagram-portrait-oct7.jpg",
    "imagePosition": "50% 18%",
    "sourceRegistryVerified": true
  },
  "t log": {
    "aliases": [
      "T Log",
      "TLOG",
      "Tyler Logsdon"
    ],
    "website": "https://linktr.ee/tlog.music",
    "instagramProfile": "https://www.instagram.com/tlog.music/",
    "spotifyProfile": "https://open.spotify.com/artist/1VtGpszcOQXXo2zB74t9l2",
    "youtubeProfile": "https://www.youtube.com/channel/UCF_O-Sq39HpGVjRekbRXLPg",
    "officialImageSource": "https://open.spotify.com/artist/1VtGpszcOQXXo2zB74t9l2",
    "imageUrl": "assets/artists/t-log-official-spotify-portrait-oct7.jpg",
    "imagePosition": "53% 15%",
    "sourceRegistryVerified": true
  },
  "dj bryce g": {
    "aliases": [
      "DJ Bryce G",
      "Bryce G",
      "The Joyful Noize",
      "DJ Bryce G (The Joyful Noize)"
    ],
    "website": "https://www.thejoyfulnoize.shop/",
    "instagramProfile": "https://www.instagram.com/bryceg.707/",
    "spotifyProfile": "https://open.spotify.com/artist/0zmM94Y4z1atIij6dcJAEw",
    "youtubeProfile": "https://www.youtube.com/@JoyfulNoize",
    "officialImageSource": "https://open.spotify.com/artist/0zmM94Y4z1atIij6dcJAEw",
    "imageUrl": "assets/artists/dj-bryce-g-official-portrait-oct8.jpg",
    "imagePosition": "50% 0%",
    "state": "FL",
    "country": "US",
    "label": "The Joyful Noize",
    "sourceRegistryVerified": true
  },
  "starringo": {
    "aliases": [
      "Starringo"
    ],
    "website": "https://www.starringo.com/",
    "instagramProfile": "https://www.instagram.com/iamstarringo/",
    "spotifyProfile": "https://open.spotify.com/artist/3az3UoKXQwxW9oI2Awbodj",
    "youtubeProfile": "https://www.youtube.com/@Starringo",
    "officialImageSource": "https://open.spotify.com/artist/3az3UoKXQwxW9oI2Awbodj",
    "imageUrl": "assets/artists/starringo-official-portrait-oct8.jpg",
    "imagePosition": "50% 50%",
    "state": "LA",
    "country": "US",
    "label": "RMG",
    "sourceRegistryVerified": true
  },
  "adrion butler": {
    "aliases": [
      "Adrion Butler",
      "im.adrion",
      "ABfromTX"
    ],
    "website": "https://www.adrionbutler.com/",
    "instagramProfile": "https://www.instagram.com/abfromtx/",
    "spotifyProfile": "https://open.spotify.com/artist/4IgUUuQrZ1zLIYzsuU0sT5",
    "youtubeProfile": "https://www.youtube.com/@imadrion",
    "officialImageSource": "https://open.spotify.com/artist/4IgUUuQrZ1zLIYzsuU0sT5",
    "imageUrl": "assets/artists/adrion-butler-official-portrait-oct8.jpg",
    "imagePosition": "50% 35%",
    "state": "TX",
    "country": "US",
    "label": "God Made Muzic",
    "sourceRegistryVerified": true
  },
  "garko": {
    "aliases": [
      "Garko",
      "garkogarko"
    ],
    "website": "https://linktr.ee/garkogarko",
    "instagramProfile": "https://www.instagram.com/garkogarko/",
    "spotifyProfile": "https://open.spotify.com/artist/12SyHl2a5s7Rrk4Hq2yxC4",
    "youtubeProfile": "https://www.youtube.com/@garkogarko",
    "officialImageSource": "https://open.spotify.com/artist/12SyHl2a5s7Rrk4Hq2yxC4",
    "imageUrl": "assets/artists/garko-official-portrait-oct8.jpg",
    "imagePosition": "50% 25%",
    "sourceRegistryVerified": true
  },
  "a3": {
    "aliases": [
      "A3",
      "whereisa3"
    ],
    "website": "https://www.fvr.fan/a3",
    "instagramProfile": "https://www.instagram.com/whereisa3/",
    "spotifyProfile": "https://open.spotify.com/artist/5hQa99PDLWHdKY7xc90hcq",
    "youtubeProfile": "https://www.youtube.com/channel/UCss8r4E2berwBjcXBkoe03Q",
    "officialImageSource": "https://open.spotify.com/artist/5hQa99PDLWHdKY7xc90hcq",
    "imageUrl": "assets/artists/a3-official-portrait-oct8.jpg",
    "imagePosition": "50% 35%",
    "state": "GA",
    "country": "US",
    "label": "RMG",
    "sourceRegistryVerified": true
  },
  "dason*": {
    "aliases": [
      "DASON*",
      "dasonnnnn",
      "heydason",
      "Dason",
      "dasonnnnnn"
    ],
    "website": "https://fvr.fan/dason",
    "instagramProfile": "https://www.instagram.com/dasonnnnnn/",
    "spotifyProfile": "https://open.spotify.com/artist/64btSZ47kaZiCcma0IYeDA",
    "youtubeProfile": "https://www.youtube.com/@heydason",
    "officialImageSource": "owner-supplied:codex-clipboard-5ec5eb49-3cc6-4eed-8988-58b113d354bf.png",
    "imageUrl": "assets/artists/dason-artist-supplied-oct8.png",
    "imagePosition": "50% 25%",
    "state": "TX",
    "country": "US",
    "label": "Outlandish Live",
    "sourceRegistryVerified": true
  },
  "tuví": {
    "aliases": [
      "TUVÍ",
      "Tuvi",
      "tuuuuvi"
    ],
    "website": "https://tuvi.set.bio/",
    "instagramProfile": "https://www.instagram.com/tuuuuvi/",
    "spotifyProfile": "https://open.spotify.com/artist/3mlijGStey9vcFCj2n2kJK",
    "youtubeProfile": "https://www.youtube.com/@tuvibb",
    "officialImageSource": "https://open.spotify.com/artist/3mlijGStey9vcFCj2n2kJK",
    "imageUrl": "assets/artists/tuvi-official-portrait-oct8.jpg",
    "imagePosition": "50% 20%",
    "sourceRegistryVerified": true
  },
  "epho": {
    "aliases": [
      "Epho",
      "God Made Epho",
      "godmadeepho"
    ],
    "website": "https://linktr.ee/Epho",
    "instagramProfile": "https://www.instagram.com/godmadeepho/",
    "spotifyProfile": "https://open.spotify.com/artist/6E1k9FStKYBjQfzrANVUpe",
    "youtubeProfile": "https://www.youtube.com/channel/UCQRhW_JGk5UuNgYmX-e-XKQ",
    "officialImageSource": "https://www.instagram.com/p/Dc336Txjamn/",
    "imageUrl": "assets/artists/epho-official-portrait-oct8.jpg",
    "imagePosition": "50% 20%",
    "state": "TX",
    "country": "US",
    "label": "BLDCRWN",
    "sourceRegistryVerified": true
  },
  "jxdy": {
    "aliases": [
      "Jxdy",
      "jxdyyyy",
      "JxdyMusic"
    ],
    "website": "https://linktr.ee/jxdymusic_14",
    "instagramProfile": "https://www.instagram.com/jxdyyyy/",
    "spotifyProfile": "https://open.spotify.com/artist/6nOzDwWM8IFHIFyhQ2HObr",
    "youtubeProfile": "https://www.youtube.com/@JxdyMusic",
    "officialImageSource": "https://open.spotify.com/artist/6nOzDwWM8IFHIFyhQ2HObr",
    "imageUrl": "assets/artists/jxdy-official-portrait-oct8.jpg",
    "imagePosition": "50% 50%",
    "state": "TX",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "dj geech": {
    "aliases": [
      "DJ Geech",
      "Dj Geech",
      "Geech",
      "Maleek Taylor",
      "Maleek “Geech” Taylor",
      "dj.geech"
    ],
    "website": "https://www.instagram.com/dj.geech/",
    "instagramProfile": "https://www.instagram.com/dj.geech/",
    "spotifyProfile": "https://open.spotify.com/artist/1V9M84k1Nj8NdTBwD8LE6v",
    "youtubeProfile": "https://www.youtube.com/channel/UCiapubSpR1yAoxF4sN2zelQ",
    "officialImageSource": "https://www.flavorfest.org/ourteam",
    "imageUrl": "assets/artists/dj-geech-flavorfest-official-oct8.webp",
    "imagePosition": "50% 20%",
    "state": "FL",
    "country": "US",
    "label": "Flavor Fest / Crossover Church",
    "sourceRegistryVerified": true
  },
  "stellar flo": {
    "aliases": [
      "Stellar Flo",
      "officialstellarflo"
    ],
    "website": "https://www.instagram.com/officialstellarflo/",
    "instagramProfile": "https://www.instagram.com/officialstellarflo/",
    "spotifyProfile": "https://open.spotify.com/artist/7rVi7KBUIuCwjKs3jzbrZH",
    "youtubeProfile": "https://www.youtube.com/channel/UC0t8nJdiAyFnt2h2i7essTA",
    "officialImageSource": "https://www.instagram.com/officialstellarflo/p/DYV7YPlDWxX/",
    "imageUrl": "assets/artists/stellar-flo-official-instagram-oct8.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "bo fisher": {
    "aliases": [
      "Bo Fisher",
      "bo_fisher_"
    ],
    "website": "https://linktr.ee/bofisherministries?utm_source=linktree_profile_share&ltsid=2dd3d851-bd43-443e-a57d-7f19728247c2",
    "instagramProfile": "https://www.instagram.com/bo_fisher_/",
    "spotifyProfile": "https://open.spotify.com/artist/19pSUbl8awZf5LIVGHzaXd",
    "youtubeProfile": "https://www.youtube.com/@Bo_Fisher_",
    "officialImageSource": "https://linktr.ee/bofisherministries",
    "imageUrl": "assets/artists/bo-fisher-official-linktree-oct8.webp",
    "imagePosition": "50% 35%",
    "state": "SC",
    "label": "Altar Ego Records",
    "sourceRegistryVerified": true
  },
  "tvnk": {
    "aliases": [
      "TVNK",
      "Tvnk",
      "iamtvnk"
    ],
    "website": "https://whoistvnk.com/?utm_source=ig&utm_medium=social&utm_content=link_in_bio&fbclid=PAZXh0bgNhZW0CMTEAcGRvZgJzcnRjBmFwcF9pZA85MzY2MTk3NDMzOTI0NTkAAacaPOwGyYdXv9_0fnDD8vLSOw2y0K3x7MdprXQbufknPGgOnIcmzxfR_kmQuQ_aem_kemyinVqiKY0R9O5_3zkBw",
    "instagramProfile": "https://www.instagram.com/iamtvnk/",
    "spotifyProfile": "https://open.spotify.com/artist/0KQ50V6yg5z8QZ5HevzYlq",
    "youtubeProfile": "https://www.youtube.com/@iamtvnk",
    "officialImageSource": "https://open.spotify.com/artist/0KQ50V6yg5z8QZ5HevzYlq",
    "imageUrl": "assets/artists/tvnk-official-spotify-oct8.jpg",
    "imagePosition": "50% 25%",
    "state": "MI",
    "label": "Raydar University / Trenches Collective",
    "sourceRegistryVerified": true
  },
  "eliisetapart": {
    "aliases": [
      "EliiSetApart",
      "eliisetapart"
    ],
    "website": "https://linktr.ee/eliisetapart",
    "instagramProfile": "https://www.instagram.com/eliisetapart/",
    "spotifyProfile": "https://open.spotify.com/artist/5CsIo8RUyvgNGs6wvOyO3W",
    "youtubeProfile": "https://www.youtube.com/channel/UCRBRWOLif3iee8lpW9pIR8g",
    "officialImageSource": "https://www.instagram.com/shotbywinter/p/DOXLuMKDfHF/?img_index=2",
    "imageUrl": "assets/artists/eliisetapart-official-performance-oct9.jpg",
    "imagePosition": "50% 0%",
    "state": "MN",
    "sourceRegistryVerified": true
  },
  "k'nek": {
    "aliases": [
      "K'nek",
      "K’nek",
      "Knek",
      "WesTheTech"
    ],
    "website": "https://www.westhetechproductions.com/links",
    "instagramProfile": "https://www.instagram.com/westhetech/",
    "spotifyProfile": "https://open.spotify.com/artist/0Yp83JsO8NJOSNlVqzW9Ij",
    "youtubeProfile": "https://www.youtube.com/channel/UCZBtTYhMA6Zl-luA0V1pmsQ",
    "officialImageSource": "https://www.westhetechproductions.com/knek",
    "imageUrl": "assets/artists/knek-official-portrait-oct9.jpg",
    "imagePosition": "50% 20%",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "darius mullin": {
    "aliases": [
      "Darius Mullin"
    ],
    "website": "https://www.instagram.com/dariusmullin/",
    "instagramProfile": "https://www.instagram.com/dariusmullin/",
    "spotifyProfile": "https://open.spotify.com/artist/4qsFWi68olxczVZv6xQXQP",
    "youtubeProfile": "https://www.youtube.com/@dariusmullin",
    "officialImageSource": "https://open.spotify.com/artist/4qsFWi68olxczVZv6xQXQP",
    "imageUrl": "assets/artists/darius-mullin-spotify-portrait-oct9.jpg",
    "imagePosition": "50% 20%",
    "state": "TN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "tonyxtrotter": {
    "aliases": [
      "tonyxtrotter",
      "Tony Trotter"
    ],
    "website": "https://www.instagram.com/tonyxtrotter/",
    "instagramProfile": "https://www.instagram.com/tonyxtrotter/",
    "spotifyProfile": "https://open.spotify.com/artist/20eJqy3YU65fubCicAHHvM",
    "youtubeProfile": "https://www.youtube.com/@tonyxtrotter",
    "officialImageSource": "https://open.spotify.com/artist/20eJqy3YU65fubCicAHHvM",
    "imageUrl": "assets/artists/tonyxtrotter-official-performance-oct9.jpg",
    "imagePosition": "50% 25%",
    "state": "MO",
    "country": "US",
    "label": "Apollo Records",
    "sourceRegistryVerified": true
  },
  "milla": {
    "aliases": [
      "Milla",
      "jesussavedmilla",
      "millabw"
    ],
    "website": "https://linktr.ee/millabw",
    "instagramProfile": "https://www.instagram.com/jesussavedmilla/",
    "spotifyProfile": "https://open.spotify.com/artist/6VXFwgtoq8VKhTxJYTCegc",
    "youtubeProfile": "https://www.youtube.com/channel/UCZTFosPspTkLiabBGuGWcCQ/videos",
    "officialImageSource": "https://www.instagram.com/p/DbHoYY7EVJh/",
    "imageUrl": "assets/artists/milla-official-portrait-oct9.jpg",
    "imagePosition": "50% 30%",
    "state": "NJ",
    "sourceRegistryVerified": true
  },
  "prodigal": {
    "aliases": [
      "Prodigal",
      "prodigalmusic__",
      "Prodigalmusic"
    ],
    "website": "https://linktr.ee/Prodigalmusic",
    "instagramProfile": "https://www.instagram.com/prodigalmusic__/",
    "spotifyProfile": "https://open.spotify.com/artist/3kS91WMoaKCpETVQsiNdrb",
    "youtubeProfile": "",
    "officialImageSource": "owner-supplied:codex-clipboard-ea4bc351-dce7-489e-9d43-e96809fbbce9.png",
    "imageUrl": "assets/artists/prodigal-owner-supplied-oct9.png",
    "imagePosition": "50% 45%",
    "sourceRegistryVerified": true
  },
  "tony tillman": {
    "aliases": [
      "Tony Tillman"
    ],
    "website": "https://www.instagram.com/thetonytillman/",
    "instagramProfile": "https://www.instagram.com/thetonytillman/",
    "spotifyProfile": "https://open.spotify.com/artist/3ykPxobhwzrQ2a15hEFWAo",
    "youtubeProfile": "https://www.youtube.com/channel/UCpKEjkY0gbeK_Hd7GprQLKQ",
    "officialImageSource": "https://tidal.com/artist/4940095",
    "imageUrl": "assets/artists/tony-tillman-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "dillon chase": {
    "aliases": [
      "Dillon Chase"
    ],
    "website": "https://www.dillonchasemusic.com/",
    "instagramProfile": "https://www.instagram.com/DILLONCHASEOK/",
    "spotifyProfile": "https://open.spotify.com/artist/3cj7pwtC0GuRFHayrbazV8",
    "youtubeProfile": "https://youtube.com/user/DILLONDARNELL",
    "officialImageSource": "https://open.spotify.com/artist/3cj7pwtC0GuRFHayrbazV8",
    "imageUrl": "assets/artists/dillon-chase-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "state": "OK",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "json": {
    "aliases": [
      "Json"
    ],
    "website": "https://www.instagram.com/json314/",
    "instagramProfile": "https://www.instagram.com/json314/",
    "spotifyProfile": "https://open.spotify.com/artist/5eAZLsVlw4VKkwtQS9cfrX",
    "youtubeProfile": "",
    "officialImageSource": "https://open.spotify.com/artist/5eAZLsVlw4VKkwtQS9cfrX",
    "imageUrl": "assets/artists/json-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "stephen the levite": {
    "aliases": [
      "Stephen the Levite"
    ],
    "website": "https://linktr.ee/dawhistleblower",
    "instagramProfile": "https://www.instagram.com/dawhistleblower/",
    "spotifyProfile": "https://open.spotify.com/artist/7z4TYm4hfoTTndoQ4ChmJC",
    "youtubeProfile": "https://youtube.com/c/DarrellBellJr",
    "officialImageSource": "https://open.spotify.com/artist/7z4TYm4hfoTTndoQ4ChmJC",
    "imageUrl": "assets/artists/stephen-the-levite-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "350": {
    "aliases": [
      "350"
    ],
    "website": "https://www.fvr.fan/350",
    "instagramProfile": "https://www.instagram.com/350music/",
    "spotifyProfile": "https://open.spotify.com/artist/7tLS8BRv5KP3jPwm3KdsPl",
    "youtubeProfile": "https://youtube.com/channel/UCgwiLuJDlN3T5OrP5tJKT4Q",
    "officialImageSource": "https://open.spotify.com/artist/7tLS8BRv5KP3jPwm3KdsPl",
    "imageUrl": "assets/artists/350-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "battz": {
    "aliases": [
      "Battz"
    ],
    "website": "https://hoo.be/battz",
    "instagramProfile": "https://www.instagram.com/battz_/",
    "spotifyProfile": "https://open.spotify.com/artist/1l528yNr0Jpv2dqg4r06kI",
    "youtubeProfile": "https://www.youtube.com/channel/UCC1PTPoHDukKuqZhozVMDwQ",
    "officialImageSource": "https://open.spotify.com/artist/1l528yNr0Jpv2dqg4r06kI",
    "imageUrl": "assets/artists/battz-verified-oct10.jpg",
    "imagePosition": "50% 25%",
    "sourceRegistryVerified": true
  },
  "de la cruz": {
    "aliases": [
      "De La Cruz"
    ],
    "website": "https://linktr.ee/DeLaCruz14",
    "instagramProfile": "https://www.instagram.com/crossboydelacruz/",
    "spotifyProfile": "https://open.spotify.com/artist/6U4TcvAHuizFqLcWXiMkRD",
    "youtubeProfile": "https://youtube.com/channel/UCa0kYI8qLDA1yrguMIHwiTA",
    "officialImageSource": "https://open.spotify.com/artist/6U4TcvAHuizFqLcWXiMkRD",
    "imageUrl": "assets/artists/de-la-cruz-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "q-flo": {
    "aliases": [
      "Q-Flo",
      "Q Flo"
    ],
    "website": "https://www.fvr.fan/q-flomusic",
    "instagramProfile": "https://www.instagram.com/qflomusic_215/",
    "spotifyProfile": "https://open.spotify.com/artist/0z2ZQQqy9K2IhXbIvcjNWv",
    "youtubeProfile": "https://www.youtube.com/channel/UClP-HOZ3_6Oj0eTRv1EuvwA",
    "officialImageSource": "https://open.spotify.com/artist/0z2ZQQqy9K2IhXbIvcjNWv",
    "imageUrl": "assets/artists/q-flo-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "state": "PA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "swaizy": {
    "aliases": [
      "Swaizy"
    ],
    "website": "https://linktr.ee/swaizyofficial",
    "instagramProfile": "https://www.instagram.com/swaizyofficial/",
    "spotifyProfile": "https://open.spotify.com/artist/2dMkqn8YOKg6IwN85zo7gL",
    "youtubeProfile": "https://youtube.com/@swaizy",
    "officialImageSource": "https://open.spotify.com/artist/2dMkqn8YOKg6IwN85zo7gL",
    "imageUrl": "assets/artists/swaizy-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "j.list": {
    "aliases": [
      "J.List",
      "J List",
      "JLIST"
    ],
    "website": "https://www.instagram.com/jlist116/",
    "instagramProfile": "https://www.instagram.com/jlist116/",
    "spotifyProfile": "https://open.spotify.com/artist/20EEpx9CknyDVqgFPgYpsp",
    "youtubeProfile": "https://www.youtube.com/channel/UCiD1s4webgfk3I2ZZjzSDEg",
    "officialImageSource": "https://www.youtube.com/channel/UCiD1s4webgfk3I2ZZjzSDEg",
    "imageUrl": "assets/artists/j-list-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "d-maub": {
    "aliases": [
      "D-Maub",
      "D Maub",
      "Dmaub"
    ],
    "website": "https://www.instagram.com/official.dmaub/",
    "instagramProfile": "https://www.instagram.com/official.dmaub/",
    "spotifyProfile": "https://open.spotify.com/artist/0jH13o70Ipbsz7pC4nnHOm",
    "youtubeProfile": "https://www.youtube.com/channel/UCRI9wqxUpV6IBSbFTPIAyhw",
    "officialImageSource": "https://poplme.co/hash/WrbIGSqF/3/s",
    "imageUrl": "assets/artists/d-maub-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "k-drama": {
    "aliases": [
      "K-Drama",
      "K Drama",
      "K-Drama the Rapper"
    ],
    "website": "https://www.instagram.com/kdrama513/",
    "instagramProfile": "https://www.instagram.com/kdrama513/",
    "spotifyProfile": "https://open.spotify.com/artist/1PXBwNCd6LaX8iJTDwdC30",
    "youtubeProfile": "https://www.youtube.com/kdrama513",
    "officialImageSource": "https://open.spotify.com/artist/1PXBwNCd6LaX8iJTDwdC30",
    "imageUrl": "assets/artists/k-drama-verified-oct10.jpg",
    "imagePosition": "50% 20%",
    "state": "OH",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "taelor gray": {
    "aliases": [
      "Taelor Gray"
    ],
    "website": "https://linktr.ee/taelor_gray",
    "instagramProfile": "https://www.instagram.com/taelor_gray/",
    "spotifyProfile": "https://open.spotify.com/artist/581tKXVRFKxu6aSyhYMqan",
    "youtubeProfile": "https://www.youtube.com/channel/UCXGLc4lYkVELXyvUSy4oxcQ",
    "officialImageSource": "https://www.youtube.com/channel/UCXGLc4lYkVELXyvUSy4oxcQ",
    "imageUrl": "assets/artists/taelor-gray-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "zee": {
    "aliases": [
      "ZEE",
      "408Zee",
      "408 ZEE"
    ],
    "website": "https://www.instagram.com/408zee/",
    "instagramProfile": "https://www.instagram.com/408zee/",
    "spotifyProfile": "https://open.spotify.com/artist/0d2diExytbLBj7Ff3FLX9p",
    "youtubeProfile": "https://www.youtube.com/channel/UCSBBlaJJ-tk9zg_1VTh0ndw",
    "officialImageSource": "https://www.youtube.com/channel/UCSBBlaJJ-tk9zg_1VTh0ndw",
    "imageUrl": "assets/artists/zee-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "tj carroll": {
    "aliases": [
      "TJ Carroll",
      "T.J. Carroll"
    ],
    "website": "https://www.instagram.com/tjcarroll_/",
    "instagramProfile": "https://www.instagram.com/tjcarroll_/",
    "spotifyProfile": "https://open.spotify.com/artist/1lklT6lHzwo3ZOJpDVoLyH",
    "youtubeProfile": "https://www.youtube.com/@tjcarroll_",
    "officialImageSource": "https://open.spotify.com/artist/1lklT6lHzwo3ZOJpDVoLyH",
    "imageUrl": "assets/artists/tj-carroll-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "label": "Alienz Alive",
    "sourceRegistryVerified": true
  },
  "pishko": {
    "aliases": [
      "Pishko",
      "PISHKO"
    ],
    "website": "https://linktr.ee/PISHKO",
    "instagramProfile": "https://www.instagram.com/pishkomusic/",
    "spotifyProfile": "https://open.spotify.com/artist/16dnHAXP1cxzQJkiPqp6eS",
    "youtubeProfile": "https://www.youtube.com/channel/UCPyPeuJBS0UdmLf0TRDoI6A",
    "officialImageSource": "https://linktr.ee/PISHKO",
    "imageUrl": "assets/artists/pishko-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "mouthpi3ce": {
    "aliases": [
      "Mouthpi3ce"
    ],
    "website": "https://linktr.ee/Mouthpi3ce",
    "instagramProfile": "https://www.instagram.com/mouthpi3ce/",
    "spotifyProfile": "https://open.spotify.com/artist/5ccLg9PXtgNpXdkIzw7Pvw",
    "youtubeProfile": "https://www.youtube.com/channel/UCUlFE53PLW07PNqlTvpjoMg",
    "officialImageSource": "https://open.spotify.com/artist/5ccLg9PXtgNpXdkIzw7Pvw",
    "imageUrl": "assets/artists/mouthpi3ce-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "state": "GA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "deraj": {
    "aliases": [
      "Deraj"
    ],
    "website": "https://bio.site/justderaj",
    "instagramProfile": "https://www.instagram.com/justderaj/",
    "spotifyProfile": "https://open.spotify.com/artist/1iYLxzjCinlEJENGThVxjD",
    "youtubeProfile": "https://www.youtube.com/justderaj",
    "officialImageSource": "https://bio.site/justderaj",
    "imageUrl": "assets/artists/deraj-verified-oct10.png",
    "imagePosition": "50% 30%",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "mr. del": {
    "aliases": [
      "Mr. Del"
    ],
    "website": "https://mrdelmusic.com",
    "instagramProfile": "https://www.instagram.com/mrdelmusic/",
    "spotifyProfile": "https://open.spotify.com/artist/72OoayCtuiXdffq3pECRFF",
    "youtubeProfile": "https://www.youtube.com/@MrDel",
    "officialImageSource": "https://mrdel.net/",
    "imageUrl": "assets/artists/mr-del-verified-oct10.jpg",
    "imagePosition": "50% 10%",
    "sourceRegistryVerified": true
  },
  "fresh ie": {
    "aliases": [
      "Fresh IE",
      "Fresh I.E."
    ],
    "website": "https://freshmusic.ca/",
    "instagramProfile": "https://www.instagram.com/fresh_kmf/",
    "spotifyProfile": "https://open.spotify.com/artist/1zAgmjKrBKZYNvfCp0uW52",
    "youtubeProfile": "https://www.youtube.com/user/freshneturnity/featured",
    "officialImageSource": "https://www.youtube.com/user/freshneturnity/featured",
    "imageUrl": "assets/artists/fresh-ie-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "state": "MB",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "applejaxx": {
    "aliases": [
      "Applejaxx"
    ],
    "website": "https://www.instagram.com/itsapplejaxx/",
    "instagramProfile": "https://www.instagram.com/itsapplejaxx/",
    "spotifyProfile": "https://open.spotify.com/artist/1UbaPYO2HTw3ZkjnmantUJ",
    "youtubeProfile": "https://www.youtube.com/user/fadacy",
    "officialImageSource": "https://open.spotify.com/artist/1UbaPYO2HTw3ZkjnmantUJ",
    "imageUrl": "assets/artists/applejaxx-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "fedel": {
    "aliases": [
      "Fedel"
    ],
    "website": "https://www.instagram.com/fedelmusic/",
    "instagramProfile": "https://www.instagram.com/fedelmusic/",
    "spotifyProfile": "https://open.spotify.com/artist/7EWlStyJsdfPvz0xeGBgTy",
    "youtubeProfile": "https://www.youtube.com/@fedelity7/videos",
    "officialImageSource": "https://www.youtube.com/@fedelity7/videos",
    "imageUrl": "assets/artists/fedel-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "brandon trejo": {
    "aliases": [
      "Brandon Trejo"
    ],
    "website": "https://www.instagram.com/brandon_trejo423/",
    "instagramProfile": "https://www.instagram.com/brandon_trejo423/",
    "spotifyProfile": "https://open.spotify.com/artist/4o4k2cDgTsobe3Vwgj4M5Y",
    "youtubeProfile": "https://www.youtube.com/@brandontrejokmf",
    "officialImageSource": "https://www.youtube.com/@brandontrejokmf",
    "imageUrl": "assets/artists/brandon-trejo-verified-oct10.jpg",
    "imagePosition": "50% 25%",
    "sourceRegistryVerified": true
  },
  "isaiah robin": {
    "aliases": [
      "Isaiah Robin"
    ],
    "website": "https://www.instagram.com/isaiahrobinofficial/",
    "instagramProfile": "https://www.instagram.com/isaiahrobinofficial/",
    "spotifyProfile": "https://open.spotify.com/artist/230c9mWkHDDHfHf0v24RG2",
    "youtubeProfile": "https://www.youtube.com/channel/UCryx4S2DSusuSJarbVrA8jQ",
    "officialImageSource": "https://open.spotify.com/artist/230c9mWkHDDHfHf0v24RG2",
    "imageUrl": "assets/artists/isaiah-robin-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "guvna b": {
    "aliases": [
      "Guvna B"
    ],
    "website": "https://www.guvnab.com/",
    "instagramProfile": "https://www.instagram.com/guvnab/",
    "spotifyProfile": "https://open.spotify.com/artist/3XgNFNKLstByGKqplDht0H",
    "youtubeProfile": "https://www.youtube.com/channel/UCD082TgM1c-cAeJ_D2x_DqA",
    "officialImageSource": "https://open.spotify.com/artist/3XgNFNKLstByGKqplDht0H",
    "imageUrl": "assets/artists/guvna-b-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "country": "GB",
    "sourceRegistryVerified": true
  },
  "still shadey": {
    "aliases": [
      "Still Shadey"
    ],
    "website": "https://www.stillshadey.com/",
    "instagramProfile": "https://www.instagram.com/stillshadey/",
    "spotifyProfile": "https://open.spotify.com/artist/7r4NtPJ0mYRidQYQtxq8sV",
    "youtubeProfile": "https://www.youtube.com/stillshadey",
    "officialImageSource": "https://open.spotify.com/artist/7r4NtPJ0mYRidQYQtxq8sV",
    "imageUrl": "assets/artists/still-shadey-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "feed'em": {
    "aliases": [
      "Feed'Em",
      "Feed Em"
    ],
    "website": "https://www.feedemartist.com/",
    "instagramProfile": "https://www.instagram.com/feedemartist/",
    "spotifyProfile": "https://open.spotify.com/artist/66Hu6kzjWXGUdTdCCIzmW4",
    "youtubeProfile": "https://www.youtube.com/feedemartist",
    "officialImageSource": "https://open.spotify.com/artist/66Hu6kzjWXGUdTdCCIzmW4",
    "imageUrl": "assets/artists/feed-em-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "country": "GB",
    "sourceRegistryVerified": true
  },
  "reblah": {
    "aliases": [
      "Reblah"
    ],
    "website": "https://linktr.ee/Reblah",
    "instagramProfile": "https://www.instagram.com/reblahofficial/",
    "spotifyProfile": "https://open.spotify.com/artist/7EHtFdWeBK26GJ5lKt02SV",
    "youtubeProfile": "https://www.youtube.com/@reblah",
    "officialImageSource": "https://open.spotify.com/artist/7EHtFdWeBK26GJ5lKt02SV",
    "imageUrl": "assets/artists/reblah-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "triple o": {
    "aliases": [
      "Triple O"
    ],
    "website": "https://linktr.ee/Tripleomusic",
    "instagramProfile": "https://www.instagram.com/tripleomusic/",
    "spotifyProfile": "https://open.spotify.com/artist/5XcUqQbaEWVFP2PU6HAnDT",
    "youtubeProfile": "https://www.youtube.com/@tripleomusic",
    "officialImageSource": "https://open.spotify.com/artist/5XcUqQbaEWVFP2PU6HAnDT",
    "imageUrl": "assets/artists/triple-o-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "dwayne tryumf": {
    "aliases": [
      "Dwayne Tryumf"
    ],
    "website": "https://tryumfant.com/",
    "instagramProfile": "https://www.instagram.com/dwaynetryumf/",
    "spotifyProfile": "https://open.spotify.com/artist/75sReJhZ3hjZctu6vtoGj6",
    "youtubeProfile": "https://youtube.com/@tryumf",
    "officialImageSource": "https://open.spotify.com/artist/75sReJhZ3hjZctu6vtoGj6",
    "imageUrl": "assets/artists/dwayne-tryumf-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "state": "ENG",
    "country": "GB",
    "sourceRegistryVerified": true
  },
  "manny montes": {
    "aliases": [
      "Manny Montes"
    ],
    "website": "https://www.instagram.com/mannymontes7/",
    "instagramProfile": "https://www.instagram.com/mannymontes7/",
    "spotifyProfile": "https://open.spotify.com/artist/41A1tLHviwiCao1vXl1cgd",
    "youtubeProfile": "https://www.youtube.com/MannyMontesTV",
    "officialImageSource": "https://www.youtube.com/MannyMontesTV",
    "imageUrl": "assets/artists/manny-montes-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "rubinsky rbk": {
    "aliases": [
      "Rubinsky RBK"
    ],
    "website": "https://www.instagram.com/rubinskyrbk/",
    "instagramProfile": "https://www.instagram.com/rubinskyrbk/",
    "spotifyProfile": "https://open.spotify.com/artist/5K6MRaKDEJ1bLuHQQFaUFH",
    "youtubeProfile": "https://www.youtube.com/channel/UCpBXVjiK3PLdQTPa877mNwQ",
    "officialImageSource": "https://www.youtube.com/channel/UCpBXVjiK3PLdQTPa877mNwQ",
    "imageUrl": "assets/artists/rubinsky-rbk-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "ariel kelly": {
    "aliases": [
      "Ariel Kelly"
    ],
    "website": "https://www.instagram.com/arielkelly47/",
    "instagramProfile": "https://www.instagram.com/arielkelly47/",
    "spotifyProfile": "https://open.spotify.com/artist/4BYn8aKDAf0keMvw8k28Kb",
    "youtubeProfile": "https://www.youtube.com/@arielkellyoficial",
    "officialImageSource": "https://open.spotify.com/artist/4BYn8aKDAf0keMvw8k28Kb",
    "imageUrl": "assets/artists/ariel-kelly-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "dj cam": {
    "aliases": [
      "DJ CAM",
      "DJ Cam",
      "djcam.bpm",
      "DJCam.BPM1",
      "onlyonedjcam"
    ],
    "website": "https://links.fans/djcamofficial",
    "instagramProfile": "https://www.instagram.com/djcam.bpm/",
    "spotifyProfile": "https://open.spotify.com/artist/4CUorWy2zFBDiQuqMWTkxd",
    "youtubeProfile": "https://music.youtube.com/@DJCam.BPM1",
    "officialImageSource": "https://www.instagram.com/djcam.bpm/p/DeNFljrlrI0/",
    "imageUrl": "assets/artists/dj-cam-official-oct11.jpg",
    "imagePosition": "50% 20%",
    "state": "FL",
    "sourceRegistryVerified": true
  },
  "dj mr.e": {
    "aliases": [
      "DJ Mr.E",
      "DJ Mr. E",
      "DJ Mr E",
      "DJMrEMusic",
      "Eddy Jackson"
    ],
    "website": "https://djmremusic.com/",
    "instagramProfile": "https://www.instagram.com/djmremusic/",
    "spotifyProfile": "https://open.spotify.com/artist/10REJ4p30t7vU1qYAB01Xn",
    "youtubeProfile": "https://www.youtube.com/@DJMrEMusic",
    "officialImageSource": "https://open.spotify.com/artist/10REJ4p30t7vU1qYAB01Xn",
    "imageUrl": "assets/artists/dj-mr-e-official-oct12.jpg",
    "imagePosition": "50% 20%",
    "state": "FL",
    "sourceRegistryVerified": true
  },
  "ally minju": {
    "aliases": [
      "Ally Minju",
      "allyminju",
      "prodMinju"
    ],
    "website": "https://linktr.ee/allyminju?utm_source=linktree_profile_share&ltsid=0c4532b8-409d-4678-b4ae-a38ed01a193f",
    "instagramProfile": "https://www.instagram.com/allyminju/",
    "spotifyProfile": "https://open.spotify.com/artist/3jZQxUxjnQ753paNQHHuUk",
    "youtubeProfile": "https://www.youtube.com/@allyminju/releases",
    "officialImageSource": "Artist-supplied photo via owner, October 12, 2026",
    "imageUrl": "assets/artists/ally-minju-artist-supplied-oct12.png",
    "imagePosition": "50% 50%",
    "sourceRegistryVerified": true
  },
  "bobby bendito": {
    "aliases": [
      "Bobby Bendito"
    ],
    "website": "https://linktr.ee/benditomuzik",
    "instagramProfile": "https://www.instagram.com/bobbybendito/",
    "spotifyProfile": "https://open.spotify.com/artist/6KFAXCCEXn9mKGRseRM5Ng",
    "youtubeProfile": "https://www.youtube.com/channel/UCX8BaTH8rLV_QMn0keAEBQQ",
    "officialImageSource": "https://i.scdn.co/image/ab6761670000ecd45618e1ec5a06c9830f759808",
    "imageUrl": "assets/artists/bobby-bendito-official-oct12.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "xeem": {
    "aliases": [
      "Xeem"
    ],
    "website": "https://link.me/therealxeem",
    "instagramProfile": "https://www.instagram.com/therealxeem/",
    "spotifyProfile": "https://open.spotify.com/artist/0dDTkO63rogOPK6WRBoyxK",
    "youtubeProfile": "https://www.youtube.com/@Therealxeem",
    "officialImageSource": "https://i.scdn.co/image/ab6761610000939bab7a155320b0ae4eb70c2d64",
    "imageUrl": "assets/artists/xeem-official-oct12.webp",
    "imagePosition": "50% 35%",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "th3 saga": {
    "aliases": [
      "Th3 Saga"
    ],
    "website": "https://link.me/th3saga",
    "instagramProfile": "https://www.instagram.com/th3saga/",
    "spotifyProfile": "https://open.spotify.com/artist/7jLwldFATvydUsOIiJV2Lp",
    "youtubeProfile": "https://www.youtube.com/@th3saga",
    "officialImageSource": "https://i.scdn.co/image/ab6761610000939b1a8c43e149ec6838a28bd405",
    "imageUrl": "assets/artists/th3-saga-official-oct12.webp",
    "imagePosition": "50% 50%",
    "sourceRegistryVerified": true
  },
  "toyalove": {
    "aliases": [
      "Toyalove"
    ],
    "website": "https://fvr.fan/toyalove",
    "instagramProfile": "https://www.instagram.com/toyalovemusic/",
    "spotifyProfile": "https://open.spotify.com/artist/5OoxlokuJXx0MIk9GyR1f6",
    "youtubeProfile": "https://www.youtube.com/@ToyaloveMusic",
    "officialImageSource": "https://i.scdn.co/image/ab6761670000ecd4d560eff4a8d0b02a3510a6dc",
    "imageUrl": "assets/artists/toyalove-official-oct12.jpg",
    "imagePosition": "50% 50%",
    "state": "GA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "626authentic": {
    "aliases": [
      "626authentic",
      "626 Authentic",
      "626Authentic"
    ],
    "website": "https://linktr.ee/626authentic",
    "instagramProfile": "https://www.instagram.com/626authentic/",
    "spotifyProfile": "https://open.spotify.com/artist/1jivvbSejZQAPN4jffvwmq",
    "youtubeProfile": "https://www.youtube.com/@626authentic",
    "officialImageSource": "https://open.spotify.com/artist/1jivvbSejZQAPN4jffvwmq",
    "imageUrl": "assets/artists/626authentic-official-oct12.webp",
    "imagePosition": "50% 35%",
    "sourceRegistryVerified": true
  },
  "b.e.r.i.d.o.x.": {
    "aliases": [
      "B.E.R.I.D.O.X.",
      "B.E.R.I.D.O.X",
      "BERIDOX"
    ],
    "website": "https://linktr.ee/beridox215",
    "instagramProfile": "https://www.instagram.com/beridox215/",
    "spotifyProfile": "https://open.spotify.com/artist/4IfxixaeGQotlFP4XASWlg",
    "youtubeProfile": "https://www.youtube.com/c/BERIDOX",
    "officialImageSource": "https://i.scdn.co/image/ab6761670000ecd46d3ca1c8b59e95c0df4a07f7",
    "imageUrl": "assets/artists/b-e-r-i-d-o-x-official-oct12.jpg",
    "imagePosition": "50% 30%",
    "state": "PA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "tblessing": {
    "aliases": [
      "TBlessing"
    ],
    "website": "https://www.instagram.com/tblessing_18/",
    "instagramProfile": "https://www.instagram.com/tblessing_18/",
    "spotifyProfile": "",
    "youtubeProfile": "https://www.youtube.com/@crankjrtomminique",
    "officialImageSource": "https://www.instagram.com/thelegacygroup__/reel/DCIcquwtG85/",
    "imageUrl": "assets/artists/tblessing-official-oct12.jpg",
    "imagePosition": "50% 35%",
    "sourceRegistryVerified": true
  },
  "zeke": {
    "aliases": [
      "ZEKE"
    ],
    "website": "https://bio.site/zekegarciamusic",
    "instagramProfile": "https://www.instagram.com/zekegarciamusic/",
    "spotifyProfile": "https://open.spotify.com/artist/6Ev6kM5tXjmQBCX0reDaTb",
    "youtubeProfile": "https://www.youtube.com/@zekegarciamusic",
    "officialImageSource": "https://i.scdn.co/image/ab6761670000ecd488b700340e880b550eccc2dc",
    "imageUrl": "assets/artists/zeke-official-oct12.jpg",
    "imagePosition": "50% 60%",
    "sourceRegistryVerified": true
  },
  "nigil lee": {
    "aliases": [
      "Nigil Lee",
      "Nigel Lee"
    ],
    "website": "https://linktr.ee/nigil_lee",
    "instagramProfile": "https://www.instagram.com/where_is_nigil_lee/",
    "spotifyProfile": "https://open.spotify.com/artist/6X2RxPN8oYcy7dkOdaj8sR",
    "youtubeProfile": "https://www.youtube.com/channel/UCe0Y5P1ag933WteFFYopC2w",
    "officialImageSource": "https://i.scdn.co/image/ab6761670000ecd424ffa92ec36274ff20617408",
    "imageUrl": "assets/artists/nigil-lee-official-oct12.jpg",
    "imagePosition": "50% 35%",
    "sourceRegistryVerified": true
  },
  "shaquille jones": {
    "aliases": [
      "Shaquille Jones",
      "Deacon Shaq",
      "Deacon Shaquille Jones"
    ],
    "website": "https://www.instagram.com/deacon_shaq/",
    "instagramProfile": "https://www.instagram.com/deacon_shaq/",
    "spotifyProfile": "https://open.spotify.com/artist/3ET2JIFMAmYHyQIBEfJI71",
    "youtubeProfile": "https://www.youtube.com/channel/UC2pqaxpV0a49-W_fFvrFqLQ",
    "officialImageSource": "https://i.scdn.co/image/ab6761670000ecd4ed4d3257d4eda8eb6a791c19",
    "imageUrl": "assets/artists/shaquille-jones-official-oct12.jpg",
    "imagePosition": "50% 35%",
    "sourceRegistryVerified": true
  },
  "oracle the messenger": {
    "aliases": [
      "Oracle The Messenger"
    ],
    "website": "https://www.instagram.com/oracle_the_messenger/",
    "instagramProfile": "https://www.instagram.com/oracle_the_messenger/",
    "spotifyProfile": "https://open.spotify.com/artist/000VhX6N3ZXOMhUkcdJA1E",
    "youtubeProfile": "https://www.youtube.com/@oraclethemessenger",
    "officialImageSource": "https://i.scdn.co/image/ab6761610000939b6a225b474ad7d5302ac907e5",
    "imageUrl": "assets/artists/oracle-the-messenger-official-oct12.webp",
    "imagePosition": "50% 40%",
    "sourceRegistryVerified": true
  },
  "bruh": {
    "aliases": [
      "Bruh"
    ],
    "website": "https://dastreetrevival.com/",
    "instagramProfile": "https://www.instagram.com/bruhmanjd/",
    "spotifyProfile": "https://open.spotify.com/artist/2X9sluCzo1q9BbxtFDBJiO",
    "youtubeProfile": "https://www.youtube.com/channel/UC2c8BUGQE4mD-GmYz_uyCgA",
    "officialImageSource": "https://scontent-iad3-1.cdninstagram.com/v/t51.82787-15/504381732_18085637497755576_5571523965804104527_n.jpg?stp=dst-jpg_e35_tt6&_nc_cat=110&ig_cache_key=MzY3NDE2OTQzNTAwNzAxMDEyMw%3D%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6IkNBUk9VU0VMX0lURU0ueHBpZHMuMTQ0MC5zZHIucmVndWxhcl9waG90by5DMyJ9&_nc_ohc=5dYCc_TDTZQQ7kNvwGyyPW9&_nc_oc=AdogBApqFoBwG8QFS5232580j9n8c2jzq0qZMwPzjlSLOCuz6_t_gsMfIURp_02NzZk&_nc_ad=z-m&_nc_cid=0&_nc_zt=23&_nc_ht=scontent-iad3-1.cdninstagram.com&_nc_gid=MSLb9xGUHnXW2EeB-LCElg&_nc_ss=7a22e&oh=00_AQMf9nfXac2WkxrbIu6ncfXvTUvYgy1s2m5ttXyLozCZ8w&oe=6AD30CAB",
    "imageUrl": "assets/artists/bruh-official-oct12.jpg",
    "imagePosition": "90% 40%",
    "sourceRegistryVerified": true
  },
  "joshua penn": {
    "aliases": [
      "Joshua Penn",
      "Young Joshua"
    ],
    "website": "https://linktr.ee/joshuapenn",
    "instagramProfile": "https://www.instagram.com/joshuapenn215/",
    "spotifyProfile": "https://open.spotify.com/artist/4NjO1P3SzPvAFB1I02xTUf",
    "youtubeProfile": "https://www.youtube.com/@joshuapenn215/shorts",
    "officialImageSource": "https://i.scdn.co/image/ab6761610000939bdbd42b57d5c2ef5aa9db82e8",
    "imageUrl": "assets/artists/joshua-penn-official-oct12.webp",
    "imagePosition": "50% 40%",
    "state": "PA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "pressnj": {
    "aliases": [
      "PressNJ",
      "Press NJ"
    ],
    "website": "https://ffm.bio/dxxomb6",
    "instagramProfile": "https://www.instagram.com/iampressnj/",
    "spotifyProfile": "https://open.spotify.com/artist/4WxRBpx6n3Q6Q0qOUBbZaa",
    "youtubeProfile": "https://www.youtube.com/channel/UCOgWgpzJgV9LZbSpG3UOgRA",
    "officialImageSource": "https://scontent-iad6-1.cdninstagram.com/v/t51.82787-15/711617765_18598498462037625_1707665495829563730_n.jpg?stp=dst-jpg_e35_tt6&_nc_cat=109&ig_cache_key=MzkwODU4OTk1MTIzOTI1ODI3Nw%3D%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6IkNBUk9VU0VMX0lURU0ueHBpZHMuMTA4Ni5zZHIucmVndWxhcl9waG90by5DMyJ9&_nc_ohc=fxR0-1bewD0Q7kNvwFEK3Kp&_nc_oc=AdpWBLKUnSGe14FG5KKOLm7qmgossvnqWpfgUAAshel1YKVl5FMfe73zbRWgSCygWLQ&_nc_ad=z-m&_nc_cid=0&_nc_zt=23&_nc_ht=scontent-iad6-1.cdninstagram.com&_nc_gid=40DU2kB-KdMs_AT90k8fNQ&_nc_ss=7a22e&oh=00_AQNuDy7waGd09NcfPYHl-CNZHX23-1XZxHemXdAa0wG9fA&oe=6AD2ED34",
    "imageUrl": "assets/artists/pressnj-official-oct12.jpg",
    "imagePosition": "50% 35%",
    "sourceRegistryVerified": true
  },
  "mic esco": {
    "aliases": [
      "Mic Esco"
    ],
    "website": "https://linktr.ee/Mic.Esco",
    "instagramProfile": "https://www.instagram.com/mic_esco180/",
    "spotifyProfile": "https://open.spotify.com/artist/42JgpNbw7P49FpAKEMmkb1",
    "youtubeProfile": "https://www.youtube.com/channel/UCAJQgZmtN2Z0tu8KbleqbBQ",
    "officialImageSource": "https://i.scdn.co/image/ab6761670000ecd431a5500de32865560ed22636",
    "imageUrl": "assets/artists/mic-esco-official-oct12.jpg",
    "imagePosition": "50% 25%",
    "sourceRegistryVerified": true
  },
  "sir james": {
    "aliases": [
      "Sir James"
    ],
    "website": "https://www.instagram.com/aye_sirjames/",
    "instagramProfile": "https://www.instagram.com/aye_sirjames/",
    "spotifyProfile": "https://open.spotify.com/artist/3AMeHBUOA8xN4KQZ8ISxvy",
    "youtubeProfile": "https://www.youtube.com/@ayesirjames",
    "officialImageSource": "owner-supplied:codex-clipboard-d12f8551-336a-4e6b-b87c-82ffbabf8542.png",
    "imageUrl": "assets/artists/sir-james-owner-oct13.png",
    "imagePosition": "50% 15%",
    "sourceRegistryVerified": true
  },
  "big lek": {
    "aliases": [
      "Big Lek"
    ],
    "website": "https://linktr.ee/Big_Lek116",
    "instagramProfile": "https://www.instagram.com/big_lek116/",
    "spotifyProfile": "https://open.spotify.com/artist/43VQgJQAqaO8FHNjBHgpGV",
    "youtubeProfile": "https://www.youtube.com/user/breezyCboy2",
    "officialImageSource": "owner-supplied:codex-clipboard-3632dbaf-ede3-47db-8517-371697a4d91f.png",
    "imageUrl": "assets/artists/big-lek-owner-supplied-oct12.png",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "truthsoldier": {
    "aliases": [
      "TruthSoldier",
      "Truth Soldier"
    ],
    "website": "https://linktr.ee/TruthSoldier",
    "instagramProfile": "https://www.instagram.com/truthsoldier33/",
    "spotifyProfile": "https://open.spotify.com/artist/1O3j4dgHta6VQ4m5BD5N3r",
    "youtubeProfile": "https://www.youtube.com/@TruthSoldier33",
    "officialImageSource": "https://i.scdn.co/image/ab6761670000ecd43a675b6c7b5ea3ff5aa877ca",
    "imageUrl": "assets/artists/truthsoldier-official-oct12.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "soc driz": {
    "aliases": [
      "SOC Driz",
      "S.O.C Driz"
    ],
    "website": "https://www.instagram.com/socdriz/",
    "instagramProfile": "https://www.instagram.com/socdriz/",
    "spotifyProfile": "",
    "youtubeProfile": "https://www.youtube.com/channel/UCuTIBg6X7OsBLRpvumtFdlw",
    "officialImageSource": "https://www.instagram.com/socdriz/p/DMrC6cYtMgM/",
    "imageUrl": "assets/artists/soc-driz-official-portrait-oct12.jpg",
    "imagePosition": "50% 25%",
    "sourceRegistryVerified": true
  },
  "justo chalaire": {
    "aliases": [
      "Justo Chalaire",
      "Justo"
    ],
    "website": "https://www.instagram.com/justochalaire/",
    "instagramProfile": "https://www.instagram.com/justochalaire/",
    "spotifyProfile": "https://open.spotify.com/artist/1Hp8z1Le8QmPo11sSLk8Uc",
    "youtubeProfile": "https://www.youtube.com/@justochalaire",
    "officialImageSource": "https://www.instagram.com/p/DeILxW2PSfi/",
    "imageUrl": "assets/artists/justo-chalaire-official-performance-oct12.jpg",
    "imagePosition": "50% 40%",
    "sourceRegistryVerified": true
  },
  "kyaliyah": {
    "aliases": [
      "Kyaliyah",
      "KyAliyah",
      "Ky’Aliyah",
      "Ky'Aliyah",
      "Ky Aliyah"
    ],
    "website": "https://linktr.ee/Kyaliyahh",
    "instagramProfile": "https://www.instagram.com/_kyaliyah_/",
    "spotifyProfile": "https://open.spotify.com/artist/3krDXaVAkmB70hLE4C5mN7",
    "youtubeProfile": "https://www.youtube.com/@kyaliyah1338/featured",
    "officialImageSource": "https://www.instagram.com/_kyaliyah_/p/DY_A52rjGYl/?img_index=2",
    "imageUrl": "assets/artists/kyaliyah-official-oct13.jpg",
    "imagePosition": "50% 15%",
    "sourceRegistryVerified": true
  },
  "ahmad nelson": {
    "aliases": [
      "Ahmad Nelson"
    ],
    "website": "https://www.instagram.com/_ahmad1887/",
    "instagramProfile": "https://www.instagram.com/_ahmad1887/",
    "spotifyProfile": "https://open.spotify.com/artist/0l1MUtnx6TEE3zi6sDBdFA",
    "youtubeProfile": "https://www.youtube.com/channel/UCf7qkw_-HXVI8O1nlW6rj5w",
    "officialImageSource": "https://www.instagram.com/_ahmad1887/p/DdzT9EulIgH/?img_index=2",
    "imageUrl": "assets/artists/ahmad-nelson-official-oct13.jpg",
    "imagePosition": "50% 10%",
    "sourceRegistryVerified": true
  },
  "taylented": {
    "aliases": [
      "Taylented"
    ],
    "website": "https://www.instagram.com/itstaylented/",
    "instagramProfile": "https://www.instagram.com/itstaylented/",
    "spotifyProfile": "https://open.spotify.com/artist/3IOqaQSOAsNh3zsTVOAchE",
    "youtubeProfile": "https://www.youtube.com/channel/UCRhOiRf2SYLw9QXV7NWWohQ",
    "officialImageSource": "Owner-supplied portrait, October 13, 2026",
    "imageUrl": "assets/artists/taylented-owner-oct13.png",
    "imagePosition": "50% 42%",
    "sourceRegistryVerified": true
  },
  "ricko!": {
    "aliases": [
      "ricko!"
    ],
    "website": "https://linktr.ee/rickodunine",
    "instagramProfile": "https://www.instagram.com/rickodunine/",
    "spotifyProfile": "https://open.spotify.com/artist/4DElyywux5lCNkJiFlZ3I1",
    "youtubeProfile": "https://www.youtube.com/channel/UCzHa_2yNMELdtGokPJuQSIg",
    "officialImageSource": "Artist-supplied artwork via owner, October 13, 2026",
    "imageUrl": "assets/artists/ricko-artist-supplied-oct13.png",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "rainbow israel": {
    "aliases": [
      "Rainbow Israel"
    ],
    "website": "https://www.instagram.com/rainbowisrael/",
    "instagramProfile": "https://www.instagram.com/rainbowisrael/",
    "spotifyProfile": "https://open.spotify.com/artist/5NxO5E8ULz1ye1EIEeuM98",
    "youtubeProfile": "https://www.youtube.com/channel/UCj20bKWrtGb0iEqw7Wyb8Qg",
    "officialImageSource": "owner-supplied:codex-clipboard-fcd3042c-0dda-4164-8a99-719b71bd2622.png",
    "imageUrl": "assets/artists/rainbow-israel-artist-supplied-oct15.png",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "viktor": {
    "aliases": [
      "Viktor",
      "Vik†or",
      "GodsDogViktor",
      "godsdogvlu"
    ],
    "website": "https://linktr.ee/ViktorOfficial",
    "instagramProfile": "https://www.instagram.com/godsdogvlu/",
    "spotifyProfile": "https://open.spotify.com/artist/3Q0lm43vVzULUnKqb16ouS",
    "youtubeProfile": "https://www.youtube.com/@GodsDogViktor",
    "officialImageSource": "https://open.spotify.com/artist/3Q0lm43vVzULUnKqb16ouS",
    "imageUrl": "assets/artists/viktor-2026-10-15.jpg",
    "imagePosition": "50% 0%",
    "state": "CA",
    "country": "US",
    "label": "Ghost Ride the Gospel",
    "sourceRegistryVerified": true
  },
  "zay lowly": {
    "aliases": [
      "Zay Lowly",
      "SAWVEE",
      "X-A-V Productions",
      "zaylowly_music"
    ],
    "website": "https://www.instagram.com/zaylowly_music/",
    "instagramProfile": "https://www.instagram.com/zaylowly_music/",
    "spotifyProfile": "https://open.spotify.com/artist/4tSYcZnaLqb3SYp0jgSyC0",
    "youtubeProfile": "https://www.youtube.com/@Zay_lowly",
    "officialImageSource": "https://open.spotify.com/artist/4tSYcZnaLqb3SYp0jgSyC0",
    "imageUrl": "assets/artists/zay-lowly-2026-10-15.webp",
    "imagePosition": "50% 0%",
    "state": "CA",
    "country": "US",
    "label": "Nu Wave Entertainment",
    "sourceRegistryVerified": true
  },
  "gregg styles": {
    "aliases": [
      "Gregg Styles",
      "greggstyles_"
    ],
    "website": "https://linktr.ee/greggstyles",
    "instagramProfile": "https://www.instagram.com/greggstyles_/",
    "spotifyProfile": "https://open.spotify.com/artist/2032mN96lEz5mMu13YgTvA",
    "youtubeProfile": "https://www.youtube.com/@greggstyles",
    "officialImageSource": "https://open.spotify.com/artist/2032mN96lEz5mMu13YgTvA",
    "imageUrl": "assets/artists/gregg-styles-2026-10-15.webp",
    "imagePosition": "50% 10%",
    "state": "CA",
    "country": "US",
    "label": "HOGMOB Ministries",
    "sourceRegistryVerified": true
  },
  "amos salem": {
    "aliases": [
      "Amos Salem",
      "Famos Amos",
      "amosssalem"
    ],
    "website": "https://dot.cards/famosamos74",
    "instagramProfile": "https://www.instagram.com/amosssalem/",
    "spotifyProfile": "https://open.spotify.com/artist/0d8xyXZba2pQg5Eyobot25",
    "youtubeProfile": "https://www.youtube.com/@amossalem",
    "officialImageSource": "https://open.spotify.com/artist/0d8xyXZba2pQg5Eyobot25",
    "imageUrl": "assets/artists/amos-salem-2026-10-15.jpg",
    "imagePosition": "50% 0%",
    "state": "CA",
    "sourceRegistryVerified": true
  },
  "chosen few": {
    "aliases": [
      "Chosen Few",
      "Chosen Few Music",
      "CHOSENFEWMUZIC",
      "chosenfewmuzic"
    ],
    "website": "https://chosenfewmuzic.com",
    "instagramProfile": "https://www.instagram.com/chosenfewmuzic/",
    "spotifyProfile": "https://open.spotify.com/artist/7cwyunU7dk1HLl1lgRDgrW",
    "youtubeProfile": "https://www.youtube.com/@ChosenFewMusic-c8n",
    "officialImageSource": "https://open.spotify.com/artist/7cwyunU7dk1HLl1lgRDgrW",
    "imageUrl": "assets/artists/chosen-few-2026-10-15.webp",
    "imagePosition": "50% 15%",
    "state": "CA",
    "sourceRegistryVerified": true
  },
  "jj stone": {
    "aliases": [
      "JJ Stone",
      "its_jjstone"
    ],
    "website": "https://truefreedoment.org/",
    "instagramProfile": "https://www.instagram.com/its_jjstone/",
    "spotifyProfile": "https://open.spotify.com/artist/5F7KoTb9I6k7GyMtu55Lch",
    "youtubeProfile": "https://www.youtube.com/@jjstonemusic",
    "officialImageSource": "https://drive.google.com/file/d/1RdC7Hl5SzumKH2Awj-vvKmSMMYZcTN7_/view",
    "imageUrl": "assets/artists/jj-stone-submitted-2026-10-15.png",
    "imagePosition": "50% 50%",
    "state": "SK",
    "country": "CA",
    "label": "True Freedom Entertainment",
    "sourceRegistryVerified": true
  },
  "marv": {
    "aliases": [
      "MARV",
      "Marv Rogers",
      "marvrogers"
    ],
    "website": "https://www.instagram.com/marvrogers/",
    "instagramProfile": "https://www.instagram.com/marvrogers/",
    "spotifyProfile": "https://open.spotify.com/artist/4jBiLv1a8QGElMKTozxv35",
    "youtubeProfile": "https://www.youtube.com/@MARVROGERS",
    "officialImageSource": "https://open.spotify.com/artist/4jBiLv1a8QGElMKTozxv35",
    "imageUrl": "assets/artists/marv-official-spotify-oct15.jpg",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "nate period": {
    "aliases": [
      "Nate Period",
      "Nateperiod",
      "Nate."
    ],
    "website": "https://linktr.ee/DevotedMusicOfficial",
    "instagramProfile": "https://www.instagram.com/nateperiod/",
    "spotifyProfile": "https://open.spotify.com/artist/1GleyFWOUROB314b8UlM6F",
    "youtubeProfile": "https://www.youtube.com/channel/UCs3QwNgb0-dxl_Fb5-4k6xA",
    "officialImageSource": "https://open.spotify.com/artist/1GleyFWOUROB314b8UlM6F",
    "imageUrl": "assets/artists/nate-period-official-oct16.jpg",
    "imagePosition": "50% 0%",
    "state": "VA",
    "country": "US",
    "label": "Devoted Music",
    "sourceRegistryVerified": true
  },
  "kevin \"kc\" campbell": {
    "aliases": [
      "Kevin \"KC\" Campbell",
      "Kevin KC Campbell",
      "Kevin K.C. Campbell"
    ],
    "website": "https://www.instagram.com/kevinkccampbell/",
    "instagramProfile": "https://www.instagram.com/kevinkccampbell/",
    "spotifyProfile": "https://open.spotify.com/artist/3pwMonKf5GnWs6lhfjXe5j",
    "youtubeProfile": "",
    "officialImageSource": "https://www.instagram.com/kevinkccampbell/",
    "imageUrl": "assets/artists/kevin-kc-campbell-instagram-cleanup-oct16.png",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "crown one": {
    "aliases": [
      "Crown One",
      "CrownOneSOG"
    ],
    "website": "https://crownone.kpmusicrecords.com/",
    "instagramProfile": "https://www.instagram.com/crownonesog/",
    "spotifyProfile": "https://open.spotify.com/artist/3LT4j7qHPWxOpJ8ex5Igji",
    "youtubeProfile": "https://www.youtube.com/@kpmusictv",
    "officialImageSource": "https://www.facebook.com/photo.php?fbid=835289308599815",
    "imageUrl": "assets/artists/crown-one-submitted-oct17.jpg",
    "imagePosition": "50% 0%",
    "state": "OH",
    "country": "US",
    "label": "KP Music Records",
    "sourceRegistryVerified": true
  },
  "lady cam": {
    "aliases": [
      "Lady Cam",
      "ladycammc"
    ],
    "website": "http://www.iloveladycam.com/",
    "instagramProfile": "https://www.instagram.com/ladycammc/",
    "spotifyProfile": "https://open.spotify.com/artist/1wsJxrGmgeajSrtLmWGr9i",
    "youtubeProfile": "https://www.youtube.com/LADYCAMM",
    "officialImageSource": "https://www.instagram.com/ladycammc/",
    "imageUrl": "assets/artists/lady-cam-official-oct19.jpg",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "believin stephen": {
    "aliases": [
      "Believin Stephen",
      "Believin’ Stephen",
      "Stephen Brindle",
      "believinstephen"
    ],
    "website": "https://www.instagram.com/believinstephen/",
    "instagramProfile": "https://www.instagram.com/believinstephen/",
    "spotifyProfile": "https://open.spotify.com/artist/6C7cApykc389MmY7iCEJzG",
    "youtubeProfile": "https://www.youtube.com/user/BelievinStephen",
    "officialImageSource": "https://www.instagram.com/believinstephen/p/DTRgCVNDqX6/",
    "imageUrl": "assets/artists/believin-stephen-selected-oct20.jpg",
    "imagePosition": "50% 22%",
    "sourceRegistryVerified": true
  },
  "ryan ellis": {
    "aliases": [
      "Ryan Ellis",
      "ryanellis"
    ],
    "website": "https://link.me/ryanellis",
    "instagramProfile": "https://www.instagram.com/ryanellis/",
    "spotifyProfile": "https://open.spotify.com/artist/7mkCeiRcySEQSSAMYbud5C",
    "youtubeProfile": "https://www.youtube.com/channel/UC4G3elLxexn6P44xzIqEPfA",
    "officialImageSource": "https://ryanellismusic.com/about/",
    "imageUrl": "assets/artists/ryan-ellis-press-oct20.jpg",
    "imagePosition": "55% 35%",
    "state": "CA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "kemara lynn": {
    "aliases": [
      "Kemara Lynn",
      "Kfire",
      "Kemara Stallworth"
    ],
    "website": "https://linktr.ee/kemaralynn",
    "instagramProfile": "https://www.instagram.com/kemaralynn/",
    "spotifyProfile": "https://open.spotify.com/artist/4DAuBp6fTU9YFdNe98nNtW",
    "youtubeProfile": "https://www.youtube.com/@kemaralynn",
    "officialImageSource": "https://share.icloud.com/photos/001OcZM-u99Z8XNdm9pzC_JUw",
    "imageUrl": "assets/artists/kemara-lynn-artist-submitted-oct20.jpg",
    "imagePosition": "50% 0%",
    "state": "MI",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "r3st0red": {
    "aliases": [
      "R3st0red",
      "R3ST0RED",
      "holyrockout"
    ],
    "website": "https://www.instagram.com/holyrockout/",
    "instagramProfile": "https://www.instagram.com/holyrockout/",
    "spotifyProfile": "https://open.spotify.com/artist/61hdUXk2jifcjdhVGuJLwL",
    "youtubeProfile": "https://www.youtube.com/@R3st0redmusic",
    "officialImageSource": "https://www.instagram.com/holyrockout/p/DdVBMoInMnQ/?img_index=15",
    "imageUrl": "assets/artists/r3st0red-official-oct23.jpg",
    "imagePosition": "67% 32%",
    "state": "MD",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "altar ego": {
    "aliases": [
      "Altar Ego",
      "ALtAR EGO",
      "Altar Ego Records"
    ],
    "website": "https://www.instagram.com/altaregorecords/",
    "instagramProfile": "https://www.instagram.com/altaregorecords/",
    "spotifyProfile": "https://open.spotify.com/artist/4lZP7gtShMKQthYf6o6V0K",
    "youtubeProfile": "https://www.youtube.com/@ThisIsAltarEgo",
    "officialImageSource": "https://www.instagram.com/thedripcafecolorado/p/DdR-SVHJ3Fx/",
    "imageUrl": "assets/artists/altar-ego-owner-approved-oct23.jpg",
    "imagePosition": "50% 26.6%",
    "state": "SC",
    "country": "US",
    "label": "Altar Ego Records",
    "sourceRegistryVerified": true
  },
  "trexyn": {
    "aliases": [
      "Trexyn",
      "trexynmusic"
    ],
    "website": "https://linktr.ee/TREXYN?utm_source=ig&utm_medium=social&utm_content=link_in_bio&fbclid=PAZXh0bgNhZW0CMTEAcGRvZgJzcnRjBmFwcF9pZA85MzY2MTk3NDMzOTI0NTkAAafA64W4wWaHj9Ail-dtkjGLXAnXwykc0_MssUj80dt7_YTe3exVsReHUK6iAg_aem_pGQtNpbAQvZsnl8mQF7PuA",
    "instagramProfile": "https://www.instagram.com/trexynmusic/",
    "spotifyProfile": "https://open.spotify.com/artist/2i6lLO0wkXwHTTN9pMFcFX?utm_medium=share&utm_source=linktree",
    "youtubeProfile": "https://www.youtube.com/@TrexynMusic",
    "officialImageSource": "https://www.instagram.com/p/Ddp_SyZHLUy/",
    "imageUrl": "assets/artists/trexyn-owner-selected-oct26.jpg",
    "imagePosition": "50% 70%",
    "sourceRegistryVerified": true
  },
  "qew": {
    "aliases": [
      "QEW",
      "qew_official"
    ],
    "website": "https://linktr.ee/QEWofficial",
    "instagramProfile": "https://www.instagram.com/qew_official/",
    "spotifyProfile": "https://open.spotify.com/artist/7GJBelg5G2JgssKWZtoJq7",
    "youtubeProfile": "https://www.youtube.com/channel/UCr7O7vAVOxQFAsqBrCCm3CA",
    "officialImageSource": "https://open.spotify.com/artist/7GJBelg5G2JgssKWZtoJq7",
    "imageUrl": "assets/artists/qew-official-spotify-oct27.jpg",
    "imagePosition": "50% 0%",
    "state": "NV",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "jayy brown": {
    "aliases": [
      "Jayy Brown"
    ],
    "website": "https://www.instagram.com/itsjayybrown/",
    "instagramProfile": "https://www.instagram.com/itsjayybrown/",
    "spotifyProfile": "https://open.spotify.com/artist/2fxgXM6gZJD4XlRl2Dg4hE",
    "youtubeProfile": "https://www.youtube.com/@JayyBrownOfficial",
    "officialImageSource": "https://open.spotify.com/artist/2fxgXM6gZJD4XlRl2Dg4hE",
    "imageUrl": "assets/artists/jayy-brown-owner-selected-nov2.png",
    "imagePosition": "50% 0%",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "one8tea": {
    "aliases": [
      "One8tea"
    ],
    "website": "https://one8tea.com/about-one8tea",
    "instagramProfile": "https://www.instagram.com/one8tea_kmf/",
    "spotifyProfile": "https://open.spotify.com/artist/3bdW5ELUpldSG2y6nYIItB",
    "youtubeProfile": "https://www.youtube.com/basicone8tea",
    "officialImageSource": "https://one8tea.com/about-one8tea",
    "imageUrl": "assets/artists/one8tea-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%",
    "state": "NB",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "j lubamba": {
    "aliases": [
      "J Lubamba"
    ],
    "website": "https://linktr.ee/jlubamba",
    "instagramProfile": "https://www.instagram.com/jlubamba_/",
    "spotifyProfile": "https://open.spotify.com/artist/0YEAFWgahlVVHVnisqqJm6",
    "youtubeProfile": "https://www.youtube.com/@jlubamba",
    "officialImageSource": "https://linktr.ee/jlubamba",
    "imageUrl": "assets/artists/j-lubamba-requested-instagram-oct31.jpg",
    "imagePosition": "50% 20%",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "veshone": {
    "aliases": [
      "Veshone"
    ],
    "website": "https://veshone.com/",
    "instagramProfile": "https://www.instagram.com/veshone/",
    "spotifyProfile": "https://open.spotify.com/artist/0g27gQkbTLooYbBj5THczJ",
    "youtubeProfile": "https://www.youtube.com/channel/UCAkrLavEuLEO0hTkspsevlg",
    "officialImageSource": "https://open.spotify.com/artist/0g27gQkbTLooYbBj5THczJ",
    "imageUrl": "assets/artists/veshone-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "kaden michael": {
    "aliases": [
      "Kaden Michael"
    ],
    "website": "https://www.instagram.com/k_michael_music/",
    "instagramProfile": "https://www.instagram.com/k_michael_music/",
    "spotifyProfile": "https://open.spotify.com/artist/2Uxoi2N3nQiDqdu8HYHLv1",
    "youtubeProfile": "https://www.youtube.com/@k_michael_music",
    "officialImageSource": "https://open.spotify.com/artist/2Uxoi2N3nQiDqdu8HYHLv1",
    "imageUrl": "assets/artists/kaden-michael-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "thereal d.tel": {
    "aliases": [
      "TheReal D.TeL"
    ],
    "website": "https://therealdtel.com/home",
    "instagramProfile": "https://www.instagram.com/therealdtel/",
    "spotifyProfile": "https://open.spotify.com/artist/3KWaEmoWl9ShwuQ7UB3ipO",
    "youtubeProfile": "https://www.youtube.com/@therealdtel",
    "officialImageSource": "https://open.spotify.com/artist/3KWaEmoWl9ShwuQ7UB3ipO",
    "imageUrl": "assets/artists/thereal-d-tel-official-portrait-oct31-v2.jpg",
    "imagePosition": "50% 20%",
    "sourceRegistryVerified": true
  },
  "joshua 1.9": {
    "aliases": [
      "joshua 1.9"
    ],
    "website": "https://linktr.ee/joshua1ninee",
    "instagramProfile": "https://www.instagram.com/joshua1ninee/",
    "spotifyProfile": "https://open.spotify.com/artist/31xCLL3xRRHVJWPrl4eRcj",
    "youtubeProfile": "https://www.youtube.com/channel/UC1iw2oBE5nfbKXhEdpWp-IQ",
    "officialImageSource": "https://www.instagram.com/p/DbTkXIimg12/",
    "imageUrl": "assets/artists/joshua-1-9-owner-selected-instagram-nov1.jpg",
    "imagePosition": "72% 38%",
    "sourceRegistryVerified": true
  },
  "saltie the salt shaker": {
    "aliases": [
      "Saltie the Salt Shaker",
      "Saltie"
    ],
    "website": "https://www.instagram.com/saltiethesaltshaker/",
    "instagramProfile": "https://www.instagram.com/saltiethesaltshaker/",
    "spotifyProfile": "https://open.spotify.com/artist/34g3lHUhCaaqQ5NPrK7wPY",
    "youtubeProfile": "",
    "officialImageSource": "https://open.spotify.com/artist/34g3lHUhCaaqQ5NPrK7wPY",
    "imageUrl": "assets/artists/saltie-the-salt-shaker-official-portrait-oct31-v2.jpg",
    "imagePosition": "50% 20%",
    "sourceRegistryVerified": true
  },
  "mark the prophet": {
    "aliases": [
      "Mark the Prophet"
    ],
    "website": "https://www.instagram.com/marktheprophet07/",
    "instagramProfile": "https://www.instagram.com/marktheprophet07/",
    "spotifyProfile": "https://open.spotify.com/artist/6pSaJBr00fMgZcA43Ren4T",
    "youtubeProfile": "https://www.youtube.com/channel/UCwh4Cf-CD8ZCJh1Jru3Hmqw",
    "officialImageSource": "https://www.youtube.com/channel/UCwh4Cf-CD8ZCJh1Jru3Hmqw",
    "imageUrl": "assets/artists/mark-the-prophet-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "brother q": {
    "aliases": [
      "Brother Q"
    ],
    "website": "https://g2gmuzic.com/",
    "instagramProfile": "https://www.instagram.com/brotherq723/",
    "spotifyProfile": "https://open.spotify.com/artist/3wEDddF7tutnt7vPPj8hy4",
    "youtubeProfile": "https://www.youtube.com/channel/UCi4CWo59vPvE6EVDseikKIw",
    "officialImageSource": "https://open.spotify.com/artist/3wEDddF7tutnt7vPPj8hy4",
    "imageUrl": "assets/artists/brother-q-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "carlos cristo": {
    "aliases": [
      "Carlos Cristo"
    ],
    "website": "https://www.instagram.com/carlos_cristo_official/",
    "instagramProfile": "https://www.instagram.com/carlos_cristo_official/",
    "spotifyProfile": "https://open.spotify.com/artist/1KN5PYvQAFphvRXEj7i0bm",
    "youtubeProfile": "https://www.youtube.com/@forhisglory_forever99",
    "officialImageSource": "https://www.youtube.com/@forhisglory_forever99",
    "imageUrl": "assets/artists/carlos-cristo-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "zealous.": {
    "aliases": [
      "zealous."
    ],
    "website": "https://linktr.ee/jamesteifert",
    "instagramProfile": "https://www.instagram.com/zealous.raps/",
    "spotifyProfile": "https://open.spotify.com/artist/7yRzB7a6CPyfIBe2SRvcHk",
    "youtubeProfile": "https://www.youtube.com/@zealous_raps",
    "officialImageSource": "https://open.spotify.com/artist/7yRzB7a6CPyfIBe2SRvcHk",
    "imageUrl": "assets/artists/zealous-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "tradition": {
    "aliases": [
      "Tradition"
    ],
    "website": "https://linktr.ee/tradition.christ",
    "instagramProfile": "https://www.instagram.com/tradition.christ/",
    "spotifyProfile": "https://open.spotify.com/artist/2pJFYSt5t65Wf6bK5Ii5cQ",
    "youtubeProfile": "https://www.youtube.com/playlist?list=OLAK5uy_m_5hc2hDhPn328Sm3C7mW1p6U_66c07HI",
    "officialImageSource": "https://kingdomcircuit.com/assets/artists/tradition-owner-provided-nov1.png",
    "imageUrl": "assets/artists/tradition-owner-provided-nov1.png",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "mntis": {
    "aliases": [
      "MNTIS"
    ],
    "website": "https://www.instagram.com/mantis_rap/",
    "instagramProfile": "https://www.instagram.com/mantis_rap/",
    "spotifyProfile": "https://open.spotify.com/artist/3ovZ8fuAdN3sTuOBWSsMSp",
    "youtubeProfile": "https://www.youtube.com/@mantis_rap",
    "officialImageSource": "https://kingdomcircuit.com/assets/artists/mntis-owner-provided-nov1.png",
    "imageUrl": "assets/artists/mntis-owner-provided-nov1.png",
    "imagePosition": "50% 50%",
    "sourceRegistryVerified": true
  },
  "ant lee": {
    "aliases": [
      "Ant Lee"
    ],
    "website": "https://linktr.ee/antleejr?utm_source=ig&utm_medium=social&utm_content=link_in_bio&fbclid=PAZXh0bgNhZW0CMTEAcGRvZgJzcnRjBmFwcF9pZA85MzY2MTk3NDMzOTI0NTkAAae9uQ8lYTI70kz0ZvDARn3OcPqIUhRQpruHR2nfHm9UKzwTTg8M0g4F_drJBw_aem__-FhHPG1AiqL4fcZP4aFtw",
    "instagramProfile": "https://www.instagram.com/antleejr/",
    "spotifyProfile": "https://open.spotify.com/artist/5n5UjB4Hwoqr9MpJfjFYxY?si=qQsPq3t6RfGWSQx3LBS4yw&utm_medium=share&utm_source=linktree&nd=1&dlsi=af9bded3423447af",
    "youtubeProfile": "https://www.youtube.com/@AntLeeJrOfficial/videos",
    "officialImageSource": "https://kingdomcircuit.com/assets/artists/ant-lee-owner-selected-nov1.png",
    "imageUrl": "assets/artists/ant-lee-owner-selected-nov1.png",
    "imagePosition": "78% 0%",
    "state": "ON",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "kdfromthepack": {
    "aliases": [
      "KDfromthepack"
    ],
    "website": "https://linktr.ee/kdfromthepack?utm_source=ig&utm_medium=social&utm_content=link_in_bio&fbclid=PAZXh0bgNhZW0CMTEAcGRvZgJzcnRjBmFwcF9pZA85MzY2MTk3NDMzOTI0NTkAAafUNB3PTaTQR1cBBL66NoJzm1lOVy-Ee-NSc8Bj2MQi9FR0RcN8u4Ly0BtcjQ_aem_tVrUx4YhXBI108Vi0GrOtA",
    "instagramProfile": "https://www.instagram.com/kdfromthepack/",
    "spotifyProfile": "https://open.spotify.com/artist/4okNmvwnCdNJhRQGPxUi4R?utm_medium=share&utm_source=linktree",
    "youtubeProfile": "https://www.youtube.com/@kdfromthepack/videos",
    "officialImageSource": "https://open.spotify.com/artist/4okNmvwnCdNJhRQGPxUi4R",
    "imageUrl": "assets/artists/kdfromthepack-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "fame holiday": {
    "aliases": [
      "Fame Holiday"
    ],
    "website": "https://www.instagram.com/officialfameholiday/?hl=en",
    "instagramProfile": "https://www.instagram.com/officialfameholiday/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/2AjbOeYS0jcF0t2F0RDgNy",
    "youtubeProfile": "https://www.youtube.com/channel/UCJOyDTybz3O4Z5GG9agfjZA",
    "officialImageSource": "https://open.spotify.com/artist/2AjbOeYS0jcF0t2F0RDgNy",
    "imageUrl": "assets/artists/fame-holiday-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%",
    "state": "ON",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "matthew plante": {
    "aliases": [
      "Matthew Plante"
    ],
    "website": "https://linktr.ee/MatthewPlanteMusic",
    "instagramProfile": "https://www.instagram.com/matthewplantemusic/",
    "spotifyProfile": "https://open.spotify.com/artist/0CtdVP9Lyi66r9yxA9S40S",
    "youtubeProfile": "https://www.youtube.com/@MatthewPlanteMusic-YT",
    "officialImageSource": "https://open.spotify.com/artist/0CtdVP9Lyi66r9yxA9S40S",
    "imageUrl": "assets/artists/matthew-plante-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%",
    "state": "BC",
    "country": "CA",
    "label": "DREAM Records",
    "sourceRegistryVerified": true
  },
  "godina": {
    "aliases": [
      "GODINA"
    ],
    "website": "https://linktr.ee/godinamuzic?utm_source=ig&utm_medium=social&utm_content=link_in_bio&fbclid=PAZXh0bgNhZW0CMTEAcGRvZgJzcnRjBmFwcF9pZA85MzY2MTk3NDMzOTI0NTkAAacCDDr3KiRtClDqlShsNk6wkTgbvPAMLcor_Ykhm10DavrwSVf81bTb54vKDw_aem_MFcFSwRunPrcsBtQLJJM8g",
    "instagramProfile": "https://www.instagram.com/godina.music/",
    "spotifyProfile": "https://open.spotify.com/artist/3u7BhfPuPVFLFOqBb4oice",
    "youtubeProfile": "https://www.youtube.com/channel/UCdis1VeIUAm-5_FCEEZjutQ",
    "officialImageSource": "https://open.spotify.com/artist/3u7BhfPuPVFLFOqBb4oice",
    "imageUrl": "assets/artists/godina-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%",
    "state": "QC",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "lyrical disciple": {
    "aliases": [
      "Lyrical Disciple",
      "Timothy Abbey",
      "Timothy A. Abbey"
    ],
    "website": "https://lyricaldisciple.ca/",
    "instagramProfile": "https://www.instagram.com/lyrical.disciple/",
    "spotifyProfile": "https://open.spotify.com/artist/7cuelzrJqmyjGag6YhQifZ",
    "youtubeProfile": "https://www.youtube.com/@lyrical.disciple",
    "officialImageSource": "https://open.spotify.com/artist/7cuelzrJqmyjGag6YhQifZ",
    "imageUrl": "assets/artists/lyrical-disciple-official-portrait-oct31-v2.jpg",
    "imagePosition": "50% 20%",
    "state": "ON",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "scribe music": {
    "aliases": [
      "Scribe Music",
      "Troy Lydiate",
      "Scribe"
    ],
    "website": "https://linktr.ee/scribe_music?utm_source=ig&utm_medium=social&utm_content=link_in_bio&fbclid=PAZXh0bgNhZW0CMTEAcGRvZgJzcnRjBmFwcF9pZA85MzY2MTk3NDMzOTI0NTkAAac-4splZ2ZGp2AMMezqlCH4wCnWJbN2f3451gN0alQVTMvLdbuwNFEAj2SB0A_aem_6sMRuTYEBosX9o3bViUFGQ",
    "instagramProfile": "https://www.instagram.com/scribe_music/",
    "spotifyProfile": "https://open.spotify.com/artist/6Sje0vb62lzeO204N9yh0n",
    "youtubeProfile": "https://www.youtube.com/@ScribeMusic",
    "officialImageSource": "https://open.spotify.com/artist/6Sje0vb62lzeO204N9yh0n",
    "imageUrl": "assets/artists/scribe-music-portrait-review-oct31.png",
    "imagePosition": "50% 0%",
    "state": "BC",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "c-dot": {
    "aliases": [
      "C-DOT",
      "Chris Mackness"
    ],
    "website": "https://www.c-dot.ca/",
    "instagramProfile": "https://www.instagram.com/c.dot.official/",
    "spotifyProfile": "https://open.spotify.com/artist/6lOxQXsyXlUwyTdw13lhmE",
    "youtubeProfile": "https://www.youtube.com/@cdotmorethanmusic",
    "officialImageSource": "https://open.spotify.com/artist/6lOxQXsyXlUwyTdw13lhmE",
    "imageUrl": "assets/artists/c-dot-official-portrait-oct31-v2.jpg",
    "imagePosition": "50% 20%",
    "state": "ON",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "spencer xavier": {
    "aliases": [
      "Spencer Xavier"
    ],
    "website": "https://sxsoundoff.com/",
    "instagramProfile": "https://www.instagram.com/sxsoundoff/",
    "spotifyProfile": "https://open.spotify.com/artist/6UhA1SHLCpqViw5rO4BgVa",
    "youtubeProfile": "https://www.youtube.com/@sxsoundoff",
    "officialImageSource": "https://open.spotify.com/artist/6UhA1SHLCpqViw5rO4BgVa",
    "imageUrl": "assets/artists/spencer-xavier-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%",
    "state": "ON",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "zaire ink": {
    "aliases": [
      "Zaire Ink"
    ],
    "website": "https://www.zaireink.com/",
    "instagramProfile": "https://www.instagram.com/zaireink/",
    "spotifyProfile": "https://open.spotify.com/artist/5daJ2Ee4gUjmRM842fpLEy",
    "youtubeProfile": "https://www.youtube.com/channel/UCOEDIq39J4EToCsMGJmgckA",
    "officialImageSource": "https://open.spotify.com/artist/5daJ2Ee4gUjmRM842fpLEy",
    "imageUrl": "assets/artists/zaire-ink-portrait-review-oct31.png",
    "imagePosition": "50% 0%",
    "state": "AB",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "biz nico": {
    "aliases": [
      "Biz Nico",
      "Ralph Nicotine"
    ],
    "website": "https://linktr.ee/biznico?utm_source=linktree_profile_share&ltsid=7cb71ac3-6369-4e9f-8fa6-de35f8290f0c&utm_medium=social&utm_content=link_in_bio&fbclid=PAZXh0bgNhZW0CMTEAcGRvZgJzcnRjBmFwcF9pZA85MzY2MTk3NDMzOTI0NTkAAafLmMr79mgtWfqf1IUztLuRZeJiszjKtu7sxgZAWqE2E0yGJ4XnKct45Z4rzw_aem_8AOQ4BkoDF5VRwrBZmPtsA",
    "instagramProfile": "https://www.instagram.com/biz_nico_music/",
    "spotifyProfile": "https://open.spotify.com/artist/1k5ciLXWMrjhP3LmJrKYTN?app_destination=copy-link&si=7JMGOQLkSUm4-k3FLClESQ&utm_medium=share&utm_source=linktree&nd=1&dlsi=58b0a7e3023e4d09",
    "youtubeProfile": "https://www.youtube.com/@officialBizNicoMusic",
    "officialImageSource": "https://open.spotify.com/artist/1k5ciLXWMrjhP3LmJrKYTN",
    "imageUrl": "assets/artists/biz-nico-portrait-review-oct31.png",
    "imagePosition": "50% 0%",
    "state": "SK",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "nick betzing": {
    "aliases": [
      "Nick Betzing"
    ],
    "website": "https://www.instagram.com/nickbetzing/",
    "instagramProfile": "https://www.instagram.com/nickbetzing/",
    "spotifyProfile": "https://open.spotify.com/artist/4cceNSxdTThq6CLC2CA0bE",
    "youtubeProfile": "https://www.youtube.com/@NBzing",
    "officialImageSource": "https://open.spotify.com/artist/4cceNSxdTThq6CLC2CA0bE",
    "imageUrl": "assets/artists/nick-betzing-requested-instagram-oct31.jpg",
    "imagePosition": "50% 20%",
    "state": "MB",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "die-rek": {
    "aliases": [
      "DIE-REK",
      "Die Rek",
      "Dierek"
    ],
    "website": "https://www.instagram.com/dierek/",
    "instagramProfile": "https://www.instagram.com/dierek/",
    "spotifyProfile": "https://open.spotify.com/artist/2Tpl1wIV4fusVxhWw0LGSW",
    "youtubeProfile": "https://www.youtube.com/user/dierekonline",
    "officialImageSource": "https://open.spotify.com/artist/2Tpl1wIV4fusVxhWw0LGSW",
    "imageUrl": "assets/artists/die-rek-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%",
    "state": "ON",
    "country": "CA",
    "label": "Illect Recordings",
    "sourceRegistryVerified": true
  },
  "ayomilly": {
    "aliases": [
      "Ayomilly"
    ],
    "website": "https://www.instagram.com/ayomillyy/",
    "instagramProfile": "https://www.instagram.com/ayomillyy/",
    "spotifyProfile": "https://open.spotify.com/artist/0IuAscyArEtUaYlqRGJTLj",
    "youtubeProfile": "https://www.youtube.com/channel/UCifjwBgbK9pkWjPm8rTlFYg",
    "officialImageSource": "https://open.spotify.com/artist/0IuAscyArEtUaYlqRGJTLj",
    "imageUrl": "assets/artists/ayomilly-portrait-review-oct31.png",
    "imagePosition": "50% 0%",
    "state": "ON",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "daniel saad": {
    "aliases": [
      "Daniel Saad"
    ],
    "website": "https://iamdanielsaad.com/",
    "instagramProfile": "https://www.instagram.com/iamdanielsaad/",
    "spotifyProfile": "https://open.spotify.com/artist/6TlWmGT2JkirHlfnZjmvrw",
    "youtubeProfile": "https://www.youtube.com/channel/UCu0L740x7h92eYrN8B5-Q8w",
    "officialImageSource": "https://open.spotify.com/artist/6TlWmGT2JkirHlfnZjmvrw",
    "imageUrl": "assets/artists/daniel-saad-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%",
    "state": "QC",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "brandyin": {
    "aliases": [
      "BrandyIn"
    ],
    "website": "https://linktr.ee/BrandyIn?utm_source=ig&utm_medium=social&utm_content=link_in_bio&fbclid=PAZXh0bgNhZW0CMTEAcGRvZgJzcnRjBmFwcF9pZA85MzY2MTk3NDMzOTI0NTkAAadpXIa5_XZCS74xrZQlzCRabHoLMz2XGJ5vEdhpAfgV4C9RHsc9UXFRK2XCrg_aem_-h_CZZA7Bg1tjao80v5Pqg",
    "instagramProfile": "https://www.instagram.com/brandyinofficial/",
    "spotifyProfile": "https://open.spotify.com/artist/5rqldC1EQlqpaHrU0TWJO1",
    "youtubeProfile": "https://www.youtube.com/channel/UCwJRd8--aCOlT_rJBVkd0sw",
    "officialImageSource": "https://open.spotify.com/artist/5rqldC1EQlqpaHrU0TWJO1",
    "imageUrl": "assets/artists/brandyin-portrait-review-oct31.png",
    "imagePosition": "50% 0%",
    "state": "QC",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "loupin": {
    "aliases": [
      "Loupin",
      "Loop GG"
    ],
    "website": "https://linktr.ee/loupin",
    "instagramProfile": "https://www.instagram.com/loupin.music/",
    "spotifyProfile": "https://open.spotify.com/artist/0xEMsK4CuRWdUZ2cxbtgML",
    "youtubeProfile": "https://www.youtube.com/channel/UC2auqkrGHCzuTaUSfUb7qEg",
    "officialImageSource": "https://open.spotify.com/artist/0xEMsK4CuRWdUZ2cxbtgML",
    "imageUrl": "assets/artists/loupin-portrait-review-oct31.png",
    "imagePosition": "50% 0%",
    "state": "QC",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "jon corbin": {
    "aliases": [
      "Jon Corbin",
      "The Runaway"
    ],
    "website": "https://www.instagram.com/joncorbincreative/",
    "instagramProfile": "https://www.instagram.com/joncorbincreative/",
    "spotifyProfile": "https://open.spotify.com/artist/4layy4JKlZineBqGzkvBpM",
    "youtubeProfile": "https://www.youtube.com/@TheRunawayDotCa",
    "officialImageSource": "https://open.spotify.com/artist/4layy4JKlZineBqGzkvBpM",
    "imageUrl": "assets/artists/jon-corbin-official-portrait-oct31-v2.jpg",
    "imagePosition": "50% 20%",
    "state": "NS",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "kojo dave": {
    "aliases": [
      "Kojo Dave"
    ],
    "website": "https://www.instagram.com/kojodave__/",
    "instagramProfile": "https://www.instagram.com/kojodave__/",
    "spotifyProfile": "https://open.spotify.com/artist/2SjA4XyWd56a9VEfOoXrce",
    "youtubeProfile": "https://www.youtube.com/channel/UCqZO6rtyLKJ0cCgl47NqWYg",
    "officialImageSource": "https://open.spotify.com/artist/2SjA4XyWd56a9VEfOoXrce",
    "imageUrl": "assets/artists/kojo-dave-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%",
    "state": "ON",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "elllli": {
    "aliases": [
      "elllli",
      "Elliott"
    ],
    "website": "https://linktr.ee/elllli_music",
    "instagramProfile": "https://www.instagram.com/_.itzelliott._/",
    "spotifyProfile": "https://open.spotify.com/artist/3C2zF2KoMybEmTQQwNxk1S",
    "youtubeProfile": "",
    "officialImageSource": "https://www.instagram.com/_.itzelliott._/",
    "imageUrl": "assets/artists/elllli-owner-selected-woodland-nov6.png",
    "imagePosition": "39% 45%",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "gzeal": {
    "aliases": [
      "GZeal"
    ],
    "website": "https://linktr.ee/gzeal",
    "instagramProfile": "https://www.instagram.com/gzeal104/",
    "spotifyProfile": "https://open.spotify.com/artist/46KagDbgfOCQduqfTHbYrK",
    "youtubeProfile": "https://www.youtube.com/channel/UChGCHNHeZsMNLMpXdA4Gj5g",
    "officialImageSource": "https://www.instagram.com/gzeal104/",
    "imageUrl": "assets/artists/gzeal-official-linktree-nov4.png",
    "imagePosition": "58% 0%",
    "state": "PA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "semajay thegospelrapper": {
    "aliases": [
      "Semajay ThegospelRapper"
    ],
    "website": "https://bio.site/SemajayMusic",
    "instagramProfile": "https://www.instagram.com/semajaythegospelrapper/",
    "spotifyProfile": "https://open.spotify.com/artist/63YBvqN16iycxsrcivSF2m",
    "youtubeProfile": "",
    "officialImageSource": "https://www.instagram.com/semajaythegospelrapper/",
    "imageUrl": "assets/artists/semajay-thegospelrapper-official-bio-site-nov4.png",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "hisnamejirr": {
    "aliases": [
      "HisnameJirr"
    ],
    "website": "https://www.instagram.com/hisname_jirr/",
    "instagramProfile": "https://www.instagram.com/hisname_jirr/",
    "spotifyProfile": "https://open.spotify.com/artist/3iz7aOssbRgzYL5v5dLg21",
    "youtubeProfile": "https://www.youtube.com/channel/UCZas4fe5ANO53-vPL34ZX3g",
    "officialImageSource": "https://www.instagram.com/p/DLzqE3FAeyV/",
    "imageUrl": "assets/artists/hisnamejirr-owner-instagram-dlzqe3faeyv-nov4.jpg",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "g!ng": {
    "aliases": [
      "G!nG"
    ],
    "website": "https://linktr.ee/g_ing",
    "instagramProfile": "https://www.instagram.com/officialging17/",
    "spotifyProfile": "https://open.spotify.com/artist/6PbK7lHIBspmVr7n9KoHFC",
    "youtubeProfile": "https://www.youtube.com/channel/UC--1GCuD7a0OmLo8QFsVKkQ",
    "officialImageSource": "https://kingdomcircuit.com/assets/artists/g-ng-owner-approved-stage-nov5.png",
    "imageUrl": "assets/artists/g-ng-owner-approved-stage-nov5.png",
    "imagePosition": "45% 20%",
    "sourceRegistryVerified": true
  },
  "syl noiz": {
    "aliases": [
      "SYL noiZ"
    ],
    "website": "https://www.sylnoiz.com/",
    "instagramProfile": "https://www.instagram.com/sylnoiz/",
    "spotifyProfile": "https://open.spotify.com/artist/2OmdAhy2xwZkAyFEQPe7fq",
    "youtubeProfile": "https://www.youtube.com/@sylnoiz",
    "officialImageSource": "https://www.instagram.com/p/DY0o-h2CYig/",
    "imageUrl": "assets/artists/syl-noiz-owner-selected-dy0o-h2cyig.jpg",
    "imagePosition": "50% 25%",
    "sourceRegistryVerified": true
  },
  "lathan warlick": {
    "aliases": [
      "Lathan Warlick"
    ],
    "website": "https://www.lathanwarlick.com/",
    "instagramProfile": "https://www.instagram.com/lathanwarlick/",
    "spotifyProfile": "https://open.spotify.com/artist/6Wg68vsyRjVt7TRJsWNWSP",
    "youtubeProfile": "https://www.youtube.com/lathanwarlick",
    "officialImageSource": "https://www.instagram.com/lathanwarlick/",
    "imageUrl": "assets/artists/lathan-warlick-official-profile-nov14.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "austin white 711": {
    "aliases": [
      "Austin White 711"
    ],
    "website": "https://www.austinwhite711.com/",
    "instagramProfile": "https://www.instagram.com/austinwhite711/",
    "spotifyProfile": "https://open.spotify.com/artist/55nLrxYgd3cNP8TksFuE3O",
    "youtubeProfile": "https://www.youtube.com/@AustinWhite711VEVO",
    "officialImageSource": "https://www.instagram.com/austinwhite711/",
    "imageUrl": "assets/artists/austin-white-711-official-profile-nov14.jpg",
    "imagePosition": "50% 35%",
    "sourceRegistryVerified": true
  },
  "levi todd": {
    "aliases": [
      "Levi Todd"
    ],
    "website": "https://ffm.to/presavehome1.ODL?utm_source=ig&utm_medium=social&utm_content=link_in_bio&fbclid=PAZXh0bgNhZW0CMTEAcGRvZgJzcnRjBmFwcF9pZA85MzY2MTk3NDMzOTI0NTkAAaf4zZ1k0pjYf78kVKn7oiHZ5pIERykp1X-r2fg-Ylxl8KJwuLPzrT4bEywt-w_aem_GdubeujUfS2UbjmYWw1kHg&utm_id=97760_v0_s00_e0_tv3",
    "instagramProfile": "https://www.instagram.com/levitoddmusic/",
    "spotifyProfile": "https://open.spotify.com/artist/1aTpbM2T26gxuXWTsWL11H",
    "youtubeProfile": "https://www.youtube.com/channel/UClNt5ldm6LZXeqFrpw4Fbaw",
    "officialImageSource": "https://www.instagram.com/levitoddmusic/",
    "imageUrl": "assets/artists/levi-todd-owner-selected-dpo50l3d4ly.jpg",
    "imagePosition": "40% 20%",
    "sourceRegistryVerified": true
  },
  "47quay": {
    "aliases": [
      "47Quay"
    ],
    "website": "https://linktr.ee/x47Quay",
    "instagramProfile": "https://www.instagram.com/47quay/",
    "spotifyProfile": "https://open.spotify.com/artist/5eLk1ikbfjmyb4JdFxQ8hl",
    "youtubeProfile": "https://www.youtube.com/@x47quay",
    "officialImageSource": "https://www.instagram.com/47quay/",
    "imageUrl": "assets/artists/47quay-official-profile-nov14.jpg",
    "imagePosition": "50% 35%",
    "sourceRegistryVerified": true
  },
  "jay manwell": {
    "aliases": [
      "Jay Manwell"
    ],
    "website": "https://linktr.ee/jaymanwell",
    "instagramProfile": "https://www.instagram.com/jaymanwell/",
    "spotifyProfile": "https://open.spotify.com/artist/7MDy7SOqkdabf2wweldR0p",
    "youtubeProfile": "https://www.youtube.com/channel/UCGKO_B5uFJ2SbaVJYJ34_Vw",
    "officialImageSource": "https://www.instagram.com/jaymanwell/",
    "imageUrl": "assets/artists/jay-manwell-official-profile-nov14.jpg",
    "imagePosition": "50% 25%",
    "sourceRegistryVerified": true
  },
  "hypemanprince": {
    "aliases": [
      "HypemanPrince"
    ],
    "website": "https://linktr.ee/hypeindustries",
    "instagramProfile": "https://www.instagram.com/hypemanprince/",
    "spotifyProfile": "https://open.spotify.com/artist/0mBzBFNJ9OiOVxmmBeSKj7",
    "youtubeProfile": "https://www.youtube.com/channel/UCNo8FW9LpP57vhWJnO9cHkQ",
    "officialImageSource": "https://www.instagram.com/hypemanprince/",
    "imageUrl": "assets/artists/hypemanprince-official-profile-nov14.jpg",
    "imagePosition": "50% 40%",
    "sourceRegistryVerified": true
  },
  "fsg lexy": {
    "aliases": [
      "FSG Lexy"
    ],
    "website": "https://linktr.ee/FsgLexy",
    "instagramProfile": "https://www.instagram.com/fsglexy/",
    "spotifyProfile": "https://open.spotify.com/artist/04um1FPdQEg5sgSLXFMkIf",
    "youtubeProfile": "https://www.youtube.com/channel/UC6jylJnQ7L7PnZ0S32FvVrA",
    "officialImageSource": "https://www.instagram.com/fsglexy/",
    "imageUrl": "assets/artists/fsg-lexy-official-profile-nov14.png",
    "imagePosition": "50% 35%",
    "sourceRegistryVerified": true
  },
  "aable": {
    "aliases": [
      "Aable"
    ],
    "website": "https://bio.site/aable",
    "instagramProfile": "https://www.instagram.com/aablemusic/",
    "spotifyProfile": "https://open.spotify.com/artist/3LelS8evrI9XeIxtTOOcUw",
    "youtubeProfile": "https://www.youtube.com/@aablemusic",
    "officialImageSource": "https://www.instagram.com/aablemusic/",
    "imageUrl": "assets/artists/aable-official-profile-nov14.jpg",
    "imagePosition": "50% 28%",
    "state": "PA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "f.l.o.g.i.c.": {
    "aliases": [
      "F.L.O.G.I.C."
    ],
    "website": "https://www.flogicmusic.com/",
    "instagramProfile": "https://www.instagram.com/flogicmusic/",
    "spotifyProfile": "https://open.spotify.com/artist/0hK4w8u7HB7qPcPTZtIIin",
    "youtubeProfile": "https://www.youtube.com/@FLOGICYTC",
    "officialImageSource": "https://www.instagram.com/flogicmusic/",
    "imageUrl": "assets/artists/f-l-o-g-i-c-official-profile-nov14.jpg",
    "imagePosition": "50% 20%",
    "state": "NY",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "drebeeze da godson": {
    "aliases": [
      "DreBeeze Da Godson"
    ],
    "website": "https://linktr.ee/drebeeze_dagodson",
    "instagramProfile": "https://www.instagram.com/drebeeze_dagodson/",
    "spotifyProfile": "https://open.spotify.com/artist/2HVOHorbpCUYRkYjNuQS93",
    "youtubeProfile": "https://www.youtube.com/channel/UCVMIeuvcAGlfgXb88JgCuFg",
    "officialImageSource": "https://www.instagram.com/drebeeze_dagodson/",
    "imageUrl": "assets/artists/drebeeze-da-godson-official-profile-nov14.jpg",
    "imagePosition": "50% 25%",
    "state": "MI",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "cyfë ii": {
    "aliases": [
      "Cyfë II"
    ],
    "website": "https://www.instagram.com/cyfethe2nd/",
    "instagramProfile": "https://www.instagram.com/cyfethe2nd/",
    "spotifyProfile": "https://open.spotify.com/artist/0g4dqela7F6gOIk4wEOgOv",
    "youtubeProfile": "https://www.youtube.com/@Cyfe-II",
    "officialImageSource": "https://www.instagram.com/cyfethe2nd/",
    "imageUrl": "assets/artists/cyfe-ii-owner-selected-ddm0aauefbh.jpg",
    "imagePosition": "50% 20%",
    "state": "CO",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "cellus hamilton": {
    "aliases": [
      "Cellus Hamilton"
    ],
    "website": "https://cellushamilton.com/",
    "instagramProfile": "https://www.instagram.com/cellushamilton/",
    "spotifyProfile": "https://open.spotify.com/artist/5NwZi7VTgJ1nQ0FLkrNuuT",
    "youtubeProfile": "https://www.youtube.com/cellusofficial",
    "officialImageSource": "https://www.instagram.com/cellushamilton/",
    "imageUrl": "assets/artists/cellus-hamilton-official-profile-nov14.jpg",
    "imagePosition": "50% 30%",
    "state": "NY",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "joey deville": {
    "aliases": [
      "Joey DeVille"
    ],
    "website": "https://linktr.ee/joeyydeville",
    "instagramProfile": "https://www.instagram.com/joeyydeville/",
    "spotifyProfile": "https://open.spotify.com/artist/41WIrojbrN8er7uF1Wqnw9",
    "youtubeProfile": "https://www.youtube.com/channel/UC-da15gzabuwG3gEDJb5rgw",
    "officialImageSource": "https://www.instagram.com/joeyydeville/",
    "imageUrl": "assets/artists/joey-deville-official-profile-nov14.jpg",
    "imagePosition": "50% 20%",
    "sourceRegistryVerified": true
  },
  "ogk joshua": {
    "aliases": [
      "OGK Joshua"
    ],
    "website": "https://fvr.fan/ogkjoshua",
    "instagramProfile": "https://www.instagram.com/ogkjoshua/",
    "spotifyProfile": "https://open.spotify.com/artist/5x62K4vFOQJPBIRnfPWPJI",
    "youtubeProfile": "https://www.youtube.com/@ogkjoshua",
    "officialImageSource": "https://www.instagram.com/ogkjoshua/",
    "imageUrl": "assets/artists/ogk-joshua-official-profile-nov14.jpg",
    "imagePosition": "45% 20%",
    "state": "CA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "jason terrell": {
    "aliases": [
      "Jason Terrell"
    ],
    "website": "https://beacons.ai/jasonterrell_anb",
    "instagramProfile": "https://www.instagram.com/jasonterrell_anb/",
    "spotifyProfile": "https://open.spotify.com/artist/61INlzezCwO975Mnfih5a6",
    "youtubeProfile": "https://www.youtube.com/channel/UCjZVKLrN1faO65Vtt9D6UFg",
    "officialImageSource": "https://www.instagram.com/jasonterrell_anb/",
    "imageUrl": "assets/artists/jason-terrell-official-profile-nov14.jpg",
    "imagePosition": "55% 18%",
    "sourceRegistryVerified": true
  },
  "truwerdz": {
    "aliases": [
      "TruWerdz"
    ],
    "website": "https://truwerdzmusic.com/",
    "instagramProfile": "https://www.instagram.com/truwerdz/",
    "spotifyProfile": "https://open.spotify.com/artist/4FEHyhzbeaq9viuvEdhnoe",
    "youtubeProfile": "https://www.youtube.com/@TRUWERDZ",
    "officialImageSource": "https://www.instagram.com/truwerdz/",
    "imageUrl": "assets/artists/truwerdz-official-profile-nov14.jpg",
    "imagePosition": "50% 50%",
    "state": "NJ",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "dyp": {
    "aliases": [
      "DYP"
    ],
    "website": "https://linktr.ee/dyp",
    "instagramProfile": "https://www.instagram.com/theofficialdyp/",
    "spotifyProfile": "https://open.spotify.com/artist/6pPUUGLeFXNr6AgFnNQeuB",
    "youtubeProfile": "https://www.youtube.com/channel/UCHOFKXh6-hHWo5IFiDb-MTg",
    "officialImageSource": "https://www.instagram.com/theofficialdyp/",
    "imageUrl": "assets/artists/dyp-official-profile-nov14.jpg",
    "imagePosition": "50% 35%",
    "sourceRegistryVerified": true
  },
  "kalculus": {
    "aliases": [
      "Kalculus"
    ],
    "website": "https://linktr.ee/Kalculustherapper",
    "instagramProfile": "https://www.instagram.com/kalculustherapper/",
    "spotifyProfile": "https://open.spotify.com/artist/5PDvJmyW0Qvy4aejP520aV",
    "youtubeProfile": "https://www.youtube.com/channel/UC46pBWcK4VKD5lzmjN29ACQ",
    "officialImageSource": "https://www.instagram.com/kalculustherapper/",
    "imageUrl": "assets/artists/kalculus-official-profile-nov14.jpg",
    "imagePosition": "50% 35%",
    "state": "TX",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "sb tone": {
    "aliases": [
      "Sb Tone",
      "S.B. Tone"
    ],
    "website": "https://linktr.ee/Sbtone4one8",
    "instagramProfile": "https://www.instagram.com/sbtone.official/",
    "spotifyProfile": "https://open.spotify.com/artist/6PeEYBD8V5B27HU5TKiCwr",
    "youtubeProfile": "https://www.youtube.com/channel/UCM3VFUgJqXbuUEBegFQctdA",
    "officialImageSource": "https://www.instagram.com/sbtone.official/",
    "imageUrl": "assets/artists/sb-tone-official-profile-nov14.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "chris elijah": {
    "aliases": [
      "Chris Elijah"
    ],
    "website": "https://linktr.ee/chriselijah1k",
    "instagramProfile": "https://www.instagram.com/chriselijah/",
    "spotifyProfile": "https://open.spotify.com/artist/2icrwgIpdeSSMhdffpJN2w",
    "youtubeProfile": "https://www.youtube.com/channel/UCJjpFNobHp1UlgGwxycSQsA",
    "officialImageSource": "https://www.instagram.com/chriselijah/",
    "imageUrl": "assets/artists/chris-elijah-official-profile-nov14.jpg",
    "imagePosition": "55% 45%",
    "state": "GA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "joshuaa*": {
    "aliases": [
      "joshuaa*"
    ],
    "website": "https://linktr.ee/officialjoshuaa",
    "instagramProfile": "https://www.instagram.com/theofficialjoshuaa/",
    "spotifyProfile": "https://open.spotify.com/artist/5sxJkjbBNLFl1VRnBujr4c",
    "youtubeProfile": "https://www.youtube.com/@theofficialjoshuaa",
    "officialImageSource": "https://www.instagram.com/theofficialjoshuaa/",
    "imageUrl": "assets/artists/joshuaa-owner-selected-20261115.png",
    "imagePosition": "50% 25%",
    "sourceRegistryVerified": true
  },
  "king hez": {
    "aliases": [
      "King Hez"
    ],
    "website": "https://linktr.ee/kinghez_",
    "instagramProfile": "https://www.instagram.com/therealkinghez/",
    "spotifyProfile": "https://open.spotify.com/artist/2KIh9iOjz792c7NRZ2XP2H",
    "youtubeProfile": "https://www.youtube.com/channel/UCZ7ALKFJOhA-QEeFbGR0yvQ",
    "officialImageSource": "https://www.instagram.com/therealkinghez/",
    "imageUrl": "assets/artists/king-hez-official-profile-nov14.jpg",
    "imagePosition": "50% 25%",
    "sourceRegistryVerified": true
  },
  "verbpro 12:4": {
    "aliases": [
      "VerbPro 12:4",
      "Verb"
    ],
    "website": "https://linktr.ee/verbpro12.4",
    "instagramProfile": "https://www.instagram.com/verbpro124/",
    "spotifyProfile": "https://open.spotify.com/artist/7nqMJhiBlqeeAP6iC1VvjE",
    "youtubeProfile": "https://www.youtube.com/@verbpro124",
    "officialImageSource": "https://www.instagram.com/verbpro124/",
    "imageUrl": "assets/artists/verbpro-12-4-official-profile-nov14.jpg",
    "imagePosition": "50% 25%",
    "state": "TX",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "ryder4christ": {
    "aliases": [
      "Ryder4Christ"
    ],
    "website": "https://lnk.bio/Ryder4Christ",
    "instagramProfile": "https://www.instagram.com/ryder4christt/",
    "spotifyProfile": "https://open.spotify.com/artist/71dZ4I1OWN9f6bOhnGAEQX",
    "youtubeProfile": "https://www.youtube.com/channel/UCEYvYVZw97eYxPN7ETh2iXw",
    "officialImageSource": "https://www.instagram.com/ryder4christt/",
    "imageUrl": "assets/artists/ryder4christ-official-profile-nov14.jpg",
    "imagePosition": "50% 25%",
    "sourceRegistryVerified": true
  },
  "miz tiffany": {
    "aliases": [
      "Miz Tiffany"
    ],
    "website": "https://linktr.ee/officialmiztiffany",
    "instagramProfile": "https://www.instagram.com/officialmiztiffany/",
    "spotifyProfile": "https://open.spotify.com/artist/4diLM7OgmADzEyYPOK5aM2",
    "youtubeProfile": "https://www.youtube.com/officialmiztiffany",
    "officialImageSource": "https://www.instagram.com/officialmiztiffany/",
    "imageUrl": "assets/artists/miz-tiffany-owner-selected-dfc1apzx1bj.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "mynista": {
    "aliases": [
      "Mynista"
    ],
    "website": "https://www.mynista.com/",
    "instagramProfile": "https://www.instagram.com/mynista/",
    "spotifyProfile": "https://open.spotify.com/artist/7qsbj1dHYihNT4crQLYLFB",
    "youtubeProfile": "https://www.youtube.com/channel/UCDxn1INZff9EsF_IGwxYEZA",
    "officialImageSource": "https://www.instagram.com/mynista/",
    "imageUrl": "assets/artists/mynista-official-profile-nov14.jpg",
    "imagePosition": "50% 25%",
    "state": "PA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "plain james": {
    "aliases": [
      "Plain James"
    ],
    "website": "https://linktr.ee/plainjamesdw",
    "instagramProfile": "https://www.instagram.com/plainjamesdw/",
    "spotifyProfile": "https://open.spotify.com/artist/4aBcwMGnLwKP2kq9SD71G2",
    "youtubeProfile": "https://www.youtube.com/channel/UC-EM3ktpbSnJjRZjrcWdN0g",
    "officialImageSource": "https://www.instagram.com/plainjamesdw/",
    "imageUrl": "assets/artists/plain-james-official-profile-nov14.png",
    "imagePosition": "52% 28%",
    "sourceRegistryVerified": true
  },
  "marqus anthony": {
    "aliases": [
      "Marqus Anthony"
    ],
    "website": "https://www.marqusanthony.com/",
    "instagramProfile": "https://www.instagram.com/marqusanthony/",
    "spotifyProfile": "https://open.spotify.com/artist/3pyaq3zAwZ7nGxdP1P8pid",
    "youtubeProfile": "https://www.youtube.com/channel/UCt6W7xXCQ7UFpzt-KXO_lwQ",
    "officialImageSource": "https://www.instagram.com/marqusanthony/",
    "imageUrl": "assets/artists/marqus-anthony-official-profile-nov14.jpg",
    "imagePosition": "50% 25%",
    "state": "MI",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "j68": {
    "aliases": [
      "J68"
    ],
    "website": "https://distrokid.com/hyperfollow/j681/no-more-running/",
    "instagramProfile": "https://www.instagram.com/j68_sixeight/",
    "spotifyProfile": "https://open.spotify.com/artist/0iiyE0CcR79UqyfBI61xH5",
    "youtubeProfile": "https://www.youtube.com/@j68.sixeight",
    "officialImageSource": "https://www.instagram.com/j68_sixeight/",
    "imageUrl": "assets/artists/j68-official-profile-nov14.jpg",
    "imagePosition": "50% 25%",
    "state": "TX",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "lyrical levite": {
    "aliases": [
      "Lyrical Levite"
    ],
    "website": "https://linktr.ee/Lyrical_Levite",
    "instagramProfile": "https://www.instagram.com/reallevite/",
    "spotifyProfile": "https://open.spotify.com/artist/3Y9TVe9CzUf8ZYyo2jrGfg",
    "youtubeProfile": "https://www.youtube.com/@reallevite",
    "officialImageSource": "https://www.instagram.com/reallevite/",
    "imageUrl": "assets/artists/lyrical-levite-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "CA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "big fil": {
    "aliases": [
      "BIG FIL",
      "Big Phil"
    ],
    "website": "https://linktr.ee/bigfil904",
    "instagramProfile": "https://www.instagram.com/bigfil904/",
    "spotifyProfile": "https://open.spotify.com/artist/3Z9WkQI6AWxDCHBFeA9FDF",
    "youtubeProfile": "https://www.youtube.com/channel/UCtgaP3QWD1J_3jsXgXjMOzQ",
    "officialImageSource": "https://www.instagram.com/bigfil904/",
    "imageUrl": "assets/artists/big-fil-official-profile-nov30.jpg",
    "imagePosition": "52% 23%",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "wxlf": {
    "aliases": [
      "WXLF"
    ],
    "website": "https://linktr.ee/iamwxlf",
    "instagramProfile": "https://www.instagram.com/iamwxlf/",
    "spotifyProfile": "https://open.spotify.com/artist/7qznACJ6acDAbx0LV39BrM",
    "youtubeProfile": "https://www.youtube.com/c/WXLFUNDF",
    "officialImageSource": "https://www.instagram.com/iamwxlf/",
    "imageUrl": "assets/artists/wxlf-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "iambarabbas": {
    "aliases": [
      "IAMBARABBAS"
    ],
    "website": "https://links.dimensions.fm/IAMBARABBAS",
    "instagramProfile": "https://www.instagram.com/_iambarabbas/",
    "spotifyProfile": "https://open.spotify.com/artist/4ccNqx9lakDugmQkY61ZV0",
    "youtubeProfile": "https://www.youtube.com/@iambarabbas7",
    "officialImageSource": "https://www.instagram.com/_iambarabbas/",
    "imageUrl": "assets/artists/iambarabbas-official-profile-nov30.jpg",
    "imagePosition": "52% 31%",
    "sourceRegistryVerified": true
  },
  "king james version": {
    "aliases": [
      "King James Version",
      "King James"
    ],
    "website": "https://linktr.ee/kingjamesversi0n",
    "instagramProfile": "https://www.instagram.com/kingjamesversi0n/",
    "spotifyProfile": "https://open.spotify.com/artist/4C8dOSecawb6M8V22vBsMW",
    "youtubeProfile": "https://www.youtube.com/channel/UCZhN1-HjrKzHt_2MiH60GJA",
    "officialImageSource": "https://www.instagram.com/kingjamesversi0n/",
    "imageUrl": "assets/artists/king-james-version-official-profile-nov30.jpg",
    "imagePosition": "51% 34%",
    "sourceRegistryVerified": true
  },
  "just stevie": {
    "aliases": [
      "just stevie"
    ],
    "website": "https://linktr.ee/juststevieofficial",
    "instagramProfile": "https://www.instagram.com/juststevieofficial/",
    "spotifyProfile": "https://open.spotify.com/artist/4uZKt4YpMiNqdnAQJttNO2",
    "youtubeProfile": "https://www.youtube.com/channel/UCh8Jci7zdn03IGIveRn8OzQ",
    "officialImageSource": "https://www.instagram.com/juststevieofficial/",
    "imageUrl": "assets/artists/just-stevie-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "isaiah flames": {
    "aliases": [
      "Isaiah Flames"
    ],
    "website": "https://solo.to/isaiahflames",
    "instagramProfile": "https://www.instagram.com/isaiahflames/",
    "spotifyProfile": "https://open.spotify.com/artist/3tD1ogFDTnbb6c1XefyW6b",
    "youtubeProfile": "https://www.youtube.com/channel/UCd0oQXXYUjufcNw4-4vRCKw",
    "officialImageSource": "https://www.instagram.com/isaiahflames/",
    "imageUrl": "assets/artists/isaiah-flames-selected-dec4.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "damac": {
    "aliases": [
      "Damac"
    ],
    "website": "https://iamdamac.com/",
    "instagramProfile": "https://www.instagram.com/damacmuzik/",
    "spotifyProfile": "https://open.spotify.com/artist/2Yo1GTUILi8K6UKntxEgRT",
    "youtubeProfile": "https://www.youtube.com/channel/UC31412hq0snycraFDT0cgKg",
    "officialImageSource": "https://www.instagram.com/damacmuzik/",
    "imageUrl": "assets/artists/damac-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "lnt": {
    "aliases": [
      "LnT",
      "LNT"
    ],
    "website": "https://linktr.ee/lnt_",
    "instagramProfile": "https://www.instagram.com/iam.lnt/",
    "spotifyProfile": "https://open.spotify.com/artist/2PVlFoSBz6dQAy4HB5rc3C",
    "youtubeProfile": "https://www.youtube.com/@LnT_LnT",
    "officialImageSource": "https://www.instagram.com/iam.lnt/",
    "imageUrl": "assets/artists/lnt-official-profile-nov30.png",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "lowkey christian rapper": {
    "aliases": [
      "Lowkey Christian Rapper"
    ],
    "website": "https://linktr.ee/lowkeychristianrapper",
    "instagramProfile": "https://www.instagram.com/lowkey_christian_rapper/",
    "spotifyProfile": "https://open.spotify.com/artist/0iW0ofqmex59hlKSDJyuja",
    "youtubeProfile": "https://www.youtube.com/channel/UCGKj8TgbAGAFmR2jM9_eEBg",
    "officialImageSource": "https://www.instagram.com/lowkey_christian_rapper/",
    "imageUrl": "assets/artists/lowkey-christian-rapper-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "anewmefr": {
    "aliases": [
      "Anewmefr"
    ],
    "website": "https://linktr.ee/anewmefr",
    "instagramProfile": "https://www.instagram.com/anewmefr/",
    "spotifyProfile": "https://open.spotify.com/artist/3p61lmfWMj8mLmq2FhAs0N",
    "youtubeProfile": "https://www.youtube.com/channel/UCJIlyCK_d3uyiSiDVMjN_Wg",
    "officialImageSource": "https://www.instagram.com/anewmefr/",
    "imageUrl": "assets/artists/anewmefr-official-profile-nov30.jpg",
    "imagePosition": "52% 34%",
    "sourceRegistryVerified": true
  },
  "jah heer": {
    "aliases": [
      "Jah Heer"
    ],
    "website": "https://linktr.ee/jahheermusic",
    "instagramProfile": "https://www.instagram.com/jahheerx/",
    "spotifyProfile": "https://open.spotify.com/artist/7t7c2HsZbePsrHjo7uZhmg",
    "youtubeProfile": "https://www.youtube.com/channel/UCGlHaGtNYRI0BaMwF6_abig",
    "officialImageSource": "https://www.instagram.com/jahheerx/",
    "imageUrl": "assets/artists/jah-heer-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "da representa": {
    "aliases": [
      "Da Representa"
    ],
    "website": "https://linktr.ee/da_representa210",
    "instagramProfile": "https://www.instagram.com/da_representa210/",
    "spotifyProfile": "https://open.spotify.com/artist/4z36b3W9ZTOErWKuZiewc6",
    "youtubeProfile": "https://www.youtube.com/@darepresenta8359",
    "officialImageSource": "https://www.instagram.com/da_representa210/",
    "imageUrl": "assets/artists/da-representa-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "king chav": {
    "aliases": [
      "King Chav"
    ],
    "website": "https://www.instagram.com/iamkingchav/",
    "instagramProfile": "https://www.instagram.com/iamkingchav/",
    "spotifyProfile": "https://open.spotify.com/artist/1e5ZIHiMERAHN9fsK3sdGt",
    "youtubeProfile": "https://www.youtube.com/channel/UCYblyoMAFMIIKVky6uUHYDA",
    "officialImageSource": "https://www.instagram.com/iamkingchav/",
    "imageUrl": "assets/artists/king-chav-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "king kami": {
    "aliases": [
      "King Kami"
    ],
    "website": "https://linktr.ee/Kingkamibrand",
    "instagramProfile": "https://www.instagram.com/kingkami.official/",
    "spotifyProfile": "https://open.spotify.com/artist/21wYAV0oXUhRUvSTUdDGW9",
    "youtubeProfile": "https://www.youtube.com/channel/UC1ExZzNszQkyz69cEcvsfzw",
    "officialImageSource": "https://www.instagram.com/kingkami.official/",
    "imageUrl": "assets/artists/king-kami-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "NC",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "intellect": {
    "aliases": [
      "iNTELLECT"
    ],
    "website": "https://linktr.ee/intellect_419",
    "instagramProfile": "https://www.instagram.com/intellect_419/",
    "spotifyProfile": "https://open.spotify.com/artist/0QHayCOHLgGE7vWBHXwCYl",
    "youtubeProfile": "https://www.youtube.com/channel/UCe5ua6T_zi88b2AlshQcMnw",
    "officialImageSource": "https://www.instagram.com/intellect_419/",
    "imageUrl": "assets/artists/intellect-official-profile-nov30.jpg",
    "imagePosition": "55% 34%",
    "state": "OH",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "ilish": {
    "aliases": [
      "ILISH"
    ],
    "website": "https://temple.groover.co/ilish",
    "instagramProfile": "https://www.instagram.com/ilishmusic/",
    "spotifyProfile": "https://open.spotify.com/artist/0k9MEyUMyo7Tx0F1C1cnCi",
    "youtubeProfile": "https://www.youtube.com/channel/UCBVZOFSVLzZZ0UhsEf_tL2A",
    "officialImageSource": "https://www.instagram.com/ilishmusic/",
    "imageUrl": "assets/artists/ilish-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "e bell": {
    "aliases": [
      "E BELL"
    ],
    "website": "https://linktr.ee/ebellsound",
    "instagramProfile": "https://www.instagram.com/realebell/",
    "spotifyProfile": "https://open.spotify.com/artist/58Ia3x7gbkNZcsBYwjAopg",
    "youtubeProfile": "https://www.youtube.com/channel/UCjNkSFUypIH-UkUv4qld50g",
    "officialImageSource": "https://www.instagram.com/realebell/",
    "imageUrl": "assets/artists/e-bell-official-profile-nov30.jpg",
    "imagePosition": "50% 34%",
    "sourceRegistryVerified": true
  },
  "lu bennett": {
    "aliases": [
      "Lu Bennett"
    ],
    "website": "https://linktr.ee/realbagministries",
    "instagramProfile": "https://www.instagram.com/lubennettofficial/",
    "spotifyProfile": "https://open.spotify.com/artist/6u46KDA8iBu0djrx4Py06D",
    "youtubeProfile": "https://www.youtube.com/channel/UCo0sZOs7kKpqu0Jg2uYpEWQ",
    "officialImageSource": "https://www.instagram.com/lubennettofficial/",
    "imageUrl": "assets/artists/lu-bennett-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "NC",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "2timothy": {
    "aliases": [
      "2Timothy"
    ],
    "website": "https://linktr.ee/2timothymusic",
    "instagramProfile": "https://www.instagram.com/2timothymusic/",
    "spotifyProfile": "https://open.spotify.com/artist/29mV0acTuQF9Uq7Xz3cyCT",
    "youtubeProfile": "https://www.youtube.com/channel/UCGrqn7HOWEcEuVPHXFiqUWw",
    "officialImageSource": "https://www.instagram.com/2timothymusic/",
    "imageUrl": "assets/artists/2timothy-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "jm3": {
    "aliases": [
      "JM3"
    ],
    "website": "https://www.instagram.com/jm3fromthep/",
    "instagramProfile": "https://www.instagram.com/jm3fromthep/",
    "spotifyProfile": "https://open.spotify.com/artist/3ECkDrnMbXt17Qy0vo2n5u",
    "youtubeProfile": "https://www.youtube.com/@jm3fromthep",
    "officialImageSource": "https://www.instagram.com/jm3fromthep/",
    "imageUrl": "assets/artists/jm3-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "hi-lite real": {
    "aliases": [
      "Hi-Lite Real"
    ],
    "website": "https://linktr.ee/hilitereal",
    "instagramProfile": "https://www.instagram.com/hilitelife/",
    "spotifyProfile": "https://open.spotify.com/artist/6vPumfxgVt9IdhyXptKZut",
    "youtubeProfile": "https://www.youtube.com/c/HiLiteReal",
    "officialImageSource": "https://www.instagram.com/hilitelife/",
    "imageUrl": "assets/artists/hi-lite-real-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "GA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "habibi matt": {
    "aliases": [
      "Habibi Matt"
    ],
    "website": "https://dot.cards/habibimatt",
    "instagramProfile": "https://www.instagram.com/habibimattmusic/",
    "spotifyProfile": "https://open.spotify.com/artist/1OhjmZIrRukqn2Cs4IgFHw",
    "youtubeProfile": "https://www.youtube.com/@HabibiMattMusic",
    "officialImageSource": "https://www.instagram.com/habibimattmusic/",
    "imageUrl": "assets/artists/habibi-matt-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "justin martyr": {
    "aliases": [
      "Justin Martyr"
    ],
    "website": "https://justinmartyr305.com/",
    "instagramProfile": "https://www.instagram.com/justinmartyr305/",
    "spotifyProfile": "https://open.spotify.com/artist/3yZW8nZcCL3kVKxSIhePnN",
    "youtubeProfile": "https://www.youtube.com/@JustinMartyr305",
    "officialImageSource": "https://www.instagram.com/justinmartyr305/",
    "imageUrl": "assets/artists/justin-martyr-official-profile-nov30.jpg",
    "imagePosition": "52% 50%",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "k. cartel": {
    "aliases": [
      "K. Cartel"
    ],
    "website": "https://linktr.ee/k.cartel94",
    "instagramProfile": "https://www.instagram.com/k.cartel94/",
    "spotifyProfile": "https://open.spotify.com/artist/7EzKSVPrDUczW9HUFSZ2O9",
    "youtubeProfile": "https://www.youtube.com/channel/UCISWewVosamUanyCBv-6IWQ",
    "officialImageSource": "https://www.instagram.com/k.cartel94/",
    "imageUrl": "assets/artists/k-cartel-portrait-a8c6486002.jpg",
    "imagePosition": "50% 50%",
    "sourceRegistryVerified": true
  },
  "saint rj": {
    "aliases": [
      "SAINT RJ"
    ],
    "website": "https://linktr.ee/saintrjofficial",
    "instagramProfile": "https://www.instagram.com/saintrjofficial/",
    "spotifyProfile": "https://open.spotify.com/artist/0J6IrUfdXgS0wLFbdl4FHL",
    "youtubeProfile": "https://www.youtube.com/@saintrjofficial",
    "officialImageSource": "https://www.instagram.com/saintrjofficial/",
    "imageUrl": "assets/artists/saint-rj-official-profile-nov30.jpg",
    "imagePosition": "50% 28%",
    "sourceRegistryVerified": true
  },
  "crash muzic": {
    "aliases": [
      "Crash Muzic"
    ],
    "website": "https://dot.cards/crashmuzic",
    "instagramProfile": "https://www.instagram.com/imakecrashmuzic/",
    "spotifyProfile": "https://open.spotify.com/artist/48IiDIE9tG5dCcQeMCGciR",
    "youtubeProfile": "https://www.youtube.com/channel/UCZo4yklYU-0Um7XFYMP0QTQ",
    "officialImageSource": "https://www.instagram.com/imakecrashmuzic/",
    "imageUrl": "assets/artists/crash-muzic-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "noaj": {
    "aliases": [
      "NoaJ"
    ],
    "website": "https://linktr.ee/noaj222",
    "instagramProfile": "https://www.instagram.com/noajbytheway/",
    "spotifyProfile": "https://open.spotify.com/artist/1KH02CaqmWORQo8MX5Oe72",
    "youtubeProfile": "https://www.youtube.com/@NoaJ-ontheTrack",
    "officialImageSource": "https://www.instagram.com/noajbytheway/",
    "imageUrl": "assets/artists/noaj-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "yasherr": {
    "aliases": [
      "Yasherr"
    ],
    "website": "https://www.instagram.com/yasherr_music_zw/",
    "instagramProfile": "https://www.instagram.com/yasherr_music_zw/",
    "spotifyProfile": "https://open.spotify.com/artist/33vROnT1py2qjJtm1x9F7b",
    "youtubeProfile": "https://www.youtube.com/channel/UC-iIRlclsjmXwxw8LG4VwaA",
    "officialImageSource": "https://www.instagram.com/yasherr_music_zw/",
    "imageUrl": "assets/artists/yasherr-official-profile-nov30.jpg",
    "imagePosition": "50% 28%",
    "sourceRegistryVerified": true
  },
  "a-dub white": {
    "aliases": [
      "A-Dub White"
    ],
    "website": "https://linktr.ee/adubsmusic",
    "instagramProfile": "https://www.instagram.com/adubsmusic/",
    "spotifyProfile": "https://open.spotify.com/artist/0fIrICgUetNRbRQxq3yxyZ",
    "youtubeProfile": "https://www.youtube.com/adubsmusic1",
    "officialImageSource": "https://www.instagram.com/adubsmusic/",
    "imageUrl": "assets/artists/a-dub-white-official-profile-nov30.jpg",
    "imagePosition": "50% 32%",
    "sourceRegistryVerified": true
  },
  "christ saved jv": {
    "aliases": [
      "Christ Saved JV",
      "JV"
    ],
    "website": "https://linktr.ee/ChristSavedJV",
    "instagramProfile": "https://www.instagram.com/christsavedjv/",
    "spotifyProfile": "https://open.spotify.com/artist/0FkvFScOjWj4cIdFAyvXit",
    "youtubeProfile": "https://www.youtube.com/@ChristSavedJV",
    "officialImageSource": "https://www.instagram.com/christsavedjv/",
    "imageUrl": "assets/artists/christ-saved-jv-official-profile-nov30.jpg",
    "imagePosition": "48% 33%",
    "sourceRegistryVerified": true
  },
  "yungsoloman": {
    "aliases": [
      "YungSoloman"
    ],
    "website": "https://linktr.ee/yungsolomanmusic",
    "instagramProfile": "https://www.instagram.com/officialyungsoloman/",
    "spotifyProfile": "https://open.spotify.com/artist/2xKh5GgCyU69iqv8jJbvai",
    "youtubeProfile": "https://www.youtube.com/@yungsoloman",
    "officialImageSource": "https://www.instagram.com/officialyungsoloman/",
    "imageUrl": "assets/artists/yungsoloman-owner-dec04.jpg",
    "imagePosition": "50% 14%",
    "sourceRegistryVerified": true
  },
  "zae ortiz": {
    "aliases": [
      "Zae Ortiz"
    ],
    "website": "https://www.instagram.com/zaeortiz/",
    "instagramProfile": "https://www.instagram.com/zaeortiz/",
    "spotifyProfile": "https://open.spotify.com/artist/1SdnwUpeirigAeSNZHrgk2",
    "youtubeProfile": "https://www.youtube.com/channel/UC-rruayUa5etdVGEB3H3H6w",
    "officialImageSource": "https://www.instagram.com/zaeortiz/",
    "imageUrl": "assets/artists/zae-ortiz-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "j.fieldz": {
    "aliases": [
      "J.Fieldz"
    ],
    "website": "https://j-fieldz-godreal.merlin.site/",
    "instagramProfile": "https://www.instagram.com/j.fieldz_godreal/",
    "spotifyProfile": "https://open.spotify.com/artist/6xFT0oh4WNBe6ZGPXBNKIn",
    "youtubeProfile": "https://www.youtube.com/channel/UCg2whTRtfgnhN2hQrF4d_iw",
    "officialImageSource": "https://www.instagram.com/j.fieldz_godreal/",
    "imageUrl": "assets/artists/j-fieldz-official-profile-nov30.webp",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "lil raskull": {
    "aliases": [
      "Lil Raskull"
    ],
    "website": "https://www.instagram.com/lilraskull/",
    "instagramProfile": "https://www.instagram.com/lilraskull/",
    "spotifyProfile": "https://open.spotify.com/artist/6KFJVusHfTxj8S9YNwcVFh",
    "youtubeProfile": "https://www.youtube.com/channel/UCGhTktCWsoJIOOQ8Q5byywQ",
    "officialImageSource": "https://www.instagram.com/lilraskull/",
    "imageUrl": "assets/artists/lil-raskull-selected-dec4.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "dedge p": {
    "aliases": [
      "Dedge P"
    ],
    "website": "https://linktr.ee/dedgep",
    "instagramProfile": "https://www.instagram.com/dedgep/",
    "spotifyProfile": "https://open.spotify.com/artist/2F9mrgpHWPED2jbZUyrxsl",
    "youtubeProfile": "https://www.youtube.com/DedgeP",
    "officialImageSource": "https://www.instagram.com/dedgep/",
    "imageUrl": "assets/artists/dedge-p-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "CA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "cadence": {
    "aliases": [
      "Cadence"
    ],
    "website": "https://linktr.ee/Cadencethewitness",
    "instagramProfile": "https://www.instagram.com/cadencethewitness/",
    "spotifyProfile": "https://open.spotify.com/artist/4U0DbdtB3OEmfTVmt7hCy5",
    "youtubeProfile": "https://www.youtube.com/@cadencethewitness",
    "officialImageSource": "https://www.instagram.com/cadencethewitness/",
    "imageUrl": "assets/artists/cadence-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "joshua kriese": {
    "aliases": [
      "Joshua Kriese"
    ],
    "website": "https://linktr.ee/joshuakriese",
    "instagramProfile": "https://www.instagram.com/joshuakriesemusic/",
    "spotifyProfile": "https://open.spotify.com/artist/1LKRJxvsasCK6HSAFUUAXP",
    "youtubeProfile": "https://www.youtube.com/@joshuakriese4604",
    "officialImageSource": "https://www.instagram.com/joshuakriesemusic/",
    "imageUrl": "assets/artists/joshua-kriese-portrait-67330b7ea0.jpg",
    "imagePosition": "45% 38%",
    "sourceRegistryVerified": true
  },
  "zono": {
    "aliases": [
      "Zono"
    ],
    "website": "https://linktr.ee/zono_",
    "instagramProfile": "https://www.instagram.com/whereszono/",
    "spotifyProfile": "https://open.spotify.com/artist/3ISkgA3f7UOgAHdheH0jjp",
    "youtubeProfile": "https://www.youtube.com/@whereszono",
    "officialImageSource": "https://www.instagram.com/whereszono/",
    "imageUrl": "assets/artists/zono-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "malachi divine": {
    "aliases": [
      "Malachi Divine"
    ],
    "website": "https://linktr.ee/malachi.divine",
    "instagramProfile": "https://www.instagram.com/malachi.divine/",
    "spotifyProfile": "https://open.spotify.com/artist/1cKNjFhBc9tOQq5yypJ3H8",
    "youtubeProfile": "https://www.youtube.com/channel/UClV7WKTa0YeI0gZalFTWU6g",
    "officialImageSource": "https://www.instagram.com/malachi.divine/",
    "imageUrl": "assets/artists/malachi-divine-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "justmic": {
    "aliases": [
      "JustMic"
    ],
    "website": "https://linktr.ee/justmic",
    "instagramProfile": "https://www.instagram.com/justmic216/",
    "spotifyProfile": "https://open.spotify.com/artist/7LDCp9kNRVBADjpfj5AKXV",
    "youtubeProfile": "https://www.youtube.com/@JustMic216",
    "officialImageSource": "https://www.instagram.com/justmic216/",
    "imageUrl": "assets/artists/justmic-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "OH",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "sincere truth": {
    "aliases": [
      "Sincere Truth"
    ],
    "website": "https://linktr.ee/SincereTruth",
    "instagramProfile": "https://www.instagram.com/sinceretruthofficial/",
    "spotifyProfile": "https://open.spotify.com/artist/69BpVvDzUlOuFsYeij2hcw",
    "youtubeProfile": "https://www.youtube.com/channel/UCpCD-FXoZX-GXEztgV7hWWQ",
    "officialImageSource": "https://www.instagram.com/sinceretruthofficial/",
    "imageUrl": "assets/artists/sincere-truth-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "peace2irin": {
    "aliases": [
      "peace2irin"
    ],
    "website": "https://linktr.ee/peace2irin",
    "instagramProfile": "https://www.instagram.com/peace2irin/",
    "spotifyProfile": "https://open.spotify.com/artist/6ymTy9o52mY8r7J3udg1bI",
    "youtubeProfile": "https://www.youtube.com/@peace2irin",
    "officialImageSource": "https://www.instagram.com/peace2irin/",
    "imageUrl": "assets/artists/peace2irin-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "truthwon": {
    "aliases": [
      "TruthWon"
    ],
    "website": "https://truthwonmusic.com/",
    "instagramProfile": "https://www.instagram.com/truthwonmusic/",
    "spotifyProfile": "https://open.spotify.com/artist/6Cii0IUiNPcqCzG9jqKi45",
    "youtubeProfile": "https://www.youtube.com/channel/UC3u6IDOteHggdnXK9xO5PxA",
    "officialImageSource": "https://www.instagram.com/truthwonmusic/",
    "imageUrl": "assets/artists/truthwon-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "blayne": {
    "aliases": [
      "Blayne"
    ],
    "website": "https://movetheword.com/",
    "instagramProfile": "https://www.instagram.com/blaynemovetheword/",
    "spotifyProfile": "https://open.spotify.com/artist/6CSidgbYAG32NRxvkc2IUE",
    "youtubeProfile": "https://www.youtube.com/@blaynemovetheword",
    "officialImageSource": "https://www.instagram.com/blaynemovetheword/",
    "imageUrl": "assets/artists/blayne-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "profound artist": {
    "aliases": [
      "Profound Artist"
    ],
    "website": "https://linktr.ee/profoundartist",
    "instagramProfile": "https://www.instagram.com/profoundartist/",
    "spotifyProfile": "https://open.spotify.com/artist/77E86szHcviDnptD7VFk15",
    "youtubeProfile": "https://www.youtube.com/channel/UCJ1vHlyWoJv5sdzgbyf0l5Q",
    "officialImageSource": "https://www.instagram.com/profoundartist/",
    "imageUrl": "assets/artists/profound-artist-owner-dec05.jpg",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "rajan monroe": {
    "aliases": [
      "RaJan Monroe"
    ],
    "website": "https://www.rajanmonroe.com/",
    "instagramProfile": "https://www.instagram.com/rajanmonroe/",
    "spotifyProfile": "https://open.spotify.com/artist/0oF0QUoqa0NGRgXTNtFtkT",
    "youtubeProfile": "https://www.youtube.com/@rajanmonroe",
    "officialImageSource": "https://www.instagram.com/rajanmonroe/",
    "imageUrl": "assets/artists/rajan-monroe-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "TX",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "reborn tha rebizzle": {
    "aliases": [
      "Reborn tha Rebizzle"
    ],
    "website": "https://reborntharebizzle.com/",
    "instagramProfile": "https://www.instagram.com/reborntharebizzle/",
    "spotifyProfile": "https://open.spotify.com/artist/74r0Wk6h3tijwBaePkiHtc",
    "youtubeProfile": "https://www.youtube.com/@reborntharebizzle",
    "officialImageSource": "https://www.instagram.com/reborntharebizzle/",
    "imageUrl": "assets/artists/reborn-tha-rebizzle-principles-of-life.webp",
    "imagePosition": "50% 50%",
    "state": "CT",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "yoshuathemessenger": {
    "aliases": [
      "YoshuaTheMessenger"
    ],
    "website": "https://linktr.ee/thebestmessenger",
    "instagramProfile": "https://www.instagram.com/yoshuathemesngr/",
    "spotifyProfile": "https://open.spotify.com/artist/77K2MrAJV9HbLqhcr575xz",
    "youtubeProfile": "https://www.youtube.com/@yoshuathemesngr",
    "officialImageSource": "https://www.instagram.com/yoshuathemesngr/",
    "imageUrl": "assets/artists/yoshuathemessenger-official-profile-nov30.jpg",
    "imagePosition": "52% 18%",
    "sourceRegistryVerified": true
  },
  "mvrco": {
    "aliases": [
      "MVRCO"
    ],
    "website": "https://linktr.ee/whoismvrco",
    "instagramProfile": "https://www.instagram.com/whoismvrco/",
    "spotifyProfile": "https://open.spotify.com/artist/6w2hGCpCugtppYFoMKKNo1",
    "youtubeProfile": "https://www.youtube.com/@whoismvrco",
    "officialImageSource": "https://www.instagram.com/whoismvrco/",
    "imageUrl": "assets/artists/mvrco-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "fearless4real": {
    "aliases": [
      "FEARLESS4REAL"
    ],
    "website": "https://www.instagram.com/yaboyfearless/",
    "instagramProfile": "https://www.instagram.com/yaboyfearless/",
    "spotifyProfile": "https://open.spotify.com/artist/1gRU10OI7HauiKm6voTOiD",
    "youtubeProfile": "https://www.youtube.com/channel/UC17tWRMLprhxeqK7SP49VQw",
    "officialImageSource": "https://www.instagram.com/yaboyfearless/",
    "imageUrl": "assets/artists/fearless4real-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "issa rebel": {
    "aliases": [
      "Issa Rebel"
    ],
    "website": "https://hyperfollow.com/issarebel",
    "instagramProfile": "https://www.instagram.com/issa.rebel/",
    "spotifyProfile": "https://open.spotify.com/artist/5uR1RUC8KGcbblIj8CAmy5",
    "youtubeProfile": "https://www.youtube.com/channel/UCd8z6g9GnsDmkszZuz5gicA",
    "officialImageSource": "https://www.instagram.com/issa.rebel/",
    "imageUrl": "assets/artists/issa-rebel-official-profile-nov30.jpg",
    "imagePosition": "48% 27%",
    "sourceRegistryVerified": true
  },
  "33edd": {
    "aliases": [
      "33EDD"
    ],
    "website": "https://linktr.ee/33EDD",
    "instagramProfile": "https://www.instagram.com/itsmister33/",
    "spotifyProfile": "https://open.spotify.com/artist/4GwMYa8dxwXAaQ3c59dIKU",
    "youtubeProfile": "https://www.youtube.com/@33-EDD",
    "officialImageSource": "https://www.instagram.com/itsmister33/",
    "imageUrl": "assets/artists/33edd-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "mendo": {
    "aliases": [
      "Mendo"
    ],
    "website": "https://www.instagram.com/i.am.mendo/",
    "instagramProfile": "https://www.instagram.com/i.am.mendo/",
    "spotifyProfile": "https://open.spotify.com/artist/5L5927NeroO4rvmaCMt6cd",
    "youtubeProfile": "https://www.youtube.com/channel/UCEkgPrLpCzkYWB_SrYp7IZA",
    "officialImageSource": "https://www.instagram.com/i.am.mendo/",
    "imageUrl": "assets/artists/mendo-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "the minista": {
    "aliases": [
      "The Minista"
    ],
    "website": "https://www.therealminista.com/music",
    "instagramProfile": "https://www.instagram.com/toddminista/",
    "spotifyProfile": "https://open.spotify.com/artist/2KKVLIpiTPIBtvAyH3mBLm",
    "youtubeProfile": "https://www.youtube.com/@theministaatl",
    "officialImageSource": "https://www.instagram.com/toddminista/",
    "imageUrl": "assets/artists/the-minista-official-profile-nov30.png",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "jefedapreacher": {
    "aliases": [
      "Jefedapreacher"
    ],
    "website": "https://linktr.ee/AyeJeff",
    "instagramProfile": "https://www.instagram.com/jefedapreacher/",
    "spotifyProfile": "https://open.spotify.com/artist/3qzejDKyNIauU5XErqBYo9",
    "youtubeProfile": "https://www.youtube.com/@BIGJEFE08",
    "officialImageSource": "https://www.instagram.com/jefedapreacher/",
    "imageUrl": "assets/artists/jefedapreacher-owner-dec04.jpg",
    "imagePosition": "50% 14%",
    "sourceRegistryVerified": true
  },
  "sean campbell": {
    "aliases": [
      "Sean Campbell"
    ],
    "website": "https://linktr.ee/seancofficial",
    "instagramProfile": "https://www.instagram.com/seancampbell_music/",
    "spotifyProfile": "https://open.spotify.com/artist/5NYY0rt4N8AfPk68vIpaJD",
    "youtubeProfile": "https://www.youtube.com/@SeanCampbellLive",
    "officialImageSource": "https://www.instagram.com/seancampbell_music/",
    "imageUrl": "assets/artists/sean-campbell-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "juel anthony": {
    "aliases": [
      "Juel Anthony"
    ],
    "website": "https://dot.cards/juel_anthony",
    "instagramProfile": "https://www.instagram.com/jordynjuel247/",
    "spotifyProfile": "https://open.spotify.com/artist/281M2izI9HKZFG85Yct2Pt",
    "youtubeProfile": "https://www.youtube.com/@juelanthony",
    "officialImageSource": "https://www.instagram.com/jordynjuel247/",
    "imageUrl": "assets/artists/juel-anthony-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "OH",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "prince petey": {
    "aliases": [
      "Prince Petey",
      "Petey P."
    ],
    "website": "https://linktr.ee/peteyp34",
    "instagramProfile": "https://www.instagram.com/prince.petey.18/",
    "spotifyProfile": "https://open.spotify.com/artist/3GhkdobHbdQNILwqRA6bi6",
    "youtubeProfile": "https://www.youtube.com/channel/UCf02zcMXYqTSVDqchIEsChg",
    "officialImageSource": "https://www.instagram.com/prince.petey.18/",
    "imageUrl": "assets/artists/prince-petey-owner-dec10-card.webp",
    "imagePosition": "50% 50%",
    "sourceRegistryVerified": true
  },
  "jodavsco": {
    "aliases": [
      "JoDavSco",
      "Jodavsco"
    ],
    "website": "https://linktr.ee/Jodavsco_",
    "instagramProfile": "https://www.instagram.com/jodavsco/",
    "spotifyProfile": "https://open.spotify.com/artist/2fVmmRrkulMNHGHdRUWL9a",
    "youtubeProfile": "https://www.youtube.com/channel/UCUJ9H2f45HGESaVm_LdUp8w",
    "officialImageSource": "https://www.instagram.com/jodavsco/",
    "imageUrl": "assets/artists/jodavsco-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "hope deala": {
    "aliases": [
      "Hope Deala"
    ],
    "website": "https://linktr.ee/thehopedeala",
    "instagramProfile": "https://www.instagram.com/thehopedeala/",
    "spotifyProfile": "https://open.spotify.com/artist/4JjwLV6hLbIQJe1JLu2LtQ",
    "youtubeProfile": "https://www.youtube.com/@thehopedealaofficial",
    "officialImageSource": "https://www.instagram.com/thehopedeala/",
    "imageUrl": "assets/artists/hope-deala-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "foreword nation": {
    "aliases": [
      "Foreword Nation"
    ],
    "website": "https://linktr.ee/Forewordnation",
    "instagramProfile": "https://www.instagram.com/foreword_nation_hiphop/",
    "spotifyProfile": "https://open.spotify.com/artist/5BafD5HEM3dmiJeB3hwJqp",
    "youtubeProfile": "https://www.youtube.com/channel/UCWMiifp3ceojpQfyS-X0INQ",
    "officialImageSource": "https://www.instagram.com/foreword_nation_hiphop/",
    "imageUrl": "assets/artists/foreword-nation-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "dame minor": {
    "aliases": [
      "Dame Minor"
    ],
    "website": "https://linktr.ee/dameminor",
    "instagramProfile": "https://www.instagram.com/dame.minor/",
    "spotifyProfile": "https://open.spotify.com/artist/3uuzeXwjIwrrWf0DorH6W8",
    "youtubeProfile": "https://www.youtube.com/@dameminor",
    "officialImageSource": "https://www.instagram.com/dame.minor/",
    "imageUrl": "assets/artists/dame-minor-official-profile-nov30.jpg",
    "imagePosition": "51% 19%",
    "sourceRegistryVerified": true
  },
  "ambassador ox": {
    "aliases": [
      "Ambassador Ox"
    ],
    "website": "https://www.instagram.com/lieutenant_ambassador__ox/",
    "instagramProfile": "https://www.instagram.com/lieutenant_ambassador__ox/",
    "spotifyProfile": "https://open.spotify.com/artist/59I5oKFqJ4pJM76KYaRsmG",
    "youtubeProfile": "https://www.youtube.com/@AmbassadorOx7",
    "officialImageSource": "https://www.instagram.com/lieutenant_ambassador__ox/",
    "imageUrl": "assets/artists/ambassador-ox-official-profile-nov30.jpg",
    "imagePosition": "52% 27%",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "ray2k": {
    "aliases": [
      "Ray2k"
    ],
    "website": "https://linktr.ee/ray2kmusic",
    "instagramProfile": "https://www.instagram.com/ray2kmusic/",
    "spotifyProfile": "https://open.spotify.com/artist/1ReSG3j0qRPd8HGAW9kJhL",
    "youtubeProfile": "https://www.youtube.com/@Ray2kMusic",
    "officialImageSource": "https://www.instagram.com/ray2kmusic/",
    "imageUrl": "assets/artists/ray2k-official-profile-nov30.jpg",
    "imagePosition": "53% 25%",
    "state": "NC",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "jerrell golden": {
    "aliases": [
      "Jerrell Golden"
    ],
    "website": "https://linktr.ee/jerrellgoldensr",
    "instagramProfile": "https://www.instagram.com/officialjerrellgolden/",
    "spotifyProfile": "https://open.spotify.com/artist/74BjgthM077QLUIbTUt8Gt",
    "youtubeProfile": "https://www.youtube.com/channel/UCRkA88OJM5p6SoEcgZ2sRbw",
    "officialImageSource": "https://www.instagram.com/officialjerrellgolden/",
    "imageUrl": "assets/artists/jerrell-golden-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "VA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "kingdom key": {
    "aliases": [
      "Kingdom Key"
    ],
    "website": "https://linktr.ee/kingdomkey",
    "instagramProfile": "https://www.instagram.com/kingdomkeymusic619/",
    "spotifyProfile": "https://open.spotify.com/artist/3tPHiby4GtYtGPAV0jEOff",
    "youtubeProfile": "https://www.youtube.com/channel/UClfCkeUnj14tODlS6OxdJbQ",
    "officialImageSource": "https://www.instagram.com/kingdomkeymusic619/",
    "imageUrl": "assets/artists/kingdom-key-official-profile-nov30.jpg",
    "imagePosition": "50% 42%",
    "sourceRegistryVerified": true
  },
  "liktheartist": {
    "aliases": [
      "LIKTHEARTIST",
      "LIK"
    ],
    "website": "https://4himibreathe.univer.se/",
    "instagramProfile": "https://www.instagram.com/liktheartist/",
    "spotifyProfile": "https://open.spotify.com/artist/1polg13QKovBdBa2YNCCDG",
    "youtubeProfile": "https://www.youtube.com/channel/UC2qOHlunHgbMHveEEjVUK0A",
    "officialImageSource": "https://www.instagram.com/liktheartist/",
    "imageUrl": "assets/artists/liktheartist-official-profile-nov30.jpg",
    "imagePosition": "51% 28%",
    "sourceRegistryVerified": true
  },
  "godbl3ss": {
    "aliases": [
      "GODBL3SS"
    ],
    "website": "https://linktr.ee/GODBL3SS",
    "instagramProfile": "https://www.instagram.com/gb_godbl3ss/",
    "spotifyProfile": "https://open.spotify.com/artist/68TUGbuvxtKWwtejelzqXU",
    "youtubeProfile": "https://www.youtube.com/@gb_godbl3ss",
    "officialImageSource": "https://www.instagram.com/gb_godbl3ss/",
    "imageUrl": "assets/artists/godbl3ss-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "holy ydfc": {
    "aliases": [
      "Holy YDFC",
      "Holy DFC"
    ],
    "website": "https://holyydfc.com/",
    "instagramProfile": "https://www.instagram.com/darrell.harlanjr/",
    "spotifyProfile": "https://open.spotify.com/artist/3aoPMJ35Ar6cVRjPYeK5Le",
    "youtubeProfile": "https://www.youtube.com/channel/UCPGj0co11fyWBI2REzUsWpg",
    "officialImageSource": "https://www.instagram.com/darrell.harlanjr/",
    "imageUrl": "assets/artists/holy-ydfc-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "ward": {
    "aliases": [
      "WARD"
    ],
    "website": "https://www.wardraps.com/",
    "instagramProfile": "https://www.instagram.com/wardraps/",
    "spotifyProfile": "https://open.spotify.com/artist/6GHsql1Kd2Ka20UpEOLnnV",
    "youtubeProfile": "https://www.youtube.com/@WARDraps",
    "officialImageSource": "https://www.instagram.com/wardraps/",
    "imageUrl": "assets/artists/ward-official-profile-nov30.jpg",
    "imagePosition": "50% 32%",
    "sourceRegistryVerified": true
  },
  "proclaim": {
    "aliases": [
      "Proclaim"
    ],
    "website": "https://www.instagram.com/proclaim_sos/",
    "instagramProfile": "https://www.instagram.com/proclaim_sos/",
    "spotifyProfile": "https://open.spotify.com/artist/1bGigIUVE2lV2ie6pJahNB",
    "youtubeProfile": "https://www.youtube.com/@Proclaim-SOS",
    "officialImageSource": "https://www.instagram.com/proclaim_sos/",
    "imageUrl": "assets/artists/proclaim-official-profile-nov30.jpg",
    "imagePosition": "34% 35%",
    "sourceRegistryVerified": true
  },
  "anomilli": {
    "aliases": [
      "Anomilli"
    ],
    "website": "https://www.instagram.com/anomilli/",
    "instagramProfile": "https://www.instagram.com/anomilli/",
    "spotifyProfile": "https://open.spotify.com/artist/16CvL1IzMtD70aXGuC477Z",
    "youtubeProfile": "https://www.youtube.com/@Anomilli",
    "officialImageSource": "https://www.instagram.com/anomilli/",
    "imageUrl": "assets/artists/anomilli-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "CA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "ecsile": {
    "aliases": [
      "eCsiLe"
    ],
    "website": "https://ecsile.wixsite.com/ecsileofficial",
    "instagramProfile": "https://www.instagram.com/ecsiletheemancipated/",
    "spotifyProfile": "https://open.spotify.com/artist/4HOA8p14q1q4CmZq0WGnmd",
    "youtubeProfile": "https://www.youtube.com/channel/UCJKee0EVG1Pllu28zkXNYYw",
    "officialImageSource": "https://www.instagram.com/ecsiletheemancipated/",
    "imageUrl": "assets/artists/ecsile-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "OR",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "g.g.g.": {
    "aliases": [
      "G.G.G."
    ],
    "website": "https://www.instagram.com/ggg_tbc/",
    "instagramProfile": "https://www.instagram.com/ggg_tbc/",
    "spotifyProfile": "https://open.spotify.com/artist/3glO2j3nkkcpmbYkwkuKYe",
    "youtubeProfile": "https://www.youtube.com/@gtrippled",
    "officialImageSource": "https://www.instagram.com/ggg_tbc/",
    "imageUrl": "assets/artists/g-g-g-instagram-dec07.jpg",
    "imagePosition": "50% 50%",
    "sourceRegistryVerified": true
  },
  "tiburon tha rapper": {
    "aliases": [
      "Tiburon Tha Rapper",
      "Tiburon"
    ],
    "website": "https://www.instagram.com/tiburontharapper/",
    "instagramProfile": "https://www.instagram.com/tiburontharapper/",
    "spotifyProfile": "https://open.spotify.com/artist/3OFmbcu6XJvfJU9swfUlCV",
    "youtubeProfile": "https://www.youtube.com/channel/UC3D9mkIg2y9nfGS3a8XGtbw",
    "officialImageSource": "https://www.instagram.com/tiburontharapper/",
    "imageUrl": "assets/artists/tiburon-tha-rapper-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "CA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "byron tobias": {
    "aliases": [
      "Byron Tobias",
      "B. Tobias"
    ],
    "website": "https://link.me/btobiasmusic",
    "instagramProfile": "https://www.instagram.com/btobiasmusic/",
    "spotifyProfile": "https://open.spotify.com/artist/3VdsNhPfilbU7y5C0tOhVR",
    "youtubeProfile": "https://www.youtube.com/@Byron_TI",
    "officialImageSource": "https://www.instagram.com/btobiasmusic/",
    "imageUrl": "assets/artists/byron-tobias-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "teibo": {
    "aliases": [
      "Teibo"
    ],
    "website": "https://www.instagram.com/teibomusic/",
    "instagramProfile": "https://www.instagram.com/teibomusic/",
    "spotifyProfile": "https://open.spotify.com/artist/1WuOSoxtiCdfii3ZJkry5J",
    "youtubeProfile": "https://www.youtube.com/@teibo",
    "officialImageSource": "https://www.instagram.com/teibomusic/",
    "imageUrl": "assets/artists/teibo-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "crusif": {
    "aliases": [
      "Crusif"
    ],
    "website": "https://www.instagram.com/crusifmusic/",
    "instagramProfile": "https://www.instagram.com/crusifmusic/",
    "spotifyProfile": "https://open.spotify.com/artist/2jfAujJgnKRl4j22DM5SBH",
    "youtubeProfile": "https://www.youtube.com/@CrusifMusic",
    "officialImageSource": "https://www.instagram.com/crusifmusic/",
    "imageUrl": "assets/artists/crusif-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "oryan latin": {
    "aliases": [
      "Oryan Latin"
    ],
    "website": "https://linktr.ee/oryanlatin",
    "instagramProfile": "https://www.instagram.com/oryanlatin/",
    "spotifyProfile": "https://open.spotify.com/artist/44zS4Jcdppgy4P4BdRjNen",
    "youtubeProfile": "https://www.youtube.com/channel/UCtkGzy2rUWi4JIRI4hi1EDg",
    "officialImageSource": "https://www.instagram.com/oryanlatin/",
    "imageUrl": "assets/artists/oryan-latin-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "TX",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "jusjames": {
    "aliases": [
      "JusJames"
    ],
    "website": "https://link.me/jusjames916",
    "instagramProfile": "https://www.instagram.com/jusjames916/",
    "spotifyProfile": "https://open.spotify.com/artist/7AGILPHsAft2UTAGpvAyDW",
    "youtubeProfile": "https://www.youtube.com/@JusJamesMusic",
    "officialImageSource": "https://www.instagram.com/jusjames916/",
    "imageUrl": "assets/artists/jusjames-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "CA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "d.i.d.a.c.t.i.c.": {
    "aliases": [
      "D.I.D.A.C.T.I.C."
    ],
    "website": "https://hyperfollow.com/didactic",
    "instagramProfile": "https://www.instagram.com/didactic318/",
    "spotifyProfile": "https://open.spotify.com/artist/4cnMKWuCf9DZ5lBCJx4qnt",
    "youtubeProfile": "https://www.youtube.com/@didactic318",
    "officialImageSource": "https://www.instagram.com/didactic318/",
    "imageUrl": "assets/artists/d-i-d-a-c-t-i-c-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "NB",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "jdaven": {
    "aliases": [
      "JDaven"
    ],
    "website": "https://www.instagram.com/jdaven316/",
    "instagramProfile": "https://www.instagram.com/jdaven316/",
    "spotifyProfile": "https://open.spotify.com/artist/4d2eR5QHMVJV9magIR9jLd",
    "youtubeProfile": "https://www.youtube.com/@jdaven316",
    "officialImageSource": "https://www.instagram.com/jdaven316/",
    "imageUrl": "assets/artists/jdaven-official-profile-nov30.jpg",
    "imagePosition": "66% 47%",
    "sourceRegistryVerified": true
  },
  ".fable.": {
    "aliases": [
      ".Fable."
    ],
    "website": "https://linktr.ee/lermabenjamin6",
    "instagramProfile": "https://www.instagram.com/fable.raps/",
    "spotifyProfile": "https://open.spotify.com/artist/5BdsaqmMJfWUModvWg09LL",
    "youtubeProfile": "https://www.youtube.com/@24FableRaps",
    "officialImageSource": "https://www.instagram.com/fable.raps/",
    "imageUrl": "assets/artists/fable-official-profile-nov30.jpg",
    "imagePosition": "50% 34%",
    "sourceRegistryVerified": true
  },
  "landy": {
    "aliases": [
      "Landy"
    ],
    "website": "https://linktr.ee/landyemanuel7",
    "instagramProfile": "https://www.instagram.com/landy.discipleofjesus/",
    "spotifyProfile": "https://open.spotify.com/artist/28oxPTNQwtcfiinb1U6cWJ",
    "youtubeProfile": "https://www.youtube.com/@Landy.discipleofjesus",
    "officialImageSource": "https://ugc.production.linktr.ee/609c3075-b4c7-441d-9fb4-6b3db7091d19_linktree-cropped-898A1DD5-F0F3-4E17-A622-5F853A55F92F.jpeg",
    "imageUrl": "assets/artists/landy-official-profile.jpg",
    "imagePosition": "center",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  }
};
const VERIFIED_ARTIST_REGISTRY_UPDATES = {
  "lecrae": {
    "aliases": [
      "Lecrae"
    ],
    "website": "https://lecrae.com",
    "instagramProfile": "https://www.instagram.com/lecrae/",
    "spotifyProfile": "https://open.spotify.com/artist/1CFCsEqKrCyvAFKOATQHiW",
    "youtubeProfile": "https://www.youtube.com/@lecraeofficial",
    "officialImageSource": "https://lecrae.com",
    "imageUrl": "assets/artists/lecrae-saved.webp",
    "imagePosition": "center",
    "state": "GA",
    "country": "US",
    "label": "Reach Records",
    "sourceRegistryVerified": true
  },
  "hulvey": {
    "aliases": [
      "Hulvey"
    ],
    "website": "https://hulvey.com",
    "instagramProfile": "https://www.instagram.com/hulvey/",
    "spotifyProfile": "https://open.spotify.com/artist/3zSrc5vUlUxyDdS0KrxFJO",
    "youtubeProfile": "https://www.youtube.com/@hulvey",
    "officialImageSource": "https://hulvey.com",
    "imageUrl": "assets/artists/hulvey-saved.webp",
    "imagePosition": "center",
    "label": "Reach Records",
    "sourceRegistryVerified": true
  },
  "kb": {
    "aliases": [
      "KB"
    ],
    "website": "https://www.whoiskb.com",
    "instagramProfile": "https://www.instagram.com/kb_hga/",
    "spotifyProfile": "https://open.spotify.com/artist/77IKXFvO7SpWrq8hflrUXc",
    "youtubeProfile": "https://www.youtube.com/@KB_HGA",
    "officialImageSource": "https://www.whoiskb.com",
    "imageUrl": "assets/artists/kb-saved.jpg",
    "imagePosition": "center",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "caleb gordon": {
    "aliases": [
      "Caleb Gordon"
    ],
    "website": "https://tprlive.co/collections/caleb-gordon-the-eden-experience",
    "instagramProfile": "https://www.instagram.com/calebfromeden",
    "spotifyProfile": "https://open.spotify.com/artist/6s3XaJkcT7464G4oII9V41",
    "youtubeProfile": "https://www.youtube.com/@CalebGordon",
    "officialImageSource": "https://tprlive.co/collections/caleb-gordon-the-eden-experience",
    "imageUrl": "assets/artists/caleb-gordon-primary.jpg",
    "imagePosition": "center",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "andy mineo": {
    "aliases": [
      "Andy Mineo"
    ],
    "website": "https://andymineo.com",
    "instagramProfile": "https://www.instagram.com/andymineo/",
    "spotifyProfile": "https://open.spotify.com/artist/1TMrnxBwZfmfRxsGzkNIHw",
    "youtubeProfile": "https://www.youtube.com/@AndyMineo",
    "officialImageSource": "https://andymineo.com",
    "imageUrl": "assets/artists/andy-mineo-saved.webp",
    "imagePosition": "center",
    "state": "GA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "nobigdyl.": {
    "aliases": [
      "nobigdyl.",
      "nobigdyl"
    ],
    "website": "https://www.dyllie.com/",
    "instagramProfile": "https://www.instagram.com/nobigdyl/",
    "spotifyProfile": "https://open.spotify.com/artist/2d8NsBa8O4C6bgQatFP5V4",
    "youtubeProfile": "https://www.youtube.com/@nobigdyl.official",
    "officialImageSource": "https://www.instagram.com/nobigdyl/",
    "imageUrl": "assets/artists/nobigdyl-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "1k phew": {
    "aliases": [
      "1K Phew",
      "1K PHEW",
      "1KPhew"
    ],
    "website": "https://www.1kphew.com/",
    "instagramProfile": "https://www.instagram.com/1kphew/",
    "spotifyProfile": "https://open.spotify.com/artist/6CQGrt3AJ2gx5oMSR0mwbl",
    "youtubeProfile": "https://www.youtube.com/@Phewskii",
    "officialImageSource": "https://www.1kphew.com/bio",
    "imageUrl": "assets/artists/1k-phew-owner-oct13.png",
    "imagePosition": "50% 0%",
    "state": "GA",
    "country": "US",
    "label": "Reach Records",
    "sourceRegistryVerified": true
  },
  "miles minnick": {
    "aliases": [
      "Miles Minnick"
    ],
    "website": "https://milesminnick.com/",
    "instagramProfile": "https://www.instagram.com/miles.minnick/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/1VEtrxO5KlDXfYGKBI6Ldr",
    "youtubeProfile": "https://www.youtube.com/@MilesMinnick",
    "officialImageSource": "https://milesminnick.com/",
    "imageUrl": "assets/artists/miles-minnick-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "jon keith": {
    "aliases": [
      "Jon Keith"
    ],
    "website": "https://alienzalive.com/artist/jon-keith/",
    "instagramProfile": "https://www.instagram.com/jonkeith/",
    "spotifyProfile": "https://open.spotify.com/artist/0PUc1lwaZpPJaMr0v4Gdvo",
    "youtubeProfile": "https://www.youtube.com/@JonKeith",
    "officialImageSource": "https://music.apple.com/us/artist/jon-keith/1139914139",
    "imageUrl": "assets/artists/jon-keith-saved.webp",
    "imagePosition": "center",
    "state": "TN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "tedashii": {
    "aliases": [
      "Tedashii"
    ],
    "website": "https://www.reachrecords.com/artists/tedashii/",
    "instagramProfile": "https://www.instagram.com/tedashii/",
    "spotifyProfile": "https://open.spotify.com/artist/4c6lhwoOrmgNWvl0GxHlW1",
    "youtubeProfile": "https://www.youtube.com/@tedashii_116",
    "officialImageSource": "https://www.reachrecords.com/artists/tedashii/",
    "imageUrl": "assets/artists/tedashii-saved.jpg",
    "imagePosition": "center",
    "state": "GA",
    "country": "US",
    "label": "Reach Records",
    "sourceRegistryVerified": true
  },
  "trip lee": {
    "aliases": [
      "Trip Lee"
    ],
    "website": "https://builttobrag.com/",
    "instagramProfile": "https://www.instagram.com/triplee/",
    "spotifyProfile": "https://open.spotify.com/artist/12H1Dmi64fAmmARrsyVFzy",
    "youtubeProfile": "https://www.youtube.com/@triplee_116",
    "officialImageSource": "https://builttobrag.com/",
    "imageUrl": "assets/artists/trip-lee-saved.webp",
    "imagePosition": "center",
    "label": "Reach Records",
    "sourceRegistryVerified": true
  },
  "flame": {
    "aliases": [
      "FLAME",
      "Flame"
    ],
    "website": "https://www.instagram.com/flame314/",
    "instagramProfile": "https://www.instagram.com/flame314/",
    "spotifyProfile": "https://open.spotify.com/artist/2s6kyMmJZFgPCHXU0QxJLp",
    "youtubeProfile": "https://www.youtube.com/@ClearSightMusic",
    "officialImageSource": "https://www.instagram.com/flame314/",
    "imageUrl": "assets/artists/flame-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "scootie wop": {
    "aliases": [
      "Scootie Wop"
    ],
    "website": "https://starrbaby.com/",
    "instagramProfile": "https://www.instagram.com/starrbaby.wrld/",
    "spotifyProfile": "https://open.spotify.com/artist/1JAoqu34UmPWUUAjLMXt5I",
    "youtubeProfile": "https://www.youtube.com/channel/UCxiuNRFW37J9uXL6SGCW0MQ",
    "officialImageSource": "https://starrbaby.com/",
    "imageUrl": "assets/artists/scootie-wop-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "aaron cole": {
    "aliases": [
      "Aaron Cole"
    ],
    "website": "https://www.iamaaroncole.com/",
    "instagramProfile": "https://www.instagram.com/iamaaroncole/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/0OQ8y7heASb1vEX5WXvjCr",
    "youtubeProfile": "https://www.youtube.com/channel/UCFV59kjh9BTGJGYwfrQ247Q",
    "officialImageSource": "https://www.iamaaroncole.com/",
    "imageUrl": "assets/artists/aaron-cole-saved.webp",
    "imagePosition": "center",
    "state": "TN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "whatuprg": {
    "aliases": [
      "WHATUPRG",
      "WHATUPRG?"
    ],
    "website": "https://www.reachrecords.com/artists/whatuprg/",
    "instagramProfile": "https://www.instagram.com/whatuprg/",
    "spotifyProfile": "https://open.spotify.com/artist/6YgYm3f9ifsz4OwQt8jql7",
    "youtubeProfile": "https://www.youtube.com/@WHATUPRG",
    "officialImageSource": "https://www.reachrecords.com/artists/whatuprg/",
    "imageUrl": "assets/artists/whatuprg-saved.jpg",
    "imagePosition": "center",
    "label": "Reach Records",
    "sourceRegistryVerified": true
  },
  "anike": {
    "aliases": [
      "Anike",
      "Wande"
    ],
    "website": "https://anike.net/",
    "instagramProfile": "https://www.instagram.com/anike/",
    "spotifyProfile": "https://open.spotify.com/artist/0GdzQJqgRL5SHp7kXOKba0",
    "youtubeProfile": "https://www.youtube.com/c/wandeisola",
    "officialImageSource": "https://anike.net/",
    "imageUrl": "assets/artists/anike-saved.webp",
    "imagePosition": "center",
    "label": "Reach Records",
    "sourceRegistryVerified": true
  },
  "limoblaze": {
    "aliases": [
      "Limoblaze"
    ],
    "website": "https://www.limoblaze.com/",
    "instagramProfile": "https://www.instagram.com/limoblaze_/",
    "spotifyProfile": "https://open.spotify.com/artist/0liXA3xwx6pncxYQA30ahT",
    "youtubeProfile": "https://www.youtube.com/@limoblaze",
    "officialImageSource": "https://www.limoblaze.com/",
    "imageUrl": "assets/artists/limoblaze-saved.webp",
    "imagePosition": "center",
    "state": "ENG",
    "country": "GB",
    "label": "Reach Records",
    "sourceRegistryVerified": true
  },
  "jackie hill perry": {
    "aliases": [
      "Jackie Hill Perry",
      "Jackie Hill-Perry"
    ],
    "website": "https://www.jackiehillperry.com/",
    "instagramProfile": "https://www.instagram.com/jackiehillperry/",
    "spotifyProfile": "https://open.spotify.com/artist/0Lf9qKpKwy6fJtfM7UWLV0",
    "youtubeProfile": "https://www.youtube.com/@jackiehillperrychannel",
    "officialImageSource": "https://www.jackiehillperry.com/",
    "imageUrl": "assets/artists/jackie-hill-perry-saved.webp",
    "imagePosition": "center",
    "state": "GA",
    "country": "US",
    "label": "Reach Records",
    "sourceRegistryVerified": true
  },
  "social club misfits": {
    "aliases": [
      "Social Club Misfits",
      "Social Club"
    ],
    "website": "https://socialclubmisfits.com/",
    "instagramProfile": "https://www.instagram.com/socialclubmisfits/",
    "spotifyProfile": "https://open.spotify.com/artist/0wnsM0ziqToBwQeEbH0akL",
    "youtubeProfile": "https://www.youtube.com/@socialclubmisfits",
    "officialImageSource": "https://socialclubmisfits.com/",
    "imageUrl": "assets/artists/social-club-misfits-saved.webp",
    "imagePosition": "center",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "steven malcolm": {
    "aliases": [
      "Steven Malcolm"
    ],
    "website": "https://stevenmalcolm.com/",
    "instagramProfile": "https://www.instagram.com/stevenmalcolmmusic/",
    "spotifyProfile": "https://open.spotify.com/artist/5yqWHaDl8ZrYgeKANLyIv8",
    "youtubeProfile": "https://www.youtube.com/c/StevenMalcolm",
    "officialImageSource": "https://stevenmalcolm.com/",
    "imageUrl": "assets/artists/steven-malcolm-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "gawvi": {
    "aliases": [
      "GAWVI",
      "Gawvi"
    ],
    "website": "https://www.gawvi.co/",
    "instagramProfile": "https://www.instagram.com/gawvi/",
    "spotifyProfile": "https://open.spotify.com/artist/0oPd8f0W82Tgrazx2PYNab",
    "youtubeProfile": "https://www.youtube.com/@GAWVI",
    "officialImageSource": "https://www.gawvi.co/",
    "imageUrl": "assets/artists/gawvi-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "egr": {
    "aliases": [
      "EGR",
      "EGR MUZIK",
      "EGRxOFFICIAL"
    ],
    "website": "https://www.youtube.com/@EGRxOFFICIAL",
    "instagramProfile": "https://www.instagram.com/egrxofficial/",
    "spotifyProfile": "https://open.spotify.com/artist/4EJIkbig1thbV3C3B68c56",
    "youtubeProfile": "https://www.youtube.com/@EGRxOFFICIAL",
    "officialImageSource": "https://open.spotify.com/artist/4EJIkbig1thbV3C3B68c56",
    "imageUrl": "assets/artists/egr-spotify-primary.jpg",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "mike malagies": {
    "aliases": [
      "Mike Malagies"
    ],
    "website": "https://www.mikemalagiesofficial.com/",
    "instagramProfile": "https://www.instagram.com/mikemalagies/",
    "spotifyProfile": "https://open.spotify.com/artist/6Ms95MzjHZvqs79Nw3hXrx",
    "youtubeProfile": "https://www.youtube.com/channel/UCLbkU1IRos-VlB7fwACr_YQ",
    "officialImageSource": "https://www.mikemalagiesofficial.com/",
    "imageUrl": "assets/artists/mike-malagies-official-hires-oct22.webp",
    "imagePosition": "50% 35%",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "fern": {
    "aliases": [
      "Fern",
      "Fern of Social Club Misfits"
    ],
    "website": "https://fernofficial.com/",
    "instagramProfile": "https://www.instagram.com/fernie_sc/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/0aDl6JJeQf1eZ35ymzirwp",
    "youtubeProfile": "https://www.youtube.com/channel/UCjB6amZ5v-e6H8lK2HerjmQ",
    "officialImageSource": "https://fernofficial.com/",
    "imageUrl": "assets/artists/fern-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "marty": {
    "aliases": [
      "Marty",
      "Marty of Social Club Misfits",
      "Marty Mar"
    ],
    "website": "https://www.instagram.com/deathbymartymar/?hl=en",
    "instagramProfile": "https://www.instagram.com/deathbymartymar/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/5BfKKSmpGmj2moMNlaWeJK",
    "youtubeProfile": "https://www.youtube.com/@deathbymartymar",
    "officialImageSource": "Owner-provided photo; requested natural clarity cleanup and close crop, October 19, 2026",
    "imageUrl": "assets/artists/marty-cleaned-oct19.png",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "brvndonp": {
    "aliases": [
      "BrvndonP",
      "Brvndon P"
    ],
    "website": "https://iambrvndonp.com/",
    "instagramProfile": "https://www.instagram.com/iambrvndonp/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/0hO40pJ3oZNnq7joT2xQGy",
    "youtubeProfile": "https://www.youtube.com/@BRVNDONP",
    "officialImageSource": "https://iambrvndonp.com/",
    "imageUrl": "assets/artists/brvndonp-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "skema boy": {
    "aliases": [
      "Skema Boy"
    ],
    "website": "https://rixonentertainment.com/skema-boy",
    "instagramProfile": "https://www.instagram.com/skema.boy/",
    "spotifyProfile": "https://open.spotify.com/artist/1KTljUXZGt7HkAFFEnDBn1",
    "youtubeProfile": "https://www.youtube.com/@skemaboy",
    "officialImageSource": "https://rixonentertainment.com/skema-boy",
    "imageUrl": "assets/artists/skema-boy.webp",
    "imagePosition": "center",
    "state": "CA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "zauntee": {
    "aliases": [
      "Zauntee"
    ],
    "website": "https://www.zauntee.com/",
    "instagramProfile": "https://www.instagram.com/zauntee/",
    "spotifyProfile": "https://open.spotify.com/artist/7jyr9Co4MKL1iWML1G7vch",
    "youtubeProfile": "https://www.youtube.com/@zauntee",
    "officialImageSource": "https://www.zauntee.com/",
    "imageUrl": "assets/artists/zauntee.webp",
    "imagePosition": "50% 32%",
    "state": "TN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "bizzle": {
    "aliases": [
      "Bizzle"
    ],
    "website": "https://bizzle.vip/",
    "instagramProfile": "https://www.instagram.com/bizzle/",
    "spotifyProfile": "https://open.spotify.com/artist/0P8V2XSw1mIo8739T1qjzr",
    "youtubeProfile": "https://www.youtube.com/user/playbizzle21",
    "officialImageSource": "https://open.spotify.com/artist/0P8V2XSw1mIo8739T1qjzr",
    "imageUrl": "assets/artists/bizzle.webp",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "derek minor": {
    "aliases": [
      "Derek Minor"
    ],
    "website": "https://derekminor.com/",
    "instagramProfile": "https://www.instagram.com/thederekminor/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/3fn8lZLy7Q61AXCWWPYC4B",
    "youtubeProfile": "https://www.youtube.com/@derekminor",
    "officialImageSource": "https://derekminor.com/",
    "imageUrl": "assets/artists/derek-minor-saved.webp",
    "imagePosition": "center",
    "label": "Reflection Music Group",
    "sourceRegistryVerified": true
  },
  "canon": {
    "aliases": [
      "Canon"
    ],
    "website": "https://www.getthecanon.com/",
    "instagramProfile": "https://www.instagram.com/getthecanon/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/1dIjbaW9JTTQQ7ufrQnGsq",
    "youtubeProfile": "https://www.youtube.com/@getthecanon",
    "officialImageSource": "https://www.getthecanon.com/",
    "imageUrl": "assets/artists/canon-saved.webp",
    "imagePosition": "center",
    "state": "AZ",
    "country": "US",
    "label": "Reflection Music Group",
    "sourceRegistryVerified": true
  },
  "parris chariz": {
    "aliases": [
      "Parris Chariz"
    ],
    "website": "https://www.instagram.com/parrischariz/?hl=en",
    "instagramProfile": "https://www.instagram.com/parrischariz/",
    "spotifyProfile": "https://open.spotify.com/artist/2Vt6gyhUH7Vj2cybfQWOqM",
    "youtubeProfile": "https://www.youtube.com/@parrischariz",
    "officialImageSource": "https://www.instagram.com/parrischariz/?hl=en",
    "imageUrl": "assets/artists/parris-chariz-saved.jpg",
    "imagePosition": "center",
    "state": "TN",
    "country": "US",
    "label": "Reflection Music Group",
    "sourceRegistryVerified": true
  },
  "aklesso": {
    "aliases": [
      "Aklesso"
    ],
    "website": "https://www.aklesso.com/",
    "instagramProfile": "https://www.instagram.com/aklesso/",
    "spotifyProfile": "https://open.spotify.com/artist/7r3HxO330lmabOprT2MMFK",
    "youtubeProfile": "https://www.youtube.com/@aklesso",
    "officialImageSource": "https://www.aklesso.com/",
    "imageUrl": "assets/artists/aklesso-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "tommy zuko": {
    "aliases": [
      "Tommy Zuko"
    ],
    "website": "https://www.tommyzuko.com/",
    "instagramProfile": "https://www.instagram.com/tommyzuko/",
    "spotifyProfile": "https://open.spotify.com/artist/6GEZnFo9mFSItpAWzswBpT",
    "youtubeProfile": "https://www.youtube.com/@TommyZuko",
    "officialImageSource": "https://www.tommyzuko.com/",
    "imageUrl": "assets/artists/tommy-zuko-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "sevin": {
    "aliases": [
      "Sevin",
      "Sevin Duce",
      "Sevin HOG MOB",
      "HOG MOB Ministries",
      "HOG MOB"
    ],
    "website": "https://hogmob.com/sevin/",
    "instagramProfile": "https://www.instagram.com/sevinhogmob/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/1I402d4s0Xe8EntQI3u96l",
    "youtubeProfile": "https://www.youtube.com/@HOGMOBSEVIN",
    "officialImageSource": "https://hogmob.com/sevin/",
    "imageUrl": "assets/artists/sevin.webp",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "da' t.r.u.t.h.": {
    "aliases": [
      "Da' T.R.U.T.H.",
      "Da Truth",
      "Da T.R.U.T.H."
    ],
    "website": "https://www.instagram.com/datruthonduty/?hl=en",
    "instagramProfile": "https://www.instagram.com/datruthonduty/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/2ISIE0MEDMdAF2LDMLrVD4",
    "youtubeProfile": "https://www.youtube.com/channel/UCnJCP07fWQ5BIFd7toUnxKg",
    "officialImageSource": "https://www.instagram.com/datruthonduty/?hl=en",
    "imageUrl": "assets/artists/da-t-r-u-t-h-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "wordsplayed": {
    "aliases": [
      "Wordsplayed",
      "Wordsplayed.",
      "Wordsplayed?"
    ],
    "website": "https://wordsplayed.neocities.org/",
    "instagramProfile": "https://www.instagram.com/wordsplayed/",
    "spotifyProfile": "https://open.spotify.com/artist/0AKzJfX9rdEu8WOqeBLEaO",
    "youtubeProfile": "https://music.youtube.com/@wordsplayedworldwide",
    "officialImageSource": "https://wordsplayed.neocities.org/",
    "imageUrl": "assets/artists/wordsplayed-saved.webp",
    "imagePosition": "center",
    "state": "GA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "forrest frank": {
    "aliases": [
      "Forrest Frank"
    ],
    "website": "https://forrestfrank.com/",
    "instagramProfile": "https://www.instagram.com/hiforrest/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/1scVfBymTr3CeZ4imMj1QJ",
    "youtubeProfile": "https://www.youtube.com/@hiforrest",
    "officialImageSource": "https://forrestfrank.com/",
    "imageUrl": "assets/artists/forrest-frank-saved.webp",
    "imagePosition": "center",
    "state": "TX",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "indie tribe.": {
    "aliases": [
      "indie tribe.",
      "indie tribe",
      "Indie Tribe"
    ],
    "website": "https://indietribe.us/",
    "instagramProfile": "https://www.instagram.com/indiextribe/",
    "spotifyProfile": "https://open.spotify.com/artist/1sPm31qmcbk9EFoRCS8eRl",
    "youtubeProfile": "https://www.youtube.com/@indietribe",
    "officialImageSource": "https://www.instagram.com/indiextribe/",
    "imageUrl": "assets/artists/indie-tribe-saved.webp",
    "imagePosition": "center",
    "state": "TN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "brenno": {
    "aliases": [
      "Brenno"
    ],
    "website": "https://www.brennomusic.live/",
    "instagramProfile": "https://www.instagram.com/brenno.music/",
    "spotifyProfile": "https://open.spotify.com/artist/7lBcEp7abNiq3WyHT3RRqV",
    "youtubeProfile": "https://www.youtube.com/@brenno.music1/videos",
    "officialImageSource": "https://www.instagram.com/brenno.music/",
    "imageUrl": "assets/artists/brenno-saved.jpg",
    "imagePosition": "center",
    "state": "MI",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "shepherd": {
    "aliases": [
      "Shepherd",
      "Shepherd."
    ],
    "website": "https://www.shepherd.live/",
    "instagramProfile": "https://www.instagram.com/shepherd_music/",
    "spotifyProfile": "https://open.spotify.com/artist/0YHuTR40zc9yqfoSSArQxU",
    "youtubeProfile": "https://www.youtube.com/channel/UCc6gnoGyHriWXsAEX-OcueQ",
    "officialImageSource": "https://www.instagram.com/shepherd_music/",
    "imageUrl": "assets/artists/shepherd-saved.webp",
    "imagePosition": "center",
    "label": "Familia Forever",
    "sourceRegistryVerified": true
  },
  "kai uriah": {
    "aliases": [
      "Kai Uriah"
    ],
    "website": "https://www.instagram.com/kaiuriah/?hl=en",
    "instagramProfile": "https://www.instagram.com/kaiuriah/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/6IdKInshEI8ywJ99v6gVKM",
    "youtubeProfile": "https://www.youtube.com/@kaiuriah",
    "officialImageSource": "https://www.instagram.com/kaiuriah/?hl=en",
    "imageUrl": "assets/artists/kai-uriah-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "hyper fenton": {
    "aliases": [
      "Hyper Fenton",
      "Seth Fenton"
    ],
    "website": "https://hyperfenton.com/",
    "instagramProfile": "https://www.instagram.com/hyperfenton/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/2q5QIs6iibW6xyHZZRSeh2",
    "youtubeProfile": "https://music.youtube.com/playlist?list=OLAK5uy_mriMUrHlhyB3ejFMfLTlJohVxDbdscX5s",
    "officialImageSource": "https://www.instagram.com/hyperfenton/?hl=en",
    "imageUrl": "assets/artists/hyper-fenton-saved.webp",
    "imagePosition": "center",
    "state": "TX",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "brea miles": {
    "aliases": [
      "Brea Miles"
    ],
    "website": "https://www.alwaysbrea.com/",
    "instagramProfile": "https://www.instagram.com/alwaysbrea",
    "spotifyProfile": "https://open.spotify.com/artist/2S8dO0fwL0qup5Eo7OHs5i",
    "youtubeProfile": "https://www.youtube.com/breamiles",
    "officialImageSource": "https://www.instagram.com/alwaysbrea",
    "imageUrl": "assets/artists/brea-miles-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "issac mansfield": {
    "aliases": [
      "Issac Mansfield",
      "Isaac Mansfield"
    ],
    "website": "https://www.issacmansfield.com/",
    "instagramProfile": "https://www.instagram.com/issacmansfield/",
    "spotifyProfile": "https://open.spotify.com/artist/1QgXbOPk6XpELZrJOzz33w",
    "youtubeProfile": "https://www.youtube.com/@issac.mansfield/featured",
    "officialImageSource": "https://www.issacmansfield.com/",
    "imageUrl": "assets/artists/issac-mansfield-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "tylan1k": {
    "aliases": [
      "Tylan1k",
      "tylan1k"
    ],
    "website": "https://www.instagram.com/tylanthechosen1/?hl=en",
    "instagramProfile": "https://www.instagram.com/tylanthechosen1/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/6PY88og97O47AlwuyFFRhr",
    "youtubeProfile": "https://www.youtube.com/channel/UCeJ8yMp5bJjTxBp_COGNB6w",
    "officialImageSource": "https://www.instagram.com/tylanthechosen1/?hl=en",
    "imageUrl": "assets/artists/tylan1k-saved.jpg",
    "imagePosition": "center",
    "label": "RMG Amplify",
    "sourceRegistryVerified": true
  },
  "jabari heavens": {
    "aliases": [
      "Jabari Heavens"
    ],
    "website": "https://www.instagram.com/jabariheavens/",
    "instagramProfile": "https://www.instagram.com/jabariheavens/",
    "spotifyProfile": "https://open.spotify.com/artist/2ORjCgiRF9ZIK4gak1CsYP",
    "youtubeProfile": "https://www.youtube.com/@JabariHeavens",
    "officialImageSource": "https://www.instagram.com/jabariheavens/",
    "imageUrl": "assets/artists/jabari-heavens-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "rhema soul": {
    "aliases": [
      "Rhema Soul"
    ],
    "website": "https://en.wikipedia.org/wiki/Rhema_Soul",
    "instagramProfile": "https://www.instagram.com/rhemasoul/",
    "spotifyProfile": "https://open.spotify.com/artist/6kqgFtlPJHyqqffmlDTTzd",
    "youtubeProfile": "https://www.youtube.com/@RhemaSoul/featured",
    "officialImageSource": "https://www.instagram.com/rhemasoul/",
    "imageUrl": "assets/artists/rhema-soul-saved.jpg",
    "imagePosition": "center",
    "label": "Good City Music",
    "sourceRegistryVerified": true
  },
  "shonlock": {
    "aliases": [
      "Shonlock"
    ],
    "website": "https://www.shonlock.com/",
    "instagramProfile": "https://www.instagram.com/shonlock/",
    "spotifyProfile": "https://open.spotify.com/artist/0Fs18mA7TFMvYVRNX4dNTt",
    "youtubeProfile": "https://music.youtube.com/@Shonlock",
    "officialImageSource": "https://www.instagram.com/shonlock/",
    "imageUrl": "assets/artists/shonlock-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "viktory": {
    "aliases": [
      "Viktory"
    ],
    "website": "https://en.wikipedia.org/wiki/Viktory",
    "instagramProfile": "https://www.instagram.com/viktoryr4/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/7jKYoI3eKh85xfqK7TAlN5",
    "youtubeProfile": "https://www.youtube.com/@ViktoriousMusic",
    "officialImageSource": "https://www.instagram.com/viktoryr4/?hl=en",
    "imageUrl": "assets/artists/viktory-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "t-bone": {
    "aliases": [
      "T-Bone",
      "T Bone",
      "Rene Sotomayor"
    ],
    "website": "https://houseoftbone.com/",
    "instagramProfile": "https://www.instagram.com/tboneoficial/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/6h2GxbU7emrTikSWxbMyxd",
    "youtubeProfile": "https://www.youtube.com/channel/UCxQgnrqdZe_2qAR9jzyVmmg",
    "officialImageSource": "https://www.instagram.com/tboneoficial/?hl=en",
    "imageUrl": "assets/artists/t-bone-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "bishop freeze": {
    "aliases": [
      "Bishop Freeze"
    ],
    "website": "https://www.sozomissions.com/music/bishop-freeze",
    "instagramProfile": "https://www.instagram.com/bishopfreeze_/",
    "spotifyProfile": "https://open.spotify.com/artist/1epkzUW5gL4DHjW8rlPa3P",
    "youtubeProfile": "https://www.youtube.com/@sozomissions",
    "officialImageSource": "https://www.instagram.com/bishopfreeze_/",
    "imageUrl": "assets/artists/bishop-freeze-saved.webp",
    "imagePosition": "center",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "808 beezy": {
    "aliases": [
      "808 BEEZY",
      "808 Beezy"
    ],
    "website": "https://www.808beezy.com/",
    "instagramProfile": "https://www.instagram.com/808beezy/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/3CltJZLndpJKtpUyRVBB1k",
    "youtubeProfile": "https://www.youtube.com/@808_BEEZY",
    "officialImageSource": "https://www.808beezy.com/",
    "imageUrl": "assets/artists/808-beezy-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "mike teezy": {
    "aliases": [
      "Mike Teezy"
    ],
    "website": "https://www.miketeezymusic.com/",
    "instagramProfile": "https://www.instagram.com/officialmiketeezy/",
    "spotifyProfile": "https://open.spotify.com/artist/6tO2zQcTIRfR2Xdsm9XnL7",
    "youtubeProfile": "https://www.youtube.com/@MikeTeezy",
    "officialImageSource": "https://www.miketeezymusic.com/",
    "imageUrl": "assets/artists/mike-teezy-saved.png",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "porsha love": {
    "aliases": [
      "Porsha Love"
    ],
    "website": "https://linktr.ee/iamporshalove",
    "instagramProfile": "https://www.instagram.com/iamporshalove/",
    "spotifyProfile": "https://open.spotify.com/artist/09TMRjnEN1r9vDFa4XmbbG",
    "youtubeProfile": "https://www.youtube.com/@iamporshalove",
    "officialImageSource": "https://www.instagram.com/porshalove/",
    "imageUrl": "assets/artists/porsha-love-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "nicky gracious": {
    "aliases": [
      "Nicky Gracious"
    ],
    "website": "https://nickygraciousmusic.com/",
    "instagramProfile": "https://www.instagram.com/nickygracious/",
    "spotifyProfile": "https://open.spotify.com/artist/1cqd5cMI5u75NOH7SSfde2",
    "youtubeProfile": "https://www.youtube.com/@NickyGraciousMusic",
    "officialImageSource": "https://nickygraciousmusic.com/",
    "imageUrl": "assets/artists/nicky-gracious-saved.webp",
    "imagePosition": "center",
    "state": "IN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "asap preach": {
    "aliases": [
      "ASAP Preach",
      "A.S.A.P. Preach"
    ],
    "website": "https://asappreachmusic.com/",
    "instagramProfile": "https://www.instagram.com/asappreach/",
    "spotifyProfile": "https://open.spotify.com/artist/32Sk85U3n2U9ji9PxvGAUC",
    "youtubeProfile": "https://www.youtube.com/@OfficialASAPPreach",
    "officialImageSource": "https://asappreachmusic.com/",
    "imageUrl": "assets/artists/asap-preach-saved.webp",
    "imagePosition": "center",
    "state": "TX",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "kijan boone": {
    "aliases": [
      "Kijan Boone"
    ],
    "website": "https://linktr.ee/kijanboone",
    "instagramProfile": "https://www.instagram.com/kijanboone/",
    "spotifyProfile": "https://open.spotify.com/artist/3dAXZ2iCLGeHz5IMhAi12V",
    "youtubeProfile": "https://www.youtube.com/@kijanboone1",
    "officialImageSource": "https://www.instagram.com/kijanboone/",
    "imageUrl": "assets/artists/kijan-boone-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "don ready": {
    "aliases": [
      "Don Ready"
    ],
    "website": "https://www.donreadymusic.com/",
    "instagramProfile": "https://www.instagram.com/donreadymusic",
    "spotifyProfile": "https://open.spotify.com/artist/5kQnpfa9Qp5lNSOThWVnFl",
    "youtubeProfile": "https://www.youtube.com/@donreadymusic",
    "officialImageSource": "https://www.instagram.com/donreadymusic/",
    "imageUrl": "assets/artists/don-ready-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "y shadey": {
    "aliases": [
      "Y Shadey"
    ],
    "website": "https://www.instagram.com/y.shadey/?hl=en",
    "instagramProfile": "https://www.instagram.com/y.shadey/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/2NSMsMCNZzqNA1jlVO9M9t",
    "youtubeProfile": "https://www.youtube.com/@YShadey",
    "officialImageSource": "https://www.instagram.com/yshadey/",
    "imageUrl": "assets/artists/y-shadey-saved.jpg",
    "imagePosition": "center",
    "country": "GB",
    "sourceRegistryVerified": true
  },
  "dante' pride": {
    "aliases": [
      "Dante' Pride",
      "Dante Pride"
    ],
    "website": "https://www.dantepride.com/",
    "instagramProfile": "https://www.instagram.com/iamdantepride/",
    "spotifyProfile": "https://open.spotify.com/artist/3KF3FfIlybRWFHZNhLKi4G",
    "youtubeProfile": "https://www.youtube.com/@DantePride",
    "officialImageSource": "https://www.instagram.com/dantepride/",
    "imageUrl": "assets/artists/dante-pride-saved.jpg",
    "imagePosition": "center",
    "state": "GA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "rare of breed": {
    "aliases": [
      "Rare of Breed",
      "RareofBreed"
    ],
    "website": "https://rareofbreed.com/",
    "instagramProfile": "https://www.instagram.com/rareofbreed/",
    "spotifyProfile": "https://open.spotify.com/artist/3GdRdoJomMK2f8xGjEZbHH",
    "youtubeProfile": "https://www.youtube.com/@rareofbreed",
    "officialImageSource": "https://www.instagram.com/rareofbreed/",
    "imageUrl": "assets/artists/rare-of-breed-primary.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "brother bo": {
    "aliases": [
      "Brother Bo"
    ],
    "website": "https://www.youtube.com/c/BrotherBoMusic",
    "instagramProfile": "https://www.instagram.com/brotherbo/",
    "spotifyProfile": "https://open.spotify.com/artist/3cmp77GMj0JNM3YHYquhMo",
    "youtubeProfile": "https://www.youtube.com/@BrotherBoMusic",
    "officialImageSource": "https://www.youtube.com/c/BrotherBoMusic",
    "imageUrl": "assets/artists/brother-bo-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "tommy chapa": {
    "aliases": [
      "Tommy Chapa"
    ],
    "website": "https://music.apple.com/us/artist/tommy-chapa/1508864414",
    "instagramProfile": "https://www.instagram.com/tommychapa/",
    "spotifyProfile": "https://open.spotify.com/artist/2ROy7S3IGOr7Slnm2Ua2n2",
    "youtubeProfile": "https://www.youtube.com/@tommychapa5419",
    "officialImageSource": "https://music.apple.com/us/artist/tommy-chapa/1508864414",
    "imageUrl": "assets/artists/tommy-chapa-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "b. cody shields": {
    "aliases": [
      "B. Cody Shields",
      "B Cody Shields"
    ],
    "website": "https://thisishismusic.com/pages/about",
    "instagramProfile": "https://www.instagram.com/bcodyshields/",
    "spotifyProfile": "https://open.spotify.com/artist/4chyF3tNUYqQdgS0SQtOT6",
    "youtubeProfile": "https://www.youtube.com/@b.codyshields",
    "officialImageSource": "https://thisishismusic.com/pages/about",
    "imageUrl": "assets/artists/b-cody-shields-saved.jpg",
    "imagePosition": "center",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "santana rose": {
    "aliases": [
      "Santana Rose"
    ],
    "website": "https://www.youtube.com/@SantanaRoseMusic",
    "instagramProfile": "https://www.instagram.com/santanarose/",
    "spotifyProfile": "https://open.spotify.com/artist/0gV7fgKsqj3KAk1gF2HIbH",
    "youtubeProfile": "https://www.youtube.com/@SantanaRoseMusic",
    "officialImageSource": "https://www.youtube.com/@SantanaRoseMusic",
    "imageUrl": "assets/artists/santana-rose-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "dj winn": {
    "aliases": [
      "DJ Winn",
      "DJ WINN"
    ],
    "website": "https://poplme.co/djwinn/share",
    "instagramProfile": "https://www.instagram.com/djwinn/",
    "spotifyProfile": "https://open.spotify.com/artist/5lo8uBARuLLVmRDXYDx7eQ",
    "youtubeProfile": "https://www.youtube.com/@DJWINN",
    "officialImageSource": "https://www.instagram.com/djwinn/",
    "imageUrl": "assets/artists/dj-winn-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "redeemed": {
    "aliases": [
      "REDEEMED",
      "Redeemed Muzic"
    ],
    "website": "https://www.youtube.com/@redeemedmuzic",
    "instagramProfile": "https://www.instagram.com/redeemedmuzic33/",
    "spotifyProfile": "https://open.spotify.com/artist/240g9DqmeKizlyyCZtL22Y",
    "youtubeProfile": "https://www.youtube.com/@redeemedmuzic",
    "officialImageSource": "https://www.youtube.com/@redeemedmuzic",
    "imageUrl": "assets/artists/redeemed-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "rua young": {
    "aliases": [
      "Rua Young",
      "RUA YOUNG"
    ],
    "website": "https://www.ruayoung.com/",
    "instagramProfile": "https://www.instagram.com/ruayoung",
    "spotifyProfile": "https://open.spotify.com/artist/6i1jJEMjPbIki7mpvE0QQ1",
    "youtubeProfile": "https://www.youtube.com/@RUAYOUNG",
    "officialImageSource": "https://www.ruayoung.com/",
    "imageUrl": "assets/artists/rua-young-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "kurtis hoppie": {
    "aliases": [
      "Kurtis Hoppie"
    ],
    "website": "https://www.thekurtishoppie.com/",
    "instagramProfile": "https://www.instagram.com/thekurtishoppie/",
    "spotifyProfile": "https://open.spotify.com/artist/2eR1Z2cyHOS4gFgA2GbRl8",
    "youtubeProfile": "https://www.youtube.com/channel/UCIR10g1HVLaYF2vHuBa6u7A",
    "officialImageSource": "https://www.thekurtishoppie.com/",
    "imageUrl": "assets/artists/kurtis-hoppie-primary.jpg",
    "imagePosition": "50% 22%",
    "state": "ID",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "nu tone": {
    "aliases": [
      "Nu Tone",
      "NuTone"
    ],
    "website": "https://www.instagram.com/nutonemuzic/?hl=en",
    "instagramProfile": "https://www.instagram.com/nutonemuzic/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/4FWnJfV0P82pAx3nD0ZarA",
    "youtubeProfile": "https://www.youtube.com/@nutonevevo2074",
    "officialImageSource": "https://www.instagram.com/nutonemuzic/?hl=en",
    "imageUrl": "assets/artists/nu-tone-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "holy gabbana": {
    "aliases": [
      "Holy Gabbana"
    ],
    "website": "https://holygabbana.com/",
    "instagramProfile": "https://www.instagram.com/holygabbana/",
    "spotifyProfile": "https://open.spotify.com/artist/0FTHAY097uQnnn3D2egtZZ",
    "youtubeProfile": "https://www.youtube.com/channel/UCWC_nNYA2abh8744tp5JX1g",
    "officialImageSource": "https://holygabbana.com/",
    "imageUrl": "assets/artists/holy-gabbana-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "christopher syncere": {
    "aliases": [
      "Christopher Syncere"
    ],
    "website": "https://www.instagram.com/christophersyncere/",
    "instagramProfile": "https://www.instagram.com/christophersyncere/",
    "spotifyProfile": "https://open.spotify.com/artist/6oTjD6G08PuR7EjE0AjL5u",
    "youtubeProfile": "https://www.youtube.com/c/ChristopherSyncere",
    "officialImageSource": "https://www.instagram.com/christophersyncere/",
    "imageUrl": "assets/artists/christopher-syncere-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "k-see": {
    "aliases": [
      "K-SEE",
      "K SEE"
    ],
    "website": "https://www.instagram.com/kseemusic1/?hl=en",
    "instagramProfile": "https://www.instagram.com/kseemusic1/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/3Pa1wXxunsWmALJOnjbfbQ",
    "youtubeProfile": "https://www.youtube.com/@k-seemusic3177",
    "officialImageSource": "https://www.instagram.com/kseemusic1/?hl=en",
    "imageUrl": "assets/artists/k-see-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "gospel gangstaz": {
    "aliases": [
      "Gospel Gangstaz"
    ],
    "website": "https://en.wikipedia.org/wiki/Gospel_Gangstaz",
    "instagramProfile": "",
    "spotifyProfile": "https://open.spotify.com/artist/0XioBTfH5k3aCyS9AsbDbE",
    "youtubeProfile": "https://www.youtube.com/channel/UCFzDxXG9164E1B13A582j5Q",
    "officialImageSource": "https://open.spotify.com/artist/0XioBTfH5k3aCyS9AsbDbE",
    "imageUrl": "assets/artists/gospel-gangstaz-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "wuhsahbee": {
    "aliases": [
      "Wuhsahbee"
    ],
    "website": "https://www.instagram.com/wuhsahbee/",
    "instagramProfile": "https://www.instagram.com/wuhsahbee/",
    "spotifyProfile": "https://open.spotify.com/artist/6Xg1qxN1cKliOVzRLA4lDK",
    "youtubeProfile": "https://www.youtube.com/channel/UCxYy0QJZrz4JRq6Jn0MevBQ",
    "officialImageSource": "https://www.instagram.com/wuhsahbee/",
    "imageUrl": "assets/artists/wuhsahbee-saved.jpg",
    "imagePosition": "center",
    "state": "NY",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "kelo": {
    "aliases": [
      "Kelo"
    ],
    "website": "https://www.instagram.com/cutthecho/",
    "instagramProfile": "https://www.instagram.com/cutthecho/",
    "spotifyProfile": "https://open.spotify.com/artist/6j8t8rQzrAtRx5tYImodgd",
    "youtubeProfile": "https://www.youtube.com/channel/UCAvlfmD2aiqXxxknr-9VSVg",
    "officialImageSource": "https://www.instagram.com/cutthecho/",
    "imageUrl": "assets/artists/kelo-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "dkg kie": {
    "aliases": [
      "DKG Kie"
    ],
    "website": "https://www.dkgkiemerch.com/",
    "instagramProfile": "https://www.instagram.com/dkg.kie",
    "spotifyProfile": "https://open.spotify.com/artist/1eeYg6dFkaRT5GA0lsCVHA",
    "youtubeProfile": "https://www.youtube.com/@dkgkie",
    "officialImageSource": "https://www.instagram.com/dkg.kie",
    "imageUrl": "assets/artists/dkg-kie-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "braille": {
    "aliases": [
      "Braille"
    ],
    "website": "https://www.humblebeast.com/music/braille",
    "instagramProfile": "https://www.instagram.com/bryanbraille/",
    "spotifyProfile": "https://open.spotify.com/artist/6RYTz1tFNDF2qP0mwqEwDO",
    "youtubeProfile": "https://www.youtube.com/@bryanbraille",
    "officialImageSource": "https://www.humblebeast.com/music/braille",
    "imageUrl": "assets/artists/braille-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "canton jones": {
    "aliases": [
      "Canton Jones"
    ],
    "website": "https://www.instagram.com/thecantonjones/?hl=en",
    "instagramProfile": "https://www.instagram.com/thecantonjones/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/3nzEXHMRFWTw4zt3pVRv6V",
    "youtubeProfile": "https://www.youtube.com/@CantonJones1",
    "officialImageSource": "https://www.instagram.com/thecantonjones/?hl=en",
    "imageUrl": "assets/artists/canton-jones-saved.webp",
    "imagePosition": "center",
    "state": "GA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "jay-way": {
    "aliases": [
      "Jay-Way",
      "Jay Way"
    ],
    "website": "https://www.jaywaythealien.com/",
    "instagramProfile": "https://www.instagram.com/JayWayTheAlien",
    "spotifyProfile": "https://open.spotify.com/artist/1RDbE3dM2bNNSTh88R4MQ7",
    "youtubeProfile": "https://www.youtube.com/@JayWayTheAlien",
    "officialImageSource": "https://www.jaywaythealien.com/",
    "imageUrl": "assets/artists/jay-way-saved.webp",
    "imagePosition": "center",
    "state": "NH",
    "country": "NL",
    "sourceRegistryVerified": true
  },
  "stixx aka conejo": {
    "aliases": [
      "Stixx aka Conejo",
      "Stixx"
    ],
    "website": "https://linktr.ee/stixxwym",
    "instagramProfile": "https://www.instagram.com/stixxwym",
    "spotifyProfile": "https://open.spotify.com/artist/3khYLvZ6GmLlPMPlTfMTBr",
    "youtubeProfile": "https://www.youtube.com/@stixxwym/videos",
    "officialImageSource": "https://linktr.ee/stixxwym",
    "imageUrl": "assets/artists/stixx-aka-conejo-saved.webp",
    "imagePosition": "center",
    "state": "MI",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "ruslan": {
    "aliases": [
      "Ruslan",
      "Ruslan KD"
    ],
    "website": "https://www.instagram.com/ruslankd/?hl=en",
    "instagramProfile": "https://www.instagram.com/ruslankd/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/2GEXrCflKZ5S5ZHBM4LNcV",
    "youtubeProfile": "https://www.youtube.com/@RuslanKD/featured",
    "officialImageSource": "https://www.instagram.com/ruslankd/?hl=en",
    "imageUrl": "assets/artists/ruslan-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "j j l": {
    "aliases": [
      "J J L",
      "JJL"
    ],
    "website": "https://www.instagram.com/jjl_music/?hl=en",
    "instagramProfile": "https://www.instagram.com/jjl_music/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/5saP6cHfo2flMEQuAJITBS",
    "youtubeProfile": "https://music.youtube.com/channel/UC0vTVAlJijP9UvlEeezSmjw",
    "officialImageSource": "https://open.spotify.com/artist/5saP6cHfo2flMEQuAJITBS",
    "imageUrl": "assets/artists/j-j-l-saved.webp",
    "imagePosition": "center",
    "state": "MN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "priest jones": {
    "aliases": [
      "Priest Jones"
    ],
    "website": "https://www.instagram.com/priestjonesmn/",
    "instagramProfile": "https://www.instagram.com/priestjonesmn/",
    "spotifyProfile": "https://open.spotify.com/artist/6GZw5pNbFDBOr6h8ha48BX",
    "youtubeProfile": "https://www.youtube.com/channel/UCJ1QKIUrg93G-BJJ2cV-4fw",
    "officialImageSource": "https://open.spotify.com/artist/6GZw5pNbFDBOr6h8ha48BX",
    "imageUrl": "assets/artists/priest-jones-saved.webp",
    "imagePosition": "center",
    "state": "MN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "corincris": {
    "aliases": [
      "Corincris"
    ],
    "website": "https://www.cockybeliefproduction.com/",
    "instagramProfile": "https://www.instagram.com/corincris/",
    "spotifyProfile": "https://open.spotify.com/artist/3HPj0fTgMGByddrYrdNPLn",
    "youtubeProfile": "https://www.youtube.com/@corincris",
    "officialImageSource": "https://www.cockybeliefproduction.com/",
    "imageUrl": "assets/artists/corincris-saved.webp",
    "imagePosition": "center",
    "state": "MN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "f’rael": {
    "aliases": [
      "F’rael",
      "F'rael",
      "Frael"
    ],
    "website": "https://www.instagram.com/fraelmusic/",
    "instagramProfile": "https://www.instagram.com/fraelmusic/",
    "spotifyProfile": "https://open.spotify.com/artist/1bjGUP5zjge68RaUaBSPvW",
    "youtubeProfile": "https://www.youtube.com/channel/UCuvrJ4Mvi90DWdb9pg98rYw",
    "officialImageSource": "https://www.instagram.com/fraelmusic/",
    "imageUrl": "assets/artists/f-rael-saved.webp",
    "imagePosition": "center",
    "state": "MN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "sis n lil bro": {
    "aliases": [
      "Sis N Lil Bro",
      "Sis N' Lil Bro",
      "Sis N’ Lil Bro"
    ],
    "website": "https://www.instagram.com/wesisnlilbro/",
    "instagramProfile": "https://www.instagram.com/wesisnlilbro/",
    "spotifyProfile": "https://open.spotify.com/artist/1Ep8bP4kvEagicoKdAVU9P",
    "youtubeProfile": "https://www.youtube.com/channel/UCw4Y1XT0kIff0f3kmrs8tSw",
    "officialImageSource": "https://www.instagram.com/wesisnlilbro/",
    "imageUrl": "assets/artists/sis-n-lil-bro-saved.webp",
    "imagePosition": "center",
    "state": "MN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "kaboose": {
    "aliases": [
      "Kaboose"
    ],
    "website": "https://syntaxrecords.com/artist/kaboose/",
    "instagramProfile": "https://www.instagram.com/kaboose.hiphop/",
    "spotifyProfile": "https://open.spotify.com/artist/2zD5NNTrgXT3o2RVrRBvv1",
    "youtubeProfile": "https://music.youtube.com/channel/UCIWddYLDHGIGZJHQ_G46noQ",
    "officialImageSource": "https://open.spotify.com/artist/2zD5NNTrgXT3o2RVrRBvv1",
    "imageUrl": "assets/artists/kaboose-saved.webp",
    "imagePosition": "center",
    "state": "MN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "tru-serva": {
    "aliases": [
      "TRU-SERVA",
      "Tru-Serva",
      "Tru Serva"
    ],
    "website": "https://www.iamtruserva.com/",
    "instagramProfile": "https://www.instagram.com/truserva/",
    "spotifyProfile": "https://open.spotify.com/artist/3LzTEdiDZnEA721VqMYpdV",
    "youtubeProfile": "https://www.youtube.com/@truserva",
    "officialImageSource": "https://www.iamtruserva.com/",
    "imageUrl": "assets/artists/tru-serva-saved.webp",
    "imagePosition": "center",
    "state": "MN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "vvs big rock": {
    "aliases": [
      "VVS Big Rock"
    ],
    "website": "https://www.instagram.com/vvs_bigrock/",
    "instagramProfile": "https://www.instagram.com/vvs_bigrock/",
    "spotifyProfile": "https://open.spotify.com/artist/6it0bpgV8V5yuk2rnraE9M",
    "youtubeProfile": "https://www.youtube.com/channel/UCxhWF02oh4FyuAPVBt8GM7g",
    "officialImageSource": "https://www.instagram.com/vvs_bigrock/",
    "imageUrl": "assets/artists/vvs-big-rock-saved.jpg",
    "imagePosition": "center",
    "state": "WI",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "sway gttb": {
    "aliases": [
      "Sway GTTB",
      "Sway God Took The Burden"
    ],
    "website": "https://www.instagram.com/swaygodtooktheburden.wav/",
    "instagramProfile": "https://www.instagram.com/swaygodtooktheburden.wav/",
    "spotifyProfile": "https://open.spotify.com/artist/3b15IaMeDOJZggq75TNNo9",
    "youtubeProfile": "https://www.youtube.com/@SwayGTTBmusic",
    "officialImageSource": "https://www.instagram.com/swaygodtooktheburden.wav/",
    "imageUrl": "assets/artists/sway-gttb-official-2026-10-16.jpg",
    "imagePosition": "50% 40%",
    "state": "ND",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "kashh kade": {
    "aliases": [
      "Kashh Kade"
    ],
    "website": "https://www.instagram.com/kashhkade/",
    "instagramProfile": "https://www.instagram.com/kashhkade/",
    "spotifyProfile": "https://open.spotify.com/artist/029BjbYHANOxmuCPJM96dI",
    "youtubeProfile": "https://music.youtube.com/channel/UCtWViuucqKR9F_orE7COgJg",
    "officialImageSource": "https://open.spotify.com/artist/029BjbYHANOxmuCPJM96dI",
    "imageUrl": "assets/artists/kashh-kade-saved.webp",
    "imagePosition": "center",
    "state": "WI",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "ræl the artist": {
    "aliases": [
      "RÆL The Artist",
      "RAEL The Artist"
    ],
    "website": "https://www.instagram.com/raeltheartist/",
    "instagramProfile": "https://www.instagram.com/raeltheartist/",
    "spotifyProfile": "https://open.spotify.com/artist/72sxxRJ2zqNEvYeol2HnxG",
    "youtubeProfile": "https://www.youtube.com/channel/UCD1fVGfBT6eL5HrglzXxv_g",
    "officialImageSource": "https://www.instagram.com/raeltheartist/",
    "imageUrl": "assets/artists/r-l-the-artist-saved.jpg",
    "imagePosition": "center",
    "state": "WI",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "justchris": {
    "aliases": [
      "JustChris",
      "Just Chris"
    ],
    "website": "https://justchristheartist.com/",
    "instagramProfile": "https://www.instagram.com/theartist_just_chris/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/16LhY0I4oG7q889kRgNQrQ",
    "youtubeProfile": "https://www.youtube.com/channel/UCyPYU39mHibFDcDloaAVSXQ",
    "officialImageSource": "https://justchristheartist.com/",
    "imageUrl": "assets/artists/justchris-saved.webp",
    "imagePosition": "center",
    "state": "WI",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "stovetop": {
    "aliases": [
      "Stovetop"
    ],
    "website": "https://www.stovetop-music.com/",
    "instagramProfile": "https://www.instagram.com/the_stovetop",
    "spotifyProfile": "https://open.spotify.com/artist/77scLrsYfUOMsmq18ZtoCB",
    "youtubeProfile": "https://www.youtube.com/channel/UC1DIn6CtH_V3cRE9zC6Ozcg",
    "officialImageSource": "https://www.stovetop-music.com/",
    "imageUrl": "assets/artists/stovetop-saved.jpg",
    "imagePosition": "center",
    "state": "MN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "yumiya!": {
    "aliases": [
      "yumiya!",
      "yumiya"
    ],
    "website": "https://www.instagram.com/yayayumiya/?hl=en",
    "instagramProfile": "https://www.instagram.com/yayayumiya/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/1s4YH0vODE4nW0bREPt4GG",
    "youtubeProfile": "https://www.youtube.com/@yayayumiya",
    "officialImageSource": "https://www.instagram.com/yayayumiya/?hl=en",
    "imageUrl": "assets/artists/yumiya-primary.jpg",
    "imagePosition": "center",
    "state": "GA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "linga theboss": {
    "aliases": [
      "Linga TheBoss",
      "Linga The Boss"
    ],
    "website": "https://www.lingatheboss.com/",
    "instagramProfile": "https://www.instagram.com/lingatheboss/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/5jCTpUeZQ61zaoSYgYV2cY",
    "youtubeProfile": "https://www.youtube.com/channel/UCBXlPLlFhymj2JRsva5fpLg",
    "officialImageSource": "https://www.lingatheboss.com/",
    "imageUrl": "assets/artists/linga-theboss-saved.jpg",
    "imagePosition": "center",
    "state": "TN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "petrina delacey": {
    "aliases": [
      "Petrina DeLacey"
    ],
    "website": "https://www.instagram.com/petrinadelacey/?hl=en",
    "instagramProfile": "https://www.instagram.com/petrinadelacey/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/00iDXs6D2a9UZCtqnDMGnY",
    "youtubeProfile": "https://www.youtube.com/channel/UCj6WadEE7fr76voQd3TBqKg",
    "officialImageSource": "https://www.instagram.com/petrinadelacey/?hl=en",
    "imageUrl": "assets/artists/petrina-delacey-saved.webp",
    "imagePosition": "center",
    "state": "CA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "queen lee": {
    "aliases": [
      "Queen Lee"
    ],
    "website": "https://www.instagram.com/iamceoaaliyah/?hl=en",
    "instagramProfile": "https://www.instagram.com/iamceoaaliyah/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/0ESxKUSobqG0GkLrxg77XS",
    "youtubeProfile": "https://www.youtube.com/@IamQueenLee",
    "officialImageSource": "https://www.instagram.com/iamceoaaliyah/?hl=en",
    "imageUrl": "assets/artists/queen-lee-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "biancallove": {
    "aliases": [
      "Biancallove",
      "Bianca Love"
    ],
    "website": "https://biancallove.com/",
    "instagramProfile": "https://www.instagram.com/biancallove/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/590hZkpFHGkCc4iBpDKXrY",
    "youtubeProfile": "https://www.youtube.com/channel/UCnZnD0K3pRkpwhn-EY24WAg",
    "officialImageSource": "https://biancallove.com/",
    "imageUrl": "assets/artists/biancallove-saved.jpg",
    "imagePosition": "center",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "joz": {
    "aliases": [
      "Joz",
      "Southside Joz"
    ],
    "website": "https://linktr.ee/southsideJoz",
    "instagramProfile": "https://www.instagram.com/southsidejoz/",
    "spotifyProfile": "https://open.spotify.com/artist/298PjvlXBVauDcpCjrl257",
    "youtubeProfile": "https://www.youtube.com/@SouthsideJoz",
    "officialImageSource": "https://open.spotify.com/artist/298PjvlXBVauDcpCjrl257",
    "imageUrl": "assets/artists/joz-spotify-primary.jpg",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "g.e.s.": {
    "aliases": [
      "G.E.S.",
      "G.E.S",
      "GES"
    ],
    "website": "https://www.instagram.com/gesmusicc/reels/",
    "instagramProfile": "https://www.instagram.com/gesmusicc/reels/",
    "spotifyProfile": "https://open.spotify.com/artist/1r0gAOldNSTyidXhWLDHTF",
    "youtubeProfile": "https://www.youtube.com/@gesmusiccc",
    "officialImageSource": "https://www.instagram.com/gesmusicc/reels/",
    "imageUrl": "assets/artists/g-e-s-voyagela-portrait.jpg",
    "imagePosition": "55% 25%",
    "sourceRegistryVerified": true
  },
  "yasmine jinelle": {
    "aliases": [
      "Yasmine Jinelle"
    ],
    "website": "https://www.instagram.com/yasminejinelle/",
    "instagramProfile": "https://www.instagram.com/yasminejinelle/",
    "spotifyProfile": "https://open.spotify.com/artist/3OCiWnwCNh7AzwVfKBai2i",
    "youtubeProfile": "https://music.youtube.com/channel/UCw3I0TR2c2xpB2TifYZPY2w",
    "officialImageSource": "https://www.instagram.com/yasminejinelle/",
    "imageUrl": "assets/artists/yasmine-jinelle-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "lyric the geenyus": {
    "aliases": [
      "Lyric The Geenyus"
    ],
    "website": "https://www.instagram.com/lyricthegeenyus/",
    "instagramProfile": "https://www.instagram.com/lyricthegeenyus/",
    "spotifyProfile": "https://open.spotify.com/artist/6Fo6hgETL8pUsJb4hoQhwv",
    "youtubeProfile": "https://www.youtube.com/channel/UCVopgdRdnJRERs14HHBwb9w",
    "officialImageSource": "https://www.instagram.com/lyricthegeenyus/",
    "imageUrl": "assets/artists/lyric-the-geenyus-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "afeni": {
    "aliases": [
      "Afeni"
    ],
    "website": "https://www.instagram.com/afenifrl/",
    "instagramProfile": "https://www.instagram.com/afenifrl/",
    "spotifyProfile": "https://open.spotify.com/artist/3x6BDfLBgSZo72lry8q2CL",
    "youtubeProfile": "https://www.youtube.com/channel/UC7ijuNEvB9WHgYsDcGtnGhw",
    "officialImageSource": "https://www.instagram.com/afenifrl/",
    "imageUrl": "assets/artists/afeni-official-2026-10-16.jpg",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "alexus snow": {
    "aliases": [
      "Alexus Snow"
    ],
    "website": "https://www.instagram.com/lifeofalexussnow/",
    "instagramProfile": "https://www.instagram.com/lifeofalexussnow/",
    "spotifyProfile": "https://open.spotify.com/artist/2XXLCJp5BnNxYmqxUA8gMV",
    "youtubeProfile": "https://www.youtube.com/channel/UCXAoqYA_PGKl0qLifTmijeg",
    "officialImageSource": "https://www.instagram.com/lifeofalexussnow/",
    "imageUrl": "assets/artists/alexus-snow-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "neisha glow": {
    "aliases": [
      "Neisha Glow"
    ],
    "website": "https://www.instagram.com/neishaglow/",
    "instagramProfile": "https://www.instagram.com/neishaglow/",
    "spotifyProfile": "https://open.spotify.com/artist/4VwM177wgcyEEDgKuuAhDz",
    "youtubeProfile": "https://www.youtube.com/@neishaglow/videos",
    "officialImageSource": "https://www.instagram.com/neishaglow/",
    "imageUrl": "assets/artists/neisha-glow-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "deonte hall": {
    "aliases": [
      "Deonte Hall"
    ],
    "website": "https://www.instagram.com/deontehall100",
    "instagramProfile": "https://www.instagram.com/deontehall100",
    "spotifyProfile": "https://open.spotify.com/artist/1o4z5bdBNIeJZGIHeseIhf",
    "youtubeProfile": "https://www.youtube.com/@deontehallofficial",
    "officialImageSource": "https://deontehall.com/index.php/about-deonte/",
    "imageUrl": "assets/artists/deonte-hall-saved.webp",
    "imagePosition": "center",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "alex jean": {
    "aliases": [
      "Alex Jean"
    ],
    "website": "https://alienzalive.com/artist/alex-jean/",
    "instagramProfile": "https://www.instagram.com/meaningalex/",
    "spotifyProfile": "https://open.spotify.com/artist/5qSM9F3Ei58tG08tXrJjSi",
    "youtubeProfile": "https://www.youtube.com/@Meaningalex",
    "officialImageSource": "https://alienzalive.com/artist/alex-jean/",
    "imageUrl": "assets/artists/alex-jean-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "gio.": {
    "aliases": [
      "gio.",
      "gio"
    ],
    "website": "https://www.wassupgio.com/",
    "instagramProfile": "https://www.instagram.com/wassupgio/",
    "spotifyProfile": "https://open.spotify.com/artist/5GevjOibFX6uwZ1mTYfhbn",
    "youtubeProfile": "https://www.youtube.com/channel/UCQm0f2MItHBDSLJ0GL4OaqA",
    "officialImageSource": "https://www.wassupgio.com/",
    "imageUrl": "assets/artists/gio-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "torey d'shaun": {
    "aliases": [
      "Torey D'Shaun",
      "Torey D'Shawn"
    ],
    "website": "https://toreydshaun.com/",
    "instagramProfile": "https://www.instagram.com/toreydshaun/",
    "spotifyProfile": "https://open.spotify.com/artist/78DvQP3rczGqfgEiLfFnCD",
    "youtubeProfile": "https://www.youtube.com/@toreydshaun",
    "officialImageSource": "https://toreydshaun.com/",
    "imageUrl": "assets/artists/torey-d-shaun-saved.jpg",
    "imagePosition": "center",
    "state": "IL",
    "country": "US",
    "label": "Reflection Music Group",
    "sourceRegistryVerified": true
  },
  "grits": {
    "aliases": [
      "GRITS",
      "Grits"
    ],
    "website": "https://www.instagram.com/officialgrits/",
    "instagramProfile": "https://www.instagram.com/officialgrits/",
    "spotifyProfile": "https://open.spotify.com/artist/6aUgzC0cMh0StjV7LyFEDr",
    "youtubeProfile": "https://music.youtube.com/@OfficialGRITS7",
    "officialImageSource": "https://www.instagram.com/officialgrits/",
    "imageUrl": "assets/artists/grits-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "nf": {
    "aliases": [
      "NF",
      "NF Real Music"
    ],
    "website": "https://www.nfrealmusic.com/",
    "instagramProfile": "https://www.instagram.com/nfrealmusic",
    "spotifyProfile": "https://open.spotify.com/artist/6fOMl44jA4Sp5b9PpYCkzz",
    "youtubeProfile": "https://www.youtube.com/channel/UCoRR6OLuIZ2-5VxtnQIaN2w",
    "officialImageSource": "https://www.nfrealmusic.com/",
    "imageUrl": "assets/artists/nf-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "nic d": {
    "aliases": [
      "Nic D",
      "NicD"
    ],
    "website": "https://www.instagram.com/iamnicd/?hl=en",
    "instagramProfile": "https://www.instagram.com/iamnicd/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/1XlLhtgJjC4ROQZilBZAvw",
    "youtubeProfile": "https://www.youtube.com/@iamnicd",
    "officialImageSource": "https://www.instagram.com/iamnicd/",
    "imageUrl": "assets/artists/nic-d-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "manafest": {
    "aliases": [
      "Manafest"
    ],
    "website": "https://manafest.com/",
    "instagramProfile": "https://www.instagram.com/manafest/",
    "spotifyProfile": "https://open.spotify.com/artist/4uOFEWy9mIcvQbr03IbPcL",
    "youtubeProfile": "https://www.youtube.com/@Manafest",
    "officialImageSource": "https://www.manafest.com/go",
    "imageUrl": "assets/artists/manafest-saved.jpg",
    "imagePosition": "center",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "pastor mike jr.": {
    "aliases": [
      "Pastor Mike Jr.",
      "Pastor Mike Jr",
      "PMJ"
    ],
    "website": "https://pastormikejr.com/",
    "instagramProfile": "https://www.instagram.com/pastormikejr",
    "spotifyProfile": "https://open.spotify.com/artist/1aNtFg4D7HdF8jOppyKpUS",
    "youtubeProfile": "https://www.youtube.com/channel/UCFS_59ybiLbrsZQ4tmghriQ",
    "officialImageSource": "https://pastormikejr.com/",
    "imageUrl": "assets/artists/pastor-mike-jr-saved.webp",
    "imagePosition": "center",
    "state": "AL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "nesk only": {
    "aliases": [
      "Nesk Only",
      "NESK ONLY"
    ],
    "website": "https://www.instagram.com/neskonly/?hl=en",
    "instagramProfile": "https://www.instagram.com/neskonly/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/4cR4F4mNehTHO2ut89kN00",
    "youtubeProfile": "https://www.youtube.com/@neskonly",
    "officialImageSource": "https://www.instagram.com/neskonly/",
    "imageUrl": "assets/artists/nesk-only-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "futuristic": {
    "aliases": [
      "Futuristic"
    ],
    "website": "https://futuristic.set.bio/",
    "instagramProfile": "https://www.instagram.com/onlyfuturistic",
    "spotifyProfile": "https://open.spotify.com/artist/5Z5jUyiNvFaqp0EVyLNf0p",
    "youtubeProfile": "https://www.youtube.com/channel/UCsHn-BXIByTjQaIf5CnZItw",
    "officialImageSource": "https://futuristic.set.bio/",
    "imageUrl": "assets/artists/futuristic-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "sondae": {
    "aliases": [
      "Sondae"
    ],
    "website": "https://www.instagram.com/thesondae/?hl=en",
    "instagramProfile": "https://www.instagram.com/thesondae/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/2PCl4hx9Qds8sjcnoWUdqp",
    "youtubeProfile": "https://www.youtube.com/@Sondae",
    "officialImageSource": "https://www.instagram.com/thesondae/",
    "imageUrl": "assets/artists/sondae-saved.webp",
    "imagePosition": "center",
    "state": "ENG",
    "country": "GB",
    "sourceRegistryVerified": true
  },
  "dee-1": {
    "aliases": [
      "Dee-1",
      "Dee 1"
    ],
    "website": "https://www.dee1music.com/",
    "instagramProfile": "https://www.instagram.com/dee1music/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/5qEZVKHzNjB8k5tAT41Iox",
    "youtubeProfile": "https://www.youtube.com/user/dee1music",
    "officialImageSource": "https://www.dee1music.com/",
    "imageUrl": "assets/artists/dee-1-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "kieran the light": {
    "aliases": [
      "Kieran the Light"
    ],
    "website": "https://www.instagram.com/kieranthelight/?hl=en",
    "instagramProfile": "https://www.instagram.com/kieranthelight/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/7pDD4BBx6S42ZX513NQdp1",
    "youtubeProfile": "https://www.youtube.com/@KieranTheLightOfficial",
    "officialImageSource": "https://www.instagram.com/kieranthelight/",
    "imageUrl": "assets/artists/kieran-the-light-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "childlike cici": {
    "aliases": [
      "Childlike CiCi",
      "Childlike Cici"
    ],
    "website": "https://www.childlikecici.com/",
    "instagramProfile": "https://www.instagram.com/childlikecici",
    "spotifyProfile": "https://open.spotify.com/artist/1cgfDToH1viXSfFzd5WOz1",
    "youtubeProfile": "https://www.youtube.com/@childlikecici",
    "officialImageSource": "https://www.childlikecici.com/",
    "imageUrl": "assets/artists/childlike-cici-saved.webp",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "yung kriss": {
    "aliases": [
      "Yung Kriss"
    ],
    "website": "https://www.yungkriss.com/",
    "instagramProfile": "https://www.instagram.com/yungkriss",
    "spotifyProfile": "https://open.spotify.com/artist/3JCk8XWIBcpA10QeM5tkbP",
    "youtubeProfile": "https://www.youtube.com/@YungKriss",
    "officialImageSource": "https://www.yungkriss.com/",
    "imageUrl": "assets/artists/yung-kriss-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "eluzai": {
    "aliases": [
      "Eluzai"
    ],
    "website": "https://www.instagram.com/the_eluzai/?hl=en",
    "instagramProfile": "https://www.instagram.com/the_eluzai/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/2N0c1H0QXGAfZQHASg7ir4",
    "youtubeProfile": "https://www.youtube.com/@eluzai",
    "officialImageSource": "https://www.instagram.com/the_eluzai/",
    "imageUrl": "assets/artists/eluzai-saved.webp",
    "imagePosition": "center",
    "state": "PA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "tylerhateslife": {
    "aliases": [
      "tylerhateslife",
      "Tyler Hates Life"
    ],
    "website": "https://www.instagram.com/tylerhateslife/?hl=en",
    "instagramProfile": "https://www.instagram.com/tylerhateslife/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/4z85Glof8wylJsLi93ukHm",
    "youtubeProfile": "https://www.youtube.com/@tylerhateslife1225",
    "officialImageSource": "https://www.instagram.com/tylerhateslife/",
    "imageUrl": "assets/artists/tylerhateslife-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "gavin the hotrod": {
    "aliases": [
      "Gavin the HotRod",
      "Gavin The HotRod"
    ],
    "website": "https://www.instagram.com/gavinthehotrod/",
    "instagramProfile": "https://www.instagram.com/gavinthehotrod/",
    "spotifyProfile": "https://open.spotify.com/artist/4PRtvcfM2vKDdLFAyGUMP7",
    "youtubeProfile": "https://www.youtube.com/channel/UC1RVgR716WN7mlx_1nXfZIA",
    "officialImageSource": "https://www.instagram.com/gavinthehotrod/",
    "imageUrl": "assets/artists/gavin-the-hotrod-saved.jpg",
    "imagePosition": "center",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "s.b.g.": {
    "aliases": [
      "S.B.G.",
      "SBG"
    ],
    "website": "https://www.instagram.com/official_s.b.g/",
    "instagramProfile": "https://www.instagram.com/official_s.b.g/",
    "spotifyProfile": "https://open.spotify.com/artist/6pK1mujh4dbxSysAJGVRzU",
    "youtubeProfile": "https://www.youtube.com/@official_s.b.g",
    "officialImageSource": "https://www.instagram.com/official_s.b.g/",
    "imageUrl": "assets/artists/s-b-g-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "aha gazelle": {
    "aliases": [
      "Aha Gazelle"
    ],
    "website": "https://www.itsahaman.com/",
    "instagramProfile": "https://www.instagram.com/ahagazelle",
    "spotifyProfile": "https://open.spotify.com/artist/7suLW93RkuQKWb4WTI5F14",
    "youtubeProfile": "https://www.youtube.com/channel/UCyfn6btWx4tB2RZy2nh27hw",
    "officialImageSource": "https://www.itsahaman.com/",
    "imageUrl": "assets/artists/aha-gazelle-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "lanell grant": {
    "aliases": [
      "LaNell Grant",
      "Lanell Grant"
    ],
    "website": "https://www.lanellgrant.com/",
    "instagramProfile": "https://www.instagram.com/lanellgrant/",
    "spotifyProfile": "https://open.spotify.com/artist/5HEhEhQL9w4ofcJ9kURFNQ",
    "youtubeProfile": "https://www.youtube.com/channel/UCo2499xJPW6P5_DTIJOSGzQ",
    "officialImageSource": "https://www.instagram.com/lanellgrant/",
    "imageUrl": "assets/artists/lanell-grant-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "mogli the iceburg": {
    "aliases": [
      "Mogli the Iceburg",
      "Mogli The Iceburg"
    ],
    "website": "https://www.instagram.com/moglitheiceburg/?hl=en",
    "instagramProfile": "https://www.instagram.com/moglitheiceburg/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/1SZikSUx9fZ2cUFjrmM6Sy",
    "youtubeProfile": "https://www.youtube.com/@moglitheiceburgYT",
    "officialImageSource": "https://www.instagram.com/moglitheiceburg/",
    "imageUrl": "assets/artists/mogli-the-iceburg-saved.webp",
    "imagePosition": "center",
    "state": "TN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "emanueldaprophet": {
    "aliases": [
      "EmanuelDaProphet",
      "Emanuel Da Prophet"
    ],
    "website": "https://www.instagram.com/emanueldaprophet/?hl=en",
    "instagramProfile": "https://www.instagram.com/emanueldaprophet/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/5P0vV6Fw0YTdumAPZSkkuC",
    "youtubeProfile": "https://www.youtube.com/@Emanueldaprophet",
    "officialImageSource": "https://www.instagram.com/emanueldaprophet/",
    "imageUrl": "assets/artists/emanueldaprophet-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "reece lache'": {
    "aliases": [
      "Reece Lache'",
      "Reece Lache"
    ],
    "website": "https://reecelache.com/",
    "instagramProfile": "https://www.instagram.com/reecelache/",
    "spotifyProfile": "https://open.spotify.com/artist/4JM7nxReyQzeaaafLkhQYe",
    "youtubeProfile": "https://www.youtube.com/@reecelache",
    "officialImageSource": "https://reecelache.com/",
    "imageUrl": "assets/artists/reece-lache-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "datin": {
    "aliases": [
      "Datin"
    ],
    "website": "https://www.themenacemovement.com/datin/",
    "instagramProfile": "https://www.instagram.com/datin_tripled/",
    "spotifyProfile": "https://open.spotify.com/artist/2ZNeZlHauwGYZ9XADyjSL4",
    "youtubeProfile": "https://www.youtube.com/@MenaceMovement",
    "officialImageSource": "https://www.instagram.com/datin_tripled/",
    "imageUrl": "assets/artists/datin-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "aasha marie": {
    "aliases": [
      "Aasha Marie"
    ],
    "website": "https://www.aashamarie.com/",
    "instagramProfile": "https://www.instagram.com/aasha.marie/",
    "spotifyProfile": "https://open.spotify.com/artist/2vJp4tlU8SMa4L8Rqc7bPv",
    "youtubeProfile": "https://www.youtube.com/channel/UCVhvyWAwPMLLJO013XmxR0Q",
    "officialImageSource": "https://www.aashamarie.com/",
    "imageUrl": "assets/artists/aasha-marie-saved.webp",
    "imagePosition": "center",
    "state": "FL",
    "country": "US",
    "label": "Reflection Music Group",
    "sourceRegistryVerified": true
  },
  "dj mykael v": {
    "aliases": [
      "DJ Mykael V",
      "DJ Mykael V Super Set"
    ],
    "website": "https://www.mykaelv.com/",
    "instagramProfile": "https://www.instagram.com/djmykaelv",
    "spotifyProfile": "https://open.spotify.com/artist/2WLOBjz9WOZrJcbS2w93zt",
    "youtubeProfile": "https://www.youtube.com/channel/UCMyVefu0Bw781NptODKb1hg",
    "officialImageSource": "https://www.mykaelv.com/",
    "imageUrl": "assets/artists/dj-mykael-v-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "heesun lee": {
    "aliases": [
      "Heesun Lee"
    ],
    "website": "https://www.heesunlee.com/",
    "instagramProfile": "https://www.instagram.com/msheesunlee/",
    "spotifyProfile": "https://open.spotify.com/artist/6T86uN02MAjAayagSHKIpA",
    "youtubeProfile": "https://www.youtube.com/@heesunleemusic",
    "officialImageSource": "https://www.heesunlee.com/",
    "imageUrl": "assets/artists/heesun-lee-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "ryan trey": {
    "aliases": [
      "Ryan Trey"
    ],
    "website": "https://www.ryantrey.com/",
    "instagramProfile": "https://www.instagram.com/ryantrey/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/5YHM0i7v5TqqibZhS0YiuX",
    "youtubeProfile": "https://www.youtube.com/channel/UCRn4v23xA7Z9MVSY1ToU_DA",
    "officialImageSource": "https://www.instagram.com/ryantrey/",
    "imageUrl": "assets/artists/ryan-trey-saved.jpg",
    "imagePosition": "center",
    "state": "GA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "jered sanders": {
    "aliases": [
      "Jered Sanders"
    ],
    "website": "https://www.instagram.com/jeredsanders/?hl=en",
    "instagramProfile": "https://www.instagram.com/jeredsanders/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/4kjg5xFLFVfWJFus3mwV5e",
    "youtubeProfile": "https://www.youtube.com/user/jeredsandersmusic",
    "officialImageSource": "https://www.instagram.com/jeredsanders/",
    "imageUrl": "assets/artists/jered-sanders-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "toschii": {
    "aliases": [
      "Toschii"
    ],
    "website": "https://www.instagram.com/toschiiofficial/?hl=en",
    "instagramProfile": "https://www.instagram.com/toschiiofficial/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/6wSzNgiOUV0rPug9vMP3ze",
    "youtubeProfile": "https://music.youtube.com/@ToschiiMusic",
    "officialImageSource": "https://www.instagram.com/toschiiofficial/",
    "imageUrl": "assets/artists/toschii-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "eli montanna": {
    "aliases": [
      "Eli Montanna",
      "ELI MONTANNA"
    ],
    "website": "https://www.instagram.com/elimontanna/",
    "instagramProfile": "https://www.instagram.com/elimontanna/",
    "spotifyProfile": "https://open.spotify.com/artist/6ppWmncyPtRcMeuaX43GVJ",
    "youtubeProfile": "https://www.youtube.com/channel/UCx056Cz75a8ro65Uun3dhFQ",
    "officialImageSource": "https://www.instagram.com/elimontanna/",
    "imageUrl": "assets/artists/eli-montanna-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "jwoodz": {
    "aliases": [
      "JWoodz",
      "J Woodz",
      "JWOODZ",
      "JWoods"
    ],
    "website": "https://www.instagram.com/jwoodzmuzic/",
    "instagramProfile": "https://www.instagram.com/jwoodzmuzic/",
    "spotifyProfile": "https://open.spotify.com/artist/1euV2O9oyOrwbwOoakx45f",
    "youtubeProfile": "https://www.youtube.com/channel/UC05qM50ZPmHvEjr8Sae3t7A",
    "officialImageSource": "https://www.instagram.com/jwoodzmuzic/",
    "imageUrl": "assets/artists/jwoodz-saved.webp",
    "imagePosition": "center",
    "state": "TX",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "kaden jordan": {
    "aliases": [
      "Kaden Jordan"
    ],
    "website": "https://kadenjordan.com/en-usd",
    "instagramProfile": "https://www.instagram.com/kadenjordann",
    "spotifyProfile": "https://open.spotify.com/artist/0mbpzxELAS9luV27PUDEZH",
    "youtubeProfile": "https://www.youtube.com/channel/UCHhuDxHS1hkCnWh2izXYkfg",
    "officialImageSource": "https://kadenjordan.com/",
    "imageUrl": "assets/artists/kaden-jordan-saved.webp",
    "imagePosition": "center",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "jimmy rock": {
    "aliases": [
      "JIMMY ROCK",
      "Jimmy Rock"
    ],
    "website": "https://www.instagram.com/jimmyrock/",
    "instagramProfile": "https://www.instagram.com/jimmyrock/",
    "spotifyProfile": "https://open.spotify.com/artist/6YN7TGi4ZlsAy38fZVPvkN",
    "youtubeProfile": "https://www.youtube.com/channel/UCCLbaoGsC-0wnAvr0Q3OMdg",
    "officialImageSource": "https://www.instagram.com/jimmyrock/",
    "imageUrl": "assets/artists/jimmy-rock-instagram-profile.jpg",
    "imagePosition": "50% 25%",
    "state": "OH",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "cj emulous": {
    "aliases": [
      "CJ Emulous",
      "C.J. Emulous",
      "CJ Emulous GLO.",
      "CJ Emulous GLO"
    ],
    "website": "https://www.cjemulous.com/",
    "instagramProfile": "https://www.instagram.com/cjemulous",
    "spotifyProfile": "https://open.spotify.com/artist/5Jgv9sRXt4V3TwSU1H41eQ",
    "youtubeProfile": "https://www.youtube.com/user/HisImageM",
    "officialImageSource": "https://www.cjemulous.com/",
    "imageUrl": "assets/artists/cj-emulous-official-performance-oct10.jpeg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "nxtmike": {
    "aliases": [
      "NXTMIKE"
    ],
    "website": "https://www.nxtmike.com/",
    "instagramProfile": "https://www.instagram.com/NXTMIKE_",
    "spotifyProfile": "https://open.spotify.com/artist/2yMOYu5UEVMeoZmBczRR5g",
    "youtubeProfile": "https://www.youtube.com/NXTMIKE",
    "officialImageSource": "https://www.nxtmike.com/about",
    "imageUrl": "assets/artists/nxtmike-about.webp",
    "imagePosition": "50% 15%",
    "state": "NC",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "chvrch562": {
    "aliases": [
      "CHVRCH562"
    ],
    "website": "https://www.instagram.com/chvrch562/",
    "instagramProfile": "https://www.instagram.com/chvrch562/",
    "spotifyProfile": "https://open.spotify.com/artist/5kQpwGLE4RmDMsIPqJ4Y5i",
    "youtubeProfile": "https://www.youtube.com/channel/UCpOq5kyjcag3fOkfOjG8qxw",
    "officialImageSource": "https://www.instagram.com/chvrch562/",
    "imageUrl": "assets/artists/chvrch562-saved.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "mission": {
    "aliases": [
      "Mission"
    ],
    "website": "https://www.instagram.com/missionismusic/?hl=en",
    "instagramProfile": "https://www.instagram.com/missionismusic/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/02gxa3HE5O0zBKRjeDh6Ba",
    "youtubeProfile": "https://www.youtube.com/channel/UCBaU_Xh4fyokc-ckyCeYv3w",
    "officialImageSource": "https://www.instagram.com/missionismusic/?hl=en",
    "imageUrl": "assets/artists/mission-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "bigbreeze": {
    "aliases": [
      "BigBreeze",
      "Big Breeze"
    ],
    "website": "https://mokbpresents.com/artist/bigbreeze/",
    "instagramProfile": "https://www.instagram.com/_markelofficial/",
    "spotifyProfile": "https://open.spotify.com/artist/7wrWSJHfACjw7s7gYXOXTt",
    "youtubeProfile": "https://www.youtube.com/@TheOfficialMarkel",
    "officialImageSource": "https://open.spotify.com/artist/7wrWSJHfACjw7s7gYXOXTt",
    "imageUrl": "assets/artists/bigbreeze-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "c4 crotona": {
    "aliases": [
      "C4 Crotona"
    ],
    "website": "https://www.themenacemovement.com/c4-crotona/",
    "instagramProfile": "https://www.instagram.com/c4crotona_/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/1WlJORCWCG2F0TBI4sReri",
    "youtubeProfile": "https://www.youtube.com/@C4Crotona",
    "officialImageSource": "https://www.themenacemovement.com/c4-crotona/",
    "imageUrl": "assets/artists/c4-crotona-saved.webp",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "nathan davis jr.": {
    "aliases": [
      "Nathan Davis Jr.",
      "Nathan Davis Jr"
    ],
    "website": "https://www.iamndj.com/",
    "instagramProfile": "https://www.instagram.com/nathandavisjrndj",
    "spotifyProfile": "https://open.spotify.com/artist/24p0hSTqoxNsy89rKNrSDj",
    "youtubeProfile": "https://www.youtube.com/c/NathanDavisJr",
    "officialImageSource": "https://www.iamndj.com/",
    "imageUrl": "assets/artists/nathan-davis-jr-saved.webp",
    "imagePosition": "center",
    "state": "CA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "mayia": {
    "aliases": [
      "MAYIA",
      "Mayia"
    ],
    "website": "https://www.instagram.com/mayiawarren/?hl=en",
    "instagramProfile": "https://www.instagram.com/mayiawarren/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/6jwSYdglftKLb8vhvAfNag",
    "youtubeProfile": "https://www.youtube.com/@OFFICIALMAYIAWARREN",
    "officialImageSource": "https://www.instagram.com/mayiawarren/?hl=en",
    "imageUrl": "assets/artists/mayia-saved.webp",
    "imagePosition": "center",
    "state": "NC",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "trendsetter sense": {
    "aliases": [
      "Trendsetter Sense",
      "DJ Trendsetter Sense"
    ],
    "website": "https://www.instagram.com/trendsettersense/?hl=en",
    "instagramProfile": "https://www.instagram.com/trendsettersense/",
    "spotifyProfile": "https://open.spotify.com/artist/2zcu7rparMOCBU7ZaBMb4N",
    "youtubeProfile": "https://www.youtube.com/@TrendsetterSense/about",
    "officialImageSource": "https://www.instagram.com/trendsettersense/?hl=en",
    "imageUrl": "assets/artists/trendsetter-sense-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "monster tarver": {
    "aliases": [
      "Monster Tarver",
      "Tyrone Evans"
    ],
    "website": "https://www.themenacemovement.com/monster-tarver/",
    "instagramProfile": "https://www.instagram.com/monstertarver/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/2jsFUZcvMqEU9ay3BWHgAg",
    "youtubeProfile": "https://www.youtube.com/channel/UC8sHqu7bM_zfOK1dazpcOBw",
    "officialImageSource": "https://www.themenacemovement.com/monster-tarver/",
    "imageUrl": "assets/artists/monster-tarver-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "lul dreday": {
    "aliases": [
      "Lul DreDay",
      "Lul Dreday"
    ],
    "website": "https://www.instagram.com/luldreday/?hl=en",
    "instagramProfile": "https://www.instagram.com/luldreday/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/3iJk6wDUly0uF53bdlBfvT",
    "youtubeProfile": "https://www.youtube.com/channel/UC8Oiej_PXzv88c_M33KjBJg",
    "officialImageSource": "https://www.instagram.com/luldreday/?hl=en",
    "imageUrl": "assets/artists/lul-dreday-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "brinson": {
    "aliases": [
      "Brinson"
    ],
    "website": "https://godchaserz.com/",
    "instagramProfile": "https://www.instagram.com/godchaserz/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/2KuGCEmfjdATgtfBlmFMxS",
    "youtubeProfile": "https://www.youtube.com/user/BrinsonVEVO",
    "officialImageSource": "https://godchaserz.com/",
    "imageUrl": "assets/artists/brinson-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "alex zurdo": {
    "aliases": [
      "Alex Zurdo"
    ],
    "website": "https://www.alexzurdomusic.com/site/",
    "instagramProfile": "https://www.instagram.com/alexzurdomusic/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/0WI8OfWCRvK4nGHmKfFQmd",
    "youtubeProfile": "https://www.youtube.com/user/ALEXZURDOMUSIC",
    "officialImageSource": "https://www.alexzurdomusic.com/site/",
    "imageUrl": "assets/artists/alex-zurdo-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "key'ijah": {
    "aliases": [
      "Key'ijah"
    ],
    "website": "https://www.instagram.com/iamkeyijah/?hl=en",
    "instagramProfile": "https://www.instagram.com/iamkeyijah/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/5bLqm0pB0l0J5hRMXajA0S",
    "youtubeProfile": "https://www.youtube.com/@Official_Keyijah",
    "officialImageSource": "https://www.instagram.com/iamkeyijah/?hl=en",
    "imageUrl": "assets/artists/key-ijah-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "tha inspiration": {
    "aliases": [
      "Tha inspiration"
    ],
    "website": "https://www.instagram.com/tha.inspirati0n/",
    "instagramProfile": "https://www.instagram.com/tha.inspirati0n/",
    "spotifyProfile": "https://open.spotify.com/artist/1Jrih9sEoE7aI00lQ6dciO",
    "youtubeProfile": "https://www.youtube.com/@Thainspiration",
    "officialImageSource": "https://www.instagram.com/tha.inspirati0n/",
    "imageUrl": "assets/artists/tha-inspiration-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "nissi shalom": {
    "aliases": [
      "NISSI SHALOM"
    ],
    "website": "https://www.instagram.com/itsnissishalom/",
    "instagramProfile": "https://www.instagram.com/itsnissishalom/",
    "spotifyProfile": "https://open.spotify.com/artist/4WGlZzRh7PszMcCdPV80tj",
    "youtubeProfile": "https://www.youtube.com/@RighteousTM633",
    "officialImageSource": "https://www.instagram.com/itsnissishalom/",
    "imageUrl": "assets/artists/nissi-shalom-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "steveunordinary": {
    "aliases": [
      "SteveUnordinary"
    ],
    "website": "https://www.instagram.com/steveunordinary/?hl=en",
    "instagramProfile": "https://www.instagram.com/steveunordinary/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/3EcMKVigl7YMEeDmWGcezy",
    "youtubeProfile": "https://www.youtube.com/c/SteveOrdinary/videos",
    "officialImageSource": "https://www.instagram.com/steveunordinary/?hl=en",
    "imageUrl": "assets/artists/steveunordinary-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "jj chosen": {
    "aliases": [
      "JJ Chosen"
    ],
    "website": "https://www.instagram.com/jjchosenofficial/",
    "instagramProfile": "https://www.instagram.com/jjchosenofficial/",
    "spotifyProfile": "https://open.spotify.com/artist/62xS59NTx0ruEKAvlQshqB",
    "youtubeProfile": "https://www.youtube.com/channel/UCqTS2tmNKlvu8YNbX_7vGuQ",
    "officialImageSource": "https://www.instagram.com/jjchosenofficial/",
    "imageUrl": "assets/artists/jj-chosen-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "generation recovery": {
    "aliases": [
      "Generation Recovery"
    ],
    "website": "https://www.instagram.com/generationrecoverymusic/?hl=en",
    "instagramProfile": "https://www.instagram.com/generationrecoverymusic/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/3S5xX5qyLz6rHm9iobW1jS",
    "youtubeProfile": "",
    "officialImageSource": "https://www.instagram.com/generationrecoverymusic/?hl=en",
    "imageUrl": "assets/artists/generation-recovery-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "ifeargod": {
    "aliases": [
      "IFearGod"
    ],
    "website": "https://www.instagram.com/ifeargod3/",
    "instagramProfile": "https://www.instagram.com/ifeargod3/",
    "spotifyProfile": "https://open.spotify.com/artist/2UVyRB0Sb8BJQeuK3lmziU",
    "youtubeProfile": "https://www.youtube.com/channel/UC0WGs4a9ylf2cIlefObDZKw",
    "officialImageSource": "https://www.instagram.com/ifeargod3/",
    "imageUrl": "assets/artists/ifeargod-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "hy chu": {
    "aliases": [
      "Hy Chu"
    ],
    "website": "https://www.instagram.com/therealhychu/",
    "instagramProfile": "https://www.instagram.com/therealhychu/",
    "spotifyProfile": "https://open.spotify.com/artist/0dwtjZ8Egrjgf2Nf9DlaZk",
    "youtubeProfile": "https://www.youtube.com/channel/UC0GMYFL2ubouuGSxnmBTg8Q",
    "officialImageSource": "https://www.instagram.com/therealhychu/",
    "imageUrl": "assets/artists/hy-chu-saved.webp",
    "imagePosition": "center",
    "state": "CA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "vennisay": {
    "aliases": [
      "Vennisay"
    ],
    "website": "https://www.instagram.com/vennisay/?hl=en",
    "instagramProfile": "https://www.instagram.com/vennisay/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/47fuPz0K0cyruPcpXiBo2W",
    "youtubeProfile": "https://www.youtube.com/channel/UCRi6WTcaC__0ZWq_d2xJ_qw",
    "officialImageSource": "https://www.instagram.com/vennisay/?hl=en",
    "imageUrl": "assets/artists/vennisay-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "scarlito jr.": {
    "aliases": [
      "Scarlito Jr.",
      "Scarlito Jr"
    ],
    "website": "https://www.instagram.com/scarlitojr/",
    "instagramProfile": "https://www.instagram.com/scarlitojr/",
    "spotifyProfile": "https://open.spotify.com/artist/46UmMAKrHKTvwKAV5mrNsi",
    "youtubeProfile": "https://music.youtube.com/channel/UCSt6mc5-My-19YkXmMKhgFw",
    "officialImageSource": "https://www.instagram.com/scarlitojr/",
    "imageUrl": "assets/artists/scarlito-jr-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "j reborn": {
    "aliases": [
      "J Reborn"
    ],
    "website": "https://www.instagram.com/jreborn_official/",
    "instagramProfile": "https://www.instagram.com/jreborn_official/",
    "spotifyProfile": "https://open.spotify.com/artist/6qDQ0Rnp9bj86ZcsI4UkEX",
    "youtubeProfile": "https://www.youtube.com/channel/UCa2iewWs6MlV092uo0zulfQ",
    "officialImageSource": "https://www.instagram.com/jreborn_official/",
    "imageUrl": "assets/artists/j-reborn-saved.webp",
    "imagePosition": "center",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "dre skywalker": {
    "aliases": [
      "Dre Skywalker"
    ],
    "website": "https://www.instagram.com/dreskywalkerofficial/",
    "instagramProfile": "https://www.instagram.com/dreskywalkerofficial/",
    "spotifyProfile": "https://open.spotify.com/artist/6qE9NgK1b0kDnGUnGVh4zS",
    "youtubeProfile": "https://www.youtube.com/@Dre.Skywalker",
    "officialImageSource": "https://www.instagram.com/dreskywalkerofficial/",
    "imageUrl": "assets/artists/dre-skywalker-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "gabriel katon": {
    "aliases": [
      "Gabriel Katon"
    ],
    "website": "https://www.instagram.com/gabriel.katon/",
    "instagramProfile": "https://www.instagram.com/gabriel.katon/",
    "spotifyProfile": "https://open.spotify.com/artist/5G1xrscxyvpYHX72E108iW",
    "youtubeProfile": "https://www.youtube.com/channel/UCytJ0RS91XUJf4wYrmt3prQ",
    "officialImageSource": "https://www.instagram.com/gabriel.katon/",
    "imageUrl": "assets/artists/gabriel-katon-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "red tips": {
    "aliases": [
      "Red Tips"
    ],
    "website": "https://redtips.world/",
    "instagramProfile": "https://www.instagram.com/redtips.music/",
    "spotifyProfile": "https://open.spotify.com/artist/0e6JPJ634Hw3I95aKMEaD7",
    "youtubeProfile": "https://www.youtube.com/channel/UC1q_9w95T3eprZwAFTXyrUg",
    "officialImageSource": "https://www.instagram.com/redtips.music/",
    "imageUrl": "assets/artists/red-tips-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "dell mac": {
    "aliases": [
      "Dell Mac"
    ],
    "website": "https://www.instagram.com/dellmac301/?hl=en",
    "instagramProfile": "https://www.instagram.com/dellmac301/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/1EswPCHgI3tydeJlDVMEFl",
    "youtubeProfile": "https://www.youtube.com/channel/UClRb8RvKMxpM7rFlsd6P8RQ",
    "officialImageSource": "https://www.instagram.com/dellmac301/?hl=en",
    "imageUrl": "assets/artists/dell-mac-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "tommy royale": {
    "aliases": [
      "Tommy Royale"
    ],
    "website": "https://www.instagram.com/iamtommyroyale/?hl=en",
    "instagramProfile": "https://www.instagram.com/iamtommyroyale/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/0gqbW7Uf6BAWiAh5C6jlPs",
    "youtubeProfile": "https://music.youtube.com/channel/UC3CXVdZvDlK4HZtyuav26LQ",
    "officialImageSource": "https://www.instagram.com/iamtommyroyale/?hl=en",
    "imageUrl": "assets/artists/tommy-royale-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "ty brasel": {
    "aliases": [
      "Ty Brasel"
    ],
    "website": "https://youngtyman.com/",
    "instagramProfile": "https://www.instagram.com/Ty_Brasel",
    "spotifyProfile": "https://open.spotify.com/artist/419NjKezGEJOVPtiymCp2p",
    "youtubeProfile": "https://www.youtube.com/c/TyBrasel/about",
    "officialImageSource": "https://www.instagram.com/Ty_Brasel",
    "imageUrl": "assets/artists/ty-brasel-official-portrait-2026-10-13.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "j. monty": {
    "aliases": [
      "J. Monty",
      "J Monty"
    ],
    "website": "https://www.instagram.com/jmontystudios/?hl=en",
    "instagramProfile": "https://www.instagram.com/jmontystudios/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/65qv2AiHO3xVWAs4SCKx4O",
    "youtubeProfile": "https://www.youtube.com/@JMontystudios",
    "officialImageSource": "https://www.instagram.com/jmontystudios/?hl=en",
    "imageUrl": "assets/artists/j-monty-saved.webp",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "180mindset": {
    "aliases": [
      "180MINDSET",
      "180Mindset",
      "180 Mindset"
    ],
    "website": "https://linktr.ee/180mindsetmusic",
    "instagramProfile": "https://www.instagram.com/180mindset_/",
    "spotifyProfile": "https://open.spotify.com/artist/5TXulgcmXEBOWsKfTgkHIK",
    "youtubeProfile": "https://www.youtube.com/channel/UC4lBjJla_Acc-DFbKLXLvDQ?app=desktop",
    "officialImageSource": "https://open.spotify.com/artist/5TXulgcmXEBOWsKfTgkHIK",
    "imageUrl": "assets/artists/180mindset-primary.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "n!x": {
    "aliases": [
      "N!X"
    ],
    "website": "https://www.instagram.com/nixfromthe301/?hl=en",
    "instagramProfile": "https://www.instagram.com/nixfromthe301/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/5Lm6f1hGukpsGFbS2K5hKn",
    "youtubeProfile": "https://www.youtube.com/@Nixfromthe301",
    "officialImageSource": "https://open.spotify.com/artist/5Lm6f1hGukpsGFbS2K5hKn",
    "imageUrl": "assets/artists/n-x-spotify.jpg",
    "imagePosition": "50% 25%",
    "sourceRegistryVerified": true
  },
  "d riddick": {
    "aliases": [
      "D Riddick",
      "D. Riddick"
    ],
    "website": "https://linktr.ee/DRIDDICK",
    "instagramProfile": "https://www.instagram.com/driddickmusic/",
    "spotifyProfile": "https://open.spotify.com/artist/0Q6VFs5LFRjY42zvUmYRVx",
    "youtubeProfile": "https://www.youtube.com/channel/UCGp2WyPotoQRT0L58cM-j1A",
    "officialImageSource": "https://open.spotify.com/artist/0Q6VFs5LFRjY42zvUmYRVx",
    "imageUrl": "assets/artists/d-riddick-spotify.jpg",
    "imagePosition": "50% 25%",
    "sourceRegistryVerified": true
  },
  "howard langford": {
    "aliases": [
      "Howard Langford"
    ],
    "website": "https://www.instagram.com/howard_langfordiii/",
    "instagramProfile": "https://www.instagram.com/howard_langfordiii/",
    "spotifyProfile": "https://open.spotify.com/artist/6mpv6UPxnAAOGbp5JmMHbY",
    "youtubeProfile": "https://www.youtube.com/@howardlangfordmusic",
    "officialImageSource": "https://open.spotify.com/artist/6mpv6UPxnAAOGbp5JmMHbY",
    "imageUrl": "assets/artists/howard-langford-spotify.jpg",
    "imagePosition": "50% 25%",
    "sourceRegistryVerified": true
  },
  "lj the messenger": {
    "aliases": [
      "Lj the Messenger"
    ],
    "website": "https://www.instagram.com/ljthemessenger/",
    "instagramProfile": "https://www.instagram.com/ljthemessenger/",
    "spotifyProfile": "https://open.spotify.com/artist/1wxZ1Mv6pAQbaqh30Nq6hB",
    "youtubeProfile": "https://www.youtube.com/@ljthemessenger",
    "officialImageSource": "https://open.spotify.com/artist/1wxZ1Mv6pAQbaqh30Nq6hB",
    "imageUrl": "assets/artists/lj-the-messenger-spotify.jpg",
    "imagePosition": "50% 25%",
    "state": "WI",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "deon": {
    "aliases": [
      "DEON"
    ],
    "website": "https://www.instagram.com/wayofdeon/?hl=en",
    "instagramProfile": "https://www.instagram.com/wayofdeon/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/4kt0dkHxgthY7GMdG4G5dh",
    "youtubeProfile": "https://www.youtube.com/channel/UC7syo-HdRcOJ-2EdT0HMKVg",
    "officialImageSource": "https://open.spotify.com/artist/4kt0dkHxgthY7GMdG4G5dh",
    "imageUrl": "assets/artists/deon-spotify.jpg",
    "imagePosition": "50% 25%",
    "sourceRegistryVerified": true
  },
  "man of faith": {
    "aliases": [
      "Man Of FAITH"
    ],
    "website": "https://www.manoffaithmusic.com/home",
    "instagramProfile": "https://www.instagram.com/realmanoffaith",
    "spotifyProfile": "https://open.spotify.com/artist/1N0uKYpKssjI5qrebCKMPo",
    "youtubeProfile": "https://www.youtube.com/channel/UChxkZuakN_vF7zTuo7BN2Uw",
    "officialImageSource": "https://open.spotify.com/artist/1N0uKYpKssjI5qrebCKMPo",
    "imageUrl": "assets/artists/man-of-faith-primary.jpg",
    "imagePosition": "50% 0%",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "bobby real montgomery": {
    "aliases": [
      "Bobby Real Montgomery"
    ],
    "website": "https://www.n1m.com/bobbyrealmontgomery",
    "instagramProfile": "https://www.instagram.com/bobbyrealmontgomery/",
    "spotifyProfile": "https://open.spotify.com/artist/35u7n4Uh12dckKc6CbDYzR",
    "youtubeProfile": "https://www.youtube.com/@bobbyrealmontgomery",
    "officialImageSource": "assets/artists/bobby-real-montgomery-artist-supplied.png",
    "imageUrl": "assets/artists/bobby-real-montgomery-artist-supplied.png",
    "imagePosition": "50% 0%",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "dj promote": {
    "aliases": [
      "DJ Promote"
    ],
    "website": "https://www.instagram.com/djpromote/",
    "instagramProfile": "https://www.instagram.com/djpromote/",
    "spotifyProfile": "https://open.spotify.com/artist/1Uj1FslyKX0hOI9jM4ITDJ",
    "youtubeProfile": "https://www.youtube.com/djpromote",
    "officialImageSource": "https://www.instagram.com/djpromote/p/Caqy1SesDBK/",
    "imageUrl": "assets/artists/dj-promote-primary.jpg",
    "imagePosition": "50% 35%",
    "state": "TX",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "eli williams": {
    "aliases": [
      "Eli Williams",
      "DJ Eli Williams"
    ],
    "website": "https://www.instagram.com/eliwilliamssss/",
    "instagramProfile": "https://www.instagram.com/eliwilliamssss/",
    "spotifyProfile": "https://open.spotify.com/artist/6cpRgzScOKkKse4SlMd97y",
    "youtubeProfile": "https://www.youtube.com/channel/UCfJc87Y4aHptUDMGrwxZNkg",
    "officialImageSource": "https://www.instagram.com/eliwilliamssss/p/Ddj51oflvyO/",
    "imageUrl": "assets/artists/dj-eli-williams-primary.jpg",
    "imagePosition": "50% 20%",
    "sourceRegistryVerified": true
  },
  "jbthapreacher": {
    "aliases": [
      "JBthaPreacher",
      "JBthePreacher",
      "JB Tha Preacher",
      "JB the Preacher"
    ],
    "website": "https://www.instagram.com/jbthapreacher/?hl=en",
    "instagramProfile": "https://www.instagram.com/jbthapreacher/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/6ShMmu8ZCu6MUoJfui5YK6",
    "youtubeProfile": "https://music.youtube.com/channel/UCgA6yMDyea-g30NpEgB_tkg",
    "officialImageSource": "https://open.spotify.com/artist/6ShMmu8ZCu6MUoJfui5YK6",
    "imageUrl": "assets/artists/jbthapreacher-primary.jpg",
    "imagePosition": "50% 20%",
    "state": "CA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "heiressirami": {
    "aliases": [
      "HeiressIrami",
      "Heiress Irami"
    ],
    "website": "https://linktr.ee/heiressirami?ltsid=99850e3d-fa84-43c4-96fc-d4db3d4e3f45",
    "instagramProfile": "https://www.instagram.com/itsheiressirami/",
    "spotifyProfile": "https://open.spotify.com/artist/5kq0WAm6kDMOKtF499g0eg",
    "youtubeProfile": "https://www.youtube.com/@ItsHeiressirami",
    "officialImageSource": "assets/artists/heiressirami-owner-supplied.png",
    "imageUrl": "assets/artists/heiressirami-owner-supplied.png",
    "imagePosition": "50% 35%",
    "state": "VA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "giovani": {
    "aliases": [
      "GIOVANI",
      "Giovani Santiago"
    ],
    "website": "https://www.instagram.com/giovani.music/",
    "instagramProfile": "https://www.instagram.com/giovani.music/",
    "spotifyProfile": "https://open.spotify.com/artist/24ChasRK4LlBoGdhRvSCRG",
    "youtubeProfile": "https://www.youtube.com/@giovanimusic",
    "officialImageSource": "https://i.scdn.co/image/ab6761670000ecd462ecb68de69b8e7cd581bf91",
    "imageUrl": "assets/artists/giovani-primary.jpg",
    "imagePosition": "45% 40%",
    "sourceRegistryVerified": true
  },
  "aftrthght": {
    "aliases": [
      "aftrthght"
    ],
    "website": "https://www.instagram.com/aftrthght/",
    "instagramProfile": "https://www.instagram.com/aftrthght/",
    "spotifyProfile": "https://open.spotify.com/artist/0m4Lfr9tvsHyYOUWhsbSKY",
    "youtubeProfile": "https://www.youtube.com/channel/UC-DgRUfLZdZKE24F0bMDgog",
    "officialImageSource": "https://www.instagram.com/aftrthght/p/DbWrsRYuOqd/",
    "imageUrl": "assets/artists/aftrthght-instagram-portrait.jpg",
    "imagePosition": "50% 55%",
    "sourceRegistryVerified": true
  },
  "rio 24k": {
    "aliases": [
      "Rio 24k"
    ],
    "website": "https://www.instagram.com/rio_24k/",
    "instagramProfile": "https://www.instagram.com/rio_24k/",
    "spotifyProfile": "https://open.spotify.com/artist/6VLGDCGey64ClZ2qsWusGv",
    "youtubeProfile": "https://www.youtube.com/channel/UCy-zFguTOr3gYc5-6gywM2A",
    "officialImageSource": "https://www.instagram.com/rio_24k/",
    "imageUrl": "assets/artists/rio-24k-approved-oct2.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "christrebel": {
    "aliases": [
      "christrebel"
    ],
    "website": "https://www.instagram.com/christrebel/",
    "instagramProfile": "https://www.instagram.com/christrebel/",
    "spotifyProfile": "https://open.spotify.com/artist/3DRD5UjpSvCHkYvNj8PYuS",
    "youtubeProfile": "https://www.youtube.com/@christrebel",
    "officialImageSource": "https://www.instagram.com/christrebel/",
    "imageUrl": "assets/artists/christrebel-approved-oct2.png",
    "imagePosition": "50% 0%",
    "state": "NJ",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "daeshawn forrest": {
    "aliases": [
      "DaeShawn Forrest",
      "Daeshawn Forrest"
    ],
    "website": "https://www.instagram.com/daeshawnforrest/",
    "instagramProfile": "https://www.instagram.com/daeshawnforrest/",
    "spotifyProfile": "https://open.spotify.com/artist/2XdyspU05FgF3PTKuJ7UBK",
    "youtubeProfile": "https://www.youtube.com/@DaeShawnForrest",
    "officialImageSource": "https://www.instagram.com/daeshawnforrest/",
    "imageUrl": "assets/artists/daeshawn-forrest-approved-oct2.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "kevi morse": {
    "aliases": [
      "Kevi Morse"
    ],
    "website": "https://www.instagram.com/iamkevimorse/",
    "instagramProfile": "https://www.instagram.com/iamkevimorse/",
    "spotifyProfile": "https://open.spotify.com/artist/5SdVvihy2l8X53RTh3uW0l",
    "youtubeProfile": "https://www.youtube.com/@KeviMorse",
    "officialImageSource": "https://www.instagram.com/iamkevimorse/",
    "imageUrl": "assets/artists/kevi-morse-approved-oct2.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "jamil": {
    "aliases": [
      "Jamil"
    ],
    "website": "https://linktr.ee/jamilofficial",
    "instagramProfile": "https://www.instagram.com/jamilofficial/reels/",
    "spotifyProfile": "https://open.spotify.com/artist/4JDmvmyrWfrOVik0WkuoSu",
    "youtubeProfile": "https://www.youtube.com/@jamilofficialmusic",
    "officialImageSource": "https://linktr.ee/jamilofficial?utm_source=ig&utm_medium=social&utm_content=link_in_bio&fbclid=PAZXh0bgNhZW0DMTAwAHBkb2YCc3J0YwZhcHBfaWQPOTM2NjE5NzQzMzkyNDU5AAGnSSIuTJzcuDcu0gUrgT7bkRrUTydrhDQKWu9ZkizlPim2puv6P3Q1QG8C-MU_aem_h3k6MBUaAPf4j1LhwVrhRw",
    "imageUrl": "assets/artists/jamil-approved-oct2.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "zenwi": {
    "aliases": [
      "Zenwi"
    ],
    "website": "https://www.instagram.com/zenwiofficial/",
    "instagramProfile": "https://www.instagram.com/zenwiofficial/",
    "spotifyProfile": "https://open.spotify.com/artist/4Kna9Cbz08tcCg6wPU0umo",
    "youtubeProfile": "https://www.youtube.com/@Zenwiofficial",
    "officialImageSource": "https://www.instagram.com/zenwiofficial/",
    "imageUrl": "assets/artists/zenwi-approved-oct2.jpg",
    "imagePosition": "50% 25%",
    "state": "FL",
    "country": "US",
    "label": "Zyatid Records",
    "sourceRegistryVerified": true
  },
  "jaylxn": {
    "aliases": [
      "JAYLXN",
      "Jaylxn",
      "Jaylxn; JAYLXN"
    ],
    "website": "https://linktr.ee/jaylxn7",
    "instagramProfile": "https://www.instagram.com/jaylxn.7/",
    "spotifyProfile": "https://open.spotify.com/artist/3KtSyUubWkv2gpAHQhrrig",
    "youtubeProfile": "https://www.youtube.com/channel/UCRUlW4aTIVlV_BK4R7UDNCw",
    "officialImageSource": "https://www.instagram.com/jaylxn.7/",
    "imageUrl": "assets/artists/jaylxn-approved-oct2.jpg",
    "imagePosition": "50% 30%",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "nehemiah": {
    "aliases": [
      "Nehemiah",
      "its_nehe02",
      "Nehemiah; its_nehe02"
    ],
    "website": "https://linktr.ee/nehemiah02",
    "instagramProfile": "https://www.instagram.com/its_nehe02/",
    "spotifyProfile": "https://open.spotify.com/artist/7fdG0HcxQczr1nxVlX4BYj",
    "youtubeProfile": "https://music.youtube.com/channel/UCHnQofOxuVcQuq-gyhzO3Tw",
    "officialImageSource": "https://www.instagram.com/its_nehe02/",
    "imageUrl": "assets/artists/nehemiah-approved-oct2.jpg",
    "imagePosition": "50% 20%",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "wiff.p": {
    "aliases": [
      "Wiff.P",
      "Wiff Paul",
      "Wiff.P; Wiff Paul"
    ],
    "website": "https://www.instagram.com/wiff.p/",
    "instagramProfile": "https://www.instagram.com/wiff.p/",
    "spotifyProfile": "https://open.spotify.com/artist/1YgeYoQhwplwgLQj0gpogs",
    "youtubeProfile": "https://www.youtube.com/channel/UCHqUPmNbIMp_CKMWnZPWmwQ",
    "officialImageSource": "https://www.instagram.com/crownless_kingz/p/CnvVQOzMIej/",
    "imageUrl": "assets/artists/wiff-p-live-performance.webp",
    "imagePosition": "50% 0%",
    "label": "Crownless Kingz",
    "sourceRegistryVerified": true
  },
  "dondrae": {
    "aliases": [
      "Dondrae",
      "HypeGodDrae",
      "Dondrae; HypeGodDrae"
    ],
    "website": "https://hyperfollow.com/dondrae",
    "instagramProfile": "https://www.instagram.com/iamdondrae/",
    "spotifyProfile": "https://open.spotify.com/artist/2AVqUkF20rb8UuA4J6jEaz",
    "youtubeProfile": "https://www.youtube.com/@dondrae7791",
    "officialImageSource": "https://www.instagram.com/iamdondrae/",
    "imageUrl": "assets/artists/dondrae-approved-oct2.jpg",
    "imagePosition": "50% 25%",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "h.u.r.t.": {
    "aliases": [
      "H.U.R.T.",
      "HURT",
      "HURT RPH",
      "H.U.R.T.; HURT; HURT RPH"
    ],
    "website": "https://linktr.ee/hurt_rph",
    "instagramProfile": "https://www.instagram.com/hurt_rph/",
    "spotifyProfile": "https://open.spotify.com/artist/1mOPjLn8di3tMig4uO4Fgq",
    "youtubeProfile": "https://www.youtube.com/c/RPHEXPERIENCE",
    "officialImageSource": "https://www.instagram.com/hurt_rph/",
    "imageUrl": "assets/artists/h-u-r-t-approved-oct2.jpg",
    "imagePosition": "50% 30%",
    "label": "RPH",
    "sourceRegistryVerified": true
  },
  "kenny jenkins": {
    "aliases": [
      "Kenny Jenkins",
      "Malaki The Messenger",
      "Jesus Junki3",
      "Kenny Jenkins; Malaki The Messenger; Jesus Junki3"
    ],
    "website": "https://www.jesusjunki3movement.org/",
    "instagramProfile": "https://www.instagram.com/jesusjunki3_mtm/",
    "spotifyProfile": "https://open.spotify.com/artist/0jsCVNpeQcIkpAZjDIFhOC",
    "youtubeProfile": "https://www.youtube.com/@Kenny_Jenkins/playlists",
    "officialImageSource": "https://www.instagram.com/jesusjunki3_mtm/",
    "imageUrl": "assets/artists/kenny-jenkins-approved-oct2.jpg",
    "imagePosition": "50% 20%",
    "label": "Jesus Junki3 Movement",
    "sourceRegistryVerified": true
  },
  "xerogangg": {
    "aliases": [
      "Xerogangg",
      "XeroGangg",
      "Xerogangg; XeroGangg"
    ],
    "website": "https://www.xerogangg.com/",
    "instagramProfile": "https://www.instagram.com/xerogangg/",
    "spotifyProfile": "https://open.spotify.com/artist/1sq5xsce5ii8YhcTdaWWRw",
    "youtubeProfile": "https://www.youtube.com/channel/UCt80G2WMW5iNgU_ID8So05g",
    "officialImageSource": "https://www.instagram.com/xerogangg/",
    "imageUrl": "assets/artists/xerogangg-approved-oct2.jpg",
    "imagePosition": "50% 15%",
    "sourceRegistryVerified": true
  },
  "dontae": {
    "aliases": [
      "Dontae",
      "HogMob Dontae",
      "Dontae Ralston",
      "Dontae; HogMob Dontae; Dontae Ralston"
    ],
    "website": "https://linktr.ee/hogmob_dontae",
    "instagramProfile": "https://www.instagram.com/hogmob_dontae/",
    "spotifyProfile": "https://open.spotify.com/artist/70AObzxCT4x5E2JotLVZKF",
    "youtubeProfile": "https://www.youtube.com/playlist?list=PLM2fwrC5RrszW42dkY6tUOi6AKMSor3UZ",
    "officialImageSource": "https://www.instagram.com/hogmob_dontae/",
    "imageUrl": "assets/artists/dontae-approved-oct2.jpg",
    "imagePosition": "50% 30%",
    "state": "CA",
    "label": "HOGMOB Ministries",
    "sourceRegistryVerified": true
  },
  "mikeysochristian": {
    "aliases": [
      "MikeySoChristian",
      "Mikey So Christian",
      "MikeySoChristian; Mikey So Christian"
    ],
    "website": "https://linktr.ee/mikeysochristian",
    "instagramProfile": "https://www.instagram.com/mikeysochristian/",
    "spotifyProfile": "https://open.spotify.com/artist/006WEcVc11G2pFBmuNAjLU",
    "youtubeProfile": "https://www.youtube.com/@MikeySoChristian",
    "officialImageSource": "https://www.instagram.com/mikeysochristian/",
    "imageUrl": "assets/artists/mikeysochristian-approved-oct2.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "arize": {
    "aliases": [
      "Arize",
      "Arize209",
      "Alex Lisea",
      "Arize; Arize209; Alex Lisea"
    ],
    "website": "https://linktr.ee/arize209",
    "instagramProfile": "https://www.instagram.com/arize209/",
    "spotifyProfile": "https://open.spotify.com/artist/3HAB7efekWyjbapGBloqg9",
    "youtubeProfile": "https://www.youtube.com/user/RizeNShineRecords",
    "officialImageSource": "https://www.instagram.com/arize209/",
    "imageUrl": "assets/artists/arize-approved-oct2.jpg",
    "imagePosition": "50% 30%",
    "state": "CA",
    "country": "US",
    "label": "Rize N Shine",
    "sourceRegistryVerified": true
  },
  "drew ava": {
    "aliases": [
      "Drew Ava",
      "DrewAva",
      "Drew Ava; DrewAva"
    ],
    "website": "https://linktr.ee/Drewava",
    "instagramProfile": "https://www.instagram.com/officialdrewava/",
    "spotifyProfile": "https://open.spotify.com/artist/1kuocA53e2MltklnSFSiGR",
    "youtubeProfile": "https://www.youtube.com/c/DrewAva",
    "officialImageSource": "https://www.instagram.com/officialdrewava/",
    "imageUrl": "assets/artists/drew-ava-approved-oct2.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "mike servin": {
    "aliases": [
      "Mike Servin"
    ],
    "website": "https://mikeservin.com/",
    "instagramProfile": "https://www.instagram.com/servinmike20/",
    "spotifyProfile": "https://open.spotify.com/artist/11pxA7iRT74yfvdJPbUym8",
    "youtubeProfile": "https://www.youtube.com/@ServinMike20",
    "officialImageSource": "https://www.instagram.com/servinmike20/",
    "imageUrl": "assets/artists/mike-servin-approved-oct2.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "kg santiago": {
    "aliases": [
      "KG Santiago",
      "K.G. Santiago",
      "KG Santiago; K.G. Santiago"
    ],
    "website": "https://open.spotify.com/artist/1lHtwwAfyruKIskYFkIZ0T",
    "instagramProfile": "",
    "spotifyProfile": "https://open.spotify.com/artist/1lHtwwAfyruKIskYFkIZ0T",
    "youtubeProfile": "https://www.youtube.com/channel/UCQH15gaajVwKtOSxq1EEKMQ",
    "officialImageSource": "https://open.spotify.com/artist/1lHtwwAfyruKIskYFkIZ0T",
    "imageUrl": "assets/artists/kg-santiago-approved-oct2.png",
    "imagePosition": "100% 45%",
    "label": "KMF / God First Muzic",
    "sourceRegistryVerified": true
  },
  "da young disciples": {
    "aliases": [
      "Da Young Disciples",
      "DaYoungDisciples",
      "Da Young Disciples; DaYoungDisciples"
    ],
    "website": "https://linktr.ee/dayoungdisciples",
    "instagramProfile": "https://www.instagram.com/da_young_disciples/",
    "spotifyProfile": "https://open.spotify.com/artist/4YoQDM4ZScfTxngKQUS7SV",
    "youtubeProfile": "https://www.youtube.com/@dayoungdisciples",
    "officialImageSource": "https://www.instagram.com/da_young_disciples/",
    "imageUrl": "assets/artists/da-young-disciples-approved-oct2.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "b-wade sbg": {
    "aliases": [
      "B-Wade SBG",
      "B Wade SBG",
      "Bobby Wade Sr.",
      "B-Wade SBG; B Wade SBG; Bobby Wade Sr."
    ],
    "website": "https://www.instagram.com/b.wade_sbg_music/",
    "instagramProfile": "https://www.instagram.com/b.wade_sbg_music/",
    "spotifyProfile": "https://open.spotify.com/artist/7dCWCRBrs0KKv90NHuo1n9",
    "youtubeProfile": "https://www.youtube.com/channel/UCEh_A-AMAN6CJLfdfYl5zhA",
    "officialImageSource": "https://www.instagram.com/b.wade_sbg_music/",
    "imageUrl": "assets/artists/b-wade-sbg-approved-oct2.jpg",
    "imagePosition": "50% 0%",
    "label": "Resurrection Records",
    "sourceRegistryVerified": true
  },
  "big rev.": {
    "aliases": [
      "Big Rev.",
      "Big Rev",
      "John Michael Blount",
      "Big Rev.; Big Rev; John Michael Blount"
    ],
    "website": "https://niyacrims21.wixsite.com/bigrevnsonministry",
    "instagramProfile": "https://www.instagram.com/bigrev0723/",
    "spotifyProfile": "https://open.spotify.com/artist/0TxHiR55tyx1SDAk9x5PKu",
    "youtubeProfile": "https://www.youtube.com/@bigrev.1464",
    "officialImageSource": "https://www.instagram.com/bigrev0723/",
    "imageUrl": "assets/artists/big-rev-approved-oct2.jpg",
    "imagePosition": "50% 30%",
    "label": "Resurrection Records",
    "sourceRegistryVerified": true
  },
  "l.o.g.": {
    "aliases": [
      "L.O.G.",
      "LOG918",
      "Logan Scott",
      "L.O.G.; LOG918; Logan Scott"
    ],
    "website": "https://www.instagram.com/l.o.g.918/",
    "instagramProfile": "https://www.instagram.com/l.o.g.918/",
    "spotifyProfile": "",
    "youtubeProfile": "https://www.youtube.com/@LOG918",
    "officialImageSource": "https://www.instagram.com/l.o.g.918/",
    "imageUrl": "assets/artists/l-o-g-approved-oct2.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "ktmoney": {
    "aliases": [
      "KTMoney",
      "KT Money"
    ],
    "website": "https://linktr.ee/ktmoneyofficial",
    "instagramProfile": "https://www.instagram.com/ktmoneyofficial/",
    "spotifyProfile": "https://open.spotify.com/artist/6o1yNU7w2XTwdBnmpqZYlF",
    "youtubeProfile": "https://www.youtube.com/@ktmoneyofficial",
    "officialImageSource": "https://www.instagram.com/ktmoneyofficial/",
    "imageUrl": "assets/artists/kt-money-approved-oct2.jpg",
    "imagePosition": "50% 20%",
    "sourceRegistryVerified": true
  },
  "a.i. the anomaly": {
    "aliases": [
      "A.I. The Anomaly",
      "AI The Anomaly"
    ],
    "website": "https://www.aitheanomaly.com/",
    "instagramProfile": "https://www.instagram.com/aitheanomaly/",
    "spotifyProfile": "https://open.spotify.com/artist/6HvphSwjzZrs93AEtL2ZIm",
    "youtubeProfile": "https://www.youtube.com/channel/UCoRopeFhNhRbocpiXV0hqyw",
    "officialImageSource": "https://www.instagram.com/aitheanomaly/",
    "imageUrl": "assets/artists/a-i-the-anomaly-verified-oct3.jpg",
    "imagePosition": "50% 80%",
    "state": "NY",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "selah the corner": {
    "aliases": [
      "Selah the Corner"
    ],
    "website": "https://www.instagram.com/iamthacorner/",
    "instagramProfile": "https://www.instagram.com/iamthacorner/",
    "spotifyProfile": "https://open.spotify.com/artist/5RGpSLDa24rgCKsKIiGuwn",
    "youtubeProfile": "",
    "officialImageSource": "https://www.instagram.com/iamthacorner/",
    "imageUrl": "assets/artists/selah-the-corner-verified-oct3.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "bumps inf": {
    "aliases": [
      "Bumps INF",
      "Bumps Inf"
    ],
    "website": "https://linktr.ee/Bumpsinf",
    "instagramProfile": "https://www.instagram.com/bumpsinf/",
    "spotifyProfile": "https://open.spotify.com/artist/0kbnFIVENMVtl0VBSwdysP",
    "youtubeProfile": "https://youtube.com/user/MsBumpsinf",
    "officialImageSource": "https://www.instagram.com/bumpsinf/",
    "imageUrl": "assets/artists/bumps-inf-verified-oct3.jpg",
    "imagePosition": "50% 28%",
    "sourceRegistryVerified": true
  },
  "young bro": {
    "aliases": [
      "Young Bro",
      "Young Bro 356"
    ],
    "website": "https://linktr.ee/youngbro",
    "instagramProfile": "https://www.instagram.com/youngbro356/",
    "spotifyProfile": "https://open.spotify.com/artist/1fZhopeuReQRdzwwJ8leIQ",
    "youtubeProfile": "https://www.youtube.com/youngbro",
    "officialImageSource": "https://www.instagram.com/youngbro356/",
    "imageUrl": "assets/artists/young-bro-verified-oct3.jpg",
    "imagePosition": "50% 18%",
    "sourceRegistryVerified": true
  },
  "kj-52": {
    "aliases": [
      "KJ-52",
      "KJ52",
      "KJ 52"
    ],
    "website": "https://www.kj52.com",
    "instagramProfile": "https://www.instagram.com/kj52instagram/",
    "spotifyProfile": "https://open.spotify.com/artist/0kSHocNBxQeP9pr25l1scP",
    "youtubeProfile": "https://www.youtube.com/channel/UC2IaDmgY_Jfq_JYTzHLQZlQ",
    "officialImageSource": "https://www.instagram.com/kj52instagram/",
    "imageUrl": "assets/artists/kj-52-verified-oct3.jpg",
    "imagePosition": "70% center",
    "sourceRegistryVerified": true
  },
  "eshon burgundy": {
    "aliases": [
      "Eshon Burgundy"
    ],
    "website": "https://linktr.ee/eshonbombay",
    "instagramProfile": "https://www.instagram.com/eshonburgundy/",
    "spotifyProfile": "https://open.spotify.com/artist/25VsRrXJg8wvvMSSVwmp8E",
    "youtubeProfile": "https://www.youtube.com/channel/UCAN1_L-yvQTLl-DAcxrZCPA",
    "officialImageSource": "https://www.instagram.com/eshonburgundy/",
    "imageUrl": "assets/artists/eshon-burgundy-verified-oct3.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "sho baraka": {
    "aliases": [
      "Sho Baraka"
    ],
    "website": "https://www.shobaraka.com",
    "instagramProfile": "https://www.instagram.com/amishobaraka/",
    "spotifyProfile": "https://open.spotify.com/artist/3dpswct31rsudWf8ZASWZe",
    "youtubeProfile": "https://www.youtube.com/shobarakashow",
    "officialImageSource": "https://www.instagram.com/amishobaraka/",
    "imageUrl": "assets/artists/sho-baraka-verified-oct3.jpg",
    "imagePosition": "center",
    "state": "GA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "shai linne": {
    "aliases": [
      "Shai Linne"
    ],
    "website": "https://linktr.ee/shailinne",
    "instagramProfile": "https://www.instagram.com/shailinne/",
    "spotifyProfile": "https://open.spotify.com/artist/5IOZCSuYRrid1baINgoKIQ",
    "youtubeProfile": "https://www.youtube.com/channel/UC2nhpzxan_LZWRAJ9KSjbNw",
    "officialImageSource": "https://www.instagram.com/shailinne/",
    "imageUrl": "assets/artists/shai-linne-verified-oct3.jpg",
    "imagePosition": "center",
    "state": "TX",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "thi'sl": {
    "aliases": [
      "Thi'sl",
      "Thizl"
    ],
    "website": "https://www.instagram.com/thisl/",
    "instagramProfile": "https://www.instagram.com/thisl/",
    "spotifyProfile": "https://open.spotify.com/artist/1Q45nhioxaxZTDjR0iaMWp",
    "youtubeProfile": "https://www.youtube.com/channel/UChqRQXhfwRHcv2YrGdiSxfw",
    "officialImageSource": "https://www.instagram.com/thisl/",
    "imageUrl": "assets/artists/thi-sl-verified-oct3.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "swoope": {
    "aliases": [
      "Swoope"
    ],
    "website": "https://www.instagram.com/mrswoope/",
    "instagramProfile": "https://www.instagram.com/mrswoope/",
    "spotifyProfile": "https://open.spotify.com/artist/78ZdtwvDD5zTElro6EGkcU",
    "youtubeProfile": "https://www.youtube.com/mrswoope",
    "officialImageSource": "https://www.instagram.com/mrswoope/",
    "imageUrl": "assets/artists/swoope-verified-oct3.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "george.rose": {
    "aliases": [
      "George.Rose",
      "George Rose"
    ],
    "website": "https://linktr.ee/george.rose.music",
    "instagramProfile": "https://www.instagram.com/george.rose.music/",
    "spotifyProfile": "https://open.spotify.com/artist/7AJE27ja4FObVGxuaC5mLr",
    "youtubeProfile": "https://www.youtube.com/@George.Rose.Music.",
    "officialImageSource": "https://www.instagram.com/george.rose.music/",
    "imageUrl": "assets/artists/george-rose-verified-oct3.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "xay hill": {
    "aliases": [
      "Xay Hill"
    ],
    "website": "https://linktr.ee/Xayhill",
    "instagramProfile": "https://www.instagram.com/_xayhill/",
    "spotifyProfile": "https://open.spotify.com/artist/6e7kIHb5oTfOJY5IzLyzR6",
    "youtubeProfile": "https://youtube.com/channel/UCH-Wq1UCu81QmF7QiXr0wOw",
    "officialImageSource": "https://www.instagram.com/_xayhill/",
    "imageUrl": "assets/artists/xay-hill-verified-oct3.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "r-swift": {
    "aliases": [
      "R-Swift",
      "R Swift"
    ],
    "website": "https://linktr.ee/officialrswift",
    "instagramProfile": "https://www.instagram.com/officialrswift/",
    "spotifyProfile": "https://open.spotify.com/artist/7gZ8kNeMcOD0Fm4b9xyOLX",
    "youtubeProfile": "https://music.youtube.com/channel/UCcjWPJgS54QtkFzGcoSlvdA",
    "officialImageSource": "https://www.instagram.com/officialrswift/",
    "imageUrl": "assets/artists/r-swift-verified-oct3.jpg",
    "imagePosition": "center",
    "sourceRegistryVerified": true
  },
  "not klyde": {
    "aliases": [
      "Not Klyde"
    ],
    "website": "https://www.instagram.com/notklyde/",
    "instagramProfile": "https://www.instagram.com/notklyde/",
    "spotifyProfile": "https://open.spotify.com/artist/052Mwr5vCyfzG81pUr19Kw",
    "youtubeProfile": "https://www.youtube.com/channel/UCh0k4s0fHQ5reL4kcJrqNNQ",
    "officialImageSource": "https://www.instagram.com/notklyde/reel/DduULqLySN-/",
    "imageUrl": "assets/artists/not-klyde-red-hair-instagram-oct7.jpg",
    "imagePosition": "50% 32%",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "404 chew": {
    "aliases": [
      "404 Chew"
    ],
    "website": "https://linktr.ee/chew404",
    "instagramProfile": "https://www.instagram.com/404.chew/",
    "spotifyProfile": "https://open.spotify.com/artist/2JBd00q6CqrSTCUhHvRLKZ",
    "youtubeProfile": "https://youtube.com/@chew990",
    "officialImageSource": "https://youtube.com/@chew990",
    "imageUrl": "assets/artists/404-chew-approved-oct3.jpg",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "bill b.": {
    "aliases": [
      "Bill B."
    ],
    "website": "https://linktr.ee/BillB",
    "instagramProfile": "https://www.instagram.com/revbillb/",
    "spotifyProfile": "https://open.spotify.com/artist/5JVL64s0ciD2Q3y9PQ0vQr",
    "youtubeProfile": "https://youtube.com/channel/UC6tofIyVXMC2DRT2UtVYgZA",
    "officialImageSource": "https://open.spotify.com/artist/5JVL64s0ciD2Q3y9PQ0vQr",
    "imageUrl": "assets/artists/bill-b-approved-oct3.jpg",
    "imagePosition": "50% 20%",
    "state": "TX",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "g3rm 43": {
    "aliases": [
      "G3rm 43",
      "Germ 43"
    ],
    "website": "https://www.instagram.com/g3rm_43/",
    "instagramProfile": "https://www.instagram.com/g3rm_43/",
    "spotifyProfile": "https://open.spotify.com/artist/6gNVFFfulzlq8a2dozyazB",
    "youtubeProfile": "https://www.youtube.com/channel/UCjVcqPQNy6h7F1qMKFR_Wtw",
    "officialImageSource": "https://open.spotify.com/artist/6gNVFFfulzlq8a2dozyazB",
    "imageUrl": "assets/artists/g3rm-43-approved-oct3.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "ginōskō": {
    "aliases": [
      "GiNŌSKŌ",
      "Ginosko"
    ],
    "website": "https://www.instagram.com/ginoskotmu/",
    "instagramProfile": "https://www.instagram.com/ginoskotmu/",
    "spotifyProfile": "https://open.spotify.com/artist/09HCa0qbD9LBBWnThqkzek",
    "youtubeProfile": "https://www.youtube.com/channel/UCKqI2S46qdkP6MC54VZgWeg",
    "officialImageSource": "https://open.spotify.com/artist/09HCa0qbD9LBBWnThqkzek",
    "imageUrl": "assets/artists/gin-sk-approved-oct3.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "i.a.n.": {
    "aliases": [
      "I.A.N.",
      "IAN"
    ],
    "website": "https://www.instagram.com/iamnew.ian/",
    "instagramProfile": "https://www.instagram.com/iamnew.ian/",
    "spotifyProfile": "https://open.spotify.com/artist/1GjxoJRaYmaCJpLnE54Bgm",
    "youtubeProfile": "https://www.youtube.com/channel/UCO9wwxxLLneylDvfy5qoTUA",
    "officialImageSource": "https://open.spotify.com/artist/1GjxoJRaYmaCJpLnE54Bgm",
    "imageUrl": "assets/artists/i-a-n-approved-oct3.jpg",
    "imagePosition": "50% 45%",
    "sourceRegistryVerified": true
  },
  "idego": {
    "aliases": [
      "IDEGO"
    ],
    "website": "https://sc.lnk.to/IDEGO",
    "instagramProfile": "https://www.instagram.com/theidego/",
    "spotifyProfile": "https://open.spotify.com/artist/0SOCaAojYo3R05ZYfzHENe",
    "youtubeProfile": "https://www.youtube.com/@theidego",
    "officialImageSource": "https://open.spotify.com/artist/0SOCaAojYo3R05ZYfzHENe",
    "imageUrl": "assets/artists/idego-approved-oct3.jpg",
    "imagePosition": "50% 20%",
    "state": "TN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "megan tossi": {
    "aliases": [
      "Megan Tossi"
    ],
    "website": "https://linktr.ee/MeganTossi",
    "instagramProfile": "https://www.instagram.com/megantossi/",
    "spotifyProfile": "https://open.spotify.com/artist/0HIS9IUNYWbIZi9vaqSerc",
    "youtubeProfile": "https://www.youtube.com/channel/UCwmZlx-ZHVL3yAB1-E4hBUA",
    "officialImageSource": "https://www.youtube.com/channel/UCwmZlx-ZHVL3yAB1-E4hBUA",
    "imageUrl": "assets/artists/megan-tossi-approved-oct3.jpg",
    "imagePosition": "50% 20%",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "mica": {
    "aliases": [
      "mica",
      "Mica"
    ],
    "website": "https://linktr.ee/literallymica",
    "instagramProfile": "https://www.instagram.com/literallymica/",
    "spotifyProfile": "https://open.spotify.com/artist/3GBiV1yd57hmUUwL9odA6m",
    "youtubeProfile": "https://www.youtube.com/channel/UCKY2GdM1zPTofff_4zpSKWQ",
    "officialImageSource": "https://linktr.ee/literallymica",
    "imageUrl": "assets/artists/mica-approved-oct3.jpg",
    "imagePosition": "50% 15%",
    "sourceRegistryVerified": true
  },
  "nat lauren": {
    "aliases": [
      "Nat Lauren"
    ],
    "website": "https://linktr.ee/natlauren",
    "instagramProfile": "https://www.instagram.com/iam.natlauren/",
    "spotifyProfile": "https://open.spotify.com/artist/2snS4684SFSBRAB9LIvSDL",
    "youtubeProfile": "https://www.youtube.com/channel/UCK-fp0Qi29PckAbh9-76cLQ",
    "officialImageSource": "https://open.spotify.com/artist/2snS4684SFSBRAB9LIvSDL",
    "imageUrl": "assets/artists/nat-lauren-approved-oct3.jpg",
    "imagePosition": "50% 15%",
    "sourceRegistryVerified": true
  },
  "peair": {
    "aliases": [
      "Peair"
    ],
    "website": "https://linktr.ee/Peair",
    "instagramProfile": "https://www.instagram.com/peairmusic/",
    "spotifyProfile": "https://open.spotify.com/artist/3yrzspu8ndyO3cRSM0jjoj",
    "youtubeProfile": "https://music.youtube.com/channel/UCmir-887dUEKK1_20xLBGHg",
    "officialImageSource": "https://open.spotify.com/artist/3yrzspu8ndyO3cRSM0jjoj",
    "imageUrl": "assets/artists/peair-approved-oct3.jpg",
    "imagePosition": "50% 20%",
    "sourceRegistryVerified": true
  },
  "razzie": {
    "aliases": [
      "Razzie"
    ],
    "website": "https://www.fvr.fan/razzie",
    "instagramProfile": "https://www.instagram.com/therealrazzie/",
    "spotifyProfile": "https://open.spotify.com/artist/3eMYXpbZpFOWTz36jMozU3",
    "youtubeProfile": "https://www.youtube.com/channel/UCw505w30wwQgHDZRoDLbyiQ",
    "officialImageSource": "https://open.spotify.com/artist/3eMYXpbZpFOWTz36jMozU3",
    "imageUrl": "assets/artists/razzie-approved-oct3.jpg",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "saint jones": {
    "aliases": [
      "Saint Jones"
    ],
    "website": "https://linktr.ee/thesaintjones",
    "instagramProfile": "https://www.instagram.com/thesaintjones/",
    "spotifyProfile": "https://open.spotify.com/artist/7sNVxt5zzaC77z1CIKP8NC",
    "youtubeProfile": "https://youtube.com/@saintjones",
    "officialImageSource": "https://open.spotify.com/artist/7sNVxt5zzaC77z1CIKP8NC",
    "imageUrl": "assets/artists/saint-jones-approved-oct3.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "tay stunna": {
    "aliases": [
      "Tay Stunna"
    ],
    "website": "https://linktr.ee/Tay__Stunna",
    "instagramProfile": "https://www.instagram.com/taystunnaofficial/",
    "spotifyProfile": "https://open.spotify.com/artist/61VjSNGhMpoJ8xsVZkXP4A",
    "youtubeProfile": "https://www.youtube.com/@TayStunnaOfficial",
    "officialImageSource": "https://open.spotify.com/artist/61VjSNGhMpoJ8xsVZkXP4A",
    "imageUrl": "assets/artists/tay-stunna-approved-oct3.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "yakithekid": {
    "aliases": [
      "YakiTheKid",
      "Yaki The Kid"
    ],
    "website": "https://linktr.ee/YakiTheKid",
    "instagramProfile": "https://www.instagram.com/yakithekid/",
    "spotifyProfile": "https://open.spotify.com/artist/2VCsArc21YuehXYWTaSna2",
    "youtubeProfile": "https://youtube.com/channel/UCYy1p9oQsY4YjyAZWD2HFQQ",
    "officialImageSource": "https://open.spotify.com/artist/2VCsArc21YuehXYWTaSna2",
    "imageUrl": "assets/artists/yakithekid-approved-oct3.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "chris caro": {
    "aliases": [
      "Chris Caro"
    ],
    "website": "https://fvr.fan/chriscaro",
    "instagramProfile": "https://www.instagram.com/ccaromusic/",
    "spotifyProfile": "https://open.spotify.com/artist/2uOE5DW2uxL7dnyKh50s85",
    "youtubeProfile": "https://www.youtube.com/channel/UCc3Oqg2OQ1fjsXNYBcY_HJw",
    "officialImageSource": "https://open.spotify.com/artist/2uOE5DW2uxL7dnyKh50s85",
    "imageUrl": "assets/artists/chris-caro-approved-oct3.jpg",
    "imagePosition": "50% 30%",
    "state": "QC",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "ej swavv": {
    "aliases": [
      "EJ Swavv"
    ],
    "website": "https://bio.to/EJSwavvMusic",
    "instagramProfile": "https://www.instagram.com/ej_swavvbeats/",
    "spotifyProfile": "https://open.spotify.com/artist/3hi8ye8HnAzsAzShlhuWfk",
    "youtubeProfile": "https://www.youtube.com/channel/UCChCnmPw-zC0i4NMCh1OXxQ",
    "officialImageSource": "https://open.spotify.com/artist/3hi8ye8HnAzsAzShlhuWfk",
    "imageUrl": "assets/artists/ej-swavv-approved-oct3.jpg",
    "imagePosition": "50% 30%",
    "state": "IA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "j.solo": {
    "aliases": [
      "J.Solo",
      "J Solo"
    ],
    "website": "https://linktr.ee/officialJSolo",
    "instagramProfile": "https://www.instagram.com/jsolo717/",
    "spotifyProfile": "https://open.spotify.com/artist/544KtDoHawEu4FS7uaMUBj",
    "youtubeProfile": "https://youtube.com/@JSolo717",
    "officialImageSource": "https://open.spotify.com/artist/544KtDoHawEu4FS7uaMUBj",
    "imageUrl": "assets/artists/j-solo-approved-oct3.jpg",
    "imagePosition": "50% 15%",
    "sourceRegistryVerified": true
  },
  "tds cam": {
    "aliases": [
      "Tds Cam",
      "TDS Cam"
    ],
    "website": "https://tdscam.onuniverse.com",
    "instagramProfile": "https://www.instagram.com/tds_cam/",
    "spotifyProfile": "https://open.spotify.com/artist/5q4hnN0uz6odNPqIs40XbT",
    "youtubeProfile": "https://youtube.com/channel/UCPXVLvtQ93E5HO0fC4QqPAQ",
    "officialImageSource": "https://open.spotify.com/artist/5q4hnN0uz6odNPqIs40XbT",
    "imageUrl": "assets/artists/tds-cam-approved-oct3.jpg",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "kham": {
    "aliases": [
      "Kham"
    ],
    "website": "https://www.instagram.com/khamraps/",
    "instagramProfile": "https://www.instagram.com/khamraps/",
    "spotifyProfile": "https://open.spotify.com/artist/5G8KfxzfIdxP6dnA3Hl1De",
    "youtubeProfile": "https://www.youtube.com/channel/UCFAI2sd4ZL1ydN3MJjJY2Lg",
    "officialImageSource": "https://www.youtube.com/channel/UCFAI2sd4ZL1ydN3MJjJY2Lg",
    "imageUrl": "assets/artists/kham-approved-oct3.jpg",
    "imagePosition": "50% 15%",
    "sourceRegistryVerified": true
  },
  "tukool tiff": {
    "aliases": [
      "TuKool Tiff"
    ],
    "website": "https://beacons.ai/tukooltiff",
    "instagramProfile": "https://www.instagram.com/tukooltiff/",
    "spotifyProfile": "https://open.spotify.com/artist/50YX6wIj2UNBUvYs13U61H",
    "youtubeProfile": "https://www.youtube.com/@TuKoolTiff",
    "officialImageSource": "https://open.spotify.com/artist/50YX6wIj2UNBUvYs13U61H",
    "imageUrl": "assets/artists/tukool-tiff-approved-oct3.jpg",
    "imagePosition": "50% 20%",
    "state": "NC",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "tylynn": {
    "aliases": [
      "Tylynn"
    ],
    "website": "https://www.justtylynn.com/",
    "instagramProfile": "https://www.instagram.com/justtylynn/",
    "spotifyProfile": "https://open.spotify.com/artist/3WYqnlpg5qWHujbvTFqUMg",
    "youtubeProfile": "https://youtube.com/channel/UCaPs1E2a9kYJSpjK4dm91Yg",
    "officialImageSource": "https://open.spotify.com/artist/3WYqnlpg5qWHujbvTFqUMg",
    "imageUrl": "assets/artists/tylynn-approved-oct3.jpg",
    "imagePosition": "50% 15%",
    "sourceRegistryVerified": true
  },
  "de'aris": {
    "aliases": [
      "De'Aris",
      "DeAris"
    ],
    "website": "https://linktr.ee/lvnwaterstudios",
    "instagramProfile": "https://www.instagram.com/dearismusic/",
    "spotifyProfile": "https://open.spotify.com/artist/4TyB7OBEDgGW7tIG6jgYAz",
    "youtubeProfile": "https://www.youtube.com/@dearismusic",
    "officialImageSource": "https://open.spotify.com/artist/4TyB7OBEDgGW7tIG6jgYAz",
    "imageUrl": "assets/artists/de-aris-approved-oct3.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "will kellum": {
    "aliases": [
      "Will Kellum"
    ],
    "website": "https://beacons.ai/willkellum",
    "instagramProfile": "https://www.instagram.com/willkellum/",
    "spotifyProfile": "https://open.spotify.com/artist/6Bkf6jGjP12SdXs9otgLJ1",
    "youtubeProfile": "https://www.youtube.com/c/WillKellum",
    "officialImageSource": "https://open.spotify.com/artist/6Bkf6jGjP12SdXs9otgLJ1",
    "imageUrl": "assets/artists/will-kellum-approved-oct3.jpg",
    "imagePosition": "50% 15%",
    "sourceRegistryVerified": true
  },
  "jonah daniel": {
    "aliases": [
      "Jonah Daniel"
    ],
    "website": "https://linktr.ee/jonahdaniel",
    "instagramProfile": "https://www.instagram.com/iamjonahdaniel/",
    "spotifyProfile": "https://open.spotify.com/artist/73CLBNL3pNWBhIjm9Z5CLw",
    "youtubeProfile": "https://www.youtube.com/channel/UCieN8yESSu53UbY2n2rh4nw",
    "officialImageSource": "https://open.spotify.com/artist/73CLBNL3pNWBhIjm9Z5CLw",
    "imageUrl": "assets/artists/jonah-daniel-approved-oct3.jpg",
    "imagePosition": "50% 30%",
    "state": "TX",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "outr.cty": {
    "aliases": [
      "outr.cty",
      "outr cty"
    ],
    "website": "https://linktr.ee/iamoutercity",
    "instagramProfile": "https://www.instagram.com/outr.cty/",
    "spotifyProfile": "https://open.spotify.com/artist/44p6xbyBk8khm2UotlfH2w",
    "youtubeProfile": "https://www.youtube.com/channel/UCRvgDY36Hb64Gqq_cQqODtQ",
    "officialImageSource": "https://open.spotify.com/artist/44p6xbyBk8khm2UotlfH2w",
    "imageUrl": "assets/artists/outr-cty-approved-oct3.jpg",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "b. cooper": {
    "aliases": [
      "B. Cooper",
      "B Cooper"
    ],
    "website": "https://www.iambcooper.com/",
    "instagramProfile": "https://www.instagram.com/iambcooper/",
    "spotifyProfile": "https://open.spotify.com/artist/68PZRIV4P3i1WDizC3PlDq",
    "youtubeProfile": "https://youtube.com/iambcooper",
    "officialImageSource": "https://open.spotify.com/artist/68PZRIV4P3i1WDizC3PlDq",
    "imageUrl": "assets/artists/b-cooper-approved-oct3.jpg",
    "imagePosition": "50% 15%",
    "sourceRegistryVerified": true
  },
  "yp aka young paul": {
    "aliases": [
      "YP aka Young Paul",
      "Young Paul",
      "YP"
    ],
    "website": "https://linktr.ee/ypakayoungpaul",
    "instagramProfile": "https://www.instagram.com/ypakayoungpaul/",
    "spotifyProfile": "https://open.spotify.com/artist/5rEAZYrahTLTvcgv0DgOJQ",
    "youtubeProfile": "https://www.youtube.com/channel/UCFotsLQcBL6nxKPKGvUcJcg",
    "officialImageSource": "https://open.spotify.com/artist/5rEAZYrahTLTvcgv0DgOJQ",
    "imageUrl": "assets/artists/yp-aka-young-paul-approved-oct3.jpg",
    "imagePosition": "50% 15%",
    "state": "NY",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "untidld": {
    "aliases": [
      "Untidld"
    ],
    "website": "https://fvr.fan/untidld",
    "instagramProfile": "https://www.instagram.com/_untidld/",
    "spotifyProfile": "https://open.spotify.com/artist/6dFi6zWjAsSJeEpZ5IYPtU",
    "youtubeProfile": "https://youtube.com/channel/UCKXKfLGVtLUwEirorSsxgdQ",
    "officialImageSource": "https://open.spotify.com/artist/6dFi6zWjAsSJeEpZ5IYPtU",
    "imageUrl": "assets/artists/untidld-approved-oct3.jpg",
    "imagePosition": "50% 15%",
    "state": "PA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "kvng flvcko": {
    "aliases": [
      "Kvng Flvcko"
    ],
    "website": "https://www.fvr.fan/kvngflvcko",
    "instagramProfile": "https://www.instagram.com/kvngflvcko_/",
    "spotifyProfile": "https://open.spotify.com/artist/5MyAYoSRFgOtLO1Y68mtXJ",
    "youtubeProfile": "https://www.youtube.com/@KVNGFLVCKO/shorts",
    "officialImageSource": "https://www.youtube.com/@KVNGFLVCKO/shorts",
    "imageUrl": "assets/artists/kvng-flvcko-approved-oct5.jpg",
    "imagePosition": "50% 15%",
    "sourceRegistryVerified": true
  },
  "adriel cruz": {
    "aliases": [
      "Adriel Cruz"
    ],
    "website": "https://www.instagram.com/adrielcruznow/",
    "instagramProfile": "https://www.instagram.com/adrielcruznow/",
    "spotifyProfile": "https://open.spotify.com/artist/1aBDTgXnbKTDCUubYLbtoa",
    "youtubeProfile": "https://www.youtube.com/user/Skripmusic",
    "officialImageSource": "https://www.instagram.com/p/DOfP-G-kXaG/",
    "imageUrl": "assets/artists/adriel-cruz-instagram-performance-oct7.jpg",
    "imagePosition": "50% 12%",
    "sourceRegistryVerified": true
  },
  "drea lp": {
    "aliases": [
      "Drea LP"
    ],
    "website": "https://drealp.com",
    "instagramProfile": "https://www.instagram.com/drea.lp/",
    "spotifyProfile": "https://open.spotify.com/artist/57wFLw8hxfu7CVqJ7iPm8Q",
    "youtubeProfile": "https://youtube.com/@Drealp",
    "officialImageSource": "https://drealp.com",
    "imageUrl": "assets/artists/drea-lp-approved-oct5.webp",
    "imagePosition": "50% 25%",
    "state": "MD",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "solachi voz": {
    "aliases": [
      "Solachi Voz"
    ],
    "website": "https://www.solachivoz.com/about",
    "instagramProfile": "https://www.instagram.com/solachivoz/",
    "spotifyProfile": "https://open.spotify.com/artist/0rAGfuDA6xM9nZ0Rz751Gy",
    "youtubeProfile": "https://www.youtube.com/@SolachiVoz",
    "officialImageSource": "https://open.spotify.com/artist/0rAGfuDA6xM9nZ0Rz751Gy",
    "imageUrl": "assets/artists/solachi-voz-approved-oct5.jpg",
    "imagePosition": "50% 15%",
    "sourceRegistryVerified": true
  },
  "jekasole": {
    "aliases": [
      "Jekasole"
    ],
    "website": "https://jekagotsole.com/bio",
    "instagramProfile": "https://www.instagram.com/jekagotsole/",
    "spotifyProfile": "https://open.spotify.com/artist/6n0IUD1yLutKG8sWtKkjly",
    "youtubeProfile": "https://www.youtube.com/@jekasole",
    "officialImageSource": "https://www.youtube.com/@jekasole",
    "imageUrl": "assets/artists/jekasole-approved-oct5.jpg",
    "imagePosition": "50% 15%",
    "sourceRegistryVerified": true
  },
  "mahogany jones": {
    "aliases": [
      "Mahogany Jones"
    ],
    "website": "https://www.instagram.com/realmahoganyjones/?hl=en",
    "instagramProfile": "https://www.instagram.com/realmahoganyjones/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/6dj1ndizPRd8Ip0x0RE0AC",
    "youtubeProfile": "https://www.youtube.com/@MahoganyJonztv",
    "officialImageSource": "https://open.spotify.com/artist/6dj1ndizPRd8Ip0x0RE0AC",
    "imageUrl": "assets/artists/mahogany-jones-approved-oct5.jpg",
    "imagePosition": "50% 15%",
    "state": "MI",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "shy speaks": {
    "aliases": [
      "Shy Speaks"
    ],
    "website": "https://shyspeaks.com/links",
    "instagramProfile": "https://www.instagram.com/shyspeaks/",
    "spotifyProfile": "https://open.spotify.com/artist/1qH7l0NhbPqaVbDWiw4JLf",
    "youtubeProfile": "https://www.youtube.com/user/TheShySpeaks",
    "officialImageSource": "https://shyspeaks.com/links",
    "imageUrl": "assets/artists/shy-speaks-approved-oct5.webp",
    "imagePosition": "55% 25%",
    "state": "TX",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "serious voice": {
    "aliases": [
      "Serious Voice"
    ],
    "website": "https://svnyonagain.site",
    "instagramProfile": "https://www.instagram.com/seriousvoiceny/",
    "spotifyProfile": "https://open.spotify.com/artist/2YaqNjnPWfX88DCbFK0Z79",
    "youtubeProfile": "https://www.youtube.com/@SERIOUSVOICETV",
    "officialImageSource": "https://open.spotify.com/artist/2YaqNjnPWfX88DCbFK0Z79",
    "imageUrl": "assets/artists/serious-voice-approved-oct5.jpg",
    "imagePosition": "50% 20%",
    "sourceRegistryVerified": true
  },
  "tarcea renee": {
    "aliases": [
      "Tarcea Renee"
    ],
    "website": "https://tarcearenee.com/about",
    "instagramProfile": "https://www.instagram.com/tarcearenee/",
    "spotifyProfile": "https://open.spotify.com/artist/5jv3xaqB33eLwFCgEfgJi1",
    "youtubeProfile": "https://www.youtube.com/@TarceaRenee",
    "officialImageSource": "https://open.spotify.com/artist/5jv3xaqB33eLwFCgEfgJi1",
    "imageUrl": "assets/artists/tarcea-renee-approved-oct5.jpg",
    "imagePosition": "50% 80%",
    "state": "MO",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "carita cole": {
    "aliases": [
      "Carita Cole"
    ],
    "website": "https://www.instagram.com/caritacole_/",
    "instagramProfile": "https://www.instagram.com/caritacole_/",
    "spotifyProfile": "https://open.spotify.com/artist/2c7e8ZahYAOI3o4Tm5fdBK",
    "youtubeProfile": "https://www.youtube.com/channel/UCJ-LJT9zonTWjvk4UcGuXZw",
    "officialImageSource": "https://www.youtube.com/channel/UCJ-LJT9zonTWjvk4UcGuXZw",
    "imageUrl": "assets/artists/carita-cole-approved-oct5.jpg",
    "imagePosition": "50% 15%",
    "state": "TN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "dice gamble": {
    "aliases": [
      "Dice Gamble"
    ],
    "website": "https://www.instagram.com/dicegamble/",
    "instagramProfile": "https://www.instagram.com/dicegamble/",
    "spotifyProfile": "https://open.spotify.com/artist/5nNVouwxoP6Z1hTTvnvOlu",
    "youtubeProfile": "https://www.youtube.com/@DiceGamble",
    "officialImageSource": "https://www.youtube.com/@DiceGamble",
    "imageUrl": "assets/artists/dice-gamble-approved-oct5.jpg",
    "imagePosition": "50% 80%",
    "sourceRegistryVerified": true
  },
  "keiana": {
    "aliases": [
      "Keiana"
    ],
    "website": "https://linktr.ee/iamkeianaparks",
    "instagramProfile": "https://www.instagram.com/iamkeianaparks/",
    "spotifyProfile": "https://open.spotify.com/artist/4pWsoAdiDxhcUGWHNu5TaD",
    "youtubeProfile": "",
    "officialImageSource": "https://open.spotify.com/artist/4pWsoAdiDxhcUGWHNu5TaD",
    "imageUrl": "assets/artists/keiana-approved-oct5.jpg",
    "imagePosition": "50% 20%",
    "sourceRegistryVerified": true
  },
  "licy be": {
    "aliases": [
      "Licy Be"
    ],
    "website": "https://linktr.ee/licybe",
    "instagramProfile": "https://www.instagram.com/licybe/",
    "spotifyProfile": "https://open.spotify.com/artist/7m7GQd520oNXZWZzcYDdVA",
    "youtubeProfile": "https://www.youtube.com/licybe",
    "officialImageSource": "https://open.spotify.com/artist/7m7GQd520oNXZWZzcYDdVA",
    "imageUrl": "assets/artists/licy-be-approved-oct5.jpg",
    "imagePosition": "50% 15%",
    "sourceRegistryVerified": true
  },
  "mike real": {
    "aliases": [
      "Mike REAL",
      "Mike Real"
    ],
    "website": "https://linktr.ee/mikerealmusic",
    "instagramProfile": "https://www.instagram.com/mikereal314/",
    "spotifyProfile": "https://open.spotify.com/artist/788zSEjPOynLFO3sTQGUi4",
    "youtubeProfile": "https://www.youtube.com/playlist?list=PLmrP8vNkMdwOt1X0GPABd0WcQJShdiklC",
    "officialImageSource": "https://open.spotify.com/artist/788zSEjPOynLFO3sTQGUi4",
    "imageUrl": "assets/artists/mike-real-approved-oct5.jpg",
    "imagePosition": "62% 20%",
    "sourceRegistryVerified": true
  },
  "dre murray": {
    "aliases": [
      "Dre Murray"
    ],
    "website": "https://www.dremurray.com",
    "instagramProfile": "https://www.instagram.com/dremurray22/",
    "spotifyProfile": "https://open.spotify.com/artist/5Q45hW4q5wKLjtnJlSgeq0",
    "youtubeProfile": "https://music.youtube.com/channel/UCwGJVI_5ZGC7DFo-gQl_qIQ",
    "officialImageSource": "https://open.spotify.com/artist/5Q45hW4q5wKLjtnJlSgeq0",
    "imageUrl": "assets/artists/dre-murray-approved-oct5.webp",
    "imagePosition": "50% 15%",
    "sourceRegistryVerified": true
  },
  "s.o.": {
    "aliases": [
      "S.O.",
      "SO"
    ],
    "website": "https://iamsothekid.com/",
    "instagramProfile": "https://www.instagram.com/sothekid/",
    "spotifyProfile": "https://open.spotify.com/artist/6nELoJ6eMXfYHX5xocKf33",
    "youtubeProfile": "https://www.youtube.com/c/SOthekid",
    "officialImageSource": "https://open.spotify.com/artist/6nELoJ6eMXfYHX5xocKf33",
    "imageUrl": "assets/artists/s-o-approved-oct5.jpg",
    "imagePosition": "50% 15%",
    "state": "TX",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "reconcile": {
    "aliases": [
      "Reconcile"
    ],
    "website": "https://www.instagram.com/reconcileus/",
    "instagramProfile": "https://www.instagram.com/reconcileus/",
    "spotifyProfile": "https://open.spotify.com/artist/205ryRzLS0HTtASNep0wUm",
    "youtubeProfile": "https://www.youtube.com/channel/UCtdDqD_VaiwwskWiIYY9U9g",
    "officialImageSource": "https://www.youtube.com/channel/UCtdDqD_VaiwwskWiIYY9U9g",
    "imageUrl": "assets/artists/reconcile-approved-oct5.jpg",
    "imagePosition": "45% 20%",
    "sourceRegistryVerified": true
  },
  "corey paul": {
    "aliases": [
      "Corey Paul"
    ],
    "website": "https://www.instagram.com/coreypaulmusic/",
    "instagramProfile": "https://www.instagram.com/coreypaulmusic/",
    "spotifyProfile": "https://open.spotify.com/artist/25ksFneQI7WRWIerxd8eg0",
    "youtubeProfile": "https://www.youtube.com/channel/UC0g5Ms9PQgHFob1rVm3kxLw",
    "officialImageSource": "https://www.youtube.com/channel/UC0g5Ms9PQgHFob1rVm3kxLw",
    "imageUrl": "assets/artists/corey-paul-approved-oct5.jpg",
    "imagePosition": "50% 15%",
    "sourceRegistryVerified": true
  },
  "cutright": {
    "aliases": [
      "Cutright",
      "Mister Cutright"
    ],
    "website": "https://www.instagram.com/mistercutright/",
    "instagramProfile": "https://www.instagram.com/mistercutright/",
    "spotifyProfile": "https://open.spotify.com/artist/0Dt2s4Xri6vm6DfilZyjvQ",
    "youtubeProfile": "https://www.youtube.com/@mistercutright",
    "officialImageSource": "https://open.spotify.com/artist/0Dt2s4Xri6vm6DfilZyjvQ",
    "imageUrl": "assets/artists/cutright-spotify-portrait-oct7.jpg",
    "imagePosition": "50% 20%",
    "sourceRegistryVerified": true
  },
  "j-phish": {
    "aliases": [
      "J-Phish",
      "J Phish"
    ],
    "website": "https://www.instagram.com/dudeitsphilcook/",
    "instagramProfile": "https://www.instagram.com/dudeitsphilcook/",
    "spotifyProfile": "https://open.spotify.com/artist/2ywgji4PasTLKpHKNHJxSN",
    "youtubeProfile": "https://www.youtube.com/@JPhish",
    "officialImageSource": "https://open.spotify.com/artist/2ywgji4PasTLKpHKNHJxSN",
    "imageUrl": "assets/artists/j-phish-official-spotify-portrait-oct7.jpg",
    "imagePosition": "45% 20%",
    "sourceRegistryVerified": true
  },
  "b4l lil don": {
    "aliases": [
      "B4L Lil Don",
      "b4l.lildon",
      "B4L LilDon"
    ],
    "website": "https://www.instagram.com/b4l.lildon/",
    "instagramProfile": "https://www.instagram.com/b4l.lildon/",
    "spotifyProfile": "https://open.spotify.com/artist/7h6DXdckG9luuTbush9wGe",
    "youtubeProfile": "https://www.youtube.com/@b4llildon123",
    "officialImageSource": "https://www.instagram.com/p/DbE12VnEV_N/",
    "imageUrl": "assets/artists/b4l-lildon-official-instagram-portrait-oct7.jpg",
    "imagePosition": "50% 18%",
    "sourceRegistryVerified": true
  },
  "t log": {
    "aliases": [
      "T Log",
      "TLOG",
      "Tyler Logsdon"
    ],
    "website": "https://linktr.ee/tlog.music",
    "instagramProfile": "https://www.instagram.com/tlog.music/",
    "spotifyProfile": "https://open.spotify.com/artist/1VtGpszcOQXXo2zB74t9l2",
    "youtubeProfile": "https://www.youtube.com/channel/UCF_O-Sq39HpGVjRekbRXLPg",
    "officialImageSource": "https://open.spotify.com/artist/1VtGpszcOQXXo2zB74t9l2",
    "imageUrl": "assets/artists/t-log-official-spotify-portrait-oct7.jpg",
    "imagePosition": "53% 15%",
    "sourceRegistryVerified": true
  },
  "tony tillman": {
    "aliases": [
      "Tony Tillman"
    ],
    "website": "https://www.instagram.com/thetonytillman/",
    "instagramProfile": "https://www.instagram.com/thetonytillman/",
    "spotifyProfile": "https://open.spotify.com/artist/3ykPxobhwzrQ2a15hEFWAo",
    "youtubeProfile": "https://www.youtube.com/channel/UCpKEjkY0gbeK_Hd7GprQLKQ",
    "officialImageSource": "https://tidal.com/artist/4940095",
    "imageUrl": "assets/artists/tony-tillman-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "dillon chase": {
    "aliases": [
      "Dillon Chase"
    ],
    "website": "https://www.dillonchasemusic.com/",
    "instagramProfile": "https://www.instagram.com/DILLONCHASEOK/",
    "spotifyProfile": "https://open.spotify.com/artist/3cj7pwtC0GuRFHayrbazV8",
    "youtubeProfile": "https://youtube.com/user/DILLONDARNELL",
    "officialImageSource": "https://open.spotify.com/artist/3cj7pwtC0GuRFHayrbazV8",
    "imageUrl": "assets/artists/dillon-chase-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "state": "OK",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "json": {
    "aliases": [
      "Json"
    ],
    "website": "https://www.instagram.com/json314/",
    "instagramProfile": "https://www.instagram.com/json314/",
    "spotifyProfile": "https://open.spotify.com/artist/5eAZLsVlw4VKkwtQS9cfrX",
    "youtubeProfile": "",
    "officialImageSource": "https://open.spotify.com/artist/5eAZLsVlw4VKkwtQS9cfrX",
    "imageUrl": "assets/artists/json-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "stephen the levite": {
    "aliases": [
      "Stephen the Levite"
    ],
    "website": "https://linktr.ee/dawhistleblower",
    "instagramProfile": "https://www.instagram.com/dawhistleblower/",
    "spotifyProfile": "https://open.spotify.com/artist/7z4TYm4hfoTTndoQ4ChmJC",
    "youtubeProfile": "https://youtube.com/c/DarrellBellJr",
    "officialImageSource": "https://open.spotify.com/artist/7z4TYm4hfoTTndoQ4ChmJC",
    "imageUrl": "assets/artists/stephen-the-levite-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "350": {
    "aliases": [
      "350"
    ],
    "website": "https://www.fvr.fan/350",
    "instagramProfile": "https://www.instagram.com/350music/",
    "spotifyProfile": "https://open.spotify.com/artist/7tLS8BRv5KP3jPwm3KdsPl",
    "youtubeProfile": "https://youtube.com/channel/UCgwiLuJDlN3T5OrP5tJKT4Q",
    "officialImageSource": "https://open.spotify.com/artist/7tLS8BRv5KP3jPwm3KdsPl",
    "imageUrl": "assets/artists/350-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "battz": {
    "aliases": [
      "Battz"
    ],
    "website": "https://hoo.be/battz",
    "instagramProfile": "https://www.instagram.com/battz_/",
    "spotifyProfile": "https://open.spotify.com/artist/1l528yNr0Jpv2dqg4r06kI",
    "youtubeProfile": "https://www.youtube.com/channel/UCC1PTPoHDukKuqZhozVMDwQ",
    "officialImageSource": "https://open.spotify.com/artist/1l528yNr0Jpv2dqg4r06kI",
    "imageUrl": "assets/artists/battz-verified-oct10.jpg",
    "imagePosition": "50% 25%",
    "sourceRegistryVerified": true
  },
  "de la cruz": {
    "aliases": [
      "De La Cruz"
    ],
    "website": "https://linktr.ee/DeLaCruz14",
    "instagramProfile": "https://www.instagram.com/crossboydelacruz/",
    "spotifyProfile": "https://open.spotify.com/artist/6U4TcvAHuizFqLcWXiMkRD",
    "youtubeProfile": "https://youtube.com/channel/UCa0kYI8qLDA1yrguMIHwiTA",
    "officialImageSource": "https://open.spotify.com/artist/6U4TcvAHuizFqLcWXiMkRD",
    "imageUrl": "assets/artists/de-la-cruz-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "q-flo": {
    "aliases": [
      "Q-Flo",
      "Q Flo"
    ],
    "website": "https://www.fvr.fan/q-flomusic",
    "instagramProfile": "https://www.instagram.com/qflomusic_215/",
    "spotifyProfile": "https://open.spotify.com/artist/0z2ZQQqy9K2IhXbIvcjNWv",
    "youtubeProfile": "https://www.youtube.com/channel/UClP-HOZ3_6Oj0eTRv1EuvwA",
    "officialImageSource": "https://open.spotify.com/artist/0z2ZQQqy9K2IhXbIvcjNWv",
    "imageUrl": "assets/artists/q-flo-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "state": "PA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "swaizy": {
    "aliases": [
      "Swaizy"
    ],
    "website": "https://linktr.ee/swaizyofficial",
    "instagramProfile": "https://www.instagram.com/swaizyofficial/",
    "spotifyProfile": "https://open.spotify.com/artist/2dMkqn8YOKg6IwN85zo7gL",
    "youtubeProfile": "https://youtube.com/@swaizy",
    "officialImageSource": "https://open.spotify.com/artist/2dMkqn8YOKg6IwN85zo7gL",
    "imageUrl": "assets/artists/swaizy-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "j.list": {
    "aliases": [
      "J.List",
      "J List",
      "JLIST"
    ],
    "website": "https://www.instagram.com/jlist116/",
    "instagramProfile": "https://www.instagram.com/jlist116/",
    "spotifyProfile": "https://open.spotify.com/artist/20EEpx9CknyDVqgFPgYpsp",
    "youtubeProfile": "https://www.youtube.com/channel/UCiD1s4webgfk3I2ZZjzSDEg",
    "officialImageSource": "https://www.youtube.com/channel/UCiD1s4webgfk3I2ZZjzSDEg",
    "imageUrl": "assets/artists/j-list-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "d-maub": {
    "aliases": [
      "D-Maub",
      "D Maub",
      "Dmaub"
    ],
    "website": "https://www.instagram.com/official.dmaub/",
    "instagramProfile": "https://www.instagram.com/official.dmaub/",
    "spotifyProfile": "https://open.spotify.com/artist/0jH13o70Ipbsz7pC4nnHOm",
    "youtubeProfile": "https://www.youtube.com/channel/UCRI9wqxUpV6IBSbFTPIAyhw",
    "officialImageSource": "https://poplme.co/hash/WrbIGSqF/3/s",
    "imageUrl": "assets/artists/d-maub-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "k-drama": {
    "aliases": [
      "K-Drama",
      "K Drama",
      "K-Drama the Rapper"
    ],
    "website": "https://www.instagram.com/kdrama513/",
    "instagramProfile": "https://www.instagram.com/kdrama513/",
    "spotifyProfile": "https://open.spotify.com/artist/1PXBwNCd6LaX8iJTDwdC30",
    "youtubeProfile": "https://www.youtube.com/kdrama513",
    "officialImageSource": "https://open.spotify.com/artist/1PXBwNCd6LaX8iJTDwdC30",
    "imageUrl": "assets/artists/k-drama-verified-oct10.jpg",
    "imagePosition": "50% 20%",
    "state": "OH",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "taelor gray": {
    "aliases": [
      "Taelor Gray"
    ],
    "website": "https://linktr.ee/taelor_gray",
    "instagramProfile": "https://www.instagram.com/taelor_gray/",
    "spotifyProfile": "https://open.spotify.com/artist/581tKXVRFKxu6aSyhYMqan",
    "youtubeProfile": "https://www.youtube.com/channel/UCXGLc4lYkVELXyvUSy4oxcQ",
    "officialImageSource": "https://www.youtube.com/channel/UCXGLc4lYkVELXyvUSy4oxcQ",
    "imageUrl": "assets/artists/taelor-gray-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "zee": {
    "aliases": [
      "ZEE",
      "408Zee",
      "408 ZEE"
    ],
    "website": "https://www.instagram.com/408zee/",
    "instagramProfile": "https://www.instagram.com/408zee/",
    "spotifyProfile": "https://open.spotify.com/artist/0d2diExytbLBj7Ff3FLX9p",
    "youtubeProfile": "https://www.youtube.com/channel/UCSBBlaJJ-tk9zg_1VTh0ndw",
    "officialImageSource": "https://www.youtube.com/channel/UCSBBlaJJ-tk9zg_1VTh0ndw",
    "imageUrl": "assets/artists/zee-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "tj carroll": {
    "aliases": [
      "TJ Carroll",
      "T.J. Carroll"
    ],
    "website": "https://www.instagram.com/tjcarroll_/",
    "instagramProfile": "https://www.instagram.com/tjcarroll_/",
    "spotifyProfile": "https://open.spotify.com/artist/1lklT6lHzwo3ZOJpDVoLyH",
    "youtubeProfile": "https://www.youtube.com/@tjcarroll_",
    "officialImageSource": "https://open.spotify.com/artist/1lklT6lHzwo3ZOJpDVoLyH",
    "imageUrl": "assets/artists/tj-carroll-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "label": "Alienz Alive",
    "sourceRegistryVerified": true
  },
  "pishko": {
    "aliases": [
      "Pishko",
      "PISHKO"
    ],
    "website": "https://linktr.ee/PISHKO",
    "instagramProfile": "https://www.instagram.com/pishkomusic/",
    "spotifyProfile": "https://open.spotify.com/artist/16dnHAXP1cxzQJkiPqp6eS",
    "youtubeProfile": "https://www.youtube.com/channel/UCPyPeuJBS0UdmLf0TRDoI6A",
    "officialImageSource": "https://linktr.ee/PISHKO",
    "imageUrl": "assets/artists/pishko-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "mouthpi3ce": {
    "aliases": [
      "Mouthpi3ce"
    ],
    "website": "https://linktr.ee/Mouthpi3ce",
    "instagramProfile": "https://www.instagram.com/mouthpi3ce/",
    "spotifyProfile": "https://open.spotify.com/artist/5ccLg9PXtgNpXdkIzw7Pvw",
    "youtubeProfile": "https://www.youtube.com/channel/UCUlFE53PLW07PNqlTvpjoMg",
    "officialImageSource": "https://open.spotify.com/artist/5ccLg9PXtgNpXdkIzw7Pvw",
    "imageUrl": "assets/artists/mouthpi3ce-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "state": "GA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "deraj": {
    "aliases": [
      "Deraj"
    ],
    "website": "https://bio.site/justderaj",
    "instagramProfile": "https://www.instagram.com/justderaj/",
    "spotifyProfile": "https://open.spotify.com/artist/1iYLxzjCinlEJENGThVxjD",
    "youtubeProfile": "https://www.youtube.com/justderaj",
    "officialImageSource": "https://bio.site/justderaj",
    "imageUrl": "assets/artists/deraj-verified-oct10.png",
    "imagePosition": "50% 30%",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "mr. del": {
    "aliases": [
      "Mr. Del"
    ],
    "website": "https://mrdelmusic.com",
    "instagramProfile": "https://www.instagram.com/mrdelmusic/",
    "spotifyProfile": "https://open.spotify.com/artist/72OoayCtuiXdffq3pECRFF",
    "youtubeProfile": "https://www.youtube.com/@MrDel",
    "officialImageSource": "https://mrdel.net/",
    "imageUrl": "assets/artists/mr-del-verified-oct10.jpg",
    "imagePosition": "50% 10%",
    "sourceRegistryVerified": true
  },
  "fresh ie": {
    "aliases": [
      "Fresh IE",
      "Fresh I.E."
    ],
    "website": "https://freshmusic.ca/",
    "instagramProfile": "https://www.instagram.com/fresh_kmf/",
    "spotifyProfile": "https://open.spotify.com/artist/1zAgmjKrBKZYNvfCp0uW52",
    "youtubeProfile": "https://www.youtube.com/user/freshneturnity/featured",
    "officialImageSource": "https://www.youtube.com/user/freshneturnity/featured",
    "imageUrl": "assets/artists/fresh-ie-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "state": "MB",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "applejaxx": {
    "aliases": [
      "Applejaxx"
    ],
    "website": "https://www.instagram.com/itsapplejaxx/",
    "instagramProfile": "https://www.instagram.com/itsapplejaxx/",
    "spotifyProfile": "https://open.spotify.com/artist/1UbaPYO2HTw3ZkjnmantUJ",
    "youtubeProfile": "https://www.youtube.com/user/fadacy",
    "officialImageSource": "https://open.spotify.com/artist/1UbaPYO2HTw3ZkjnmantUJ",
    "imageUrl": "assets/artists/applejaxx-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "fedel": {
    "aliases": [
      "Fedel"
    ],
    "website": "https://www.instagram.com/fedelmusic/",
    "instagramProfile": "https://www.instagram.com/fedelmusic/",
    "spotifyProfile": "https://open.spotify.com/artist/7EWlStyJsdfPvz0xeGBgTy",
    "youtubeProfile": "https://www.youtube.com/@fedelity7/videos",
    "officialImageSource": "https://www.youtube.com/@fedelity7/videos",
    "imageUrl": "assets/artists/fedel-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "brandon trejo": {
    "aliases": [
      "Brandon Trejo"
    ],
    "website": "https://www.instagram.com/brandon_trejo423/",
    "instagramProfile": "https://www.instagram.com/brandon_trejo423/",
    "spotifyProfile": "https://open.spotify.com/artist/4o4k2cDgTsobe3Vwgj4M5Y",
    "youtubeProfile": "https://www.youtube.com/@brandontrejokmf",
    "officialImageSource": "https://www.youtube.com/@brandontrejokmf",
    "imageUrl": "assets/artists/brandon-trejo-verified-oct10.jpg",
    "imagePosition": "50% 25%",
    "sourceRegistryVerified": true
  },
  "isaiah robin": {
    "aliases": [
      "Isaiah Robin"
    ],
    "website": "https://www.instagram.com/isaiahrobinofficial/",
    "instagramProfile": "https://www.instagram.com/isaiahrobinofficial/",
    "spotifyProfile": "https://open.spotify.com/artist/230c9mWkHDDHfHf0v24RG2",
    "youtubeProfile": "https://www.youtube.com/channel/UCryx4S2DSusuSJarbVrA8jQ",
    "officialImageSource": "https://open.spotify.com/artist/230c9mWkHDDHfHf0v24RG2",
    "imageUrl": "assets/artists/isaiah-robin-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "guvna b": {
    "aliases": [
      "Guvna B"
    ],
    "website": "https://www.guvnab.com/",
    "instagramProfile": "https://www.instagram.com/guvnab/",
    "spotifyProfile": "https://open.spotify.com/artist/3XgNFNKLstByGKqplDht0H",
    "youtubeProfile": "https://www.youtube.com/channel/UCD082TgM1c-cAeJ_D2x_DqA",
    "officialImageSource": "https://open.spotify.com/artist/3XgNFNKLstByGKqplDht0H",
    "imageUrl": "assets/artists/guvna-b-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "country": "GB",
    "sourceRegistryVerified": true
  },
  "still shadey": {
    "aliases": [
      "Still Shadey"
    ],
    "website": "https://www.stillshadey.com/",
    "instagramProfile": "https://www.instagram.com/stillshadey/",
    "spotifyProfile": "https://open.spotify.com/artist/7r4NtPJ0mYRidQYQtxq8sV",
    "youtubeProfile": "https://www.youtube.com/stillshadey",
    "officialImageSource": "https://open.spotify.com/artist/7r4NtPJ0mYRidQYQtxq8sV",
    "imageUrl": "assets/artists/still-shadey-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "feed'em": {
    "aliases": [
      "Feed'Em",
      "Feed Em"
    ],
    "website": "https://www.feedemartist.com/",
    "instagramProfile": "https://www.instagram.com/feedemartist/",
    "spotifyProfile": "https://open.spotify.com/artist/66Hu6kzjWXGUdTdCCIzmW4",
    "youtubeProfile": "https://www.youtube.com/feedemartist",
    "officialImageSource": "https://open.spotify.com/artist/66Hu6kzjWXGUdTdCCIzmW4",
    "imageUrl": "assets/artists/feed-em-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "country": "GB",
    "sourceRegistryVerified": true
  },
  "reblah": {
    "aliases": [
      "Reblah"
    ],
    "website": "https://linktr.ee/Reblah",
    "instagramProfile": "https://www.instagram.com/reblahofficial/",
    "spotifyProfile": "https://open.spotify.com/artist/7EHtFdWeBK26GJ5lKt02SV",
    "youtubeProfile": "https://www.youtube.com/@reblah",
    "officialImageSource": "https://open.spotify.com/artist/7EHtFdWeBK26GJ5lKt02SV",
    "imageUrl": "assets/artists/reblah-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "triple o": {
    "aliases": [
      "Triple O"
    ],
    "website": "https://linktr.ee/Tripleomusic",
    "instagramProfile": "https://www.instagram.com/tripleomusic/",
    "spotifyProfile": "https://open.spotify.com/artist/5XcUqQbaEWVFP2PU6HAnDT",
    "youtubeProfile": "https://www.youtube.com/@tripleomusic",
    "officialImageSource": "https://open.spotify.com/artist/5XcUqQbaEWVFP2PU6HAnDT",
    "imageUrl": "assets/artists/triple-o-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "dwayne tryumf": {
    "aliases": [
      "Dwayne Tryumf"
    ],
    "website": "https://tryumfant.com/",
    "instagramProfile": "https://www.instagram.com/dwaynetryumf/",
    "spotifyProfile": "https://open.spotify.com/artist/75sReJhZ3hjZctu6vtoGj6",
    "youtubeProfile": "https://youtube.com/@tryumf",
    "officialImageSource": "https://open.spotify.com/artist/75sReJhZ3hjZctu6vtoGj6",
    "imageUrl": "assets/artists/dwayne-tryumf-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "state": "ENG",
    "country": "GB",
    "sourceRegistryVerified": true
  },
  "manny montes": {
    "aliases": [
      "Manny Montes"
    ],
    "website": "https://www.instagram.com/mannymontes7/",
    "instagramProfile": "https://www.instagram.com/mannymontes7/",
    "spotifyProfile": "https://open.spotify.com/artist/41A1tLHviwiCao1vXl1cgd",
    "youtubeProfile": "https://www.youtube.com/MannyMontesTV",
    "officialImageSource": "https://www.youtube.com/MannyMontesTV",
    "imageUrl": "assets/artists/manny-montes-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "rubinsky rbk": {
    "aliases": [
      "Rubinsky RBK"
    ],
    "website": "https://www.instagram.com/rubinskyrbk/",
    "instagramProfile": "https://www.instagram.com/rubinskyrbk/",
    "spotifyProfile": "https://open.spotify.com/artist/5K6MRaKDEJ1bLuHQQFaUFH",
    "youtubeProfile": "https://www.youtube.com/channel/UCpBXVjiK3PLdQTPa877mNwQ",
    "officialImageSource": "https://www.youtube.com/channel/UCpBXVjiK3PLdQTPa877mNwQ",
    "imageUrl": "assets/artists/rubinsky-rbk-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "ariel kelly": {
    "aliases": [
      "Ariel Kelly"
    ],
    "website": "https://www.instagram.com/arielkelly47/",
    "instagramProfile": "https://www.instagram.com/arielkelly47/",
    "spotifyProfile": "https://open.spotify.com/artist/4BYn8aKDAf0keMvw8k28Kb",
    "youtubeProfile": "https://www.youtube.com/@arielkellyoficial",
    "officialImageSource": "https://open.spotify.com/artist/4BYn8aKDAf0keMvw8k28Kb",
    "imageUrl": "assets/artists/ariel-kelly-verified-oct10.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "von won": {
    "aliases": [
      "Von Won",
      "Vaughaligan Walwyn"
    ],
    "website": "https://www.grownandsaved.com/vonwon",
    "instagramProfile": "https://www.instagram.com/vonwon/",
    "spotifyProfile": "https://open.spotify.com/artist/1EC0mp5R5buOgwRqIzsBhP",
    "youtubeProfile": "https://www.youtube.com/@vonwontv",
    "officialImageSource": "https://www.grownandsaved.com/vonwon",
    "imageUrl": "assets/artists/von-won-approved-oct6.webp",
    "imagePosition": "38% 0%",
    "state": "TX",
    "country": "US",
    "label": "Grown And Saved",
    "sourceRegistryVerified": true
  },
  "lil ziggy": {
    "aliases": [
      "Lil Ziggy",
      "IAmLilZiggy"
    ],
    "website": "https://www.grownandsaved.com/lilziggy",
    "instagramProfile": "https://www.instagram.com/iamlilziggy/",
    "spotifyProfile": "https://open.spotify.com/artist/6FVO4hAwXNMd5Vw2kez3AK",
    "youtubeProfile": "https://www.youtube.com/@IAmLilZiggy",
    "officialImageSource": "https://www.grownandsaved.com/lilziggy",
    "imageUrl": "assets/artists/lil-ziggy-approved-oct6.webp",
    "imagePosition": "50% 0%",
    "state": "TX",
    "country": "US",
    "label": "Grown And Saved",
    "sourceRegistryVerified": true
  },
  "young jayden": {
    "aliases": [
      "Young Jayden",
      "YoungJayden",
      "Jayden Taylor"
    ],
    "website": "https://www.grownandsaved.com/youngjayden",
    "instagramProfile": "https://www.instagram.com/youngjaydenofficial/",
    "spotifyProfile": "https://open.spotify.com/artist/71psHOFpUnBhrv1ExhHwXH",
    "youtubeProfile": "https://www.youtube.com/@Youngjayden-777",
    "officialImageSource": "https://www.grownandsaved.com/youngjayden",
    "imageUrl": "assets/artists/young-jayden-approved-oct6.webp",
    "imagePosition": "58% 0%",
    "state": "TX",
    "country": "US",
    "label": "Grown And Saved / God Wave",
    "sourceRegistryVerified": true
  },
  "dougie d": {
    "aliases": [
      "Dougie D",
      "Douglas Hordge"
    ],
    "website": "https://www.grownandsaved.com/dougied",
    "instagramProfile": "https://www.instagram.com/tharealdougied/",
    "spotifyProfile": "https://open.spotify.com/artist/4tJS4icDFUodDyEgo77pdF",
    "youtubeProfile": "https://www.youtube.com/channel/UC0fs28BHXP78G1kNYIEwYVQ",
    "officialImageSource": "https://www.grownandsaved.com/dougied",
    "imageUrl": "assets/artists/dougie-d-approved-oct6.webp",
    "imagePosition": "48% 0%",
    "state": "TX",
    "country": "US",
    "label": "Grown And Saved",
    "sourceRegistryVerified": true
  },
  "dj bryce g": {
    "aliases": [
      "DJ Bryce G",
      "Bryce G",
      "The Joyful Noize",
      "DJ Bryce G (The Joyful Noize)"
    ],
    "website": "https://www.thejoyfulnoize.shop/",
    "instagramProfile": "https://www.instagram.com/bryceg.707/",
    "spotifyProfile": "https://open.spotify.com/artist/0zmM94Y4z1atIij6dcJAEw",
    "youtubeProfile": "https://www.youtube.com/@JoyfulNoize",
    "officialImageSource": "https://open.spotify.com/artist/0zmM94Y4z1atIij6dcJAEw",
    "imageUrl": "assets/artists/dj-bryce-g-official-portrait-oct8.jpg",
    "imagePosition": "50% 0%",
    "state": "FL",
    "country": "US",
    "label": "The Joyful Noize",
    "sourceRegistryVerified": true
  },
  "starringo": {
    "aliases": [
      "Starringo"
    ],
    "website": "https://www.starringo.com/",
    "instagramProfile": "https://www.instagram.com/iamstarringo/",
    "spotifyProfile": "https://open.spotify.com/artist/3az3UoKXQwxW9oI2Awbodj",
    "youtubeProfile": "https://www.youtube.com/@Starringo",
    "officialImageSource": "https://open.spotify.com/artist/3az3UoKXQwxW9oI2Awbodj",
    "imageUrl": "assets/artists/starringo-official-portrait-oct8.jpg",
    "imagePosition": "50% 50%",
    "state": "LA",
    "country": "US",
    "label": "RMG",
    "sourceRegistryVerified": true
  },
  "adrion butler": {
    "aliases": [
      "Adrion Butler",
      "im.adrion",
      "ABfromTX"
    ],
    "website": "https://www.adrionbutler.com/",
    "instagramProfile": "https://www.instagram.com/abfromtx/",
    "spotifyProfile": "https://open.spotify.com/artist/4IgUUuQrZ1zLIYzsuU0sT5",
    "youtubeProfile": "https://www.youtube.com/@imadrion",
    "officialImageSource": "https://open.spotify.com/artist/4IgUUuQrZ1zLIYzsuU0sT5",
    "imageUrl": "assets/artists/adrion-butler-official-portrait-oct8.jpg",
    "imagePosition": "50% 35%",
    "state": "TX",
    "country": "US",
    "label": "God Made Muzic",
    "sourceRegistryVerified": true
  },
  "garko": {
    "aliases": [
      "Garko",
      "garkogarko"
    ],
    "website": "https://linktr.ee/garkogarko",
    "instagramProfile": "https://www.instagram.com/garkogarko/",
    "spotifyProfile": "https://open.spotify.com/artist/12SyHl2a5s7Rrk4Hq2yxC4",
    "youtubeProfile": "https://www.youtube.com/@garkogarko",
    "officialImageSource": "https://open.spotify.com/artist/12SyHl2a5s7Rrk4Hq2yxC4",
    "imageUrl": "assets/artists/garko-official-portrait-oct8.jpg",
    "imagePosition": "50% 25%",
    "sourceRegistryVerified": true
  },
  "a3": {
    "aliases": [
      "A3",
      "whereisa3"
    ],
    "website": "https://www.fvr.fan/a3",
    "instagramProfile": "https://www.instagram.com/whereisa3/",
    "spotifyProfile": "https://open.spotify.com/artist/5hQa99PDLWHdKY7xc90hcq",
    "youtubeProfile": "https://www.youtube.com/channel/UCss8r4E2berwBjcXBkoe03Q",
    "officialImageSource": "https://open.spotify.com/artist/5hQa99PDLWHdKY7xc90hcq",
    "imageUrl": "assets/artists/a3-official-portrait-oct8.jpg",
    "imagePosition": "50% 35%",
    "state": "GA",
    "country": "US",
    "label": "RMG",
    "sourceRegistryVerified": true
  },
  "dason*": {
    "aliases": [
      "DASON*",
      "dasonnnnn",
      "heydason",
      "Dason",
      "dasonnnnnn"
    ],
    "website": "https://fvr.fan/dason",
    "instagramProfile": "https://www.instagram.com/dasonnnnnn/",
    "spotifyProfile": "https://open.spotify.com/artist/64btSZ47kaZiCcma0IYeDA",
    "youtubeProfile": "https://www.youtube.com/@heydason",
    "officialImageSource": "owner-supplied:codex-clipboard-5ec5eb49-3cc6-4eed-8988-58b113d354bf.png",
    "imageUrl": "assets/artists/dason-artist-supplied-oct8.png",
    "imagePosition": "50% 25%",
    "state": "TX",
    "country": "US",
    "label": "Outlandish Live",
    "sourceRegistryVerified": true
  },
  "tuví": {
    "aliases": [
      "TUVÍ",
      "Tuvi",
      "tuuuuvi"
    ],
    "website": "https://tuvi.set.bio/",
    "instagramProfile": "https://www.instagram.com/tuuuuvi/",
    "spotifyProfile": "https://open.spotify.com/artist/3mlijGStey9vcFCj2n2kJK",
    "youtubeProfile": "https://www.youtube.com/@tuvibb",
    "officialImageSource": "https://open.spotify.com/artist/3mlijGStey9vcFCj2n2kJK",
    "imageUrl": "assets/artists/tuvi-official-portrait-oct8.jpg",
    "imagePosition": "50% 20%",
    "sourceRegistryVerified": true
  },
  "epho": {
    "aliases": [
      "Epho",
      "God Made Epho",
      "godmadeepho"
    ],
    "website": "https://linktr.ee/Epho",
    "instagramProfile": "https://www.instagram.com/godmadeepho/",
    "spotifyProfile": "https://open.spotify.com/artist/6E1k9FStKYBjQfzrANVUpe",
    "youtubeProfile": "https://www.youtube.com/channel/UCQRhW_JGk5UuNgYmX-e-XKQ",
    "officialImageSource": "https://www.instagram.com/p/Dc336Txjamn/",
    "imageUrl": "assets/artists/epho-official-portrait-oct8.jpg",
    "imagePosition": "50% 20%",
    "state": "TX",
    "country": "US",
    "label": "BLDCRWN",
    "sourceRegistryVerified": true
  },
  "jxdy": {
    "aliases": [
      "Jxdy",
      "jxdyyyy",
      "JxdyMusic"
    ],
    "website": "https://linktr.ee/jxdymusic_14",
    "instagramProfile": "https://www.instagram.com/jxdyyyy/",
    "spotifyProfile": "https://open.spotify.com/artist/6nOzDwWM8IFHIFyhQ2HObr",
    "youtubeProfile": "https://www.youtube.com/@JxdyMusic",
    "officialImageSource": "https://open.spotify.com/artist/6nOzDwWM8IFHIFyhQ2HObr",
    "imageUrl": "assets/artists/jxdy-official-portrait-oct8.jpg",
    "imagePosition": "50% 50%",
    "state": "TX",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "dj geech": {
    "aliases": [
      "DJ Geech",
      "Dj Geech",
      "Geech",
      "Maleek Taylor",
      "Maleek “Geech” Taylor",
      "dj.geech"
    ],
    "website": "https://www.instagram.com/dj.geech/",
    "instagramProfile": "https://www.instagram.com/dj.geech/",
    "spotifyProfile": "https://open.spotify.com/artist/1V9M84k1Nj8NdTBwD8LE6v",
    "youtubeProfile": "https://www.youtube.com/channel/UCiapubSpR1yAoxF4sN2zelQ",
    "officialImageSource": "https://www.flavorfest.org/ourteam",
    "imageUrl": "assets/artists/dj-geech-flavorfest-official-oct8.webp",
    "imagePosition": "50% 20%",
    "state": "FL",
    "country": "US",
    "label": "Flavor Fest / Crossover Church",
    "sourceRegistryVerified": true
  },
  "stellar flo": {
    "aliases": [
      "Stellar Flo",
      "officialstellarflo"
    ],
    "website": "https://www.instagram.com/officialstellarflo/",
    "instagramProfile": "https://www.instagram.com/officialstellarflo/",
    "spotifyProfile": "https://open.spotify.com/artist/7rVi7KBUIuCwjKs3jzbrZH",
    "youtubeProfile": "https://www.youtube.com/channel/UC0t8nJdiAyFnt2h2i7essTA",
    "officialImageSource": "https://www.instagram.com/officialstellarflo/p/DYV7YPlDWxX/",
    "imageUrl": "assets/artists/stellar-flo-official-instagram-oct8.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "bo fisher": {
    "aliases": [
      "Bo Fisher",
      "bo_fisher_"
    ],
    "website": "https://linktr.ee/bofisherministries?utm_source=linktree_profile_share&ltsid=2dd3d851-bd43-443e-a57d-7f19728247c2",
    "instagramProfile": "https://www.instagram.com/bo_fisher_/",
    "spotifyProfile": "https://open.spotify.com/artist/19pSUbl8awZf5LIVGHzaXd",
    "youtubeProfile": "https://www.youtube.com/@Bo_Fisher_",
    "officialImageSource": "https://linktr.ee/bofisherministries",
    "imageUrl": "assets/artists/bo-fisher-official-linktree-oct8.webp",
    "imagePosition": "50% 35%",
    "state": "SC",
    "label": "Altar Ego Records",
    "sourceRegistryVerified": true
  },
  "tvnk": {
    "aliases": [
      "TVNK",
      "Tvnk",
      "iamtvnk"
    ],
    "website": "https://whoistvnk.com/?utm_source=ig&utm_medium=social&utm_content=link_in_bio&fbclid=PAZXh0bgNhZW0CMTEAcGRvZgJzcnRjBmFwcF9pZA85MzY2MTk3NDMzOTI0NTkAAacaPOwGyYdXv9_0fnDD8vLSOw2y0K3x7MdprXQbufknPGgOnIcmzxfR_kmQuQ_aem_kemyinVqiKY0R9O5_3zkBw",
    "instagramProfile": "https://www.instagram.com/iamtvnk/",
    "spotifyProfile": "https://open.spotify.com/artist/0KQ50V6yg5z8QZ5HevzYlq",
    "youtubeProfile": "https://www.youtube.com/@iamtvnk",
    "officialImageSource": "https://open.spotify.com/artist/0KQ50V6yg5z8QZ5HevzYlq",
    "imageUrl": "assets/artists/tvnk-official-spotify-oct8.jpg",
    "imagePosition": "50% 25%",
    "state": "MI",
    "label": "Raydar University / Trenches Collective",
    "sourceRegistryVerified": true
  },
  "eliisetapart": {
    "aliases": [
      "EliiSetApart",
      "eliisetapart"
    ],
    "website": "https://linktr.ee/eliisetapart",
    "instagramProfile": "https://www.instagram.com/eliisetapart/",
    "spotifyProfile": "https://open.spotify.com/artist/5CsIo8RUyvgNGs6wvOyO3W",
    "youtubeProfile": "https://www.youtube.com/channel/UCRBRWOLif3iee8lpW9pIR8g",
    "officialImageSource": "https://www.instagram.com/shotbywinter/p/DOXLuMKDfHF/?img_index=2",
    "imageUrl": "assets/artists/eliisetapart-official-performance-oct9.jpg",
    "imagePosition": "50% 0%",
    "state": "MN",
    "sourceRegistryVerified": true
  },
  "k'nek": {
    "aliases": [
      "K'nek",
      "K’nek",
      "Knek",
      "WesTheTech"
    ],
    "website": "https://www.westhetechproductions.com/links",
    "instagramProfile": "https://www.instagram.com/westhetech/",
    "spotifyProfile": "https://open.spotify.com/artist/0Yp83JsO8NJOSNlVqzW9Ij",
    "youtubeProfile": "https://www.youtube.com/channel/UCZBtTYhMA6Zl-luA0V1pmsQ",
    "officialImageSource": "https://www.westhetechproductions.com/knek",
    "imageUrl": "assets/artists/knek-official-portrait-oct9.jpg",
    "imagePosition": "50% 20%",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "darius mullin": {
    "aliases": [
      "Darius Mullin"
    ],
    "website": "https://www.instagram.com/dariusmullin/",
    "instagramProfile": "https://www.instagram.com/dariusmullin/",
    "spotifyProfile": "https://open.spotify.com/artist/4qsFWi68olxczVZv6xQXQP",
    "youtubeProfile": "https://www.youtube.com/@dariusmullin",
    "officialImageSource": "https://open.spotify.com/artist/4qsFWi68olxczVZv6xQXQP",
    "imageUrl": "assets/artists/darius-mullin-spotify-portrait-oct9.jpg",
    "imagePosition": "50% 20%",
    "state": "TN",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "tonyxtrotter": {
    "aliases": [
      "tonyxtrotter",
      "Tony Trotter"
    ],
    "website": "https://www.instagram.com/tonyxtrotter/",
    "instagramProfile": "https://www.instagram.com/tonyxtrotter/",
    "spotifyProfile": "https://open.spotify.com/artist/20eJqy3YU65fubCicAHHvM",
    "youtubeProfile": "https://www.youtube.com/@tonyxtrotter",
    "officialImageSource": "https://open.spotify.com/artist/20eJqy3YU65fubCicAHHvM",
    "imageUrl": "assets/artists/tonyxtrotter-official-performance-oct9.jpg",
    "imagePosition": "50% 25%",
    "state": "MO",
    "country": "US",
    "label": "Apollo Records",
    "sourceRegistryVerified": true
  },
  "milla": {
    "aliases": [
      "Milla",
      "jesussavedmilla",
      "millabw"
    ],
    "website": "https://linktr.ee/millabw",
    "instagramProfile": "https://www.instagram.com/jesussavedmilla/",
    "spotifyProfile": "https://open.spotify.com/artist/6VXFwgtoq8VKhTxJYTCegc",
    "youtubeProfile": "https://www.youtube.com/channel/UCZTFosPspTkLiabBGuGWcCQ/videos",
    "officialImageSource": "https://www.instagram.com/p/DbHoYY7EVJh/",
    "imageUrl": "assets/artists/milla-official-portrait-oct9.jpg",
    "imagePosition": "50% 30%",
    "state": "NJ",
    "sourceRegistryVerified": true
  },
  "prodigal": {
    "aliases": [
      "Prodigal",
      "prodigalmusic__",
      "Prodigalmusic"
    ],
    "website": "https://linktr.ee/Prodigalmusic",
    "instagramProfile": "https://www.instagram.com/prodigalmusic__/",
    "spotifyProfile": "https://open.spotify.com/artist/3kS91WMoaKCpETVQsiNdrb",
    "youtubeProfile": "",
    "officialImageSource": "owner-supplied:codex-clipboard-ea4bc351-dce7-489e-9d43-e96809fbbce9.png",
    "imageUrl": "assets/artists/prodigal-owner-supplied-oct9.png",
    "imagePosition": "50% 45%",
    "sourceRegistryVerified": true
  },
  "dj cam": {
    "aliases": [
      "DJ CAM",
      "DJ Cam",
      "djcam.bpm",
      "DJCam.BPM1",
      "onlyonedjcam"
    ],
    "website": "https://links.fans/djcamofficial",
    "instagramProfile": "https://www.instagram.com/djcam.bpm/",
    "spotifyProfile": "https://open.spotify.com/artist/4CUorWy2zFBDiQuqMWTkxd",
    "youtubeProfile": "https://music.youtube.com/@DJCam.BPM1",
    "officialImageSource": "https://www.instagram.com/djcam.bpm/p/DeNFljrlrI0/",
    "imageUrl": "assets/artists/dj-cam-official-oct11.jpg",
    "imagePosition": "50% 20%",
    "state": "FL",
    "sourceRegistryVerified": true
  },
  "dj mr.e": {
    "aliases": [
      "DJ Mr.E",
      "DJ Mr. E",
      "DJ Mr E",
      "DJMrEMusic",
      "Eddy Jackson"
    ],
    "website": "https://djmremusic.com/",
    "instagramProfile": "https://www.instagram.com/djmremusic/",
    "spotifyProfile": "https://open.spotify.com/artist/10REJ4p30t7vU1qYAB01Xn",
    "youtubeProfile": "https://www.youtube.com/@DJMrEMusic",
    "officialImageSource": "https://open.spotify.com/artist/10REJ4p30t7vU1qYAB01Xn",
    "imageUrl": "assets/artists/dj-mr-e-official-oct12.jpg",
    "imagePosition": "50% 20%",
    "state": "FL",
    "sourceRegistryVerified": true
  },
  "ally minju": {
    "aliases": [
      "Ally Minju",
      "allyminju",
      "prodMinju"
    ],
    "website": "https://linktr.ee/allyminju?utm_source=linktree_profile_share&ltsid=0c4532b8-409d-4678-b4ae-a38ed01a193f",
    "instagramProfile": "https://www.instagram.com/allyminju/",
    "spotifyProfile": "https://open.spotify.com/artist/3jZQxUxjnQ753paNQHHuUk",
    "youtubeProfile": "https://www.youtube.com/@allyminju/releases",
    "officialImageSource": "Artist-supplied photo via owner, October 12, 2026",
    "imageUrl": "assets/artists/ally-minju-artist-supplied-oct12.png",
    "imagePosition": "50% 50%",
    "sourceRegistryVerified": true
  },
  "bobby bendito": {
    "aliases": [
      "Bobby Bendito"
    ],
    "website": "https://linktr.ee/benditomuzik",
    "instagramProfile": "https://www.instagram.com/bobbybendito/",
    "spotifyProfile": "https://open.spotify.com/artist/6KFAXCCEXn9mKGRseRM5Ng",
    "youtubeProfile": "https://www.youtube.com/channel/UCX8BaTH8rLV_QMn0keAEBQQ",
    "officialImageSource": "https://i.scdn.co/image/ab6761670000ecd45618e1ec5a06c9830f759808",
    "imageUrl": "assets/artists/bobby-bendito-official-oct12.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "xeem": {
    "aliases": [
      "Xeem"
    ],
    "website": "https://link.me/therealxeem",
    "instagramProfile": "https://www.instagram.com/therealxeem/",
    "spotifyProfile": "https://open.spotify.com/artist/0dDTkO63rogOPK6WRBoyxK",
    "youtubeProfile": "https://www.youtube.com/@Therealxeem",
    "officialImageSource": "https://i.scdn.co/image/ab6761610000939bab7a155320b0ae4eb70c2d64",
    "imageUrl": "assets/artists/xeem-official-oct12.webp",
    "imagePosition": "50% 35%",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "th3 saga": {
    "aliases": [
      "Th3 Saga"
    ],
    "website": "https://link.me/th3saga",
    "instagramProfile": "https://www.instagram.com/th3saga/",
    "spotifyProfile": "https://open.spotify.com/artist/7jLwldFATvydUsOIiJV2Lp",
    "youtubeProfile": "https://www.youtube.com/@th3saga",
    "officialImageSource": "https://i.scdn.co/image/ab6761610000939b1a8c43e149ec6838a28bd405",
    "imageUrl": "assets/artists/th3-saga-official-oct12.webp",
    "imagePosition": "50% 50%",
    "sourceRegistryVerified": true
  },
  "toyalove": {
    "aliases": [
      "Toyalove"
    ],
    "website": "https://fvr.fan/toyalove",
    "instagramProfile": "https://www.instagram.com/toyalovemusic/",
    "spotifyProfile": "https://open.spotify.com/artist/5OoxlokuJXx0MIk9GyR1f6",
    "youtubeProfile": "https://www.youtube.com/@ToyaloveMusic",
    "officialImageSource": "https://i.scdn.co/image/ab6761670000ecd4d560eff4a8d0b02a3510a6dc",
    "imageUrl": "assets/artists/toyalove-official-oct12.jpg",
    "imagePosition": "50% 50%",
    "state": "GA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "626authentic": {
    "aliases": [
      "626authentic",
      "626 Authentic",
      "626Authentic"
    ],
    "website": "https://linktr.ee/626authentic",
    "instagramProfile": "https://www.instagram.com/626authentic/",
    "spotifyProfile": "https://open.spotify.com/artist/1jivvbSejZQAPN4jffvwmq",
    "youtubeProfile": "https://www.youtube.com/@626authentic",
    "officialImageSource": "https://open.spotify.com/artist/1jivvbSejZQAPN4jffvwmq",
    "imageUrl": "assets/artists/626authentic-official-oct12.webp",
    "imagePosition": "50% 35%",
    "sourceRegistryVerified": true
  },
  "b.e.r.i.d.o.x.": {
    "aliases": [
      "B.E.R.I.D.O.X.",
      "B.E.R.I.D.O.X",
      "BERIDOX"
    ],
    "website": "https://linktr.ee/beridox215",
    "instagramProfile": "https://www.instagram.com/beridox215/",
    "spotifyProfile": "https://open.spotify.com/artist/4IfxixaeGQotlFP4XASWlg",
    "youtubeProfile": "https://www.youtube.com/c/BERIDOX",
    "officialImageSource": "https://i.scdn.co/image/ab6761670000ecd46d3ca1c8b59e95c0df4a07f7",
    "imageUrl": "assets/artists/b-e-r-i-d-o-x-official-oct12.jpg",
    "imagePosition": "50% 30%",
    "state": "PA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "tblessing": {
    "aliases": [
      "TBlessing"
    ],
    "website": "https://www.instagram.com/tblessing_18/",
    "instagramProfile": "https://www.instagram.com/tblessing_18/",
    "spotifyProfile": "",
    "youtubeProfile": "https://www.youtube.com/@crankjrtomminique",
    "officialImageSource": "https://www.instagram.com/thelegacygroup__/reel/DCIcquwtG85/",
    "imageUrl": "assets/artists/tblessing-official-oct12.jpg",
    "imagePosition": "50% 35%",
    "sourceRegistryVerified": true
  },
  "zeke": {
    "aliases": [
      "ZEKE"
    ],
    "website": "https://bio.site/zekegarciamusic",
    "instagramProfile": "https://www.instagram.com/zekegarciamusic/",
    "spotifyProfile": "https://open.spotify.com/artist/6Ev6kM5tXjmQBCX0reDaTb",
    "youtubeProfile": "https://www.youtube.com/@zekegarciamusic",
    "officialImageSource": "https://i.scdn.co/image/ab6761670000ecd488b700340e880b550eccc2dc",
    "imageUrl": "assets/artists/zeke-official-oct12.jpg",
    "imagePosition": "50% 60%",
    "sourceRegistryVerified": true
  },
  "nigil lee": {
    "aliases": [
      "Nigil Lee",
      "Nigel Lee"
    ],
    "website": "https://linktr.ee/nigil_lee",
    "instagramProfile": "https://www.instagram.com/where_is_nigil_lee/",
    "spotifyProfile": "https://open.spotify.com/artist/6X2RxPN8oYcy7dkOdaj8sR",
    "youtubeProfile": "https://www.youtube.com/channel/UCe0Y5P1ag933WteFFYopC2w",
    "officialImageSource": "https://i.scdn.co/image/ab6761670000ecd424ffa92ec36274ff20617408",
    "imageUrl": "assets/artists/nigil-lee-official-oct12.jpg",
    "imagePosition": "50% 35%",
    "sourceRegistryVerified": true
  },
  "shaquille jones": {
    "aliases": [
      "Shaquille Jones",
      "Deacon Shaq",
      "Deacon Shaquille Jones"
    ],
    "website": "https://www.instagram.com/deacon_shaq/",
    "instagramProfile": "https://www.instagram.com/deacon_shaq/",
    "spotifyProfile": "https://open.spotify.com/artist/3ET2JIFMAmYHyQIBEfJI71",
    "youtubeProfile": "https://www.youtube.com/channel/UC2pqaxpV0a49-W_fFvrFqLQ",
    "officialImageSource": "https://i.scdn.co/image/ab6761670000ecd4ed4d3257d4eda8eb6a791c19",
    "imageUrl": "assets/artists/shaquille-jones-official-oct12.jpg",
    "imagePosition": "50% 35%",
    "sourceRegistryVerified": true
  },
  "oracle the messenger": {
    "aliases": [
      "Oracle The Messenger"
    ],
    "website": "https://www.instagram.com/oracle_the_messenger/",
    "instagramProfile": "https://www.instagram.com/oracle_the_messenger/",
    "spotifyProfile": "https://open.spotify.com/artist/000VhX6N3ZXOMhUkcdJA1E",
    "youtubeProfile": "https://www.youtube.com/@oraclethemessenger",
    "officialImageSource": "https://i.scdn.co/image/ab6761610000939b6a225b474ad7d5302ac907e5",
    "imageUrl": "assets/artists/oracle-the-messenger-official-oct12.webp",
    "imagePosition": "50% 40%",
    "sourceRegistryVerified": true
  },
  "bruh": {
    "aliases": [
      "Bruh"
    ],
    "website": "https://dastreetrevival.com/",
    "instagramProfile": "https://www.instagram.com/bruhmanjd/",
    "spotifyProfile": "https://open.spotify.com/artist/2X9sluCzo1q9BbxtFDBJiO",
    "youtubeProfile": "https://www.youtube.com/channel/UC2c8BUGQE4mD-GmYz_uyCgA",
    "officialImageSource": "https://scontent-iad3-1.cdninstagram.com/v/t51.82787-15/504381732_18085637497755576_5571523965804104527_n.jpg?stp=dst-jpg_e35_tt6&_nc_cat=110&ig_cache_key=MzY3NDE2OTQzNTAwNzAxMDEyMw%3D%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6IkNBUk9VU0VMX0lURU0ueHBpZHMuMTQ0MC5zZHIucmVndWxhcl9waG90by5DMyJ9&_nc_ohc=5dYCc_TDTZQQ7kNvwGyyPW9&_nc_oc=AdogBApqFoBwG8QFS5232580j9n8c2jzq0qZMwPzjlSLOCuz6_t_gsMfIURp_02NzZk&_nc_ad=z-m&_nc_cid=0&_nc_zt=23&_nc_ht=scontent-iad3-1.cdninstagram.com&_nc_gid=MSLb9xGUHnXW2EeB-LCElg&_nc_ss=7a22e&oh=00_AQMf9nfXac2WkxrbIu6ncfXvTUvYgy1s2m5ttXyLozCZ8w&oe=6AD30CAB",
    "imageUrl": "assets/artists/bruh-official-oct12.jpg",
    "imagePosition": "90% 40%",
    "sourceRegistryVerified": true
  },
  "joshua penn": {
    "aliases": [
      "Joshua Penn",
      "Young Joshua"
    ],
    "website": "https://linktr.ee/joshuapenn",
    "instagramProfile": "https://www.instagram.com/joshuapenn215/",
    "spotifyProfile": "https://open.spotify.com/artist/4NjO1P3SzPvAFB1I02xTUf",
    "youtubeProfile": "https://www.youtube.com/@joshuapenn215/shorts",
    "officialImageSource": "https://i.scdn.co/image/ab6761610000939bdbd42b57d5c2ef5aa9db82e8",
    "imageUrl": "assets/artists/joshua-penn-official-oct12.webp",
    "imagePosition": "50% 40%",
    "state": "PA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "pressnj": {
    "aliases": [
      "PressNJ",
      "Press NJ"
    ],
    "website": "https://ffm.bio/dxxomb6",
    "instagramProfile": "https://www.instagram.com/iampressnj/",
    "spotifyProfile": "https://open.spotify.com/artist/4WxRBpx6n3Q6Q0qOUBbZaa",
    "youtubeProfile": "https://www.youtube.com/channel/UCOgWgpzJgV9LZbSpG3UOgRA",
    "officialImageSource": "https://scontent-iad6-1.cdninstagram.com/v/t51.82787-15/711617765_18598498462037625_1707665495829563730_n.jpg?stp=dst-jpg_e35_tt6&_nc_cat=109&ig_cache_key=MzkwODU4OTk1MTIzOTI1ODI3Nw%3D%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6IkNBUk9VU0VMX0lURU0ueHBpZHMuMTA4Ni5zZHIucmVndWxhcl9waG90by5DMyJ9&_nc_ohc=fxR0-1bewD0Q7kNvwFEK3Kp&_nc_oc=AdpWBLKUnSGe14FG5KKOLm7qmgossvnqWpfgUAAshel1YKVl5FMfe73zbRWgSCygWLQ&_nc_ad=z-m&_nc_cid=0&_nc_zt=23&_nc_ht=scontent-iad6-1.cdninstagram.com&_nc_gid=40DU2kB-KdMs_AT90k8fNQ&_nc_ss=7a22e&oh=00_AQNuDy7waGd09NcfPYHl-CNZHX23-1XZxHemXdAa0wG9fA&oe=6AD2ED34",
    "imageUrl": "assets/artists/pressnj-official-oct12.jpg",
    "imagePosition": "50% 35%",
    "sourceRegistryVerified": true
  },
  "mic esco": {
    "aliases": [
      "Mic Esco"
    ],
    "website": "https://linktr.ee/Mic.Esco",
    "instagramProfile": "https://www.instagram.com/mic_esco180/",
    "spotifyProfile": "https://open.spotify.com/artist/42JgpNbw7P49FpAKEMmkb1",
    "youtubeProfile": "https://www.youtube.com/channel/UCAJQgZmtN2Z0tu8KbleqbBQ",
    "officialImageSource": "https://i.scdn.co/image/ab6761670000ecd431a5500de32865560ed22636",
    "imageUrl": "assets/artists/mic-esco-official-oct12.jpg",
    "imagePosition": "50% 25%",
    "sourceRegistryVerified": true
  },
  "sir james": {
    "aliases": [
      "Sir James"
    ],
    "website": "https://www.instagram.com/aye_sirjames/",
    "instagramProfile": "https://www.instagram.com/aye_sirjames/",
    "spotifyProfile": "https://open.spotify.com/artist/3AMeHBUOA8xN4KQZ8ISxvy",
    "youtubeProfile": "https://www.youtube.com/@ayesirjames",
    "officialImageSource": "owner-supplied:codex-clipboard-d12f8551-336a-4e6b-b87c-82ffbabf8542.png",
    "imageUrl": "assets/artists/sir-james-owner-oct13.png",
    "imagePosition": "50% 15%",
    "sourceRegistryVerified": true
  },
  "big lek": {
    "aliases": [
      "Big Lek"
    ],
    "website": "https://linktr.ee/Big_Lek116",
    "instagramProfile": "https://www.instagram.com/big_lek116/",
    "spotifyProfile": "https://open.spotify.com/artist/43VQgJQAqaO8FHNjBHgpGV",
    "youtubeProfile": "https://www.youtube.com/user/breezyCboy2",
    "officialImageSource": "owner-supplied:codex-clipboard-3632dbaf-ede3-47db-8517-371697a4d91f.png",
    "imageUrl": "assets/artists/big-lek-owner-supplied-oct12.png",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "truthsoldier": {
    "aliases": [
      "TruthSoldier",
      "Truth Soldier"
    ],
    "website": "https://linktr.ee/TruthSoldier",
    "instagramProfile": "https://www.instagram.com/truthsoldier33/",
    "spotifyProfile": "https://open.spotify.com/artist/1O3j4dgHta6VQ4m5BD5N3r",
    "youtubeProfile": "https://www.youtube.com/@TruthSoldier33",
    "officialImageSource": "https://i.scdn.co/image/ab6761670000ecd43a675b6c7b5ea3ff5aa877ca",
    "imageUrl": "assets/artists/truthsoldier-official-oct12.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "soc driz": {
    "aliases": [
      "SOC Driz",
      "S.O.C Driz"
    ],
    "website": "https://www.instagram.com/socdriz/",
    "instagramProfile": "https://www.instagram.com/socdriz/",
    "spotifyProfile": "",
    "youtubeProfile": "https://www.youtube.com/channel/UCuTIBg6X7OsBLRpvumtFdlw",
    "officialImageSource": "https://www.instagram.com/socdriz/p/DMrC6cYtMgM/",
    "imageUrl": "assets/artists/soc-driz-official-portrait-oct12.jpg",
    "imagePosition": "50% 25%",
    "sourceRegistryVerified": true
  },
  "justo chalaire": {
    "aliases": [
      "Justo Chalaire",
      "Justo"
    ],
    "website": "https://www.instagram.com/justochalaire/",
    "instagramProfile": "https://www.instagram.com/justochalaire/",
    "spotifyProfile": "https://open.spotify.com/artist/1Hp8z1Le8QmPo11sSLk8Uc",
    "youtubeProfile": "https://www.youtube.com/@justochalaire",
    "officialImageSource": "https://www.instagram.com/p/DeILxW2PSfi/",
    "imageUrl": "assets/artists/justo-chalaire-official-performance-oct12.jpg",
    "imagePosition": "50% 40%",
    "sourceRegistryVerified": true
  },
  "kyaliyah": {
    "aliases": [
      "Kyaliyah",
      "KyAliyah",
      "Ky’Aliyah",
      "Ky'Aliyah",
      "Ky Aliyah"
    ],
    "website": "https://linktr.ee/Kyaliyahh",
    "instagramProfile": "https://www.instagram.com/_kyaliyah_/",
    "spotifyProfile": "https://open.spotify.com/artist/3krDXaVAkmB70hLE4C5mN7",
    "youtubeProfile": "https://www.youtube.com/@kyaliyah1338/featured",
    "officialImageSource": "https://www.instagram.com/_kyaliyah_/p/DY_A52rjGYl/?img_index=2",
    "imageUrl": "assets/artists/kyaliyah-official-oct13.jpg",
    "imagePosition": "50% 15%",
    "sourceRegistryVerified": true
  },
  "ahmad nelson": {
    "aliases": [
      "Ahmad Nelson"
    ],
    "website": "https://www.instagram.com/_ahmad1887/",
    "instagramProfile": "https://www.instagram.com/_ahmad1887/",
    "spotifyProfile": "https://open.spotify.com/artist/0l1MUtnx6TEE3zi6sDBdFA",
    "youtubeProfile": "https://www.youtube.com/channel/UCf7qkw_-HXVI8O1nlW6rj5w",
    "officialImageSource": "https://www.instagram.com/_ahmad1887/p/DdzT9EulIgH/?img_index=2",
    "imageUrl": "assets/artists/ahmad-nelson-official-oct13.jpg",
    "imagePosition": "50% 10%",
    "sourceRegistryVerified": true
  },
  "taylented": {
    "aliases": [
      "Taylented"
    ],
    "website": "https://www.instagram.com/itstaylented/",
    "instagramProfile": "https://www.instagram.com/itstaylented/",
    "spotifyProfile": "https://open.spotify.com/artist/3IOqaQSOAsNh3zsTVOAchE",
    "youtubeProfile": "https://www.youtube.com/channel/UCRhOiRf2SYLw9QXV7NWWohQ",
    "officialImageSource": "Owner-supplied portrait, October 13, 2026",
    "imageUrl": "assets/artists/taylented-owner-oct13.png",
    "imagePosition": "50% 42%",
    "sourceRegistryVerified": true
  },
  "ricko!": {
    "aliases": [
      "ricko!"
    ],
    "website": "https://linktr.ee/rickodunine",
    "instagramProfile": "https://www.instagram.com/rickodunine/",
    "spotifyProfile": "https://open.spotify.com/artist/4DElyywux5lCNkJiFlZ3I1",
    "youtubeProfile": "https://www.youtube.com/channel/UCzHa_2yNMELdtGokPJuQSIg",
    "officialImageSource": "Artist-supplied artwork via owner, October 13, 2026",
    "imageUrl": "assets/artists/ricko-artist-supplied-oct13.png",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "rainbow israel": {
    "aliases": [
      "Rainbow Israel"
    ],
    "website": "https://www.instagram.com/rainbowisrael/",
    "instagramProfile": "https://www.instagram.com/rainbowisrael/",
    "spotifyProfile": "https://open.spotify.com/artist/5NxO5E8ULz1ye1EIEeuM98",
    "youtubeProfile": "https://www.youtube.com/channel/UCj20bKWrtGb0iEqw7Wyb8Qg",
    "officialImageSource": "owner-supplied:codex-clipboard-fcd3042c-0dda-4164-8a99-719b71bd2622.png",
    "imageUrl": "assets/artists/rainbow-israel-artist-supplied-oct15.png",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "viktor": {
    "aliases": [
      "Viktor",
      "Vik†or",
      "GodsDogViktor",
      "godsdogvlu"
    ],
    "website": "https://linktr.ee/ViktorOfficial",
    "instagramProfile": "https://www.instagram.com/godsdogvlu/",
    "spotifyProfile": "https://open.spotify.com/artist/3Q0lm43vVzULUnKqb16ouS",
    "youtubeProfile": "https://www.youtube.com/@GodsDogViktor",
    "officialImageSource": "https://open.spotify.com/artist/3Q0lm43vVzULUnKqb16ouS",
    "imageUrl": "assets/artists/viktor-2026-10-15.jpg",
    "imagePosition": "50% 0%",
    "state": "CA",
    "country": "US",
    "label": "Ghost Ride the Gospel",
    "sourceRegistryVerified": true
  },
  "zay lowly": {
    "aliases": [
      "Zay Lowly",
      "SAWVEE",
      "X-A-V Productions",
      "zaylowly_music"
    ],
    "website": "https://www.instagram.com/zaylowly_music/",
    "instagramProfile": "https://www.instagram.com/zaylowly_music/",
    "spotifyProfile": "https://open.spotify.com/artist/4tSYcZnaLqb3SYp0jgSyC0",
    "youtubeProfile": "https://www.youtube.com/@Zay_lowly",
    "officialImageSource": "https://open.spotify.com/artist/4tSYcZnaLqb3SYp0jgSyC0",
    "imageUrl": "assets/artists/zay-lowly-2026-10-15.webp",
    "imagePosition": "50% 0%",
    "state": "CA",
    "country": "US",
    "label": "Nu Wave Entertainment",
    "sourceRegistryVerified": true
  },
  "gregg styles": {
    "aliases": [
      "Gregg Styles",
      "greggstyles_"
    ],
    "website": "https://linktr.ee/greggstyles",
    "instagramProfile": "https://www.instagram.com/greggstyles_/",
    "spotifyProfile": "https://open.spotify.com/artist/2032mN96lEz5mMu13YgTvA",
    "youtubeProfile": "https://www.youtube.com/@greggstyles",
    "officialImageSource": "https://open.spotify.com/artist/2032mN96lEz5mMu13YgTvA",
    "imageUrl": "assets/artists/gregg-styles-2026-10-15.webp",
    "imagePosition": "50% 10%",
    "state": "CA",
    "country": "US",
    "label": "HOGMOB Ministries",
    "sourceRegistryVerified": true
  },
  "amos salem": {
    "aliases": [
      "Amos Salem",
      "Famos Amos",
      "amosssalem"
    ],
    "website": "https://dot.cards/famosamos74",
    "instagramProfile": "https://www.instagram.com/amosssalem/",
    "spotifyProfile": "https://open.spotify.com/artist/0d8xyXZba2pQg5Eyobot25",
    "youtubeProfile": "https://www.youtube.com/@amossalem",
    "officialImageSource": "https://open.spotify.com/artist/0d8xyXZba2pQg5Eyobot25",
    "imageUrl": "assets/artists/amos-salem-2026-10-15.jpg",
    "imagePosition": "50% 0%",
    "state": "CA",
    "sourceRegistryVerified": true
  },
  "chosen few": {
    "aliases": [
      "Chosen Few",
      "Chosen Few Music",
      "CHOSENFEWMUZIC",
      "chosenfewmuzic"
    ],
    "website": "https://chosenfewmuzic.com",
    "instagramProfile": "https://www.instagram.com/chosenfewmuzic/",
    "spotifyProfile": "https://open.spotify.com/artist/7cwyunU7dk1HLl1lgRDgrW",
    "youtubeProfile": "https://www.youtube.com/@ChosenFewMusic-c8n",
    "officialImageSource": "https://open.spotify.com/artist/7cwyunU7dk1HLl1lgRDgrW",
    "imageUrl": "assets/artists/chosen-few-2026-10-15.webp",
    "imagePosition": "50% 15%",
    "state": "CA",
    "sourceRegistryVerified": true
  },
  "jj stone": {
    "aliases": [
      "JJ Stone",
      "its_jjstone"
    ],
    "website": "https://truefreedoment.org/",
    "instagramProfile": "https://www.instagram.com/its_jjstone/",
    "spotifyProfile": "https://open.spotify.com/artist/5F7KoTb9I6k7GyMtu55Lch",
    "youtubeProfile": "https://www.youtube.com/@jjstonemusic",
    "officialImageSource": "https://drive.google.com/file/d/1RdC7Hl5SzumKH2Awj-vvKmSMMYZcTN7_/view",
    "imageUrl": "assets/artists/jj-stone-submitted-2026-10-15.png",
    "imagePosition": "50% 50%",
    "state": "SK",
    "country": "CA",
    "label": "True Freedom Entertainment",
    "sourceRegistryVerified": true
  },
  "marv": {
    "aliases": [
      "MARV",
      "Marv Rogers",
      "marvrogers"
    ],
    "website": "https://www.instagram.com/marvrogers/",
    "instagramProfile": "https://www.instagram.com/marvrogers/",
    "spotifyProfile": "https://open.spotify.com/artist/4jBiLv1a8QGElMKTozxv35",
    "youtubeProfile": "https://www.youtube.com/@MARVROGERS",
    "officialImageSource": "https://open.spotify.com/artist/4jBiLv1a8QGElMKTozxv35",
    "imageUrl": "assets/artists/marv-official-spotify-oct15.jpg",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "nate period": {
    "aliases": [
      "Nate Period",
      "Nateperiod",
      "Nate."
    ],
    "website": "https://linktr.ee/DevotedMusicOfficial",
    "instagramProfile": "https://www.instagram.com/nateperiod/",
    "spotifyProfile": "https://open.spotify.com/artist/1GleyFWOUROB314b8UlM6F",
    "youtubeProfile": "https://www.youtube.com/channel/UCs3QwNgb0-dxl_Fb5-4k6xA",
    "officialImageSource": "https://open.spotify.com/artist/1GleyFWOUROB314b8UlM6F",
    "imageUrl": "assets/artists/nate-period-official-oct16.jpg",
    "imagePosition": "50% 0%",
    "state": "VA",
    "country": "US",
    "label": "Devoted Music",
    "sourceRegistryVerified": true
  },
  "kevin \"kc\" campbell": {
    "aliases": [
      "Kevin \"KC\" Campbell",
      "Kevin KC Campbell",
      "Kevin K.C. Campbell"
    ],
    "website": "https://www.instagram.com/kevinkccampbell/",
    "instagramProfile": "https://www.instagram.com/kevinkccampbell/",
    "spotifyProfile": "https://open.spotify.com/artist/3pwMonKf5GnWs6lhfjXe5j",
    "youtubeProfile": "",
    "officialImageSource": "https://www.instagram.com/kevinkccampbell/",
    "imageUrl": "assets/artists/kevin-kc-campbell-instagram-cleanup-oct16.png",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "crown one": {
    "aliases": [
      "Crown One",
      "CrownOneSOG"
    ],
    "website": "https://crownone.kpmusicrecords.com/",
    "instagramProfile": "https://www.instagram.com/crownonesog/",
    "spotifyProfile": "https://open.spotify.com/artist/3LT4j7qHPWxOpJ8ex5Igji",
    "youtubeProfile": "https://www.youtube.com/@kpmusictv",
    "officialImageSource": "https://www.facebook.com/photo.php?fbid=835289308599815",
    "imageUrl": "assets/artists/crown-one-submitted-oct17.jpg",
    "imagePosition": "50% 0%",
    "state": "OH",
    "country": "US",
    "label": "KP Music Records",
    "sourceRegistryVerified": true
  },
  "lady cam": {
    "aliases": [
      "Lady Cam",
      "ladycammc"
    ],
    "website": "http://www.iloveladycam.com/",
    "instagramProfile": "https://www.instagram.com/ladycammc/",
    "spotifyProfile": "https://open.spotify.com/artist/1wsJxrGmgeajSrtLmWGr9i",
    "youtubeProfile": "https://www.youtube.com/LADYCAMM",
    "officialImageSource": "https://www.instagram.com/ladycammc/",
    "imageUrl": "assets/artists/lady-cam-official-oct19.jpg",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "believin stephen": {
    "aliases": [
      "Believin Stephen",
      "Believin’ Stephen",
      "Stephen Brindle",
      "believinstephen"
    ],
    "website": "https://www.instagram.com/believinstephen/",
    "instagramProfile": "https://www.instagram.com/believinstephen/",
    "spotifyProfile": "https://open.spotify.com/artist/6C7cApykc389MmY7iCEJzG",
    "youtubeProfile": "https://www.youtube.com/user/BelievinStephen",
    "officialImageSource": "https://www.instagram.com/believinstephen/p/DTRgCVNDqX6/",
    "imageUrl": "assets/artists/believin-stephen-selected-oct20.jpg",
    "imagePosition": "50% 22%",
    "sourceRegistryVerified": true
  },
  "ryan ellis": {
    "aliases": [
      "Ryan Ellis",
      "ryanellis"
    ],
    "website": "https://link.me/ryanellis",
    "instagramProfile": "https://www.instagram.com/ryanellis/",
    "spotifyProfile": "https://open.spotify.com/artist/7mkCeiRcySEQSSAMYbud5C",
    "youtubeProfile": "https://www.youtube.com/channel/UC4G3elLxexn6P44xzIqEPfA",
    "officialImageSource": "https://ryanellismusic.com/about/",
    "imageUrl": "assets/artists/ryan-ellis-press-oct20.jpg",
    "imagePosition": "55% 35%",
    "state": "CA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "kemara lynn": {
    "aliases": [
      "Kemara Lynn",
      "Kfire",
      "Kemara Stallworth"
    ],
    "website": "https://linktr.ee/kemaralynn",
    "instagramProfile": "https://www.instagram.com/kemaralynn/",
    "spotifyProfile": "https://open.spotify.com/artist/4DAuBp6fTU9YFdNe98nNtW",
    "youtubeProfile": "https://www.youtube.com/@kemaralynn",
    "officialImageSource": "https://share.icloud.com/photos/001OcZM-u99Z8XNdm9pzC_JUw",
    "imageUrl": "assets/artists/kemara-lynn-artist-submitted-oct20.jpg",
    "imagePosition": "50% 0%",
    "state": "MI",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "r3st0red": {
    "aliases": [
      "R3st0red",
      "R3ST0RED",
      "holyrockout"
    ],
    "website": "https://www.instagram.com/holyrockout/",
    "instagramProfile": "https://www.instagram.com/holyrockout/",
    "spotifyProfile": "https://open.spotify.com/artist/61hdUXk2jifcjdhVGuJLwL",
    "youtubeProfile": "https://www.youtube.com/@R3st0redmusic",
    "officialImageSource": "https://www.instagram.com/holyrockout/p/DdVBMoInMnQ/?img_index=15",
    "imageUrl": "assets/artists/r3st0red-official-oct23.jpg",
    "imagePosition": "67% 32%",
    "state": "MD",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "altar ego": {
    "aliases": [
      "Altar Ego",
      "ALtAR EGO",
      "Altar Ego Records"
    ],
    "website": "https://www.instagram.com/altaregorecords/",
    "instagramProfile": "https://www.instagram.com/altaregorecords/",
    "spotifyProfile": "https://open.spotify.com/artist/4lZP7gtShMKQthYf6o6V0K",
    "youtubeProfile": "https://www.youtube.com/@ThisIsAltarEgo",
    "officialImageSource": "https://www.instagram.com/thedripcafecolorado/p/DdR-SVHJ3Fx/",
    "imageUrl": "assets/artists/altar-ego-owner-approved-oct23.jpg",
    "imagePosition": "50% 26.6%",
    "state": "SC",
    "country": "US",
    "label": "Altar Ego Records",
    "sourceRegistryVerified": true
  },
  "trexyn": {
    "aliases": [
      "Trexyn",
      "trexynmusic"
    ],
    "website": "https://linktr.ee/TREXYN?utm_source=ig&utm_medium=social&utm_content=link_in_bio&fbclid=PAZXh0bgNhZW0CMTEAcGRvZgJzcnRjBmFwcF9pZA85MzY2MTk3NDMzOTI0NTkAAafA64W4wWaHj9Ail-dtkjGLXAnXwykc0_MssUj80dt7_YTe3exVsReHUK6iAg_aem_pGQtNpbAQvZsnl8mQF7PuA",
    "instagramProfile": "https://www.instagram.com/trexynmusic/",
    "spotifyProfile": "https://open.spotify.com/artist/2i6lLO0wkXwHTTN9pMFcFX?utm_medium=share&utm_source=linktree",
    "youtubeProfile": "https://www.youtube.com/@TrexynMusic",
    "officialImageSource": "https://www.instagram.com/p/Ddp_SyZHLUy/",
    "imageUrl": "assets/artists/trexyn-owner-selected-oct26.jpg",
    "imagePosition": "50% 70%",
    "sourceRegistryVerified": true
  },
  "qew": {
    "aliases": [
      "QEW",
      "qew_official"
    ],
    "website": "https://linktr.ee/QEWofficial",
    "instagramProfile": "https://www.instagram.com/qew_official/",
    "spotifyProfile": "https://open.spotify.com/artist/7GJBelg5G2JgssKWZtoJq7",
    "youtubeProfile": "https://www.youtube.com/channel/UCr7O7vAVOxQFAsqBrCCm3CA",
    "officialImageSource": "https://open.spotify.com/artist/7GJBelg5G2JgssKWZtoJq7",
    "imageUrl": "assets/artists/qew-official-spotify-oct27.jpg",
    "imagePosition": "50% 0%",
    "state": "NV",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "jayy brown": {
    "aliases": [
      "Jayy Brown"
    ],
    "website": "https://www.instagram.com/itsjayybrown/",
    "instagramProfile": "https://www.instagram.com/itsjayybrown/",
    "spotifyProfile": "https://open.spotify.com/artist/2fxgXM6gZJD4XlRl2Dg4hE",
    "youtubeProfile": "https://www.youtube.com/@JayyBrownOfficial",
    "officialImageSource": "https://open.spotify.com/artist/2fxgXM6gZJD4XlRl2Dg4hE",
    "imageUrl": "assets/artists/jayy-brown-owner-selected-nov2.png",
    "imagePosition": "50% 0%",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "one8tea": {
    "aliases": [
      "One8tea"
    ],
    "website": "https://one8tea.com/about-one8tea",
    "instagramProfile": "https://www.instagram.com/one8tea_kmf/",
    "spotifyProfile": "https://open.spotify.com/artist/3bdW5ELUpldSG2y6nYIItB",
    "youtubeProfile": "https://www.youtube.com/basicone8tea",
    "officialImageSource": "https://one8tea.com/about-one8tea",
    "imageUrl": "assets/artists/one8tea-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%",
    "state": "NB",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "j lubamba": {
    "aliases": [
      "J Lubamba"
    ],
    "website": "https://linktr.ee/jlubamba",
    "instagramProfile": "https://www.instagram.com/jlubamba_/",
    "spotifyProfile": "https://open.spotify.com/artist/0YEAFWgahlVVHVnisqqJm6",
    "youtubeProfile": "https://www.youtube.com/@jlubamba",
    "officialImageSource": "https://linktr.ee/jlubamba",
    "imageUrl": "assets/artists/j-lubamba-requested-instagram-oct31.jpg",
    "imagePosition": "50% 20%",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "veshone": {
    "aliases": [
      "Veshone"
    ],
    "website": "https://veshone.com/",
    "instagramProfile": "https://www.instagram.com/veshone/",
    "spotifyProfile": "https://open.spotify.com/artist/0g27gQkbTLooYbBj5THczJ",
    "youtubeProfile": "https://www.youtube.com/channel/UCAkrLavEuLEO0hTkspsevlg",
    "officialImageSource": "https://open.spotify.com/artist/0g27gQkbTLooYbBj5THczJ",
    "imageUrl": "assets/artists/veshone-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "kaden michael": {
    "aliases": [
      "Kaden Michael"
    ],
    "website": "https://www.instagram.com/k_michael_music/",
    "instagramProfile": "https://www.instagram.com/k_michael_music/",
    "spotifyProfile": "https://open.spotify.com/artist/2Uxoi2N3nQiDqdu8HYHLv1",
    "youtubeProfile": "https://www.youtube.com/@k_michael_music",
    "officialImageSource": "https://open.spotify.com/artist/2Uxoi2N3nQiDqdu8HYHLv1",
    "imageUrl": "assets/artists/kaden-michael-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "thereal d.tel": {
    "aliases": [
      "TheReal D.TeL"
    ],
    "website": "https://therealdtel.com/home",
    "instagramProfile": "https://www.instagram.com/therealdtel/",
    "spotifyProfile": "https://open.spotify.com/artist/3KWaEmoWl9ShwuQ7UB3ipO",
    "youtubeProfile": "https://www.youtube.com/@therealdtel",
    "officialImageSource": "https://open.spotify.com/artist/3KWaEmoWl9ShwuQ7UB3ipO",
    "imageUrl": "assets/artists/thereal-d-tel-official-portrait-oct31-v2.jpg",
    "imagePosition": "50% 20%",
    "sourceRegistryVerified": true
  },
  "joshua 1.9": {
    "aliases": [
      "joshua 1.9"
    ],
    "website": "https://linktr.ee/joshua1ninee",
    "instagramProfile": "https://www.instagram.com/joshua1ninee/",
    "spotifyProfile": "https://open.spotify.com/artist/31xCLL3xRRHVJWPrl4eRcj",
    "youtubeProfile": "https://www.youtube.com/channel/UC1iw2oBE5nfbKXhEdpWp-IQ",
    "officialImageSource": "https://www.instagram.com/p/DbTkXIimg12/",
    "imageUrl": "assets/artists/joshua-1-9-owner-selected-instagram-nov1.jpg",
    "imagePosition": "72% 38%",
    "sourceRegistryVerified": true
  },
  "saltie the salt shaker": {
    "aliases": [
      "Saltie the Salt Shaker",
      "Saltie"
    ],
    "website": "https://www.instagram.com/saltiethesaltshaker/",
    "instagramProfile": "https://www.instagram.com/saltiethesaltshaker/",
    "spotifyProfile": "https://open.spotify.com/artist/34g3lHUhCaaqQ5NPrK7wPY",
    "youtubeProfile": "",
    "officialImageSource": "https://open.spotify.com/artist/34g3lHUhCaaqQ5NPrK7wPY",
    "imageUrl": "assets/artists/saltie-the-salt-shaker-official-portrait-oct31-v2.jpg",
    "imagePosition": "50% 20%",
    "sourceRegistryVerified": true
  },
  "mark the prophet": {
    "aliases": [
      "Mark the Prophet"
    ],
    "website": "https://www.instagram.com/marktheprophet07/",
    "instagramProfile": "https://www.instagram.com/marktheprophet07/",
    "spotifyProfile": "https://open.spotify.com/artist/6pSaJBr00fMgZcA43Ren4T",
    "youtubeProfile": "https://www.youtube.com/channel/UCwh4Cf-CD8ZCJh1Jru3Hmqw",
    "officialImageSource": "https://www.youtube.com/channel/UCwh4Cf-CD8ZCJh1Jru3Hmqw",
    "imageUrl": "assets/artists/mark-the-prophet-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "brother q": {
    "aliases": [
      "Brother Q"
    ],
    "website": "https://g2gmuzic.com/",
    "instagramProfile": "https://www.instagram.com/brotherq723/",
    "spotifyProfile": "https://open.spotify.com/artist/3wEDddF7tutnt7vPPj8hy4",
    "youtubeProfile": "https://www.youtube.com/channel/UCi4CWo59vPvE6EVDseikKIw",
    "officialImageSource": "https://open.spotify.com/artist/3wEDddF7tutnt7vPPj8hy4",
    "imageUrl": "assets/artists/brother-q-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "carlos cristo": {
    "aliases": [
      "Carlos Cristo"
    ],
    "website": "https://www.instagram.com/carlos_cristo_official/",
    "instagramProfile": "https://www.instagram.com/carlos_cristo_official/",
    "spotifyProfile": "https://open.spotify.com/artist/1KN5PYvQAFphvRXEj7i0bm",
    "youtubeProfile": "https://www.youtube.com/@forhisglory_forever99",
    "officialImageSource": "https://www.youtube.com/@forhisglory_forever99",
    "imageUrl": "assets/artists/carlos-cristo-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "zealous.": {
    "aliases": [
      "zealous."
    ],
    "website": "https://linktr.ee/jamesteifert",
    "instagramProfile": "https://www.instagram.com/zealous.raps/",
    "spotifyProfile": "https://open.spotify.com/artist/7yRzB7a6CPyfIBe2SRvcHk",
    "youtubeProfile": "https://www.youtube.com/@zealous_raps",
    "officialImageSource": "https://open.spotify.com/artist/7yRzB7a6CPyfIBe2SRvcHk",
    "imageUrl": "assets/artists/zealous-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "tradition": {
    "aliases": [
      "Tradition"
    ],
    "website": "https://linktr.ee/tradition.christ",
    "instagramProfile": "https://www.instagram.com/tradition.christ/",
    "spotifyProfile": "https://open.spotify.com/artist/2pJFYSt5t65Wf6bK5Ii5cQ",
    "youtubeProfile": "https://www.youtube.com/playlist?list=OLAK5uy_m_5hc2hDhPn328Sm3C7mW1p6U_66c07HI",
    "officialImageSource": "https://kingdomcircuit.com/assets/artists/tradition-owner-provided-nov1.png",
    "imageUrl": "assets/artists/tradition-owner-provided-nov1.png",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "mntis": {
    "aliases": [
      "MNTIS"
    ],
    "website": "https://www.instagram.com/mantis_rap/",
    "instagramProfile": "https://www.instagram.com/mantis_rap/",
    "spotifyProfile": "https://open.spotify.com/artist/3ovZ8fuAdN3sTuOBWSsMSp",
    "youtubeProfile": "https://www.youtube.com/@mantis_rap",
    "officialImageSource": "https://kingdomcircuit.com/assets/artists/mntis-owner-provided-nov1.png",
    "imageUrl": "assets/artists/mntis-owner-provided-nov1.png",
    "imagePosition": "50% 50%",
    "sourceRegistryVerified": true
  },
  "ant lee": {
    "aliases": [
      "Ant Lee"
    ],
    "website": "https://linktr.ee/antleejr?utm_source=ig&utm_medium=social&utm_content=link_in_bio&fbclid=PAZXh0bgNhZW0CMTEAcGRvZgJzcnRjBmFwcF9pZA85MzY2MTk3NDMzOTI0NTkAAae9uQ8lYTI70kz0ZvDARn3OcPqIUhRQpruHR2nfHm9UKzwTTg8M0g4F_drJBw_aem__-FhHPG1AiqL4fcZP4aFtw",
    "instagramProfile": "https://www.instagram.com/antleejr/",
    "spotifyProfile": "https://open.spotify.com/artist/5n5UjB4Hwoqr9MpJfjFYxY?si=qQsPq3t6RfGWSQx3LBS4yw&utm_medium=share&utm_source=linktree&nd=1&dlsi=af9bded3423447af",
    "youtubeProfile": "https://www.youtube.com/@AntLeeJrOfficial/videos",
    "officialImageSource": "https://kingdomcircuit.com/assets/artists/ant-lee-owner-selected-nov1.png",
    "imageUrl": "assets/artists/ant-lee-owner-selected-nov1.png",
    "imagePosition": "78% 0%",
    "state": "ON",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "kdfromthepack": {
    "aliases": [
      "KDfromthepack"
    ],
    "website": "https://linktr.ee/kdfromthepack?utm_source=ig&utm_medium=social&utm_content=link_in_bio&fbclid=PAZXh0bgNhZW0CMTEAcGRvZgJzcnRjBmFwcF9pZA85MzY2MTk3NDMzOTI0NTkAAafUNB3PTaTQR1cBBL66NoJzm1lOVy-Ee-NSc8Bj2MQi9FR0RcN8u4Ly0BtcjQ_aem_tVrUx4YhXBI108Vi0GrOtA",
    "instagramProfile": "https://www.instagram.com/kdfromthepack/",
    "spotifyProfile": "https://open.spotify.com/artist/4okNmvwnCdNJhRQGPxUi4R?utm_medium=share&utm_source=linktree",
    "youtubeProfile": "https://www.youtube.com/@kdfromthepack/videos",
    "officialImageSource": "https://open.spotify.com/artist/4okNmvwnCdNJhRQGPxUi4R",
    "imageUrl": "assets/artists/kdfromthepack-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "fame holiday": {
    "aliases": [
      "Fame Holiday"
    ],
    "website": "https://www.instagram.com/officialfameholiday/?hl=en",
    "instagramProfile": "https://www.instagram.com/officialfameholiday/?hl=en",
    "spotifyProfile": "https://open.spotify.com/artist/2AjbOeYS0jcF0t2F0RDgNy",
    "youtubeProfile": "https://www.youtube.com/channel/UCJOyDTybz3O4Z5GG9agfjZA",
    "officialImageSource": "https://open.spotify.com/artist/2AjbOeYS0jcF0t2F0RDgNy",
    "imageUrl": "assets/artists/fame-holiday-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%",
    "state": "ON",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "matthew plante": {
    "aliases": [
      "Matthew Plante"
    ],
    "website": "https://linktr.ee/MatthewPlanteMusic",
    "instagramProfile": "https://www.instagram.com/matthewplantemusic/",
    "spotifyProfile": "https://open.spotify.com/artist/0CtdVP9Lyi66r9yxA9S40S",
    "youtubeProfile": "https://www.youtube.com/@MatthewPlanteMusic-YT",
    "officialImageSource": "https://open.spotify.com/artist/0CtdVP9Lyi66r9yxA9S40S",
    "imageUrl": "assets/artists/matthew-plante-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%",
    "state": "BC",
    "country": "CA",
    "label": "DREAM Records",
    "sourceRegistryVerified": true
  },
  "godina": {
    "aliases": [
      "GODINA"
    ],
    "website": "https://linktr.ee/godinamuzic?utm_source=ig&utm_medium=social&utm_content=link_in_bio&fbclid=PAZXh0bgNhZW0CMTEAcGRvZgJzcnRjBmFwcF9pZA85MzY2MTk3NDMzOTI0NTkAAacCDDr3KiRtClDqlShsNk6wkTgbvPAMLcor_Ykhm10DavrwSVf81bTb54vKDw_aem_MFcFSwRunPrcsBtQLJJM8g",
    "instagramProfile": "https://www.instagram.com/godina.music/",
    "spotifyProfile": "https://open.spotify.com/artist/3u7BhfPuPVFLFOqBb4oice",
    "youtubeProfile": "https://www.youtube.com/channel/UCdis1VeIUAm-5_FCEEZjutQ",
    "officialImageSource": "https://open.spotify.com/artist/3u7BhfPuPVFLFOqBb4oice",
    "imageUrl": "assets/artists/godina-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%",
    "state": "QC",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "lyrical disciple": {
    "aliases": [
      "Lyrical Disciple",
      "Timothy Abbey",
      "Timothy A. Abbey"
    ],
    "website": "https://lyricaldisciple.ca/",
    "instagramProfile": "https://www.instagram.com/lyrical.disciple/",
    "spotifyProfile": "https://open.spotify.com/artist/7cuelzrJqmyjGag6YhQifZ",
    "youtubeProfile": "https://www.youtube.com/@lyrical.disciple",
    "officialImageSource": "https://open.spotify.com/artist/7cuelzrJqmyjGag6YhQifZ",
    "imageUrl": "assets/artists/lyrical-disciple-official-portrait-oct31-v2.jpg",
    "imagePosition": "50% 20%",
    "state": "ON",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "scribe music": {
    "aliases": [
      "Scribe Music",
      "Troy Lydiate",
      "Scribe"
    ],
    "website": "https://linktr.ee/scribe_music?utm_source=ig&utm_medium=social&utm_content=link_in_bio&fbclid=PAZXh0bgNhZW0CMTEAcGRvZgJzcnRjBmFwcF9pZA85MzY2MTk3NDMzOTI0NTkAAac-4splZ2ZGp2AMMezqlCH4wCnWJbN2f3451gN0alQVTMvLdbuwNFEAj2SB0A_aem_6sMRuTYEBosX9o3bViUFGQ",
    "instagramProfile": "https://www.instagram.com/scribe_music/",
    "spotifyProfile": "https://open.spotify.com/artist/6Sje0vb62lzeO204N9yh0n",
    "youtubeProfile": "https://www.youtube.com/@ScribeMusic",
    "officialImageSource": "https://open.spotify.com/artist/6Sje0vb62lzeO204N9yh0n",
    "imageUrl": "assets/artists/scribe-music-portrait-review-oct31.png",
    "imagePosition": "50% 0%",
    "state": "BC",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "c-dot": {
    "aliases": [
      "C-DOT",
      "Chris Mackness"
    ],
    "website": "https://www.c-dot.ca/",
    "instagramProfile": "https://www.instagram.com/c.dot.official/",
    "spotifyProfile": "https://open.spotify.com/artist/6lOxQXsyXlUwyTdw13lhmE",
    "youtubeProfile": "https://www.youtube.com/@cdotmorethanmusic",
    "officialImageSource": "https://open.spotify.com/artist/6lOxQXsyXlUwyTdw13lhmE",
    "imageUrl": "assets/artists/c-dot-official-portrait-oct31-v2.jpg",
    "imagePosition": "50% 20%",
    "state": "ON",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "spencer xavier": {
    "aliases": [
      "Spencer Xavier"
    ],
    "website": "https://sxsoundoff.com/",
    "instagramProfile": "https://www.instagram.com/sxsoundoff/",
    "spotifyProfile": "https://open.spotify.com/artist/6UhA1SHLCpqViw5rO4BgVa",
    "youtubeProfile": "https://www.youtube.com/@sxsoundoff",
    "officialImageSource": "https://open.spotify.com/artist/6UhA1SHLCpqViw5rO4BgVa",
    "imageUrl": "assets/artists/spencer-xavier-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%",
    "state": "ON",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "zaire ink": {
    "aliases": [
      "Zaire Ink"
    ],
    "website": "https://www.zaireink.com/",
    "instagramProfile": "https://www.instagram.com/zaireink/",
    "spotifyProfile": "https://open.spotify.com/artist/5daJ2Ee4gUjmRM842fpLEy",
    "youtubeProfile": "https://www.youtube.com/channel/UCOEDIq39J4EToCsMGJmgckA",
    "officialImageSource": "https://open.spotify.com/artist/5daJ2Ee4gUjmRM842fpLEy",
    "imageUrl": "assets/artists/zaire-ink-portrait-review-oct31.png",
    "imagePosition": "50% 0%",
    "state": "AB",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "biz nico": {
    "aliases": [
      "Biz Nico",
      "Ralph Nicotine"
    ],
    "website": "https://linktr.ee/biznico?utm_source=linktree_profile_share&ltsid=7cb71ac3-6369-4e9f-8fa6-de35f8290f0c&utm_medium=social&utm_content=link_in_bio&fbclid=PAZXh0bgNhZW0CMTEAcGRvZgJzcnRjBmFwcF9pZA85MzY2MTk3NDMzOTI0NTkAAafLmMr79mgtWfqf1IUztLuRZeJiszjKtu7sxgZAWqE2E0yGJ4XnKct45Z4rzw_aem_8AOQ4BkoDF5VRwrBZmPtsA",
    "instagramProfile": "https://www.instagram.com/biz_nico_music/",
    "spotifyProfile": "https://open.spotify.com/artist/1k5ciLXWMrjhP3LmJrKYTN?app_destination=copy-link&si=7JMGOQLkSUm4-k3FLClESQ&utm_medium=share&utm_source=linktree&nd=1&dlsi=58b0a7e3023e4d09",
    "youtubeProfile": "https://www.youtube.com/@officialBizNicoMusic",
    "officialImageSource": "https://open.spotify.com/artist/1k5ciLXWMrjhP3LmJrKYTN",
    "imageUrl": "assets/artists/biz-nico-portrait-review-oct31.png",
    "imagePosition": "50% 0%",
    "state": "SK",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "nick betzing": {
    "aliases": [
      "Nick Betzing"
    ],
    "website": "https://www.instagram.com/nickbetzing/",
    "instagramProfile": "https://www.instagram.com/nickbetzing/",
    "spotifyProfile": "https://open.spotify.com/artist/4cceNSxdTThq6CLC2CA0bE",
    "youtubeProfile": "https://www.youtube.com/@NBzing",
    "officialImageSource": "https://open.spotify.com/artist/4cceNSxdTThq6CLC2CA0bE",
    "imageUrl": "assets/artists/nick-betzing-requested-instagram-oct31.jpg",
    "imagePosition": "50% 20%",
    "state": "MB",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "die-rek": {
    "aliases": [
      "DIE-REK",
      "Die Rek",
      "Dierek"
    ],
    "website": "https://www.instagram.com/dierek/",
    "instagramProfile": "https://www.instagram.com/dierek/",
    "spotifyProfile": "https://open.spotify.com/artist/2Tpl1wIV4fusVxhWw0LGSW",
    "youtubeProfile": "https://www.youtube.com/user/dierekonline",
    "officialImageSource": "https://open.spotify.com/artist/2Tpl1wIV4fusVxhWw0LGSW",
    "imageUrl": "assets/artists/die-rek-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%",
    "state": "ON",
    "country": "CA",
    "label": "Illect Recordings",
    "sourceRegistryVerified": true
  },
  "ayomilly": {
    "aliases": [
      "Ayomilly"
    ],
    "website": "https://www.instagram.com/ayomillyy/",
    "instagramProfile": "https://www.instagram.com/ayomillyy/",
    "spotifyProfile": "https://open.spotify.com/artist/0IuAscyArEtUaYlqRGJTLj",
    "youtubeProfile": "https://www.youtube.com/channel/UCifjwBgbK9pkWjPm8rTlFYg",
    "officialImageSource": "https://open.spotify.com/artist/0IuAscyArEtUaYlqRGJTLj",
    "imageUrl": "assets/artists/ayomilly-portrait-review-oct31.png",
    "imagePosition": "50% 0%",
    "state": "ON",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "daniel saad": {
    "aliases": [
      "Daniel Saad"
    ],
    "website": "https://iamdanielsaad.com/",
    "instagramProfile": "https://www.instagram.com/iamdanielsaad/",
    "spotifyProfile": "https://open.spotify.com/artist/6TlWmGT2JkirHlfnZjmvrw",
    "youtubeProfile": "https://www.youtube.com/channel/UCu0L740x7h92eYrN8B5-Q8w",
    "officialImageSource": "https://open.spotify.com/artist/6TlWmGT2JkirHlfnZjmvrw",
    "imageUrl": "assets/artists/daniel-saad-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%",
    "state": "QC",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "brandyin": {
    "aliases": [
      "BrandyIn"
    ],
    "website": "https://linktr.ee/BrandyIn?utm_source=ig&utm_medium=social&utm_content=link_in_bio&fbclid=PAZXh0bgNhZW0CMTEAcGRvZgJzcnRjBmFwcF9pZA85MzY2MTk3NDMzOTI0NTkAAadpXIa5_XZCS74xrZQlzCRabHoLMz2XGJ5vEdhpAfgV4C9RHsc9UXFRK2XCrg_aem_-h_CZZA7Bg1tjao80v5Pqg",
    "instagramProfile": "https://www.instagram.com/brandyinofficial/",
    "spotifyProfile": "https://open.spotify.com/artist/5rqldC1EQlqpaHrU0TWJO1",
    "youtubeProfile": "https://www.youtube.com/channel/UCwJRd8--aCOlT_rJBVkd0sw",
    "officialImageSource": "https://open.spotify.com/artist/5rqldC1EQlqpaHrU0TWJO1",
    "imageUrl": "assets/artists/brandyin-portrait-review-oct31.png",
    "imagePosition": "50% 0%",
    "state": "QC",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "loupin": {
    "aliases": [
      "Loupin",
      "Loop GG"
    ],
    "website": "https://linktr.ee/loupin",
    "instagramProfile": "https://www.instagram.com/loupin.music/",
    "spotifyProfile": "https://open.spotify.com/artist/0xEMsK4CuRWdUZ2cxbtgML",
    "youtubeProfile": "https://www.youtube.com/channel/UC2auqkrGHCzuTaUSfUb7qEg",
    "officialImageSource": "https://open.spotify.com/artist/0xEMsK4CuRWdUZ2cxbtgML",
    "imageUrl": "assets/artists/loupin-portrait-review-oct31.png",
    "imagePosition": "50% 0%",
    "state": "QC",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "jon corbin": {
    "aliases": [
      "Jon Corbin",
      "The Runaway"
    ],
    "website": "https://www.instagram.com/joncorbincreative/",
    "instagramProfile": "https://www.instagram.com/joncorbincreative/",
    "spotifyProfile": "https://open.spotify.com/artist/4layy4JKlZineBqGzkvBpM",
    "youtubeProfile": "https://www.youtube.com/@TheRunawayDotCa",
    "officialImageSource": "https://open.spotify.com/artist/4layy4JKlZineBqGzkvBpM",
    "imageUrl": "assets/artists/jon-corbin-official-portrait-oct31-v2.jpg",
    "imagePosition": "50% 20%",
    "state": "NS",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "kojo dave": {
    "aliases": [
      "Kojo Dave"
    ],
    "website": "https://www.instagram.com/kojodave__/",
    "instagramProfile": "https://www.instagram.com/kojodave__/",
    "spotifyProfile": "https://open.spotify.com/artist/2SjA4XyWd56a9VEfOoXrce",
    "youtubeProfile": "https://www.youtube.com/channel/UCqZO6rtyLKJ0cCgl47NqWYg",
    "officialImageSource": "https://open.spotify.com/artist/2SjA4XyWd56a9VEfOoXrce",
    "imageUrl": "assets/artists/kojo-dave-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%",
    "state": "ON",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "elllli": {
    "aliases": [
      "elllli",
      "Elliott"
    ],
    "website": "https://linktr.ee/elllli_music",
    "instagramProfile": "https://www.instagram.com/_.itzelliott._/",
    "spotifyProfile": "https://open.spotify.com/artist/3C2zF2KoMybEmTQQwNxk1S",
    "youtubeProfile": "",
    "officialImageSource": "https://www.instagram.com/_.itzelliott._/",
    "imageUrl": "assets/artists/elllli-owner-selected-woodland-nov6.png",
    "imagePosition": "39% 45%",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "gzeal": {
    "aliases": [
      "GZeal"
    ],
    "website": "https://linktr.ee/gzeal",
    "instagramProfile": "https://www.instagram.com/gzeal104/",
    "spotifyProfile": "https://open.spotify.com/artist/46KagDbgfOCQduqfTHbYrK",
    "youtubeProfile": "https://www.youtube.com/channel/UChGCHNHeZsMNLMpXdA4Gj5g",
    "officialImageSource": "https://www.instagram.com/gzeal104/",
    "imageUrl": "assets/artists/gzeal-official-linktree-nov4.png",
    "imagePosition": "58% 0%",
    "state": "PA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "semajay thegospelrapper": {
    "aliases": [
      "Semajay ThegospelRapper"
    ],
    "website": "https://bio.site/SemajayMusic",
    "instagramProfile": "https://www.instagram.com/semajaythegospelrapper/",
    "spotifyProfile": "https://open.spotify.com/artist/63YBvqN16iycxsrcivSF2m",
    "youtubeProfile": "",
    "officialImageSource": "https://www.instagram.com/semajaythegospelrapper/",
    "imageUrl": "assets/artists/semajay-thegospelrapper-official-bio-site-nov4.png",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "hisnamejirr": {
    "aliases": [
      "HisnameJirr"
    ],
    "website": "https://www.instagram.com/hisname_jirr/",
    "instagramProfile": "https://www.instagram.com/hisname_jirr/",
    "spotifyProfile": "https://open.spotify.com/artist/3iz7aOssbRgzYL5v5dLg21",
    "youtubeProfile": "https://www.youtube.com/channel/UCZas4fe5ANO53-vPL34ZX3g",
    "officialImageSource": "https://www.instagram.com/p/DLzqE3FAeyV/",
    "imageUrl": "assets/artists/hisnamejirr-owner-instagram-dlzqe3faeyv-nov4.jpg",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "g!ng": {
    "aliases": [
      "G!nG"
    ],
    "website": "https://linktr.ee/g_ing",
    "instagramProfile": "https://www.instagram.com/officialging17/",
    "spotifyProfile": "https://open.spotify.com/artist/6PbK7lHIBspmVr7n9KoHFC",
    "youtubeProfile": "https://www.youtube.com/channel/UC--1GCuD7a0OmLo8QFsVKkQ",
    "officialImageSource": "https://kingdomcircuit.com/assets/artists/g-ng-owner-approved-stage-nov5.png",
    "imageUrl": "assets/artists/g-ng-owner-approved-stage-nov5.png",
    "imagePosition": "45% 20%",
    "sourceRegistryVerified": true
  },
  "syl noiz": {
    "aliases": [
      "SYL noiZ"
    ],
    "website": "https://www.sylnoiz.com/",
    "instagramProfile": "https://www.instagram.com/sylnoiz/",
    "spotifyProfile": "https://open.spotify.com/artist/2OmdAhy2xwZkAyFEQPe7fq",
    "youtubeProfile": "https://www.youtube.com/@sylnoiz",
    "officialImageSource": "https://www.instagram.com/p/DY0o-h2CYig/",
    "imageUrl": "assets/artists/syl-noiz-owner-selected-dy0o-h2cyig.jpg",
    "imagePosition": "50% 25%",
    "sourceRegistryVerified": true
  },
  "lathan warlick": {
    "aliases": [
      "Lathan Warlick"
    ],
    "website": "https://www.lathanwarlick.com/",
    "instagramProfile": "https://www.instagram.com/lathanwarlick/",
    "spotifyProfile": "https://open.spotify.com/artist/6Wg68vsyRjVt7TRJsWNWSP",
    "youtubeProfile": "https://www.youtube.com/lathanwarlick",
    "officialImageSource": "https://www.instagram.com/lathanwarlick/",
    "imageUrl": "assets/artists/lathan-warlick-official-profile-nov14.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "austin white 711": {
    "aliases": [
      "Austin White 711"
    ],
    "website": "https://www.austinwhite711.com/",
    "instagramProfile": "https://www.instagram.com/austinwhite711/",
    "spotifyProfile": "https://open.spotify.com/artist/55nLrxYgd3cNP8TksFuE3O",
    "youtubeProfile": "https://www.youtube.com/@AustinWhite711VEVO",
    "officialImageSource": "https://www.instagram.com/austinwhite711/",
    "imageUrl": "assets/artists/austin-white-711-official-profile-nov14.jpg",
    "imagePosition": "50% 35%",
    "sourceRegistryVerified": true
  },
  "levi todd": {
    "aliases": [
      "Levi Todd"
    ],
    "website": "https://ffm.to/presavehome1.ODL?utm_source=ig&utm_medium=social&utm_content=link_in_bio&fbclid=PAZXh0bgNhZW0CMTEAcGRvZgJzcnRjBmFwcF9pZA85MzY2MTk3NDMzOTI0NTkAAaf4zZ1k0pjYf78kVKn7oiHZ5pIERykp1X-r2fg-Ylxl8KJwuLPzrT4bEywt-w_aem_GdubeujUfS2UbjmYWw1kHg&utm_id=97760_v0_s00_e0_tv3",
    "instagramProfile": "https://www.instagram.com/levitoddmusic/",
    "spotifyProfile": "https://open.spotify.com/artist/1aTpbM2T26gxuXWTsWL11H",
    "youtubeProfile": "https://www.youtube.com/channel/UClNt5ldm6LZXeqFrpw4Fbaw",
    "officialImageSource": "https://www.instagram.com/levitoddmusic/",
    "imageUrl": "assets/artists/levi-todd-owner-selected-dpo50l3d4ly.jpg",
    "imagePosition": "40% 20%",
    "sourceRegistryVerified": true
  },
  "47quay": {
    "aliases": [
      "47Quay"
    ],
    "website": "https://linktr.ee/x47Quay",
    "instagramProfile": "https://www.instagram.com/47quay/",
    "spotifyProfile": "https://open.spotify.com/artist/5eLk1ikbfjmyb4JdFxQ8hl",
    "youtubeProfile": "https://www.youtube.com/@x47quay",
    "officialImageSource": "https://www.instagram.com/47quay/",
    "imageUrl": "assets/artists/47quay-official-profile-nov14.jpg",
    "imagePosition": "50% 35%",
    "sourceRegistryVerified": true
  },
  "jay manwell": {
    "aliases": [
      "Jay Manwell"
    ],
    "website": "https://linktr.ee/jaymanwell",
    "instagramProfile": "https://www.instagram.com/jaymanwell/",
    "spotifyProfile": "https://open.spotify.com/artist/7MDy7SOqkdabf2wweldR0p",
    "youtubeProfile": "https://www.youtube.com/channel/UCGKO_B5uFJ2SbaVJYJ34_Vw",
    "officialImageSource": "https://www.instagram.com/jaymanwell/",
    "imageUrl": "assets/artists/jay-manwell-official-profile-nov14.jpg",
    "imagePosition": "50% 25%",
    "sourceRegistryVerified": true
  },
  "hypemanprince": {
    "aliases": [
      "HypemanPrince"
    ],
    "website": "https://linktr.ee/hypeindustries",
    "instagramProfile": "https://www.instagram.com/hypemanprince/",
    "spotifyProfile": "https://open.spotify.com/artist/0mBzBFNJ9OiOVxmmBeSKj7",
    "youtubeProfile": "https://www.youtube.com/channel/UCNo8FW9LpP57vhWJnO9cHkQ",
    "officialImageSource": "https://www.instagram.com/hypemanprince/",
    "imageUrl": "assets/artists/hypemanprince-official-profile-nov14.jpg",
    "imagePosition": "50% 40%",
    "sourceRegistryVerified": true
  },
  "fsg lexy": {
    "aliases": [
      "FSG Lexy"
    ],
    "website": "https://linktr.ee/FsgLexy",
    "instagramProfile": "https://www.instagram.com/fsglexy/",
    "spotifyProfile": "https://open.spotify.com/artist/04um1FPdQEg5sgSLXFMkIf",
    "youtubeProfile": "https://www.youtube.com/channel/UC6jylJnQ7L7PnZ0S32FvVrA",
    "officialImageSource": "https://www.instagram.com/fsglexy/",
    "imageUrl": "assets/artists/fsg-lexy-official-profile-nov14.png",
    "imagePosition": "50% 35%",
    "sourceRegistryVerified": true
  },
  "aable": {
    "aliases": [
      "Aable"
    ],
    "website": "https://bio.site/aable",
    "instagramProfile": "https://www.instagram.com/aablemusic/",
    "spotifyProfile": "https://open.spotify.com/artist/3LelS8evrI9XeIxtTOOcUw",
    "youtubeProfile": "https://www.youtube.com/@aablemusic",
    "officialImageSource": "https://www.instagram.com/aablemusic/",
    "imageUrl": "assets/artists/aable-official-profile-nov14.jpg",
    "imagePosition": "50% 28%",
    "state": "PA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "f.l.o.g.i.c.": {
    "aliases": [
      "F.L.O.G.I.C."
    ],
    "website": "https://www.flogicmusic.com/",
    "instagramProfile": "https://www.instagram.com/flogicmusic/",
    "spotifyProfile": "https://open.spotify.com/artist/0hK4w8u7HB7qPcPTZtIIin",
    "youtubeProfile": "https://www.youtube.com/@FLOGICYTC",
    "officialImageSource": "https://www.instagram.com/flogicmusic/",
    "imageUrl": "assets/artists/f-l-o-g-i-c-official-profile-nov14.jpg",
    "imagePosition": "50% 20%",
    "state": "NY",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "drebeeze da godson": {
    "aliases": [
      "DreBeeze Da Godson"
    ],
    "website": "https://linktr.ee/drebeeze_dagodson",
    "instagramProfile": "https://www.instagram.com/drebeeze_dagodson/",
    "spotifyProfile": "https://open.spotify.com/artist/2HVOHorbpCUYRkYjNuQS93",
    "youtubeProfile": "https://www.youtube.com/channel/UCVMIeuvcAGlfgXb88JgCuFg",
    "officialImageSource": "https://www.instagram.com/drebeeze_dagodson/",
    "imageUrl": "assets/artists/drebeeze-da-godson-official-profile-nov14.jpg",
    "imagePosition": "50% 25%",
    "state": "MI",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "cyfë ii": {
    "aliases": [
      "Cyfë II"
    ],
    "website": "https://www.instagram.com/cyfethe2nd/",
    "instagramProfile": "https://www.instagram.com/cyfethe2nd/",
    "spotifyProfile": "https://open.spotify.com/artist/0g4dqela7F6gOIk4wEOgOv",
    "youtubeProfile": "https://www.youtube.com/@Cyfe-II",
    "officialImageSource": "https://www.instagram.com/cyfethe2nd/",
    "imageUrl": "assets/artists/cyfe-ii-owner-selected-ddm0aauefbh.jpg",
    "imagePosition": "50% 20%",
    "state": "CO",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "cellus hamilton": {
    "aliases": [
      "Cellus Hamilton"
    ],
    "website": "https://cellushamilton.com/",
    "instagramProfile": "https://www.instagram.com/cellushamilton/",
    "spotifyProfile": "https://open.spotify.com/artist/5NwZi7VTgJ1nQ0FLkrNuuT",
    "youtubeProfile": "https://www.youtube.com/cellusofficial",
    "officialImageSource": "https://www.instagram.com/cellushamilton/",
    "imageUrl": "assets/artists/cellus-hamilton-official-profile-nov14.jpg",
    "imagePosition": "50% 30%",
    "state": "NY",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "joey deville": {
    "aliases": [
      "Joey DeVille"
    ],
    "website": "https://linktr.ee/joeyydeville",
    "instagramProfile": "https://www.instagram.com/joeyydeville/",
    "spotifyProfile": "https://open.spotify.com/artist/41WIrojbrN8er7uF1Wqnw9",
    "youtubeProfile": "https://www.youtube.com/channel/UC-da15gzabuwG3gEDJb5rgw",
    "officialImageSource": "https://www.instagram.com/joeyydeville/",
    "imageUrl": "assets/artists/joey-deville-official-profile-nov14.jpg",
    "imagePosition": "50% 20%",
    "sourceRegistryVerified": true
  },
  "ogk joshua": {
    "aliases": [
      "OGK Joshua"
    ],
    "website": "https://fvr.fan/ogkjoshua",
    "instagramProfile": "https://www.instagram.com/ogkjoshua/",
    "spotifyProfile": "https://open.spotify.com/artist/5x62K4vFOQJPBIRnfPWPJI",
    "youtubeProfile": "https://www.youtube.com/@ogkjoshua",
    "officialImageSource": "https://www.instagram.com/ogkjoshua/",
    "imageUrl": "assets/artists/ogk-joshua-official-profile-nov14.jpg",
    "imagePosition": "45% 20%",
    "state": "CA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "jason terrell": {
    "aliases": [
      "Jason Terrell"
    ],
    "website": "https://beacons.ai/jasonterrell_anb",
    "instagramProfile": "https://www.instagram.com/jasonterrell_anb/",
    "spotifyProfile": "https://open.spotify.com/artist/61INlzezCwO975Mnfih5a6",
    "youtubeProfile": "https://www.youtube.com/channel/UCjZVKLrN1faO65Vtt9D6UFg",
    "officialImageSource": "https://www.instagram.com/jasonterrell_anb/",
    "imageUrl": "assets/artists/jason-terrell-official-profile-nov14.jpg",
    "imagePosition": "55% 18%",
    "sourceRegistryVerified": true
  },
  "truwerdz": {
    "aliases": [
      "TruWerdz"
    ],
    "website": "https://truwerdzmusic.com/",
    "instagramProfile": "https://www.instagram.com/truwerdz/",
    "spotifyProfile": "https://open.spotify.com/artist/4FEHyhzbeaq9viuvEdhnoe",
    "youtubeProfile": "https://www.youtube.com/@TRUWERDZ",
    "officialImageSource": "https://www.instagram.com/truwerdz/",
    "imageUrl": "assets/artists/truwerdz-official-profile-nov14.jpg",
    "imagePosition": "50% 50%",
    "state": "NJ",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "dyp": {
    "aliases": [
      "DYP"
    ],
    "website": "https://linktr.ee/dyp",
    "instagramProfile": "https://www.instagram.com/theofficialdyp/",
    "spotifyProfile": "https://open.spotify.com/artist/6pPUUGLeFXNr6AgFnNQeuB",
    "youtubeProfile": "https://www.youtube.com/channel/UCHOFKXh6-hHWo5IFiDb-MTg",
    "officialImageSource": "https://www.instagram.com/theofficialdyp/",
    "imageUrl": "assets/artists/dyp-official-profile-nov14.jpg",
    "imagePosition": "50% 35%",
    "sourceRegistryVerified": true
  },
  "kalculus": {
    "aliases": [
      "Kalculus"
    ],
    "website": "https://linktr.ee/Kalculustherapper",
    "instagramProfile": "https://www.instagram.com/kalculustherapper/",
    "spotifyProfile": "https://open.spotify.com/artist/5PDvJmyW0Qvy4aejP520aV",
    "youtubeProfile": "https://www.youtube.com/channel/UC46pBWcK4VKD5lzmjN29ACQ",
    "officialImageSource": "https://www.instagram.com/kalculustherapper/",
    "imageUrl": "assets/artists/kalculus-official-profile-nov14.jpg",
    "imagePosition": "50% 35%",
    "state": "TX",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "sb tone": {
    "aliases": [
      "Sb Tone",
      "S.B. Tone"
    ],
    "website": "https://linktr.ee/Sbtone4one8",
    "instagramProfile": "https://www.instagram.com/sbtone.official/",
    "spotifyProfile": "https://open.spotify.com/artist/6PeEYBD8V5B27HU5TKiCwr",
    "youtubeProfile": "https://www.youtube.com/channel/UCM3VFUgJqXbuUEBegFQctdA",
    "officialImageSource": "https://www.instagram.com/sbtone.official/",
    "imageUrl": "assets/artists/sb-tone-official-profile-nov14.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "chris elijah": {
    "aliases": [
      "Chris Elijah"
    ],
    "website": "https://linktr.ee/chriselijah1k",
    "instagramProfile": "https://www.instagram.com/chriselijah/",
    "spotifyProfile": "https://open.spotify.com/artist/2icrwgIpdeSSMhdffpJN2w",
    "youtubeProfile": "https://www.youtube.com/channel/UCJjpFNobHp1UlgGwxycSQsA",
    "officialImageSource": "https://www.instagram.com/chriselijah/",
    "imageUrl": "assets/artists/chris-elijah-official-profile-nov14.jpg",
    "imagePosition": "55% 45%",
    "state": "GA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "joshuaa*": {
    "aliases": [
      "joshuaa*"
    ],
    "website": "https://linktr.ee/officialjoshuaa",
    "instagramProfile": "https://www.instagram.com/theofficialjoshuaa/",
    "spotifyProfile": "https://open.spotify.com/artist/5sxJkjbBNLFl1VRnBujr4c",
    "youtubeProfile": "https://www.youtube.com/@theofficialjoshuaa",
    "officialImageSource": "https://www.instagram.com/theofficialjoshuaa/",
    "imageUrl": "assets/artists/joshuaa-owner-selected-20261115.png",
    "imagePosition": "50% 25%",
    "sourceRegistryVerified": true
  },
  "king hez": {
    "aliases": [
      "King Hez"
    ],
    "website": "https://linktr.ee/kinghez_",
    "instagramProfile": "https://www.instagram.com/therealkinghez/",
    "spotifyProfile": "https://open.spotify.com/artist/2KIh9iOjz792c7NRZ2XP2H",
    "youtubeProfile": "https://www.youtube.com/channel/UCZ7ALKFJOhA-QEeFbGR0yvQ",
    "officialImageSource": "https://www.instagram.com/therealkinghez/",
    "imageUrl": "assets/artists/king-hez-official-profile-nov14.jpg",
    "imagePosition": "50% 25%",
    "sourceRegistryVerified": true
  },
  "verbpro 12:4": {
    "aliases": [
      "VerbPro 12:4",
      "Verb"
    ],
    "website": "https://linktr.ee/verbpro12.4",
    "instagramProfile": "https://www.instagram.com/verbpro124/",
    "spotifyProfile": "https://open.spotify.com/artist/7nqMJhiBlqeeAP6iC1VvjE",
    "youtubeProfile": "https://www.youtube.com/@verbpro124",
    "officialImageSource": "https://www.instagram.com/verbpro124/",
    "imageUrl": "assets/artists/verbpro-12-4-official-profile-nov14.jpg",
    "imagePosition": "50% 25%",
    "state": "TX",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "ryder4christ": {
    "aliases": [
      "Ryder4Christ"
    ],
    "website": "https://lnk.bio/Ryder4Christ",
    "instagramProfile": "https://www.instagram.com/ryder4christt/",
    "spotifyProfile": "https://open.spotify.com/artist/71dZ4I1OWN9f6bOhnGAEQX",
    "youtubeProfile": "https://www.youtube.com/channel/UCEYvYVZw97eYxPN7ETh2iXw",
    "officialImageSource": "https://www.instagram.com/ryder4christt/",
    "imageUrl": "assets/artists/ryder4christ-official-profile-nov14.jpg",
    "imagePosition": "50% 25%",
    "sourceRegistryVerified": true
  },
  "miz tiffany": {
    "aliases": [
      "Miz Tiffany"
    ],
    "website": "https://linktr.ee/officialmiztiffany",
    "instagramProfile": "https://www.instagram.com/officialmiztiffany/",
    "spotifyProfile": "https://open.spotify.com/artist/4diLM7OgmADzEyYPOK5aM2",
    "youtubeProfile": "https://www.youtube.com/officialmiztiffany",
    "officialImageSource": "https://www.instagram.com/officialmiztiffany/",
    "imageUrl": "assets/artists/miz-tiffany-owner-selected-dfc1apzx1bj.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "mynista": {
    "aliases": [
      "Mynista"
    ],
    "website": "https://www.mynista.com/",
    "instagramProfile": "https://www.instagram.com/mynista/",
    "spotifyProfile": "https://open.spotify.com/artist/7qsbj1dHYihNT4crQLYLFB",
    "youtubeProfile": "https://www.youtube.com/channel/UCDxn1INZff9EsF_IGwxYEZA",
    "officialImageSource": "https://www.instagram.com/mynista/",
    "imageUrl": "assets/artists/mynista-official-profile-nov14.jpg",
    "imagePosition": "50% 25%",
    "state": "PA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "plain james": {
    "aliases": [
      "Plain James"
    ],
    "website": "https://linktr.ee/plainjamesdw",
    "instagramProfile": "https://www.instagram.com/plainjamesdw/",
    "spotifyProfile": "https://open.spotify.com/artist/4aBcwMGnLwKP2kq9SD71G2",
    "youtubeProfile": "https://www.youtube.com/channel/UC-EM3ktpbSnJjRZjrcWdN0g",
    "officialImageSource": "https://www.instagram.com/plainjamesdw/",
    "imageUrl": "assets/artists/plain-james-official-profile-nov14.png",
    "imagePosition": "52% 28%",
    "sourceRegistryVerified": true
  },
  "marqus anthony": {
    "aliases": [
      "Marqus Anthony"
    ],
    "website": "https://www.marqusanthony.com/",
    "instagramProfile": "https://www.instagram.com/marqusanthony/",
    "spotifyProfile": "https://open.spotify.com/artist/3pyaq3zAwZ7nGxdP1P8pid",
    "youtubeProfile": "https://www.youtube.com/channel/UCt6W7xXCQ7UFpzt-KXO_lwQ",
    "officialImageSource": "https://www.instagram.com/marqusanthony/",
    "imageUrl": "assets/artists/marqus-anthony-official-profile-nov14.jpg",
    "imagePosition": "50% 25%",
    "state": "MI",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "j68": {
    "aliases": [
      "J68"
    ],
    "website": "https://distrokid.com/hyperfollow/j681/no-more-running/",
    "instagramProfile": "https://www.instagram.com/j68_sixeight/",
    "spotifyProfile": "https://open.spotify.com/artist/0iiyE0CcR79UqyfBI61xH5",
    "youtubeProfile": "https://www.youtube.com/@j68.sixeight",
    "officialImageSource": "https://www.instagram.com/j68_sixeight/",
    "imageUrl": "assets/artists/j68-official-profile-nov14.jpg",
    "imagePosition": "50% 25%",
    "state": "TX",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "lyrical levite": {
    "aliases": [
      "Lyrical Levite"
    ],
    "website": "https://linktr.ee/Lyrical_Levite",
    "instagramProfile": "https://www.instagram.com/reallevite/",
    "spotifyProfile": "https://open.spotify.com/artist/3Y9TVe9CzUf8ZYyo2jrGfg",
    "youtubeProfile": "https://www.youtube.com/@reallevite",
    "officialImageSource": "https://www.instagram.com/reallevite/",
    "imageUrl": "assets/artists/lyrical-levite-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "CA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "big fil": {
    "aliases": [
      "BIG FIL",
      "Big Phil"
    ],
    "website": "https://linktr.ee/bigfil904",
    "instagramProfile": "https://www.instagram.com/bigfil904/",
    "spotifyProfile": "https://open.spotify.com/artist/3Z9WkQI6AWxDCHBFeA9FDF",
    "youtubeProfile": "https://www.youtube.com/channel/UCtgaP3QWD1J_3jsXgXjMOzQ",
    "officialImageSource": "https://www.instagram.com/bigfil904/",
    "imageUrl": "assets/artists/big-fil-official-profile-nov30.jpg",
    "imagePosition": "52% 23%",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "wxlf": {
    "aliases": [
      "WXLF"
    ],
    "website": "https://linktr.ee/iamwxlf",
    "instagramProfile": "https://www.instagram.com/iamwxlf/",
    "spotifyProfile": "https://open.spotify.com/artist/7qznACJ6acDAbx0LV39BrM",
    "youtubeProfile": "https://www.youtube.com/c/WXLFUNDF",
    "officialImageSource": "https://www.instagram.com/iamwxlf/",
    "imageUrl": "assets/artists/wxlf-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "iambarabbas": {
    "aliases": [
      "IAMBARABBAS"
    ],
    "website": "https://links.dimensions.fm/IAMBARABBAS",
    "instagramProfile": "https://www.instagram.com/_iambarabbas/",
    "spotifyProfile": "https://open.spotify.com/artist/4ccNqx9lakDugmQkY61ZV0",
    "youtubeProfile": "https://www.youtube.com/@iambarabbas7",
    "officialImageSource": "https://www.instagram.com/_iambarabbas/",
    "imageUrl": "assets/artists/iambarabbas-official-profile-nov30.jpg",
    "imagePosition": "52% 31%",
    "sourceRegistryVerified": true
  },
  "king james version": {
    "aliases": [
      "King James Version",
      "King James"
    ],
    "website": "https://linktr.ee/kingjamesversi0n",
    "instagramProfile": "https://www.instagram.com/kingjamesversi0n/",
    "spotifyProfile": "https://open.spotify.com/artist/4C8dOSecawb6M8V22vBsMW",
    "youtubeProfile": "https://www.youtube.com/channel/UCZhN1-HjrKzHt_2MiH60GJA",
    "officialImageSource": "https://www.instagram.com/kingjamesversi0n/",
    "imageUrl": "assets/artists/king-james-version-official-profile-nov30.jpg",
    "imagePosition": "51% 34%",
    "sourceRegistryVerified": true
  },
  "just stevie": {
    "aliases": [
      "just stevie"
    ],
    "website": "https://linktr.ee/juststevieofficial",
    "instagramProfile": "https://www.instagram.com/juststevieofficial/",
    "spotifyProfile": "https://open.spotify.com/artist/4uZKt4YpMiNqdnAQJttNO2",
    "youtubeProfile": "https://www.youtube.com/channel/UCh8Jci7zdn03IGIveRn8OzQ",
    "officialImageSource": "https://www.instagram.com/juststevieofficial/",
    "imageUrl": "assets/artists/just-stevie-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "isaiah flames": {
    "aliases": [
      "Isaiah Flames"
    ],
    "website": "https://solo.to/isaiahflames",
    "instagramProfile": "https://www.instagram.com/isaiahflames/",
    "spotifyProfile": "https://open.spotify.com/artist/3tD1ogFDTnbb6c1XefyW6b",
    "youtubeProfile": "https://www.youtube.com/channel/UCd0oQXXYUjufcNw4-4vRCKw",
    "officialImageSource": "https://www.instagram.com/isaiahflames/",
    "imageUrl": "assets/artists/isaiah-flames-selected-dec4.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "damac": {
    "aliases": [
      "Damac"
    ],
    "website": "https://iamdamac.com/",
    "instagramProfile": "https://www.instagram.com/damacmuzik/",
    "spotifyProfile": "https://open.spotify.com/artist/2Yo1GTUILi8K6UKntxEgRT",
    "youtubeProfile": "https://www.youtube.com/channel/UC31412hq0snycraFDT0cgKg",
    "officialImageSource": "https://www.instagram.com/damacmuzik/",
    "imageUrl": "assets/artists/damac-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "lnt": {
    "aliases": [
      "LnT",
      "LNT"
    ],
    "website": "https://linktr.ee/lnt_",
    "instagramProfile": "https://www.instagram.com/iam.lnt/",
    "spotifyProfile": "https://open.spotify.com/artist/2PVlFoSBz6dQAy4HB5rc3C",
    "youtubeProfile": "https://www.youtube.com/@LnT_LnT",
    "officialImageSource": "https://www.instagram.com/iam.lnt/",
    "imageUrl": "assets/artists/lnt-official-profile-nov30.png",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "lowkey christian rapper": {
    "aliases": [
      "Lowkey Christian Rapper"
    ],
    "website": "https://linktr.ee/lowkeychristianrapper",
    "instagramProfile": "https://www.instagram.com/lowkey_christian_rapper/",
    "spotifyProfile": "https://open.spotify.com/artist/0iW0ofqmex59hlKSDJyuja",
    "youtubeProfile": "https://www.youtube.com/channel/UCGKj8TgbAGAFmR2jM9_eEBg",
    "officialImageSource": "https://www.instagram.com/lowkey_christian_rapper/",
    "imageUrl": "assets/artists/lowkey-christian-rapper-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "anewmefr": {
    "aliases": [
      "Anewmefr"
    ],
    "website": "https://linktr.ee/anewmefr",
    "instagramProfile": "https://www.instagram.com/anewmefr/",
    "spotifyProfile": "https://open.spotify.com/artist/3p61lmfWMj8mLmq2FhAs0N",
    "youtubeProfile": "https://www.youtube.com/channel/UCJIlyCK_d3uyiSiDVMjN_Wg",
    "officialImageSource": "https://www.instagram.com/anewmefr/",
    "imageUrl": "assets/artists/anewmefr-official-profile-nov30.jpg",
    "imagePosition": "52% 34%",
    "sourceRegistryVerified": true
  },
  "jah heer": {
    "aliases": [
      "Jah Heer"
    ],
    "website": "https://linktr.ee/jahheermusic",
    "instagramProfile": "https://www.instagram.com/jahheerx/",
    "spotifyProfile": "https://open.spotify.com/artist/7t7c2HsZbePsrHjo7uZhmg",
    "youtubeProfile": "https://www.youtube.com/channel/UCGlHaGtNYRI0BaMwF6_abig",
    "officialImageSource": "https://www.instagram.com/jahheerx/",
    "imageUrl": "assets/artists/jah-heer-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "da representa": {
    "aliases": [
      "Da Representa"
    ],
    "website": "https://linktr.ee/da_representa210",
    "instagramProfile": "https://www.instagram.com/da_representa210/",
    "spotifyProfile": "https://open.spotify.com/artist/4z36b3W9ZTOErWKuZiewc6",
    "youtubeProfile": "https://www.youtube.com/@darepresenta8359",
    "officialImageSource": "https://www.instagram.com/da_representa210/",
    "imageUrl": "assets/artists/da-representa-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "king chav": {
    "aliases": [
      "King Chav"
    ],
    "website": "https://www.instagram.com/iamkingchav/",
    "instagramProfile": "https://www.instagram.com/iamkingchav/",
    "spotifyProfile": "https://open.spotify.com/artist/1e5ZIHiMERAHN9fsK3sdGt",
    "youtubeProfile": "https://www.youtube.com/channel/UCYblyoMAFMIIKVky6uUHYDA",
    "officialImageSource": "https://www.instagram.com/iamkingchav/",
    "imageUrl": "assets/artists/king-chav-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "king kami": {
    "aliases": [
      "King Kami"
    ],
    "website": "https://linktr.ee/Kingkamibrand",
    "instagramProfile": "https://www.instagram.com/kingkami.official/",
    "spotifyProfile": "https://open.spotify.com/artist/21wYAV0oXUhRUvSTUdDGW9",
    "youtubeProfile": "https://www.youtube.com/channel/UC1ExZzNszQkyz69cEcvsfzw",
    "officialImageSource": "https://www.instagram.com/kingkami.official/",
    "imageUrl": "assets/artists/king-kami-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "NC",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "intellect": {
    "aliases": [
      "iNTELLECT"
    ],
    "website": "https://linktr.ee/intellect_419",
    "instagramProfile": "https://www.instagram.com/intellect_419/",
    "spotifyProfile": "https://open.spotify.com/artist/0QHayCOHLgGE7vWBHXwCYl",
    "youtubeProfile": "https://www.youtube.com/channel/UCe5ua6T_zi88b2AlshQcMnw",
    "officialImageSource": "https://www.instagram.com/intellect_419/",
    "imageUrl": "assets/artists/intellect-official-profile-nov30.jpg",
    "imagePosition": "55% 34%",
    "state": "OH",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "ilish": {
    "aliases": [
      "ILISH"
    ],
    "website": "https://temple.groover.co/ilish",
    "instagramProfile": "https://www.instagram.com/ilishmusic/",
    "spotifyProfile": "https://open.spotify.com/artist/0k9MEyUMyo7Tx0F1C1cnCi",
    "youtubeProfile": "https://www.youtube.com/channel/UCBVZOFSVLzZZ0UhsEf_tL2A",
    "officialImageSource": "https://www.instagram.com/ilishmusic/",
    "imageUrl": "assets/artists/ilish-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "e bell": {
    "aliases": [
      "E BELL"
    ],
    "website": "https://linktr.ee/ebellsound",
    "instagramProfile": "https://www.instagram.com/realebell/",
    "spotifyProfile": "https://open.spotify.com/artist/58Ia3x7gbkNZcsBYwjAopg",
    "youtubeProfile": "https://www.youtube.com/channel/UCjNkSFUypIH-UkUv4qld50g",
    "officialImageSource": "https://www.instagram.com/realebell/",
    "imageUrl": "assets/artists/e-bell-official-profile-nov30.jpg",
    "imagePosition": "50% 34%",
    "sourceRegistryVerified": true
  },
  "lu bennett": {
    "aliases": [
      "Lu Bennett"
    ],
    "website": "https://linktr.ee/realbagministries",
    "instagramProfile": "https://www.instagram.com/lubennettofficial/",
    "spotifyProfile": "https://open.spotify.com/artist/6u46KDA8iBu0djrx4Py06D",
    "youtubeProfile": "https://www.youtube.com/channel/UCo0sZOs7kKpqu0Jg2uYpEWQ",
    "officialImageSource": "https://www.instagram.com/lubennettofficial/",
    "imageUrl": "assets/artists/lu-bennett-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "NC",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "2timothy": {
    "aliases": [
      "2Timothy"
    ],
    "website": "https://linktr.ee/2timothymusic",
    "instagramProfile": "https://www.instagram.com/2timothymusic/",
    "spotifyProfile": "https://open.spotify.com/artist/29mV0acTuQF9Uq7Xz3cyCT",
    "youtubeProfile": "https://www.youtube.com/channel/UCGrqn7HOWEcEuVPHXFiqUWw",
    "officialImageSource": "https://www.instagram.com/2timothymusic/",
    "imageUrl": "assets/artists/2timothy-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "jm3": {
    "aliases": [
      "JM3"
    ],
    "website": "https://www.instagram.com/jm3fromthep/",
    "instagramProfile": "https://www.instagram.com/jm3fromthep/",
    "spotifyProfile": "https://open.spotify.com/artist/3ECkDrnMbXt17Qy0vo2n5u",
    "youtubeProfile": "https://www.youtube.com/@jm3fromthep",
    "officialImageSource": "https://www.instagram.com/jm3fromthep/",
    "imageUrl": "assets/artists/jm3-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "hi-lite real": {
    "aliases": [
      "Hi-Lite Real"
    ],
    "website": "https://linktr.ee/hilitereal",
    "instagramProfile": "https://www.instagram.com/hilitelife/",
    "spotifyProfile": "https://open.spotify.com/artist/6vPumfxgVt9IdhyXptKZut",
    "youtubeProfile": "https://www.youtube.com/c/HiLiteReal",
    "officialImageSource": "https://www.instagram.com/hilitelife/",
    "imageUrl": "assets/artists/hi-lite-real-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "GA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "habibi matt": {
    "aliases": [
      "Habibi Matt"
    ],
    "website": "https://dot.cards/habibimatt",
    "instagramProfile": "https://www.instagram.com/habibimattmusic/",
    "spotifyProfile": "https://open.spotify.com/artist/1OhjmZIrRukqn2Cs4IgFHw",
    "youtubeProfile": "https://www.youtube.com/@HabibiMattMusic",
    "officialImageSource": "https://www.instagram.com/habibimattmusic/",
    "imageUrl": "assets/artists/habibi-matt-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "justin martyr": {
    "aliases": [
      "Justin Martyr"
    ],
    "website": "https://justinmartyr305.com/",
    "instagramProfile": "https://www.instagram.com/justinmartyr305/",
    "spotifyProfile": "https://open.spotify.com/artist/3yZW8nZcCL3kVKxSIhePnN",
    "youtubeProfile": "https://www.youtube.com/@JustinMartyr305",
    "officialImageSource": "https://www.instagram.com/justinmartyr305/",
    "imageUrl": "assets/artists/justin-martyr-official-profile-nov30.jpg",
    "imagePosition": "52% 50%",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "k. cartel": {
    "aliases": [
      "K. Cartel"
    ],
    "website": "https://linktr.ee/k.cartel94",
    "instagramProfile": "https://www.instagram.com/k.cartel94/",
    "spotifyProfile": "https://open.spotify.com/artist/7EzKSVPrDUczW9HUFSZ2O9",
    "youtubeProfile": "https://www.youtube.com/channel/UCISWewVosamUanyCBv-6IWQ",
    "officialImageSource": "https://www.instagram.com/k.cartel94/",
    "imageUrl": "assets/artists/k-cartel-portrait-a8c6486002.jpg",
    "imagePosition": "50% 50%",
    "sourceRegistryVerified": true
  },
  "saint rj": {
    "aliases": [
      "SAINT RJ"
    ],
    "website": "https://linktr.ee/saintrjofficial",
    "instagramProfile": "https://www.instagram.com/saintrjofficial/",
    "spotifyProfile": "https://open.spotify.com/artist/0J6IrUfdXgS0wLFbdl4FHL",
    "youtubeProfile": "https://www.youtube.com/@saintrjofficial",
    "officialImageSource": "https://www.instagram.com/saintrjofficial/",
    "imageUrl": "assets/artists/saint-rj-official-profile-nov30.jpg",
    "imagePosition": "50% 28%",
    "sourceRegistryVerified": true
  },
  "crash muzic": {
    "aliases": [
      "Crash Muzic"
    ],
    "website": "https://dot.cards/crashmuzic",
    "instagramProfile": "https://www.instagram.com/imakecrashmuzic/",
    "spotifyProfile": "https://open.spotify.com/artist/48IiDIE9tG5dCcQeMCGciR",
    "youtubeProfile": "https://www.youtube.com/channel/UCZo4yklYU-0Um7XFYMP0QTQ",
    "officialImageSource": "https://www.instagram.com/imakecrashmuzic/",
    "imageUrl": "assets/artists/crash-muzic-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "noaj": {
    "aliases": [
      "NoaJ"
    ],
    "website": "https://linktr.ee/noaj222",
    "instagramProfile": "https://www.instagram.com/noajbytheway/",
    "spotifyProfile": "https://open.spotify.com/artist/1KH02CaqmWORQo8MX5Oe72",
    "youtubeProfile": "https://www.youtube.com/@NoaJ-ontheTrack",
    "officialImageSource": "https://www.instagram.com/noajbytheway/",
    "imageUrl": "assets/artists/noaj-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "yasherr": {
    "aliases": [
      "Yasherr"
    ],
    "website": "https://www.instagram.com/yasherr_music_zw/",
    "instagramProfile": "https://www.instagram.com/yasherr_music_zw/",
    "spotifyProfile": "https://open.spotify.com/artist/33vROnT1py2qjJtm1x9F7b",
    "youtubeProfile": "https://www.youtube.com/channel/UC-iIRlclsjmXwxw8LG4VwaA",
    "officialImageSource": "https://www.instagram.com/yasherr_music_zw/",
    "imageUrl": "assets/artists/yasherr-official-profile-nov30.jpg",
    "imagePosition": "50% 28%",
    "sourceRegistryVerified": true
  },
  "a-dub white": {
    "aliases": [
      "A-Dub White"
    ],
    "website": "https://linktr.ee/adubsmusic",
    "instagramProfile": "https://www.instagram.com/adubsmusic/",
    "spotifyProfile": "https://open.spotify.com/artist/0fIrICgUetNRbRQxq3yxyZ",
    "youtubeProfile": "https://www.youtube.com/adubsmusic1",
    "officialImageSource": "https://www.instagram.com/adubsmusic/",
    "imageUrl": "assets/artists/a-dub-white-official-profile-nov30.jpg",
    "imagePosition": "50% 32%",
    "sourceRegistryVerified": true
  },
  "christ saved jv": {
    "aliases": [
      "Christ Saved JV",
      "JV"
    ],
    "website": "https://linktr.ee/ChristSavedJV",
    "instagramProfile": "https://www.instagram.com/christsavedjv/",
    "spotifyProfile": "https://open.spotify.com/artist/0FkvFScOjWj4cIdFAyvXit",
    "youtubeProfile": "https://www.youtube.com/@ChristSavedJV",
    "officialImageSource": "https://www.instagram.com/christsavedjv/",
    "imageUrl": "assets/artists/christ-saved-jv-official-profile-nov30.jpg",
    "imagePosition": "48% 33%",
    "sourceRegistryVerified": true
  },
  "yungsoloman": {
    "aliases": [
      "YungSoloman"
    ],
    "website": "https://linktr.ee/yungsolomanmusic",
    "instagramProfile": "https://www.instagram.com/officialyungsoloman/",
    "spotifyProfile": "https://open.spotify.com/artist/2xKh5GgCyU69iqv8jJbvai",
    "youtubeProfile": "https://www.youtube.com/@yungsoloman",
    "officialImageSource": "https://www.instagram.com/officialyungsoloman/",
    "imageUrl": "assets/artists/yungsoloman-owner-dec04.jpg",
    "imagePosition": "50% 14%",
    "sourceRegistryVerified": true
  },
  "zae ortiz": {
    "aliases": [
      "Zae Ortiz"
    ],
    "website": "https://www.instagram.com/zaeortiz/",
    "instagramProfile": "https://www.instagram.com/zaeortiz/",
    "spotifyProfile": "https://open.spotify.com/artist/1SdnwUpeirigAeSNZHrgk2",
    "youtubeProfile": "https://www.youtube.com/channel/UC-rruayUa5etdVGEB3H3H6w",
    "officialImageSource": "https://www.instagram.com/zaeortiz/",
    "imageUrl": "assets/artists/zae-ortiz-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "j.fieldz": {
    "aliases": [
      "J.Fieldz"
    ],
    "website": "https://j-fieldz-godreal.merlin.site/",
    "instagramProfile": "https://www.instagram.com/j.fieldz_godreal/",
    "spotifyProfile": "https://open.spotify.com/artist/6xFT0oh4WNBe6ZGPXBNKIn",
    "youtubeProfile": "https://www.youtube.com/channel/UCg2whTRtfgnhN2hQrF4d_iw",
    "officialImageSource": "https://www.instagram.com/j.fieldz_godreal/",
    "imageUrl": "assets/artists/j-fieldz-official-profile-nov30.webp",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "lil raskull": {
    "aliases": [
      "Lil Raskull"
    ],
    "website": "https://www.instagram.com/lilraskull/",
    "instagramProfile": "https://www.instagram.com/lilraskull/",
    "spotifyProfile": "https://open.spotify.com/artist/6KFJVusHfTxj8S9YNwcVFh",
    "youtubeProfile": "https://www.youtube.com/channel/UCGhTktCWsoJIOOQ8Q5byywQ",
    "officialImageSource": "https://www.instagram.com/lilraskull/",
    "imageUrl": "assets/artists/lil-raskull-selected-dec4.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "dedge p": {
    "aliases": [
      "Dedge P"
    ],
    "website": "https://linktr.ee/dedgep",
    "instagramProfile": "https://www.instagram.com/dedgep/",
    "spotifyProfile": "https://open.spotify.com/artist/2F9mrgpHWPED2jbZUyrxsl",
    "youtubeProfile": "https://www.youtube.com/DedgeP",
    "officialImageSource": "https://www.instagram.com/dedgep/",
    "imageUrl": "assets/artists/dedge-p-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "CA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "cadence": {
    "aliases": [
      "Cadence"
    ],
    "website": "https://linktr.ee/Cadencethewitness",
    "instagramProfile": "https://www.instagram.com/cadencethewitness/",
    "spotifyProfile": "https://open.spotify.com/artist/4U0DbdtB3OEmfTVmt7hCy5",
    "youtubeProfile": "https://www.youtube.com/@cadencethewitness",
    "officialImageSource": "https://www.instagram.com/cadencethewitness/",
    "imageUrl": "assets/artists/cadence-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "joshua kriese": {
    "aliases": [
      "Joshua Kriese"
    ],
    "website": "https://linktr.ee/joshuakriese",
    "instagramProfile": "https://www.instagram.com/joshuakriesemusic/",
    "spotifyProfile": "https://open.spotify.com/artist/1LKRJxvsasCK6HSAFUUAXP",
    "youtubeProfile": "https://www.youtube.com/@joshuakriese4604",
    "officialImageSource": "https://www.instagram.com/joshuakriesemusic/",
    "imageUrl": "assets/artists/joshua-kriese-portrait-67330b7ea0.jpg",
    "imagePosition": "45% 38%",
    "sourceRegistryVerified": true
  },
  "zono": {
    "aliases": [
      "Zono"
    ],
    "website": "https://linktr.ee/zono_",
    "instagramProfile": "https://www.instagram.com/whereszono/",
    "spotifyProfile": "https://open.spotify.com/artist/3ISkgA3f7UOgAHdheH0jjp",
    "youtubeProfile": "https://www.youtube.com/@whereszono",
    "officialImageSource": "https://www.instagram.com/whereszono/",
    "imageUrl": "assets/artists/zono-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "malachi divine": {
    "aliases": [
      "Malachi Divine"
    ],
    "website": "https://linktr.ee/malachi.divine",
    "instagramProfile": "https://www.instagram.com/malachi.divine/",
    "spotifyProfile": "https://open.spotify.com/artist/1cKNjFhBc9tOQq5yypJ3H8",
    "youtubeProfile": "https://www.youtube.com/channel/UClV7WKTa0YeI0gZalFTWU6g",
    "officialImageSource": "https://www.instagram.com/malachi.divine/",
    "imageUrl": "assets/artists/malachi-divine-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "justmic": {
    "aliases": [
      "JustMic"
    ],
    "website": "https://linktr.ee/justmic",
    "instagramProfile": "https://www.instagram.com/justmic216/",
    "spotifyProfile": "https://open.spotify.com/artist/7LDCp9kNRVBADjpfj5AKXV",
    "youtubeProfile": "https://www.youtube.com/@JustMic216",
    "officialImageSource": "https://www.instagram.com/justmic216/",
    "imageUrl": "assets/artists/justmic-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "OH",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "sincere truth": {
    "aliases": [
      "Sincere Truth"
    ],
    "website": "https://linktr.ee/SincereTruth",
    "instagramProfile": "https://www.instagram.com/sinceretruthofficial/",
    "spotifyProfile": "https://open.spotify.com/artist/69BpVvDzUlOuFsYeij2hcw",
    "youtubeProfile": "https://www.youtube.com/channel/UCpCD-FXoZX-GXEztgV7hWWQ",
    "officialImageSource": "https://www.instagram.com/sinceretruthofficial/",
    "imageUrl": "assets/artists/sincere-truth-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "peace2irin": {
    "aliases": [
      "peace2irin"
    ],
    "website": "https://linktr.ee/peace2irin",
    "instagramProfile": "https://www.instagram.com/peace2irin/",
    "spotifyProfile": "https://open.spotify.com/artist/6ymTy9o52mY8r7J3udg1bI",
    "youtubeProfile": "https://www.youtube.com/@peace2irin",
    "officialImageSource": "https://www.instagram.com/peace2irin/",
    "imageUrl": "assets/artists/peace2irin-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "truthwon": {
    "aliases": [
      "TruthWon"
    ],
    "website": "https://truthwonmusic.com/",
    "instagramProfile": "https://www.instagram.com/truthwonmusic/",
    "spotifyProfile": "https://open.spotify.com/artist/6Cii0IUiNPcqCzG9jqKi45",
    "youtubeProfile": "https://www.youtube.com/channel/UC3u6IDOteHggdnXK9xO5PxA",
    "officialImageSource": "https://www.instagram.com/truthwonmusic/",
    "imageUrl": "assets/artists/truthwon-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "blayne": {
    "aliases": [
      "Blayne"
    ],
    "website": "https://movetheword.com/",
    "instagramProfile": "https://www.instagram.com/blaynemovetheword/",
    "spotifyProfile": "https://open.spotify.com/artist/6CSidgbYAG32NRxvkc2IUE",
    "youtubeProfile": "https://www.youtube.com/@blaynemovetheword",
    "officialImageSource": "https://www.instagram.com/blaynemovetheword/",
    "imageUrl": "assets/artists/blayne-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "profound artist": {
    "aliases": [
      "Profound Artist"
    ],
    "website": "https://linktr.ee/profoundartist",
    "instagramProfile": "https://www.instagram.com/profoundartist/",
    "spotifyProfile": "https://open.spotify.com/artist/77E86szHcviDnptD7VFk15",
    "youtubeProfile": "https://www.youtube.com/channel/UCJ1vHlyWoJv5sdzgbyf0l5Q",
    "officialImageSource": "https://www.instagram.com/profoundartist/",
    "imageUrl": "assets/artists/profound-artist-owner-dec05.jpg",
    "imagePosition": "50% 0%",
    "sourceRegistryVerified": true
  },
  "rajan monroe": {
    "aliases": [
      "RaJan Monroe"
    ],
    "website": "https://www.rajanmonroe.com/",
    "instagramProfile": "https://www.instagram.com/rajanmonroe/",
    "spotifyProfile": "https://open.spotify.com/artist/0oF0QUoqa0NGRgXTNtFtkT",
    "youtubeProfile": "https://www.youtube.com/@rajanmonroe",
    "officialImageSource": "https://www.instagram.com/rajanmonroe/",
    "imageUrl": "assets/artists/rajan-monroe-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "TX",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "reborn tha rebizzle": {
    "aliases": [
      "Reborn tha Rebizzle"
    ],
    "website": "https://reborntharebizzle.com/",
    "instagramProfile": "https://www.instagram.com/reborntharebizzle/",
    "spotifyProfile": "https://open.spotify.com/artist/74r0Wk6h3tijwBaePkiHtc",
    "youtubeProfile": "https://www.youtube.com/@reborntharebizzle",
    "officialImageSource": "https://www.instagram.com/reborntharebizzle/",
    "imageUrl": "assets/artists/reborn-tha-rebizzle-principles-of-life.webp",
    "imagePosition": "50% 50%",
    "state": "CT",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "yoshuathemessenger": {
    "aliases": [
      "YoshuaTheMessenger"
    ],
    "website": "https://linktr.ee/thebestmessenger",
    "instagramProfile": "https://www.instagram.com/yoshuathemesngr/",
    "spotifyProfile": "https://open.spotify.com/artist/77K2MrAJV9HbLqhcr575xz",
    "youtubeProfile": "https://www.youtube.com/@yoshuathemesngr",
    "officialImageSource": "https://www.instagram.com/yoshuathemesngr/",
    "imageUrl": "assets/artists/yoshuathemessenger-official-profile-nov30.jpg",
    "imagePosition": "52% 18%",
    "sourceRegistryVerified": true
  },
  "mvrco": {
    "aliases": [
      "MVRCO"
    ],
    "website": "https://linktr.ee/whoismvrco",
    "instagramProfile": "https://www.instagram.com/whoismvrco/",
    "spotifyProfile": "https://open.spotify.com/artist/6w2hGCpCugtppYFoMKKNo1",
    "youtubeProfile": "https://www.youtube.com/@whoismvrco",
    "officialImageSource": "https://www.instagram.com/whoismvrco/",
    "imageUrl": "assets/artists/mvrco-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "fearless4real": {
    "aliases": [
      "FEARLESS4REAL"
    ],
    "website": "https://www.instagram.com/yaboyfearless/",
    "instagramProfile": "https://www.instagram.com/yaboyfearless/",
    "spotifyProfile": "https://open.spotify.com/artist/1gRU10OI7HauiKm6voTOiD",
    "youtubeProfile": "https://www.youtube.com/channel/UC17tWRMLprhxeqK7SP49VQw",
    "officialImageSource": "https://www.instagram.com/yaboyfearless/",
    "imageUrl": "assets/artists/fearless4real-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "issa rebel": {
    "aliases": [
      "Issa Rebel"
    ],
    "website": "https://hyperfollow.com/issarebel",
    "instagramProfile": "https://www.instagram.com/issa.rebel/",
    "spotifyProfile": "https://open.spotify.com/artist/5uR1RUC8KGcbblIj8CAmy5",
    "youtubeProfile": "https://www.youtube.com/channel/UCd8z6g9GnsDmkszZuz5gicA",
    "officialImageSource": "https://www.instagram.com/issa.rebel/",
    "imageUrl": "assets/artists/issa-rebel-official-profile-nov30.jpg",
    "imagePosition": "48% 27%",
    "sourceRegistryVerified": true
  },
  "33edd": {
    "aliases": [
      "33EDD"
    ],
    "website": "https://linktr.ee/33EDD",
    "instagramProfile": "https://www.instagram.com/itsmister33/",
    "spotifyProfile": "https://open.spotify.com/artist/4GwMYa8dxwXAaQ3c59dIKU",
    "youtubeProfile": "https://www.youtube.com/@33-EDD",
    "officialImageSource": "https://www.instagram.com/itsmister33/",
    "imageUrl": "assets/artists/33edd-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "mendo": {
    "aliases": [
      "Mendo"
    ],
    "website": "https://www.instagram.com/i.am.mendo/",
    "instagramProfile": "https://www.instagram.com/i.am.mendo/",
    "spotifyProfile": "https://open.spotify.com/artist/5L5927NeroO4rvmaCMt6cd",
    "youtubeProfile": "https://www.youtube.com/channel/UCEkgPrLpCzkYWB_SrYp7IZA",
    "officialImageSource": "https://www.instagram.com/i.am.mendo/",
    "imageUrl": "assets/artists/mendo-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "the minista": {
    "aliases": [
      "The Minista"
    ],
    "website": "https://www.therealminista.com/music",
    "instagramProfile": "https://www.instagram.com/toddminista/",
    "spotifyProfile": "https://open.spotify.com/artist/2KKVLIpiTPIBtvAyH3mBLm",
    "youtubeProfile": "https://www.youtube.com/@theministaatl",
    "officialImageSource": "https://www.instagram.com/toddminista/",
    "imageUrl": "assets/artists/the-minista-official-profile-nov30.png",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "jefedapreacher": {
    "aliases": [
      "Jefedapreacher"
    ],
    "website": "https://linktr.ee/AyeJeff",
    "instagramProfile": "https://www.instagram.com/jefedapreacher/",
    "spotifyProfile": "https://open.spotify.com/artist/3qzejDKyNIauU5XErqBYo9",
    "youtubeProfile": "https://www.youtube.com/@BIGJEFE08",
    "officialImageSource": "https://www.instagram.com/jefedapreacher/",
    "imageUrl": "assets/artists/jefedapreacher-owner-dec04.jpg",
    "imagePosition": "50% 14%",
    "sourceRegistryVerified": true
  },
  "sean campbell": {
    "aliases": [
      "Sean Campbell"
    ],
    "website": "https://linktr.ee/seancofficial",
    "instagramProfile": "https://www.instagram.com/seancampbell_music/",
    "spotifyProfile": "https://open.spotify.com/artist/5NYY0rt4N8AfPk68vIpaJD",
    "youtubeProfile": "https://www.youtube.com/@SeanCampbellLive",
    "officialImageSource": "https://www.instagram.com/seancampbell_music/",
    "imageUrl": "assets/artists/sean-campbell-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "juel anthony": {
    "aliases": [
      "Juel Anthony"
    ],
    "website": "https://dot.cards/juel_anthony",
    "instagramProfile": "https://www.instagram.com/jordynjuel247/",
    "spotifyProfile": "https://open.spotify.com/artist/281M2izI9HKZFG85Yct2Pt",
    "youtubeProfile": "https://www.youtube.com/@juelanthony",
    "officialImageSource": "https://www.instagram.com/jordynjuel247/",
    "imageUrl": "assets/artists/juel-anthony-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "OH",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "prince petey": {
    "aliases": [
      "Prince Petey",
      "Petey P."
    ],
    "website": "https://linktr.ee/peteyp34",
    "instagramProfile": "https://www.instagram.com/prince.petey.18/",
    "spotifyProfile": "https://open.spotify.com/artist/3GhkdobHbdQNILwqRA6bi6",
    "youtubeProfile": "https://www.youtube.com/channel/UCf02zcMXYqTSVDqchIEsChg",
    "officialImageSource": "https://www.instagram.com/prince.petey.18/",
    "imageUrl": "assets/artists/prince-petey-owner-dec10-card.webp",
    "imagePosition": "50% 50%",
    "sourceRegistryVerified": true
  },
  "jodavsco": {
    "aliases": [
      "JoDavSco",
      "Jodavsco"
    ],
    "website": "https://linktr.ee/Jodavsco_",
    "instagramProfile": "https://www.instagram.com/jodavsco/",
    "spotifyProfile": "https://open.spotify.com/artist/2fVmmRrkulMNHGHdRUWL9a",
    "youtubeProfile": "https://www.youtube.com/channel/UCUJ9H2f45HGESaVm_LdUp8w",
    "officialImageSource": "https://www.instagram.com/jodavsco/",
    "imageUrl": "assets/artists/jodavsco-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "hope deala": {
    "aliases": [
      "Hope Deala"
    ],
    "website": "https://linktr.ee/thehopedeala",
    "instagramProfile": "https://www.instagram.com/thehopedeala/",
    "spotifyProfile": "https://open.spotify.com/artist/4JjwLV6hLbIQJe1JLu2LtQ",
    "youtubeProfile": "https://www.youtube.com/@thehopedealaofficial",
    "officialImageSource": "https://www.instagram.com/thehopedeala/",
    "imageUrl": "assets/artists/hope-deala-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "foreword nation": {
    "aliases": [
      "Foreword Nation"
    ],
    "website": "https://linktr.ee/Forewordnation",
    "instagramProfile": "https://www.instagram.com/foreword_nation_hiphop/",
    "spotifyProfile": "https://open.spotify.com/artist/5BafD5HEM3dmiJeB3hwJqp",
    "youtubeProfile": "https://www.youtube.com/channel/UCWMiifp3ceojpQfyS-X0INQ",
    "officialImageSource": "https://www.instagram.com/foreword_nation_hiphop/",
    "imageUrl": "assets/artists/foreword-nation-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "dame minor": {
    "aliases": [
      "Dame Minor"
    ],
    "website": "https://linktr.ee/dameminor",
    "instagramProfile": "https://www.instagram.com/dame.minor/",
    "spotifyProfile": "https://open.spotify.com/artist/3uuzeXwjIwrrWf0DorH6W8",
    "youtubeProfile": "https://www.youtube.com/@dameminor",
    "officialImageSource": "https://www.instagram.com/dame.minor/",
    "imageUrl": "assets/artists/dame-minor-official-profile-nov30.jpg",
    "imagePosition": "51% 19%",
    "sourceRegistryVerified": true
  },
  "ambassador ox": {
    "aliases": [
      "Ambassador Ox"
    ],
    "website": "https://www.instagram.com/lieutenant_ambassador__ox/",
    "instagramProfile": "https://www.instagram.com/lieutenant_ambassador__ox/",
    "spotifyProfile": "https://open.spotify.com/artist/59I5oKFqJ4pJM76KYaRsmG",
    "youtubeProfile": "https://www.youtube.com/@AmbassadorOx7",
    "officialImageSource": "https://www.instagram.com/lieutenant_ambassador__ox/",
    "imageUrl": "assets/artists/ambassador-ox-official-profile-nov30.jpg",
    "imagePosition": "52% 27%",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "ray2k": {
    "aliases": [
      "Ray2k"
    ],
    "website": "https://linktr.ee/ray2kmusic",
    "instagramProfile": "https://www.instagram.com/ray2kmusic/",
    "spotifyProfile": "https://open.spotify.com/artist/1ReSG3j0qRPd8HGAW9kJhL",
    "youtubeProfile": "https://www.youtube.com/@Ray2kMusic",
    "officialImageSource": "https://www.instagram.com/ray2kmusic/",
    "imageUrl": "assets/artists/ray2k-official-profile-nov30.jpg",
    "imagePosition": "53% 25%",
    "state": "NC",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "jerrell golden": {
    "aliases": [
      "Jerrell Golden"
    ],
    "website": "https://linktr.ee/jerrellgoldensr",
    "instagramProfile": "https://www.instagram.com/officialjerrellgolden/",
    "spotifyProfile": "https://open.spotify.com/artist/74BjgthM077QLUIbTUt8Gt",
    "youtubeProfile": "https://www.youtube.com/channel/UCRkA88OJM5p6SoEcgZ2sRbw",
    "officialImageSource": "https://www.instagram.com/officialjerrellgolden/",
    "imageUrl": "assets/artists/jerrell-golden-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "VA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "kingdom key": {
    "aliases": [
      "Kingdom Key"
    ],
    "website": "https://linktr.ee/kingdomkey",
    "instagramProfile": "https://www.instagram.com/kingdomkeymusic619/",
    "spotifyProfile": "https://open.spotify.com/artist/3tPHiby4GtYtGPAV0jEOff",
    "youtubeProfile": "https://www.youtube.com/channel/UClfCkeUnj14tODlS6OxdJbQ",
    "officialImageSource": "https://www.instagram.com/kingdomkeymusic619/",
    "imageUrl": "assets/artists/kingdom-key-official-profile-nov30.jpg",
    "imagePosition": "50% 42%",
    "sourceRegistryVerified": true
  },
  "liktheartist": {
    "aliases": [
      "LIKTHEARTIST",
      "LIK"
    ],
    "website": "https://4himibreathe.univer.se/",
    "instagramProfile": "https://www.instagram.com/liktheartist/",
    "spotifyProfile": "https://open.spotify.com/artist/1polg13QKovBdBa2YNCCDG",
    "youtubeProfile": "https://www.youtube.com/channel/UC2qOHlunHgbMHveEEjVUK0A",
    "officialImageSource": "https://www.instagram.com/liktheartist/",
    "imageUrl": "assets/artists/liktheartist-official-profile-nov30.jpg",
    "imagePosition": "51% 28%",
    "sourceRegistryVerified": true
  },
  "godbl3ss": {
    "aliases": [
      "GODBL3SS"
    ],
    "website": "https://linktr.ee/GODBL3SS",
    "instagramProfile": "https://www.instagram.com/gb_godbl3ss/",
    "spotifyProfile": "https://open.spotify.com/artist/68TUGbuvxtKWwtejelzqXU",
    "youtubeProfile": "https://www.youtube.com/@gb_godbl3ss",
    "officialImageSource": "https://www.instagram.com/gb_godbl3ss/",
    "imageUrl": "assets/artists/godbl3ss-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "holy ydfc": {
    "aliases": [
      "Holy YDFC",
      "Holy DFC"
    ],
    "website": "https://holyydfc.com/",
    "instagramProfile": "https://www.instagram.com/darrell.harlanjr/",
    "spotifyProfile": "https://open.spotify.com/artist/3aoPMJ35Ar6cVRjPYeK5Le",
    "youtubeProfile": "https://www.youtube.com/channel/UCPGj0co11fyWBI2REzUsWpg",
    "officialImageSource": "https://www.instagram.com/darrell.harlanjr/",
    "imageUrl": "assets/artists/holy-ydfc-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "ward": {
    "aliases": [
      "WARD"
    ],
    "website": "https://www.wardraps.com/",
    "instagramProfile": "https://www.instagram.com/wardraps/",
    "spotifyProfile": "https://open.spotify.com/artist/6GHsql1Kd2Ka20UpEOLnnV",
    "youtubeProfile": "https://www.youtube.com/@WARDraps",
    "officialImageSource": "https://www.instagram.com/wardraps/",
    "imageUrl": "assets/artists/ward-official-profile-nov30.jpg",
    "imagePosition": "50% 32%",
    "sourceRegistryVerified": true
  },
  "proclaim": {
    "aliases": [
      "Proclaim"
    ],
    "website": "https://www.instagram.com/proclaim_sos/",
    "instagramProfile": "https://www.instagram.com/proclaim_sos/",
    "spotifyProfile": "https://open.spotify.com/artist/1bGigIUVE2lV2ie6pJahNB",
    "youtubeProfile": "https://www.youtube.com/@Proclaim-SOS",
    "officialImageSource": "https://www.instagram.com/proclaim_sos/",
    "imageUrl": "assets/artists/proclaim-official-profile-nov30.jpg",
    "imagePosition": "34% 35%",
    "sourceRegistryVerified": true
  },
  "anomilli": {
    "aliases": [
      "Anomilli"
    ],
    "website": "https://www.instagram.com/anomilli/",
    "instagramProfile": "https://www.instagram.com/anomilli/",
    "spotifyProfile": "https://open.spotify.com/artist/16CvL1IzMtD70aXGuC477Z",
    "youtubeProfile": "https://www.youtube.com/@Anomilli",
    "officialImageSource": "https://www.instagram.com/anomilli/",
    "imageUrl": "assets/artists/anomilli-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "CA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "ecsile": {
    "aliases": [
      "eCsiLe"
    ],
    "website": "https://ecsile.wixsite.com/ecsileofficial",
    "instagramProfile": "https://www.instagram.com/ecsiletheemancipated/",
    "spotifyProfile": "https://open.spotify.com/artist/4HOA8p14q1q4CmZq0WGnmd",
    "youtubeProfile": "https://www.youtube.com/channel/UCJKee0EVG1Pllu28zkXNYYw",
    "officialImageSource": "https://www.instagram.com/ecsiletheemancipated/",
    "imageUrl": "assets/artists/ecsile-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "OR",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "g.g.g.": {
    "aliases": [
      "G.G.G."
    ],
    "website": "https://www.instagram.com/ggg_tbc/",
    "instagramProfile": "https://www.instagram.com/ggg_tbc/",
    "spotifyProfile": "https://open.spotify.com/artist/3glO2j3nkkcpmbYkwkuKYe",
    "youtubeProfile": "https://www.youtube.com/@gtrippled",
    "officialImageSource": "https://www.instagram.com/ggg_tbc/",
    "imageUrl": "assets/artists/g-g-g-instagram-dec07.jpg",
    "imagePosition": "50% 50%",
    "sourceRegistryVerified": true
  },
  "tiburon tha rapper": {
    "aliases": [
      "Tiburon Tha Rapper",
      "Tiburon"
    ],
    "website": "https://www.instagram.com/tiburontharapper/",
    "instagramProfile": "https://www.instagram.com/tiburontharapper/",
    "spotifyProfile": "https://open.spotify.com/artist/3OFmbcu6XJvfJU9swfUlCV",
    "youtubeProfile": "https://www.youtube.com/channel/UC3D9mkIg2y9nfGS3a8XGtbw",
    "officialImageSource": "https://www.instagram.com/tiburontharapper/",
    "imageUrl": "assets/artists/tiburon-tha-rapper-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "CA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "byron tobias": {
    "aliases": [
      "Byron Tobias",
      "B. Tobias"
    ],
    "website": "https://link.me/btobiasmusic",
    "instagramProfile": "https://www.instagram.com/btobiasmusic/",
    "spotifyProfile": "https://open.spotify.com/artist/3VdsNhPfilbU7y5C0tOhVR",
    "youtubeProfile": "https://www.youtube.com/@Byron_TI",
    "officialImageSource": "https://www.instagram.com/btobiasmusic/",
    "imageUrl": "assets/artists/byron-tobias-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "teibo": {
    "aliases": [
      "Teibo"
    ],
    "website": "https://www.instagram.com/teibomusic/",
    "instagramProfile": "https://www.instagram.com/teibomusic/",
    "spotifyProfile": "https://open.spotify.com/artist/1WuOSoxtiCdfii3ZJkry5J",
    "youtubeProfile": "https://www.youtube.com/@teibo",
    "officialImageSource": "https://www.instagram.com/teibomusic/",
    "imageUrl": "assets/artists/teibo-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "crusif": {
    "aliases": [
      "Crusif"
    ],
    "website": "https://www.instagram.com/crusifmusic/",
    "instagramProfile": "https://www.instagram.com/crusifmusic/",
    "spotifyProfile": "https://open.spotify.com/artist/2jfAujJgnKRl4j22DM5SBH",
    "youtubeProfile": "https://www.youtube.com/@CrusifMusic",
    "officialImageSource": "https://www.instagram.com/crusifmusic/",
    "imageUrl": "assets/artists/crusif-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "sourceRegistryVerified": true
  },
  "oryan latin": {
    "aliases": [
      "Oryan Latin"
    ],
    "website": "https://linktr.ee/oryanlatin",
    "instagramProfile": "https://www.instagram.com/oryanlatin/",
    "spotifyProfile": "https://open.spotify.com/artist/44zS4Jcdppgy4P4BdRjNen",
    "youtubeProfile": "https://www.youtube.com/channel/UCtkGzy2rUWi4JIRI4hi1EDg",
    "officialImageSource": "https://www.instagram.com/oryanlatin/",
    "imageUrl": "assets/artists/oryan-latin-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "TX",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "jusjames": {
    "aliases": [
      "JusJames"
    ],
    "website": "https://link.me/jusjames916",
    "instagramProfile": "https://www.instagram.com/jusjames916/",
    "spotifyProfile": "https://open.spotify.com/artist/7AGILPHsAft2UTAGpvAyDW",
    "youtubeProfile": "https://www.youtube.com/@JusJamesMusic",
    "officialImageSource": "https://www.instagram.com/jusjames916/",
    "imageUrl": "assets/artists/jusjames-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "CA",
    "country": "US",
    "sourceRegistryVerified": true
  },
  "d.i.d.a.c.t.i.c.": {
    "aliases": [
      "D.I.D.A.C.T.I.C."
    ],
    "website": "https://hyperfollow.com/didactic",
    "instagramProfile": "https://www.instagram.com/didactic318/",
    "spotifyProfile": "https://open.spotify.com/artist/4cnMKWuCf9DZ5lBCJx4qnt",
    "youtubeProfile": "https://www.youtube.com/@didactic318",
    "officialImageSource": "https://www.instagram.com/didactic318/",
    "imageUrl": "assets/artists/d-i-d-a-c-t-i-c-official-profile-nov30.jpg",
    "imagePosition": "50% 30%",
    "state": "NB",
    "country": "CA",
    "sourceRegistryVerified": true
  },
  "jdaven": {
    "aliases": [
      "JDaven"
    ],
    "website": "https://www.instagram.com/jdaven316/",
    "instagramProfile": "https://www.instagram.com/jdaven316/",
    "spotifyProfile": "https://open.spotify.com/artist/4d2eR5QHMVJV9magIR9jLd",
    "youtubeProfile": "https://www.youtube.com/@jdaven316",
    "officialImageSource": "https://www.instagram.com/jdaven316/",
    "imageUrl": "assets/artists/jdaven-official-profile-nov30.jpg",
    "imagePosition": "66% 47%",
    "sourceRegistryVerified": true
  },
  ".fable.": {
    "aliases": [
      ".Fable."
    ],
    "website": "https://linktr.ee/lermabenjamin6",
    "instagramProfile": "https://www.instagram.com/fable.raps/",
    "spotifyProfile": "https://open.spotify.com/artist/5BdsaqmMJfWUModvWg09LL",
    "youtubeProfile": "https://www.youtube.com/@24FableRaps",
    "officialImageSource": "https://www.instagram.com/fable.raps/",
    "imageUrl": "assets/artists/fable-official-profile-nov30.jpg",
    "imagePosition": "50% 34%",
    "sourceRegistryVerified": true
  },
  "landy": {
    "aliases": [
      "Landy"
    ],
    "website": "https://linktr.ee/landyemanuel7",
    "instagramProfile": "https://www.instagram.com/landy.discipleofjesus/",
    "spotifyProfile": "https://open.spotify.com/artist/28oxPTNQwtcfiinb1U6cWJ",
    "youtubeProfile": "https://www.youtube.com/@Landy.discipleofjesus",
    "officialImageSource": "https://ugc.production.linktr.ee/609c3075-b4c7-441d-9fb4-6b3db7091d19_linktree-cropped-898A1DD5-F0F3-4E17-A622-5F853A55F92F.jpeg",
    "imageUrl": "assets/artists/landy-official-profile.jpg",
    "imagePosition": "center",
    "state": "FL",
    "country": "US",
    "sourceRegistryVerified": true
  }
};
const STATIC_ARTIST_PORTRAITS = {
  "lecrae": {
    "imageUrl": "assets/artists/lecrae-saved.webp",
    "imagePosition": "center"
  },
  "hulvey": {
    "imageUrl": "assets/artists/hulvey-saved.webp",
    "imagePosition": "center"
  },
  "kb": {
    "imageUrl": "assets/artists/kb-saved.jpg",
    "imagePosition": "center"
  },
  "caleb gordon": {
    "imageUrl": "assets/artists/caleb-gordon-primary.jpg",
    "imagePosition": "center"
  },
  "andy mineo": {
    "imageUrl": "assets/artists/andy-mineo-saved.webp",
    "imagePosition": "center"
  },
  "nobigdyl.": {
    "imageUrl": "assets/artists/nobigdyl-saved.webp",
    "imagePosition": "center"
  },
  "1k phew": {
    "imageUrl": "assets/artists/1k-phew-owner-oct13.png",
    "imagePosition": "50% 0%"
  },
  "miles minnick": {
    "imageUrl": "assets/artists/miles-minnick-saved.webp",
    "imagePosition": "center"
  },
  "jon keith": {
    "imageUrl": "assets/artists/jon-keith-saved.webp",
    "imagePosition": "center"
  },
  "tedashii": {
    "imageUrl": "assets/artists/tedashii-saved.jpg",
    "imagePosition": "center"
  },
  "trip lee": {
    "imageUrl": "assets/artists/trip-lee-saved.webp",
    "imagePosition": "center"
  },
  "flame": {
    "imageUrl": "assets/artists/flame-saved.webp",
    "imagePosition": "center"
  },
  "scootie wop": {
    "imageUrl": "assets/artists/scootie-wop-saved.webp",
    "imagePosition": "center"
  },
  "aaron cole": {
    "imageUrl": "assets/artists/aaron-cole-saved.webp",
    "imagePosition": "center"
  },
  "whatuprg": {
    "imageUrl": "assets/artists/whatuprg-saved.jpg",
    "imagePosition": "center"
  },
  "anike": {
    "imageUrl": "assets/artists/anike-saved.webp",
    "imagePosition": "center"
  },
  "limoblaze": {
    "imageUrl": "assets/artists/limoblaze-saved.webp",
    "imagePosition": "center"
  },
  "jackie hill perry": {
    "imageUrl": "assets/artists/jackie-hill-perry-saved.webp",
    "imagePosition": "center"
  },
  "social club misfits": {
    "imageUrl": "assets/artists/social-club-misfits-saved.webp",
    "imagePosition": "center"
  },
  "steven malcolm": {
    "imageUrl": "assets/artists/steven-malcolm-saved.webp",
    "imagePosition": "center"
  },
  "gawvi": {
    "imageUrl": "assets/artists/gawvi-saved.webp",
    "imagePosition": "center"
  },
  "egr": {
    "imageUrl": "assets/artists/egr-spotify-primary.jpg",
    "imagePosition": "50% 0%"
  },
  "mike malagies": {
    "imageUrl": "assets/artists/mike-malagies-official-hires-oct22.webp",
    "imagePosition": "50% 35%"
  },
  "fern": {
    "imageUrl": "assets/artists/fern-saved.webp",
    "imagePosition": "center"
  },
  "marty": {
    "imageUrl": "assets/artists/marty-cleaned-oct19.png",
    "imagePosition": "50% 30%"
  },
  "brvndonp": {
    "imageUrl": "assets/artists/brvndonp-saved.webp",
    "imagePosition": "center"
  },
  "skema boy": {
    "imageUrl": "assets/artists/skema-boy.webp",
    "imagePosition": "center"
  },
  "zauntee": {
    "imageUrl": "assets/artists/zauntee.webp",
    "imagePosition": "50% 32%"
  },
  "bizzle": {
    "imageUrl": "assets/artists/bizzle.webp",
    "imagePosition": "50% 0%"
  },
  "derek minor": {
    "imageUrl": "assets/artists/derek-minor-saved.webp",
    "imagePosition": "center"
  },
  "canon": {
    "imageUrl": "assets/artists/canon-saved.webp",
    "imagePosition": "center"
  },
  "parris chariz": {
    "imageUrl": "assets/artists/parris-chariz-saved.jpg",
    "imagePosition": "center"
  },
  "aklesso": {
    "imageUrl": "assets/artists/aklesso-saved.jpg",
    "imagePosition": "center"
  },
  "tommy zuko": {
    "imageUrl": "assets/artists/tommy-zuko-saved.jpg",
    "imagePosition": "center"
  },
  "sevin": {
    "imageUrl": "assets/artists/sevin.webp",
    "imagePosition": "50% 30%"
  },
  "da' t.r.u.t.h.": {
    "imageUrl": "assets/artists/da-t-r-u-t-h-saved.webp",
    "imagePosition": "center"
  },
  "wordsplayed": {
    "imageUrl": "assets/artists/wordsplayed-saved.webp",
    "imagePosition": "center"
  },
  "forrest frank": {
    "imageUrl": "assets/artists/forrest-frank-saved.webp",
    "imagePosition": "center"
  },
  "indie tribe.": {
    "imageUrl": "assets/artists/indie-tribe-saved.webp",
    "imagePosition": "center"
  },
  "brenno": {
    "imageUrl": "assets/artists/brenno-saved.jpg",
    "imagePosition": "center"
  },
  "shepherd": {
    "imageUrl": "assets/artists/shepherd-saved.webp",
    "imagePosition": "center"
  },
  "kai uriah": {
    "imageUrl": "assets/artists/kai-uriah-saved.jpg",
    "imagePosition": "center"
  },
  "hyper fenton": {
    "imageUrl": "assets/artists/hyper-fenton-saved.webp",
    "imagePosition": "center"
  },
  "brea miles": {
    "imageUrl": "assets/artists/brea-miles-saved.webp",
    "imagePosition": "center"
  },
  "issac mansfield": {
    "imageUrl": "assets/artists/issac-mansfield-saved.webp",
    "imagePosition": "center"
  },
  "tylan1k": {
    "imageUrl": "assets/artists/tylan1k-saved.jpg",
    "imagePosition": "center"
  },
  "jabari heavens": {
    "imageUrl": "assets/artists/jabari-heavens-saved.webp",
    "imagePosition": "center"
  },
  "rhema soul": {
    "imageUrl": "assets/artists/rhema-soul-saved.jpg",
    "imagePosition": "center"
  },
  "shonlock": {
    "imageUrl": "assets/artists/shonlock-saved.webp",
    "imagePosition": "center"
  },
  "viktory": {
    "imageUrl": "assets/artists/viktory-saved.jpg",
    "imagePosition": "center"
  },
  "t-bone": {
    "imageUrl": "assets/artists/t-bone-saved.jpg",
    "imagePosition": "center"
  },
  "bishop freeze": {
    "imageUrl": "assets/artists/bishop-freeze-saved.webp",
    "imagePosition": "center"
  },
  "808 beezy": {
    "imageUrl": "assets/artists/808-beezy-saved.webp",
    "imagePosition": "center"
  },
  "mike teezy": {
    "imageUrl": "assets/artists/mike-teezy-saved.png",
    "imagePosition": "center"
  },
  "porsha love": {
    "imageUrl": "assets/artists/porsha-love-saved.webp",
    "imagePosition": "center"
  },
  "nicky gracious": {
    "imageUrl": "assets/artists/nicky-gracious-saved.webp",
    "imagePosition": "center"
  },
  "asap preach": {
    "imageUrl": "assets/artists/asap-preach-saved.webp",
    "imagePosition": "center"
  },
  "kijan boone": {
    "imageUrl": "assets/artists/kijan-boone-saved.webp",
    "imagePosition": "center"
  },
  "don ready": {
    "imageUrl": "assets/artists/don-ready-saved.webp",
    "imagePosition": "center"
  },
  "y shadey": {
    "imageUrl": "assets/artists/y-shadey-saved.jpg",
    "imagePosition": "center"
  },
  "dante' pride": {
    "imageUrl": "assets/artists/dante-pride-saved.jpg",
    "imagePosition": "center"
  },
  "rare of breed": {
    "imageUrl": "assets/artists/rare-of-breed-primary.jpg",
    "imagePosition": "center"
  },
  "brother bo": {
    "imageUrl": "assets/artists/brother-bo-saved.webp",
    "imagePosition": "center"
  },
  "tommy chapa": {
    "imageUrl": "assets/artists/tommy-chapa-saved.webp",
    "imagePosition": "center"
  },
  "b. cody shields": {
    "imageUrl": "assets/artists/b-cody-shields-saved.jpg",
    "imagePosition": "center"
  },
  "santana rose": {
    "imageUrl": "assets/artists/santana-rose-saved.jpg",
    "imagePosition": "center"
  },
  "dj winn": {
    "imageUrl": "assets/artists/dj-winn-saved.webp",
    "imagePosition": "center"
  },
  "redeemed": {
    "imageUrl": "assets/artists/redeemed-saved.webp",
    "imagePosition": "center"
  },
  "rua young": {
    "imageUrl": "assets/artists/rua-young-saved.jpg",
    "imagePosition": "center"
  },
  "kurtis hoppie": {
    "imageUrl": "assets/artists/kurtis-hoppie-primary.jpg",
    "imagePosition": "50% 22%"
  },
  "nu tone": {
    "imageUrl": "assets/artists/nu-tone-saved.webp",
    "imagePosition": "center"
  },
  "holy gabbana": {
    "imageUrl": "assets/artists/holy-gabbana-saved.webp",
    "imagePosition": "center"
  },
  "christopher syncere": {
    "imageUrl": "assets/artists/christopher-syncere-saved.webp",
    "imagePosition": "center"
  },
  "k-see": {
    "imageUrl": "assets/artists/k-see-saved.webp",
    "imagePosition": "center"
  },
  "gospel gangstaz": {
    "imageUrl": "assets/artists/gospel-gangstaz-saved.webp",
    "imagePosition": "center"
  },
  "wuhsahbee": {
    "imageUrl": "assets/artists/wuhsahbee-saved.jpg",
    "imagePosition": "center"
  },
  "kelo": {
    "imageUrl": "assets/artists/kelo-saved.jpg",
    "imagePosition": "center"
  },
  "dkg kie": {
    "imageUrl": "assets/artists/dkg-kie-saved.webp",
    "imagePosition": "center"
  },
  "braille": {
    "imageUrl": "assets/artists/braille-saved.jpg",
    "imagePosition": "center"
  },
  "canton jones": {
    "imageUrl": "assets/artists/canton-jones-saved.webp",
    "imagePosition": "center"
  },
  "jay-way": {
    "imageUrl": "assets/artists/jay-way-saved.webp",
    "imagePosition": "center"
  },
  "stixx aka conejo": {
    "imageUrl": "assets/artists/stixx-aka-conejo-saved.webp",
    "imagePosition": "center"
  },
  "ruslan": {
    "imageUrl": "assets/artists/ruslan-saved.webp",
    "imagePosition": "center"
  },
  "j j l": {
    "imageUrl": "assets/artists/j-j-l-saved.webp",
    "imagePosition": "center"
  },
  "priest jones": {
    "imageUrl": "assets/artists/priest-jones-saved.webp",
    "imagePosition": "center"
  },
  "corincris": {
    "imageUrl": "assets/artists/corincris-saved.webp",
    "imagePosition": "center"
  },
  "f’rael": {
    "imageUrl": "assets/artists/f-rael-saved.webp",
    "imagePosition": "center"
  },
  "sis n lil bro": {
    "imageUrl": "assets/artists/sis-n-lil-bro-saved.webp",
    "imagePosition": "center"
  },
  "kaboose": {
    "imageUrl": "assets/artists/kaboose-saved.webp",
    "imagePosition": "center"
  },
  "tru-serva": {
    "imageUrl": "assets/artists/tru-serva-saved.webp",
    "imagePosition": "center"
  },
  "vvs big rock": {
    "imageUrl": "assets/artists/vvs-big-rock-saved.jpg",
    "imagePosition": "center"
  },
  "sway gttb": {
    "imageUrl": "assets/artists/sway-gttb-official-2026-10-16.jpg",
    "imagePosition": "50% 40%"
  },
  "kashh kade": {
    "imageUrl": "assets/artists/kashh-kade-saved.webp",
    "imagePosition": "center"
  },
  "ræl the artist": {
    "imageUrl": "assets/artists/r-l-the-artist-saved.jpg",
    "imagePosition": "center"
  },
  "justchris": {
    "imageUrl": "assets/artists/justchris-saved.webp",
    "imagePosition": "center"
  },
  "stovetop": {
    "imageUrl": "assets/artists/stovetop-saved.jpg",
    "imagePosition": "center"
  },
  "yumiya!": {
    "imageUrl": "assets/artists/yumiya-primary.jpg",
    "imagePosition": "center"
  },
  "linga theboss": {
    "imageUrl": "assets/artists/linga-theboss-saved.jpg",
    "imagePosition": "center"
  },
  "petrina delacey": {
    "imageUrl": "assets/artists/petrina-delacey-saved.webp",
    "imagePosition": "center"
  },
  "queen lee": {
    "imageUrl": "assets/artists/queen-lee-saved.webp",
    "imagePosition": "center"
  },
  "biancallove": {
    "imageUrl": "assets/artists/biancallove-saved.jpg",
    "imagePosition": "center"
  },
  "joz": {
    "imageUrl": "assets/artists/joz-spotify-primary.jpg",
    "imagePosition": "50% 0%"
  },
  "g.e.s.": {
    "imageUrl": "assets/artists/g-e-s-voyagela-portrait.jpg",
    "imagePosition": "55% 25%"
  },
  "yasmine jinelle": {
    "imageUrl": "assets/artists/yasmine-jinelle-saved.webp",
    "imagePosition": "center"
  },
  "lyric the geenyus": {
    "imageUrl": "assets/artists/lyric-the-geenyus-saved.jpg",
    "imagePosition": "center"
  },
  "afeni": {
    "imageUrl": "assets/artists/afeni-official-2026-10-16.jpg",
    "imagePosition": "50% 0%"
  },
  "alexus snow": {
    "imageUrl": "assets/artists/alexus-snow-saved.webp",
    "imagePosition": "center"
  },
  "neisha glow": {
    "imageUrl": "assets/artists/neisha-glow-saved.webp",
    "imagePosition": "center"
  },
  "deonte hall": {
    "imageUrl": "assets/artists/deonte-hall-saved.webp",
    "imagePosition": "center"
  },
  "alex jean": {
    "imageUrl": "assets/artists/alex-jean-saved.webp",
    "imagePosition": "center"
  },
  "gio.": {
    "imageUrl": "assets/artists/gio-saved.jpg",
    "imagePosition": "center"
  },
  "torey d'shaun": {
    "imageUrl": "assets/artists/torey-d-shaun-saved.jpg",
    "imagePosition": "center"
  },
  "grits": {
    "imageUrl": "assets/artists/grits-saved.jpg",
    "imagePosition": "center"
  },
  "nf": {
    "imageUrl": "assets/artists/nf-saved.jpg",
    "imagePosition": "center"
  },
  "nic d": {
    "imageUrl": "assets/artists/nic-d-saved.webp",
    "imagePosition": "center"
  },
  "manafest": {
    "imageUrl": "assets/artists/manafest-saved.jpg",
    "imagePosition": "center"
  },
  "pastor mike jr.": {
    "imageUrl": "assets/artists/pastor-mike-jr-saved.webp",
    "imagePosition": "center"
  },
  "nesk only": {
    "imageUrl": "assets/artists/nesk-only-saved.jpg",
    "imagePosition": "center"
  },
  "futuristic": {
    "imageUrl": "assets/artists/futuristic-saved.jpg",
    "imagePosition": "center"
  },
  "sondae": {
    "imageUrl": "assets/artists/sondae-saved.webp",
    "imagePosition": "center"
  },
  "dee-1": {
    "imageUrl": "assets/artists/dee-1-saved.jpg",
    "imagePosition": "center"
  },
  "kieran the light": {
    "imageUrl": "assets/artists/kieran-the-light-saved.jpg",
    "imagePosition": "center"
  },
  "childlike cici": {
    "imageUrl": "assets/artists/childlike-cici-saved.webp",
    "imagePosition": "50% 0%"
  },
  "yung kriss": {
    "imageUrl": "assets/artists/yung-kriss-saved.webp",
    "imagePosition": "center"
  },
  "eluzai": {
    "imageUrl": "assets/artists/eluzai-saved.webp",
    "imagePosition": "center"
  },
  "tylerhateslife": {
    "imageUrl": "assets/artists/tylerhateslife-saved.jpg",
    "imagePosition": "center"
  },
  "gavin the hotrod": {
    "imageUrl": "assets/artists/gavin-the-hotrod-saved.jpg",
    "imagePosition": "center"
  },
  "s.b.g.": {
    "imageUrl": "assets/artists/s-b-g-saved.jpg",
    "imagePosition": "center"
  },
  "aha gazelle": {
    "imageUrl": "assets/artists/aha-gazelle-saved.jpg",
    "imagePosition": "center"
  },
  "lanell grant": {
    "imageUrl": "assets/artists/lanell-grant-saved.jpg",
    "imagePosition": "center"
  },
  "mogli the iceburg": {
    "imageUrl": "assets/artists/mogli-the-iceburg-saved.webp",
    "imagePosition": "center"
  },
  "emanueldaprophet": {
    "imageUrl": "assets/artists/emanueldaprophet-saved.jpg",
    "imagePosition": "center"
  },
  "reece lache'": {
    "imageUrl": "assets/artists/reece-lache-saved.webp",
    "imagePosition": "center"
  },
  "datin": {
    "imageUrl": "assets/artists/datin-saved.webp",
    "imagePosition": "center"
  },
  "aasha marie": {
    "imageUrl": "assets/artists/aasha-marie-saved.webp",
    "imagePosition": "center"
  },
  "dj mykael v": {
    "imageUrl": "assets/artists/dj-mykael-v-saved.webp",
    "imagePosition": "center"
  },
  "heesun lee": {
    "imageUrl": "assets/artists/heesun-lee-saved.jpg",
    "imagePosition": "center"
  },
  "ryan trey": {
    "imageUrl": "assets/artists/ryan-trey-saved.jpg",
    "imagePosition": "center"
  },
  "jered sanders": {
    "imageUrl": "assets/artists/jered-sanders-saved.jpg",
    "imagePosition": "center"
  },
  "toschii": {
    "imageUrl": "assets/artists/toschii-saved.jpg",
    "imagePosition": "center"
  },
  "eli montanna": {
    "imageUrl": "assets/artists/eli-montanna-saved.jpg",
    "imagePosition": "center"
  },
  "jwoodz": {
    "imageUrl": "assets/artists/jwoodz-saved.webp",
    "imagePosition": "center"
  },
  "kaden jordan": {
    "imageUrl": "assets/artists/kaden-jordan-saved.webp",
    "imagePosition": "center"
  },
  "cj emulous": {
    "imageUrl": "assets/artists/cj-emulous-official-performance-oct10.jpeg",
    "imagePosition": "50% 30%"
  },
  "nxtmike": {
    "imageUrl": "assets/artists/nxtmike-about.webp",
    "imagePosition": "50% 15%"
  },
  "chvrch562": {
    "imageUrl": "assets/artists/chvrch562-saved.jpg",
    "imagePosition": "center"
  },
  "mission": {
    "imageUrl": "assets/artists/mission-saved.webp",
    "imagePosition": "center"
  },
  "bigbreeze": {
    "imageUrl": "assets/artists/bigbreeze-saved.webp",
    "imagePosition": "center"
  },
  "c4 crotona": {
    "imageUrl": "assets/artists/c4-crotona-saved.webp",
    "imagePosition": "50% 0%"
  },
  "nathan davis jr.": {
    "imageUrl": "assets/artists/nathan-davis-jr-saved.webp",
    "imagePosition": "center"
  },
  "mayia": {
    "imageUrl": "assets/artists/mayia-saved.webp",
    "imagePosition": "center"
  },
  "trendsetter sense": {
    "imageUrl": "assets/artists/trendsetter-sense-saved.webp",
    "imagePosition": "center"
  },
  "monster tarver": {
    "imageUrl": "assets/artists/monster-tarver-saved.webp",
    "imagePosition": "center"
  },
  "lul dreday": {
    "imageUrl": "assets/artists/lul-dreday-saved.webp",
    "imagePosition": "center"
  },
  "brinson": {
    "imageUrl": "assets/artists/brinson-saved.webp",
    "imagePosition": "center"
  },
  "alex zurdo": {
    "imageUrl": "assets/artists/alex-zurdo-saved.webp",
    "imagePosition": "center"
  },
  "key'ijah": {
    "imageUrl": "assets/artists/key-ijah-saved.webp",
    "imagePosition": "center"
  },
  "tha inspiration": {
    "imageUrl": "assets/artists/tha-inspiration-saved.webp",
    "imagePosition": "center"
  },
  "nissi shalom": {
    "imageUrl": "assets/artists/nissi-shalom-saved.webp",
    "imagePosition": "center"
  },
  "steveunordinary": {
    "imageUrl": "assets/artists/steveunordinary-saved.webp",
    "imagePosition": "center"
  },
  "jj chosen": {
    "imageUrl": "assets/artists/jj-chosen-saved.webp",
    "imagePosition": "center"
  },
  "generation recovery": {
    "imageUrl": "assets/artists/generation-recovery-saved.webp",
    "imagePosition": "center"
  },
  "ifeargod": {
    "imageUrl": "assets/artists/ifeargod-saved.webp",
    "imagePosition": "center"
  },
  "hy chu": {
    "imageUrl": "assets/artists/hy-chu-saved.webp",
    "imagePosition": "center"
  },
  "vennisay": {
    "imageUrl": "assets/artists/vennisay-saved.webp",
    "imagePosition": "center"
  },
  "scarlito jr.": {
    "imageUrl": "assets/artists/scarlito-jr-saved.webp",
    "imagePosition": "center"
  },
  "j reborn": {
    "imageUrl": "assets/artists/j-reborn-saved.webp",
    "imagePosition": "center"
  },
  "dre skywalker": {
    "imageUrl": "assets/artists/dre-skywalker-saved.webp",
    "imagePosition": "center"
  },
  "gabriel katon": {
    "imageUrl": "assets/artists/gabriel-katon-saved.webp",
    "imagePosition": "center"
  },
  "red tips": {
    "imageUrl": "assets/artists/red-tips-saved.webp",
    "imagePosition": "center"
  },
  "dell mac": {
    "imageUrl": "assets/artists/dell-mac-saved.webp",
    "imagePosition": "center"
  },
  "tommy royale": {
    "imageUrl": "assets/artists/tommy-royale-saved.webp",
    "imagePosition": "center"
  },
  "ty brasel": {
    "imageUrl": "assets/artists/ty-brasel-official-portrait-2026-10-13.webp",
    "imagePosition": "center"
  },
  "j. monty": {
    "imageUrl": "assets/artists/j-monty-saved.webp",
    "imagePosition": "center"
  },
  "180mindset": {
    "imageUrl": "assets/artists/180mindset-primary.jpg",
    "imagePosition": "center"
  },
  "n!x": {
    "imageUrl": "assets/artists/n-x-spotify.jpg",
    "imagePosition": "50% 25%"
  },
  "d riddick": {
    "imageUrl": "assets/artists/d-riddick-spotify.jpg",
    "imagePosition": "50% 25%"
  },
  "howard langford": {
    "imageUrl": "assets/artists/howard-langford-spotify.jpg",
    "imagePosition": "50% 25%"
  },
  "lj the messenger": {
    "imageUrl": "assets/artists/lj-the-messenger-spotify.jpg",
    "imagePosition": "50% 25%"
  },
  "deon": {
    "imageUrl": "assets/artists/deon-spotify.jpg",
    "imagePosition": "50% 25%"
  },
  "man of faith": {
    "imageUrl": "assets/artists/man-of-faith-primary.jpg",
    "imagePosition": "50% 0%"
  },
  "bobby real montgomery": {
    "imageUrl": "assets/artists/bobby-real-montgomery-artist-supplied.png",
    "imagePosition": "50% 0%"
  },
  "dj promote": {
    "imageUrl": "assets/artists/dj-promote-primary.jpg",
    "imagePosition": "50% 35%"
  },
  "eli williams": {
    "imageUrl": "assets/artists/dj-eli-williams-primary.jpg",
    "imagePosition": "50% 20%"
  },
  "jbthapreacher": {
    "imageUrl": "assets/artists/jbthapreacher-primary.jpg",
    "imagePosition": "50% 20%"
  },
  "heiressirami": {
    "imageUrl": "assets/artists/heiressirami-owner-supplied.png",
    "imagePosition": "50% 35%"
  },
  "giovani": {
    "imageUrl": "assets/artists/giovani-primary.jpg",
    "imagePosition": "45% 40%"
  },
  "aftrthght": {
    "imageUrl": "assets/artists/aftrthght-instagram-portrait.jpg",
    "imagePosition": "50% 55%"
  },
  "jimmy rock": {
    "imageUrl": "assets/artists/jimmy-rock-instagram-profile.jpg",
    "imagePosition": "50% 25%"
  },
  "christrebel": {
    "imageUrl": "assets/artists/christrebel-approved-oct2.png",
    "imagePosition": "50% 0%"
  },
  "jaylxn": {
    "imageUrl": "assets/artists/jaylxn-approved-oct2.jpg",
    "imagePosition": "50% 30%"
  },
  "kevi morse": {
    "imageUrl": "assets/artists/kevi-morse-approved-oct2.jpg",
    "imagePosition": "50% 30%"
  },
  "zenwi": {
    "imageUrl": "assets/artists/zenwi-approved-oct2.jpg",
    "imagePosition": "50% 25%"
  },
  "jamil": {
    "imageUrl": "assets/artists/jamil-approved-oct2.jpg",
    "imagePosition": "50% 30%"
  },
  "rio 24k": {
    "imageUrl": "assets/artists/rio-24k-approved-oct2.jpg",
    "imagePosition": "50% 30%"
  },
  "daeshawn forrest": {
    "imageUrl": "assets/artists/daeshawn-forrest-approved-oct2.jpg",
    "imagePosition": "50% 30%"
  },
  "nehemiah": {
    "imageUrl": "assets/artists/nehemiah-approved-oct2.jpg",
    "imagePosition": "50% 20%"
  },
  "wiff.p": {
    "imageUrl": "assets/artists/wiff-p-live-performance.webp",
    "imagePosition": "50% 0%"
  },
  "dondrae": {
    "imageUrl": "assets/artists/dondrae-approved-oct2.jpg",
    "imagePosition": "50% 25%"
  },
  "h.u.r.t.": {
    "imageUrl": "assets/artists/h-u-r-t-approved-oct2.jpg",
    "imagePosition": "50% 30%"
  },
  "xerogangg": {
    "imageUrl": "assets/artists/xerogangg-approved-oct2.jpg",
    "imagePosition": "50% 15%"
  },
  "kenny jenkins": {
    "imageUrl": "assets/artists/kenny-jenkins-approved-oct2.jpg",
    "imagePosition": "50% 20%"
  },
  "arize": {
    "imageUrl": "assets/artists/arize-approved-oct2.jpg",
    "imagePosition": "50% 30%"
  },
  "drew ava": {
    "imageUrl": "assets/artists/drew-ava-approved-oct2.jpg",
    "imagePosition": "50% 30%"
  },
  "dontae": {
    "imageUrl": "assets/artists/dontae-approved-oct2.jpg",
    "imagePosition": "50% 30%"
  },
  "mikeysochristian": {
    "imageUrl": "assets/artists/mikeysochristian-approved-oct2.jpg",
    "imagePosition": "50% 30%"
  },
  "mike servin": {
    "imageUrl": "assets/artists/mike-servin-approved-oct2.jpg",
    "imagePosition": "50% 30%"
  },
  "kg santiago": {
    "imageUrl": "assets/artists/kg-santiago-approved-oct2.png",
    "imagePosition": "100% 45%"
  },
  "b-wade sbg": {
    "imageUrl": "assets/artists/b-wade-sbg-approved-oct2.jpg",
    "imagePosition": "50% 0%"
  },
  "da young disciples": {
    "imageUrl": "assets/artists/da-young-disciples-approved-oct2.jpg",
    "imagePosition": "50% 30%"
  },
  "big rev.": {
    "imageUrl": "assets/artists/big-rev-approved-oct2.jpg",
    "imagePosition": "50% 30%"
  },
  "ktmoney": {
    "imageUrl": "assets/artists/kt-money-approved-oct2.jpg",
    "imagePosition": "50% 20%"
  },
  "l.o.g.": {
    "imageUrl": "assets/artists/l-o-g-approved-oct2.jpg",
    "imagePosition": "50% 30%"
  },
  "a.i. the anomaly": {
    "imageUrl": "assets/artists/a-i-the-anomaly-verified-oct3.jpg",
    "imagePosition": "50% 80%"
  },
  "young bro": {
    "imageUrl": "assets/artists/young-bro-verified-oct3.jpg",
    "imagePosition": "50% 18%"
  },
  "kj-52": {
    "imageUrl": "assets/artists/kj-52-verified-oct3.jpg",
    "imagePosition": "70% center"
  },
  "eshon burgundy": {
    "imageUrl": "assets/artists/eshon-burgundy-verified-oct3.jpg",
    "imagePosition": "center"
  },
  "bumps inf": {
    "imageUrl": "assets/artists/bumps-inf-verified-oct3.jpg",
    "imagePosition": "50% 28%"
  },
  "selah the corner": {
    "imageUrl": "assets/artists/selah-the-corner-verified-oct3.jpg",
    "imagePosition": "center"
  },
  "shai linne": {
    "imageUrl": "assets/artists/shai-linne-verified-oct3.jpg",
    "imagePosition": "center"
  },
  "xay hill": {
    "imageUrl": "assets/artists/xay-hill-verified-oct3.jpg",
    "imagePosition": "center"
  },
  "swoope": {
    "imageUrl": "assets/artists/swoope-verified-oct3.jpg",
    "imagePosition": "center"
  },
  "thi'sl": {
    "imageUrl": "assets/artists/thi-sl-verified-oct3.jpg",
    "imagePosition": "center"
  },
  "sho baraka": {
    "imageUrl": "assets/artists/sho-baraka-verified-oct3.jpg",
    "imagePosition": "center"
  },
  "george.rose": {
    "imageUrl": "assets/artists/george-rose-verified-oct3.jpg",
    "imagePosition": "center"
  },
  "r-swift": {
    "imageUrl": "assets/artists/r-swift-verified-oct3.jpg",
    "imagePosition": "center"
  },
  "not klyde": {
    "imageUrl": "assets/artists/not-klyde-red-hair-instagram-oct7.jpg",
    "imagePosition": "50% 32%"
  },
  "404 chew": {
    "imageUrl": "assets/artists/404-chew-approved-oct3.jpg",
    "imagePosition": "50% 0%"
  },
  "bill b.": {
    "imageUrl": "assets/artists/bill-b-approved-oct3.jpg",
    "imagePosition": "50% 20%"
  },
  "g3rm 43": {
    "imageUrl": "assets/artists/g3rm-43-approved-oct3.jpg",
    "imagePosition": "50% 30%"
  },
  "ginōskō": {
    "imageUrl": "assets/artists/gin-sk-approved-oct3.jpg",
    "imagePosition": "50% 30%"
  },
  "i.a.n.": {
    "imageUrl": "assets/artists/i-a-n-approved-oct3.jpg",
    "imagePosition": "50% 45%"
  },
  "idego": {
    "imageUrl": "assets/artists/idego-approved-oct3.jpg",
    "imagePosition": "50% 20%"
  },
  "megan tossi": {
    "imageUrl": "assets/artists/megan-tossi-approved-oct3.jpg",
    "imagePosition": "50% 20%"
  },
  "mica": {
    "imageUrl": "assets/artists/mica-approved-oct3.jpg",
    "imagePosition": "50% 15%"
  },
  "nat lauren": {
    "imageUrl": "assets/artists/nat-lauren-approved-oct3.jpg",
    "imagePosition": "50% 15%"
  },
  "peair": {
    "imageUrl": "assets/artists/peair-approved-oct3.jpg",
    "imagePosition": "50% 20%"
  },
  "razzie": {
    "imageUrl": "assets/artists/razzie-approved-oct3.jpg",
    "imagePosition": "50% 0%"
  },
  "saint jones": {
    "imageUrl": "assets/artists/saint-jones-approved-oct3.jpg",
    "imagePosition": "50% 30%"
  },
  "tay stunna": {
    "imageUrl": "assets/artists/tay-stunna-approved-oct3.jpg",
    "imagePosition": "50% 30%"
  },
  "yakithekid": {
    "imageUrl": "assets/artists/yakithekid-approved-oct3.jpg",
    "imagePosition": "50% 30%"
  },
  "chris caro": {
    "imageUrl": "assets/artists/chris-caro-approved-oct3.jpg",
    "imagePosition": "50% 30%"
  },
  "ej swavv": {
    "imageUrl": "assets/artists/ej-swavv-approved-oct3.jpg",
    "imagePosition": "50% 30%"
  },
  "j.solo": {
    "imageUrl": "assets/artists/j-solo-approved-oct3.jpg",
    "imagePosition": "50% 15%"
  },
  "tds cam": {
    "imageUrl": "assets/artists/tds-cam-approved-oct3.jpg",
    "imagePosition": "50% 0%"
  },
  "kham": {
    "imageUrl": "assets/artists/kham-approved-oct3.jpg",
    "imagePosition": "50% 15%"
  },
  "tukool tiff": {
    "imageUrl": "assets/artists/tukool-tiff-approved-oct3.jpg",
    "imagePosition": "50% 20%"
  },
  "tylynn": {
    "imageUrl": "assets/artists/tylynn-approved-oct3.jpg",
    "imagePosition": "50% 15%"
  },
  "de'aris": {
    "imageUrl": "assets/artists/de-aris-approved-oct3.jpg",
    "imagePosition": "50% 30%"
  },
  "will kellum": {
    "imageUrl": "assets/artists/will-kellum-approved-oct3.jpg",
    "imagePosition": "50% 15%"
  },
  "jonah daniel": {
    "imageUrl": "assets/artists/jonah-daniel-approved-oct3.jpg",
    "imagePosition": "50% 30%"
  },
  "outr.cty": {
    "imageUrl": "assets/artists/outr-cty-approved-oct3.jpg",
    "imagePosition": "50% 0%"
  },
  "b. cooper": {
    "imageUrl": "assets/artists/b-cooper-approved-oct3.jpg",
    "imagePosition": "50% 15%"
  },
  "yp aka young paul": {
    "imageUrl": "assets/artists/yp-aka-young-paul-approved-oct3.jpg",
    "imagePosition": "50% 15%"
  },
  "untidld": {
    "imageUrl": "assets/artists/untidld-approved-oct3.jpg",
    "imagePosition": "50% 15%"
  },
  "kvng flvcko": {
    "imageUrl": "assets/artists/kvng-flvcko-approved-oct5.jpg",
    "imagePosition": "50% 15%"
  },
  "adriel cruz": {
    "imageUrl": "assets/artists/adriel-cruz-instagram-performance-oct7.jpg",
    "imagePosition": "50% 12%"
  },
  "drea lp": {
    "imageUrl": "assets/artists/drea-lp-approved-oct5.webp",
    "imagePosition": "50% 25%"
  },
  "solachi voz": {
    "imageUrl": "assets/artists/solachi-voz-approved-oct5.jpg",
    "imagePosition": "50% 15%"
  },
  "jekasole": {
    "imageUrl": "assets/artists/jekasole-approved-oct5.jpg",
    "imagePosition": "50% 15%"
  },
  "mahogany jones": {
    "imageUrl": "assets/artists/mahogany-jones-approved-oct5.jpg",
    "imagePosition": "50% 15%"
  },
  "shy speaks": {
    "imageUrl": "assets/artists/shy-speaks-approved-oct5.webp",
    "imagePosition": "55% 25%"
  },
  "serious voice": {
    "imageUrl": "assets/artists/serious-voice-approved-oct5.jpg",
    "imagePosition": "50% 20%"
  },
  "tarcea renee": {
    "imageUrl": "assets/artists/tarcea-renee-approved-oct5.jpg",
    "imagePosition": "50% 80%"
  },
  "carita cole": {
    "imageUrl": "assets/artists/carita-cole-approved-oct5.jpg",
    "imagePosition": "50% 15%"
  },
  "dice gamble": {
    "imageUrl": "assets/artists/dice-gamble-approved-oct5.jpg",
    "imagePosition": "50% 80%"
  },
  "keiana": {
    "imageUrl": "assets/artists/keiana-approved-oct5.jpg",
    "imagePosition": "50% 20%"
  },
  "licy be": {
    "imageUrl": "assets/artists/licy-be-approved-oct5.jpg",
    "imagePosition": "50% 15%"
  },
  "mike real": {
    "imageUrl": "assets/artists/mike-real-approved-oct5.jpg",
    "imagePosition": "62% 20%"
  },
  "dre murray": {
    "imageUrl": "assets/artists/dre-murray-approved-oct5.webp",
    "imagePosition": "50% 15%"
  },
  "s.o.": {
    "imageUrl": "assets/artists/s-o-approved-oct5.jpg",
    "imagePosition": "50% 15%"
  },
  "reconcile": {
    "imageUrl": "assets/artists/reconcile-approved-oct5.jpg",
    "imagePosition": "45% 20%"
  },
  "corey paul": {
    "imageUrl": "assets/artists/corey-paul-approved-oct5.jpg",
    "imagePosition": "50% 15%"
  },
  "von won": {
    "imageUrl": "assets/artists/von-won-approved-oct6.webp",
    "imagePosition": "38% 0%"
  },
  "lil ziggy": {
    "imageUrl": "assets/artists/lil-ziggy-approved-oct6.webp",
    "imagePosition": "50% 0%"
  },
  "young jayden": {
    "imageUrl": "assets/artists/young-jayden-approved-oct6.webp",
    "imagePosition": "58% 0%"
  },
  "dougie d": {
    "imageUrl": "assets/artists/dougie-d-approved-oct6.webp",
    "imagePosition": "48% 0%"
  },
  "cutright": {
    "imageUrl": "assets/artists/cutright-spotify-portrait-oct7.jpg",
    "imagePosition": "50% 20%"
  },
  "j-phish": {
    "imageUrl": "assets/artists/j-phish-official-spotify-portrait-oct7.jpg",
    "imagePosition": "45% 20%"
  },
  "b4l lil don": {
    "imageUrl": "assets/artists/b4l-lildon-official-instagram-portrait-oct7.jpg",
    "imagePosition": "50% 18%"
  },
  "t log": {
    "imageUrl": "assets/artists/t-log-official-spotify-portrait-oct7.jpg",
    "imagePosition": "53% 15%"
  },
  "dj bryce g": {
    "imageUrl": "assets/artists/dj-bryce-g-official-portrait-oct8.jpg",
    "imagePosition": "50% 0%"
  },
  "starringo": {
    "imageUrl": "assets/artists/starringo-official-portrait-oct8.jpg",
    "imagePosition": "50% 50%"
  },
  "adrion butler": {
    "imageUrl": "assets/artists/adrion-butler-official-portrait-oct8.jpg",
    "imagePosition": "50% 35%"
  },
  "garko": {
    "imageUrl": "assets/artists/garko-official-portrait-oct8.jpg",
    "imagePosition": "50% 25%"
  },
  "a3": {
    "imageUrl": "assets/artists/a3-official-portrait-oct8.jpg",
    "imagePosition": "50% 35%"
  },
  "dason*": {
    "imageUrl": "assets/artists/dason-artist-supplied-oct8.png",
    "imagePosition": "50% 25%"
  },
  "tuví": {
    "imageUrl": "assets/artists/tuvi-official-portrait-oct8.jpg",
    "imagePosition": "50% 20%"
  },
  "epho": {
    "imageUrl": "assets/artists/epho-official-portrait-oct8.jpg",
    "imagePosition": "50% 20%"
  },
  "jxdy": {
    "imageUrl": "assets/artists/jxdy-official-portrait-oct8.jpg",
    "imagePosition": "50% 50%"
  },
  "dj geech": {
    "imageUrl": "assets/artists/dj-geech-flavorfest-official-oct8.webp",
    "imagePosition": "50% 20%"
  },
  "stellar flo": {
    "imageUrl": "assets/artists/stellar-flo-official-instagram-oct8.jpg",
    "imagePosition": "50% 30%"
  },
  "bo fisher": {
    "imageUrl": "assets/artists/bo-fisher-official-linktree-oct8.webp",
    "imagePosition": "50% 35%"
  },
  "tvnk": {
    "imageUrl": "assets/artists/tvnk-official-spotify-oct8.jpg",
    "imagePosition": "50% 25%"
  },
  "eliisetapart": {
    "imageUrl": "assets/artists/eliisetapart-official-performance-oct9.jpg",
    "imagePosition": "50% 0%"
  },
  "k'nek": {
    "imageUrl": "assets/artists/knek-official-portrait-oct9.jpg",
    "imagePosition": "50% 20%"
  },
  "darius mullin": {
    "imageUrl": "assets/artists/darius-mullin-spotify-portrait-oct9.jpg",
    "imagePosition": "50% 20%"
  },
  "tonyxtrotter": {
    "imageUrl": "assets/artists/tonyxtrotter-official-performance-oct9.jpg",
    "imagePosition": "50% 25%"
  },
  "milla": {
    "imageUrl": "assets/artists/milla-official-portrait-oct9.jpg",
    "imagePosition": "50% 30%"
  },
  "prodigal": {
    "imageUrl": "assets/artists/prodigal-owner-supplied-oct9.png",
    "imagePosition": "50% 45%"
  },
  "tony tillman": {
    "imageUrl": "assets/artists/tony-tillman-verified-oct10.jpg",
    "imagePosition": "50% 30%"
  },
  "dillon chase": {
    "imageUrl": "assets/artists/dillon-chase-verified-oct10.jpg",
    "imagePosition": "50% 30%"
  },
  "json": {
    "imageUrl": "assets/artists/json-verified-oct10.jpg",
    "imagePosition": "50% 30%"
  },
  "stephen the levite": {
    "imageUrl": "assets/artists/stephen-the-levite-verified-oct10.jpg",
    "imagePosition": "50% 30%"
  },
  "350": {
    "imageUrl": "assets/artists/350-verified-oct10.jpg",
    "imagePosition": "50% 30%"
  },
  "battz": {
    "imageUrl": "assets/artists/battz-verified-oct10.jpg",
    "imagePosition": "50% 25%"
  },
  "de la cruz": {
    "imageUrl": "assets/artists/de-la-cruz-verified-oct10.jpg",
    "imagePosition": "50% 30%"
  },
  "q-flo": {
    "imageUrl": "assets/artists/q-flo-verified-oct10.jpg",
    "imagePosition": "50% 30%"
  },
  "swaizy": {
    "imageUrl": "assets/artists/swaizy-verified-oct10.jpg",
    "imagePosition": "50% 30%"
  },
  "j.list": {
    "imageUrl": "assets/artists/j-list-verified-oct10.jpg",
    "imagePosition": "50% 30%"
  },
  "d-maub": {
    "imageUrl": "assets/artists/d-maub-verified-oct10.jpg",
    "imagePosition": "50% 30%"
  },
  "k-drama": {
    "imageUrl": "assets/artists/k-drama-verified-oct10.jpg",
    "imagePosition": "50% 20%"
  },
  "taelor gray": {
    "imageUrl": "assets/artists/taelor-gray-verified-oct10.jpg",
    "imagePosition": "50% 30%"
  },
  "zee": {
    "imageUrl": "assets/artists/zee-verified-oct10.jpg",
    "imagePosition": "50% 30%"
  },
  "tj carroll": {
    "imageUrl": "assets/artists/tj-carroll-verified-oct10.jpg",
    "imagePosition": "50% 30%"
  },
  "pishko": {
    "imageUrl": "assets/artists/pishko-verified-oct10.jpg",
    "imagePosition": "50% 30%"
  },
  "mouthpi3ce": {
    "imageUrl": "assets/artists/mouthpi3ce-verified-oct10.jpg",
    "imagePosition": "50% 30%"
  },
  "deraj": {
    "imageUrl": "assets/artists/deraj-verified-oct10.png",
    "imagePosition": "50% 30%"
  },
  "mr. del": {
    "imageUrl": "assets/artists/mr-del-verified-oct10.jpg",
    "imagePosition": "50% 10%"
  },
  "fresh ie": {
    "imageUrl": "assets/artists/fresh-ie-verified-oct10.jpg",
    "imagePosition": "50% 30%"
  },
  "applejaxx": {
    "imageUrl": "assets/artists/applejaxx-verified-oct10.jpg",
    "imagePosition": "50% 30%"
  },
  "fedel": {
    "imageUrl": "assets/artists/fedel-verified-oct10.jpg",
    "imagePosition": "50% 30%"
  },
  "brandon trejo": {
    "imageUrl": "assets/artists/brandon-trejo-verified-oct10.jpg",
    "imagePosition": "50% 25%"
  },
  "isaiah robin": {
    "imageUrl": "assets/artists/isaiah-robin-verified-oct10.jpg",
    "imagePosition": "50% 30%"
  },
  "guvna b": {
    "imageUrl": "assets/artists/guvna-b-verified-oct10.jpg",
    "imagePosition": "50% 30%"
  },
  "still shadey": {
    "imageUrl": "assets/artists/still-shadey-verified-oct10.jpg",
    "imagePosition": "50% 30%"
  },
  "feed'em": {
    "imageUrl": "assets/artists/feed-em-verified-oct10.jpg",
    "imagePosition": "50% 30%"
  },
  "reblah": {
    "imageUrl": "assets/artists/reblah-verified-oct10.jpg",
    "imagePosition": "50% 30%"
  },
  "triple o": {
    "imageUrl": "assets/artists/triple-o-verified-oct10.jpg",
    "imagePosition": "50% 30%"
  },
  "dwayne tryumf": {
    "imageUrl": "assets/artists/dwayne-tryumf-verified-oct10.jpg",
    "imagePosition": "50% 30%"
  },
  "manny montes": {
    "imageUrl": "assets/artists/manny-montes-verified-oct10.jpg",
    "imagePosition": "50% 30%"
  },
  "rubinsky rbk": {
    "imageUrl": "assets/artists/rubinsky-rbk-verified-oct10.jpg",
    "imagePosition": "50% 30%"
  },
  "ariel kelly": {
    "imageUrl": "assets/artists/ariel-kelly-verified-oct10.jpg",
    "imagePosition": "50% 30%"
  },
  "dj cam": {
    "imageUrl": "assets/artists/dj-cam-official-oct11.jpg",
    "imagePosition": "50% 20%"
  },
  "dj mr.e": {
    "imageUrl": "assets/artists/dj-mr-e-official-oct12.jpg",
    "imagePosition": "50% 20%"
  },
  "ally minju": {
    "imageUrl": "assets/artists/ally-minju-artist-supplied-oct12.png",
    "imagePosition": "50% 50%"
  },
  "bobby bendito": {
    "imageUrl": "assets/artists/bobby-bendito-official-oct12.jpg",
    "imagePosition": "50% 30%"
  },
  "xeem": {
    "imageUrl": "assets/artists/xeem-official-oct12.webp",
    "imagePosition": "50% 35%"
  },
  "th3 saga": {
    "imageUrl": "assets/artists/th3-saga-official-oct12.webp",
    "imagePosition": "50% 50%"
  },
  "toyalove": {
    "imageUrl": "assets/artists/toyalove-official-oct12.jpg",
    "imagePosition": "50% 50%"
  },
  "626authentic": {
    "imageUrl": "assets/artists/626authentic-official-oct12.webp",
    "imagePosition": "50% 35%"
  },
  "b.e.r.i.d.o.x.": {
    "imageUrl": "assets/artists/b-e-r-i-d-o-x-official-oct12.jpg",
    "imagePosition": "50% 30%"
  },
  "tblessing": {
    "imageUrl": "assets/artists/tblessing-official-oct12.jpg",
    "imagePosition": "50% 35%"
  },
  "zeke": {
    "imageUrl": "assets/artists/zeke-official-oct12.jpg",
    "imagePosition": "50% 60%"
  },
  "nigil lee": {
    "imageUrl": "assets/artists/nigil-lee-official-oct12.jpg",
    "imagePosition": "50% 35%"
  },
  "shaquille jones": {
    "imageUrl": "assets/artists/shaquille-jones-official-oct12.jpg",
    "imagePosition": "50% 35%"
  },
  "oracle the messenger": {
    "imageUrl": "assets/artists/oracle-the-messenger-official-oct12.webp",
    "imagePosition": "50% 40%"
  },
  "bruh": {
    "imageUrl": "assets/artists/bruh-official-oct12.jpg",
    "imagePosition": "90% 40%"
  },
  "joshua penn": {
    "imageUrl": "assets/artists/joshua-penn-official-oct12.webp",
    "imagePosition": "50% 40%"
  },
  "pressnj": {
    "imageUrl": "assets/artists/pressnj-official-oct12.jpg",
    "imagePosition": "50% 35%"
  },
  "mic esco": {
    "imageUrl": "assets/artists/mic-esco-official-oct12.jpg",
    "imagePosition": "50% 25%"
  },
  "sir james": {
    "imageUrl": "assets/artists/sir-james-owner-oct13.png",
    "imagePosition": "50% 15%"
  },
  "big lek": {
    "imageUrl": "assets/artists/big-lek-owner-supplied-oct12.png",
    "imagePosition": "50% 0%"
  },
  "truthsoldier": {
    "imageUrl": "assets/artists/truthsoldier-official-oct12.jpg",
    "imagePosition": "50% 30%"
  },
  "soc driz": {
    "imageUrl": "assets/artists/soc-driz-official-portrait-oct12.jpg",
    "imagePosition": "50% 25%"
  },
  "justo chalaire": {
    "imageUrl": "assets/artists/justo-chalaire-official-performance-oct12.jpg",
    "imagePosition": "50% 40%"
  },
  "kyaliyah": {
    "imageUrl": "assets/artists/kyaliyah-official-oct13.jpg",
    "imagePosition": "50% 15%"
  },
  "ahmad nelson": {
    "imageUrl": "assets/artists/ahmad-nelson-official-oct13.jpg",
    "imagePosition": "50% 10%"
  },
  "taylented": {
    "imageUrl": "assets/artists/taylented-owner-oct13.png",
    "imagePosition": "50% 42%"
  },
  "ricko!": {
    "imageUrl": "assets/artists/ricko-artist-supplied-oct13.png",
    "imagePosition": "50% 0%"
  },
  "rainbow israel": {
    "imageUrl": "assets/artists/rainbow-israel-artist-supplied-oct15.png",
    "imagePosition": "50% 0%"
  },
  "viktor": {
    "imageUrl": "assets/artists/viktor-2026-10-15.jpg",
    "imagePosition": "50% 0%"
  },
  "zay lowly": {
    "imageUrl": "assets/artists/zay-lowly-2026-10-15.webp",
    "imagePosition": "50% 0%"
  },
  "gregg styles": {
    "imageUrl": "assets/artists/gregg-styles-2026-10-15.webp",
    "imagePosition": "50% 10%"
  },
  "amos salem": {
    "imageUrl": "assets/artists/amos-salem-2026-10-15.jpg",
    "imagePosition": "50% 0%"
  },
  "chosen few": {
    "imageUrl": "assets/artists/chosen-few-2026-10-15.webp",
    "imagePosition": "50% 15%"
  },
  "jj stone": {
    "imageUrl": "assets/artists/jj-stone-submitted-2026-10-15.png",
    "imagePosition": "50% 50%"
  },
  "marv": {
    "imageUrl": "assets/artists/marv-official-spotify-oct15.jpg",
    "imagePosition": "50% 0%"
  },
  "nate period": {
    "imageUrl": "assets/artists/nate-period-official-oct16.jpg",
    "imagePosition": "50% 0%"
  },
  "kevin \"kc\" campbell": {
    "imageUrl": "assets/artists/kevin-kc-campbell-instagram-cleanup-oct16.png",
    "imagePosition": "50% 0%"
  },
  "crown one": {
    "imageUrl": "assets/artists/crown-one-submitted-oct17.jpg",
    "imagePosition": "50% 0%"
  },
  "lady cam": {
    "imageUrl": "assets/artists/lady-cam-official-oct19.jpg",
    "imagePosition": "50% 0%"
  },
  "believin stephen": {
    "imageUrl": "assets/artists/believin-stephen-selected-oct20.jpg",
    "imagePosition": "50% 22%"
  },
  "ryan ellis": {
    "imageUrl": "assets/artists/ryan-ellis-press-oct20.jpg",
    "imagePosition": "55% 35%"
  },
  "kemara lynn": {
    "imageUrl": "assets/artists/kemara-lynn-artist-submitted-oct20.jpg",
    "imagePosition": "50% 0%"
  },
  "r3st0red": {
    "imageUrl": "assets/artists/r3st0red-official-oct23.jpg",
    "imagePosition": "67% 32%"
  },
  "altar ego": {
    "imageUrl": "assets/artists/altar-ego-owner-approved-oct23.jpg",
    "imagePosition": "50% 26.6%"
  },
  "trexyn": {
    "imageUrl": "assets/artists/trexyn-owner-selected-oct26.jpg",
    "imagePosition": "50% 70%"
  },
  "qew": {
    "imageUrl": "assets/artists/qew-official-spotify-oct27.jpg",
    "imagePosition": "50% 0%"
  },
  "jayy brown": {
    "imageUrl": "assets/artists/jayy-brown-owner-selected-nov2.png",
    "imagePosition": "50% 0%"
  },
  "one8tea": {
    "imageUrl": "assets/artists/one8tea-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%"
  },
  "j lubamba": {
    "imageUrl": "assets/artists/j-lubamba-requested-instagram-oct31.jpg",
    "imagePosition": "50% 20%"
  },
  "veshone": {
    "imageUrl": "assets/artists/veshone-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%"
  },
  "kaden michael": {
    "imageUrl": "assets/artists/kaden-michael-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%"
  },
  "thereal d.tel": {
    "imageUrl": "assets/artists/thereal-d-tel-official-portrait-oct31-v2.jpg",
    "imagePosition": "50% 20%"
  },
  "joshua 1.9": {
    "imageUrl": "assets/artists/joshua-1-9-owner-selected-instagram-nov1.jpg",
    "imagePosition": "72% 38%"
  },
  "saltie the salt shaker": {
    "imageUrl": "assets/artists/saltie-the-salt-shaker-official-portrait-oct31-v2.jpg",
    "imagePosition": "50% 20%"
  },
  "mark the prophet": {
    "imageUrl": "assets/artists/mark-the-prophet-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%"
  },
  "brother q": {
    "imageUrl": "assets/artists/brother-q-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%"
  },
  "carlos cristo": {
    "imageUrl": "assets/artists/carlos-cristo-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%"
  },
  "zealous.": {
    "imageUrl": "assets/artists/zealous-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%"
  },
  "tradition": {
    "imageUrl": "assets/artists/tradition-owner-provided-nov1.png",
    "imagePosition": "50% 0%"
  },
  "mntis": {
    "imageUrl": "assets/artists/mntis-owner-provided-nov1.png",
    "imagePosition": "50% 50%"
  },
  "ant lee": {
    "imageUrl": "assets/artists/ant-lee-owner-selected-nov1.png",
    "imagePosition": "78% 0%"
  },
  "kdfromthepack": {
    "imageUrl": "assets/artists/kdfromthepack-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%"
  },
  "fame holiday": {
    "imageUrl": "assets/artists/fame-holiday-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%"
  },
  "matthew plante": {
    "imageUrl": "assets/artists/matthew-plante-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%"
  },
  "godina": {
    "imageUrl": "assets/artists/godina-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%"
  },
  "lyrical disciple": {
    "imageUrl": "assets/artists/lyrical-disciple-official-portrait-oct31-v2.jpg",
    "imagePosition": "50% 20%"
  },
  "scribe music": {
    "imageUrl": "assets/artists/scribe-music-portrait-review-oct31.png",
    "imagePosition": "50% 0%"
  },
  "c-dot": {
    "imageUrl": "assets/artists/c-dot-official-portrait-oct31-v2.jpg",
    "imagePosition": "50% 20%"
  },
  "spencer xavier": {
    "imageUrl": "assets/artists/spencer-xavier-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%"
  },
  "zaire ink": {
    "imageUrl": "assets/artists/zaire-ink-portrait-review-oct31.png",
    "imagePosition": "50% 0%"
  },
  "biz nico": {
    "imageUrl": "assets/artists/biz-nico-portrait-review-oct31.png",
    "imagePosition": "50% 0%"
  },
  "nick betzing": {
    "imageUrl": "assets/artists/nick-betzing-requested-instagram-oct31.jpg",
    "imagePosition": "50% 20%"
  },
  "die-rek": {
    "imageUrl": "assets/artists/die-rek-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%"
  },
  "ayomilly": {
    "imageUrl": "assets/artists/ayomilly-portrait-review-oct31.png",
    "imagePosition": "50% 0%"
  },
  "daniel saad": {
    "imageUrl": "assets/artists/daniel-saad-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%"
  },
  "brandyin": {
    "imageUrl": "assets/artists/brandyin-portrait-review-oct31.png",
    "imagePosition": "50% 0%"
  },
  "loupin": {
    "imageUrl": "assets/artists/loupin-portrait-review-oct31.png",
    "imagePosition": "50% 0%"
  },
  "jon corbin": {
    "imageUrl": "assets/artists/jon-corbin-official-portrait-oct31-v2.jpg",
    "imagePosition": "50% 20%"
  },
  "kojo dave": {
    "imageUrl": "assets/artists/kojo-dave-portrait-review-oct31.jpg",
    "imagePosition": "50% 0%"
  },
  "elllli": {
    "imageUrl": "assets/artists/elllli-owner-selected-woodland-nov6.png",
    "imagePosition": "39% 45%"
  },
  "gzeal": {
    "imageUrl": "assets/artists/gzeal-official-linktree-nov4.png",
    "imagePosition": "58% 0%"
  },
  "semajay thegospelrapper": {
    "imageUrl": "assets/artists/semajay-thegospelrapper-official-bio-site-nov4.png",
    "imagePosition": "50% 0%"
  },
  "hisnamejirr": {
    "imageUrl": "assets/artists/hisnamejirr-owner-instagram-dlzqe3faeyv-nov4.jpg",
    "imagePosition": "50% 0%"
  },
  "g!ng": {
    "imageUrl": "assets/artists/g-ng-owner-approved-stage-nov5.png",
    "imagePosition": "45% 20%"
  },
  "syl noiz": {
    "imageUrl": "assets/artists/syl-noiz-owner-selected-dy0o-h2cyig.jpg",
    "imagePosition": "50% 25%"
  },
  "lathan warlick": {
    "imageUrl": "assets/artists/lathan-warlick-official-profile-nov14.jpg",
    "imagePosition": "50% 30%"
  },
  "austin white 711": {
    "imageUrl": "assets/artists/austin-white-711-official-profile-nov14.jpg",
    "imagePosition": "50% 35%"
  },
  "levi todd": {
    "imageUrl": "assets/artists/levi-todd-owner-selected-dpo50l3d4ly.jpg",
    "imagePosition": "40% 20%"
  },
  "47quay": {
    "imageUrl": "assets/artists/47quay-official-profile-nov14.jpg",
    "imagePosition": "50% 35%"
  },
  "jay manwell": {
    "imageUrl": "assets/artists/jay-manwell-official-profile-nov14.jpg",
    "imagePosition": "50% 25%"
  },
  "hypemanprince": {
    "imageUrl": "assets/artists/hypemanprince-official-profile-nov14.jpg",
    "imagePosition": "50% 40%"
  },
  "fsg lexy": {
    "imageUrl": "assets/artists/fsg-lexy-official-profile-nov14.png",
    "imagePosition": "50% 35%"
  },
  "aable": {
    "imageUrl": "assets/artists/aable-official-profile-nov14.jpg",
    "imagePosition": "50% 28%"
  },
  "f.l.o.g.i.c.": {
    "imageUrl": "assets/artists/f-l-o-g-i-c-official-profile-nov14.jpg",
    "imagePosition": "50% 20%"
  },
  "drebeeze da godson": {
    "imageUrl": "assets/artists/drebeeze-da-godson-official-profile-nov14.jpg",
    "imagePosition": "50% 25%"
  },
  "cyfë ii": {
    "imageUrl": "assets/artists/cyfe-ii-owner-selected-ddm0aauefbh.jpg",
    "imagePosition": "50% 20%"
  },
  "cellus hamilton": {
    "imageUrl": "assets/artists/cellus-hamilton-official-profile-nov14.jpg",
    "imagePosition": "50% 30%"
  },
  "joey deville": {
    "imageUrl": "assets/artists/joey-deville-official-profile-nov14.jpg",
    "imagePosition": "50% 20%"
  },
  "ogk joshua": {
    "imageUrl": "assets/artists/ogk-joshua-official-profile-nov14.jpg",
    "imagePosition": "45% 20%"
  },
  "jason terrell": {
    "imageUrl": "assets/artists/jason-terrell-official-profile-nov14.jpg",
    "imagePosition": "55% 18%"
  },
  "truwerdz": {
    "imageUrl": "assets/artists/truwerdz-official-profile-nov14.jpg",
    "imagePosition": "50% 50%"
  },
  "dyp": {
    "imageUrl": "assets/artists/dyp-official-profile-nov14.jpg",
    "imagePosition": "50% 35%"
  },
  "kalculus": {
    "imageUrl": "assets/artists/kalculus-official-profile-nov14.jpg",
    "imagePosition": "50% 35%"
  },
  "sb tone": {
    "imageUrl": "assets/artists/sb-tone-official-profile-nov14.jpg",
    "imagePosition": "50% 30%"
  },
  "chris elijah": {
    "imageUrl": "assets/artists/chris-elijah-official-profile-nov14.jpg",
    "imagePosition": "55% 45%"
  },
  "joshuaa*": {
    "imageUrl": "assets/artists/joshuaa-owner-selected-20261115.png",
    "imagePosition": "50% 25%"
  },
  "king hez": {
    "imageUrl": "assets/artists/king-hez-official-profile-nov14.jpg",
    "imagePosition": "50% 25%"
  },
  "verbpro 12:4": {
    "imageUrl": "assets/artists/verbpro-12-4-official-profile-nov14.jpg",
    "imagePosition": "50% 25%"
  },
  "ryder4christ": {
    "imageUrl": "assets/artists/ryder4christ-official-profile-nov14.jpg",
    "imagePosition": "50% 25%"
  },
  "miz tiffany": {
    "imageUrl": "assets/artists/miz-tiffany-owner-selected-dfc1apzx1bj.jpg",
    "imagePosition": "50% 30%"
  },
  "mynista": {
    "imageUrl": "assets/artists/mynista-official-profile-nov14.jpg",
    "imagePosition": "50% 25%"
  },
  "plain james": {
    "imageUrl": "assets/artists/plain-james-official-profile-nov14.png",
    "imagePosition": "52% 28%"
  },
  "marqus anthony": {
    "imageUrl": "assets/artists/marqus-anthony-official-profile-nov14.jpg",
    "imagePosition": "50% 25%"
  },
  "j68": {
    "imageUrl": "assets/artists/j68-official-profile-nov14.jpg",
    "imagePosition": "50% 25%"
  },
  "lyrical levite": {
    "imageUrl": "assets/artists/lyrical-levite-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "big fil": {
    "imageUrl": "assets/artists/big-fil-official-profile-nov30.jpg",
    "imagePosition": "52% 23%"
  },
  "wxlf": {
    "imageUrl": "assets/artists/wxlf-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "iambarabbas": {
    "imageUrl": "assets/artists/iambarabbas-official-profile-nov30.jpg",
    "imagePosition": "52% 31%"
  },
  "king james version": {
    "imageUrl": "assets/artists/king-james-version-official-profile-nov30.jpg",
    "imagePosition": "51% 34%"
  },
  "just stevie": {
    "imageUrl": "assets/artists/just-stevie-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "isaiah flames": {
    "imageUrl": "assets/artists/isaiah-flames-selected-dec4.jpg",
    "imagePosition": "50% 30%"
  },
  "damac": {
    "imageUrl": "assets/artists/damac-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "lnt": {
    "imageUrl": "assets/artists/lnt-official-profile-nov30.png",
    "imagePosition": "50% 30%"
  },
  "lowkey christian rapper": {
    "imageUrl": "assets/artists/lowkey-christian-rapper-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "anewmefr": {
    "imageUrl": "assets/artists/anewmefr-official-profile-nov30.jpg",
    "imagePosition": "52% 34%"
  },
  "jah heer": {
    "imageUrl": "assets/artists/jah-heer-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "da representa": {
    "imageUrl": "assets/artists/da-representa-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "king chav": {
    "imageUrl": "assets/artists/king-chav-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "king kami": {
    "imageUrl": "assets/artists/king-kami-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "intellect": {
    "imageUrl": "assets/artists/intellect-official-profile-nov30.jpg",
    "imagePosition": "55% 34%"
  },
  "ilish": {
    "imageUrl": "assets/artists/ilish-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "e bell": {
    "imageUrl": "assets/artists/e-bell-official-profile-nov30.jpg",
    "imagePosition": "50% 34%"
  },
  "lu bennett": {
    "imageUrl": "assets/artists/lu-bennett-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "2timothy": {
    "imageUrl": "assets/artists/2timothy-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "jm3": {
    "imageUrl": "assets/artists/jm3-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "hi-lite real": {
    "imageUrl": "assets/artists/hi-lite-real-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "habibi matt": {
    "imageUrl": "assets/artists/habibi-matt-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "justin martyr": {
    "imageUrl": "assets/artists/justin-martyr-official-profile-nov30.jpg",
    "imagePosition": "52% 50%"
  },
  "k. cartel": {
    "imageUrl": "assets/artists/k-cartel-portrait-a8c6486002.jpg",
    "imagePosition": "50% 50%"
  },
  "saint rj": {
    "imageUrl": "assets/artists/saint-rj-official-profile-nov30.jpg",
    "imagePosition": "50% 28%"
  },
  "crash muzic": {
    "imageUrl": "assets/artists/crash-muzic-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "noaj": {
    "imageUrl": "assets/artists/noaj-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "yasherr": {
    "imageUrl": "assets/artists/yasherr-official-profile-nov30.jpg",
    "imagePosition": "50% 28%"
  },
  "a-dub white": {
    "imageUrl": "assets/artists/a-dub-white-official-profile-nov30.jpg",
    "imagePosition": "50% 32%"
  },
  "christ saved jv": {
    "imageUrl": "assets/artists/christ-saved-jv-official-profile-nov30.jpg",
    "imagePosition": "48% 33%"
  },
  "yungsoloman": {
    "imageUrl": "assets/artists/yungsoloman-owner-dec04.jpg",
    "imagePosition": "50% 14%"
  },
  "zae ortiz": {
    "imageUrl": "assets/artists/zae-ortiz-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "j.fieldz": {
    "imageUrl": "assets/artists/j-fieldz-official-profile-nov30.webp",
    "imagePosition": "50% 30%"
  },
  "lil raskull": {
    "imageUrl": "assets/artists/lil-raskull-selected-dec4.jpg",
    "imagePosition": "50% 30%"
  },
  "dedge p": {
    "imageUrl": "assets/artists/dedge-p-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "cadence": {
    "imageUrl": "assets/artists/cadence-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "joshua kriese": {
    "imageUrl": "assets/artists/joshua-kriese-portrait-67330b7ea0.jpg",
    "imagePosition": "45% 38%"
  },
  "zono": {
    "imageUrl": "assets/artists/zono-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "malachi divine": {
    "imageUrl": "assets/artists/malachi-divine-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "justmic": {
    "imageUrl": "assets/artists/justmic-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "sincere truth": {
    "imageUrl": "assets/artists/sincere-truth-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "peace2irin": {
    "imageUrl": "assets/artists/peace2irin-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "truthwon": {
    "imageUrl": "assets/artists/truthwon-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "blayne": {
    "imageUrl": "assets/artists/blayne-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "profound artist": {
    "imageUrl": "assets/artists/profound-artist-owner-dec05.jpg",
    "imagePosition": "50% 0%"
  },
  "rajan monroe": {
    "imageUrl": "assets/artists/rajan-monroe-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "reborn tha rebizzle": {
    "imageUrl": "assets/artists/reborn-tha-rebizzle-principles-of-life.webp",
    "imagePosition": "50% 50%"
  },
  "yoshuathemessenger": {
    "imageUrl": "assets/artists/yoshuathemessenger-official-profile-nov30.jpg",
    "imagePosition": "52% 18%"
  },
  "mvrco": {
    "imageUrl": "assets/artists/mvrco-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "fearless4real": {
    "imageUrl": "assets/artists/fearless4real-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "issa rebel": {
    "imageUrl": "assets/artists/issa-rebel-official-profile-nov30.jpg",
    "imagePosition": "48% 27%"
  },
  "33edd": {
    "imageUrl": "assets/artists/33edd-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "mendo": {
    "imageUrl": "assets/artists/mendo-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "the minista": {
    "imageUrl": "assets/artists/the-minista-official-profile-nov30.png",
    "imagePosition": "50% 30%"
  },
  "jefedapreacher": {
    "imageUrl": "assets/artists/jefedapreacher-owner-dec04.jpg",
    "imagePosition": "50% 14%"
  },
  "sean campbell": {
    "imageUrl": "assets/artists/sean-campbell-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "juel anthony": {
    "imageUrl": "assets/artists/juel-anthony-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "prince petey": {
    "imageUrl": "assets/artists/prince-petey-owner-dec10-card.webp",
    "imagePosition": "50% 50%"
  },
  "jodavsco": {
    "imageUrl": "assets/artists/jodavsco-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "hope deala": {
    "imageUrl": "assets/artists/hope-deala-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "foreword nation": {
    "imageUrl": "assets/artists/foreword-nation-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "dame minor": {
    "imageUrl": "assets/artists/dame-minor-official-profile-nov30.jpg",
    "imagePosition": "51% 19%"
  },
  "ambassador ox": {
    "imageUrl": "assets/artists/ambassador-ox-official-profile-nov30.jpg",
    "imagePosition": "52% 27%"
  },
  "ray2k": {
    "imageUrl": "assets/artists/ray2k-official-profile-nov30.jpg",
    "imagePosition": "53% 25%"
  },
  "jerrell golden": {
    "imageUrl": "assets/artists/jerrell-golden-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "kingdom key": {
    "imageUrl": "assets/artists/kingdom-key-official-profile-nov30.jpg",
    "imagePosition": "50% 42%"
  },
  "liktheartist": {
    "imageUrl": "assets/artists/liktheartist-official-profile-nov30.jpg",
    "imagePosition": "51% 28%"
  },
  "godbl3ss": {
    "imageUrl": "assets/artists/godbl3ss-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "holy ydfc": {
    "imageUrl": "assets/artists/holy-ydfc-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "ward": {
    "imageUrl": "assets/artists/ward-official-profile-nov30.jpg",
    "imagePosition": "50% 32%"
  },
  "proclaim": {
    "imageUrl": "assets/artists/proclaim-official-profile-nov30.jpg",
    "imagePosition": "34% 35%"
  },
  "anomilli": {
    "imageUrl": "assets/artists/anomilli-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "ecsile": {
    "imageUrl": "assets/artists/ecsile-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "g.g.g.": {
    "imageUrl": "assets/artists/g-g-g-instagram-dec07.jpg",
    "imagePosition": "50% 50%"
  },
  "tiburon tha rapper": {
    "imageUrl": "assets/artists/tiburon-tha-rapper-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "byron tobias": {
    "imageUrl": "assets/artists/byron-tobias-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "teibo": {
    "imageUrl": "assets/artists/teibo-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "crusif": {
    "imageUrl": "assets/artists/crusif-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "oryan latin": {
    "imageUrl": "assets/artists/oryan-latin-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "jusjames": {
    "imageUrl": "assets/artists/jusjames-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "d.i.d.a.c.t.i.c.": {
    "imageUrl": "assets/artists/d-i-d-a-c-t-i-c-official-profile-nov30.jpg",
    "imagePosition": "50% 30%"
  },
  "jdaven": {
    "imageUrl": "assets/artists/jdaven-official-profile-nov30.jpg",
    "imagePosition": "66% 47%"
  },
  ".fable.": {
    "imageUrl": "assets/artists/fable-official-profile-nov30.jpg",
    "imagePosition": "50% 34%"
  },
  "landy": {
    "imageUrl": "assets/artists/landy-official-profile.jpg",
    "imagePosition": "center"
  }
};

const ARTIST_OVERRIDES = {
  "kb": {
    spotifyProfile: "https://open.spotify.com/artist/77IKXFvO7SpWrq8hflrUXc"
  },
  "skema boy": {
    imageUrl: "assets/artists/skema-boy.webp",
    instagramProfile: "https://www.instagram.com/skema.boy/",
    spotifyProfile: "https://open.spotify.com/artist/1KTljUXZGt7HkAFFEnDBn1",
    youtubeProfile: "https://www.youtube.com/@skemaboy",
    officialProfile: "https://rixonentertainment.com/skema-boy"
  },
  "zauntee": {
    imageUrl: "assets/artists/zauntee.webp",
    imagePosition: "50% 32%",
    officialProfile: "https://zauntee.com/",
    instagramProfile: "https://www.instagram.com/zauntee/",
    youtubeProfile: "https://www.youtube.com/@zauntee"
  }
};
let EVENTS = [];
let ARTISTS = [];

const esc = value => String(value ?? "").replace(/[&<>'"]/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;","'":"&#39;",'"':"&quot;"}[ch]));
const normalize = value => String(value || "").trim().toLocaleLowerCase();
async function loadJson(primary, fallback) {
  try {
    const response = await fetch(primary, { cache: "no-store" });
    if (!response.ok) throw new Error(`${response.status}`);
    return await response.json();
  } catch (error) {
    console.warn(`Primary data unavailable; using ${fallback}`, error);
    const response = await fetch(`${BASE}${fallback}`, { cache: "no-store" });
    if (!response.ok) throw new Error(`Could not load ${fallback}`);
    return await response.json();
  }
}
async function loadOptionalJson(url) {
  try {
    const response = await fetch(url, { cache: "no-store" });
    if (!response.ok) return [];
    const data = await response.json();
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.warn("Supplemental event data was unavailable.", error);
    return [];
  }
}

function spotifyArtistId(artist) {
  const value = artist?.spotifyProfile || (artist?.spotifyId ? `https://open.spotify.com/artist/${artist.spotifyId}` : "");
  const match = String(value).match(/open\.spotify\.com\/artist\/([A-Za-z0-9]+)/i);
  return match?.[1] || "";
}
function spotifyArtistImageUrl(artist) {
  // Portraits are explicitly saved editorial assets, never live Spotify lookups.
  return "";
}
function verifiedArtistImageUrl(artist) {
  const image = artist?.imageUrl || "";
  return /^(\/?assets\/)/.test(image) ? image : "";
}
function applyArtistOverrides(artists) {
  const orderByName = new Map(ARTIST_ROSTER_ORDER.map((name, index) => [normalize(name), index + 1]));
  return artists.map(artist => {
    const key = normalize(artist.name);
    const legacyOverride = ARTIST_OVERRIDES[key] || {};
    const verifiedUpdate = { ...(VERIFIED_ARTIST_REGISTRY[key] || {}), ...(VERIFIED_ARTIST_REGISTRY_UPDATES[key] || {}) };
    const rosterOrder = orderByName.get(key);
    const aliases = [...new Set([
      ...(artist.aliases || []),
      ...(legacyOverride.aliases || []),
      ...(verifiedUpdate.aliases || [])
    ])];
    const merged = {
      ...artist,
      ...legacyOverride,
      ...verifiedUpdate,
      ...(STATIC_ARTIST_PORTRAITS[key] || {}),
      ...(aliases.length ? { aliases } : {}),
      ...(rosterOrder ? { rosterOrder } : {})
    };
    const imageUrl = verifiedArtistImageUrl(merged);
    return imageUrl && !merged.imageUrl
      ? { ...merged, imageUrl, imageSource: "Verified Spotify artist profile" }
      : merged;
  });
}
const GENERIC_EVENT_VENUES = new Set([
  "",
  "tbd",
  "location tbd",
  "venue tbd",
  "venue not provided",
  "venue to be announced",
  "location to be announced"
]);
const EVENT_TITLE_STOP_WORDS = new Set(["a", "an", "and", "at", "in", "of", "on", "the", "with"]);

function normalizeEventText(value) {
  return String(value || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase()
    .replace(/&/g, " and ")
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\s+/g, " ");
}
function normalizeEventCity(value) {
  return normalizeEventText(String(value || "").replace(/\s*\([^)]*\)\s*/g, " "))
    .replace(/\bst\b/g, "saint")
    .replace(/\bft\b/g, "fort")
    .replace(/\bmt\b/g, "mount")
    .replace(/\s+(?:metro|area)$/g, "")
    .trim();
}
function normalizeEventVenue(value) {
  const venue = normalizeEventText(value);
  return GENERIC_EVENT_VENUES.has(venue) ? "" : venue;
}
function eventTitleTokens(event) {
  return new Set(normalizeEventText(event?.title)
    .split(" ")
    .filter(token => token.length > 1 && !EVENT_TITLE_STOP_WORDS.has(token)));
}
function tokenContainment(left, right) {
  if (!left.size || !right.size) return 0;
  let shared = 0;
  left.forEach(token => { if (right.has(token)) shared += 1; });
  return shared / Math.min(left.size, right.size);
}
function normalizedArtistName(name) {
  const configured = artistConfig(name);
  return normalize(configured?.name || name);
}
function eventArtistSet(event) {
  const artists = Array.isArray(event?.artists) ? event.artists : [];
  return new Set(artists.map(normalizedArtistName).filter(Boolean));
}
function eventMinutes(value) {
  const match = String(value || "").match(/^(\d{1,2}):(\d{2})/);
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}
function eventTimesCompatible(left, right) {
  const leftMinutes = eventMinutes(left?.startTime);
  const rightMinutes = eventMinutes(right?.startTime);
  return leftMinutes === null || rightMinutes === null || Math.abs(leftMinutes - rightMinutes) <= 90;
}
function normalizedEventUrl(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";
  try {
    const baseOrigin = globalThis.location?.origin || "https://kingdomcircuit.com";
    const url = new URL(raw, baseOrigin);
    if (!['http:', 'https:'].includes(url.protocol)) return "";
    url.hash = "";
    ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid", "gclid"].forEach(key => url.searchParams.delete(key));
    return `${url.hostname.toLocaleLowerCase()}${url.pathname.replace(/\/+$/, "").toLocaleLowerCase()}${url.search}`;
  } catch {
    return "";
  }
}
function eventUrlSet(event) {
  const sources = Array.isArray(event?.sources) ? event.sources : [];
  const values = [event?.ticketUrl, event?.officialUrl, ...sources.map(source => source?.url)];
  return new Set(values.filter(specificEventUrl).map(normalizedEventUrl).filter(Boolean));
}
function sharedEventUrl(left, right) {
  const leftUrls = eventUrlSet(left);
  return [...eventUrlSet(right)].some(url => leftUrls.has(url));
}
function sameEvent(existing, incoming) {
  if (!existing || !incoming || String(existing.startDate || "") !== String(incoming.startDate || "")) return false;
  const isCanadian = event => ["CA", "CAN", "CANADA"].includes(String(event.country || "").trim().toUpperCase());
  if (isCanadian(existing) !== isCanadian(incoming)) return false;

  const leftState = normalize(existing.state);
  const rightState = normalize(incoming.state);
  if (isCanadian(existing) && leftState && rightState && leftState !== rightState) return false;
  const earlyLeftArtists = eventArtistSet(existing);
  const earlySharedArtist = [...eventArtistSet(incoming)].some(name => earlyLeftArtists.has(name));
  const earlyLeftVenue = normalizeEventVenue(existing.venue);
  const earlyRightVenue = normalizeEventVenue(incoming.venue);
  const earlyVenueTokens = Math.min(
    earlyLeftVenue.split(" ").filter(Boolean).length,
    earlyRightVenue.split(" ").filter(Boolean).length
  );
  const earlyVenueScore = tokenContainment(
    new Set(earlyLeftVenue.split(" ").filter(Boolean)),
    new Set(earlyRightVenue.split(" ").filter(Boolean))
  );
  const strongVenueIdentity = Boolean(
    earlySharedArtist && earlyLeftVenue && earlyRightVenue &&
    earlyVenueTokens >= 2 && earlyVenueScore >= 0.90 && eventTimesCompatible(existing, incoming)
  );
  const crossStateVenueIdentity = strongVenueIdentity && earlyVenueTokens >= 3;
  if (leftState && rightState && leftState !== rightState && !crossStateVenueIdentity) return false;

  const leftAddress = normalizeEventText(existing.address);
  const rightAddress = normalizeEventText(incoming.address);
  const sameAddress = Boolean(leftAddress && rightAddress && leftAddress === rightAddress);
  const leftCity = normalizeEventCity(existing.city);
  const rightCity = normalizeEventCity(incoming.city);
  if (!sameAddress && (!leftCity || !rightCity || leftCity !== rightCity) && !strongVenueIdentity) return false;
  if (!eventTimesCompatible(existing, incoming)) return false;

  const leftArtists = eventArtistSet(existing);
  const sharedArtist = [...eventArtistSet(incoming)].some(name => leftArtists.has(name));
  const leftTitle = normalizeEventText(existing.title);
  const rightTitle = normalizeEventText(incoming.title);
  const titleScore = tokenContainment(eventTitleTokens(existing), eventTitleTokens(incoming));
  const exactOrContainedTitle = Boolean(leftTitle && rightTitle && (leftTitle === rightTitle || leftTitle.includes(rightTitle) || rightTitle.includes(leftTitle)));
  const relatedIdentity = sharedArtist || exactOrContainedTitle || titleScore >= 0.66;
  const leftVenue = normalizeEventVenue(existing.venue);
  const rightVenue = normalizeEventVenue(incoming.venue);
  const venueScore = tokenContainment(new Set(leftVenue.split(" ").filter(Boolean)), new Set(rightVenue.split(" ").filter(Boolean)));
  const sameVenue = Boolean(leftVenue && rightVenue && (leftVenue === rightVenue || venueScore >= 0.80));
  const oneVenueUnknown = !leftVenue || !rightVenue;

  if (sameAddress && (relatedIdentity || sharedEventUrl(existing, incoming))) return true;

  // Two known, materially different venues usually mean two real performances.
  // Do not collapse them merely because an artist, title, or broad tour URL matches.
  if (leftVenue && rightVenue && !sameVenue) return false;

  if (sharedEventUrl(existing, incoming) && relatedIdentity) return true;
  if (sameVenue && relatedIdentity) return true;
  if (oneVenueUnknown && sharedArtist && (exactOrContainedTitle || titleScore >= 0.55)) return true;
  return false;
}
function eventSourcePriority(event) {
  const direct = Number(event?.sourcePriority || 0);
  const sources = Array.isArray(event?.sources) ? event.sources : [];
  const sourcePriorities = sources.map(source => Number(source?.priority || 0));
  return Math.max(direct, ...sourcePriorities, 0);
}
function specificEventUrl(value) {
  const normalized = normalizedEventUrl(value);
  if (!normalized) return false;
  const collectionPage = /\/collections?(?:\/|$)/.test(normalized);
  const bareListingPage = /\/(?:events?|shows?|tours?|calendar)\/?(?:\?|$)/.test(normalized);
  return !collectionPage && !bareListingPage;
}
function eventRecordScore(event) {
  let score = eventSourcePriority(event);
  if (normalizeEventVenue(event?.venue)) score += 12;
  if (normalizeEventText(event?.address)) score += 6;
  if (event?.startTime) score += 2;
  if (specificEventUrl(event?.officialUrl)) score += 6;
  if (specificEventUrl(event?.ticketUrl)) score += 4;
  if (/^(?:\/?assets\/)/i.test(String(event?.image || ""))) score += 5;
  else if (event?.image) score += 1;
  return score;
}
function uniqueEventSources(...groups) {
  const result = [];
  const seen = new Set();
  groups.flat().forEach(source => {
    if (!source || typeof source !== "object") return;
    const key = normalizedEventUrl(source.url) || normalizeEventText(source.name);
    if (!key || seen.has(key)) return;
    seen.add(key);
    result.push({ ...source });
  });
  return result.sort((a, b) => Number(b.priority || 0) - Number(a.priority || 0));
}
function shouldUseIncomingImage(existing, incoming) {
  if (!incoming?.image) return false;
  if (incoming.imageOverride) return true;
  if (!existing?.image) return true;
  const current = normalize(existing.image);
  return current === "assets/event-fallback.webp" || current.endsWith("/assets/event-fallback.webp") || existing.imageType === "fallback";
}
function mergeEventRecords(existing, incoming) {
  const preferIncoming = eventRecordScore(incoming) > eventRecordScore(existing);
  const primary = preferIncoming ? incoming : existing;
  const secondary = preferIncoming ? existing : incoming;
  const merged = { ...secondary, ...primary };

  // Prefer the stronger record, but never erase useful details with blanks.
  Object.keys(secondary).forEach(key => {
    const current = merged[key];
    const emptyString = typeof current === "string" && !current.trim();
    const emptyArray = Array.isArray(current) && current.length === 0;
    if (current === null || current === undefined || emptyString || emptyArray) merged[key] = secondary[key];
  });

  merged.artists = [...new Set([...(primary.artists || []), ...(secondary.artists || [])])];
  merged.mergedIds = [...new Set([
    ...(primary.mergedIds || []),
    primary.id,
    ...(secondary.mergedIds || []),
    secondary.id
  ].filter(Boolean))];
  merged.sources = uniqueEventSources(primary.sources || [], secondary.sources || []);
  if (merged.sources.length) merged.sourceName = merged.sources[0].name || merged.sourceName;

  const primaryOfficial = specificEventUrl(primary.officialUrl) ? primary.officialUrl : "";
  const secondaryOfficial = specificEventUrl(secondary.officialUrl) ? secondary.officialUrl : "";
  const primaryTicket = specificEventUrl(primary.ticketUrl) ? primary.ticketUrl : "";
  const secondaryTicket = specificEventUrl(secondary.ticketUrl) ? secondary.ticketUrl : "";
  merged.officialUrl = primaryOfficial || secondaryOfficial || primary.officialUrl || secondary.officialUrl || "";
  merged.ticketUrl = primaryTicket || secondaryTicket || primary.ticketUrl || secondary.ticketUrl || merged.officialUrl || "";

  if (shouldUseIncomingImage(primary, secondary)) {
    merged.image = secondary.image;
    merged.imageType = secondary.imageType || merged.imageType;
    merged.imagePosition = secondary.imagePosition || merged.imagePosition;
  }
  const firstSeen = [existing.firstSeen, incoming.firstSeen].filter(Boolean).sort()[0];
  if (firstSeen) merged.firstSeen = firstSeen;
  const lastVerified = [existing.lastVerified, incoming.lastVerified].filter(Boolean).sort().at(-1);
  if (lastVerified) merged.lastVerified = lastVerified;
  return merged;
}
// Display U.S./Puerto Rico and Canadian events; keep country and province codes distinct.
function isDomesticEvent(event) {
  const country = String(event?.country || "US").trim().toUpperCase();
  const state = String(event?.state || "").trim().toUpperCase();
  if (["CA", "CAN", "CANADA"].includes(country)) return !state || CANADIAN_CODES.includes(state);
  return ["US", "USA", "UNITED STATES", "UNITED STATES OF AMERICA", "PR", "PUERTO RICO"].includes(country)
    && (!state || (Object.prototype.hasOwnProperty.call(STATE_NAMES, state) && !CANADIAN_CODES.includes(state)));
}
function mergeEventLists(primary, supplemental) {
  const merged = [];
  [...(Array.isArray(primary) ? primary : []), ...(Array.isArray(supplemental) ? supplemental : [])].forEach(raw => {
    if (!raw || typeof raw !== "object" || ["cancelled", "canceled", "postponed", "merged"].includes(normalize(raw.status))) return;
    if (!isDomesticEvent(raw)) return;
    const incoming = {
      ...raw,
      artists: Array.isArray(raw.artists) ? [...raw.artists] : [],
      sources: Array.isArray(raw.sources) ? [...raw.sources] : []
    };
    const matchIndex = merged.findIndex(existing => sameEvent(existing, incoming));
    if (matchIndex === -1) merged.push(incoming);
    else merged[matchIndex] = mergeEventRecords(merged[matchIndex], incoming);
  });
  return merged;
}
function localAssetUrl(value) {
  if (!value) return "";
  if (/^https?:\/\//i.test(value)) return value.replace(/^http:\/\//i, "https://");
  return `${BASE}${value.replace(/^\//, "")}`;
}

function artistConfig(name) {
  const target = normalize(name);
  return ARTISTS.find(artist => normalize(artist.name) === target || (artist.aliases || []).some(alias => normalize(alias) === target));
}
function eventImage(event) {
  const config = artistConfig(event.headliner || event.artists?.[0]);
  return localAssetUrl(event.image || config?.imageUrl) || FALLBACK_EVENT_IMAGE;
}

function imageClass(event) {
  return event.imageType === "event_artwork" ? "event-artwork" : "artist-photo";
}

function imagePosition(event) {
  return event.imagePosition || artistConfig(event.headliner)?.imagePosition || "center";
}
function parseLocalDate(value) {
  if (!value) return null;
  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return null;
  return new Date(year, month - 1, day, 0, 0, 0, 0);
}
function formatDate(event) {
  const start = parseLocalDate(event.startDate);
  if (!start) return "Date to be announced";
  const end = parseLocalDate(event.endDate) || start;
  const full = new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
  let text = full.format(start);
  if (end.getTime() !== start.getTime()) {
    if (start.getFullYear() === end.getFullYear() && start.getMonth() === end.getMonth()) {
      text = `${new Intl.DateTimeFormat("en-US", { weekday: "short", month: "short" }).format(start)} ${start.getDate()}–${end.getDate()}, ${start.getFullYear()}`;
    } else {
      text = `${full.format(start)}–${full.format(end)}`;
    }
  }
  if (event.startTime) {
    const [hour, minute] = event.startTime.split(":").map(Number);
    const time = new Date(2000, 0, 1, hour, minute || 0);
    text += ` - ${new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" }).format(time)}`;
  }
  return text;
}
function sourceText(event) {
  return event.sourceName || event.sources?.[0]?.name || "Official source";
}

function eventDetailUrl(event) {
  return `${BASE}event/?id=${encodeURIComponent(event.id)}`;
}

function artistProfileUrl(name) {
  return `${BASE}artists/profile/?name=${encodeURIComponent(name)}`;
}

function eventBilling(event) {
  return Array.isArray(event.advertisedBilling) && event.advertisedBilling.length
    ? event.advertisedBilling
    : (event.artists || []);
}

function artistLinks(event) {
  const label = event.billingRole === "judges" ? "<strong>Judges:</strong> " : "";
  return label + eventBilling(event).map(name => {
    const profile = artistConfig(name);
    const link = profile
      ? `<a href="${artistProfileUrl(profile.name)}">${esc(name)}</a>`
      : `<span>${esc(name)}</span>`;
    return link;
  }).join(" - ");
}
function hostsLine(event) {
  return event.hosts?.length ? `<p class="host-line">Hosted by ${esc(event.hosts.join(" and "))}</p>` : "";
}
function isNew(event) {
  if (!event.firstSeen) return false;
  const seen = new Date(event.firstSeen);
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - 7);
  return seen >= cutoff;
}
function eventTypeLabel(event) {
  const v=String(event?.eventType||"concert").toLowerCase();
  return ({festival:"Festival",retreat:"Retreat",conference:"Conference",church:"Church appearance",party_bus:"Party-bus event",appearance:"Appearance",concert:"Concert"})[v]||"Event";
}
function eventVenueLabel(event) {
  const clean = value => String(value || "").trim().replace(/\s+/g, " ").toLocaleLowerCase();
  const venue = String(event.venue || "").trim();
  const unknown = new Set(["tbd", "tba", "unknown", "not confirmed", "not provided",
    "to be announced", "to be determined", "venue not confirmed", "venue not provided",
    "venue to be announced", "venue to be determined", "address not confirmed", "address not provided"]);
  if (!venue || unknown.has(clean(venue)) || clean(venue) === clean(event.title) ||
      (event.unconfirmedVenueValue && clean(venue) === clean(event.unconfirmedVenueValue))) {
    return "Venue not confirmed";
  }
  return venue;
}
function eventCard(event) {
  const search = [event.title, event.venue, event.city, event.state, event.sourceName, ...(event.artists || [])].join(" ").toLocaleLowerCase();
  const artists = (event.artists || []).map(normalize).join("|");
  const img = eventImage(event);
  const location = event.locationUnconfirmed ? "Location not confirmed" : ([event.city, event.state].filter(Boolean).join(", ") || "Location to be announced");
  const price = event.price ? `<p class="price-line">Listed price: ${esc(event.price)}</p>` : "";
  const recent = "";
  return `<article class="event-card" data-event-card data-search="${esc(search)}" data-artists="${esc(artists)}" data-state="${esc(event.state || "")}" data-type="${esc(event.eventType || "concert")}" data-date="${esc(event.startDate || "")}" data-end-date="${esc(event.endDate || event.startDate || "")}">
    <a class="event-media" href="${eventDetailUrl(event)}" aria-label="View ${esc(event.title)}"><img class="${imageClass(event)}" src="${esc(img)}" alt="${esc(event.title)} image" loading="lazy" style="object-position:${esc(imagePosition(event))}" onerror="this.onerror=null;this.className='event-artwork';this.src='${FALLBACK_EVENT_IMAGE}';"></a>
    <div class="event-content"><div class="event-main"><div class="event-badges"><span class="badge badge-gold">${esc(eventTypeLabel(event))}</span>${recent}</div><h3><a href="${eventDetailUrl(event)}">${esc(event.title)}</a></h3><p class="artist-line">${artistLinks(event)}</p>${hostsLine(event)}<dl class="event-meta"><div><dt>Date</dt><dd>${esc(formatDate(event))}</dd></div><div><dt>Venue</dt><dd>${esc(eventVenueLabel(event))}</dd></div><div><dt>Location</dt><dd>${esc(location)}</dd></div></dl>${price}</div><div class="event-footer"><a class="official-button" href="${esc(event.officialUrl || event.ticketUrl || "#")}" target="_blank" rel="noopener">Official details</a><p class="source-line">Source: ${esc(sourceText(event))}</p></div></div>
  </article>`;
}
function filterEvents(mode) {
  const today = new Date();
  if (mode === "festival") return EVENTS.filter(event => event.eventType === "festival");
  if (mode === "month") return EVENTS.filter(event => {
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    const start = parseLocalDate(event.startDate);
    const end = parseLocalDate(event.endDate) || start;
    return start && end && end >= monthStart && start <= monthEnd;
  });
  if (mode === "new") return EVENTS.filter(isNew);
  return EVENTS;
}
function fillSelect(select, values, labeler = value => value) {
  if (!select) return;
  const first = select.querySelector("option");
  select.innerHTML = first ? first.outerHTML : "";
  values.forEach(value => select.insertAdjacentHTML("beforeend", `<option value="${esc(value)}">${esc(labeler(value))}</option>`));
}

function startOfDay(value) {
  return new Date(value.getFullYear(), value.getMonth(), value.getDate());
}
function dateMatchesMode(startDate, endDate, mode) {
  if (!mode || mode === "all") return true;
  const today = startOfDay(new Date());
  const start = parseLocalDate(startDate);
  const end = parseLocalDate(endDate) || start;
  if (!start || !end) return false;
  if (mode === "next30") { const last = new Date(today); last.setDate(last.getDate() + 30); return end >= today && start <= last; }
  if (mode === "month") { const first = new Date(today.getFullYear(), today.getMonth(), 1); const last = new Date(today.getFullYear(), today.getMonth() + 1, 0); return end >= first && start <= last; }
  if (mode === "weekend") { const day = today.getDay(); const offset = day === 0 ? -2 : day === 6 ? -1 : (5 - day + 7) % 7; const friday = new Date(today); friday.setDate(friday.getDate() + offset); const sunday = new Date(friday); sunday.setDate(sunday.getDate() + 2); return end >= friday && start <= sunday; }
  return true;
}
function setupEventFilters(cards) {
  const form = document.querySelector("[data-event-filters]");
  if (!form) return;
  const search = form.querySelector("[data-search-filter]");
  const artist = form.querySelector("[data-artist-filter]");
  const state = form.querySelector("[data-state-filter]");
  const type = form.querySelector("[data-type-filter]");
  const reset = form.querySelector("[data-reset-filters]");
  const count = document.querySelector("[data-results-count]");
  const empty = document.querySelector("[data-filtered-empty]");
  const chips = [...document.querySelectorAll(".filter-chip[data-date-mode],.filter-chip[data-type-mode]")];
  const artistMap = new Map();
  cards.forEach(card => card.querySelectorAll(".artist-line a").forEach(link => {
    const display = String(link.textContent || "").trim();
    if (display) artistMap.set(normalize(display), display);
  }));
  fillSelect(artist, [...artistMap.keys()].sort((a, b) => artistMap.get(a).localeCompare(artistMap.get(b))), value => artistMap.get(value));
  fillSelect(state, [...new Set(cards.map(card => card.dataset.state).filter(Boolean))].sort(), value => STATE_NAMES[value] || value);
  let dateMode = "all";
  const params = new URLSearchParams(location.search);
  if (params.get("artist") && artist) artist.value = normalize(params.get("artist"));
  if (params.get("state") && state) state.value = params.get("state").toUpperCase();
  function apply() {
    const needle = normalize(search?.value);
    const artistValue = artist?.value || "";
    const stateValue = state?.value || "";
    const typeValue = type?.value || "";
    let visible = 0;
    cards.forEach(card => {
      const names = (card.dataset.artists || "").split("|");
      const match = (!needle || (card.dataset.search || "").includes(needle)) && (!artistValue || names.includes(artistValue)) && (!stateValue || card.dataset.state === stateValue) && (!typeValue || card.dataset.type === typeValue) && dateMatchesMode(card.dataset.date, card.dataset.endDate, dateMode);
      card.hidden = !match;
      if (match) visible += 1;
    });
    if (count) count.textContent = `${visible} show${visible === 1 ? "" : "s"}`;
    if (empty) empty.hidden = visible !== 0;
  }
  [search, artist, state, type].forEach(control => control?.addEventListener(control === search ? "input" : "change", apply));
  chips.forEach(chip => chip.addEventListener("click", () => {
    if (chip.dataset.typeMode) { if (type) type.value = chip.dataset.typeMode; dateMode = "all"; }
    else { dateMode = chip.dataset.dateMode || "all"; if (type) type.value = ""; }
    chips.forEach(item => item.classList.remove("active"));
    chip.classList.add("active");
    apply();
  }));
  reset?.addEventListener("click", () => {
    form.reset();
    if (search) search.value = "";
    if (artist) artist.value = "";
    if (state) state.value = "";
    if (type) type.value = "";
    dateMode = "all";
    chips.forEach(item => item.classList.toggle("active", item.dataset.dateMode === "all"));
    apply();
  });
  apply();
}
function renderEventList() {
  const grid = document.querySelector("[data-event-grid]");
  if (!grid) return;
  const mode = document.querySelector("[data-event-list-mode]")?.dataset.eventListMode || "all";
  const list = filterEvents(mode).sort((a, b) => (a.startDate || "").localeCompare(b.startDate || "") || (a.startTime || "").localeCompare(b.startTime || ""));
  grid.innerHTML = list.map(eventCard).join("");
  document.querySelector("[data-loading-panel]")?.remove();
  const artistValues = [...new Set(list.flatMap(event => event.artists || []).map(normalize))].sort();
  const displayByNorm = new Map(list.flatMap(event => event.artists || []).map(name => [normalize(name), name]));
  fillSelect(document.querySelector("[data-artist-filter]"), artistValues, value => displayByNorm.get(value) || value);
  const states = [...new Set(list.map(event => event.state).filter(Boolean))].sort();
  fillSelect(document.querySelector("[data-state-filter]"), states, state => STATE_NAMES[state] || state);
  setupEventFilters([...grid.querySelectorAll("[data-event-card]")]);
  if (mode === "month") {
    const now = new Date();
    const label = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(now);
    const title = document.querySelector("[data-current-month-title]");
    if (title) title.textContent = `Christian Hip-Hop Shows in ${label}`;
    document.querySelector("[data-month-show-count]")?.replaceChildren(String(list.length));
    document.querySelector("[data-month-state-count]")?.replaceChildren(String(new Set(list.map(event => event.state).filter(Boolean)).size));
    document.querySelector("[data-month-festival-count]")?.replaceChildren(String(list.filter(event => event.eventType === "festival").length));
  }
}
function friendlyCategory(value) {
  return ({core:"Core CHH",reach:"Reach Records",crossover:"Crossover",group:"Group",legacy:"Legacy"})[value] || "CHH artist";
}
function spotifyInfo(artist) {
  const candidate = artist.spotifyProfile || (artist.spotifyId ? `https://open.spotify.com/artist/${encodeURIComponent(artist.spotifyId)}` : "");
  const directProfile = /open\.spotify\.com\/artist\/[A-Za-z0-9]+/i.test(candidate) ? candidate : "";
  if (directProfile) return { url: directProfile, exact: true, status: "Open verified Spotify profile" };
  return { url: "", exact: false, status: "Spotify link pending verification" };
}
function instagramInfo(artist) {
  return artist.instagramProfile ? { url: artist.instagramProfile, status: "Open verified Instagram profile" } : { url: "", status: "Instagram link pending verification" };
}
function youtubeInfo(artist) {
  const candidate = artist.youtubeProfile || (/youtu\.be|youtube\.com/i.test(artist.officialProfile || "") ? artist.officialProfile : "");
  const official = candidate && !/youtube\.com\/results\?|music\.youtube\.com\/search/i.test(candidate) ? candidate : "";
  return official ? { url: official, status: "Open verified YouTube profile" } : { url: "", status: "YouTube link pending verification" };
}
function websiteInfo(artist) {
  const candidate = artist.website || artist.officialWebsite || artist.officialProfile || "";
  const isPlatform = /instagram\.com|open\.spotify\.com|youtu\.be|youtube\.com|music\.apple\.com|bandsintown\.com|google\.com\/search|wikipedia\.org/i.test(candidate);
  return candidate && !isPlatform ? { url: candidate, status: "Open official website" } : { url: "", status: "Website link pending verification" };
}
function artistImageInfo(artist) {
  if (artist.sourceRegistryVerified !== true) return { url: "", fallbackUrl: "", position: "center" };
  const primaryUrl = localAssetUrl(verifiedArtistImageUrl(artist));
  return {
    url: primaryUrl,
    fallbackUrl: "",
    position: artist.imagePosition || "center"
  };
}
function handleArtistImageError(image, initial) {
  const fallback = image?.dataset?.fallbackSrc || "";
  if (fallback && image.dataset.fallbackTried !== "true") {
    image.dataset.fallbackTried = "true";
    image.src = fallback;
    return;
  }
  image.onerror = null;
  if (image.parentElement) image.parentElement.textContent = initial;
}
function artistInitial(name) {
  return String(name || "?").trim().charAt(0).toUpperCase() || "?";
}
function platformIcon(label, extraClass = "") {
  const iconClass = ["platform-icon", extraClass].filter(Boolean).join(" ");
  const common = `class="${iconClass}" viewBox="0 0 24 24" aria-hidden="true" focusable="false"`;
  switch (normalize(label)) {
    case "instagram": { 
      const gradientId = `kc-instagram-${++PLATFORM_ICON_SEQUENCE}`;
      return `<svg ${common}><defs><radialGradient id="${gradientId}-glow" cx="30%" cy="100%" r="105%"><stop offset="0" stop-color="#feda75"/><stop offset=".3" stop-color="#fa7e1e"/><stop offset=".61" stop-color="#e1306c"/><stop offset=".82" stop-color="#c13584"/><stop offset="1" stop-color="#833ab4"/></radialGradient><linearGradient id="${gradientId}-sky" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#405de6"/><stop offset=".42" stop-color="#5851db" stop-opacity=".8"/><stop offset="1" stop-color="#833ab4" stop-opacity="0"/></linearGradient></defs><rect x="1" y="1" width="22" height="22" rx="6.4" fill="url(#${gradientId}-glow)"/><rect x="1" y="1" width="22" height="22" rx="6.4" fill="url(#${gradientId}-sky)"/><rect x="6.1" y="6.1" width="11.8" height="11.8" rx="3.7" fill="none" stroke="#fff" stroke-width="1.85"/><circle cx="12" cy="12" r="3" fill="none" stroke="#fff" stroke-width="1.85"/><circle cx="17.25" cy="6.85" r="1.15" fill="#fff"/></svg>`;
    }
    case "spotify":
      return `<svg ${common}><circle cx="12" cy="12" r="11" fill="#1ed760"/><path d="M6.35 9.05c3.92-1.12 8.32-.77 11.83 1.08M7.2 12.15c3.22-.88 6.87-.59 9.74.81M8.05 15.1c2.5-.63 5.29-.41 7.52.62" fill="none" stroke="#090909" stroke-width="1.75" stroke-linecap="round"/></svg>`;
    case "youtube":
      return `<svg ${common}><rect x="1" y="4.25" width="22" height="15.5" rx="4.4" fill="#ff0033"/><path d="m10 8.45 6 3.55-6 3.55v-7.1Z" fill="#fff"/></svg>`;
    case "website":
      return `<svg ${common}><circle cx="12" cy="12" r="9.5" fill="none" stroke="#e3b75d" stroke-width="1.9"/><path d="M2.75 12h18.5M12 2.5c2.45 2.55 3.72 5.7 3.72 9.5S14.45 18.95 12 21.5M12 2.5C9.55 5.05 8.28 8.2 8.28 12S9.55 18.95 12 21.5" fill="none" stroke="#e3b75d" stroke-width="1.65" stroke-linecap="round"/></svg>`;
    default:
      return `<svg ${common}><path d="M5 12h14M12 5v14" fill="none" stroke="#e3b75d" stroke-width="2" stroke-linecap="round"/></svg>`;
  }
}
function compactPlatformLink(label, info, artistName = "") {
  const context = artistName ? ` for ${artistName}` : "";
  const platform = normalize(label).replace(/\s+/g, "-");
  const accessibleLabel = info.url ? `Open ${label}${context}` : `${label}${context}: link pending verification`;
  const content = `${platformIcon(label)}<span class="kc-visually-hidden">${esc(accessibleLabel)}</span>`;
  if (!info.url) return `<span class="artist-platform-link artist-platform-link--${esc(platform)} is-missing" role="img" aria-label="${esc(accessibleLabel)}" title="${esc(info.status)}">${content}</span>`;
  return `<a class="artist-platform-link artist-platform-link--${esc(platform)}" href="${esc(info.url)}" target="_blank" rel="noopener" aria-label="${esc(accessibleLabel)}" title="${esc(info.status)}" data-artist-social="${esc(label)}" data-artist-name="${esc(artistName)}">${content}</a>`;
}
function optionalCompactPlatformLink(label, info, artistName = "") {
  return info.url ? compactPlatformLink(label, info, artistName) : "";
}
function ensureArtistEnhancementStyles() {
  if (document.getElementById("kc-artist-enhancement-styles")) return;
  const style = document.createElement("style");
  style.id = "kc-artist-enhancement-styles";
  style.textContent = `
    .kc-visually-hidden{position:absolute!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;white-space:nowrap!important;border:0!important}
    [data-artist-grid]{align-items:stretch}
    .artist-card{min-width:0;min-height:0!important;display:flex;flex-direction:column;scroll-margin-top:112px}
    .artist-visual,.artist-visual-empty{position:relative;display:block;width:100%;aspect-ratio:1/1!important;min-height:0!important;overflow:hidden;background:linear-gradient(145deg,#17120a,#080808);border-bottom:1px solid var(--line,var(--border,#2d2d2d))}
    .artist-visual img{position:absolute;inset:0;display:block;width:100%!important;height:100%!important;object-fit:cover!important;object-position:center;background:#090909;transition:transform .28s ease}
    .artist-card:hover .artist-visual img{transform:scale(1.025)}
    .artist-visual-empty{display:grid;place-items:center}
    .artist-card-body{display:flex;flex:1;flex-direction:column;min-width:0}
    .artist-card-links{display:flex;gap:11px;align-items:center;flex-wrap:wrap;margin-top:13px}
    .artist-platform-link{position:relative;display:inline-flex!important;align-items:center;justify-content:center;width:32px!important;height:32px!important;min-width:32px!important;min-height:32px!important;padding:0!important;border:0!important;border-radius:0!important;background:transparent!important;color:inherit!important;text-decoration:none;box-shadow:none!important;transition:transform .18s ease,filter .18s ease,opacity .18s ease}
    .artist-platform-link .platform-icon{display:block;width:28px;height:28px;flex:0 0 auto;filter:drop-shadow(0 2px 7px rgba(0,0,0,.3))}
    .artist-platform-link:hover{transform:translateY(-2px) scale(1.08);filter:brightness(1.08)}
    .artist-platform-link:focus-visible{outline:2px solid var(--gold-light,#e0bd72);outline-offset:4px;border-radius:4px!important}
    .artist-platform-link.is-missing{opacity:.2;transform:none!important;filter:grayscale(1)}
    .artist-card-footer .text-link{display:inline-flex;align-items:center;gap:7px;text-transform:uppercase;letter-spacing:.085em;font-size:.76rem;text-decoration:none}
    .artist-card-footer .text-link::after{content:"→";font-size:1rem;transition:transform .18s ease}
    .artist-card-footer .text-link:hover::after{transform:translateX(3px)}
    .profile-platform-card{gap:14px}
    .profile-platform-heading{display:flex;align-items:center;gap:11px}
    .profile-platform-icon{display:block;width:31px;height:31px;flex:0 0 auto}
    .profile-platform-card.is-missing .profile-platform-icon{opacity:.3;filter:grayscale(1)}
    .kc-directory-dashboard{display:grid;grid-template-columns:minmax(170px,.75fr) minmax(240px,1.25fr) minmax(260px,1.35fr);gap:16px;margin:8px 0 26px;padding:18px;border:1px solid rgba(198,148,60,.34);border-radius:18px;background:linear-gradient(135deg,rgba(198,148,60,.11),rgba(15,15,15,.98) 42%,#0b0b0b);box-shadow:0 18px 45px rgba(0,0,0,.2)}
    .kc-directory-total,.kc-artist-jump,.kc-artist-submit-prompt{min-width:0;border:1px solid rgba(255,255,255,.07);border-radius:14px;background:rgba(8,8,8,.58);padding:16px}
    .kc-directory-total{display:flex;flex-direction:column;justify-content:center}
    .kc-directory-number{display:block;color:var(--gold-light,#e0bd72);font-size:clamp(3.7rem,7vw,6.3rem);font-weight:950;line-height:.78;letter-spacing:-.065em}
    .kc-directory-label{display:block;margin-top:14px;color:var(--cream,var(--text,#f2efe7));font-size:.72rem;font-weight:900;letter-spacing:.15em;text-transform:uppercase}
    .kc-directory-note{display:block;margin-top:7px;color:var(--muted,#a7a39b);font-size:.82rem}
    .kc-control-label{display:block;margin:0 0 9px;color:var(--gold-light,#e0bd72);font-size:.7rem;font-weight:900;letter-spacing:.13em;text-transform:uppercase}
    .kc-artist-jump select{width:100%;min-height:48px;border:1px solid #484848;border-radius:10px;background:#080808;color:var(--cream,var(--text,#f2efe7));padding:0 42px 0 13px;font:inherit;font-weight:800;cursor:pointer}
    .kc-artist-jump p,.kc-artist-submit-prompt p{margin:10px 0 0;color:var(--muted,#a7a39b);font-size:.83rem;line-height:1.45}
    .kc-artist-submit-prompt{display:flex;flex-direction:column;justify-content:center;align-items:flex-start}
    .kc-artist-submit-prompt strong{font-size:1.35rem;line-height:1.03;text-transform:uppercase;letter-spacing:-.025em}
    .kc-put-us-on{margin-top:14px;border:1px solid var(--gold,#c69a46);border-radius:999px;background:var(--gold,#c69a46);color:#080808;padding:11px 18px;font:inherit;font-size:.78rem;font-weight:950;letter-spacing:.105em;text-transform:uppercase;cursor:pointer;transition:transform .18s ease,filter .18s ease}
    .kc-put-us-on:hover{transform:translateY(-2px);filter:brightness(1.08)}
    .kc-put-us-on:focus-visible{outline:2px solid var(--cream,var(--text,#f2efe7));outline-offset:3px}
    .artist-card.is-jump-target{border-color:var(--gold,#c69a46)!important;box-shadow:0 0 0 2px rgba(198,148,60,.28),0 16px 36px rgba(0,0,0,.38);animation:kcArtistPulse .9s ease}
    @keyframes kcArtistPulse{0%{transform:scale(.98)}45%{transform:scale(1.015)}100%{transform:scale(1)}}
    .kc-artist-dialog{width:min(620px,calc(100vw - 28px));max-height:calc(100vh - 32px);overflow:auto;border:1px solid rgba(198,148,60,.55);border-radius:20px;background:#0d0d0d;color:var(--cream,var(--text,#f2efe7));padding:0;box-shadow:0 30px 90px rgba(0,0,0,.72)}
    .kc-artist-dialog::backdrop{background:rgba(0,0,0,.78);backdrop-filter:blur(4px)}
    .kc-artist-dialog-inner{padding:24px}
    .kc-artist-dialog-head{display:flex;justify-content:space-between;gap:18px;align-items:flex-start;padding-bottom:18px;border-bottom:1px solid var(--line,var(--border,#2d2d2d))}
    .kc-artist-dialog-head h2{margin:4px 0 0;font-size:clamp(2rem,7vw,3.4rem);line-height:.9;text-transform:uppercase;letter-spacing:-.045em}
    .kc-artist-dialog-close{display:grid;place-items:center;width:42px;height:42px;flex:0 0 auto;border:1px solid #555;border-radius:50%;background:transparent;color:var(--cream,var(--text,#f2efe7));font-size:1.55rem;cursor:pointer}
    .kc-artist-dialog-copy{margin:15px 0 19px;color:var(--muted)}
    .kc-artist-form{display:grid;grid-template-columns:1fr 1fr;gap:13px}
    .kc-artist-form .kc-field{display:grid;gap:7px}
    .kc-artist-form .kc-field-wide{grid-column:1/-1}
    .kc-artist-form label{color:var(--muted,#a7a39b);font-size:.7rem;font-weight:900;letter-spacing:.11em;text-transform:uppercase}
    .kc-artist-form input,.kc-artist-form textarea{width:100%;border:1px solid #464646;border-radius:10px;background:#080808;color:var(--cream,var(--text,#f2efe7));padding:13px;font:inherit}
    .kc-artist-form textarea{min-height:96px;resize:vertical}
    .kc-artist-form input:focus,.kc-artist-form textarea:focus{outline:2px solid rgba(227,183,93,.72);outline-offset:1px;border-color:var(--gold,#c69a46)}
    .kc-artist-form-actions{grid-column:1/-1;display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:4px}
    .kc-artist-form-submit{border:1px solid var(--gold,#c69a46);border-radius:999px;background:var(--gold,#c69a46);color:#080808;padding:12px 18px;font:inherit;font-weight:950;text-transform:uppercase;letter-spacing:.09em;cursor:pointer}
    .kc-artist-form-submit:disabled{opacity:.55;cursor:wait}
    .kc-artist-form-feedback{min-height:1.4em;margin:0;color:var(--muted,#a7a39b);font-size:.86rem}
    .kc-artist-form-feedback.is-success{color:#8bd8a5}
    .kc-artist-form-feedback.is-error{color:#ff9c9c}
    @media(max-width:900px){.kc-directory-dashboard{grid-template-columns:1fr 1fr}.kc-artist-submit-prompt{grid-column:1/-1}}
    @media(max-width:640px){
      [data-artist-grid]{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important}
      .artist-card{border-radius:13px!important}
      .artist-visual,.artist-visual-empty{aspect-ratio:1/1!important}
      .artist-card-body{padding:11px!important;min-height:134px}
      .artist-card h2,.artist-card-body>h2{margin:0!important;font-size:clamp(.96rem,4.5vw,1.14rem)!important;line-height:1.04;letter-spacing:-.025em;overflow-wrap:anywhere}
      .artist-card-body>p:not(.artist-category){margin:7px 0 0!important;font-size:.74rem!important;line-height:1.25}
      .artist-card-links{gap:7px;margin-top:10px}
      .artist-platform-link{width:29px!important;height:29px!important;min-width:29px!important;min-height:29px!important}
      .artist-platform-link .platform-icon{width:25px;height:25px}
      .artist-card-footer{padding-top:11px!important}
      .artist-card-footer .text-link{font-size:.68rem;letter-spacing:.075em}
      [data-artist-directory] .directory-toolbar{gap:12px!important;margin-bottom:14px!important}
      [data-artist-directory] .check-field{padding-bottom:0!important;min-height:38px}
      [data-artist-directory] .results-count{margin:0!important;font-size:.86rem}
      .kc-directory-dashboard{grid-template-columns:minmax(112px,.76fr) minmax(0,1.24fr);gap:9px;margin:3px 0 18px;padding:10px;border-radius:15px}
      .kc-directory-total,.kc-artist-jump,.kc-artist-submit-prompt{padding:12px;border-radius:12px}
      .kc-directory-total{grid-column:1;grid-row:1;padding:10px}
      .kc-directory-number{font-size:4.2rem}
      .kc-directory-label{margin-top:10px;font-size:.64rem;line-height:1.35}
      .kc-directory-note{font-size:.72rem;line-height:1.4}
      .kc-artist-submit-prompt{grid-column:2;grid-row:1;padding:12px}
      .kc-artist-submit-prompt strong{font-size:1.02rem;line-height:1.02}
      .kc-artist-submit-prompt p{margin-top:7px;font-size:.72rem;line-height:1.35}
      .kc-put-us-on{width:100%;margin-top:10px;padding:10px 11px;font-size:.7rem}
      .kc-artist-jump{grid-column:1/-1;grid-row:2}
      .kc-artist-jump p{margin-top:7px;font-size:.76rem}
      .kc-artist-dialog-inner{padding:19px}
      .kc-artist-form{grid-template-columns:1fr}
      .kc-artist-form .kc-field-wide,.kc-artist-form-actions{grid-column:auto}
      .profile-platform-icon{width:29px;height:29px}
    }
    @media(max-width:380px){[data-artist-grid]{gap:8px!important}.artist-card-body{padding:9px!important;min-height:128px}.artist-platform-link{width:26px!important;height:26px!important;min-width:26px!important;min-height:26px!important}.artist-platform-link .platform-icon{width:23px;height:23px}.artist-card-links{gap:4px}.kc-directory-dashboard{grid-template-columns:minmax(104px,.74fr) minmax(0,1.26fr)}.kc-directory-number{font-size:3.75rem}.kc-directory-total{padding:8px}.kc-directory-note{display:none}.kc-artist-jump,.kc-artist-submit-prompt{padding:10px}}
  `;
  document.head.appendChild(style);
}
function trackArtistInteraction(action, artistName = "", platform = "") {
  if (typeof window.gtag !== "function") return;
  window.gtag("event", action, {
    artist_name: artistName,
    platform,
    page_location: window.location.href
  });
}
function ensureArtistSuggestionDialog() {
  let dialog = document.querySelector("[data-kc-artist-dialog]");
  if (dialog) return dialog;
  dialog = document.createElement("dialog");
  dialog.className = "kc-artist-dialog";
  dialog.setAttribute("data-kc-artist-dialog", "");
  dialog.innerHTML = `<div class="kc-artist-dialog-inner"><div class="kc-artist-dialog-head"><div><p class="eyebrow">Build the circuit</p><h2>Put Us On</h2></div><button class="kc-artist-dialog-close" type="button" aria-label="Close artist submission">×</button></div><p class="kc-artist-dialog-copy">Know a Christian hip-hop artist or group we should be tracking? Send one official link. Every submission is reviewed before it is added.</p><form class="kc-artist-form" data-kc-artist-form action="${esc(ARTIST_SUBMISSION_ENDPOINT)}" method="post"><input type="hidden" name="submission_type" value="Artist suggestion - missing from roster"><input type="hidden" name="_subject" value="Kingdom Circuit missing artist suggestion"><label class="kc-field kc-field-wide">Artist or group name<input name="artist_name" autocomplete="off" required></label><label class="kc-field kc-field-wide">Official artist link<input name="official_url" type="url" inputmode="url" placeholder="https://" required></label><label class="kc-field">Your name (optional)<input name="submitted_by" autocomplete="name"></label><label class="kc-field">Your email (optional)<input name="reply_to" type="email" autocomplete="email"></label><label class="kc-field kc-field-wide">Why should they be in the circuit? (optional)<textarea name="notes" placeholder="CHH releases, city, label, official socials, or upcoming shows"></textarea></label><div class="kc-artist-form-actions"><button class="kc-artist-form-submit" type="submit">Send Artist</button><p class="kc-artist-form-feedback" role="status" aria-live="polite"></p></div></form></div>`;
  document.body.appendChild(dialog);
  const close = dialog.querySelector(".kc-artist-dialog-close");
  const form = dialog.querySelector("[data-kc-artist-form]");
  const submit = dialog.querySelector(".kc-artist-form-submit");
  const feedback = dialog.querySelector(".kc-artist-form-feedback");
  close?.addEventListener("click", () => {
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  });
  dialog.addEventListener("click", event => {
    if (event.target !== dialog) return;
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  });
  form?.addEventListener("submit", async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    feedback.className = "kc-artist-form-feedback";
    feedback.textContent = "Sending artist suggestion...";
    submit.disabled = true;
    const formData = new FormData(form);
    formData.set("page_url", window.location.href);
    formData.set("submitted_at", new Date().toISOString());
    try {
      const response = await fetch(form.action, { method: "POST", body: formData, headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error(`Artist suggestion failed: ${response.status}`);
      const artistName = String(formData.get("artist_name") || "");
      form.reset();
      feedback.className = "kc-artist-form-feedback is-success";
      feedback.textContent = "Artist submitted. We will verify the official sources before adding them.";
      trackArtistInteraction("artist_suggestion_submit", artistName);
    } catch (error) {
      console.error(error);
      feedback.className = "kc-artist-form-feedback is-error";
      feedback.textContent = "The suggestion could not be sent. Please try again in a few minutes.";
    } finally {
      submit.disabled = false;
    }
  });
  return dialog;
}
function openArtistSuggestionDialog() {
  const dialog = ensureArtistSuggestionDialog();
  trackArtistInteraction("artist_suggestion_open");
  if (typeof dialog.showModal === "function") dialog.showModal();
  else dialog.setAttribute("open", "");
  window.setTimeout(() => dialog.querySelector('input[name="artist_name"]')?.focus(), 50);
}
function renderArtistDirectory() {
  const grid = document.querySelector("[data-artist-grid]");
  if (!grid) return;
  const byArtist = new Map();
  EVENTS.forEach(event => (event.artists || []).forEach(name => {
    const key = normalizedArtistName(name);
    if (!byArtist.has(key)) byArtist.set(key, []);
    byArtist.get(key).push(event);
  }));
  const enabled = ARTISTS.filter(artist => artist.enabled !== false).sort((a, b) => (a.rosterOrder || 9999) - (b.rosterOrder || 9999) || a.name.localeCompare(b.name));
  grid.innerHTML = enabled.map((artist, index) => {
    const events = byArtist.get(normalize(artist.name)) || [];
    const instagram = instagramInfo(artist);
    const spotify = spotifyInfo(artist);
    const youtube = youtubeInfo(artist);
    const website = websiteInfo(artist);
    const image = artistImageInfo(artist);
    const loading = index < 8 ? "eager" : "lazy";
    const priority = index < 4 ? ' fetchpriority="high"' : "";
    const visual = image.url
      ? `<a class="artist-visual" href="${artistProfileUrl(artist.name)}" aria-label="Open ${esc(artist.name)} profile"><img src="${esc(image.url)}" data-fallback-src="${esc(image.fallbackUrl)}" alt="${esc(artist.name)}" loading="${loading}" decoding="async"${priority} referrerpolicy="no-referrer" style="object-position:${esc(image.position)}" onerror="handleArtistImageError(this,'${esc(artistInitial(artist.name))}')"></a>`
      : `<a class="artist-visual artist-visual-empty" href="${artistProfileUrl(artist.name)}" aria-label="Open ${esc(artist.name)} profile"></a>`;
    return `<article class="artist-card artist-card-text" data-artist-card data-artist-key="${esc(normalize(artist.name))}" data-search="${esc(normalize([artist.name, ...(artist.aliases || []), artist.label].join(" ")))}" data-has-shows="${events.length > 0}">
      ${visual}
      <div class="artist-card-body"><h2><a href="${artistProfileUrl(artist.name)}">${esc(artist.name)}</a></h2><p>${events.length} upcoming show${events.length === 1 ? "" : "s"}</p><div class="artist-card-links">${compactPlatformLink("Instagram", instagram, artist.name)}${compactPlatformLink("Spotify", spotify, artist.name)}${optionalCompactPlatformLink("YouTube", youtube, artist.name)}${optionalCompactPlatformLink("Website", website, artist.name)}</div><div class="artist-card-footer"><a class="text-link" href="${artistProfileUrl(artist.name)}">Tap In</a></div></div>
    </article>`;
  }).join("");
  document.querySelector("[data-artist-loading]")?.remove();
  document.querySelector("[data-kc-directory-dashboard]")?.remove();
  const cards = [...grid.querySelectorAll("[data-artist-card]")];
  const search = document.querySelector("[data-artist-search]");
  const show = document.querySelector("[data-has-shows-filter]");
  if (show) show.checked = true;
  const count = document.querySelector("[data-artist-count]");
  const empty = document.querySelector("[data-artist-empty]");
  const dashboard = document.createElement("section");
  dashboard.className = "kc-directory-dashboard";
  dashboard.setAttribute("data-kc-directory-dashboard", "");
  dashboard.setAttribute("aria-label", "Artist directory tools");
  dashboard.innerHTML = `<div class="kc-directory-total"><span class="kc-directory-number">${enabled.length}</span><span class="kc-directory-label">Artists in the circuit</span><span class="kc-directory-note">Official links. Upcoming shows. One CHH directory.</span></div><div class="kc-artist-jump"><label class="kc-control-label" for="kc-artist-jump-select">Scroll &amp; select an artist</label><select id="kc-artist-jump-select" data-kc-artist-jump><option value="">Choose an artist</option>${enabled.map(artist => `<option value="${esc(normalize(artist.name))}">${esc(artist.name)}</option>`).join("")}</select><p>Pick a name and jump straight to their card.</p></div><div class="kc-artist-submit-prompt"><strong>Who are we missing?</strong><p>Know a Christian hip-hop artist we missed? Put us on. Every source is reviewed before it goes live.</p><button class="kc-put-us-on" type="button" data-kc-open-artist-submit>Put Us On</button></div>`;
  grid.before(dashboard);
  const jump = dashboard.querySelector("[data-kc-artist-jump]");
  dashboard.querySelector("[data-kc-open-artist-submit]")?.addEventListener("click", openArtistSuggestionDialog);
  function apply() {
    const needle = normalize(search?.value);
    const requireShows = Boolean(show?.checked);
    let visible = 0;
    cards.forEach(card => {
      const ok = (!needle || (card.dataset.search || "").includes(needle)) && (!requireShows || card.dataset.hasShows === "true");
      card.hidden = !ok;
      if (ok) visible += 1;
    });
    if (count) count.textContent = visible === enabled.length ? `${visible} artists` : `${visible} showing · ${enabled.length} total`;
    if (empty) empty.hidden = visible !== 0;
  }
  search?.addEventListener("input", () => {
    if (jump) jump.value = "";
    apply();
  });
  show?.addEventListener("change", apply);
  jump?.addEventListener("change", () => {
    const key = jump.value;
    if (!key) return;
    if (search) search.value = "";
    if (show) show.checked = false;
    apply();
    const target = cards.find(card => card.dataset.artistKey === key);
    if (!target) return;
    cards.forEach(card => card.classList.remove("is-jump-target"));
    target.classList.add("is-jump-target");
    target.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(() => target.classList.remove("is-jump-target"), 1800);
    const artist = enabled.find(item => normalize(item.name) === key);
    trackArtistInteraction("artist_jump_select", artist?.name || key);
  });
  grid.addEventListener("click", event => {
    const social = event.target.closest?.("[data-artist-social]");
    if (social) trackArtistInteraction("artist_social_click", social.dataset.artistName || "", social.dataset.artistSocial || "");
  });
  apply();
}
function platformCard(label, info, artistName = "") {
  const heading = `<span class="profile-platform-heading">${platformIcon(label, "profile-platform-icon")}<span class="profile-platform-label">${esc(label)}</span></span>`;
  if (!info.url) return `<div class="profile-platform-card is-missing" aria-label="${esc(`${label}${artistName ? ` for ${artistName}` : ""}: link pending verification`)}">${heading}<span class="profile-platform-status">${esc(info.status)}</span></div>`;
  return `<a class="profile-platform-card" href="${esc(info.url)}" target="_blank" rel="noopener" aria-label="${esc(`Open ${label}${artistName ? ` for ${artistName}` : ""}`)}" data-artist-social="${esc(label)}" data-artist-name="${esc(artistName)}">${heading}<span class="profile-platform-status">${esc(info.status)}</span></a>`;
}
function renderArtistProfile() {
  const root = document.querySelector("[data-artist-profile]");
  if (!root) return;
  const name = new URLSearchParams(location.search).get("name") || "";
  const artist = artistConfig(name);
  if (!artist) {
    root.innerHTML = `<section class="page-hero hero-compact"><h1>Artist not found.</h1><a class="primary-button" href="${BASE}artists/">Return to artists</a></section>`;
    return;
  }
  const artistKey = normalizedArtistName(artist.name);
  const events = EVENTS.filter(event => (event.artists || []).some(item => normalizedArtistName(item) === artistKey)).sort((a, b) => (a.startDate || "").localeCompare(b.startDate || ""));
  const image = artistImageInfo(artist);
  const heroClass = image.url ? "profile-hero" : "profile-hero profile-hero-no-image";
  const visual = image.url
    ? `<div class="profile-visual"><img src="${esc(image.url)}" data-fallback-src="${esc(image.fallbackUrl)}" alt="${esc(artist.name)}" decoding="async" referrerpolicy="no-referrer" style="object-position:${esc(image.position)}" onerror="handleArtistImageError(this,'${esc(artistInitial(artist.name))}')"></div>`
    : "";
  const imageNote = image.url ? "" : '<p class="profile-image-note">Artist image pending direct-file verification.</p>';
  root.innerHTML = `<section class="${heroClass}">${visual}<div><p class="eyebrow">Artist profile</p><h1>${esc(artist.name)}</h1>${imageNote}<div class="profile-platforms">${platformCard("Instagram", instagramInfo(artist), artist.name)}${platformCard("Spotify", spotifyInfo(artist), artist.name)}${platformCard("YouTube", youtubeInfo(artist), artist.name)}${platformCard("Website", websiteInfo(artist), artist.name)}</div><p class="profile-count">${events.length} upcoming U.S.
show${events.length === 1 ? "" : "s"} currently listed.</p></div></section><section class="calendar"><div class="calendar-heading"><div><p class="eyebrow">Verified listings</p><h2>Upcoming ${esc(artist.name)} Shows</h2></div><p class="results-count">${events.length} shows</p></div><div class="event-grid">${events.map(eventCard).join("") || '<div class="empty-panel">No upcoming U.S. shows are currently confirmed.</div>'}</div></section>`;
  document.title = `${artist.name} Shows | The Kingdom Circuit`;
  ensureCanonical(`${location.origin}${BASE}artists/profile/?name=${encodeURIComponent(artist.name)}`);
  setMetaDescription(`Find verified upcoming U.S. shows and official links for ${artist.name}.`);
  root.querySelectorAll("[data-artist-social]").forEach(link => link.addEventListener("click", () => trackArtistInteraction("artist_social_click", link.dataset.artistName || artist.name, link.dataset.artistSocial || "")));
}

function enhanceVerifiedArtistImages() {
  document.querySelectorAll("[data-artist-card]").forEach(card => {
    const name = card.querySelector("h2 a")?.textContent || "";
    const artist = artistConfig(name);
    const visual = card.querySelector(".artist-visual");
    if (!visual || !artist?.imageUrl) return;
    visual.classList.remove("artist-visual-empty");
    visual.innerHTML = `<img src="${esc(localAssetUrl(artist.imageUrl))}" alt="${esc(artist.name)}" loading="lazy" onerror="this.onerror=null;this.src='${FALLBACK_EVENT_IMAGE}';">`;
  });

  const root = document.querySelector("[data-artist-profile]");
  if (!root) return;
  const name = new URLSearchParams(location.search).get("name") || "";
  const artist = artistConfig(name);
  const hero = root.querySelector(".profile-hero");
  if (!hero || !artist?.imageUrl || hero.querySelector(".profile-visual")) return;
  hero.classList.remove("profile-hero-no-image");
  hero.insertAdjacentHTML("afterbegin", `<div class="profile-visual"><img src="${esc(localAssetUrl(artist.imageUrl))}" alt="${esc(artist.name)}" onerror="this.onerror=null;this.src='${FALLBACK_EVENT_IMAGE}';"></div>`);
  hero.querySelector(".profile-image-note")?.remove();
}

function renderEventDetail() {
  const root = document.querySelector("[data-event-detail]");
  if (!root) return;
  const id = new URLSearchParams(location.search).get("id");
  const event = EVENTS.find(item => item.id === id || (item.mergedIds || []).includes(id));
  if (!event) {
    root.innerHTML = `<section class="page-hero hero-compact"><h1>Event not found.</h1><a class="primary-button" href="${BASE}shows/">View all shows</a></section>`;
    return;
  }
  const img = eventImage(event);
  const locationText = event.locationUnconfirmed ? "Location not confirmed" : [event.city, event.state].filter(Boolean).join(", ");
  root.innerHTML = `<article class="event-detail"><div class="event-detail-media"><img class="${imageClass(event)}" src="${esc(img)}" alt="${esc(event.title)}" style="object-position:${esc(imagePosition(event))}" onerror="this.onerror=null;this.className='event-artwork';this.src='${FALLBACK_EVENT_IMAGE}';"></div><div class="event-detail-copy"><p class="eyebrow">${esc(eventTypeLabel(event))}</p><h1>${esc(event.title)}</h1><p class="artist-line">${artistLinks(event)}</p>${hostsLine(event)}<dl class="detail-list"><div><dt>Date</dt><dd>${esc(formatDate(event))}</dd></div><div><dt>Venue</dt><dd>${esc(eventVenueLabel(event))}</dd></div><div><dt>Location</dt><dd>${esc(locationText || "Location to be announced")}</dd></div>${event.price ? `<div><dt>Price</dt><dd>${esc(event.price)}</dd></div>` : ""}<div><dt>Source</dt><dd>${esc(sourceText(event))}</dd></div></dl><a class="primary-button" href="${esc(event.officialUrl || event.ticketUrl || "#")}" target="_blank" rel="noopener">Official details</a><p class="disclaimer">Event details, availability, pricing, and lineups may change.
Confirm final information with the official organizer or ticket provider before purchasing or traveling.</p></div></article>`;
  document.title = `${event.title} | The Kingdom Circuit`;
  ensureCanonical(`${location.origin}${BASE}event/?id=${encodeURIComponent(event.id)}`);
  setMetaDescription(`${event.title} in ${locationText || "the United States"}. View event details and the official source.`);
}

function ensureCanonical(url) {
  let link = document.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.rel = "canonical";
    document.head.appendChild(link);
  }
  link.href = url;
}

function setMetaDescription(text) {
  let meta = document.querySelector('meta[name="description"]');
  if (!meta) {
    meta = document.createElement("meta");
    meta.name = "description";
    document.head.appendChild(meta);
  }
  meta.content = text;
}
async function renderCalendarStatus() {
  const root = document.querySelector("[data-calendar-status]");
  if (!root) return;
  try {
    const response = await fetch(RUN_STATUS_URL, { cache: "no-store" });
    if (!response.ok) throw new Error(String(response.status));
    const status = await response.json();
    const updated = status.lastSuccessfulUpdate || status.lastAttempt;
    const updatedText = updated
      ? new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" }).format(new Date(updated))
      : "Update time unavailable";
    const warnings = Number(status.warningCount || 0);
    const published = Number(EVENTS.length || status.eventsPublished || 0);
    root.innerHTML = `<span><strong>Calendar updated:</strong> ${esc(updatedText)}</span><span>${published} automated listing${published === 1 ? "" : "s"}</span>${warnings ? `<span class="footer-source-warning">${warnings} source check${warnings === 1 ? "" : "s"} unavailable; published listings remain verified.</span>` : ""}`;
    root.hidden = false;
  } catch (error) {
    console.warn("Calendar status was unavailable.", error);
    root.hidden = true;
  }
}
function setMenuOpen(open) {
  const toggle = document.querySelector(".menu-toggle");
  const drawer = document.querySelector(".menu-drawer");
  const backdrop = document.querySelector(".menu-backdrop");
  if (!toggle || !drawer || !backdrop) return;
  toggle.setAttribute("aria-expanded", String(open));
  drawer.setAttribute("aria-hidden", String(!open));
  drawer.classList.toggle("open", open);
  backdrop.hidden = !open;
  document.body.classList.toggle("menu-open", open);
}
document.querySelector(".menu-toggle")?.addEventListener("click", () => setMenuOpen(document.querySelector(".menu-toggle")?.getAttribute("aria-expanded") !== "true"));
document.querySelector(".menu-close")?.addEventListener("click", () => setMenuOpen(false));
document.querySelector(".menu-backdrop")?.addEventListener("click", () => setMenuOpen(false));
document.addEventListener("keydown", event => { if (event.key === "Escape") setMenuOpen(false); });
function setupSubmissionForm() {
  const form = document.querySelector("[data-submission-form]");
  if (!form) return;
  const feedback = form.querySelector("[data-submission-feedback]");
  const submit = form.querySelector("[data-submission-submit]");
  const kind = form.querySelector("[data-submission-kind]");
  const eventName = form.querySelector("[data-event-name]");
  const buttons = [...form.querySelectorAll("[data-submission-mode]")];
  const params = new URLSearchParams(location.search);
  function setMode(value) {
    if (kind) kind.value = value;
    buttons.forEach(button => button.classList.toggle("active", button.dataset.submissionMode === value));
    if (submit) submit.textContent = value === "Correction" ? "Send Correction" : "Send for Review";
  }
  buttons.forEach(button => button.addEventListener("click", () => setMode(button.dataset.submissionMode || "New show")));
  if ((params.get("type") || "").includes("correction")) setMode("Correction");
  if (params.get("event") && eventName) eventName.value = params.get("event");
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    if (feedback) feedback.textContent = "Sending submission...";
    if (submit) submit.disabled = true;
    try {
      const response = await fetch(form.action, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
      if (!response.ok) throw new Error();
      form.reset();
      setMode("New show");
      if (feedback) feedback.textContent = "Submission received. The Kingdom Circuit will review the information before publishing or updating the event.";
    } catch {
      if (feedback) feedback.textContent = "The submission could not be sent. Please try again in a few minutes.";
    } finally {
      if (submit) submit.disabled = false;
    }
  });
}
async function boot() {
  try {
    const [liveEvents, liveArtists, supplemental] = await Promise.all([
      loadJson(LIVE_EVENTS_URL, "events.json"),
      loadJson(LIVE_ARTISTS_URL, "config/artists.json"),
      loadOptionalJson(SUPPLEMENTAL_EVENTS_URL)
    ]);
    ARTISTS = applyArtistOverrides(liveArtists);
    EVENTS = mergeEventLists(liveEvents, supplemental);
  } catch (error) {
    console.error(error);
    document.querySelectorAll(".loading-panel").forEach(element => { element.textContent = "The calendar could not load its data. Please refresh in a moment."; });
    return;
  }
  renderEventList();
  ensureArtistEnhancementStyles();
  renderArtistDirectory();
  renderArtistProfile();
  enhanceVerifiedArtistImages();
  renderEventDetail();
  setupSubmissionForm();
  renderCalendarStatus();
}
boot();
