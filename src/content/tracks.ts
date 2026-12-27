import type { Level, TrackId } from "./types";

export type Track = {
  id: TrackId;
  name: string;
  tagline: string;
  intro: string;
  // The colour that stands for this track everywhere: one of the wire-pair colours.
  color: "orange" | "green" | "blue" | "brown";
  groups: { title: string; intro: string; modules: string[] }[];
};

// The Explorers path for young learners, then three subjects that each run from no knowledge
// at all to job skills. A module's number never changes, because lessons refer to each other
// as "module 6".
export const tracks: Track[] = [
  {
    id: "junior",
    name: "Explorers",
    tagline: "Networks and staying safe, for ages 10 and up",
    intro: "Nine missions in short words, with a game in every lesson. Find out how the internet works, spot tricks, crack codes and defend a school. Great for grown-ups who are new to this, too.",
    color: "brown",
    groups: [
      {
        title: "The five missions",
        intro: "Go in order, one lesson at a time. Each one takes about five minutes. If you get stuck, tap a dotted word or press Read it to me.",
        modules: ["explorer-internet", "explorer-machines", "explorer-safety", "explorer-defenders", "explorer-builders"],
      },
      {
        title: "Bonus missions",
        intro: "Email, search, AI, photos, films, games and web sites: the things you use each day. You do not need these for your certificate.",
        modules: ["explorer-world", "explorer-media", "explorer-behind", "explorer-websites"],
      },
    ],
  },
  {
    id: "network",
    name: "Networking",
    tagline: "How data gets from one device to another",
    intro: "Start with a single packet and finish by designing, configuring and repairing a whole office network.",
    color: "orange",
    groups: [
      {
        title: "Foundations",
        intro: "Start here. How networks work, from the cable up to finding faults. No experience needed.",
        modules: ["how-networks-work", "the-layers", "addressing", "switching-and-routing", "services", "troubleshooting"],
      },
      {
        title: "Build and design",
        intro: "Plan a network, configure the equipment, and reason from symptom to fix.",
        modules: ["network-design", "configuring-devices", "cause-effect-solution"],
      },
      {
        title: "Certification",
        intro: "The extra topics and the study plan for the CCNA exam.",
        modules: ["ccna-track"],
      },
      {
        title: "Job skills",
        intro: "The practical skills employers test for: fast subnetting, finding faults on real command lines, reading captures, cloud and automation.",
        modules: ["subnetting-at-speed", "cli-troubleshooting", "packet-captures", "cloud-networking", "network-automation"],
      },
      {
        title: "Get hired",
        intro: "Build a project you can show, and prepare for the interview.",
        modules: ["capstone-project", "getting-hired"],
      },
    ],
  },
  {
    id: "linux",
    name: "Linux",
    tagline: "The system behind most servers, clouds and security tools",
    intro: "Learn the command line from the very first command, in a practice terminal that runs in your browser. Nothing you type here can break anything.",
    color: "green",
    groups: [
      {
        title: "Foundations",
        intro: "Start here. The terminal, files, permissions, services and your first script, from the very first command.",
        modules: ["linux-basics"],
      },
      {
        title: "Everyday Linux",
        intro: "Work quickly at the command line, then look after a real server: keys, accounts, disks, scheduled jobs and backups. When it breaks, find out why and fix it.",
        modules: ["linux-command-line", "linux-admin", "linux-rescue"],
      },
      {
        title: "Networking and automation",
        intro: "Linux networking uses the troubleshooting method from the networking path. Shell scripting turns everything in this path into tools of your own.",
        modules: ["linux-networking", "shell-scripting"],
      },
    ],
  },
  {
    id: "security",
    name: "Cybersecurity",
    tagline: "How attacks work, and how to stop them",
    intro: "Protect yourself first, then a network: passwords, phishing, malware and encryption, followed by the attacks defenders see and the logs that reveal them.",
    color: "blue",
    groups: [
      {
        title: "Cybersecurity",
        intro: "Cybersecurity basics needs no background at all. Attacks and defences uses what you learn in the Linux and networking paths.",
        modules: ["security-basics", "network-defence"],
      },
      {
        title: "Websites and the defender's day",
        intro: "See how websites are broken and how they are protected, in safe labs. Then spend a day in a defender's chair, from the first alarm to the report.",
        modules: ["web-security", "security-operations"],
      },
    ],
  },
];

