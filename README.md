# NetLearning

Learn networking, Linux and cybersecurity by doing, starting from age ten. Every lesson is short, written in plain words, and has something to try in the page: a diagram to click, a practice terminal, a quick check. Nothing to install and no account; progress is kept in the browser.

## What is inside

| Track | Modules | Covers |
| --- | --- | --- |
| Explorers | 25 to 32 and 36, shown as Missions 1 to 9 | For ages 10 and up: how the internet works, inside the machines, staying safe online, codes and cyber detectives, building your own network, and four bonus missions on email, search, AI, pictures, films, speed, games, web pages and how to guard a web site. Short words and a game in every lesson |
| Networking | 1 to 18 | How networks work, the layers, addressing and subnetting, switching and routing, Wi-Fi, services, troubleshooting, packet captures, a CCNA track and a capstone project |
| Linux | 19, 22, 23, 33, 24 and 14 | The terminal, files and permissions, then command line power tools, running a server (SSH keys, users, disk space, cron, backups), fixing a broken server, shell scripting and Linux networking, practised in a simulated shell |
| Cybersecurity | 20, 21, 34 and 35 | What security protects, passwords and MFA, phishing, malware, encryption, then firewalls, hardening, logs and how attacks unfold, how websites are attacked and defended, and a day as a defender |

Each Explorers mission is a place in a city, and each lesson lights a lamp there. Each case file is a dark room to search, and each activity is a job in Ping's den, one step at a time. The router lab is a control room: 18 places in the city have lost their network, from a loose cable in a house to a bad route in the Guard House, and each lights up again when a ping gets through. Also: a "What should I do today?" page that gives one small job a day, a Start here page, a page for parents and teachers, three printable certificates, a finale where the whole city lights up when every lesson is done, a teacher pack of printable worksheets with an answer key, 74 Case files to solve with hints and a review of the ones missed, a page of printable tips, 18 hands-on activities to print, a Daily five of quick questions, a button that reads lessons aloud, a glossary of over 300 words (tap a dotted word in any lesson to see its meaning), search, module quizzes, a timed test, a router lab and a progress page. Three themes: Daylight, Server room and Terminal. Sound effects, off until you turn them on in the menu.

The security lessons are defensive. Only ever test systems you own or have written permission to test.

## Run it

Needs Node.js 22.18 or later (the tests run TypeScript directly).

```bash
npm install
npm run dev        # http://localhost:3000
```

## Check it

```bash
npm run lint
npx tsc --noEmit
npm test           # shell simulator and content checks (node --test)
npm run build
```

`npm test` also holds the Explorers lessons to a primary school reading level (`src/content/explorer.test.ts`): short sentences, easy words, and a child-level explanation for every new word.

`npm test` checks every module's lessons, quizzes and glossary links, and plays through each practice terminal scenario.

## Where things live

- `src/content/` the lessons, one file per module, plus the glossary, tracks and plain-word summaries. Server only.
- `src/visuals/` the interactive diagrams and labs, loaded one by one as a lesson needs them. `src/visuals/shell/` is the practice terminal engine.
- `src/visuals/explorer.ts` the rules of the Explorers games, tested apart from their drawing in `explorerGames.tsx` and `explorerLabs.tsx`.
- `src/components/` shared page parts. `src/app/` the routes.
- `src/lab/` the router lab: the simulator (`sim.ts`), the 18 jobs (`challenges.ts` and their stories in `jobs.ts`), the room they are done in (`Bench.tsx`) and the saved free build (`saved.ts`).

Built with Next.js (App Router, Cache Components), React and Tailwind CSS.
