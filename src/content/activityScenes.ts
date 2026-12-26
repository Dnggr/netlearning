// The story around each activity: where it is done, why Ping needs it, and what Ping says once it is done.
// `seconds` puts a clock on a step that needs one: the number of the step, from 1, and how long it runs.
export type ActivityScene = { where: "den" | "yard"; brief: string; done: string; seconds?: [step: number, seconds: number] };

export const activityScenes: Record<string, ActivityScene> = {
  "bead-name": { where: "den", brief: "Agent, I need a name tag that only a robot can read. Can you make one with no letters on it at all?", done: "I read it at once! Wear it, and all the robots will know who you are." },
  "secret-picture": { where: "den", brief: "I found a page full of ones and zeros in the den. I think that it is a picture! Will you draw it for me?", done: "So that is who it was! I will hang it up on the wall." },
  "stop-the-waves": { where: "den", brief: "I want to build a room that no Wi-Fi can get into. What should I make the walls from? Go and test it for me!", done: "Now I know what to build with. You tested one thing at a time, like a real scientist.", seconds: [3, 10] },
  "cup-phone": { where: "yard", brief: "All the phones in the city are down! We need a new line, and all I have is string and two cups.", done: "Hello? Hello! I can hear you! And now I know what a spy can do, too." },
  "crack-it": { where: "den", brief: "This note fell out of a coat at the Watchtower. It must be a secret. Can you crack it before it gets dark?", done: "You cracked it! Quick, get your shoes on. I like cake." },
  "dice-words": { where: "den", brief: "My password is robot. Do not laugh! I need a better one, and I must not pick it on my own.", done: "What a silly story! No one will guess that, and I will not forget it." },
  "catch-the-change": { where: "den", brief: "Someone keeps on changing the numbers in our notes. I want to catch them at it. Will you help me train?", done: "You caught them! Well, most of the time. They are a tricky lot." },
  "hub-or-switch": { where: "yard", brief: "I have two boxes, and I can keep just one. To pick, I have to see them at work. You will be the box!", done: "That was easy to pick! I will keep the one that does not shout.", seconds: [4, 60] },
  "clap-storm": { where: "yard", brief: "A whole school went down, and all that they did was plug in one cable. I want to feel how that can be. Get loud!", done: "My ears! But now I know what a loop is, and how to stop one." },
  "string-gps": { where: "den", brief: "There is treasure on this map, but the X has gone. All I have left is three bits of string. Is that enough?", done: "Three rings, one spot. That is just how a phone finds you!" },
  "be-the-ai": { where: "den", brief: "I want to know how it feels to be taught by pictures. This time, one of you is the robot, and I get to watch!", done: "It is not easy to be a robot, is it? You have to learn from what you are shown." },
  "tablet-drill": { where: "den", brief: "This is a drill, agent! A drill is how you stay calm when it is real. Get all the family. Ready?", done: "All is calm, and you know what to do. I feel much safer now." },
  "rub-it-out": { where: "den", brief: "Someone tore a page out of my pad. It looks blank now. But I think that it still knows something!", done: "It was there the whole time! I will write on top of my secrets from now on." },
  "paper-page": { where: "den", brief: "The city wants a web page, but the power is off. Never mind! We can make one out of paper.", done: "It looks great, and it does not need a plug. You think like a browser now!" },
  "snack-trap": { where: "den", brief: "My snacks keep going missing. I do not even eat! Let us set a trap, and find out who it is.", done: "Now we know. And they were nice about it! Shall we give them a snack?" },
  "bot-or-not": { where: "den", brief: "Some bots say that they are people. I would never do that! Can you tell which one is the bot?", done: "You found it by what it said, and by how it said it. I am a bit scared of you now." },
  "envelope-detective": { where: "den", brief: "A good detective does not have to open a letter. The outside can say a lot! Put on your hat.", done: "You read all that from the outside? Files have an outside too. Now you know what to look for." },
  "late-referee": { where: "yard", brief: "In my game, the ball is never where I see it! I want to find out why. We will need a scarf, and some room.", done: "So the news was just old! It was not me. I knew that I was good at this game." },
};