// Beginner: needs nothing. Intermediate: needs the foundations of its path. Advanced: needs most of the path.
export const levels: Record<string, Level> = {
  "how-networks-work": "Beginner",
  "the-layers": "Beginner",
  "addressing": "Beginner",
  "switching-and-routing": "Beginner",
  "services": "Beginner",
  "troubleshooting": "Beginner",
  "network-design": "Intermediate",
  "configuring-devices": "Intermediate",
  "cause-effect-solution": "Intermediate",
  "ccna-track": "Advanced",
  "subnetting-at-speed": "Intermediate",
  "cli-troubleshooting": "Advanced",
  "packet-captures": "Intermediate",
  "linux-networking": "Intermediate",
  "cloud-networking": "Intermediate",
  "network-automation": "Intermediate",
  "capstone-project": "Advanced",
  "getting-hired": "Intermediate",
  "linux-basics": "Beginner",
  "linux-command-line": "Intermediate",
  "linux-admin": "Intermediate",
  "shell-scripting": "Advanced",
  "security-basics": "Beginner",
  "network-defence": "Intermediate",
  "linux-rescue": "Intermediate",
  "web-security": "Intermediate",
  "security-operations": "Intermediate",
  "explorer-internet": "Beginner",
  "explorer-machines": "Beginner",
  "explorer-safety": "Beginner",
  "explorer-defenders": "Beginner",
  "explorer-builders": "Beginner",
  "explorer-world": "Beginner",
  "explorer-media": "Beginner",
  "explorer-behind": "Beginner",
  "explorer-websites": "Beginner",
};

export const trackOf = (slug: string) => tracks.find((t) => t.groups.some((g) => g.modules.includes(slug)));

// What a learner should have finished before a module. The level says it for most modules.
// These say so themselves, because the level alone would not be clear enough.
const before: Record<string, string> = {
  "explorer-internet": "Nothing at all! If you can read this, you are ready.",
  "explorer-machines": "Mission 1 helps, but you can jump right in.",
  "explorer-safety": "Nothing at all. You can do this mission first if you like.",
  "explorer-defenders": "The first three missions. This one uses what you found out there.",
  "explorer-builders": "Missions 1 and 2. This one puts what you know to work.",
  "explorer-world": "Mission 1. The rest helps, too.",
  "explorer-media": "Missions 1 and 2. The rest helps, too.",
  "explorer-behind": "Missions 1 to 4. The rest helps, too.",
  "explorer-websites": "Missions 1 to 4. Mission 8 helps, too.",
  "linux-networking": "Linux from zero. The networking foundations (modules 1 to 6) explain the ideas that these commands show you.",
  "network-defence": "Cybersecurity basics. The later lessons also use the Linux command line and the networking foundations.",
  "linux-command-line": "Linux from zero.",
  "linux-admin": "Linux from zero. Command line power tools helps, but is not required.",
  "linux-rescue": "Linux from zero. Running a Linux server helps, but is not required.",
  "web-security": "Cybersecurity basics. You do not need to know how to write code.",
  "security-operations": "Attacks and defences, and Linux from zero for the practice terminals.",
  "shell-scripting": "Linux from zero and Command line power tools. The last lessons also use cron from Running a Linux server.",
};

// What a module is called in menus. The Explorers path counts its own missions from 1.
export function labelOf(slug: string, number: number) {
  const mission = tracks[0].groups.flatMap((group) => group.modules).indexOf(slug);
  return mission < 0 ? `Module ${number}` : `Mission ${mission + 1}`;
}

// The same word inside a sentence: "the mission quiz", "the module quiz".
export const kindOf = (slug: string) => (labelOf(slug, 0).startsWith("Mission") ? "mission" : "module");

const byLevel: Record<Level, string> = {
  Beginner: "Nothing at all. This module starts from zero.",
  Intermediate: "The beginner modules of this subject.",
  Advanced: "Most of the modules that come before it in this subject.",
};

export const needs = (slug: string) => before[slug] ?? byLevel[levels[slug] ?? "Beginner"];
