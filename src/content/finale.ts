import type { PlaceId } from "./story";

// The end of the whole course: every lesson is done, and the city gets its lights back.
// The places come on in this order.
export const FINALE_PLACES: PlaceId[] = ["home", "post", "school", "workshop", "castle", "hospital", "tower", "site", "harbour", "cinema", "clock", "rocket"];

export const finale = {
  // Before the switch is thrown.
  ready: "Agent, you did it! Each lesson fixed one more wire in my city. Now all of them are good. There is just one thing left, and it has to be you. Throw the big switch!",
  waking: "Here it comes. Look at the windows!",
  thanks: "Look at it shine! When you came, the whole city was dark. You read, you tried, and you did not give up. Thank you, agent. This is your city now, too.",
  // While there are still lessons to do.
  locked: "This is where it all ends, agent. When each lesson is done, you come back here and throw the big switch. Then my whole city lights up!",
  certificate: "They know how a message crosses the world. They can build a network, use Linux, and keep people safe online. They ask before they test, and they help others.",
};
