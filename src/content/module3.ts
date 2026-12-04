import type { Module } from "./types";

export const module3: Module = {
  slug: "addressing",
  title: "Addressing",
  summary: "Binary, IPv4, subnetting, MAC and IP addresses, and a first look at IPv6.",
  lessons: [
    {
      slug: "binary",
      title: "Counting in binary",
      body: [
        "Computers store everything as **bits**: switches that are either off (0) or on (1). To understand IP addresses you need to read eight bits as a number. That is the only maths in this course.",
        "Each bit has a value, and each value is double the one to its right: 128, 64, 32, 16, 8, 4, 2, 1. A number is the sum of the bits that are switched on.",
        { visual: "bit-flipper" },
        "Eight bits together are called a **byte** or an **octet**. All bits off is 0. All bits on is 128 + 64 + 32 + 16 + 8 + 4 + 2 + 1 = 255. That is why no number in an IP address is ever bigger than 255.",
        {
          tip: "To convert a number to binary, work from the left. Does 128 fit? If yes, switch it on and subtract it. Then try 64, and so on down to 1.",
        },
      ],
      check: {
        q: "What is 11000000 in decimal?",
        options: ["128", "192", "224", "3"],
        answer: 1,
        why: "The two leftmost bits are on: 128 + 64 = 192.",
      },
    },
    {
      slug: "ipv4",
      title: "IPv4 addresses",
      body: [
        "An **IPv4 address** is 32 bits, written as four numbers separated by dots, such as 192.168.1.130. Each number is one octet.",
        "Every address has two parts. The first part names the **network**, like a street name. The rest names the **host**, the device on that network, like a house number. The **subnet mask** says where the split is.",
        "A mask of 255.255.255.0 means the first 24 bits are the network part. The same thing is often written as **/24**. Move the slider and watch the split move.",
        { visual: "ip-anatomy" },
        "Two addresses in every network are reserved. The first one is the **network address**, the name of the network itself. The last one is the **broadcast address**, which means everyone on this network. You cannot give either of them to a device.",
        {
          real: "Home routers almost always use 192.168.0.0/24 or 192.168.1.0/24, with the router at .1. That gives room for 254 devices, which is plenty for a house.",
        },
      ],
      check: {
        q: "In 192.168.1.130 with the mask 255.255.255.0, which part names the network?",
        options: ["192", "192.168", "192.168.1", "130"],
        answer: 2,
        why: "255.255.255.0 covers the first three octets, so 192.168.1 is the network and 130 is the device.",
      },
    },
    {
      slug: "subnetting",
      title: "Subnetting",
      body: [
        "**Subnetting** is cutting one network into several smaller ones. You do it by making the mask longer: every extra bit in the mask cuts each network in half.",
        "Why bother? Smaller networks keep broadcasts contained, let you separate departments or guests, and stop you wasting addresses on a link that only needs two.",
        { visual: "subnet-slicer" },
        "Notice the pattern. Every subnet loses two addresses, one for the network address and one for the broadcast. So a /26 has 64 addresses but room for 62 devices.",
        {
          tip: "The block size trick: subtract the last mask number from 256. For 255.255.255.192 that is 256 - 192 = 64, so the networks start at 0, 64, 128 and 192.",
        },
        {
          real: "The link between two routers needs only two addresses, so engineers use a /30 there: four addresses, two of them usable.",
        },
      ],
      check: {
        q: "How many devices fit in a /26 network?",
        options: ["64", "62", "30", "126"],
        answer: 1,
        why: "A /26 leaves 6 host bits: 2 to the power of 6 is 64 addresses, minus the network and broadcast addresses, which leaves 62.",
      },
    },
    {
      slug: "mac-and-ip",
      title: "MAC addresses, IP addresses and the gateway",
      body: [
        "Every network card has a **MAC address**, 48 bits written as six pairs such as 3C:52:82:1A:9F:04. It is set at the factory and names the card itself. It is only used to deliver frames on the local network.",
        "An **IP address** is assigned by whoever runs the network and says where the device is. Move your laptop to another network and its IP address changes, but its MAC address stays the same.",
        "Before sending anything, a PC asks one question: is the destination in my own network? It answers by applying its own subnet mask to both addresses. Try it, and try changing the mask.",
        { visual: "same-network" },
        "If the answer is no, the PC sends the frame to its **default gateway**: the router's address on the local network. A PC without a gateway can talk to its neighbours and nobody else.",
        "Some address ranges are **private**: 10.0.0.0/8, 172.16.0.0/12 and 192.168.0.0/16. Anyone may use them inside their own network, but they are not routed on the internet.",
        {
          real: "An address starting with 169.254 means the PC asked for an address, nobody answered, and it made one up. It is a sign that something is wrong, never a working setup.",
        },
      ],
      check: {
        q: "A PC has 192.168.1.10 with the mask 255.255.255.0. It wants to reach 192.168.2.10. What does it do?",
        options: [
          "Sends the frame straight to 192.168.2.10",
          "Sends the frame to its default gateway",
          "Broadcasts it to everyone",
          "Gives up at once",
        ],
        answer: 1,
        why: "The third octet differs, so the destination is in another network. The PC hands the packet to its default gateway.",
      },
    },
    {
      slug: "ipv6",
      title: "A first look at IPv6",
      body: [
        "IPv4 has about 4.3 billion addresses, and the world ran out. **IPv6** fixes that with 128-bit addresses: enough to give every grain of sand on Earth its own address many times over.",
        "An IPv6 address is written as eight groups of hexadecimal digits separated by colons. Hexadecimal uses the digits 0 to 9 and then a to f. Because the full form is long, there are two rules for shortening it.",
        { visual: "ipv6-shortener" },
        "The ideas you already know still apply. An address still has a network part and a host part, written with a slash. A normal local network is a /64, so the first half names the network and the second half the device.",
        "With so many addresses there is no need to share one public address between devices, and devices can usually create their own address without a server.",
        {
          tip: "Addresses starting with fe80 are link-local: every IPv6 device gives itself one, and it only works on the local network. Addresses starting with 2 or 3 are public internet addresses.",
        },
      ],
      check: {
        q: "What is the shortest correct way to write 2001:0db8:0000:0000:0000:0000:0000:0001?",
        options: ["2001:db8::1", "2001:db8:1", "2001:0db8::0001", "21:db8::1"],
        answer: 0,
        why: "Drop the leading zeros in each group, then replace the single run of zero groups with a double colon.",
      },
    },
  ],
  quiz: [
    {
      q: "What is the largest number one octet can hold?",
      options: ["128", "254", "255", "256"],
      answer: 2,
      why: "Eight bits all switched on add up to 255.",
    },
    {
      q: "What is 10101000 in decimal?",
      options: ["160", "168", "170", "172"],
      answer: 1,
      why: "128 + 32 + 8 = 168.",
    },
    {
      q: "How many bits are in an IPv4 address?",
      options: ["8", "32", "48", "128"],
      answer: 1,
      why: "Four octets of 8 bits each make 32. A MAC address has 48 bits and an IPv6 address has 128.",
    },
    {
      q: "What is the broadcast address of 192.168.1.0/24?",
      options: ["192.168.1.0", "192.168.1.1", "192.168.1.254", "192.168.1.255"],
      answer: 3,
      why: "The last address in the network, with every host bit switched on, is the broadcast address.",
    },
    {
      q: "Which mask is the same as /26?",
      options: ["255.255.255.0", "255.255.255.128", "255.255.255.192", "255.255.255.224"],
      answer: 2,
      why: "26 bits is 24 plus 2 more. Two bits on in the last octet is 128 + 64 = 192.",
    },
    {
      q: "You cut 192.168.1.0/24 into /26 networks. Which of these is one of the network addresses?",
      options: ["192.168.1.32", "192.168.1.64", "192.168.1.100", "192.168.1.200"],
      answer: 1,
      why: "A /26 has blocks of 64, so the networks start at 0, 64, 128 and 192.",
    },
    {
      q: "Which address is private and cannot be reached directly from the internet?",
      options: ["8.8.8.8", "172.20.5.9", "203.0.113.5", "1.1.1.1"],
      answer: 1,
      why: "172.16.0.0 to 172.31.255.255 is a private range, together with 10.0.0.0/8 and 192.168.0.0/16.",
    },
    {
      q: "A PC shows the address 169.254.12.7. What does that tell you?",
      options: [
        "It has a public address",
        "It got no answer from a DHCP server and gave itself an address",
        "It is using IPv6",
        "It is the default gateway",
      ],
      answer: 1,
      why: "169.254.x.x is a self-assigned address. The PC could not get a real one.",
    },
  ],
  tips: [
    "Memorise the eight place values: 128, 64, 32, 16, 8, 4, 2, 1. Everything in subnetting comes from them.",
    "Mask numbers you will meet: 128, 192, 224, 240, 248, 252, 254, 255. Each one adds the next place value.",
    "Block size is 256 minus the last mask number. Networks start at multiples of the block size.",
    "Devices per network: 2 to the power of the host bits, minus 2. A /24 has 254, a /26 has 62, a /30 has 2.",
    "Private ranges: 10.x.x.x, 172.16 to 172.31, and 192.168.x.x. An address starting 169.254 means DHCP failed.",
    "A PC needs four settings to use the internet: an IP address, a subnet mask, a default gateway and a DNS server.",
  ],
};
