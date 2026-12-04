import type { Module } from "./types";

export const module11: Module = {
  slug: "subnetting-at-speed",
  title: "Subnetting at speed",
  summary: "The one skill almost every networking interview tests. Learn a method that works in your head, then drill it until it takes seconds.",
  lessons: [
    {
      slug: "the-magic-number",
      title: "The magic number method",
      body: [
        "Module 3 showed what a subnet is. This module is about speed. In an interview you are given something like 172.16.37.200/21 and asked for the network and the broadcast. You have about a minute and no calculator.",
        "You do not need binary for this. You need one number, sometimes called the **magic number** or the **block size**.",
        "**Step 1. Find the interesting octet.** It is the one where the mask is neither 255 nor 0. A /8 to /16 prefix works in the second octet, /17 to /24 in the third, /25 to /30 in the fourth.",
        "**Step 2. Find the block size.** Take the mask value in that octet away from 256. For /26 the mask is 255.255.255.192, so the block size is 256 minus 192, which is **64**.",
        "**Step 3. Count in blocks.** Networks start at every multiple of the block size: 0, 64, 128, 192. Find the block your address falls in. For 192.168.1.130/26, the value 130 lies between 128 and 192, so the network is **192.168.1.128**.",
        "**Step 4. Everything else follows.** The next network starts at 192, so the broadcast is one below it: **192.168.1.191**. The first host is the network plus one, **.129**. The last host is the broadcast minus one, **.190**.",
        "Try it with the slicer. Pick a prefix and check that the blocks start where the method says.",
        { visual: "subnet-slicer" },
        "When the interesting octet is not the last one, every octet after it is 0 for the network and 255 for the broadcast. For 172.16.37.200/21: the mask is 255.255.248.0, the block size is 8 in the third octet, and 37 falls in the block starting at 32. Network **172.16.32.0**, next network 172.16.40.0, broadcast **172.16.39.255**.",
        {
          real: "Interviewers ask this to see how you think under pressure. Say each step out loud. A candidate who talks through the method and slips on the arithmetic does better than one who silently produces a number.",
        },
      ],
      tricks: [
        "Learn the eight mask values as a chant: **128, 192, 224, 240, 248, 252, 254, 255**. Their block sizes run the other way: 128, 64, 32, 16, 8, 4, 2, 1.",
        "Block size is always **256 minus the mask octet**. You never need to convert anything to binary.",
        "For big block sizes, jump in known steps: with block size 16, the starts are 0, 16, 32, 48, 64, 80, 96, 112, 128... Use 128 as a landmark and count from there.",
        "Check yourself: a network address is always a multiple of the block size, and a broadcast address is always odd in the interesting octet.",
      ],
      check: {
        q: "What is the network address of 10.5.77.9/20?",
        options: ["10.5.64.0", "10.5.72.0", "10.5.77.0", "10.5.0.0"],
        answer: 0,
        why: "/20 is 255.255.240.0, so the block size is 16 in the third octet. The blocks start at 0, 16, 32, 48, 64, 80. The value 77 falls in the block starting at 64.",
      },
    },
    {
      slug: "hosts-and-masks",
      title: "Hosts, masks and choosing a prefix",
      body: [
        "The other half of subnetting questions goes the opposite way: \"I need a subnet for 50 devices. Which prefix?\"",
        "Each prefix leaves a number of host bits, and the number of addresses doubles with every bit. Two addresses in each subnet are not usable: the network address and the broadcast address.",
        "The table worth knowing by heart is short. **/30** has 2 usable hosts. **/29** has 6. **/28** has 14. **/27** has 30. **/26** has 62. **/25** has 126. **/24** has 254. Each step is double plus two.",
        "To choose a prefix, find the smallest row that fits. 50 devices need a /26, which holds 62. Do not forget the gateway: it takes one of those addresses too.",
        "For larger networks keep doubling: **/23** is 510, **/22** is 1,022, **/21** is 2,046, **/20** is 4,094, **/16** is 65,534.",
        "A /30 has exactly two hosts, which makes it the standard choice for a link between two routers. On modern equipment a **/31** is also allowed for such links, with no network or broadcast address at all.",
        "The reverse question also comes up: \"How many /27 subnets fit in a /24?\" Each step in the prefix doubles the count. From /24 to /27 is three steps, so two times two times two: **8 subnets**.",
        {
          tip: "In real designs do not pick the tightest fit. A subnet that is full on day one means renumbering later. Many teams give every user VLAN a /24 because it is easy to read and has room to grow.",
        },
      ],
      tricks: [
        "Memorise the powers of two up to 1024: **2, 4, 8, 16, 32, 64, 128, 256, 512, 1024**. Usable hosts are always one of these minus 2.",
        "The block size in the last octet is the total number of addresses in the subnet. A /27 has block size 32, so 32 addresses and 30 hosts. One number gives you both answers.",
        "Counting subnets: each extra prefix bit doubles the number. /24 into /26 is two bits, so 4 subnets. /24 into /28 is four bits, so 16.",
        "If a question says \"at least 100 hosts\", the answer is the first prefix that fits, /25. If it says \"at least 100 subnets\", count up the other way: 128 subnets need 7 extra bits.",
      ],
      check: {
        q: "You need a subnet for 100 devices plus a gateway. Which is the smallest prefix that fits?",
        options: ["/26", "/25", "/24", "/27"],
        answer: 1,
        why: "A /26 has 62 usable addresses, which is too few. A /25 has 126, which fits 101.",
      },
    },
    {
      slug: "the-drill",
      title: "The drill",
      body: [
        "Knowing the method is not the skill. The skill is doing it fast, and speed only comes from repetition.",
        "The trainer below never runs out of questions. Each wrong answer shows the full working, written the way you would think it through. Start with the warm-up level until you can do ten in a row, then move up.",
        { visual: "subnet-trainer" },
        "A good target for interviews and for the CCNA is **any question in under a minute, ten in a row**. Most people get there in one to two weeks of ten minutes a day.",
        "Come back to this page daily. Your best streak is saved in this browser.",
        {
          real: "This is the one topic where an interviewer can tell within thirty seconds whether you have practised. People who subnet quickly are assumed to be solid on the rest, fairly or not.",
        },
      ],
      tricks: [
        "Ten minutes every day beats two hours once a week. Speed is a habit, so put it next to something you already do daily.",
        "When you get one wrong, redo that same question out loud before moving on. The mistake is nearly always in the same step each time, and you need to find which.",
        "Write the block-size table on paper from memory at the start of each session until you no longer need to.",
        "In the real exam you get a whiteboard. Write the mask chant and the host table on it in the first minute, before you read a single question.",
      ],
      check: {
        q: "What is the broadcast address of 192.168.4.70/27?",
        options: ["192.168.4.95", "192.168.4.127", "192.168.4.79", "192.168.4.255"],
        answer: 0,
        why: "/27 has a block size of 32. The blocks start at 0, 32, 64, 96. The value 70 is in the block starting at 64, the next block starts at 96, so the broadcast is 95.",
      },
    },
  ],
  quiz: [
    { q: "What is the block size of a /28 network?", options: ["8", "16", "32", "64"], answer: 1, why: "/28 is 255.255.255.240, and 256 minus 240 is 16." },
    { q: "How many usable hosts does a /29 have?", options: ["2", "6", "8", "14"], answer: 1, why: "A /29 has 8 addresses. Take away the network and broadcast addresses and 6 are left." },
    { q: "What is the network address of 192.168.10.200/26?", options: ["192.168.10.128", "192.168.10.192", "192.168.10.200", "192.168.10.0"], answer: 1, why: "The block size is 64, so blocks start at 0, 64, 128, 192. The value 200 is in the block starting at 192." },
    { q: "Which subnet mask is a /22?", options: ["255.255.248.0", "255.255.252.0", "255.255.254.0", "255.255.240.0"], answer: 1, why: "/22 leaves 6 mask bits in the third octet: 128, 192, 224, 240, 248, 252." },
    { q: "How many /26 subnets fit into one /24?", options: ["2", "4", "6", "8"], answer: 1, why: "Two extra prefix bits double the count twice: 4 subnets of 64 addresses each." },
    { q: "Which prefix is the usual choice for a link between two routers?", options: ["/24", "/28", "/30", "/16"], answer: 2, why: "A /30 has exactly two usable addresses, one for each end of the link." },
    { q: "What is the broadcast address of 172.16.37.200/21?", options: ["172.16.37.255", "172.16.39.255", "172.16.40.255", "172.16.47.255"], answer: 1, why: "The block size is 8 in the third octet. 37 is in the block starting at 32, the next starts at 40, so the broadcast is 172.16.39.255." },
    { q: "Are 10.1.1.70 and 10.1.1.130 in the same /26 network?", options: ["Yes, both are in 10.1.1.64", "No, they are in 10.1.1.64 and 10.1.1.128", "Yes, both are in 10.1.1.0", "It cannot be worked out"], answer: 1, why: "With a block size of 64, the value 70 is in the block starting at 64 and 130 is in the block starting at 128." },
  ],
  tips: [
    "Block size is 256 minus the mask value in the interesting octet.",
    "Mask values: 128, 192, 224, 240, 248, 252, 254, 255. Usable hosts from /30 upwards: 2, 6, 14, 30, 62, 126, 254.",
    "Network is the start of the block. Broadcast is one below the start of the next block. Hosts are everything in between.",
    "Say the method out loud in an interview. The working matters more than the speed.",
    "Ten minutes of drill a day for two weeks gets most people under a minute per question.",
  ],
};
