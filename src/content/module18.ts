import type { Module } from "./types";

export const module18: Module = {
  slug: "getting-hired",
  title: "Getting hired",
  summary: "The entry-level roles, the questions interviewers really ask with strong answers to each, and how to show proof when you have no experience yet.",
  lessons: [
    {
      slug: "the-roles",
      title: "The jobs and what they want",
      body: [
        "Hardly anyone starts as a network engineer. People start in a role that touches the network every day, and move across. Knowing the usual entry points tells you what to practise.",
        "**IT support or help desk.** You fix users' problems: no internet, no printer, no VPN. Most of the work is the troubleshooting ladder from module 6. This is the most common first job, and networking knowledge is what gets you noticed and promoted out of it.",
        "**NOC technician.** A network operations centre watches the network around the clock. You see an alarm, check the device, work through a written procedure and pass on what you cannot fix. It is shift work, and you see more real faults in a month than most people see in a year.",
        "**Junior network administrator or field technician.** You configure switch ports and VLANs, patch cables, replace equipment and keep the documentation in order, under a senior engineer.",
        "Across all three, employers look for the same things in a beginner: a **method** for troubleshooting, a **solid grip on the basics** such as subnetting, DNS, DHCP and VLANs, **clear communication** with people who are not technical, and **evidence that you practise** in your own time.",
        "Certificates open the door. The usual ones at this level are CompTIA Network+ and the Cisco CCNA. They get your CV past the first filter. They do not replace being able to do the work in front of someone.",
        {
          real: "Read ten job adverts for the role you want in your own area, and list the skills that appear in most of them. That list, not anyone's general advice, is your study plan.",
        },
      ],
      tricks: [
        "Apply when you meet about **60%** of an advert's requirements. The list describes an ideal candidate that rarely exists.",
        "Search job sites for \"NOC\", \"network technician\", \"IT support\" and \"service desk\", not only for \"network engineer\".",
        "A help desk job is a way in, not a detour. Volunteer for every network ticket, and after a year you have real experience to point at.",
        "Keep a simple spreadsheet of where you applied, when, and what happened. Following up after a week is normal and often works.",
      ],
      check: {
        q: "What do employers value most in an entry-level candidate?",
        options: ["Knowing every command by heart", "A troubleshooting method, solid basics and proof of practice", "Ten years of experience", "Owning expensive equipment"],
        answer: 1,
        why: "Nobody expects a beginner to know everything. They expect a reliable way of working and evidence that you learn.",
      },
    },
    {
      slug: "technical-questions",
      title: "The technical questions",
      body: [
        "Technical interviews for junior roles draw on a small pool of questions. You have met the material for all of them in this course. What is left is saying it clearly, out loud, in about a minute.",
        "The best-known question of all is \"what happens when you type a web address and press Enter?\" It is popular because the answer touches every layer. Step through it until you can tell it as one story.",
        { visual: "url-journey" },
        "A good spoken answer has a shape: **one sentence that answers the question, then the steps in order, then one consequence or example**. Stop there. If they want more depth they will ask, and you will have shown that you can be brief.",
        "These are the questions that come up most. Answer each one out loud before you open it, then compare.",
        { visual: "technical-cards" },
        "You will also be asked to subnet on the spot, and to troubleshoot a scenario aloud. Module 11 and module 12 are your practice for those.",
        {
          tip: "When you get a scenario question, ask one or two clarifying questions before answering: \"is it one user or everyone?\" Real troubleshooting starts that way, and interviewers are listening for it.",
        },
      ],
      tricks: [
        "Practise answers **out loud**, not in your head. Explaining to a friend, or to your phone's voice recorder, exposes the parts you only half know.",
        "Use the layers as a skeleton when you blank: physical, addresses, routing, transport, application. Walk up them and the answer assembles itself.",
        "If you do not know, say what you do know that is nearby, then how you would find out. Never bluff: the next question will expose it.",
        "Draw while you talk if there is a whiteboard. A quick sketch of PC, switch, router and server makes any explanation clearer.",
      ],
      check: {
        q: "What is the best structure for a spoken technical answer?",
        options: ["Everything you know about the topic, as fast as possible", "A direct answer, the steps in order, then one example or consequence", "A question back to the interviewer", "A definition read from memory"],
        answer: 1,
        why: "Answer first, then support it, then stop. It is clear, and it leaves room for the interviewer to ask for more.",
      },
    },
    {
      slug: "telling-your-story",
      title: "Scenario and behaviour questions",
      body: [
        "The second kind of question is not about facts. \"Tell me about a time when...\" and \"what would you do if...\" test how you work, how you treat people and how you handle pressure.",
        "A reliable structure for these is **STAR**. **Situation**: where you were and what the problem was. **Task**: what you needed to achieve. **Action**: what you did, step by step, and why. **Result**: what happened, and what you learned.",
        "You do not need paid experience to have stories. A fault you chased in your capstone project, a home network you fixed for a relative, a lab that would not work for two evenings: all of these are real troubleshooting, and you can tell them honestly as what they are.",
        "Prepare your answers to these before any interview.",
        { visual: "behavioural-cards" },
        "For troubleshooting stories, use the four words from module 9 inside the Action and Result: the **effect** you saw, how you found the **cause**, the **solution**, and the **prevention**. It is the structure working engineers use in incident reports, and it sounds like experience.",
        {
          real: "Interviewers often decide on attitude. Someone who says \"I did not know, so I read the documentation, tried it in a lab and wrote down what I found\" gets hired ahead of someone who knows slightly more and cannot explain how they learn.",
        },
      ],
      tricks: [
        "Prepare **five stories** in advance: a hard problem, a mistake, a disagreement, something you learned quickly, something you are proud of. Most questions can be answered with one of them.",
        "Spend most of the answer on **Action**. Say \"I\", not \"we\", so that it is clear what you personally did.",
        "Keep each story under two minutes. Time yourself once.",
        "End a story about a mistake with what you changed afterwards. The lesson is the point of the question.",
      ],
      check: {
        q: "In the STAR structure, which part should take up most of your answer?",
        options: ["Situation", "Task", "Action", "Result"],
        answer: 2,
        why: "The interviewer wants to know what you did and why. Situation and task are only the setting, and the result closes the story.",
      },
    },
    {
      slug: "proof-without-experience",
      title: "Proof without experience",
      body: [
        "The standard problem is that entry-level jobs ask for experience. The way through is to replace experience with **proof**: things an employer can open, read and ask you about.",
        "**A project.** The capstone in module 17 is exactly this. One finished, documented project is worth more than a list of courses.",
        "**A home lab.** Packet Tracer costs nothing. An old PC running a free virtual machine gives you Linux. A second-hand managed switch costs little. Describe what you built, not what you own.",
        "**A certificate in progress.** \"Studying for the CCNA, exam booked for June\" on a CV shows direction and a deadline.",
        "**Written evidence.** A short write-up of a fault you solved, with the commands and outputs, shows how you think. Three of those in a repository is a portfolio.",
        "On the CV, write what you did and what it achieved, not what you were responsible for. \"Configured VLANs, trunks and inter-VLAN routing for a six-VLAN design and verified it with a 10-step test plan\" is strong. \"Familiar with networking\" says nothing.",
        "And tailor it. If an advert mentions VLANs, DHCP and Wireshark, those words belong in your CV wherever they are true. Many companies filter applications by keyword before a person reads them.",
        {
          real: "Other routes in are worth as much as applications: volunteer to run the network for a local charity, school or club, ask a small business owner you know whether you can document their network, and talk to people who already work in IT. Many junior jobs are filled by someone who was recommended.",
        },
      ],
      tricks: [
        "Put a **Projects** section above Education on your CV when you have no work experience. It is the first thing a technical reader looks for.",
        "Start each bullet with a verb in the past tense: designed, built, configured, diagnosed, documented, automated.",
        "One page is enough for a first CV. Link to the repository for the detail.",
        "Before an interview, reread your own CV and prepare to be asked about every single line. Anything you cannot explain should come off.",
      ],
      check: {
        q: "Which CV line is strongest for someone with no job experience?",
        options: [
          "Passionate about networking",
          "Familiar with routers and switches",
          "Designed, built and tested a six-VLAN office network in Packet Tracer, with a documented failover test",
          "Fast learner and team player",
        ],
        answer: 2,
        why: "It names something specific that was done and can be checked. The others are claims that anyone can make.",
      },
    },
  ],
  quiz: [
    { q: "Which is a common first job on the way to network engineering?", options: ["Chief technology officer", "IT support or help desk", "Network architect", "Security auditor"], answer: 1, why: "Most people start in support or a NOC and move across as they prove their networking skills." },
    { q: "What does a NOC technician mainly do?", options: ["Designs new networks and chooses the equipment that goes in them", "Watches the network, responds to alarms and follows procedures", "Sells equipment", "Writes the company website"], answer: 1, why: "A network operations centre monitors the network continuously and handles or escalates faults." },
    { q: "What do the letters STAR stand for?", options: ["Switch, Trunk, Access, Router", "Situation, Task, Action, Result", "Start, Test, Apply, Review", "Scope, Time, Answer, Reason"], answer: 1, why: "It is a structure for answering questions about things you have done." },
    { q: "An interviewer asks something you do not know. What is the best response?", options: ["Guess confidently", "Say you do not know, share what you know that is related, and explain how you would find out", "Change the subject", "Stay silent"], answer: 1, why: "Honesty plus a way of finding out is exactly what the job needs. A bluff is usually exposed by the next question." },
    { q: "In 'what happens when you type a web address', which step comes first?", options: ["The TCP handshake", "The DNS lookup", "The HTTP request", "The TLS handshake"], answer: 1, why: "Nothing can be sent to the server until the name has been turned into an address." },
    { q: "What replaces work experience on a beginner's CV?", options: ["A longer list of hobbies, to show that you are well rounded", "Proof: a documented project, a lab, written fault reports", "A larger font", "A photo"], answer: 1, why: "An employer can open a project and ask about it. That is evidence, which adjectives are not." },
    { q: "Why should a CV be adjusted for each advert?", options: ["To make it longer", "Because many companies filter by the skills named in the advert before a person reads it", "It should never be changed", "To hide gaps"], answer: 1, why: "Use the advert's own words wherever they are honestly true of you." },
    { q: "What should you do when the interviewer asks whether you have any questions?", options: ["Say no", "Ask two or three prepared questions about the network, the team and the role", "Ask only about holidays", "Ask them to repeat the interview"], answer: 1, why: "Good questions show that you care about the work and have thought about the job." },
  ],
  tips: [
    "Read ten local job adverts and let the skills they repeat set your study plan.",
    "Answer out loud: a direct answer, the steps, one example, then stop.",
    "Prepare five STAR stories. Lab and project stories count.",
    "Effect, cause, solution, prevention makes any troubleshooting story sound like experience.",
    "Never bluff. Say what you know and how you would find out the rest.",
    "A finished, documented project and a booked exam date are the two strongest lines on a first CV.",
  ],
};
