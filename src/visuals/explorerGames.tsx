"use client";
import { OrderGame } from "./OrderGame";
import { Sequence } from "./Sequence";
import { SortGame } from "./SortGame";
import { Spotter } from "./Spotter";

// The Explorers games that are built from the shared parts: sorting, ordering and spotting.
// Same reading level as the lessons: short sentences and everyday words.

// ---- Mission 1 ----

export const KidNetTruth = () => (
  <SortGame
    prompt="True or false?"
    choices={["True", "False"]}
    items={[
      { name: "Two tablets joined by Wi-Fi are a network.", answer: 0, why: "A network can be tiny. Two things that can share are enough." },
      { name: "The internet is one giant computer.", answer: 1, why: "It is millions of networks joined together. No one computer runs it." },
      { name: "The internet floats up in the clouds.", answer: 1, why: "It runs on real wires, real boxes and real radio waves. Most of it is down on the ground or under the sea." },
      { name: "A doorbell can be on the internet.", answer: 0, why: "Many doorbells, lights and toys can go online now. Each one is a small computer." },
      { name: "The web and the internet are the same thing.", answer: 1, why: "The internet is the roads. The web is just one thing that uses them." },
      { name: "If one part breaks, the whole internet stops.", answer: 1, why: "There are many paths. Messages can go around the broken part." },
    ]}
  />
);

export const KidAddressCheck = () => (
  <SortGame
    prompt="Could this be a real IP address?"
    choices={["Yes, it could", "No way"]}
    items={[
      { name: "192.168.1.5", answer: 0, why: "Four numbers, and none is over 255. This one is used in lots of homes." },
      { name: "10.0.0.256", answer: 1, why: "So close! 256 is one too many. The biggest number you can use is 255." },
      { name: "8.8.8.8", answer: 0, why: "This one is real. It is a name book run by Google. It is easy to keep in your head, too." },
      { name: "172.16.4", answer: 1, why: "There are only three numbers. An address needs four." },
      { name: "cat.sat.on.mat", answer: 1, why: "These are words. This kind of IP address is made of numbers." },
      { name: "255.0.0.1000", answer: 1, why: "1000 is much too big. Stay at 255 or less." },
      { name: "203.0.113.77", answer: 0, why: "Four numbers, all 255 or less. It looks just right." },
    ]}
  />
);

export const KidCarryMatch = () => (
  <SortGame
    prompt="What is the best way to carry it?"
    choices={["Copper cable", "Fibre", "Wi-Fi", "Mobile data"]}
    items={[
      { name: "Send films from one country to the next, under the sea", answer: 1, why: "Fibre goes very far and very fast. Copper would get too weak." },
      { name: "Use a tablet on the sofa", answer: 2, why: "No wire to trip on! Wi-Fi is made for moving around at home." },
      { name: "Join a game console to the box right next to it", answer: 0, why: "It is a short trip and the console does not move. A cable is quick and never drops out." },
      { name: "Look at a map in the middle of the park", answer: 3, why: "You are far from your Wi-Fi. The phone talks to a tall mast." },
      { name: "Join two parts of a city that are 20 km apart", answer: 1, why: "A copper network cable works for about 100 metres. Light in glass goes much further." },
    ]}
  />
);

export const KidPageOrder = () => (
  <OrderGame
    prompt="You tap a link. What happens? Put the steps in order."
    done="That is how every page opens!"
    steps={[
      { name: "You tap the link", why: "Your browser reads the name of the site." },
      { name: "DNS finds the number", why: "The name turns into an IP address." },
      { name: "Your browser says hello", why: "It checks that the server is there and is the real one." },
      { name: "Your browser asks for the page", why: "Please send me this page!" },
      { name: "The server sends packets", why: "The page comes back in small numbered bits." },
      { name: "The page is built", why: "Your browser puts the bits in order and draws it." },
    ]}
  />
);

// ---- Mission 2 ----

export const KidBoxMatch = () => (
  <SortGame
    prompt="Which helper does this job?"
    choices={["Modem", "Router", "Switch", "Access point"]}
    items={[
      { name: "Makes Wi-Fi for your tablet", answer: 3, why: "The access point turns packets into radio waves." },
      { name: "Points each packet to your home or out to the world", answer: 1, why: "The router reads the label and picks the way." },
      { name: "Talks to the line that comes in from the street", answer: 0, why: "The modem changes the signal on the line into one your home can use." },
      { name: "Joins your TV and your console with cables", answer: 2, why: "The holes at the back are a switch. Plug in and you are joined." },
      { name: "Sits in the roof at school and looks like a white disc", answer: 3, why: "Schools use many access points, so there is good Wi-Fi in each room." },
    ]}
  />
);

export const KidDhcpOrder = () => (
  <OrderGame
    prompt="Your tablet joins the Wi-Fi. Who says what? Put it in order."
    done="Your tablet has an address and is ready to go!"
    steps={[
      { name: "Tablet: Hello! I need an address", why: "It does not know who is there, so it shouts to all." },
      { name: "Router: You can have number 20", why: "It picks one that no one is using." },
      { name: "Tablet: Yes please, I will take 20", why: "It says so out loud, so all can hear." },
      { name: "Router: Done! It is yours for one day", why: "It writes it down, so no one else gets the same one." },
    ]}
  />
);

