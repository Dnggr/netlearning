// The story that runs through the Explorers missions. Ping the robot looks after a city whose lights
// have gone out. Each mission is one place in it. Each lesson opens with some trouble there, and ends
// with how the learner put it right. The trouble never gives away the answer to the quick check.
export type PlaceId = "post" | "workshop" | "castle" | "tower" | "site" | "harbour" | "cinema" | "clock" | "racks" | "desk" | "watch" | "home" | "school" | "bakery" | "library" | "zoo" | "station" | "hospital" | "farm" | "rocket";

type Mission = {
  place: PlaceId;
  // Where we are, said after "You are at".
  where: string;
  // Said on the mission's own page, and once its quiz is passed.
  arrive: string;
  leave: string;
  // For each lesson: the trouble, then how it ended.
  lessons: Record<string, [string, string]>;
};

export const story: Record<string, Mission> = {
  "explorer-internet": {
    place: "post",
    where: "the Post Office",
    arrive: "Agent, I am so glad you came! The lights are out all over my city. Let us start here, where all the messages come in.",
    leave: "Listen! Messages are flying in and out once more. The Post Office is back, thanks to you. More of the city needs us!",
    lessons: {
      "what-is-the-internet": ["The Post Office is dark, and no one can send a thing. I need to know what the internet is before I can fix it. Do you?", "So that is what it is! Now I know what to mend. Look, the first lamp is on!"],
      packets: ["A huge message is stuck in the door. It is too big to go through! What can we do?", "Snip, snip! The bits went through the door one by one. Now the way is clear."],
      routers: ["The bits are out on the road, but the road splits in three. Who can tell them which way to go?", "Off they go! Each one took a good road, and not one of them got lost."],
      addresses: ["I have a sack of messages here, and not one says where to go. How do I get them home?", "Now each message has a number on it. My sack is empty at last!"],
      names: ["A boy asked me for a site. I gave him a long number. He forgot it right away! Is there a better way?", "He just said the name, and I looked up the number. He was so happy!"],
      "wires-and-waves": ["A message must go under the sea, and one must go to a tablet in bed. Can they go the same way?", "One went as light and one went as waves. Both got there in no time."],
      "opening-a-page": ["This is it, agent. Someone has asked for a web page. All that you know has to work at once!", "The page is up! You know each step of its trip. The whole street is bright again."],
    },
  },
  "explorer-machines": {
    place: "workshop",
    where: "the Workshop",
    arrive: "This is the Workshop, where the city keeps its machines. They all stopped at once. Bring your tools, agent. We must look inside!",
    leave: "Hear that hum? All the machines run again. You know what each box does, and how to find a fault. Good work, agent!",
    lessons: {
      "ones-and-zeros": ["There is a note on the wall, but it is all ones and zeros. It must mean something. Can you read it?", "You read it! It was the number for the door. We are in."],
      "boxes-at-home": ["The room is full of boxes with little lights. I do not know what one of them is for! Do you?", "Now each box has a label on it. I will not mix them up again."],
      "getting-an-address": ["A new tablet just came in. It has no number, so no one can talk to it. Who will give it one?", "It asked, and it got a number. It said hello to me!"],
      "the-clever-switch": ["This old box shouts each note to the whole room. What a noise! Is there a box with better manners?", "Ah, it is quiet at last. Each note goes to just one place now."],
      "doors-called-ports": ["A web page and an email came to the same computer. Now they are in a muddle. How do we sort them?", "Each one went to its own door. No more muddle!"],
      "why-games-lag": ["My game keeps freezing! I pressed jump, and I jumped much too late. Can you find out why?", "Now I know why it was slow, and what to try. Jump! That is much better."],
      "teams-called-layers": ["So many jobs, and all at once! Who does what? We need some teams here.", "Each team did its own bit and passed it on. How well that works!"],
      "network-detective": ["The internet is down in the whole Workshop. Do not guess, agent. Where do we look first?", "You went one step at a time, and you found it. That is how a real detective works."],
      "talking-to-computers": ["This machine has no buttons and no mouse. Just a box that blinks. I think it wants us to type.", "It did what you typed! All the machines are on. What a sound!"],
    },
  },
  "explorer-safety": {
    place: "castle",
    where: "the Castle Gate",
    arrive: "Welcome to the Castle, agent. It keeps us all safe. But its gate is wide open, and there are tricksters about!",
    leave: "The gate is strong, and the people know the tricks. That is thanks to you. Sleep well, city!",
    lessons: {
      "what-is-cybersecurity": ["The guards have all left! I do not know what they did all day. What are we here to keep safe?", "So that is the job. Now I know what to look after. I will take the first watch."],
      "strong-passwords": ["A robot is at the gate. It tries a thousand passwords, and it does not get tired! What will stop it?", "It is still trying! It will be there for a very, very long time."],
      "a-second-lock": ["Oh no. Someone found the password on a bit of paper. Can we still keep them out?", "They had the password, and still they could not come in. The second lock held!"],
      "spot-the-trick": ["I got a note. It says I won a prize, and I must be quick! Should I be happy, agent?", "That was no prize. That was a trick! I am glad that I asked you."],
      "reading-links": ["This sign says it goes to the Castle. But it looks a bit odd to me. Can you read it with care?", "You saw where it really went. Into a swamp! We will not go there."],
      "nasty-programs": ["Someone left a gift at the gate. It is a free game! I hear a strange noise inside it.", "It was not a game at all. We did not let it in. Well spotted!"],
      "updates-and-backups": ["There is a crack in the wall. And there is just one copy of the city map! I do not feel good about this.", "The crack is gone, and there are two more maps. Now I can rest."],
      "real-or-fake": ["The whole square is talking about a photo. It shows a dragon on our roof! Is it real?", "You checked first. There is no dragon! I did look at the roof, just once."],
      "what-to-share": ["A new pal in a game asked me where I live. Is it all right to say?", "I kept that to myself. We can still play, and no one knows where I live."],
      "getting-help": ["Someone was mean to a girl online, and she did not tell a soul. What should she do now?", "She told a grown-up, and it is getting better. That was brave of her."],
    },
  },
  "explorer-defenders": {
    place: "tower",
    where: "the Watchtower",
    arrive: "Come up, agent! From the Watchtower we can see it all. Defenders work here. Today you are one of them.",
    leave: "You saw the attack, and you stopped it. I will put your name on the wall of the Watchtower!",
    lessons: {
      "secret-codes": ["I must send a note over the wall, but spies can read it. How do we hide what it says?", "The spies have it, and all they see is a jumble! Our pals read it with no trouble."],
      "the-open-padlock": ["Our pals are far away, and we have no shared key. If I send one, a spy will grab it! What now?", "The box went right past the spies. No key ever left home. So clever!"],
      "digital-fingerprints": ["Here is the plan for the city. But did someone change it on the way? It looks fine to me.", "The prints did not match! Someone had changed one small word. Good thing you looked."],
      "guard-the-gate": ["So many visitors, and all at the same time! Some should come in, and some should not. Who picks?", "You have good rules, and you stick to them. The gate is calm now."],
      "how-attacks-work": ["Look down there! Someone is walking round the wall, and they are trying each door. What will they do next?", "You knew their next step before they took it. So we shut the door first."],
      "sneaky-wifi": ["There is a new free Wi-Fi in the square. No one knows who put it there. Should we join?", "It was a trap to listen in on us. We stayed off it, and our notes are safe."],
      "clues-in-the-log": ["Someone was here last night. The guard saw nothing! But the big book writes down all that goes on.", "It was all in the book: the time, the door and the name. You just had to look."],
      "good-hackers": ["A stranger says she can break into our tower. She says she is on our side! Can that be true?", "She asked first, and we said yes. She found a hole, and we fixed it. Thank you!"],
      "defend-the-school": ["The bell is ringing! Someone is after the school, right now. It is up to you, agent!", "The school is safe, and no one there lost a thing. You are a true defender."],
    },
  },
  "explorer-builders": {
    place: "site",
    where: "the Building Site",
    arrive: "Hard hats on! There is a hole in the city here. No plan, no cables, no network. We get to build it all!",
    leave: "Look at it! You drew it, you built it, and it works. There was just mud here before you came.",
    lessons: {
      shapes: ["I have ten computers and a pile of cable. How should I join them up? I may have made a knot.", "What a neat shape! If one cable breaks, the rest still work. Bye-bye, knot."],
      "near-and-far": ["One friend is in the next room. One is over the sea. Is that the same kind of network?", "A small one here, and a big one out there. Now I know which is which."],
      "who-has-this-address": ["I have a page for the printer. I know its number, but not its name tag. Who can I ask?", "We asked the whole room, and one of them said: me! Out came the page."],
      "rooms-in-a-network": ["The guests, the staff and the cameras are all in one big room. I do not like that. Do you?", "Each group has its own room now. No one can peek at the cameras."],
      "slicing-the-cake": ["I have one big block of numbers for four teams. They all want some! How do I share it?", "A fair slice for each, and no one got the same number. Now I want cake."],
      "one-address-for-all": ["Ten tablets live here, but the street sees just one number. So who gets the reply?", "It was all on the list. Each reply went to the right tablet."],
      "smart-things": ["A lamp, a fridge and a doll want to join the network. A doll! Is that a good idea?", "They have their own room, and new passwords. The doll still scares me a bit."],
      "who-may-touch-what": ["The baker has a key to the bank. The bank has a key to the zoo! Who gave out all these keys?", "Now each one has just the keys they need. The lions are happy too."],
      "robot-helpers": ["I have to check a hundred lamps, one by one, each day. My feet hurt! Can someone help me?", "You told the computer once, and it did all hundred. I had a sit down."],
      "plan-a-library": ["The city wants a new library. There is only grass here now. You are the builder, agent!", "Read the sign on the door. It has your name on it! The city loves it."],
    },
  },
  "explorer-world": {
    place: "harbour",
    where: "the Harbour",
    arrive: "Smell the sea! The Harbour is where our city meets the world. Mail, maps and money all pass this way.",
    leave: "The ships can find us again, and we can find them. You have shown me the whole world, agent!",
    lessons: {
      "how-email-travels": ["I wrote to my cousin over the sea, and I pressed send. Then what? Did it jump into the water?", "It went from one mail helper to the next, and my cousin wrote back! She has a boat."],
      "how-search-works": ["There are more pages than drops in the sea. How can I find just one, and find it fast?", "It had a list all along. It did not have to look at each page! What a trick."],
      cookies: ["Each shop here knows my name when I come back. How do they do that? They gave me a cookie.", "It was a small note, and not a snack. Now I know which ones to say no to."],
      "masts-and-satellites": ["A ship is far out at sea, with no cable at all. How can it call us?", "Up to the sky, and back down again. The ship says hello!"],
      "inside-the-cloud": ["They say that my photos are in the cloud. I looked up all day. I did not see them.", "So it is just big computers in a big hall. I can stop looking up now."],
      "how-ai-learns": ["This new robot says that a fish is a boat. It is so sure! Who taught it that?", "We gave it better pictures. Now it knows a fish. It still gets things wrong, so I check."],
      "tricks-in-the-app": ["I just wanted one look at a game. Now it is dark outside! What did it do to me?", "I can see the tricks now. I pick when I stop, not the game."],
      "no-password": ["The captain lost her password again. It is her ninth one! Can she get in with none at all?", "She used her own phone and her thumb. There is no password for a thief to steal."],
      "tap-and-beep": ["I tapped a card on the gate, and it went beep. There is no wire! Is it magic?", "It was not magic. It was a tiny wave that can only go a tiny way."],
      "jobs-for-explorers": ["So many people keep this Harbour going. Some of them do what you just learned! Shall we meet them?", "I think I know which job you would like. Will you come and work with me one day?"],
    },
  },
  "explorer-media": {
    place: "cinema",
    where: "the Cinema",
    arrive: "Shh, agent! The film should start soon. But the screen is blank, and there is a big crowd outside.",
    leave: "The film was great, and it did not stop once! The crowd stood up and clapped. That was for you.",
    lessons: {
      "how-pictures-travel": ["The film came in, but it is all numbers! Where did the pictures go?", "They were in the numbers all along. Look, there is a cat on the screen!"],
      "squash-it": ["The film is too big for the box. I sat on it, and that did not help. What will?", "It is so small now, and the film still looks good. No more sitting on it."],
      "films-that-never-stop": ["The film stops, and starts, and stops again. The crowd is not happy! What can we do?", "There is always a bit more waiting in the jar. Not one stop!"],
      "lost-and-broken": ["Part of the film got hurt on its way here. I can not tell which part. Can you?", "The sum did not add up, so we asked for that bit again. Now it is as good as new."],
      "how-fast-is-fast": ["A man wants to sell us a fast line. He has a lot of big numbers. What do they mean?", "Now we know what each number is for. We picked the one that we need."],
      "share-the-air": ["The Cinema and the shop next door both have Wi-Fi. They talk over each other! No one can hear.", "One went here and one went there. Now they both have clean air."],
      "square-codes": ["The poster has a funny square on it, and it is a bit muddy. Will it still work?", "It did, mud and all. And we looked at the link before we went. Smart!"],
      "a-very-bad-day": ["Red screens! All of our films are locked, and there is a mean note. Stay calm. What do we do first?", "You had a plan, and you kept calm. The films are back, and we did not pay."],
      "story-of-the-internet": ["We have time for one more film. It is a true one. It is about how all of this began!", "What a story! And do you know who is in the next part? You are."],
    },
  },
  "explorer-behind": {
    place: "clock",
    where: "the Clock Tower",
    arrive: "Up we go, behind the big clock! From the street you just see its face. In here, you see how it really works.",
    leave: "The clock ticks, and all the city is on time. You have seen what is behind it all. Not many people have!",
    lessons: {
      "inside-an-online-game": ["Two kids play the same game. Both say they won! Who is right? Someone must know.", "There was one judge all along. Now they both agree. They want to play again!"],
      "make-a-web-page": ["The Clock Tower has no web page at all. What are they even made of? I have glue.", "We did not need the glue. The Clock Tower has a page, and you made it!"],
      "how-sites-keep-passwords": ["A thief took a list from a shop. It had all the passwords in it! Or did it?", "All the thief got was a mix that no one can turn back. And it was salty!"],
      "where-deleted-things-go": ["I threw a note away, and now I need it back. The bin is empty. Is it gone for good?", "It was still there, just off the list. Next time I will take more care!"],
      "notes-that-files-hide": ["I sent someone a photo of my lunch. They said: I know where you live! But how?", "The photo had a note tucked inside. I take it out now, before I send one."],
      "robots-or-people": ["We have tickets for the clock show. They sold out in one second! Who can click that fast?", "It was a robot, and not one like me. Now real people get the tickets."],
      "traps-for-thieves": ["Someone creeps in here at night, but we never see them. How do you catch a sneak?", "Ring, ring! They took the honey, and the bell went. Got you!"],
      "who-runs-the-internet": ["One last thing, agent. Who is the boss of the whole internet? I want to say thank you.", "So there is no one boss. It is lots of people, working as a team. A bit like us!"],
    },
  },
  "explorer-websites": {
    place: "bakery",
    where: "the Bakery",
    arrive: "Can you smell that, agent? This is the Bakery. It sells cakes on the web, but the site is full of holes. And not the good kind, like in a ring bun!",
    leave: "The oven is on, the site is safe, and the bells are quiet. The baker made you a cake. It has your name on it!",
    lessons: {
      "do-not-trust-the-form": ["Someone just got ten cakes for no coins at all! The baker is in tears. How did they do it?", "We look in our own book now. The next cheat has to pay, like all the rest!"],
      "words-that-give-orders": ["The Bakery robot gave all the cakes away! It says: I just did what I was told. But who told it?", "The words go in a box now. The robot is happy, and so are the cakes."],
      "the-wall-that-came-alive": ["People write nice things on our wall. But now, those who read it get sent to a strange page!", "The trap is just some odd words now. I left it up, so that you can laugh at it."],
      "is-this-yours": ["A girl looked at her cake order, and saw what a boy had got for his mum. It was a secret!", "Each one sees just their own now. The boy's secret is safe, and I will not tell!"],
      "the-coat-ticket": ["Someone got a cake with the baker's name. But no one knows the baker's password! How can that be?", "The old ticket is torn up. No one can be the baker now but the baker."],
      "the-server-that-will-not-wake": ["The site is down! I pushed the server. I sang to it. It will not wake up. What now?", "It is up! All that fuss for two tiny slips. I will read the log next time, and not sing."],
      "the-spare-key": ["A thief was in here last night. The hole is shut now. So why do I still feel cold in my wires?", "Out they go, each one of them! Now I can sleep. Well, I can charge."],
      "which-bell-first": ["Ding! Ding! Ding! Six bells at once, agent! I ran to all of them, and now I am dizzy.", "You sorted them, and we got there in time. You keep a cool head. I wish I had one!"],
    },
  },
};

// The three subjects for older learners have a place too, but no story.
export const subjectPlace: Record<string, PlaceId> = { network: "racks", linux: "desk", security: "watch" };
