/* קטנטנים — the English version of every word the game speaks.
 *
 * Same shape as js/data.js (App.dataHe). Ids, emoji, colors and levels come
 * from the Hebrew data, so only the words live here. Keys are the Hebrew
 * keys with "en." in front (en.color.ask.red), added in app.js.
 * English has no boy/girl forms, so {m, f} pairs are the same text. */
(() => {
  "use strict";

  const App = (window.App = window.App || {});
  const H = App.dataHe;
  const both = (s) => ({ m: s, f: s });
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const an = (w) => (/^[aeiou]/.test(w) ? "an " : "a ") + w;

  const NUM = [null, "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

  const ITEM_WORDS = {
    apple: ["apple", "apples"], banana: ["banana", "bananas"], orange: ["orange", "oranges"],
    strawberry: ["strawberry", "strawberries"], cookie: ["cookie", "cookies"], duck: ["duck", "ducks"],
    fish: ["fish", "fish"], turtle: ["turtle", "turtles"], chick: ["chick", "chicks"], cat: ["cat", "cats"],
    frog: ["frog", "frogs"], butterfly: ["butterfly", "butterflies"], star: ["star", "stars"],
    balloon: ["balloon", "balloons"], flower: ["flower", "flowers"], ball: ["ball", "balls"], car: ["car", "cars"],
  };
  const ITEMS = H.ITEMS.map((it) => {
    const [sg, pl] = ITEM_WORDS[it.id];
    return Object.assign({}, it, { sg, pl, the: "the " + sg });
  });

  const COLOR_WORDS = { red: "red", blue: "blue", yellow: "yellow", green: "green", orange: "orange", purple: "purple", pink: "pink", brown: "brown", black: "black", white: "white" };
  const COLORS = H.COLORS.map((c) => Object.assign({}, c, { name: COLOR_WORDS[c.id] }));

  const SHAPE_WORDS = { circle: "circle", square: "square", triangle: "triangle", star: "star", heart: "heart", rectangle: "rectangle", diamond: "diamond" };
  const SHAPES = H.SHAPES.map((s) => Object.assign({}, s, { name: SHAPE_WORDS[s.id] }));

  const ANIMAL_WORDS = {
    dog: ["dog", "woof woof"], cat: ["cat", "meow"], cow: ["cow", "moo"], duck: ["duck", "quack quack"],
    fish: ["fish"], lion: ["lion"], elephant: ["elephant"], rabbit: ["rabbit"],
    rooster: ["rooster", "cock-a-doodle-doo"], sheep: ["sheep", "baa baa"], frog: ["frog", "ribbit ribbit"],
    owl: ["owl", "hoo hoo"], monkey: ["monkey", "ooh ooh ah ah"], giraffe: ["giraffe"], bear: ["bear"],
    turtle: ["turtle"], horse: ["horse"], zebra: ["zebra"], penguin: ["penguin"], butterfly: ["butterfly"], snake: ["snake"],
  };
  const ANIMALS = H.ANIMALS.map((a) => {
    const [name, sound] = ANIMAL_WORDS[a.id];
    const o = Object.assign({}, a, { name, the: "the " + name, an: an(name) });
    if (a.sound) o.sound = sound;
    return o;
  });

  // a: the noun with its article; pl: plural-only nouns ("pants").
  const THING_WORDS = {
    apple: "an apple", banana: "a banana", carrot: "a carrot", bread: "bread", cheese: "cheese", watermelon: "a watermelon", strawberry: "a strawberry",
    shirt: "a shirt", pants: "pants", dress: "a dress", socks: "socks", shoes: "shoes", cap: "a cap", gloves: "gloves",
    car: "a car", bus: "a bus", bike: "a bike", train: "a train", plane: "a plane", tractor: "a tractor",
    ball: "a ball", teddy: "a teddy bear", puzzle: "a puzzle", dice: "a dice", yoyo: "a yo-yo",
    fish: "a fish", octopus: "an octopus", whale: "a whale", crab: "a crab", dolphin: "a dolphin",
    bird: "a bird", butterfly: "a butterfly", bee: "a bee", helicopter: "a helicopter", eagle: "an eagle",
  };
  const CAT_WORDS = {
    eat: ["What do we eat?", "All the others are food."],
    wear: ["What do we wear?", "All the others are clothes."],
    ride: ["What do we ride in?", "We ride in all the others."],
    play: ["What do we play with?", "All the others are toys."],
    water: ["Who lives in the water?", "All the others live in the water."],
    sky: ["What flies in the sky?", "All the others fly."],
  };
  const CATEGORIES = H.CATEGORIES.map((c) =>
    Object.assign({}, c, {
      ask: CAT_WORDS[c.id][0],
      rest: CAT_WORDS[c.id][1],
      items: c.items.map((t) => Object.assign({}, t, { name: THING_WORDS[t.id] })),
    })
  );

  const EMOTION_WORDS = {
    happy: ["happy", "The owl got a present."],
    sad: ["sad", "The owl's ice cream fell on the floor."],
    angry: ["angry", "Someone knocked down the owl's tower."],
    scared: ["scared", "The owl heard loud thunder."],
    surprised: ["surprised", "Suddenly a rabbit jumped out of the hat!"],
    tired: ["tired", "The owl played all day, and now it is night."],
  };
  const EMOTIONS = H.EMOTIONS.map((e) => Object.assign({}, e, { name: EMOTION_WORDS[e.id][0], story: EMOTION_WORDS[e.id][1] }));

  const BODY_WORDS = {
    eyes: "eyes", nose: "nose", mouth: "mouth", ears: "ears", hair: "hair", hands: "hands", feet: "feet",
    tummy: "tummy", cheeks: "cheeks", knees: "knees", shoulders: "shoulders", neck: "neck",
  };
  // "hair" takes "is" in English although it is plural in Hebrew.
  const BODY = H.BODY.map((b) => Object.assign({}, b, { the: "the " + BODY_WORDS[b.id], g: b.g === "pl" && b.id !== "hair" ? "pl" : "m" }));

  const PLACE_OBJECTS = {
    table: { on: "on the table", under: "under the table", next: "next to the table" },
    box: { in: "in the box", on: "on the box", next: "next to the box" },
  };
  const PLACE_WORDS = { cat: "the cat", dog: "the dog", teddy: "the teddy bear" };
  const PLACE_ANIMALS = H.PLACE_ANIMALS.map((a) => Object.assign({}, a, { the: PLACE_WORDS[a.id] }));

  const TOPIC_WORDS = {
    colors: "Colors", shapes: "Shapes", compare: "Big and small", count: "Counting", animals: "Animals",
    categories: "What goes together?", emotions: "Feelings", body: "My body", shadows: "Shadows",
    memory: "Memory", patterns: "What comes next?", spatial: "On and under",
  };
  const TOPICS = {};
  Object.keys(H.TOPICS).forEach((id) => (TOPICS[id] = Object.assign({}, H.TOPICS[id], { name: TOPIC_WORDS[id] })));

  const PHRASES = {
    hello: "Hello",
    letsPlay: both("Let's play!"),
    countTogether: both("Let's count together."),
    sayTogether: both("Let's say it together."),
    canCount: "You can touch them and count.",
    whatNext: "What comes next?",
    oddOne: "Which one doesn't belong?",
    here: "Here it is!",
    hereMore: "This one has more.",
    hereLess: "This one has fewer.",
    howFeel: "How does he feel?",
    memoryIntro: both("Find two pictures that match."),
    pair: "A pair!",
    bravo: "Well done",
    gotSticker: both("You got a sticker!"),
    praise: ["Well done!", "Very good!", "Great job!", "That's right!", "Awesome!"],
  };

  const ALREADY = both("We already counted that one.");

  // "five apples", "one apple"
  function qty(item, n) {
    return `${NUM[n]} ${n === 1 ? item.sg : item.pl}`;
  }
  const SIZE = { big: "big", small: "small", biggest: "biggest", smallest: "smallest" };
  const isPl = (x) => x.g === "pl";
  const thatIs = (x) => (isPl(x) ? "Those are" : "That's");

  const T = {
    colorAsk: (c) => `Where is the ${c.name} balloon?`,
    colorIs: (c) => `That's ${an(c.name)} balloon.`,
    colorHere: (c) => `Here's the ${c.name} balloon!`,
    colorYes: (c) => `${cap(an(c.name))} balloon!`,
    shapeAsk: (s) => `Where is the ${s.name}?`,
    shapeIs: (s) => `That's a ${s.name}.`,
    shapeHere: (s) => `Here's the ${s.name}!`,
    shapeYes: (s) => `A ${s.name}!`,
    sizeAsk: (it, w) => `Where is the ${SIZE[w]} ${it.sg}?`,
    sizeIs: (it, w) => `That's the ${SIZE[w]} ${it.sg}.`,
    snakeAsk: (long) => `Where is the ${long ? "long" : "short"} snake?`,
    snakeIs: (long) => `That's the ${long ? "long" : "short"} snake.`,
    moreAsk: (it, more) => `Which one has ${more ? "more" : "fewer"} ${it.pl}?`,
    hereQty: (it, n) => `This one has ${qty(it, n)}.`,
    howMany: (it) => `How many ${it.pl} are there?`,
    total: (it, n) => (n === 1 ? `There is ${qty(it, n)}!` : `There are ${qty(it, n)}!`),
    animalAsk: (a) => `Where is the ${a.name}?`,
    animalIs: (a) => `That's ${a.an}.`,
    animalYes: (a) => `${cap(a.an)}!`,
    soundAsk: (a) => `Who says ${a.sound}?`,
    soundYes: (a) => `The ${a.name} says ${a.sound}!`,
    thingIs: (t) => `${thatIs(t)} ${t.name}.`,
    thingYes: (t) => `${cap(t.name)}!`,
    feelAsk: (e) => `Who is ${e.name}?`,
    feelIs: (e) => `He is ${e.name}.`,
    feelYes: (e) => `He is ${e.name}!`,
    bodyAsk: (b) => `Where ${isPl(b) ? "are" : "is"} ${b.the}?`,
    bodyIs: (b) => `${thatIs(b)} ${b.the}.`,
    bodyYes: (b) => `${thatIs(b)} ${b.the}!`,
    bodyHere: (b) => `${isPl(b) ? "Here are" : "Here's"} ${b.the}!`,
    shadowAsk: (a) => `Where is the ${a.name}'s shadow?`,
    shadowIs: (a) => `That's the ${a.name}'s shadow.`,
    shadowHere: (a) => `Here's the ${a.name}'s shadow!`,
    placeAsk: both(null),
    placeNow: (a, where) => `Now ${a.the} is ${where}.`,
    placeYes: (a, where) => `${cap(a.the)} is ${where}!`,
    sgYes: (it) => `${cap(it.sg)}!`,
  };
  T.placeAsk = both((a, where) => `Put ${a.the} ${where}.`);

  // Words the child sees on screen.
  const UI = {
    hello: (name) => `Hello ${name}!`,
    bravo: (name) => `Well done ${name}!`,
  };

  App.dataEn = Object.assign({}, H, {
    lang: "en",
    NUM, ITEMS, COLORS, SHAPES, ANIMALS, CATEGORIES, EMOTIONS, BODY, PLACE_OBJECTS, PLACE_ANIMALS, TOPICS,
    PHRASES, ALREADY, T, UI, qty,
  });
})();