export const KidDoors = () => (
  <SortGame
    prompt="Which door should this packet knock on?"
    choices={["Door 443", "Door 53", "Door 25", "Door 22"]}
    items={[
      { name: "Show me the page about sharks, please", answer: 0, why: "Safe web pages use door 443. This is the one you use most." },
      { name: "What is the number for sharks.example?", answer: 1, why: "That is a question for the name book. DNS listens at door 53." },
      { name: "Here is an email to pass on", answer: 2, why: "Mail servers hand email to each other at door 25." },
      { name: "I am the school's expert. I need to fix this server from home", answer: 3, why: "Experts run a far-off computer through door 22. It must be well locked!" },
      { name: "Send me the next bit of this film", answer: 0, why: "Films on a web page come through door 443 too." },
    ]}
  />
);

export const KidLayerSort = () => (
  <SortGame
    prompt="Which team does this job?"
    choices={["The app", "The packer", "The planner", "The driver"]}
    items={[
      { name: "You type: want to play later?", answer: 0, why: "What you want to say starts in the app at the top." },
      { name: "Cut the message up and number the bits", answer: 1, why: "The packer cuts, numbers and checks." },
      { name: "Write the IP address on the label", answer: 2, why: "The planner knows where it has to go." },
      { name: "Turn it into radio waves", answer: 3, why: "The driver moves it over the next wire or through the air." },
      { name: "Bit 3 got lost. Send it again!", answer: 1, why: "The packer checks that each bit came." },
      { name: "Pick the next hop", answer: 2, why: "Finding the way is the planner's job. Routers work at this level." },
    ]}
  />
);

// ---- Mission 3 ----

export const KidThreeJobs = () => (
  <SortGame
    prompt="Which of the three broke?"
    choices={["Secret", "True", "There"]}
    items={[
      { name: "Your brother reads your diary.", answer: 0, why: "Someone saw it who should not have. It is no longer a secret." },
      { name: "Someone changes your score from 90 to 9.", answer: 1, why: "It is still there, but it is wrong now. It is no longer true." },
      { name: "The game site is down and no one can play.", answer: 2, why: "No one stole a thing. It is just not there when you want it." },
      { name: "Your drawings are gone. The tablet broke.", answer: 2, why: "You need them and they are not there. A backup would have helped." },
      { name: "A friend posts a photo you asked them to keep to themselves.", answer: 0, why: "It was meant for only a few people. Now all can see it." },
      { name: "Someone sends a message as you, from your account.", answer: 1, why: "It says it is from you, but that is not true." },
    ]}
  />
);

export const KidLockSort = () => (
  <SortGame
    prompt="What kind of lock is it?"
    choices={["Something you know", "Something you have", "Something you are"]}
    items={[
      { name: "A password", answer: 0, why: "It lives in your head." },
      { name: "Your finger on the button", answer: 2, why: "It is part of your body." },
      { name: "A code that pops up on mum's phone", answer: 1, why: "It shows that you have the phone with you." },
      { name: "A PIN", answer: 0, why: "It is just a short password made of numbers." },
      { name: "A small key you plug into the computer", answer: 1, why: "You have to hold it in your hand to use it." },
      { name: "Your face", answer: 2, why: "It is part of you. The phone checks that it is really you." },
      { name: "The name of your first pet", answer: 0, why: "You know it. But so might your friends! It is a weak lock." },
    ]}
  />
);

export const KidTrickSpotter = () => (
  <Spotter
    intro="This popped up in a game chat. Six things in it look wrong. Can you find them all?"
    title="Blockville chat"
    found="You found all six! No one will fool you with this one."
    lines={[
      ["From: ", { text: "B1ockville_Staff", bad: "Look close! That is a number 1, not the letter l. Real staff would not need to do that." }],
      [{ text: "Hello player!", bad: "They do not know your name. The same note went to lots of people." }],
      [],
      [{ text: "You have won 10,000 free gems!", bad: "A prize for a thing you never joined? It is bait. If it sounds too good to be true, it is." }],
      [{ text: "We love that you play Blockville.", fine: "This line is just being nice. It does no harm, but it does not prove a thing." }],
      [],
      ["Be quick! ", { text: "You have only 5 minutes.", bad: "Hurry, hurry! They want you to act before you think." }],
      ["Tap here: ", { text: "blockville.free-gems.example", bad: "Read the last two parts. This page is owned by free-gems, not Blockville." }],
      ["Then ", { text: "type in your password", bad: "The real game never asks for your password in a chat. This is what they are after." }, " to get your gems."],
      [],
      [{ text: "Have a nice day!", fine: "Good manners are easy to fake. This part is fine, but it is no proof." }],
    ]}
  />
);

export const KidLinkCheck = () => (
  <SortGame
    prompt="The real game is at blockville.example. Where does this link go?"
    choices={["To the real Blockville", "Somewhere else"]}
    items={[
      { name: "https://blockville.example/play", answer: 0, why: "The part just before the slash is blockville.example. That is the real one." },
      { name: "https://blockville.gem-shop.example/play", answer: 1, why: "The last two parts are gem-shop.example. That is who owns it." },
      { name: "https://help.blockville.example/", answer: 0, why: "help is just a room in the same house. The last two parts are still blockville.example." },
      { name: "https://b1ockville.example/login", answer: 1, why: "Look close! There is a number 1 where the letter l should be." },
      { name: "https://blockville-gifts.example/", answer: 1, why: "A dash is not a dot. blockville-gifts is a whole new name, and anyone could buy it." },
      { name: "https://shop.blockville.example/hats/red", answer: 0, why: "All that comes after the slash is just a page. The owner is still blockville.example." },
      { name: "https://win.example/blockville.example", answer: 1, why: "Sneaky! The real name comes after the slash here. The owner is win.example." },
    ]}
  />
);

