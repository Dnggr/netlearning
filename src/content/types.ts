export type VisualKey =
  | "packet-journey"
  | "hub-vs-switch"
  | "cable-builder"
  | "topology-breaker"
  | "network-scale"
  | "layer-stack"
  | "encapsulation"
  | "layer-depth"
  | "layer-sort"
  | "bit-flipper"
  | "ip-anatomy"
  | "subnet-slicer"
  | "same-network"
  | "ipv6-shortener"
  | "mac-learning"
  | "arp"
  | "vlan"
  | "route-lookup"
  | "nat"
  | "dhcp"
  | "dns"
  | "tcp-handshake"
  | "port-match"
  | "fault-ladder"
  | "terminal"
  | "ticket-dns"
  | "ticket-dhcp"
  | "ticket-gateway"
  | "hierarchy"
  | "design-size"
  | "firewall-zones"
  | "subnet-planner"
  | "standards-match"
  | "defense-cards"
  | "ios-basics"
  | "ios-vlans"
  | "ios-trunk"
  | "ios-stick"
  | "ios-router"
  | "ios-dhcp"
  | "ios-secure"
  | "fault-library"
  | "fault-switching"
  | "fault-routing"
  | "ccna-map"
  | "stp"
  | "etherchannel"
  | "ospf-path"
  | "acl-tester"
  | "security-match"
  | "ccna-checklist"
  | "subnet-trainer"
  | "cli-healthy"
  | "cli-wrong-vlan"
  | "cli-trunk"
  | "cli-errdisabled"
  | "cli-shutdown"
  | "cli-route"
  | "cli-acl"
  | "linux-explore"
  | "linux-service"
  | "linux-dns"
  | "capture-web"
  | "capture-dns"
  | "capture-refused"
  | "capture-timeout"
  | "capture-loss"
  | "filter-match"
  | "linux-match"
  | "cloud-match"
  | "tool-match"
  | "cloud-tiers"
  | "code-json"
  | "code-python"
  | "code-ansible"
  | "template-tests"
  | "template-writeup"
  | "capstone-checklist"
  | "technical-cards"
  | "behavioural-cards"
  | "url-journey"
  // Linux from zero
  | "linux-where"
  | "command-anatomy"
  | "shell-first-steps"
  | "fs-tree"
  | "shell-files"
  | "pipe-builder"
  | "shell-search"
  | "permission-builder"
  | "shell-permissions"
  | "shell-script"
  | "linux-process"
  | "linux-packages"
  | "code-bash"
  | "linux-basics-match"
  // Cybersecurity basics
  | "cia-sort"
  | "defence-layers"
  | "password-lab"
  | "factor-sort"
  | "phish-spotter"
  | "link-check"
  | "malware-match"
  | "cipher-lab"
  | "hash-lab"
  | "tls-handshake"
  | "security-checklist"
  // Attacks and defences
  | "attack-chain"
  | "on-path"
  | "attack-match"
  | "exposure"
  | "server-audit"
  | "shell-firewall"
  | "shell-logs"
  | "incident-order"
  | "security-roles"
  | "shell-shortcuts"
  | "glob-tester"
  | "shell-find"
  | "field-picker"
  | "shell-text"
  | "nano-trainer"
  | "code-bashrc"
  | "shell-environment"
  | "command-line-match"
  | "ssh-order"
  | "shell-ssh"
  | "shell-users"
  | "shell-disk"
  | "cron-builder"
  | "shell-cron"
  | "shell-backup"
  | "admin-match"
  | "script-args"
  | "shell-decisions"
  | "shell-loops"
  | "code-safe-script"
  | "script-safe"
  | "script-health"
  | "scripting-match"
  // Fixing a broken server, website security and a day as a defender
  | "rescue-order"
  | "shell-rescue"
  | "shell-forbidden"
  | "slow-sort"
  | "boot-order"
  | "trust-sort"
  | "query-lab"
  | "escape-lab"
  | "access-lab"
  | "cookie-spotter"
  | "code-review"
  | "web-match"
  | "triage-sort"
  | "shell-hunt"
  | "shell-integrity"
  | "evidence-order"
  | "report-sort"
  | "patch-first"
  // The Explorers path, for ages ten and up
  | "kid-net-truth"
  | "kid-packet-puzzle"
  | "kid-route-finder"
  | "kid-address-check"
  | "kid-name-finder"
  | "kid-carry-match"
  | "kid-page-order"
  | "kid-bit-lamps"
  | "kid-box-match"
  | "kid-dhcp-order"
  | "kid-doors"
  | "kid-lag-lab"
  | "kid-layer-sort"
  | "kid-fix-it"
  | "kid-three-jobs"
  | "kid-password-maker"
  | "kid-lock-sort"
  | "kid-trick-spotter"
  | "kid-link-check"
  | "kid-malware-match"
  | "kid-habit-match"
  | "kid-fake-check"
  | "kid-share-sort"
  | "kid-best-move"
  | "kid-code-breaker"
  | "kid-padlock-steps"
  | "kid-fingerprint"
  | "kid-gate-guard"
  | "kid-attack-order"
  | "kid-bot-flood"
  | "kid-postcard-sort"
  | "kid-log-detective"
  | "kid-okay-or-not"
  | "kid-defend-school"
  | "kid-arp-order"
  | "kid-rooms"
  | "kid-cake-slicer"
  | "kid-front-desk"
  | "kid-smart-sort"
  | "kid-keys-sort"
  | "kid-robot-loop"
  | "kid-library"
  | "kid-email-order"
  | "kid-search-sort"
  | "kid-cookie-sort"
  | "kid-signal-sort"
  | "kid-cloud-sort"
  | "kid-fair-sort"
  | "kid-job-sort"
  | "kid-train-ai"
  | "kid-pixels"
  | "kid-squash"
  | "kid-buffer"
  | "kid-checksum"
  | "kid-speed-sort"
  | "kid-channels"
  | "kid-incident-order"
  | "kid-story-order"
  | "kid-passkey-order"
  | "kid-close-sort"
  | "kid-muddy-code"
  | "kid-referee-sort"
  | "kid-html"
  | "kid-salt"
  | "kid-deleted-disk"
  | "kid-meta-sort"
  | "kid-bot-sort"
  | "kid-trap-sort"
  | "kid-who-runs"
  | "kid-form-sort"
  | "kid-robot-note"
  | "kid-wall-sort"
  | "kid-lockers"
  | "kid-ticket-sort"
  | "kid-find-slip"
  | "kid-spare-sort"
  | "kid-bell-sort";

