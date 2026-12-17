    // Complete 32-letter Uyghur Alphabet with 4 practice words each, IPA & right-joining flags
    const ALPHABET = [
        { id: 1, uey: "ئا", uly: "a", ipa: "/ɑ/", type: "vowel", rightJoinOnly: true, iso: "ا / ئا", init: "ئا", med: "ـا / ـئا", fin: "ـا / ـئا",
          words: [
            { uy: "ئات", uly: "at", en: "horse", emoji: "🐎", pos: "Initial" },
            { uy: "ئالما", uly: "alma", en: "apple", emoji: "🍎", pos: "Initial & Final" },
            { uy: "ئانا", uly: "ana", en: "mother", emoji: "👩", pos: "Initial & Final" },
            { uy: "بالا", uly: "bala", en: "child", emoji: "🧒", pos: "Medial & Final" }
          ] },
        { id: 2, uey: "ئە", uly: "e", ipa: "/ɛ/", type: "vowel", rightJoinOnly: true, iso: "ە / ئە", init: "ئە", med: "ـە / ـئە", fin: "ـە / ـئە",
          words: [
            { uy: "ئەل", uly: "el", en: "people / country", emoji: "🌍", pos: "Initial" },
            { uy: "ئەتىرگۈل", uly: "etirgül", en: "rose", emoji: "🌹", pos: "Initial" },
            { uy: "قەلەم", uly: "qelem", en: "pen / pencil", emoji: "✏️", pos: "Medial" },
            { uy: "ئالتە", uly: "alte", en: "six", emoji: "6️⃣", pos: "Final" }
          ] },
        { id: 3, uey: "ب", uly: "b", ipa: "/b/", type: "consonant", rightJoinOnly: false, iso: "ب", init: "بـ", med: "ـبـ", fin: "ـب",
          words: [
            { uy: "بالا", uly: "bala", en: "child", emoji: "🧒", pos: "Initial" },
            { uy: "بېلىق", uly: "bëliq", en: "fish", emoji: "🐟", pos: "Initial" },
            { uy: "بىر", uly: "bir", en: "one", emoji: "1️⃣", pos: "Initial" },
            { uy: "كىتاب", uly: "kitab", en: "book", emoji: "📚", pos: "Final" }
          ] },
        { id: 4, uey: "پ", uly: "p", ipa: "/p/", type: "consonant", rightJoinOnly: false, iso: "پ", init: "پـ", med: "ـپـ", fin: "ـپ",
          words: [
            { uy: "پىل", uly: "pil", en: "elephant", emoji: "🐘", pos: "Initial" },
            { uy: "پالتا", uly: "palta", en: "axe", emoji: "🪓", pos: "Initial" },
            { uy: "كېپىنەك", uly: "këpinek", en: "butterfly", emoji: "🦋", pos: "Medial" },
            { uy: "شاپتۇل", uly: "shaptul", en: "peach", emoji: "🍑", pos: "Medial" }
          ] },
        { id: 5, uey: "ت", uly: "t", ipa: "/t/", type: "consonant", rightJoinOnly: false, iso: "ت", init: "تـ", med: "ـتـ", fin: "ـت",
          words: [
            { uy: "تاغ", uly: "tagh", en: "mountain", emoji: "🏔️", pos: "Initial" },
            { uy: "تۆگە", uly: "töge", en: "camel", emoji: "🐪", pos: "Initial" },
            { uy: "تاۋۇز", uly: "tawuz", en: "watermelon", emoji: "🍉", pos: "Initial" },
            { uy: "ئات", uly: "at", en: "horse", emoji: "🐎", pos: "Final" }
          ] },
        { id: 6, uey: "ج", uly: "j", ipa: "/dʒ/", type: "consonant", rightJoinOnly: false, iso: "ج", init: "جـ", med: "ـجـ", fin: "ـج",
          words: [
            { uy: "جام", uly: "jam", en: "bowl", emoji: "🥣", pos: "Initial" },
            { uy: "جۈجە", uly: "jüje", en: "chick", emoji: "🐥", pos: "Initial & Medial" },
            { uy: "غۇلجا", uly: "Ghulja", en: "Ghulja (city)", emoji: "🏙️", pos: "Medial" },
            { uy: "ئەجدىھا", uly: "ejdiha", en: "dragon", emoji: "🐉", pos: "Medial" }
          ] },
        { id: 7, uey: "چ", uly: "ch", ipa: "/tʃ/", type: "consonant", rightJoinOnly: false, iso: "چ", init: "چـ", med: "ـچـ", fin: "ـچ",
          words: [
            { uy: "چىراغ", uly: "chiragh", en: "lamp", emoji: "🪔", pos: "Initial" },
            { uy: "چاي", uly: "chay", en: "tea", emoji: "🫖", pos: "Initial" },
            { uy: "لاچىن", uly: "lachin", en: "falcon", emoji: "🦅", pos: "Medial" },
            { uy: "ئۈچ", uly: "üch", en: "three", emoji: "3️⃣", pos: "Final" }
          ] },
        { id: 8, uey: "خ", uly: "x", ipa: "/χ/", type: "consonant", rightJoinOnly: false, iso: "خ", init: "خـ", med: "ـخـ", fin: "ـخ",
          words: [
            { uy: "خەت", uly: "xet", en: "letter", emoji: "✉️", pos: "Initial" },
            { uy: "خوراز", uly: "xoraz", en: "rooster", emoji: "🐓", pos: "Initial" },
            { uy: "خورما", uly: "xorma", en: "date fruit", emoji: "🌴", pos: "Initial" },
            { uy: "ياخشى", uly: "yaxshi", en: "good", emoji: "👍", pos: "Medial" }
          ] },
        { id: 9, uey: "د", uly: "d", ipa: "/d/", type: "consonant", rightJoinOnly: true, iso: "د", init: "د", med: "ـد", fin: "ـد",
          words: [
            { uy: "دادا", uly: "dada", en: "father", emoji: "👨", pos: "Initial & Medial" },
            { uy: "دەريا", uly: "derya", en: "river", emoji: "🏞️", pos: "Initial" },
            { uy: "دېڭىز", uly: "dëngiz", en: "sea", emoji: "🌊", pos: "Initial" },
            { uy: "ئۆردەك", uly: "ördek", en: "duck", emoji: "🦆", pos: "Medial" }
          ] },
        { id: 10, uey: "ر", uly: "r", ipa: "/r/", type: "consonant", rightJoinOnly: true, iso: "ر", init: "ر", med: "ـر", fin: "ـر",
          words: [
            { uy: "رەڭ", uly: "reng", en: "color", emoji: "🎨", pos: "Initial" },
            { uy: "رەسىم", uly: "resim", en: "picture", emoji: "🖼️", pos: "Initial" },
            { uy: "ئورمان", uly: "orman", en: "forest", emoji: "🌲", pos: "Medial" },
            { uy: "شىر", uly: "shir", en: "lion", emoji: "🦁", pos: "Final" }
          ] },
        { id: 11, uey: "ز", uly: "z", ipa: "/z/", type: "consonant", rightJoinOnly: true, iso: "ز", init: "ز", med: "ـز", fin: "ـز",
          words: [
            { uy: "زېمىن", uly: "zëmin", en: "earth", emoji: "🌎", pos: "Initial" },
            { uy: "زەيتۇن", uly: "zeytun", en: "olive", emoji: "🫒", pos: "Initial" },
            { uy: "ئۈزۈم", uly: "üzüm", en: "grape", emoji: "🍇", pos: "Medial" },
            { uy: "يۇلتۇز", uly: "yultuz", en: "star", emoji: "⭐", pos: "Final" }
          ] },
        { id: 12, uey: "ژ", uly: "zh", ipa: "/ʒ/", type: "consonant", rightJoinOnly: true, iso: "ژ", init: "ژ", med: "ـژ", fin: "ـژ",
          words: [
            { uy: "ژۇرنال", uly: "zhurnal", en: "magazine", emoji: "📰", pos: "Initial" },
            { uy: "ماروژنى", uly: "marozhni", en: "ice cream", emoji: "🍦", pos: "Medial" },
            { uy: "ئاژۇن", uly: "azhun", en: "world", emoji: "🌍", pos: "Medial" },
            { uy: "گاراژ", uly: "garazh", en: "garage", emoji: "🚗", pos: "Final" }
          ] },
        { id: 13, uey: "س", uly: "s", ipa: "/s/", type: "consonant", rightJoinOnly: false, iso: "س", init: "سـ", med: "ـسـ", fin: "ـس",
          words: [
            { uy: "سۇ", uly: "su", en: "water", emoji: "💧", pos: "Initial" },
            { uy: "سائەت", uly: "sa'et", en: "clock / hour", emoji: "⏰", pos: "Initial" },
            { uy: "سۈت", uly: "süt", en: "milk", emoji: "🥛", pos: "Initial" },
            { uy: "فانۇس", uly: "fanus", en: "lantern", emoji: "🏮", pos: "Final" }
          ] },
        { id: 14, uey: "ش", uly: "sh", ipa: "/ʃ/", type: "consonant", rightJoinOnly: false, iso: "ش", init: "شـ", med: "ـشـ", fin: "ـش",
          words: [
            { uy: "شىر", uly: "shir", en: "lion", emoji: "🦁", pos: "Initial" },
            { uy: "شاپتۇل", uly: "shaptul", en: "peach", emoji: "🍑", pos: "Initial" },
            { uy: "ماشىنا", uly: "mashina", en: "car", emoji: "🚗", pos: "Medial" },
            { uy: "قۇش", uly: "qush", en: "bird", emoji: "🐦", pos: "Final" }
          ] },
        { id: 15, uey: "غ", uly: "gh", ipa: "/ʁ/", type: "consonant", rightJoinOnly: false, iso: "غ", init: "غـ", med: "ـغـ", fin: "ـغ",
          words: [
            { uy: "غاز", uly: "ghaz", en: "goose", emoji: "🪿", pos: "Initial" },
            { uy: "غۇلجا", uly: "Ghulja", en: "Ghulja (city)", emoji: "🏙️", pos: "Initial" },
            { uy: "قوغۇن", uly: "qoghun", en: "melon", emoji: "🍈", pos: "Medial" },
            { uy: "تاغ", uly: "tagh", en: "mountain", emoji: "🏔️", pos: "Final" }
          ] },
        { id: 16, uey: "ف", uly: "f", ipa: "/f/", type: "consonant", rightJoinOnly: false, iso: "ف", init: "فـ", med: "ـفـ", fin: "ـف",
          words: [
            { uy: "فۇتبول", uly: "futbol", en: "football", emoji: "⚽", pos: "Initial" },
            { uy: "فانۇس", uly: "fanus", en: "lantern", emoji: "🏮", pos: "Initial" },
            { uy: "فىلىم", uly: "filim", en: "movie", emoji: "🎬", pos: "Initial" },
            { uy: "تىلېفون", uly: "tilëfon", en: "telephone", emoji: "📞", pos: "Medial" }
          ] },
        { id: 17, uey: "ق", uly: "q", ipa: "/q/", type: "consonant", rightJoinOnly: false, iso: "ق", init: "قـ", med: "ـقـ", fin: "ـق",
          words: [
            { uy: "قۇش", uly: "qush", en: "bird", emoji: "🐦", pos: "Initial" },
            { uy: "قەلەم", uly: "qelem", en: "pen / pencil", emoji: "✏️", pos: "Initial" },
            { uy: "قوي", uly: "qoy", en: "sheep", emoji: "🐑", pos: "Initial" },
            { uy: "ئاق", uly: "aq", en: "white", emoji: "⚪", pos: "Final" }
          ] },
        { id: 18, uey: "ك", uly: "k", ipa: "/k/", type: "consonant", rightJoinOnly: false, iso: "ك", init: "كـ", med: "ـكـ", fin: "ـك",
          words: [
            { uy: "كىتاب", uly: "kitab", en: "book", emoji: "📚", pos: "Initial" },
            { uy: "كېپىنەك", uly: "këpinek", en: "butterfly", emoji: "🦋", pos: "Initial & Final" },
            { uy: "ئاكا", uly: "aka", en: "older brother", emoji: "👦", pos: "Medial" },
            { uy: "مۈشۈك", uly: "müshük", en: "cat", emoji: "🐱", pos: "Final" }
          ] },
        { id: 19, uey: "گ", uly: "g", ipa: "/ɡ/", type: "consonant", rightJoinOnly: false, iso: "گ", init: "گـ", med: "ـگـ", fin: "ـگ",
          words: [
            { uy: "گۈل", uly: "gül", en: "flower", emoji: "🌸", pos: "Initial" },
            { uy: "گىلەم", uly: "gilem", en: "carpet", emoji: "🧶", pos: "Initial" },
            { uy: "تۆگە", uly: "töge", en: "camel", emoji: "🐪", pos: "Medial" },
            { uy: "ئەتىرگۈل", uly: "etirgül", en: "rose", emoji: "🌹", pos: "Medial" }
          ] },
        { id: 20, uey: "ڭ", uly: "ng", ipa: "/ŋ/", type: "consonant", rightJoinOnly: false, iso: "ڭ", init: "ڭـ", med: "ـڭـ", fin: "ـڭ",
          words: [
            { uy: "ياڭاق", uly: "yangaq", en: "walnut", emoji: "🌰", pos: "Medial" },
            { uy: "دېڭىز", uly: "dëngiz", en: "sea", emoji: "🌊", pos: "Medial" },
            { uy: "رەڭ", uly: "reng", en: "color", emoji: "🎨", pos: "Final" },
            { uy: "تاڭ", uly: "tang", en: "dawn / morning", emoji: "🌅", pos: "Final" }
          ] },
        { id: 21, uey: "ل", uly: "l", ipa: "/l/", type: "consonant", rightJoinOnly: false, iso: "ل", init: "لـ", med: "ـلـ", fin: "ـل",
          words: [
            { uy: "لالە", uly: "lale", en: "tulip", emoji: "🌷", pos: "Initial & Medial" },
            { uy: "لاچىن", uly: "lachin", en: "falcon", emoji: "🦅", pos: "Initial" },
            { uy: "ئالما", uly: "alma", en: "apple", emoji: "🍎", pos: "Medial" },
            { uy: "گۈل", uly: "gül", en: "flower", emoji: "🌸", pos: "Final" }
          ] },
        { id: 22, uey: "م", uly: "m", ipa: "/m/", type: "consonant", rightJoinOnly: false, iso: "م", init: "مـ", med: "ـمـ", fin: "ـم",
          words: [
            { uy: "ماشىنا", uly: "mashina", en: "car", emoji: "🚗", pos: "Initial" },
            { uy: "مۈشۈك", uly: "müshük", en: "cat", emoji: "🐱", pos: "Initial" },
            { uy: "موما", uly: "moma", en: "grandma", emoji: "👵", pos: "Initial & Medial" },
            { uy: "قەلەم", uly: "qelem", en: "pen / pencil", emoji: "✏️", pos: "Final" }
          ] },
        { id: 23, uey: "ن", uly: "n", ipa: "/n/", type: "consonant", rightJoinOnly: false, iso: "ن", init: "نـ", med: "ـنـ", fin: "ـن",
          words: [
            { uy: "نان", uly: "nan", en: "bread", emoji: "🫓", pos: "Initial & Final" },
            { uy: "نەشپۈت", uly: "neshpüt", en: "pear", emoji: "🍐", pos: "Initial" },
            { uy: "ئانا", uly: "ana", en: "mother", emoji: "👩", pos: "Medial" },
            { uy: "ئون", uly: "on", en: "ten", emoji: "🔟", pos: "Final" }
          ] },
        { id: 24, uey: "ھ", uly: "h", ipa: "/h/", type: "consonant", rightJoinOnly: false, iso: "ھ", init: "ھـ", med: "ـھـ", fin: "ـھ",
          words: [
            { uy: "ھاۋا", uly: "hawa", en: "air / weather", emoji: "🌤️", pos: "Initial" },
            { uy: "ھەسەل", uly: "hesel", en: "honey", emoji: "🍯", pos: "Initial" },
            { uy: "ھارۋا", uly: "harwa", en: "cart", emoji: "🛒", pos: "Initial" },
            { uy: "رەھمەت", uly: "rehmet", en: "thank you", emoji: "🙏", pos: "Medial" }
          ] },
        { id: 25, uey: "ئو", uly: "o", ipa: "/o/", type: "vowel", rightJoinOnly: true, iso: "و / ئو", init: "ئو", med: "ـو / ـئو", fin: "ـو / ـئو",
          words: [
            { uy: "ئوت", uly: "ot", en: "fire / grass", emoji: "🔥", pos: "Initial" },
            { uy: "ئورمان", uly: "orman", en: "forest", emoji: "🌲", pos: "Initial" },
            { uy: "ئون", uly: "on", en: "ten", emoji: "🔟", pos: "Initial" },
            { uy: "قوي", uly: "qoy", en: "sheep", emoji: "🐑", pos: "Medial" }
          ] },
        { id: 26, uey: "ئۇ", uly: "u", ipa: "/u/", type: "vowel", rightJoinOnly: true, iso: "ۇ / ئۇ", init: "ئۇ", med: "ـۇ / ـئۇ", fin: "ـۇ / ـئۇ",
          words: [
            { uy: "ئۇزۇن", uly: "uzun", en: "long", emoji: "📏", pos: "Initial & Medial" },
            { uy: "ئۇسسۇل", uly: "ussul", en: "dance", emoji: "💃", pos: "Initial & Medial" },
            { uy: "قۇش", uly: "qush", en: "bird", emoji: "🐦", pos: "Medial" },
            { uy: "سۇ", uly: "su", en: "water", emoji: "💧", pos: "Final" }
          ] },
        { id: 27, uey: "ئۆ", uly: "ö", ipa: "/ø/", type: "vowel", rightJoinOnly: true, iso: "ۆ / ئۆ", init: "ئۆ", med: "ـۆ / ـئۆ", fin: "ـۆ / ـئۆ",
          words: [
            { uy: "ئۆي", uly: "öy", en: "house / home", emoji: "🏠", pos: "Initial" },
            { uy: "ئۆردەك", uly: "ördek", en: "duck", emoji: "🦆", pos: "Initial" },
            { uy: "كۆك", uly: "kök", en: "blue", emoji: "🔵", pos: "Medial" },
            { uy: "تۆت", uly: "töt", en: "four", emoji: "4️⃣", pos: "Medial" }
          ] },
        { id: 28, uey: "ئۈ", uly: "ü", ipa: "/y/", type: "vowel", rightJoinOnly: true, iso: "ۈ / ئۈ", init: "ئۈ", med: "ـۈ / ـئۈ", fin: "ـۈ / ـئۈ",
          words: [
            { uy: "ئۈزۈم", uly: "üzüm", en: "grape", emoji: "🍇", pos: "Initial & Medial" },
            { uy: "ئۈچ", uly: "üch", en: "three", emoji: "3️⃣", pos: "Initial" },
            { uy: "گۈل", uly: "gül", en: "flower", emoji: "🌸", pos: "Medial" },
            { uy: "سۈت", uly: "süt", en: "milk", emoji: "🥛", pos: "Medial" }
          ] },
        { id: 29, uey: "ۋ", uly: "w", ipa: "/w~v/", type: "consonant", rightJoinOnly: true, iso: "ۋ", init: "ۋ", med: "ـۋ", fin: "ـۋ",
          words: [
            { uy: "ۋاقىت", uly: "waqit", en: "time", emoji: "⏳", pos: "Initial" },
            { uy: "ۋەتەن", uly: "weten", en: "homeland", emoji: "🏔️", pos: "Initial" },
            { uy: "بوۋا", uly: "bowa", en: "grandpa", emoji: "👴", pos: "Medial" },
            { uy: "تاۋۇز", uly: "tawuz", en: "watermelon", emoji: "🍉", pos: "Medial" }
          ] },
        { id: 30, uey: "ئې", uly: "ë", ipa: "/e/", type: "vowel", rightJoinOnly: false, iso: "ې / ئې", init: "ئېـ", med: "ـېـ / ـئېـ", fin: "ـې / ـئې",
          words: [
            { uy: "ئېيىق", uly: "ëyiq", en: "bear", emoji: "🐻", pos: "Initial" },
            { uy: "ئېغىر", uly: "ëghir", en: "heavy", emoji: "🏋️", pos: "Initial" },
            { uy: "بېلىق", uly: "bëliq", en: "fish", emoji: "🐟", pos: "Medial" },
            { uy: "يېشىل", uly: "yëshil", en: "green", emoji: "🟢", pos: "Medial" }
          ] },
        { id: 31, uey: "ئى", uly: "i", ipa: "/i/", type: "vowel", rightJoinOnly: false, iso: "ى / ئى", init: "ئىـ", med: "ـىـ / ـئىـ", fin: "ـى / ـئى",
          words: [
            { uy: "ئىت", uly: "it", en: "dog", emoji: "🐕", pos: "Initial" },
            { uy: "ئىشىك", uly: "ishik", en: "door", emoji: "🚪", pos: "Initial & Medial" },
            { uy: "ئىككى", uly: "ikki", en: "two", emoji: "2️⃣", pos: "Initial & Final" },
            { uy: "بىر", uly: "bir", en: "one", emoji: "1️⃣", pos: "Medial" }
          ] },
        { id: 32, uey: "ي", uly: "y", ipa: "/j/", type: "consonant", rightJoinOnly: false, iso: "ي", init: "يـ", med: "ـيـ", fin: "ـي",
          words: [
            { uy: "يول", uly: "yol", en: "road / way", emoji: "🛣️", pos: "Initial" },
            { uy: "يۇلتۇز", uly: "yultuz", en: "star", emoji: "⭐", pos: "Initial" },
            { uy: "يېشىل", uly: "yëshil", en: "green", emoji: "🟢", pos: "Initial" },
            { uy: "ئۆي", uly: "öy", en: "house / home", emoji: "🏠", pos: "Final" }
          ] }
    ];

    // Per-Letter Sentence Practice (2 short sentences for each of the 32 letters)
    const LETTER_SENTENCES = {
        1: [
            { uy: "ئالما ناھايىتى تاتلىق.", uly: "Alma nahayiti tatliq.", en: "The apple is very sweet." },
            { uy: "ئات يايلاقتا يۈگۈردى.", uly: "At yaylaqta yügürdi.", en: "The horse ran in the meadow." }
        ],
        2: [
            { uy: "ئەتىرگۈل ناھايىتى چىرايلىق.", uly: "Etirgül nahayiti chirayliq.", en: "The rose is very beautiful." },
            { uy: "مېنىڭ يېڭى قەلىمىم بار.", uly: "Mëning yëngi qelimim bar.", en: "I have a new pencil." }
        ],
        3: [
            { uy: "بېلىق سۇدا ئۈزىدۇ.", uly: "Bëliq suda üzidu.", en: "Fish swim in water." },
            { uy: "بۇ بالا كىتاب ئوقۇيدۇ.", uly: "Bu bala kitab oquydu.", en: "This child reads a book." }
        ],
        4: [
            { uy: "پىل ناھايىتى چوڭ ھايۋان.", uly: "Pil nahayiti chong haywan.", en: "The elephant is a very big animal." },
            { uy: "كېپىنەك گۈلگە قوندى.", uly: "Këpinek gülge qondi.", en: "The butterfly landed on the flower." }
        ],
        5: [
            { uy: "تاغنىڭ ئۈستىدە قار بار.", uly: "Taghning üstide qar bar.", en: "There is snow on top of the mountain." },
            { uy: "تۆگە چۆلدە ماڭىدۇ.", uly: "Töge chölde mangidu.", en: "The camel walks in the desert." }
        ],
        6: [
            { uy: "سېرىق جۈجە يەم يەيدۇ.", uly: "Sëriq jüje yem yeydu.", en: "The yellow chick eats grain." },
            { uy: "جامدا ئىسسىق شورپا بار.", uly: "Jamda issiq shorpa bar.", en: "There is warm soup in the bowl." }
        ],
        7: [
            { uy: "ئاپام ئىسسىق چاي دەملىدى.", uly: "Apam issiq chay demlidi.", en: "Mom brewed hot tea." },
            { uy: "لاچىن كۆكتە ئۇچتى.", uly: "Lachin kökte uchti.", en: "The falcon flew in the sky." }
        ],
        8: [
            { uy: "خوراز ئەتىگەندە چىللىدى.", uly: "Xoraz etigende chillidi.", en: "The rooster crowed in the morning." },
            { uy: "بۈگۈن ھاۋا ناھايىتى ياخشى.", uly: "Bügün hawa nahayiti yaxshi.", en: "Today the weather is very good." }
        ],
        9: [
            { uy: "دادام بىلەن باغچىغا باردۇق.", uly: "Dadam bilen baghchigha barduq.", en: "We went to the park with Dad." },
            { uy: "دەريا سۈيى سۈزۈك.", uly: "Derya süyi süzük.", en: "The river water is clear." }
        ],
        10: [
            { uy: "مەن چىرايلىق رەسىم سىزدىم.", uly: "Men chirayliq resim sizdim.", en: "I drew a pretty picture." },
            { uy: "ئورماندا نۇرغۇن دەرەخ بار.", uly: "Ormanda nurghun derex bar.", en: "There are many trees in the forest." }
        ],
        11: [
            { uy: "تۈندە يۇلتۇزلار پارلايدۇ.", uly: "Tünde yultuzlar parlaydu.", en: "Stars shine at night." },
            { uy: "تۇرپاننىڭ ئۈزۈمى تاتلىق.", uly: "Turpanning üzümi tatliq.", en: "Turpan's grapes are sweet." }
        ],
        12: [
            { uy: "مەن رەسىملىك ژۇرنال ئوقۇدۇم.", uly: "Men resimlik zhurnal oqudum.", en: "I read a picture magazine." },
            { uy: "ماشىنا گاراژدا تۇرىدۇ.", uly: "Mashina garazhda turidu.", en: "The car is parked in the garage." }
        ],
        13: [
            { uy: "تازا سۇ ئىچىش پايدىلىق.", uly: "Taza su ichish paydiliq.", en: "Drinking clean water is healthy." },
            { uy: "سائەت سەككىز بولدى.", uly: "Sa'et sekkiz boldi.", en: "It is eight o'clock." }
        ],
        14: [
            { uy: "شىر ئورماننىڭ پادىشاھى.", uly: "Shir ormanning padishahi.", en: "The lion is the king of the forest." },
            { uy: "شاپتۇل يازدا پىشىدۇ.", uly: "Shaptul yazda pishidu.", en: "Peaches ripen in summer." }
        ],
        15: [
            { uy: "غازلار كۆلدە ئۈزۈۋاتىدۇ.", uly: "Ghazlar kölde üzüwatidu.", en: "The geese are swimming in the lake." },
            { uy: "قوغۇن ناھايىتى تاتلىق مېۋە.", uly: "Qoghun nahayiti tatliq mëwe.", en: "Melon is a very sweet fruit." }
        ],
        16: [
            { uy: "بالىلار فۇتبول ئويناۋاتىدۇ.", uly: "Balilar futbol oynawatidu.", en: "The kids are playing football." },
            { uy: "فانۇس كېچىدە يورۇق چاچىدۇ.", uly: "Fanus këchide yoruq chachidu.", en: "The lantern glows at night." }
        ],
        17: [
            { uy: "قۇشلار دەرەختە سايراۋاتىدۇ.", uly: "Qushlar derexte sayrawatidu.", en: "Birds are singing in the tree." },
            { uy: "قويلار يېشىل ئوت يەۋاتىدۇ.", uly: "Qoylar yëshil ot yewatidu.", en: "The sheep are eating green grass." }
        ],
        18: [
            { uy: "كىتاب بىلىم بۇلىقى.", uly: "Kitab bilim buliqi.", en: "Books are the spring of knowledge." },
            { uy: "ئاق مۈشۈك ئۆيدە ئۇخلاۋاتىدۇ.", uly: "Aq müshük öyde uxlawatidu.", en: "The white cat is sleeping at home." }
        ],
        19: [
            { uy: "باغچىدا رەڭدار گۈللەر ئېچىلدى.", uly: "Baghchida rengdar güller ëchildi.", en: "Colorful flowers bloomed in the garden." },
            { uy: "ئۆيىمىزدە چىرايلىق گىلەم بار.", uly: "Öyimizde chirayliq gilem bar.", en: "We have a beautiful carpet at home." }
        ],
        20: [
            { uy: "ياڭاق مېغىزى ناھايىتى تەملىك.", uly: "Yangaq mëghizi nahayiti temlik.", en: "Walnuts are very tasty." },
            { uy: "دېڭىز سۈيى كۆپكۆك.", uly: "Dëngiz süyi köpkök.", en: "The sea water is deep blue." }
        ],
        21: [
            { uy: "باھاردا لالە گۈلى ئېچىلىدۇ.", uly: "Baharda lale güli ëchilidu.", en: "Tulips bloom in spring." },
            { uy: "ئالما دەرىخىدە مېۋە كۆپ.", uly: "Alma derixide mëwe köp.", en: "There is lots of fruit on the apple tree." }
        ],
        22: [
            { uy: "مومام بىزگە ھېكايە ئېيتىپ بەردى.", uly: "Momam bizge hëkaye ëytip berdi.", en: "Grandma told us a story." },
            { uy: "قىزىل ماشىنا تېز ماڭدى.", uly: "Qizil mashina tëz mangdi.", en: "The red car drove fast." }
        ],
        23: [
            { uy: "ئىسسىق نان ناھايىتى مەززىلىك.", uly: "Issiq nan nahayiti mezzilik.", en: "Warm naan bread is very delicious." },
            { uy: "ئانام مېنى ياخشى كۆرىدۇ.", uly: "Anam mëni yaxshi köridu.", en: "My mother loves me." }
        ],
        24: [
            { uy: "ھەسەل ناھايىتى شېرىن.", uly: "Hesel nahayiti shërin.", en: "Honey is very sweet." },
            { uy: "ياردىمىڭىزگە كۆپ رەھمەت.", uly: "Yardimingizge köp rehmet.", en: "Thank you very much for your help." }
        ],
        25: [
            { uy: "ئورماندا كىچىك توشقان ياشايدۇ.", uly: "Ormanda kichik toshqan yashaydu.", en: "A little rabbit lives in the forest." },
            { uy: "مەن بىردىن ئونغىچە سانايمەن.", uly: "Men birdin on'ghiche sanaymen.", en: "I count from one to ten." }
        ],
        26: [
            { uy: "بۇ يول ناھايىتى ئۇزۇن.", uly: "Bu yol nahayiti uzun.", en: "This road is very long." },
            { uy: "بۇلۇت ئۈستىدە قۇشلار ئۇچىدۇ.", uly: "Bulut üstide qushlar uchidu.", en: "Birds fly above the clouds." }
        ],
        27: [
            { uy: "ئۆيىمىز پاكىز ۋە ئىللىق.", uly: "Öyimiz pakiz we illiq.", en: "Our home is clean and warm." },
            { uy: "ئۆردەكلەر سۇدا ئويناۋاتىدۇ.", uly: "Ördekler suda oynawatidu.", en: "The ducks are playing in the water." }
        ],
        28: [
            { uy: "ئۈستەلدە ئۈچ تال ئالما بار.", uly: "Üstelde üch tal alma bar.", en: "There are three apples on the table." },
            { uy: "مەن ھەر كۈنى سۈت ئىچىمەن.", uly: "Men her küni süt ichimen.", en: "I drink milk every day." }
        ],
        29: [
            { uy: "ۋاقىت ئالتۇندىن قىممەت.", uly: "Waqit altundin qimmet.", en: "Time is more precious than gold." },
            { uy: "بوۋام باغدا تاۋۇز تېرىدى.", uly: "Bowam baghda tawuz tëridi.", en: "Grandpa grew watermelons in the garden." }
        ],
        30: [
            { uy: "ئېيىق ھەسەلنى ياخشى كۆرىدۇ.", uly: "Ëyiq heselni yaxshi köridu.", en: "Bears love honey." },
            { uy: "باھاردا دەرەخلەر يېشىل بولىدۇ.", uly: "Baharda derexler yëshil bolidu.", en: "Trees turn green in spring." }
        ],
        31: [
            { uy: "ئىشىكنى ئاستا يېپىڭ.", uly: "Ishikni asta yëping.", en: "Close the door gently." },
            { uy: "ئىت ئۆينى قوغدايدۇ.", uly: "It öyni qoghdaydu.", en: "The dog guards the house." }
        ],
        32: [
            { uy: "بۇ يول مەكتەپكە بارىدۇ.", uly: "Bu yol mektepke baridu.", en: "This road goes to school." },
            { uy: "يۇلتۇزلار ئاسماندا جىمىرلايدۇ.", uly: "Yultuzlar asmanda jimirlaydu.", en: "The stars twinkle in the sky." }
        ]
    };

    // Everyday Vocabulary Themes (Expanded)
    const KIDS_THEMES = {
        family: [
            { emoji: "👩", uy: "ئانا", uly: "ana", en: "Mom / Mother" },
            { emoji: "👩", uy: "ئاپا", uly: "apa", en: "Mom / Mother" },
            { emoji: "👨", uy: "دادا", uly: "dada", en: "Dad / Father" },
            { emoji: "👨", uy: "ئاتا", uly: "ata", en: "Dad / Father" },
            { emoji: "🧒", uy: "بالا", uly: "bala", en: "Child / Kid" },
            { emoji: "👵", uy: "موما", uly: "moma", en: "Grandma" },
            { emoji: "👴", uy: "بوۋا", uly: "bowa", en: "Grandpa" },
            { emoji: "👦", uy: "ئاكا", uly: "aka", en: "Older Brother" },
            { emoji: "👧", uy: "ئاچا", uly: "acha", en: "Older Sister" },
            { emoji: "👧", uy: "ھەدە", uly: "hede", en: "Older Sister" },
            { emoji: "👶", uy: "ئۇكا", uly: "uka", en: "Younger Brother" },
            { emoji: "👶", uy: "سىڭىل", uly: "singil", en: "Younger Sister" },
            { emoji: "👨‍👩‍👧‍👦", uy: "ئائىلە", uly: "a'ile", en: "Family" },
            { emoji: "🤝", uy: "دوست", uly: "dost", en: "Friend" },
            { emoji: "👩‍🏫", uy: "مۇئەللىم", uly: "mu'ellim", en: "Teacher" },
            { emoji: "🎒", uy: "ئوقۇغۇچى", uly: "oqughuchi", en: "Student" }
        ],
        sentences: [
            { emoji: "👋", uy: "ياخشىمۇسىز؟", uly: "Yaxshimusiz?", en: "Hello / How are you?" },
            { emoji: "😊", uy: "مەن ياخشى، رەھمەت.", uly: "Men yaxshi, rehmet.", en: "I am well, thank you." },
            { emoji: "🏷️", uy: "مېنىڭ ئىسمىم ...", uly: "Mëning ismim ...", en: "My name is ..." },
            { emoji: "📖", uy: "مەن ئۇيغۇرچە ئۆگىنىۋاتىمەن.", uly: "Men Uyghurche öginiwatimen.", en: "I am learning Uyghur." },
            { emoji: "🏫", uy: "مەن مەكتەپكە بارىمەن.", uly: "Men mektepke barimen.", en: "I am going to school." },
            { emoji: "🍎", uy: "بۇ قىزىل ئالما.", uly: "Bu qizil alma.", en: "This is a red apple." },
            { emoji: "💧", uy: "ماڭا بىر ئىستاكان سۇ بېرىڭ.", uly: "Manga bir istakan su bëring.", en: "Please give me a glass of water." },
            { emoji: "☀️", uy: "بۈگۈن ھاۋا ناھايىتى ياخشى.", uly: "Bügün hawa nahayiti yaxshi.", en: "Today the weather is very nice." },
            { emoji: "🏠", uy: "بۇ بىزنىڭ ئۆيىمىز.", uly: "Bu bizning öyimiz.", en: "This is our home." },
            { emoji: "❤️", uy: "مەن ئائىلەمنى ياخشى كۆرىمەن.", uly: "Men a'ilemni yaxshi körimen.", en: "I love my family." },
            { emoji: "🙏", uy: "كۆپ رەھمەت!", uly: "Köp rehmet!", en: "Thank you very much!" },
            { emoji: "🌅", uy: "خوش، كۆرۈشكىچە ئامان بولۇڭ!", uly: "Xosh, körüshkiche aman bolung!", en: "Goodbye, take care until we meet again!" }
        ],
        colors: [
            { emoji: "🔴", uy: "قىزىل", uly: "qizil", en: "Red" },
            { emoji: "🔵", uy: "كۆك", uly: "kök", en: "Blue" },
            { emoji: "🟡", uy: "سېرىق", uly: "sëriq", en: "Yellow" },
            { emoji: "🟢", uy: "يېشىل", uly: "yëshil", en: "Green" },
            { emoji: "⚪", uy: "ئاق", uly: "aq", en: "White" },
            { emoji: "⚫", uy: "قارا", uly: "qara", en: "Black" },
            { emoji: "🟠", uy: "ئاپېلسىن رەڭ", uly: "apëlsin reng", en: "Orange" },
            { emoji: "🟣", uy: "سۆسۈن", uly: "sösün", en: "Purple" },
            { emoji: "🩷", uy: "ھال رەڭ", uly: "hal reng", en: "Pink" },
            { emoji: "🤎", uy: "قوڭۇر", uly: "qongur", en: "Brown" },
            { emoji: "🩶", uy: "كۈل رەڭ", uly: "kül reng", en: "Gray" },
            { emoji: "💛", uy: "ئالتۇن رەڭ", uly: "altun reng", en: "Gold" }
        ],
        numbers: [
            { emoji: "1️⃣", uy: "بىر", uly: "bir", en: "One (1)" },
            { emoji: "2️⃣", uy: "ئىككى", uly: "ikki", en: "Two (2)" },
            { emoji: "3️⃣", uy: "ئۈچ", uly: "üch", en: "Three (3)" },
            { emoji: "4️⃣", uy: "تۆت", uly: "töt", en: "Four (4)" },
            { emoji: "5️⃣", uy: "بەش", uly: "besh", en: "Five (5)" },
            { emoji: "6️⃣", uy: "ئالتە", uly: "alte", en: "Six (6)" },
            { emoji: "7️⃣", uy: "يەتتە", uly: "yette", en: "Seven (7)" },
            { emoji: "8️⃣", uy: "سەككىز", uly: "sekkiz", en: "Eight (8)" },
            { emoji: "9️⃣", uy: "توققۇز", uly: "toqquz", en: "Nine (9)" },
            { emoji: "🔟", uy: "ئون", uly: "on", en: "Ten (10)" },
            { emoji: "1️⃣1️⃣", uy: "ئون بىر", uly: "on bir", en: "Eleven (11)" },
            { emoji: "1️⃣2️⃣", uy: "ئون ئىككى", uly: "on ikki", en: "Twelve (12)" },
            { emoji: "2️⃣0️⃣", uy: "يىگىرمە", uly: "yigirme", en: "Twenty (20)" },
            { emoji: "5️⃣0️⃣", uy: "ئەللىك", uly: "ellik", en: "Fifty (50)" },
            { emoji: "💯", uy: "يۈز", uly: "yüz", en: "One Hundred (100)" }
        ],
        animals: [
            { emoji: "🐎", uy: "ئات", uly: "at", en: "Horse" },
            { emoji: "🐑", uy: "قوي", uly: "qoy", en: "Sheep" },
            { emoji: "🐱", uy: "مۈشۈك", uly: "müshük", en: "Cat" },
            { emoji: "🐕", uy: "ئىت", uly: "it", en: "Dog" },
            { emoji: "🐪", uy: "تۆگە", uly: "töge", en: "Camel" },
            { emoji: "🐦", uy: "قۇش", uly: "qush", en: "Bird" },
            { emoji: "🐇", uy: "توشقان", uly: "toshqan", en: "Rabbit" },
            { emoji: "🦋", uy: "كېپىنەك", uly: "këpinek", en: "Butterfly" },
            { emoji: "🦁", uy: "شىر", uly: "shir", en: "Lion" },
            { emoji: "🐘", uy: "پىل", uly: "pil", en: "Elephant" },
            { emoji: "🐻", uy: "ئېيىق", uly: "ëyiq", en: "Bear" },
            { emoji: "🐟", uy: "بېلىق", uly: "bëliq", en: "Fish" },
            { emoji: "🐒", uy: "مايمۇن", uly: "maymun", en: "Monkey" },
            { emoji: "🐢", uy: "تاشپاقا", uly: "tashpaqa", en: "Turtle" },
            { emoji: "🐯", uy: "يولۋاس", uly: "yolwas", en: "Tiger" },
            { emoji: "🦒", uy: "زىراپە", uly: "zirape", en: "Giraffe" },
            { emoji: "🦜", uy: "شاتۇتى", uly: "shatuti", en: "Parrot" },
            { emoji: "🕷️", uy: "ئۆمۈچۈك", uly: "ömüchük", en: "Spider" },
            { emoji: "🐐", uy: "ئوغلاق", uly: "oghlaq", en: "Baby Goat" }
        ],
        food: [
            { emoji: "🫓", uy: "نان", uly: "nan", en: "Naan Bread" },
            { emoji: "🍎", uy: "ئالما", uly: "alma", en: "Apple" },
            { emoji: "🍇", uy: "ئۈزۈم", uly: "üzüm", en: "Grapes" },
            { emoji: "🍉", uy: "تاۋۇز", uly: "tawuz", en: "Watermelon" },
            { emoji: "🍈", uy: "قوغۇن", uly: "qoghun", en: "Hami Melon" },
            { emoji: "🥛", uy: "سۈت", uly: "süt", en: "Milk" },
            { emoji: "🫖", uy: "چاي", uly: "chay", en: "Tea" },
            { emoji: "🍯", uy: "ھەسەل", uly: "hesel", en: "Honey" },
            { emoji: "🍐", uy: "نەشپۈت", uly: "neshpüt", en: "Pear" },
            { emoji: "🍑", uy: "شاپتۇل", uly: "shaptul", en: "Peach" },
            { emoji: "🍜", uy: "لەڭمەن", uly: "lengmen", en: "Laghman Noodles" },
            { emoji: "🍚", uy: "پولۇ", uly: "polu", en: "Polo (Pilaf)" },
            { emoji: "🍑", uy: "ئۆرۈك", uly: "örük", en: "Apricot" },
            { emoji: "🍯", uy: "بال", uly: "bal", en: "Nectar / Honey" },
            { emoji: "🥕", uy: "چامغۇر", uly: "chamghur", en: "Turnip" },
            { emoji: "🧄", uy: "سامساق", uly: "samsaq", en: "Garlic" },
            { emoji: "🍬", uy: "شېكەر", uly: "shëker", en: "Sugar" },
            { emoji: "🫖", uy: "چەينەك", uly: "cheynek", en: "Teapot" }
        ],
        nature: [
            { emoji: "🌙", uy: "ئاي", uly: "ay", en: "Moon" },
            { emoji: "❄️", uy: "قار", uly: "qar", en: "Snow" },
            { emoji: "🌧️", uy: "يامغۇر", uly: "yamghur", en: "Rain" },
            { emoji: "🌳", uy: "باغ", uly: "bagh", en: "Garden / Orchard" },
            { emoji: "🍃", uy: "يوپۇرماق", uly: "yopurmaq", en: "Leaf" },
            { emoji: "🏔️", uy: "داۋان", uly: "dawan", en: "Mountain Pass" },
            { emoji: "🪺", uy: "ئۇۋا", uly: "uwa", en: "Bird Nest" },
            { emoji: "🌋", uy: "ۋولقان", uly: "wolqan", en: "Volcano" },
            { emoji: "🌅", uy: "سەھەر", uly: "seher", en: "Dawn / Early Morning" },
            { emoji: "🌟", uy: "چولپان", uly: "cholpan", en: "Morning Star" },
            { emoji: "🌱", uy: "ئۇرۇق", uly: "uruq", en: "Seed" },
            { emoji: "🗺️", uy: "خەرىتە", uly: "xerite", en: "Map" }
        ],
        home: [
            { emoji: "🪑", uy: "ئورۇندۇق", uly: "orunduq", en: "Chair" },
            { emoji: "🛏️", uy: "كارىۋات", uly: "kariwat", en: "Bed" },
            { emoji: "🛌", uy: "يوتقان", uly: "yotqan", en: "Quilt / Blanket" },
            { emoji: "💡", uy: "لامپۇچكا", uly: "lampuchka", en: "Lightbulb" },
            { emoji: "🚪", uy: "دەرۋازا", uly: "derwaza", en: "Courtyard Gate" },
            { emoji: "🫖", uy: "چەينەك", uly: "cheynek", en: "Teapot" },
        ],
        school: [
            { emoji: "👩‍🏫", uy: "ئۇستاز", uly: "ustaz", en: "Teacher / Master" },
            { emoji: "🔤", uy: "ئېلىپبە", uly: "ëlipbe", en: "Alphabet" },
            { emoji: "📚", uy: "ئۆگىنىش", uly: "öginish", en: "Learning" },
            { emoji: "🎒", uy: "سومكا", uly: "somka", en: "Backpack / Bag" },
            { emoji: "🗺️", uy: "خەرىتە", uly: "xerite", en: "Map" },
            { uy: "كىتاب", uly: "kitab", en: "book", emoji: "📚", pos: "Initial" },
            { uy: "قەلەم", uly: "qelem", en: "pen / pencil", emoji: "✏️", pos: "Final" },
        ],
        travel: [
            { emoji: "✈️", uy: "ئايروپىلان", uly: "ayropilan", en: "Airplane" },
            { emoji: "🚢", uy: "پاراخوت", uly: "paraxot", en: "Ship" },
            { emoji: "🔹", uy: "ئاپتوبۇس", uly: "aptobus", en: "Bus", a: "audio/dict/100062.mp3" },
            { emoji: "🔹", uy: "يۈك ماشىنىسى", uly: "yük mashinisi", en: "Truck", a: "audio/anadil/c382c9867dea0a9a.mp3" },
            { emoji: "🔹", uy: "تاكسى", uly: "taksi", en: "Taxi", a: "audio/dict/106908.mp3" },
            { emoji: "🔹", uy: "موتسىكلىت", uly: "motosiklit", en: "Motorcycle", a: "audio/dict/126332.mp3" },
            { emoji: "🔹", uy: "بېلەت", uly: "bëlet", en: "Ticket", a: "audio/anadil/99d06ea6b5920319.mp3" },
        ],
        music: [
            { emoji: "🥁", uy: "ناغرا", uly: "naghra", en: "Naghra Drum" },
            { emoji: "🔹", uy: "دۇتار", uly: "dutar", en: "Dutar", a: "audio/anadil/ab6bf2059f131196.mp3" },
            { emoji: "🔹", uy: "مۇقام", uly: "muqam", en: "Muqam", a: "audio/anadil/c7d0a9041bb8fdeb.mp3" },
            { emoji: "🔹", uy: "مەشرەپ", uly: "meshrep", en: "Meshrep", a: "audio/phrases/maeshraep.mp3" },
        ],
        dialogues: [
            {
                title: "Morning Greeting — ئەتىگەنلىك سالام",
                momUy: "خەيرلىك ئەتىگەن، قوزام! ياخشى ئۇخلىدىڭىزمۇ؟",
                momUly: "Xeyrlik etigen, qozam! Yaxshi uxlidingizmu?",
                momEn: "Good morning, my little lamb! Did you sleep well?",
                kidUy: "خەيرلىك ئەتىگەن، ئاپا! ناھايىتى ياخشى ئۇخلىدىم.",
                kidUly: "Xeyrlik etigen, apa! Nahayiti yaxshi uxlidim.",
                kidEn: "Good morning, Mom! I slept very well."
            },
            {
                title: "At the Table — تاماق ۋاقتىدا",
                momUy: "نان يەپ، ئىسسىق سۈت ئىچىڭ، بالام.",
                momUly: "Nan yep, issiq süt iching, balam.",
                momEn: "Eat some naan and drink warm milk, my child.",
                kidUy: "رەھمەت، ئاپا! ناھايىتى تەملىك ئىكەن.",
                kidUly: "Rehmet, apa! Nahayiti temlik iken.",
                kidEn: "Thank you, Mom! It is very delicious."
            },
            {
                title: "Learning Uyghur — ئۇيغۇرچە ئۆگىنىش",
                momUy: "بۈگۈن قايسى ھەرپنى ئۆگەندىڭىز؟",
                momUly: "Bügün qaysi herpni ögendingiz?",
                momEn: "Which letter did you learn today?",
                kidUy: "بىز «ئا» بىلەن «ئالما» سۆزىنى ئۆگەندۇق!",
                kidUly: "Biz 'A' bilen 'alma' sözini ögenduq!",
                kidEn: "We learned 'A' and the word 'alma' (apple)!"
            },
            {
                title: "Love & Bedtime — كەچلىك تىلەك",
                momUy: "مەن سىزنى ناھايىتى ياخشى كۆرىمەن، شېرىن چۈش كۆرۈڭ!",
                momUly: "Men sizni nahayiti yaxshi körimen, shërin chüsh körüng!",
                momEn: "I love you very much, sweet dreams!",
                kidUy: "مەنمۇ سىزنى ياخشى كۆرىمەن، ئاپا! خەيرلىك تۈن!",
                kidUly: "Menmu sizni yaxshi körimen, apa! Xeyrlik tün!",
                kidEn: "I love you too, Mom! Good night!"
            },
            {
                title: "At the Park — باغچىدا",
                momUy: "باغچىدىكى گۈللەر نېمە دېگەن چىرايلىق!",
                momUly: "Baghchidiki güller nëme dëgen chirayliq!",
                momEn: "How beautiful the flowers in the park are!",
                kidUy: "قاراڭ، بىر سېرىق كېپىنەك ئۇچۇپ كەلدى!",
                kidUly: "Qarang, bir sëriq këpinek uchup keldi!",
                kidEn: "Look, a yellow butterfly flew over!"
            },
            {
                title: "Reading Together — بىللە ئوقۇش",
                momUy: "بۇ كىتابنى بىللە ئوقۇيلى، بالام.",
                momUly: "Bu kitabni bille oquyli, balam.",
                momEn: "Let's read this book together, my child.",
                kidUy: "ماقۇل! مەن ھېكايە ئاڭلاشنى ياخشى كۆرىمەن.",
                kidUly: "Maqul! Men hëkaye anglashni yaxshi körimen.",
                kidEn: "Okay! I love listening to stories."
            }
        ]
    };

    // Native Uyghur Pronouns Dataset (Expanded)
    const PRONOUNS = [
        { category: "personal", uy: "مەن", uly: "men", tag: "1st Singular", en: "I", note: "Used for self-reference", exUy: "مەن ئوقۇغۇچى.", exUly: "Men oqughuchi.", exEn: "I am a student." },
        { category: "personal", uy: "سەن", uly: "sen", tag: "2nd Singular (Informal)", en: "You (casual)", note: "For close friends, children, or younger siblings", exUy: "سەن نەگە بارىسەن؟", exUly: "Sen nege barisen?", exEn: "Where are you going?" },
        { category: "personal", uy: "سىز", uly: "siz", tag: "2nd Singular (Polite)", en: "You (polite)", note: "Standard respectful form for adults & strangers", exUy: "سىز ياخشىمۇسىز؟", exUly: "Siz yaxshimusiz?", exEn: "How are you?" },
        { category: "personal", uy: "سىلى", uly: "sili", tag: "2nd Singular (Honorific)", en: "You (highly respectful)", note: "Traditional honorific used for elders, parents & teachers", exUy: "سىلى قاچان كەلدىلا؟", exUly: "Sili qachan keldila?", exEn: "When did you arrive? (honorific)" },
        { category: "personal", uy: "ئۇ", uly: "u", tag: "3rd Singular", en: "He / She / It", note: "Gender-neutral third-person pronoun", exUy: "ئۇ كىتاب ئوقۇۋاتىدۇ.", exUly: "U kitab oquwatidu.", exEn: "He/She is reading a book." },
        { category: "personal", uy: "بىز", uly: "biz", tag: "1st Plural", en: "We", note: "First-person plural", exUy: "بىز ئۇيغۇر تىلى ئۆگىنىمىز.", exUly: "Biz Uyghur tili öginimiz.", exEn: "We are learning Uyghur." },
        { category: "personal", uy: "سىلەر", uly: "siler", tag: "2nd Plural", en: "You (all)", note: "Plural 'you' (also سىزلەر sizler in formal speech)", exUy: "سىلەر قەيەردىن كەلدىڭلار؟", exUly: "Siler qeyerdin keldinglar?", exEn: "Where did you all come from?" },
        { category: "personal", uy: "ئۇلار", uly: "ular", tag: "3rd Plural", en: "They", note: "Third-person plural", exUy: "ئۇلار باغچىدا ئويناۋاتىدۇ.", exUly: "Ular baghchida oynawatidu.", exEn: "They are playing in the garden." },
        { category: "personal", uy: "مېنىڭ", uly: "mëning", tag: "Possessive (1st Sg)", en: "My", note: "Shows ownership by the speaker", exUy: "بۇ مېنىڭ كىتابىم.", exUly: "Bu mëning kitabim.", exEn: "This is my book." },
        { category: "personal", uy: "سېنىڭ", uly: "sëning", tag: "Possessive (2nd Sg)", en: "Your (casual)", note: "Informal possessive 'your'", exUy: "سېنىڭ ئىسمىڭ نېمە؟", exUly: "Sëning isming nëme?", exEn: "What is your name?" },
        { category: "personal", uy: "ئۇنىڭ", uly: "uning", tag: "Possessive (3rd Sg)", en: "His / Her / Its", note: "Gender-neutral possessive", exUy: "ئۇنىڭ مۈشۈكى ئاق.", exUly: "Uning müshüki aq.", exEn: "His/Her cat is white." },
        { category: "demonstrative", uy: "بۇ", uly: "bu", tag: "Demonstrative (Near)", en: "This", note: "Points to something close to the speaker", exUy: "بۇ مېنىڭ ئۆيۈم.", exUly: "Bu mëning öyüm.", exEn: "This is my house." },
        { category: "demonstrative", uy: "شۇ", uly: "shu", tag: "Demonstrative (Medial)", en: "That (referenced)", note: "Points to something already mentioned or near listener", exUy: "شۇ كۈنى ھاۋا ئىللىق ئىدى.", exUly: "Shu küni hawa illiq idi.", exEn: "That day the weather was warm." },
        { category: "interrogative", uy: "كىم", uly: "kim", tag: "Interrogative", en: "Who", note: "Used for people", exUy: "ئۇ كىم؟", exUly: "U kim?", exEn: "Who is that?" },
        { category: "interrogative", uy: "نېمە", uly: "nëme", tag: "Interrogative", en: "What", note: "Used for objects and concepts", exUy: "بۇ نېمە؟", exUly: "Bu nëme?", exEn: "What is this?" },
        { category: "interrogative", uy: "قەيەردە", uly: "qeyerde", tag: "Interrogative", en: "Where", note: "Asks about location", exUy: "مەكتەپ قەيەردە؟", exUly: "Mektep qeyerde?", exEn: "Where is the school?" },
        { category: "interrogative", uy: "قاچان", uly: "qachan", tag: "Interrogative", en: "When", note: "Asks about time", exUy: "دەرس قاچان باشلىنىدۇ؟", exUly: "Ders qachan bashlinidu?", exEn: "When does class start?" },
        { category: "interrogative", uy: "قانداق", uly: "qandaq", tag: "Interrogative", en: "How / What kind", note: "Asks about manner or quality", exUy: "بۇ تاماق قانداق ئىكەن؟", exUly: "Bu tamaq qandaq iken?", exEn: "How is this food?" }
    ];