export const KidMalwareMatch = () => (
  <SortGame
    prompt="Which nasty program is it?"
    choices={["Virus", "Worm", "Trojan", "Ransomware", "Spyware"]}
    items={[
      { name: "A fun free game that also opens a back door", answer: 2, why: "It looks like a gift, but it hides something bad. Just like the wooden horse." },
      { name: "It crawls from one computer to the next all by itself", answer: 1, why: "A worm needs no help. It looks for holes that no one has fixed." },
      { name: "All your photos are locked. Pay to get them back!", answer: 3, why: "It holds your files and wants a ransom. A backup beats it." },
      { name: "It hides in a file and copies itself when you open it", answer: 0, why: "A virus needs you to open the file, just like a cold needs a sneeze." },
      { name: "It sits still and writes down each key you press", answer: 4, why: "A spy wants to stay hidden. It is after your passwords." },
      { name: "A cheat code app that steals your login", answer: 2, why: "You wanted the cheat, so you let it in. That makes it a Trojan." },
    ]}
  />
);

export const KidHabitMatch = () => (
  <SortGame
    prompt="Which habit would have saved the day?"
    choices={["Update", "Backup", "New password for each site"]}
    items={[
      { name: "A worm got in through a hole that was fixed last month.", answer: 0, why: "The fix was there! An update would have shut the hole." },
      { name: "The laptop fell in a pool, with all the photos on it.", answer: 1, why: "With a spare copy, you only lose the laptop." },
      { name: "One game site was robbed. Now the thief is in your email too.", answer: 2, why: "The same key opened both doors. Use a new one for each site." },
      { name: "Ransomware locked all the homework.", answer: 1, why: "Wipe the computer, put the copy back and carry on." },
      { name: "An old camera has the same hole it had five years ago.", answer: 0, why: "Cameras need updates too. If there are no more updates, it may be time for a new one." },
    ]}
  />
);

export const KidFakeCheck = () => (
  <SortGame
    prompt="What is the smart move?"
    choices={["Stop and check first", "This is fine"]}
    items={[
      { name: "A video shows a film star who gives away free phones.", answer: 0, why: "It may be a deepfake. See if the news says the same. It most likely does not." },
      { name: "Gran calls. She needs money fast and says: tell no one!", answer: 0, why: "A voice can be copied. Hang up and call Gran on her real number. Or ask for the safe word." },
      { name: "Your friend sends a silly photo with cat ears on it.", answer: 1, why: "It is a joke, and it hurts no one. Fakes can be fun when no one is tricked." },
      { name: "A photo says your school is shut. It came from a name you do not know.", answer: 0, why: "Look at the school's own page, or ask a grown-up." },
      { name: "An AI helper tells you a fact for your homework.", answer: 0, why: "It might be right, or it might be made up. Check it in a book or on a site you trust." },
      { name: "Your teacher shows a video about volcanoes in class.", answer: 1, why: "You know who picked it and why. It is still good to ask questions!" },
    ]}
  />
);

export const KidShareSort = () => (
  <SortGame
    prompt="Would you share this online?"
    choices={["Fine to share", "Ask first", "Keep it private"]}
    items={[
      { name: "The best score you got in a game", answer: 0, why: "It is fun, and it tells a stranger nothing about where you are." },
      { name: "Your home address", answer: 2, why: "It tells a stranger just where to find you." },
      { name: "A photo of you and two friends", answer: 1, why: "Ask your grown-up, and ask your friends too. It is their face as well." },
      { name: "Your password, with your best friend", answer: 2, why: "Friends can slip up, or fall out with you. Keep it to you and your parent or carer." },
      { name: "A drawing of a dragon that you made", answer: 0, why: "Great! Just check that your full name is not on it." },
      { name: "A photo of your new school badge", answer: 2, why: "The badge shows which school you go to." },
      { name: "We are off on holiday for two weeks!", answer: 1, why: "It tells people that no one is at home. Share the photos when you get back." },
    ]}
  />
);

export const KidBestMove = () => (
  <SortGame
    prompt="What is the best move?"
    choices={["Tell a grown-up", "Stop, save and block. Then tell", "Say no, and it is over", "Be kind and check on them"]}
    items={[
      { name: "A player calls you names in each game, day after day.", answer: 1, why: "Do not write back. Save a picture of it, block them, and tell a grown-up you trust." },
      { name: "Someone you met online wants to meet you at the park.", answer: 0, why: "Never go. Tell a grown-up right away, even if the person seems very nice." },
      { name: "A child in your class is being picked on in the group chat.", answer: 3, why: "Send them a kind note. You could be the one who helps. You can tell a teacher too." },
      { name: "A friend from school asks if you want to swap a game item. You do not.", answer: 2, why: "This one is no big deal. You can say no to a friend, and that is fine." },
      { name: "You saw something online that made you feel scared.", answer: 0, why: "You did nothing wrong. Talk to a grown-up you trust. It helps a lot." },
      { name: "Someone says they have a photo of you and will post it unless you do what they say.", answer: 0, why: "Do not do what they say. Do not pay. Tell a grown-up now. This is their crime, not your fault." },
    ]}
  />
);

// ---- Mission 4 ----

