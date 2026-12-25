import type { Module } from "./types";

export const module16: Module = {
  slug: "network-automation",
  title: "Network automation",
  summary: "Read JSON, understand a script and a playbook, and see how one person manages hundreds of devices without typing the same thing hundreds of times.",
  lessons: [
    {
      slug: "why-and-json",
      title: "Why automate, and reading JSON",
      body: [
        "Configuring one switch by hand takes ten minutes. Configuring three hundred the same way takes weeks, and somewhere around the fortieth you will mistype a VLAN number and not notice.",
        "**Automation** means describing the work once and letting a program repeat it. It is faster, and above all it is consistent: every device gets exactly the same thing.",
        "You do not need to be a programmer. What employers want from a junior is the ability to **read** the common formats, run an existing script safely, and change small things in it.",
        "The first format is **JSON**. Controllers, cloud platforms and modern network devices all return their data in it. It has only four building blocks: objects in curly brackets, lists in square brackets, names in quotes, and values.",
        { visual: "code-json" },
        "The second is **YAML**, which holds the same kind of data in a form that is easier for people to write. It uses indentation in place of brackets, and a dash for each item in a list. You will see it in the Ansible lesson.",
        {
          real: "The CCNA exam shows a short piece of JSON and asks questions such as \"what type of value is allowed_vlans?\" or \"how many objects are in this list?\" Reading the example above carefully is most of the preparation those questions need.",
        },
      ],
      tricks: [
        "Count brackets to find your way: **{ }** is an object with names, **[ ]** is a list in order. Anything in double quotes is text.",
        "Paste any JSON into a free online formatter, or run it through the command **jq .** on Linux, to indent it properly. Unformatted JSON is unreadable for everyone.",
        "In YAML, indentation is the structure. Use spaces, never tabs, and keep the same number of spaces at each level.",
        "The most common JSON errors are a missing comma between items, an extra comma after the last one, and single quotes where double quotes are required.",
      ],
      check: {
        q: "In JSON, what do square brackets hold?",
        options: ["An object with named values", "A list of values in order", "A comment", "A password"],
        answer: 1,
        why: "Square brackets are a list. Curly brackets are an object made of name and value pairs.",
      },
    },
    {
      slug: "a-first-script",
      title: "A first script",
      body: [
        "The most common language for network automation is **Python**, because it reads almost like English and has free libraries for talking to network devices.",
        "The most useful of those for a beginner is **Netmiko**. It logs in to a device over SSH and sends the same commands you would type. If you can do a job by hand, you can do it with Netmiko.",
        "This script backs up the configuration of three switches. Select each line.",
        { visual: "code-python" },
        "Read it again as a recipe: make a list of devices, ask for the password, then for each device connect, run one command, save the result and disconnect. Nearly every useful first script has this shape.",
        "Start with scripts that only **read**: collect configurations, list software versions, find every port that is down. A read-only script cannot break the network, and it still saves hours.",
        {
          real: "A backup script like this one, run every night, is often the first thing a junior engineer automates. It is also what saves the day when a switch dies and someone asks what its configuration was.",
        },
      ],
      tricks: [
        "Change one small thing in a working script and run it again. Replacing show running-config with show version is a good first edit.",
        "Test on one device before you loop over all of them. Put a single address in the list first.",
        "Never store a password in a script. Ask for it with getpass, or read it from an environment variable.",
        "Install Python, then run **pip install netmiko**. Cisco's free DevNet sandboxes give you real devices to practise against.",
      ],
      check: {
        q: "Why is a script that only runs show commands a good first project?",
        options: ["It runs faster", "It cannot change or break the network", "It needs no password", "It works without Python"],
        answer: 1,
        why: "Reading is safe. You learn the tools and save real time before you ever let a script change a configuration.",
      },
    },
    {
      slug: "ansible",
      title: "Ansible: describe it, do not type it",
      body: [
        "A script says **how** to do something, step by step. **Ansible** takes a different approach: you describe **what** should be true, and it works out the steps.",
        "The description is a YAML file called a **playbook**. A separate **inventory** file lists your devices and sorts them into groups. Ansible connects over SSH, so nothing has to be installed on the switches themselves.",
        "This playbook makes sure a guest VLAN exists on every access switch.",
        { visual: "code-ansible" },
        "Run it once and it creates the VLAN where it is missing. Run it again and it changes nothing, because nothing needs changing. That property, called **idempotence**, is what makes it safe to run a playbook as often as you like.",
        "Ansible can also show what it would change without doing it: add **--check** to the command. Always look at that before a real run.",
        {
          tip: "The same playbook works as documentation. Anyone can open it and read what the standard configuration is supposed to be, which is rarely true of a network that was built by hand over ten years.",
        },
      ],
      tricks: [
        "Run with **--check** first to preview, and **--limit one-switch** to try a single device before the whole group.",
        "Read a playbook from the outside in: which hosts, which tasks, which module, which values.",
        "If a playbook fails on YAML syntax, look at the indentation of the line above the one in the error message.",
        "Script or playbook? A one-off collection of data suits a script. A state that should hold on every device, permanently, suits a playbook.",
      ],
      check: {
        q: "You run the same Ansible playbook twice. What happens on the second run?",
        options: ["Everything is configured a second time", "Nothing changes, because the devices are already in the described state", "The first run is undone", "The playbook fails"],
        answer: 1,
        why: "A playbook describes a state. If the devices already match it, there is nothing to do. This is idempotence.",
      },
    },
    {
      slug: "apis-git-and-safe-habits",
      title: "APIs, Git and working safely",
      body: [
        "Typing commands over SSH is one way for a program to talk to a device. The modern way is an **API**: the device or its controller answers structured requests and returns JSON.",
        "A **REST API** uses the verbs of the web. **GET** reads, **POST** creates, **PUT** or **PATCH** changes, **DELETE** removes. A request goes to a URL that names the thing you want, such as /api/interfaces/GigabitEthernet0-1. The answer comes with a status code: 200 means OK, 401 not logged in, 404 not found.",
        "The second tool is **Git**, which records every version of a set of files. Keep your configurations, scripts and playbooks in it, and you can see who changed what and when, compare any two versions, and go back.",
        "Which tool fits which job?",
        { visual: "tool-match" },
        "Automation repeats your mistakes as faithfully as your good work, and three hundred times faster. A few habits keep it safe: test on one device first, preview before you apply, keep everything in Git, have a way back, and make changes in a maintenance window.",
        {
          real: "In interviews for junior roles, saying \"I wrote a script that backs up my lab switches every night and keeps the files in Git\" puts you ahead of most candidates. It is a small project, and it shows the habit employers are looking for.",
        },
      ],
      tricks: [
        "Status codes at a glance: **2xx** worked, **4xx** your request was wrong, **5xx** the server failed.",
        "Four Git commands cover daily use: **git status**, **git add**, **git commit -m \"what and why\"**, **git log**.",
        "Try an API without writing code: curl with a URL, or a free tool such as Postman, shows the JSON a device returns.",
        "Before any automated change, ask: what is the worst this can do, and how do I undo it? If you cannot answer, do not run it yet.",
      ],
      check: {
        q: "Which HTTP verb would a monitoring program use to read interface statistics from a controller?",
        options: ["GET", "POST", "PUT", "DELETE"],
        answer: 0,
        why: "GET retrieves information and changes nothing. POST creates, PUT changes and DELETE removes.",
      },
    },
  ],
  quiz: [
    { q: "What is the main benefit of network automation?", options: ["It removes the need for networks", "The same change is applied quickly and identically to many devices", "It makes cables faster", "It replaces IP addresses"], answer: 1, why: "Speed matters, but consistency matters more: no device gets a slightly different, mistyped version." },
    { q: "In JSON, how is an object written?", options: ["Inside square brackets, as a list separated by commas", "Inside curly brackets, as name and value pairs", "After a dash", "Inside round brackets"], answer: 1, why: "Curly brackets hold names with their values. Square brackets hold lists." },
    { q: "What does the Netmiko library do?", options: ["Draws network diagrams from the configuration of each device", "Logs in to network devices over SSH and sends commands", "Scans for viruses", "Hands out IP addresses"], answer: 1, why: "It automates exactly what you would type in an SSH session." },
    { q: "What is an Ansible playbook?", options: ["A list of passwords", "A YAML file that describes the state devices should be in", "A Python library", "A type of API"], answer: 1, why: "A playbook lists hosts and tasks. Ansible makes the devices match it." },
    { q: "What does idempotent mean?", options: ["It runs only once, and any later attempt to run it stops with an error", "Running it again changes nothing if the result is already in place", "It needs no login", "It is written in Python"], answer: 1, why: "An idempotent task checks the current state and acts only where it differs from what you described." },
    { q: "Which REST verb creates something new?", options: ["GET", "POST", "DELETE", "HEAD"], answer: 1, why: "POST creates. GET reads, PUT and PATCH change, DELETE removes." },
    { q: "What is Git used for in network work?", options: ["Capturing packets", "Keeping every version of configurations and scripts, with who changed what", "Assigning VLANs", "Encrypting SSH"], answer: 1, why: "Version control gives you history, comparison and a way back." },
    { q: "What is the safest way to try a new automated change?", options: ["Run it on every device at once to save time", "Preview it, then run it on one device and check the result", "Run it on a Friday evening", "Skip the backup, since it is automated"], answer: 1, why: "A mistake in automation is repeated on every device. Testing on one keeps the damage to one." },
  ],
  tips: [
    "Reading comes first: JSON, YAML, a short Python script, a playbook. You can be useful before you can write any of them from scratch.",
    "Start with scripts that only run show commands. They save time and cannot break anything.",
    "Scripts say how. Playbooks say what should be true.",
    "GET reads, POST creates, PUT changes, DELETE removes. 200 is OK, 4xx is your mistake, 5xx is the server's.",
    "Keep configurations and scripts in Git from the first day.",
    "One device first, preview before you apply, and always have a way back.",
  ],
};
