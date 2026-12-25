// The Case files: small mysteries that mix what the Explorers missions teach. The reader opens
// clues, names the cause and picks what to do. The answer sits in a different place each time.
export type Choice = { name: string; says: string };
export type Case = {
  slug: string;
  title: string;
  story: string;
  clues: { look: string; find: string }[];
  causes: Choice[];
  cause: number;
  fixes: Choice[];
  fix: number;
  learned: string;
  // The Explorers lesson that teaches it: "module/lesson".
  lesson: string;
};

export const cases: Case[] = [
  {
    slug: "slow-saturday",
    title: "The slow Saturday",
    story: "It is Saturday. Mia's game keeps jumping. She says the game is broken. On Friday it was fine.",
    clues: [
      { look: "Ask who else is online", find: "Dad has a film on. Her brother has a film on too. The laptop is loading a huge update." },
      { look: "Test the game at night", find: "All the others are asleep. The game runs well." },
      { look: "Look at the colour of the router", find: "It is black. It was black on Friday too." },
      { look: "Test the ping", find: "It is 20 ms at night, and 400 ms in the day." },
    ],
    causes: [
      { name: "The game is broken", says: "It runs well at night. A broken game would be broken then too." },
      { name: "Someone hacked the router", says: "There is no sign of that. Look at what the family does in the day." },
      { name: "The pipe at home is full", says: "Yes! Two films and an update fill the pipe. Mia's packets have to wait in line." },
      { name: "Mia's screen is too small", says: "The size of a screen does not change how fast packets go." },
    ],
    cause: 2,
    fixes: [
      { name: "Let the update run at night", says: "Yes! It takes a big load off the pipe while Mia plays. If it still jumps, one film can wait too." },
      { name: "Buy a new game", says: "The new game would have to wait in the same line." },
      { name: "Turn up the sound", says: "Now you can hear the lag. It is still there." },
    ],
    fix: 0,
    learned: "Is it slow at some times and fine at others? Ask what else is going on when it is slow.",
    lesson: "explorer-machines/why-games-lag",
  },
  {
    slug: "names-gone-missing",
    title: "The day the names went missing",
    story: "No web page will open at Leo's home. But his sister is in a video call, and it works. How can that be?",
    clues: [
      { look: "Look at the Wi-Fi sign", find: "It is on and strong." },
      { look: "Ping the address 192.0.2.10", find: "A reply comes back in 15 ms." },
      { look: "Ping the name sharks.example", find: "It says: I can not find that name." },
      { look: "Ask when the video call began", find: "One hour ago. The pages stopped ten minutes ago." },
    ],
    causes: [
      { name: "A cable is cut", says: "Then the ping to the address would fail as well. It came back." },
      { name: "DNS is not working", says: "Yes! Numbers work but names do not. The call goes on, as it found its address an hour ago." },
      { name: "The laptop is too old", says: "It could open pages an hour ago. It did not get old in ten minutes!" },
      { name: "All the web sites are down", says: "All of them, at the same time? And the ping to the address still works." },
    ],
    cause: 1,
    fixes: [
      { name: "Buy a new laptop", says: "It would ask the same broken phone book." },
      { name: "Type each page's name in big letters", says: "DNS does not care about big or small letters." },
      { name: "Restart the router, then try another DNS server", says: "Yes! The router often hands out the DNS address. A grown-up can set a new one if a restart does not help." },
    ],
    fix: 2,
    learned: "Numbers work but names do not? Then it is DNS.",
    lesson: "explorer-internet/names",
  },
  {
    slug: "free-gems",
    title: "Ten thousand free gems",
    story: "Sam gets a message from a friend in a game. It says: free gems, but only for ten minutes! There is a link. Sam's friend does not talk like that.",
    clues: [
      { look: "Read the link with care", find: "It goes to `free-gems.example`. The real game lives at `stargame.example`." },
      { look: "Ask the friend at school", find: "The friend says: I did not send that! I can not log in to my game any more." },
      { look: "See what the page wants", find: "It asks for Sam's game name and password." },
      { look: "Count the gems", find: "It says ten thousand. That is a lot of gems." },
    ],
    causes: [
      { name: "Someone stole the friend's account", says: "Yes! Now the thief uses it to trick the friend's friends. We trust people we know, and the thief is using that." },
      { name: "The game has a real sale", says: "A real sale would be on the game's own site. It would not need your password on some other page." },
      { name: "The friend is playing a joke", says: "The friend did not send it, and can not log in. This is no joke." },
      { name: "Sam's Wi-Fi is slow", says: "A slow Wi-Fi does not write messages." },
    ],
    cause: 0,
    fixes: [
      { name: "Log in fast, before time is up", says: "Stop! The clock is there to make you rush. Then the thief has your account too." },
      { name: "Do not click, tell a grown-up, and help the friend get help", says: "Yes! The friend can use the game's real help page to get the account back." },
      { name: "Send the link on to more friends", says: "That is just what the thief wants." },
    ],
    fix: 1,
    learned: "A message from a friend may not be from your friend. If it feels odd, ask them some other way.",
    lesson: "explorer-safety/spot-the-trick",
  },
  {
    slug: "two-of-the-same",
    title: "Two of the same",
    story: "The school printer works, then stops, then works again. It began when a teacher set up a new screen in the hall.",
    clues: [
      { look: "Look at the printer's address", find: "It is `192.168.1.50`. A teacher typed it in by hand last year." },
      { look: "Look at the paper tray", find: "It is full. There is lots of ink as well." },
      { look: "Look at the new screen's address", find: "It is `192.168.1.50`. The teacher typed it in this week." },
      { look: "Turn off the new screen", find: "The printer works all day long." },
    ],
    causes: [
      { name: "The printer has no paper", says: "The tray is full. Look at the two addresses." },
      { name: "The screen is too bright", says: "Light does not stop packets." },
      { name: "The printer has a worm", says: "It works well when the screen is off. A worm would not care about that." },
      { name: "Two things have the same address", says: "Yes! When someone asks who has that address, both of them say: me! So some pages go to the screen." },
    ],
    cause: 3,
    fixes: [
      { name: "Give the screen an address of its own", says: "Yes! Let DHCP hand one out, or pick one that is free. Then write it down." },
      { name: "Turn the printer off and on each hour", says: "It may help for a bit. Then the two will clash again." },
      { name: "Move the printer to the hall", says: "It will have the same address there. The clash comes with it." },
    ],
    fix: 0,
    learned: "It works, then stops, then works? Check if two things share one address. And ask what is new!",
    lesson: "explorer-internet/addresses",
  },
  {
    slug: "busy-at-night",
    title: "The camera that never sleeps",
    story: "Ada's home has a new smart camera. Now the internet is slow at night, when all are in bed. Ada looks at the router's log.",
    clues: [
      { look: "See who sends the most packets at 3 am", find: "It is the camera. It sends to a shop's web site, over and over." },
      { look: "Ask what the camera is for", find: "It should only send a picture to Mum's phone." },
      { look: "Look at the camera's password", find: "It is `admin`. No one changed it." },
      { look: "Look at the weather", find: "It is dry, with no wind." },
    ],
    causes: [
      { name: "The camera likes the shop", says: "Cameras do not shop! Who else might be giving it orders?" },
      { name: "Rain got into the cable", says: "It is dry, and the log points at one thing." },
      { name: "The camera has joined a botnet", says: "Yes! Someone got in with the password it came with. Now it helps to flood a shop with packets." },
      { name: "Mum is looking at pictures", says: "Mum is asleep. And the packets go to a shop, not to her phone." },
    ],
    cause: 2,
    fixes: [
      { name: "Turn the camera to face the wall", says: "It can still send packets. A botnet does not need to see." },
      { name: "Unplug it, reset it, set a long new password and update it", says: "Yes! The reset wipes the bad program from most cameras. The new password shuts the door it came in by." },
      { name: "Flood them back", says: "No! That is against the law, and it would hit other people whose things were hacked too." },
    ],
    fix: 1,
    learned: "Know what each thing at home should do. Then you will spot it when it does something else.",
    lesson: "explorer-builders/smart-things",
  },
  {
    slug: "locked-photos",
    title: "The locked photos",
    story: "Grandpa turns on his computer. All his photos have odd names and will not open. A note says: pay us, or lose them for good.",
    clues: [
      { look: "Ask what he did last", find: "He opened a file from an email. It said it was a bill, but he had not bought a thing." },
      { look: "Look in the drawer", find: "There is a disk with a copy of all his photos. He made it last week, and it was not plugged in." },
      { look: "Look at the updates", find: "The last one was a year ago." },
      { look: "Look at the note", find: "It has a clock on it, and it wants money." },
    ],
    causes: [
      { name: "The disk is full", says: "A full disk does not write notes that ask for money." },
      { name: "Ransomware got in with the email", says: "Yes! The bill was a trick. The program locked his files, and now the crooks want money for the key." },
      { name: "The photos are too old", says: "Photos do not go off like milk." },
      { name: "Grandpa forgot how to open them", says: "The names have changed and there is a note. This was not him." },
    ],
    cause: 1,
    fixes: [
      { name: "Pay them fast", says: "They may take the money and give him nothing. And they will know that he pays." },
      { name: "Plug in the backup disk right now", says: "Wait! The bad program is still there. It would lock the backup as well." },
      { name: "Go offline, get help to clean it, then use the backup", says: "Yes! Clean first, then bring the photos back. They should tell the police as well." },
    ],
    fix: 2,
    learned: "A backup that is not plugged in can save the day. But clean the computer before you plug it in.",
    lesson: "explorer-safety/updates-and-backups",
  },
  {
    slug: "cafe-twins",
    title: "The cafe with two Wi-Fis",
    story: "Zoe is in a cafe with her aunt. Her tablet shows two free networks: Cafe Wi-Fi, and Cafe Wi-Fi FREE. One is much stronger.",
    clues: [
      { look: "Ask at the desk", find: "They say: ours is Cafe Wi-Fi. We have only one." },
      { look: "Join the strong one and open the bank page", find: "Zoe's aunt sees a big warning: this page may not be who it says it is." },
      { look: "See where it is strong", find: "It is best next to a table with a laptop and a bag." },
      { look: "Look at the menu", find: "The cake is good here." },
    ],
    causes: [
      { name: "The cafe has a very good router", says: "The cafe says it has just one network, and this is not it." },
      { name: "The bank is shut today", says: "Bank pages do not close for the day. And that would not give this warning." },
      { name: "The tablet needs a charge", says: "A low battery does not make a new network." },
      { name: "Someone set up a fake Wi-Fi", says: "Yes! They hope you will join it. Then all your packets go through their laptop." },
    ],
    cause: 3,
    fixes: [
      { name: "Click past the warning", says: "No! The warning is the padlock doing its job. Past it, the crook could read all that you type." },
      { name: "Leave it, forget that network, and tell the desk", says: "Yes! Use the real one, or mobile data. And do not do bank things on a Wi-Fi you do not know." },
      { name: "Give it a new name", says: "You can not. And the crook would still be there." },
    ],
    fix: 1,
    learned: "Anyone can pick any name for a Wi-Fi. Ask which one is real, and never click past a padlock warning.",
    lesson: "explorer-defenders/sneaky-wifi",
  },
  {
    slug: "new-grades",
    title: "Who changed the grades?",
    story: "A pupil's maths grade went from a C to an A at night. No teacher did it. The head calls you, the school's detective.",
    clues: [
      { look: "Read the log for the login page", find: "At 2 am there were 300 bad tries for Mr Hill in five minutes. Then one worked." },
      { look: "Ask Mr Hill about his password", find: "It is `football1`. He has no second lock." },
      { look: "See who can change grades", find: "All staff can. The cook can as well!" },
      { look: "Look at the firewall", find: "It lets the whole world get to the grades page." },
    ],
    causes: [
      { name: "A robot guessed Mr Hill's password", says: "Yes! 300 tries in five minutes is too fast for a person. The password was weak, so it fell." },
      { name: "The computer made a mistake in maths", says: "Computers are good at sums. And look at what the log says." },
      { name: "Mr Hill did it", says: "He was asleep. And he would not need 300 tries for his own password." },
      { name: "The cook did it", says: "The cook has more keys than a cook needs. But the log shows Mr Hill's name, and 300 bad tries." },
    ],
    cause: 0,
    fixes: [
      { name: "Wipe the log, so no one feels bad", says: "No! The log is your best clue. Keep it safe." },
      { name: "Take away all computers", says: "Then no one could work. We want to make it safe, not shut it down." },
      { name: "New password, a second lock, fewer keys and a tighter firewall", says: "Yes! That is four walls, not one. If one falls, the next one holds. And put the grade back to a C." },
    ],
    fix: 2,
    learned: "Read the log first. Then fix more than one thing, so that one mistake is not enough to get in.",
    lesson: "explorer-defenders/clues-in-the-log",
  },
];