export const KidPadlockSteps = () => (
  <Sequence
    actors={["You", "Spy", "Friend"]}
    steps={[
      { from: 2, to: 2, label: "Makes a padlock and a key", text: "Your friend makes a padlock and one key. The key stays at home. It never goes on a trip." },
      { from: 2, to: 0, label: "Here is my open padlock", text: "Your friend sends you the padlock, wide open. The spy sees it go by. That is fine! A padlock can not open things." },
      { from: 0, to: 0, label: "Puts the note in a box. Snap!", text: "You put your note in a box and snap the padlock shut. Now not even you can open it." },
      { from: 0, to: 2, label: "One locked box", text: "You send the box. The spy sees it go by, but they have no key. They can not open it." },
      { from: 2, to: 2, label: "Opens it with the key", text: "Your friend uses the key and reads the note. The secret is safe, and no key was ever sent!" },
    ]}
  />
);

export const KidGateGuard = () => (
  <div>
    <div className="mb-5 rounded-lg border-2 border-ink bg-panel p-4">
      <p className="font-bold">Rules for the school gate. Read them from the top.</p>
      <ol className="mt-2 list-decimal space-y-1 pl-6">
        <li>From Badland? Keep it out.</li>
        <li>Wants the school page at door 443? Let it in.</li>
        <li>From a teacher at home, for door 22? Let it in.</li>
        <li>All others: keep it out.</li>
      </ol>
    </div>
    <SortGame
      prompt="You are the guard. What do you do?"
      choices={["Let it in", "Keep it out"]}
      items={[
        { name: "From a parent, for the school page at door 443", answer: 0, why: "Rule 1 does not fit. Rule 2 does. Let it in!" },
        { name: "From Badland, for the school page at door 443", answer: 1, why: "Rule 1 fits first, so you stop there. It does not matter that rule 2 fits too." },
        { name: "From a stranger, for door 22", answer: 1, why: "Rule 3 is only for teachers. So you end up at rule 4: keep it out." },
        { name: "From a teacher at home, for door 22", answer: 0, why: "Rule 3 fits. Let it in." },
        { name: "From a parent, for the printer at door 9100", answer: 1, why: "No one planned for this. The last rule says keep it out." },
        { name: "From a teacher who is in Badland, for door 22", answer: 1, why: "Rule 1 comes first. The guard never gets as far as rule 3. The order of the rules matters!" },
      ]}
    />
  </div>
);

export const KidAttackOrder = () => (
  <OrderGame
    prompt="A thief wants the school's files. Put the steps in order."
    done="Now you know the chain. Break one link and you can stop it!"
    steps={[
      { name: "Look around", why: "They read the school's page and find a teacher's name. Share less, and they find less." },
      { name: "Send a trick email", why: "It looks like it is from the head. A teacher who knows the tricks can stop it here." },
      { name: "Get in", why: "The teacher typed the password. Two-step login would stop it here." },
      { name: "Move from room to room", why: "They hop to other computers. Walls inside the network slow them down." },
      { name: "Take the files", why: "A big file goes out at night. Someone who reads the log can spot it." },
    ]}
  />
);

export const KidPostcardSort = () => (
  <SortGame
    prompt="Someone on the same Wi-Fi is peeking. What do they get?"
    choices={["A postcard they can read", "A locked box"]}
    items={[
      { name: "You log in to a page that starts with https", answer: 1, why: "The s means it is scrambled on the way. They see which site, but not what you type." },
      { name: "You type your name on a page that starts with http", answer: 0, why: "There is no s, so there is no lock. Anyone on the way can read it." },
      { name: "You send a note in a chat app that locks from end to end", answer: 1, why: "Only you and your friend have the keys. Not even the app can read it." },
      { name: "You use a good VPN in a café", answer: 1, why: "Your packets go through a tunnel. People on the Wi-Fi can not see in." },
      { name: "An old toy sends its video with no lock at all", answer: 0, why: "Some cheap toys and cameras do this. Check before you buy one." },
    ]}
  />
);

export const KidLogDetective = () => (
  <Spotter
    mono
    intro="Pine Hill School log. Five parts tell the story of a break-in. Tap what looks wrong."
    title="school.log"
    found="Case closed! You found the whole story."
    lines={[
      ["08:41  ", { text: "miss.green   login ok   from school", fine: "A teacher logs in just before school. That is a normal day." }],
      ["12:05  ", { text: "canteen      lunch list printed", fine: "It is lunch time, and this is the kitchen's job. All fine." }],
      ["15:30  ", { text: "library-pc   update done", fine: "Good! Someone put in the updates." }],
      ["03:10  ", { text: "mr.brown     wrong password x 400", bad: "400 wrong guesses at 3 in the night. No person can do that. It is a program." }],
      ["03:12  ", { text: "mr.brown     login ok   from far away", bad: "One guess worked! And it is not from school or from his home. Someone else is using his name." }],
      ["03:15  ", { text: "mr.brown     made new user: helper2", bad: "They made a spare way in. If Mr Brown changes his password, they can still get back." }],
      ["03:20  ", { text: "helper2      opened all grades", bad: "A brand new user went right for the private files. That is not normal at all." }],
      ["03:31  ", { text: "helper2      sent out 2 GB", bad: "A huge file left the school at night. This is the theft." }],
      ["07:55  ", { text: "caretaker    heating on", fine: "The day begins. Someone has to warm up the school!" }],
    ]}
  />
);

