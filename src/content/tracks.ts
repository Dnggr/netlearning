import type { Level, TrackId } from "./types";

export type Track = {
  id: TrackId;
  name: string;
  tagline: string;
  intro: string;
  // The colour that stands for this track everywhere: one of the wire-pair colours.
  color: "orange" | "green" | "blue";
  groups: { title: string; intro: string; modules: string[] }[];
};

// Three subjects, each a path from no knowledge at all to job skills. A module's
// number never changes, because lessons refer to each other as "module 6".
export const tracks: Track[] = [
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
        title: "Linux",
        intro: "Begin with Linux from zero. Linux networking builds on it, and on the troubleshooting method from the networking path.",
        modules: ["linux-basics", "linux-networking"],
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
  "security-basics": "Beginner",
  "network-defence": "Intermediate",
};

export const trackOf = (slug: string) => tracks.find((t) => t.groups.some((g) => g.modules.includes(slug)));

// What a learner should have finished before a module. The level says it for most modules.
// The two below lean on another subject as well, so they say so themselves.
const before: Record<string, string> = {
  "linux-networking": "Linux from zero. The networking foundations (modules 1 to 6) explain the ideas that these commands show you.",
  "network-defence": "Cybersecurity basics. The later lessons also use the Linux command line and the networking foundations.",
};

const byLevel: Record<Level, string> = {
  Beginner: "Nothing at all. This module starts from zero.",
  Intermediate: "The beginner modules of this subject.",
  Advanced: "Most of the modules that come before it in this subject.",
};

export const needs = (slug: string) => before[slug] ?? byLevel[levels[slug] ?? "Beginner"];