export type Question = { q: string; options: string[]; answer: number; why: string };

// A plain string is a paragraph. Inside any text, **double stars** mark a key term
// and `backticks` mark something you would type.
export type Block =
  | string
  | { visual: VisualKey }
  | { tip: string }
  | { real: string }
  | { warn: string }
  // A surprising true fact, and something to do away from the screen. Used by the Explorers path.
  | { wow: string }
  | { away: string }
  // What a screen would show: commands and their output, in a fixed-width font.
  | { code: string; title?: string }
  // A two-column table, for example a command and what it does.
  | { rows: [string, string][]; head?: [string, string] };

export type Level = "Beginner" | "Intermediate" | "Advanced";
// junior is the Explorers path. Its lessons are written for a ten-year-old to read alone.
export type TrackId = "junior" | "network" | "linux" | "security";

// tricks: short, practical tips and memory aids for this lesson, shown before the quick check.
// plain: the whole lesson in one or two everyday sentences, shown first. Filled in from plain.ts.
// deeper: the address of a lesson that covers the same idea in full. Every Explorers lesson has one,
// and that fuller lesson links back to the easy version.
export type Lesson = { slug: string; title: string; body: Block[]; check: Question; tricks?: string[]; plain?: string; deeper?: string };

export type Module = {
  slug: string;
  title: string;
  summary: string;
  lessons: Lesson[];
  quiz: Question[];
  tips: string[];
};

// What the menus, progress bars and course lists need to know about the course: everything
// except the lessons' text, so that the text is only ever sent to the page that shows it.
export type OutlineLesson = { slug: string; title: string; minutes: number };
export type OutlineModule = {
  slug: string;
  title: string;
  summary: string;
  number: number;
  label: string; // "Module 6", or "Mission 2" on the Explorers path
  level: Level;
  track: TrackId;
  minutes: number;
  questions: number;
  lessons: OutlineLesson[];
};