export const KidOkayOrNot = () => (
  <SortGame
    prompt="Is this okay?"
    choices={["Okay", "Not okay"]}
    items={[
      { name: "You try to crack the code in a hacking puzzle game.", answer: 0, why: "It was made for that. The makers said yes to all who play." },
      { name: "You guess your friend's password to prove you can.", answer: 1, why: "They did not say yes. It is not a joke if they did not agree to it." },
      { name: "A company pays you to look for holes and signs a letter that says so.", answer: 0, why: "This is what ethical hackers do. The yes is in writing." },
      { name: "The school Wi-Fi has a weak password. You log in to look around.", answer: 1, why: "A weak lock is still a lock. Tell a teacher about it." },
      { name: "You find a hole in an app by luck and tell the makers.", answer: 0, why: "Well done! You did not poke at it, and now they can fix it." },
      { name: "You send so much junk to a game server that it stops.", answer: 1, why: "That is an attack, and it is against the law in most places. It spoils it for all." },
      { name: "You test the Wi-Fi at home with your dad, who runs it.", answer: 0, why: "He owns it, he said yes, and he is right there with you." },
    ]}
  />
);

// ---- Mission 5 ----

export const KidArpOrder = () => (
  <OrderGame
    prompt="Your tablet wants to print. It knows the address, but not the name tag. Put the steps in order."
    done="The page is on its way to the printer!"
    steps={[
      { name: "Tablet looks in its notes", why: "Do I know this one? No, it is not there." },
      { name: "Tablet calls out to all: who has 192.168.1.50", why: "This goes to every computer near by. It is a broadcast." },
      { name: "Printer says: me, and here is my name tag", why: "All the others keep quiet. The answer goes only to the tablet." },
      { name: "Tablet writes it down", why: "Next time it will not have to ask." },
      { name: "Tablet sends the page", why: "Now the switch can read the tag and hand it to the right hole." },
    ]}
  />
);

export const KidRooms = () => (
  <div>
    <div className="mb-5 rounded-lg border-2 border-ink bg-panel p-4">
      <p className="font-bold">The three rooms, and the router&apos;s rules</p>
      <ul className="mt-2 list-disc space-y-1 pl-6">
        <li>Teachers: laptops and the box with the grades.</li>
        <li>Pupils: tablets and the class printer.</li>
        <li>Guests: phones.</li>
        <li>Rule 1: teachers may use the class printer.</li>
        <li>Rule 2: all rooms may go out to the internet.</li>
        <li>Last rule: no one else may cross from room to room.</li>
      </ul>
    </div>
    <SortGame
      prompt="Will it get there?"
      choices={["Yes, it gets there", "No, the wall stops it"]}
      items={[
        { name: "A pupil's tablet sends a page to the class printer", answer: 0, why: "They are in the same room. They do not even need the router." },
        { name: "A guest's phone tries to open the grades", answer: 1, why: "That is in the teachers' room. No rule lets a guest go in there." },
        { name: "A guest's phone opens a web page", answer: 0, why: "Rule 2 says that all rooms may go out to the internet." },
        { name: "A teacher prints on the class printer", answer: 0, why: "It is in a different room, but rule 1 lets teachers through." },
        { name: "A worm on a pupil's tablet looks for the grades", answer: 1, why: "The wall holds. The worm is stuck in the pupils' room." },
      ]}
    />
  </div>
);

export const KidFrontDesk = () => (
  <div>
    <div className="mb-5 rounded-lg border-2 border-ink bg-panel p-4">
      <p className="font-bold">Your list at the front desk</p>
      <ul className="mt-2 space-y-1 font-mono text-base">
        <li>Number 5001: the tablet asked sharks.example</li>
        <li>Number 5002: the TV asked films.example</li>
        <li>Number 5003: the laptop asked sharks.example</li>
      </ul>
    </div>
    <SortGame
      prompt="Who gets this reply?"
      choices={["The tablet", "The TV", "The laptop", "Throw it away"]}
      items={[
        { name: "From films.example, for number 5002", answer: 1, why: "Number 5002 is the TV. Enjoy the film!" },
        { name: "From sharks.example, for number 5003", answer: 2, why: "Two of them asked the same site. The number tells you it is for the laptop." },
        { name: "From sharks.example, for number 5001", answer: 0, why: "Number 5001 is the tablet." },
        { name: "From stranger.example, for number 7777", answer: 3, why: "No one asked for this. It is not on the list, so out it goes." },
        { name: "From nosy.example, with no number you know", answer: 3, why: "It could be someone who tries every door. The desk does not let it in." },
      ]}
    />
  </div>
);

export const KidSmartSort = () => (
  <SortGame
    prompt="What is the best thing to do?"
    choices={["Fine, plug it in", "Change something first", "Leave it out"]}
    items={[
      { name: "A new camera for the front door. Its password is admin.", answer: 1, why: "Change that password first! It is one of the first that a robot will try." },
      { name: "A smart plug from a known brand. It gets updates and has its own long password.", answer: 0, why: "It has a good lock and its holes get fixed. Put it on the guest Wi-Fi if you can." },
      { name: "A doll with a microphone. The maker is gone, so there are no more updates.", answer: 2, why: "It can hear you, and no one will fix its holes. It is still a nice doll with the power off!" },
      { name: "A camera that your cousin wants to put in your bedroom", answer: 2, why: "No cameras in bedrooms or bathrooms. That rule keeps you safe even if it gets hacked." },
      { name: "A talking speaker for the kitchen that is set to keep all it hears", answer: 1, why: "Ask a grown-up to turn that off in the settings. Then it can help you cook." },
    ]}
  />
);

