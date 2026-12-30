/* קטנטנים — every word the game speaks lives in this file.
 *
 * Each spoken segment is { key, text, lang }. The key is stable
 * (color.red.ask, body.nose.this, p.letsPlay.m …) so checked recordings
 * could replace the device voice later without code changes.
 *
 * Child-addressed phrases have a boy (m) and girl (f) form. Most questions
 * use "אֵיפֹה…?" / "מָה…?" so they need no form at all.
 * Noun phrases follow the noun's own gender: g is "m", "f" or "pl". */
(() => {
  "use strict";

  const App = (window.App = window.App || {});

  // ---------- Numbers ----------
  // Counting forms (feminine), as used when counting out loud.
  const NUM_HE = [null, "אַחַת", "שְׁתַּיִם", "שָׁלוֹשׁ", "אַרְבַּע", "חָמֵשׁ", "שֵׁשׁ", "שֶׁבַע", "שְׁמוֹנֶה", "תֵּשַׁע", "עֶשֶׂר"];
  // Before a masculine noun ("חֲמִשָּׁה תַּפּוּחִים"); 1 follows the noun, 2 is "שְׁנֵי".
  const NUM_HE_M = [null, "אֶחָד", "שְׁנֵי", "שְׁלוֹשָׁה", "אַרְבָּעָה", "חֲמִשָּׁה", "שִׁשָּׁה", "שִׁבְעָה", "שְׁמוֹנָה", "תִּשְׁעָה", "עֲשָׂרָה"];
  // Before a feminine noun: the counting forms, but 2 is "שְׁתֵּי".
  const NUM_HE_F = NUM_HE.map((w, n) => (n === 2 ? "שְׁתֵּי" : w));

  // "זֶה / זֹאת / אֵלֶּה" by the noun's gender.
  const THIS = { m: "זֶה", f: "זֹאת", pl: "אֵלֶּה" };

  // ---------- Things to count and compare ----------
  // the = singular with the article, def = plural with the article (the
  // article can change the first vowel, so both are stored, not built).
  const ITEMS = [
    { id: "apple", emoji: "🍎", g: "m", sg: "תַּפּוּחַ", the: "הַתַּפּוּחַ", pl: "תַּפּוּחִים" },
    { id: "banana", emoji: "🍌", g: "f", sg: "בָּנָנָה", the: "הַבָּנָנָה", pl: "בָּנָנוֹת" },
    { id: "orange", emoji: "🍊", g: "m", sg: "תַּפּוּז", the: "הַתַּפּוּז", pl: "תַּפּוּזִים" },
    { id: "strawberry", emoji: "🍓", g: "m", sg: "תּוּת", the: "הַתּוּת", pl: "תּוּתִים" },
    { id: "cookie", emoji: "🍪", g: "f", sg: "עוּגִיָּה", the: "הָעוּגִיָּה", pl: "עוּגִיּוֹת" },
    { id: "duck", emoji: "🦆", g: "m", sg: "בַּרְוָז", the: "הַבַּרְוָז", pl: "בַּרְוָזִים" },
    { id: "fish", emoji: "🐟", g: "m", sg: "דָּג", the: "הַדָּג", pl: "דָּגִים" },
    { id: "turtle", emoji: "🐢", g: "m", sg: "צָב", the: "הַצָּב", pl: "צַבִּים" },
    { id: "chick", emoji: "🐥", g: "m", sg: "אֶפְרוֹחַ", the: "הָאֶפְרוֹחַ", pl: "אֶפְרוֹחִים" },
    { id: "cat", emoji: "🐱", g: "m", sg: "חָתוּל", the: "הֶחָתוּל", pl: "חֲתוּלִים" },
    { id: "frog", emoji: "🐸", g: "f", sg: "צְפַרְדֵּעַ", the: "הַצְּפַרְדֵּעַ", pl: "צְפַרְדְּעִים" },
    { id: "butterfly", emoji: "🦋", g: "m", sg: "פַּרְפַּר", the: "הַפַּרְפַּר", pl: "פַּרְפָּרִים" },
    { id: "star", emoji: "⭐", g: "m", sg: "כּוֹכָב", the: "הַכּוֹכָב", pl: "כּוֹכָבִים" },
    { id: "balloon", emoji: "🎈", g: "m", sg: "בָּלוֹן", the: "הַבָּלוֹן", pl: "בָּלוֹנִים" },
    { id: "flower", emoji: "🌸", g: "m", sg: "פֶּרַח", the: "הַפֶּרַח", pl: "פְּרָחִים" },
    { id: "ball", emoji: "⚽", g: "m", sg: "כַּדּוּר", the: "הַכַּדּוּר", pl: "כַּדּוּרִים" },
    { id: "car", emoji: "🚗", g: "f", sg: "מְכוֹנִית", the: "הַמְּכוֹנִית", pl: "מְכוֹנִיּוֹת" },
  ];

  // ---------- Colors (asked about balloons, so masculine) ----------
  // level: the first level the color appears in.
  const COLORS = [
    { id: "red", hex: "#e53935", name: "אָדֹם", the: "הָאָדֹם", level: 0 },
    { id: "blue", hex: "#1e6fe0", name: "כָּחֹל", the: "הַכָּחֹל", level: 0 },
    { id: "yellow", hex: "#ffd21f", name: "צָהֹב", the: "הַצָּהֹב", level: 0 },
    { id: "green", hex: "#2fae4e", name: "יָרֹק", the: "הַיָּרֹק", level: 0 },
    { id: "orange", hex: "#ff8a1f", name: "כָּתֹם", the: "הַכָּתֹם", level: 1 },
    { id: "purple", hex: "#8e44c9", name: "סָגֹל", the: "הַסָּגֹל", level: 1 },
    { id: "pink", hex: "#ff7eb6", name: "וָרֹד", the: "הַוָּרֹד", level: 2 },
    { id: "brown", hex: "#8b5a2b", name: "חוּם", the: "הַחוּם", level: 2 },
    { id: "black", hex: "#2b2b2b", name: "שָׁחֹר", the: "הַשָּׁחֹר", level: 2 },
    { id: "white", hex: "#ffffff", name: "לָבָן", the: "הַלָּבָן", level: 2 },
  ];

  // ---------- Shapes (all masculine nouns) ----------
  const SHAPES = [
    { id: "circle", name: "עִגּוּל", the: "הָעִגּוּל", level: 0 },
    { id: "square", name: "רִבּוּעַ", the: "הָרִבּוּעַ", level: 0 },
    { id: "triangle", name: "מְשֻׁלָּשׁ", the: "הַמְּשֻׁלָּשׁ", level: 0 },
    { id: "star", name: "כּוֹכָב", the: "הַכּוֹכָב", level: 1 },
    { id: "heart", name: "לֵב", the: "הַלֵּב", level: 1 },
    { id: "rectangle", name: "מַלְבֵּן", the: "הַמַּלְבֵּן", level: 2 },
    { id: "diamond", name: "מְעֻיָּן", the: "הַמְּעֻיָּן", level: 2 },
  ];

  // ---------- Animals ----------
  // easy: used from the first level. sound: used in "who says …?".
  const ANIMALS = [
    { id: "dog", emoji: "🐶", g: "m", name: "כֶּלֶב", the: "הַכֶּלֶב", sound: "הַב הַב", easy: true },
    { id: "cat", emoji: "🐱", g: "m", name: "חָתוּל", the: "הֶחָתוּל", sound: "מִיָּאוּ", easy: true },
    { id: "cow", emoji: "🐮", g: "f", name: "פָּרָה", the: "הַפָּרָה", sound: "מוּ", easy: true },
    { id: "duck", emoji: "🦆", g: "m", name: "בַּרְוָז", the: "הַבַּרְוָז", sound: "גַּע גַּע", easy: true },
    { id: "fish", emoji: "🐟", g: "m", name: "דָּג", the: "הַדָּג", easy: true },
    { id: "lion", emoji: "🦁", g: "m", name: "אַרְיֵה", the: "הָאַרְיֵה", easy: true },
    { id: "elephant", emoji: "🐘", g: "m", name: "פִּיל", the: "הַפִּיל", easy: true },
    { id: "rabbit", emoji: "🐰", g: "m", name: "אַרְנָב", the: "הָאַרְנָב", easy: true },
    { id: "rooster", emoji: "🐓", g: "m", name: "תַּרְנְגוֹל", the: "הַתַּרְנְגוֹל", sound: "קוּקוּרִיקוּ" },
    { id: "sheep", emoji: "🐑", g: "f", name: "כִּבְשָׂה", the: "הַכִּבְשָׂה", sound: "מֶה מֶה" },
    { id: "frog", emoji: "🐸", g: "f", name: "צְפַרְדֵּעַ", the: "הַצְּפַרְדֵּעַ", sound: "קְוָוה קְוָוה" },
    { id: "owl", emoji: "🦉", g: "m", name: "יַנְשׁוּף", the: "הַיַּנְשׁוּף", sound: "הוּ הוּ" },
    { id: "monkey", emoji: "🐵", g: "m", name: "קוֹף", the: "הַקּוֹף", sound: "אוּ אוּ אָה אָה" },
    { id: "giraffe", emoji: "🦒", g: "f", name: "גִּ'ירָפָה", the: "הַגִּ'ירָפָה" },
    { id: "bear", emoji: "🐻", g: "m", name: "דֹּב", the: "הַדֹּב" },
    { id: "turtle", emoji: "🐢", g: "m", name: "צָב", the: "הַצָּב" },
    { id: "horse", emoji: "🐴", g: "m", name: "סוּס", the: "הַסּוּס" },
    { id: "zebra", emoji: "🦓", g: "f", name: "זֶבְּרָה", the: "הַזֶּבְּרָה" },
    { id: "penguin", emoji: "🐧", g: "m", name: "פִּינְגְּוִין", the: "הַפִּינְגְּוִין" },
    { id: "butterfly", emoji: "🦋", g: "m", name: "פַּרְפַּר", the: "הַפַּרְפַּר" },
    { id: "snake", emoji: "🐍", g: "m", name: "נָחָשׁ", the: "הַנָּחָשׁ" },
  ];

  // ---------- Categories: what is it for? ----------
  // excl: categories never used as distractors for this one (a plane flies,
  // so it can't be the "wrong" answer to "what flies?").
  const CATEGORIES = [
    {
      id: "eat", ask: "מָה אוֹכְלִים?", rest: "כָּל הַשְּׁאָר הֵם אֹכֶל.", easy: true, excl: [],
      items: [
        { id: "apple", emoji: "🍎", g: "m", name: "תַּפּוּחַ" },
        { id: "banana", emoji: "🍌", g: "f", name: "בָּנָנָה" },
        { id: "carrot", emoji: "🥕", g: "m", name: "גֶּזֶר" },
        { id: "bread", emoji: "🍞", g: "m", name: "לֶחֶם" },
        { id: "cheese", emoji: "🧀", g: "f", name: "גְּבִינָה" },
        { id: "watermelon", emoji: "🍉", g: "m", name: "אֲבַטִּיחַ" },
        { id: "strawberry", emoji: "🍓", g: "m", name: "תּוּת" },
      ],
    },
    {
      id: "wear", ask: "מָה לוֹבְשִׁים?", rest: "כָּל הַשְּׁאָר בְּגָדִים.", easy: true, excl: [],
      items: [
        { id: "shirt", emoji: "👕", g: "f", name: "חֻלְצָה" },
        { id: "pants", emoji: "👖", g: "pl", name: "מִכְנָסַיִם" },
        { id: "dress", emoji: "👗", g: "f", name: "שִׂמְלָה" },
        { id: "socks", emoji: "🧦", g: "pl", name: "גַּרְבַּיִם" },
        { id: "shoes", emoji: "👟", g: "pl", name: "נַעֲלַיִם" },
        { id: "cap", emoji: "🧢", g: "m", name: "כּוֹבַע" },
        { id: "gloves", emoji: "🧤", g: "pl", name: "כְּפָפוֹת" },
      ],
    },
    {
      id: "ride", ask: "בְּמָה נוֹסְעִים?", rest: "בְּכָל הַשְּׁאָר נוֹסְעִים.", easy: true, excl: ["sky", "play"],
      items: [
        { id: "car", emoji: "🚗", g: "f", name: "מְכוֹנִית" },
        { id: "bus", emoji: "🚌", g: "m", name: "אוֹטוֹבּוּס" },
        { id: "bike", emoji: "🚲", g: "pl", name: "אוֹפַנַּיִם" },
        { id: "train", emoji: "🚂", g: "f", name: "רַכֶּבֶת" },
        { id: "plane", emoji: "✈️", g: "m", name: "מָטוֹס" },
        { id: "tractor", emoji: "🚜", g: "m", name: "טְרַקְטוֹר" },
      ],
    },
    {
      id: "play", ask: "בְּמָה מְשַׂחֲקִים?", rest: "כָּל הַשְּׁאָר צַעֲצוּעִים.", easy: false, excl: ["ride"],
      items: [
        { id: "ball", emoji: "⚽", g: "m", name: "כַּדּוּר" },
        { id: "teddy", emoji: "🧸", g: "m", name: "דֻּבִּי" },
        { id: "puzzle", emoji: "🧩", g: "m", name: "פָּאזֶל" },
        { id: "dice", emoji: "🎲", g: "f", name: "קֻבִּיָּה" },
        { id: "yoyo", emoji: "🪀", g: "m", name: "יוֹ־יוֹ" },
      ],
    },
    {
      id: "water", ask: "מִי גָּר בַּמַּיִם?", rest: "כָּל הַשְּׁאָר גָּרִים בַּמַּיִם.", easy: false, excl: [],
      items: [
        { id: "fish", emoji: "🐟", g: "m", name: "דָּג" },
        { id: "octopus", emoji: "🐙", g: "m", name: "תְּמָנוּן" },
        { id: "whale", emoji: "🐳", g: "m", name: "לִוְיָתָן" },
        { id: "crab", emoji: "🦀", g: "m", name: "סַרְטָן" },
        { id: "dolphin", emoji: "🐬", g: "m", name: "דּוֹלְפִין" },
      ],
    },
    {
      id: "sky", ask: "מָה עָף בַּשָּׁמַיִם?", rest: "כָּל הַשְּׁאָר עָפִים.", easy: false, excl: ["ride"],
      items: [
        { id: "bird", emoji: "🐦", g: "f", name: "צִפּוֹר" },
        { id: "butterfly", emoji: "🦋", g: "m", name: "פַּרְפַּר" },
        { id: "bee", emoji: "🐝", g: "f", name: "דְּבוֹרָה" },
        { id: "helicopter", emoji: "🚁", g: "m", name: "מַסּוֹק" },
        { id: "eagle", emoji: "🦅", g: "m", name: "נֶשֶׁר" },
      ],
    },
  ];

  // ---------- Feelings ----------
  // Each face has a situation for the top level ("the owl got a present").
  const EMOTIONS = [
    { id: "happy", emoji: "😄", name: "שָׂמֵחַ", level: 0, story: "הַיַּנְשׁוּף קִבֵּל מַתָּנָה." },
    { id: "sad", emoji: "😢", name: "עָצוּב", level: 0, story: "הַגְּלִידָה שֶׁל הַיַּנְשׁוּף נָפְלָה." },
    { id: "angry", emoji: "😠", name: "כּוֹעֵס", level: 1, story: "מִישֶׁהוּ הָרַס אֶת הַמִּגְדָּל שֶׁל הַיַּנְשׁוּף." },
    { id: "scared", emoji: "😨", name: "מְפַחֵד", level: 1, story: "הַיַּנְשׁוּף שָׁמַע רַעַם חָזָק." },
    { id: "surprised", emoji: "😮", name: "מֻפְתָּע", level: 2, story: "פִּתְאוֹם קָפַץ אַרְנָב מִתּוֹךְ הַכּוֹבַע!" },
    { id: "tired", emoji: "😴", name: "עָיֵף", level: 2, story: "הַיַּנְשׁוּף שִׂחֵק כָּל הַיּוֹם, וְעַכְשָׁיו כְּבָר לַיְלָה." },
  ];

  // ---------- Body parts (on the drawn child in app.js) ----------
  const BODY = [
    { id: "eyes", g: "pl", the: "הָעֵינַיִם", level: 0 },
    { id: "nose", g: "m", the: "הָאַף", level: 0 },
    { id: "mouth", g: "m", the: "הַפֶּה", level: 0 },
    { id: "ears", g: "pl", the: "הָאָזְנַיִם", level: 0 },
    { id: "hair", g: "pl", the: "הַשְּׂעָרוֹת", level: 1 },
    { id: "hands", g: "pl", the: "הַיָּדַיִם", level: 1 },
    { id: "feet", g: "pl", the: "הָרַגְלַיִם", level: 1 },
    { id: "tummy", g: "f", the: "הַבֶּטֶן", level: 1 },
    { id: "cheeks", g: "pl", the: "הַלְּחָיַיִם", level: 2 },
    { id: "knees", g: "pl", the: "הַבִּרְכַּיִם", level: 2 },
    { id: "shoulders", g: "pl", the: "הַכְּתֵפַיִם", level: 2 },
    { id: "neck", g: "m", the: "הַצַּוָּאר", level: 2 },
  ];

  // ---------- Where is it? (on / under / next to / in) ----------
  const PLACE_OBJECTS = {
    table: { on: "עַל הַשֻּׁלְחָן", under: "מִתַּחַת לַשֻּׁלְחָן", next: "לְיַד הַשֻּׁלְחָן" },
    box: { in: "בְּתוֹךְ הַקֻּפְסָה", on: "עַל הַקֻּפְסָה", next: "לְיַד הַקֻּפְסָה" },
  };
  const PLACE_ANIMALS = [
    { id: "cat", emoji: "🐱", the: "הֶחָתוּל" },
    { id: "dog", emoji: "🐶", the: "הַכֶּלֶב" },
    { id: "teddy", emoji: "🧸", the: "הַדֻּבִּי" },
  ];

  // ---------- Topics (one per skill), as the child hears them ----------
  const TOPICS = {
    colors: { emoji: "🎨", name: "צְבָעִים" },
    shapes: { emoji: "🔺", name: "צוּרוֹת" },
    compare: { emoji: "🐘", name: "גָּדוֹל וְקָטָן" },
    count: { emoji: "🔢", name: "סְפִירָה" },
    animals: { emoji: "🐶", name: "חַיּוֹת" },
    categories: { emoji: "🧺", name: "מָה מַתְאִים?" },
    emotions: { emoji: "😊", name: "רְגָשׁוֹת" },
    body: { emoji: "🖐️", name: "הַגּוּף שֶׁלִּי" },
    shadows: { emoji: "🐈‍⬛", name: "צְלָלִים" },
    memory: { emoji: "🃏", name: "זִכָּרוֹן" },
    patterns: { emoji: "🔴", name: "מָה בָּא אַחַר כָּךְ?" },
    spatial: { emoji: "📦", name: "עַל וּמִתַּחַת" },
  };

  // For the parent area (no niqqud): what each skill practises, by level.
  const SKILL_INFO = {
    colors: { title: "צבעים", levels: ["4 צבעים, 2 בלונים", "6 צבעים, 3 בלונים", "10 צבעים, 4 בלונים"] },
    shapes: { title: "צורות", levels: ["עיגול, ריבוע, משולש", "+ כוכב ולב", "+ מלבן ומעוין, מסובבות"] },
    compare: { title: "גדול וקטן", levels: ["גדול / קטן", "הכי גדול, ארוך / קצר", "יותר / פחות"] },
    count: { title: "ספירה", levels: ["1–3", "1–5", "3–8"] },
    animals: { title: "חיות", levels: ["8 חיות מוכרות, 2 לבחירה", "21 חיות, 3 לבחירה", "מי עושה מוּ? — קולות"] },
    categories: { title: "מה מתאים (מיון)", levels: ["אוכל, בגדים, תחבורה", "+ צעצועים, ים, שמיים", "מה לא שייך?"] },
    emotions: { title: "רגשות", levels: ["שמח / עצוב", "+ כועס, מפחד", "+ מופתע, עייף, וסיפורים קטנים"] },
    body: { title: "הגוף שלי", levels: ["עיניים, אף, פה, אוזניים", "+ שיער, ידיים, רגליים, בטן", "+ לחיים, ברכיים, כתפיים, צוואר"] },
    shadows: { title: "צללים (תפיסה חזותית)", levels: ["2 צללים", "3 צללים", "4 צללים של חיות דומות"] },
    memory: { title: "זיכרון", levels: ["2 זוגות", "3 זוגות", "4 זוגות"] },
    patterns: { title: "סדרות (מה בא אחר כך)", levels: ["אב אב", "אב / אאב", "אבג / אבב / אאבב"] },
    spatial: { title: "מושגי מקום", levels: ["על / מתחת", "על / מתחת / ליד", "+ בתוך"] },
  };

  // ---------- Fixed phrases ----------
  // A string is the same for a boy and a girl; {m, f} differ.
  const PHRASES = {
    hello: "שָׁלוֹם",
    letsPlay: { m: "בּוֹא נְשַׂחֵק!", f: "בּוֹאִי נְשַׂחֵק!" },
    countTogether: { m: "בּוֹא נִסְפֹּר יַחַד.", f: "בּוֹאִי נִסְפֹּר יַחַד." },
    sayTogether: { m: "בּוֹא נַגִּיד יַחַד.", f: "בּוֹאִי נַגִּיד יַחַד." },
    canCount: "אֶפְשָׁר לָגַעַת וְלִסְפֹּר.",
    whatNext: "מָה בָּא אַחַר כָּךְ?",
    oddOne: "מָה לֹא שַׁיָּךְ?",
    here: "הִנֵּה!",
    hereMore: "כָּאן יֵשׁ יוֹתֵר.",
    hereLess: "כָּאן יֵשׁ פָּחוֹת.",
    howFeel: "אֵיךְ הוּא מַרְגִּישׁ?",
    memoryIntro: { m: "מְצָא שְׁתֵּי תְּמוּנוֹת זֵהוֹת.", f: "מִצְאִי שְׁתֵּי תְּמוּנוֹת זֵהוֹת." },
    pair: "יֵשׁ זוּג!",
    bravo: "כׇּל הַכָּבוֹד",
    gotSticker: { m: "קִבַּלְתָּ מַדְבֵּקָה!", f: "קִבַּלְתְּ מַדְבֵּקָה!" },
    praise: ["כׇּל הַכָּבוֹד!", "יָפֶה מְאוֹד!", "מְצֻיָּן!", "נָכוֹן!", "יוֹפִי!"],
  };

  // "Already counted it" follows the item's gender, not the child's.
  const ALREADY = { m: "כְּבָר סָפַרְנוּ אוֹתוֹ.", f: "כְּבָר סָפַרְנוּ אוֹתָהּ." };

  // ---------- Phrases built from parts ----------
  // "חֲמִשָּׁה תַּפּוּחִים", "תַּפּוּחַ אֶחָד", "שְׁתֵּי בָּנָנוֹת"
  function qtyHe(item, n) {
    const nums = item.g === "f" ? NUM_HE_F : NUM_HE_M;
    return n === 1 ? `${item.sg} ${nums[1]}` : `${nums[n]} ${item.pl}`;
  }

  const BIG = { m: "הַגָּדוֹל", f: "הַגְּדוֹלָה" };
  const SMALL = { m: "הַקָּטָן", f: "הַקְּטַנָּה" };
  const BIGGEST = { m: "הֲכִי גָּדוֹל", f: "הֲכִי גְּדוֹלָה" };
  const SMALLEST = { m: "הֲכִי קָטָן", f: "הֲכִי קְטַנָּה" };
  const DOES = { m: "עוֹשֶׂה", f: "עוֹשָׂה" };

  const T = {
    // Colors
    colorAsk: (c) => `אֵיפֹה הַבָּלוֹן ${c.the}?`,
    colorIs: (c) => `זֶה בָּלוֹן ${c.name}.`,
    colorHere: (c) => `הִנֵּה הַבָּלוֹן ${c.the}!`,
    colorYes: (c) => `בָּלוֹן ${c.name}!`,
    // Shapes
    shapeAsk: (s) => `אֵיפֹה ${s.the}?`,
    shapeIs: (s) => `זֶה ${s.name}.`,
    shapeHere: (s) => `הִנֵּה ${s.the}!`,
    shapeYes: (s) => `${s.name}!`,
    // Big and small (word: "big" | "small" | "biggest" | "smallest")
    sizeAsk: (it, word) => `אֵיפֹה ${it.the} ${{ big: BIG, small: SMALL, biggest: BIGGEST, smallest: SMALLEST }[word][it.g]}?`,
    sizeIs: (it, word) => `${THIS[it.g]} ${it.the} ${{ big: BIG, small: SMALL, biggest: BIGGEST, smallest: SMALLEST }[word][it.g]}.`,
    snakeAsk: (long) => (long ? "אֵיפֹה הַנָּחָשׁ הָאָרֹךְ?" : "אֵיפֹה הַנָּחָשׁ הַקָּצָר?"),
    snakeIs: (long) => (long ? "זֶה הַנָּחָשׁ הָאָרֹךְ." : "זֶה הַנָּחָשׁ הַקָּצָר."),
    moreAsk: (it, more) => `אֵיפֹה יֵשׁ ${more ? "יוֹתֵר" : "פָּחוֹת"} ${it.pl}?`,
    hereQty: (it, n) => `כָּאן יֵשׁ ${qtyHe(it, n)}.`,
    // Counting
    howMany: (it) => `כַּמָּה ${it.pl} יֵשׁ?`,
    total: (it, n) => `יֵשׁ ${qtyHe(it, n)}!`,
    // Animals
    animalAsk: (a) => `אֵיפֹה ${a.the}?`,
    animalIs: (a) => `${THIS[a.g]} ${a.name}.`,
    animalYes: (a) => `${a.name}!`,
    soundAsk: (a) => `מִי עוֹשֶׂה ${a.sound}?`,
    soundYes: (a) => `${a.the} ${DOES[a.g]} ${a.sound}!`,
    // Categories
    thingIs: (t) => `${THIS[t.g]} ${t.name}.`,
    thingYes: (t) => `${t.name}!`,
    // Feelings
    feelAsk: (e) => `מִי ${e.name}?`,
    feelIs: (e) => `הוּא ${e.name}.`,
    feelYes: (e) => `הוּא ${e.name}!`,
    // Body
    bodyAsk: (b) => `אֵיפֹה ${b.the}?`,
    bodyIs: (b) => `${THIS[b.g]} ${b.the}.`,
    bodyYes: (b) => `${THIS[b.g]} ${b.the}!`,
    bodyHere: (b) => `הִנֵּה ${b.the}!`,
    // Shadows
    shadowAsk: (a) => `אֵיפֹה הַצֵּל שֶׁל ${a.the}?`,
    shadowIs: (a) => `זֶה הַצֵּל שֶׁל ${a.the}.`,
    shadowHere: (a) => `הִנֵּה הַצֵּל שֶׁל ${a.the}!`,
    // Where is it?
    placeAsk: {
      m: (a, where) => `שִׂים אֶת ${a.the} ${where}.`,
      f: (a, where) => `שִׂימִי אֶת ${a.the} ${where}.`,
    },
    placeNow: (a, where) => `עַכְשָׁיו ${a.the} ${where}.`,
    placeYes: (a, where) => `${a.the} ${where}!`,
    sgYes: (it) => `${it.sg}!`,
  };

  // Words the child sees on screen.
  const UI = {
    hello: (name) => `שָׁלוֹם ${name}!`,
    bravo: (name) => `כׇּל הַכָּבוֹד ${name}!`,
  };

  // Stickers awarded at the end of a session.
  const STICKERS = ["🦁", "🐘", "🦒", "🐼", "🐨", "🐯", "🦊", "🐰", "🐻", "🐵", "🦄", "🐙", "🦀", "🐳", "🐬", "🦉", "🐧", "🦜", "🦖", "🚂", "🚒", "🚁", "🌈", "🍉", "🍦", "🎂", "🪁", "🚀"];

  App.dataHe = App.data = {
    lang: "he",
    NUM: NUM_HE,
    UI,
    NUM_HE, NUM_HE_M, NUM_HE_F, THIS, ITEMS, COLORS, SHAPES, ANIMALS, CATEGORIES, EMOTIONS, BODY,
    PLACE_OBJECTS, PLACE_ANIMALS, TOPICS, SKILL_INFO, PHRASES, ALREADY, T, STICKERS, qtyHe,
  };
})();
