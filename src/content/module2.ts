import type { Module } from "./types";

export const module2: Module = {
  slug: "the-layers",
  title: "The layers",
  summary: "The OSI and TCP/IP models, how data gets wrapped for the trip, and how to use layers to find a fault.",
  lessons: [
    {
      slug: "why-layers",
      title: "Why layers?",
      body: [
        "Getting a web page from a server to your screen involves radio signals, cables, addresses, routes, error checking and the page itself. That is too much for one piece of software, so the work is split into **layers**. Each layer has one job and hands its result to the next one.",
        "Because the jobs are separate, you can change one layer without touching the others. Your browser works the same on Wi-Fi and on a cable, because the browser lives at the top and the cable at the bottom.",
        "The **OSI model** describes seven layers. The **TCP/IP model** is what the internet actually runs on, and it groups the same work into four. Select a layer to see what it does.",
        { visual: "layer-stack" },
        {
          tip: "To remember the OSI layers from 1 to 7: Please Do Not Throw Sausage Pizza Away (Physical, Data link, Network, Transport, Session, Presentation, Application).",
        },
      ],
      check: {
        q: "Which layer uses IP addresses to choose a path between networks?",
        options: ["Physical (1)", "Data link (2)", "Network (3)", "Application (7)"],
        answer: 2,
        why: "The network layer handles IP addressing and routing. Routers work at this layer.",
      },
    },
    {
      slug: "encapsulation",
      title: "Encapsulation",
      body: [
        "On the way down the layers, each one wraps the data in its own **header**: a small block of information that the same layer on the other side will read. This wrapping is called **encapsulation**.",
        "It works like posting a letter inside an envelope, inside a courier bag, inside a truck. Each wrapper is opened by whoever it was meant for.",
        "Step through a message leaving your computer and arriving at a server.",
        { visual: "encapsulation" },
        "The wrapped data has a different name at each layer: a **segment** at the transport layer, a **packet** at the network layer, a **frame** at the data link layer, and **bits** on the wire.",
        {
          tip: "People use \"packet\" loosely for all of these. In an exam, use the exact name for the layer you are talking about.",
        },
      ],
      check: {
        q: "What is the wrapped data called at the network layer?",
        options: ["Frame", "Segment", "Packet", "Bit"],
        answer: 2,
        why: "Transport layer: segment. Network layer: packet. Data link layer: frame. Physical layer: bits.",
      },
    },
    {
      slug: "who-reads-what",
      title: "Who reads what",
      body: [
        "Not every device opens every wrapper. A switch reads only the frame header. A router opens the frame and reads the packet inside. Only the two ends read all the way up to the data.",
        "This explains one of the most useful facts in networking. Select each stop on the path and watch the addresses.",
        { visual: "layer-depth" },
        "The **IP addresses** stay the same for the whole trip: they name the two ends. The **MAC addresses** change at every router: they only name the next stop on the current cable.",
        {
          real: "This is why a plain switch cannot connect two different IP networks. It never looks at IP addresses, so it cannot decide where another network is. You need a router for that.",
        },
      ],
      check: {
        q: "A packet passes through a router. Which addresses are different on the other side?",
        options: [
          "The source and destination IP addresses",
          "The source and destination MAC addresses",
          "Both the IP and the MAC addresses",
          "Nothing changes",
        ],
        answer: 1,
        why: "The router removes the old frame and builds a new one for the next link, with new MAC addresses. The IP addresses stay the same end to end.",
      },
    },
    {
      slug: "thinking-in-layers",
      title: "Thinking in layers",
      body: [
        "Layers are also the best tool for finding faults. Each layer depends on the ones below it, so check from the bottom up. There is no point testing a website if the cable is unplugged.",
        "A simple routine: is there a link light (layer 1)? Does the device have a sensible IP address, and can it reach the router (layers 2 and 3)? Can it reach an outside address? Only then look at the app.",
        "To use that routine you need to know which layer each thing belongs to. Practise here.",
        { visual: "layer-sort" },
        {
          real: "\"The internet is down\" might be an unplugged cable (layer 1), a wrong IP address (layer 3), or one website having a bad day (layer 7). Asking \"what still works?\" tells you which layer to look at.",
        },
      ],
      check: {
        q: "A PC shows \"network cable unplugged\". Which layer do you check first?",
        options: ["Physical", "Network", "Transport", "Application"],
        answer: 0,
        why: "The message is about the cable itself, which is the physical layer. Nothing above it can work until that is fixed.",
      },
    },
  ],
  quiz: [
    {
      q: "How many layers does the OSI model have?",
      options: ["Four", "Five", "Seven", "Eight"],
      answer: 2,
      why: "OSI has seven layers. The TCP/IP model groups the same work into four.",
    },
    {
      q: "Which layer do switches and MAC addresses belong to?",
      options: ["Physical", "Data link", "Network", "Transport"],
      answer: 1,
      why: "The data link layer delivers frames between neighbours on the same link, using MAC addresses.",
    },
    {
      q: "TCP and UDP work at which layer?",
      options: ["Network", "Transport", "Session", "Application"],
      answer: 1,
      why: "The transport layer carries data between programs, using port numbers. TCP is reliable, UDP is fast and simple.",
    },
    {
      q: "What is the correct order as data goes down the layers?",
      options: [
        "Data, packet, segment, frame, bits",
        "Data, segment, packet, frame, bits",
        "Data, frame, packet, segment, bits",
        "Bits, frame, packet, segment, data",
      ],
      answer: 1,
      why: "Transport makes a segment, network wraps it into a packet, data link wraps that into a frame, and the physical layer sends bits.",
    },
    {
      q: "The top three OSI layers map to which single TCP/IP layer?",
      options: ["Application", "Transport", "Internet", "Network access"],
      answer: 0,
      why: "TCP/IP folds application, presentation and session into one application layer.",
    },
    {
      q: "A router reads up to which layer to forward a packet?",
      options: ["Layer 1", "Layer 2", "Layer 3", "Layer 7"],
      answer: 2,
      why: "A router opens the frame and reads the destination IP address, which is layer 3.",
    },
    {
      q: "Your PC sends a packet to a server on another network. Which MAC address does it put as the destination?",
      options: ["The server's MAC address", "Its own MAC address", "The MAC address of its router", "No MAC address is needed"],
      answer: 2,
      why: "MAC addresses only work on the local link. To leave the network, the frame is addressed to the router, while the packet inside keeps the server's IP address.",
    },
    {
      q: "You can reach a server by its IP address, but the web page will not load. Where do you look?",
      options: ["The cable", "The switch", "The router's routes", "The application: the web server or browser"],
      answer: 3,
      why: "Reaching the address proves layers 1 to 3 work. What is left is the upper layers, so check the web service itself.",
    },
  ],
  tips: [
    "Layers 1 to 7: Please Do Not Throw Sausage Pizza Away.",
    "Data names from the top down: Data, Segment, Packet, Frame, Bits. \"Don't Some People Fear Birthdays?\"",
    "Match each device to its layer: cables and hubs are layer 1, switches are layer 2, routers are layer 3.",
    "IP addresses say who the two ends are. MAC addresses say who the next stop is. If you remember only one thing from this module, keep that.",
    "Troubleshoot from the bottom up. A successful ping proves layers 1 to 3, so if ping works and the app does not, look higher.",
  ],
};