export const KidKeysSort = () => (
  <SortGame
    prompt="What is the least they need?"
    choices={["Read only", "Read and write", "Run it", "All the keys"]}
    items={[
      { name: "A parent wants to see the lunch menu", answer: 0, why: "They just need to look." },
      { name: "The cook makes a new lunch menu each week", answer: 1, why: "The cook has to change it, so the cook needs to write." },
      { name: "A pupil wants to start the maths game", answer: 2, why: "They need to start it. They do not need to change how it works." },
      { name: "The expert who looks after the server has to fix the system itself", answer: 3, why: "This job needs it. But they should use that login only for big jobs, and not to read email." },
      { name: "A helper app shows the time of the next bus. It asks for all your files.", answer: 0, why: "It should only read the bus times. If an app wants more than its job needs, say no." },
    ]}
  />
);

// ---- Mission 6 ----

export const KidEmailOrder = () => (
  <OrderGame
    prompt="You send an email to ada@post.example. Put the steps in order."
    done="You have mail! That is how each email gets there."
    steps={[
      { name: "You press send", why: "Your app has the letter ready." },
      { name: "Your own mail server takes it", why: "It is like the post box at the end of your road." },
      { name: "Your server asks DNS: where is post.example", why: "It needs the number of Ada's post office." },
      { name: "It hands the email to Ada's mail server", why: "The guard there checks if it is junk." },
      { name: "Ada opens her app and picks it up", why: "It can be a week later. The email just waits." },
    ]}
  />
);

export const KidSearchSort = () => (
  <SortGame
    prompt="Is this a good search?"
    choices={["Yes, great words", "Too few words", "Too many words"]}
    items={[
      { name: "You want to feed a baby hedgehog. You type: what do baby hedgehogs eat", answer: 0, why: "Those are the words that a good page would use." },
      { name: "You want a bike for a child of ten. You type: bike", answer: 1, why: "You will get all the bikes in the world! Add: for a ten year old." },
      { name: "You want to fix slow Wi-Fi. You type: hi so my Wi-Fi was fine but then my brother came home and now it is slow and I am sad", answer: 2, why: "It will do its best. But slow Wi-Fi when two people use it is much better." },
      { name: "You want to know how tall a giraffe is. You type: how tall is a giraffe", answer: 0, why: "Short and clear. You may see the answer with no need to tap." },
      { name: "Your tablet says error 404 on one page. You type: error", answer: 1, why: "There are thousands of errors. Type the number too: error 404." },
    ]}
  />
);

export const KidCookieSort = () => (
  <SortGame
    prompt="What does this cookie do?"
    choices={["It helps you", "It follows you"]}
    items={[
      { name: "It keeps you logged in to your school site", answer: 0, why: "With no cookie, you would have to log in for each page." },
      { name: "An advert firm uses it to see which 50 sites you went to", answer: 1, why: "That is a tracker. You can say no to it." },
      { name: "It knows what is in your shopping basket", answer: 0, why: "If not, your basket would be empty each time you tap." },
      { name: "You look at a tent once. Now all sites show you tents", answer: 1, why: "A tracker told them. It does not know that you have a tent by now!" },
      { name: "It knows that you like the dark colours", answer: 0, why: "It keeps your choice so that you do not have to pick again." },
    ]}
  />
);

export const KidSignalSort = () => (
  <SortGame
    prompt="What is the best way to get online here?"
    choices={["Mast", "Satellite", "Cable"]}
    items={[
      { name: "On a bus in the middle of a town", answer: 0, why: "There are lots of masts in a town. They hand you from one to the next." },
      { name: "On a ship, days away from land", answer: 1, why: "There are no masts at sea. A satellite can see you from above." },
      { name: "A big school with 500 computers", answer: 2, why: "They do not move, and they need a lot of speed. Fibre is best." },
      { name: "A hut on a high mountain, with no road", answer: 1, why: "It would cost too much to lay a cable. The sky is wide open." },
      { name: "A walk in the park with your phone", answer: 0, why: "A phone and a mast are made for this." },
    ]}
  />
);

export const KidCloudSort = () => (
  <SortGame
    prompt="Trouble at the data centre! What saves the day?"
    choices={["Spare power", "Cold air", "A spare copy", "A guard and a lock"]}
    items={[
      { name: "A storm cuts the power to the whole town", answer: 0, why: "Batteries take over at once. Then big engines start up." },
      { name: "It is a hot day, and the computers are hotter still", answer: 1, why: "Big fans and cold pipes keep them cool. If they get too hot, they turn off." },
      { name: "One disk breaks, and it has your photos on it", answer: 2, why: "Disks break each day in there. Your photos are on more than one of them." },
      { name: "A man with no badge tries to walk in", answer: 3, why: "It needs real locks too. If you can touch a computer, you can steal it." },
      { name: "A flood shuts the whole building", answer: 2, why: "Good firms keep a copy in some other town. Then that one takes over." },
    ]}
  />
);

export const KidFairSort = () => (
  <SortGame
    prompt="Is it fair, or is it a trick?"
    choices={["Fair play", "A trick"]}
    items={[
      { name: "Two buttons, the same size: Yes please, and No thanks", answer: 0, why: "It is clear, and you are free to pick." },
      { name: "The only way out is a tiny grey x that you can hardly see", answer: 1, why: "They do not want you to find it. Take your time and look." },
      { name: "It says: No, I do not care about my friends", answer: 1, why: "It wants you to feel bad for saying no. You can still say no!" },
      { name: "The price is there from the start, and it does not change", answer: 0, why: "You know what you will pay. That is how it should be." },
      { name: "It is free to join. In small letters: then 10 coins each week", answer: 1, why: "The big words say free, but the small ones do not. Always read the small ones." },
      { name: "It says: you have played for an hour. Time for a break?", answer: 0, why: "This one is on your side." },
    ]}
  />
);

export const KidJobSort = () => (
  <SortGame
    prompt="Who do you call?"
    choices={["Network engineer", "Help desk", "Security analyst", "Ethical hacker"]}
    items={[
      { name: "A new school needs a plan for all its cables and Wi-Fi", answer: 0, why: "They plan it, draw it and build it." },
      { name: "Mr Hill can not print, and his class starts in five minutes", answer: 1, why: "They stay calm and get him going fast." },
      { name: "The log shows 300 bad logins at 2 am", answer: 2, why: "They know what is odd, and what to do next." },
      { name: "A bank asks: could a thief get in to our app? Please try!", answer: 3, why: "The bank said yes, so it is fine to try. Then they tell the bank what they found." },
      { name: "Two offices need to be joined by a fast link", answer: 0, why: "They pick the right cable and set up the routers." },
    ]}
  />
);

// ---- Mission 7 ----

export const KidSquash = () => (
  <SortGame
    prompt="Can you squash it a lot?"
    choices={["Yes, a lot", "Hardly at all"]}
    items={[
      { name: "A A A A A A A A A A", answer: 0, why: "Just say: 10 A. That is much less to send." },
      { name: "K 7 Q 2 Z 9 B 4 X 1", answer: 1, why: "No two are the same. There is nothing to say in a shorter way." },
      { name: "A picture of a white wall", answer: 0, why: "It is white, white, white, all the way. You can say that in a few words." },
      { name: "A file that is zipped already", answer: 1, why: "All the easy bits are gone. You can not squash it twice." },
      { name: "A song that goes la la la la la la la la", answer: 0, why: "It says the same thing over and over: 8 la." },
      { name: "A secret message in good code", answer: 1, why: "Good code looks like a jumble, so nothing repeats. Squash it first, and then lock it." },
    ]}
  />
);

export const KidChecksum = () => (
  <SortGame
    prompt="Add up the first three numbers. Does the sum fit?"
    choices={["The sum fits", "It broke on the way"]}
    items={[
      { name: "2, 4, 1 and the sum is 7", answer: 0, why: "2 and 4 and 1 make 7. All good!" },
      { name: "5, 5, 3 and the sum is 12", answer: 1, why: "That makes 13. Some of it changed on the way, so bin it and ask again." },
      { name: "6, 0, 3 and the sum is 9", answer: 0, why: "6 and 0 and 3 make 9. It got here in one piece." },
      { name: "1, 8, 8 and the sum is 7", answer: 1, why: "That makes 17. The 1 fell off the sum! The sum can break too." },
      { name: "They sent 1, 2, 3. You got 3, 2, 1 and the sum is 6", answer: 0, why: "Sneaky! The sum fits, but two numbers swapped places. Real checks use harder maths to catch this." },
    ]}
  />
);

export const KidSpeedSort = () => (
  <SortGame
    prompt="Which number do you look at?"
    choices={["Download", "Upload", "Ping"]}
    items={[
      { name: "A film takes ages to start", answer: 0, why: "The film comes to you. That is download." },
      { name: "In the call, they say that your face is a blur", answer: 1, why: "Your face goes out from you. That is upload." },
      { name: "You jump in the game, and it happens a second later", answer: 2, why: "The trip there and back takes too long. That is ping." },
      { name: "It takes an hour to send 40 photos to Gran", answer: 1, why: "The photos leave your home. In many homes, upload is much slower than download." },
      { name: "A big update comes in very slowly", answer: 0, why: "It comes in, so it is download." },
      { name: "The voice in a call comes late, and you both talk at once", answer: 2, why: "The words take too long to get there. That is a high ping." },
    ]}
  />
);

export const KidIncidentOrder = () => (
  <OrderGame
    prompt="A worm is in the school! What do you do? Put the steps in order."
    done="Well done! The school is back, and safer than before."
    steps={[
      { name: "See it and tell the team", why: "A fast call saves the day. No one can help if they do not know." },
      { name: "Take the bad computers off the network", why: "Now the worm can not crawl on." },
      { name: "Find how it got in, and clean it all out", why: "Shut the hole too, or it will come back." },
      { name: "Bring the files back from the backup", why: "Only when all is clean. If not, you lose the good copy too." },
      { name: "Sit down and ask: what can we do better", why: "That is how you turn a bad day into a good lesson." },
    ]}
  />
);

export const KidStoryOrder = () => (
  <OrderGame
    prompt="Which came first? Put the story in order."
    done="You just told the story of the internet, from 1969 to your pocket!"
    steps={[
      { name: "Two computers far apart say LO", why: "That was in 1969." },
      { name: "The first email from one computer to the next", why: "That was in 1971. The man who sent it picked the @ sign." },
      { name: "All the networks agree to speak TCP/IP", why: "That was in 1983. Now they could all join up." },
      { name: "The first web page goes up", why: "That was about 1991. It was a page about the web." },
      { name: "Wi-Fi gets its first set of rules", why: "That was in 1997. No more wires for laptops!" },
      { name: "Phones with big touch screens and apps", why: "They took off from 2007. Now the net is in your pocket." },
    ]}
  />
);

// ---- Added to Missions 6 and 7 ----

export const KidPasskeyOrder = () => (
  <OrderGame
    prompt="You log in with a passkey. Put the steps in order."
    done="You are in, and no secret ever left your tablet!"
    steps={[
      { name: "You tap: log in", why: "The site gets ready to test you." },
      { name: "The site sends a puzzle, a new one each time", why: "An old answer is no use to a thief." },
      { name: "Your tablet checks the name of the site", why: "On a fake site, it stops right here." },
      { name: "You show your finger, your face or your PIN", why: "That stays on the tablet. It just unlocks the key." },
      { name: "The tablet solves the puzzle with its secret key", why: "It sends the answer, not the key." },
      { name: "The site checks the answer and lets you in", why: "It has the open half, so it can tell that the answer is right." },
    ]}
  />
);

export const KidCloseSort = () => (
  <SortGame
    prompt="Which kind of waves would you use?"
    choices={["Tap (a few cm)", "Bluetooth (one room)", "Wi-Fi (the whole home)"]}
    items={[
      { name: "Pay for a snack with a card", answer: 0, why: "You want it to work only when you hold it close. No one can do it from the next street." },
      { name: "Hear a song in headphones with no wire", answer: 1, why: "It is just from your pocket to your ears, and it saves the battery." },
      { name: "See a film on a tablet in bed", answer: 2, why: "A film is big, and the router is a few rooms away." },
      { name: "Open the gate at the train with a card", answer: 0, why: "Tap and go. It must know that you are right there." },
      { name: "Join a game pad to a console on the shelf", answer: 1, why: "It is in the same room, and it sends just a few tiny packets." },
    ]}
  />
);

// ---- Mission 8 ----

export const KidRefereeSort = () => (
  <SortGame
    prompt="Who should be in charge of this?"
    choices={["The server", "Your tablet"]}
    items={[
      { name: "How many coins you have", answer: 0, why: "If your tablet could say, a cheat would have millions." },
      { name: "How loud the music is", answer: 1, why: "It is just for you. It does not change the game for the rest." },
      { name: "If the ball went in the goal", answer: 0, why: "Both teams must see the same thing. The referee has to say." },
      { name: "The colour of your buttons", answer: 1, why: "No one else can see them. Pick what you like!" },
      { name: "How fast you can run", answer: 0, why: "If a tablet could say, one player would fly past all the rest." },
      { name: "Who won", answer: 0, why: "Of course! If not, both players would say: me!" },
    ]}
  />
);

export const KidMetaSort = () => (
  <SortGame
    prompt="Is it in the picture, or is it metadata?"
    choices={["You can see it", "It is metadata"]}
    items={[
      { name: "A rope that hangs from a tree", answer: 0, why: "It is right there in the photo." },
      { name: "It was taken at 4:12 on Sunday", answer: 1, why: "The file knows. The picture does not show it." },
      { name: "The spot on the map where you stood", answer: 1, why: "This is the one to be careful with. It could lead to your home." },
      { name: "Your friend with a muddy face", answer: 0, why: "You can see that very well!" },
      { name: "The kind of phone that took it", answer: 1, why: "The phone writes its name in the file." },
      { name: "The name of your school on your top", answer: 0, why: "This one is in the picture. So look at that before you share, too." },
    ]}
  />
);

export const KidBotSort = () => (
  <SortGame
    prompt="Is it a person or a bot?"
    choices={["Most likely a person", "Most likely a bot"]}
    items={[
      { name: "It tries 200 passwords in one minute", answer: 1, why: "That is more than three each second. No hand can type that fast." },
      { name: "It types the wrong password, waits, and gets it right", answer: 0, why: "We all do that. It is very human!" },
      { name: "It writes the same five star review on 60 pages", answer: 1, why: "Same words, over and over. That is a program." },
      { name: "It is on the site day and night and never stops", answer: 1, why: "People have to sleep. Bots do not." },
      { name: "It reads one page for six minutes and then looks at a photo", answer: 0, why: "Slow and a bit random. That is how people read." },
      { name: "A new account likes 900 posts in an hour", answer: 1, why: "That is one each four seconds, with no break. Someone may have paid for those." },
    ]}
  />
);

export const KidTrapSort = () => (
  <SortGame
    prompt="Is it a good trap?"
    choices={["Good trap", "Bad idea"]}
    items={[
      { name: "A fake file called all-passwords that rings a bell when it is opened", answer: 0, why: "No one needs that file. So the bell means trouble." },
      { name: "The real list of pupils, left open to see who looks", answer: 1, why: "Never use the real thing! If it works, you have lost it." },
      { name: "A fake server that no one at school has to use", answer: 0, why: "Each login on it is odd. That makes the log very easy to read." },
      { name: "A fake file that all the teachers open each day by mistake", answer: 1, why: "Then the bell rings all day, and soon no one looks up." },
      { name: "A trap that breaks the computer of the thief", answer: 1, why: "That is hacking back, and it is against the law. You could hit the wrong person, too." },
      { name: "A fake login that is not used by anyone", answer: 0, why: "If someone tries it, you know that they found your fake note." },
    ]}
  />
);

export const KidWhoRuns = () => (
  <SortGame
    prompt="Who does this job?"
    choices={["Your internet provider", "The name keepers", "The rule writers", "The site owner"]}
    items={[
      { name: "Brings the line to your home", answer: 0, why: "You pay them each month, and they join you to the rest." },
      { name: "Makes sure that no two sites have the same name", answer: 1, why: "A group called ICANN looks after the top of the list of names." },
      { name: "Agrees how all computers should talk", answer: 2, why: "People from all over the world write the rules, and all can read them." },
      { name: "Picks what goes on a web page", answer: 3, why: "It is their page. So if it is wrong, that is who to write to." },
      { name: "Sends someone out to mend the cable in your street", answer: 0, why: "It is their cable. A grown-up can call them." },
    ]}
  />
);
