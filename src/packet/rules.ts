// What each command is for, and what stops working without it. `where` is the port or the section in
// short form (G0/1), and `peer` is what the activity plugs in there.
export type Place = { dev: string; where: string; peer: string };
type Rule = [RegExp, string | ((m: RegExpExecArray, p: Place) => string), string | ((m: RegExpExecArray, p: Place) => string)];

const on = (p: Place) => (p.where ? ` on ${p.where}` : "");

const rules: Rule[] = [
  [/^hostname /, "device name", (_, p) => `Traffic still flows, but every prompt, log and backup shows the wrong name. Someone will change the wrong device one day. On ${p.dev} it also has to be set before SSH keys can be made.`],
  [/^no shutdown$/, (_, p) => `${p.where} switched on`, (_, p) => `The port is off, so nothing passes through it. ${p.peer} loses its path through ${p.dev}, and every route or gateway on this port goes away too.`],
  [/^shutdown$/, (_, p) => `${p.where} switched off`, () => "Anyone who plugs into a spare socket gets on the network. Nothing stops working, which is why nobody notices."],
  [/^ip address dhcp$/, (_, p) => `address from the provider${on(p)}`, (_, p) => `${p.dev} has no address on the outside, so it has no way out. NAT and the default route fail with it.`],
  [/^ip address (\S+) (\S+)$/, (_, p) => `address${on(p)}`, (m, p) => {
    if (/^Loopback/.test(p.where)) return `Whoever uses ${m[1]} to reach or recognise ${p.dev} gets no answer: monitoring, other routers, or the ping in this activity.`;
    if (/^Tunnel/.test(p.where)) return "The two ends of the tunnel are not in the same network, so nothing private gets through it.";
    if (/^VLAN/.test(p.where) && !/^MLS/.test(p.dev)) return `Nobody can reach ${p.dev} itself for remote login, logging or monitoring. The PCs behind it keep working.`;
    if (/^(R|ISP|MLS)\d/.test(p.peer) && !p.where.includes(".")) return `${p.dev} and ${p.peer} are no longer in the same network on this link. Static routes that point here, and routing neighbours, fail with it.`;
    return `Devices that use ${m[1]} as their gateway or next hop lose it. They still reach their own network, but nothing beyond ${p.dev}.`;
  }],
  [/^ipv6 unicast-routing$/, "IPv6 routing", (_, p) => `${p.dev} has IPv6 addresses but does not pass packets between networks, and PCs get no router advertisement, so they never set up an address by themselves.`],
  [/^ipv6 address (\S+)/, (_, p) => `IPv6 address${on(p)}`, () => `Hosts on this link get the wrong prefix or none at all, and IPv6 routes that point here fail.`],
  [/^ipv6 route ::\/0/, "IPv6 default route", (_, p) => `${p.dev} drops every IPv6 packet for a network that it does not know.`],
  [/^ipv6 route (\S+)/, (m) => `IPv6 route to ${m[1].toUpperCase()}`, (m, p) => `${p.dev} drops traffic for ${m[1].toUpperCase()}. A ping fails even when only the way back is missing.`],
  [/^ip route 0\.0\.0\.0 0\.0\.0\.0 \S+ (\d+)$/, "backup default route", (m) => `Without the ${m[1]} at the end it is not a backup: both routes are used at once. With no route at all, the site goes offline when the main line fails.`],
  [/^ip route 0\.0\.0\.0 0\.0\.0\.0/, "default route", (_, p) => `${p.dev} drops every packet for a network that it does not know. All sites and the internet beyond it are out of reach, though local pings still work.`],
  [/^ip route (\S+) \S+ \S+ (\d+)$/, (m) => `backup route to ${m[1]}`, (m) => `The number ${m[2]} keeps this route asleep until the main one fails. Without it both are used at once, and with no backup a single cut takes the site down.`],
  [/^ip route (\S+)/, (m) => `route to ${m[1]}`, (m, p) => `${p.dev} drops traffic for ${m[1]}. Pings in both directions fail, as a reply has to find its way home too.`],
  [/^ip routing$/, "routing between VLANs", (_, p) => `${p.dev} acts as a plain switch. Each VLAN works on its own, but none can reach another, even with every gateway address right.`],
  [/^ip default-gateway (\S+)/, "gateway of the switch itself", (_, p) => `PCs are not affected. But ${p.dev} can not answer anyone outside its own network, so remote login and logging from other networks fail.`],
  [/^switchport mode access$/, (_, p) => `access mode${on(p)}`, () => "The port may turn into a trunk by itself. A PC there could then see every VLAN, and port security refuses to start."],
  [/^switchport mode trunk$/, (_, p) => `trunk${on(p)}`, (_, p) => `Only one VLAN crosses to ${p.peer}. Users in all the other VLANs lose their gateway and everyone on the other side.`],
  [/^switchport access vlan (\d+)/, (m, p) => `VLAN ${m[1]}${on(p)}`, (m, p) => `${p.peer} sits in the wrong VLAN. It can not reach its gateway or the rest of VLAN ${m[1]}, and with DHCP it gets an address from the wrong network.`],
  [/^switchport voice vlan (\d+)/, "voice VLAN", (m) => `Phones land in the data VLAN: no address from the VLAN ${m[1]} pool, no call quality, and calls share a network with the PCs.`],
  [/^switchport trunk encapsulation/, (_, p) => `trunk tagging type${on(p)}`, () => "A layer 3 switch refuses `switchport mode trunk` until the tagging is set to 802.1Q, so the trunk fails with it."],
  [/^switchport trunk native vlan (\d+)/, (m, p) => `native VLAN ${m[1]}${on(p)}`, () => "When the two ends differ, untagged frames jump from one VLAN to the other. Spanning tree can block the link, and the log fills with mismatch warnings."],
  [/^switchport trunk allowed vlan (\S+)/, (_, p) => `VLANs allowed on the trunk${on(p)}`, () => "A VLAN missing from the list is cut off at this link: its users lose their gateway while everyone else is fine. An extra VLAN goes where it should not."],
  [/^switchport nonegotiate$/, (_, p) => `no trunk negotiation${on(p)}`, () => "The port still answers trunk requests, so an attacker's laptop can ask to become a trunk and see every VLAN."],
  [/^switchport port-security$/, (_, p) => `port security${on(p)}`, () => "None of the other port security lines do anything until this one is there. The settings look right and protect nothing."],
  [/^switchport port-security maximum/, (_, p) => `number of devices allowed${on(p)}`, () => "Too low, and a real device is locked out. Too high, and someone can add a hub or a rogue access point."],
  [/^switchport port-security violation (\S+)/, (_, p) => `reaction to a strange device${on(p)}`, (m) => (m[1] === "shutdown" ? "The port should shut when a stranger plugs in. Otherwise the visitor is dropped but free to keep trying." : "With the default, one wrong device shuts the port, and somebody has to come and switch it on by hand.")],
  [/^switchport port-security mac-address sticky/, (_, p) => `learned addresses are kept${on(p)}`, () => "The switch forgets which device belongs here after a restart, so the first one to plug in becomes the trusted one."],
  [/^spanning-tree portfast$/, (_, p) => `fast start${on(p)}`, () => "The port waits about 30 seconds before it passes traffic. A PC that starts quickly gives up on DHCP and ends with a 169.254 address."],
  [/^spanning-tree bpduguard enable$/, (_, p) => `BPDU guard${on(p)}`, () => "A switch plugged in under a desk joins spanning tree. It can become root, slow everyone down, or make a loop."],
  [/^spanning-tree mode/, "spanning tree type", () => "After a cable fails, the old type needs up to 50 seconds to recover. Users see a full outage where they should see a blink."],
  [/^spanning-tree vlan (\d+) priority (\d+)/, (m) => `spanning tree priority for VLAN ${m[1]}`, (_, p) => `The oldest switch may win the election and become root. Traffic then takes the long way round, over the slowest links, instead of through ${p.dev} as planned.`],
  [/^channel-group (\d+) mode (\S+)/, (_, p) => `link bundle${on(p)}`, (_, p) => `The cables to ${p.peer} stay separate, so spanning tree blocks all but one. You lose the extra speed, and a bundle made at one end only can shut the ports.`],
  [/^channel-protocol/, "bundle protocol", () => "The two ends may speak different bundle protocols, and then no bundle forms."],
  [/^encapsulation dot1q (\d+) native/, (_, p) => `native VLAN${on(p)}`, () => "Untagged frames from the switch are put in the wrong VLAN or dropped."],
  [/^encapsulation dot1q (\d+)/, (m, p) => `VLAN ${m[1]} on ${p.where}`, (m, p) => `${p.dev} can not take an address on this sub-interface until it has a VLAN. All of VLAN ${m[1]} loses its gateway.`],
  [/^encapsulation ppp$/, (_, p) => `PPP${on(p)}`, (_, p) => `Both ends must speak the same language. With PPP at one end only, the link to ${p.peer} shows "line protocol is down" and every route over it is lost.`],
  [/^ppp authentication chap/, (_, p) => `CHAP login${on(p)}`, () => "The link comes up with no proof of who is at the other end."],
  [/^clock rate/, (_, p) => `clock${on(p)}`, (_, p) => `The DCE end has to set the pace. Without it the serial link to ${p.peer} never comes up.`],
  [/^router-id/, "router ID", () => "The ID is taken from an address and can change after a restart. Neighbours drop and come back, and two routers with the same ID never become neighbours."],
  [/^network (\S+) (\S+) area (\d+)/, (m) => `${m[1]} in area ${m[3]}`, (m, p) => `Interfaces in ${m[1]} take no part in OSPF. ${p.dev} finds no neighbour there and tells nobody about that network, so the other sites can not reach it. A wrong area number does the same.`],
  [/^network (\S+) (255\.\S+)$/, "network of the pool", () => "The pool does not match the network that asks, so clients there get no address and end with 169.254."],
  [/^network (\S+)/, (m) => `network ${m[1]} in the routing protocol`, (m, p) => `${p.dev} does not tell the others about ${m[1]} and finds no neighbour there, so the other sites have no route to it.`],
  [/^passive-interface/, (m) => `passive port ${m.input.split(" ").pop()}`, () => "Routing messages go out to the PCs. It wastes bandwidth, and somebody could plug in a router there and send false routes."],
  [/^default-information originate/, "sharing the default route", (_, p) => `Only ${p.dev} knows the way to the internet. The other routers have no default route, so their users are offline while everything inside works.`],
  [/^ip ospf cost/, (_, p) => `OSPF cost${on(p)}`, () => "OSPF picks the other path. Everything still works, but traffic uses the slow or paid line."],
  [/^ip ospf priority/, (_, p) => `OSPF priority${on(p)}`, () => "Another router may be chosen as the designated router, which is hard to see and hard to undo without a restart."],
  [/^version 2$/, "RIP version 2", () => "Version 1 sends no masks. Networks cut into smaller pieces are then learned wrongly or not at all."],
  [/^no auto-summary$/, "no automatic summary", () => "The router announces the whole class network. Two sites that both own a piece of 10.0.0.0 then draw each other's traffic."],
  [/^standby \d+ ip (\S+)/, (_, p) => `shared gateway address${on(p)}`, (m) => `Hosts use ${m[1]} as their gateway. If the two routers disagree on it, there is no backup: when one router dies, its users go down with it.`],
  [/^standby \d+ priority/, (_, p) => `gateway priority${on(p)}`, () => "The wrong router may do the work. Traffic goes over the backup line although the main one is healthy."],
  [/^standby \d+ preempt/, (_, p) => `taking the lead back${on(p)}`, () => "After a repair the main router stays in standby, and traffic stays on the backup until someone notices."],
  [/^tunnel source/, "start of the tunnel", () => "The tunnel has no address to send from, so it stays down and private traffic between the sites stops."],
  [/^tunnel destination/, "end of the tunnel", () => "Packets for the other site go to the wrong place. The tunnel can look up at this end and still carry nothing back."],
  [/^ip helper-address (\S+)/, (_, p) => `DHCP relay${on(p)}`, (m) => `A DHCP request is a broadcast and stops at the router. Without the relay it never reaches ${m[1]}, and every client on this network gets a 169.254 address.`],
  [/^ip dhcp excluded-address/, "addresses kept out of DHCP", () => "The pool may hand a client the address of the gateway or a server. Two devices then share one address, and the whole network drops in and out."],
  [/^default-router (\S+)/, "gateway given out by DHCP", () => "Clients get an address but no way out, or the wrong one. They reach their neighbours and nothing else."],
  [/^dns-server (\S+)/, "DNS server given out by DHCP", () => "Clients can ping an address but open no name. Users will say \"the internet is down\" when only names are."],
  [/^domain-name/, "domain given out by DHCP", () => "Short names do not work on the clients. Full names still do."],
  [/^ip nat inside$/, (_, p) => `inside of NAT${on(p)}`, () => "The router does not translate traffic from this side. Private addresses go out as they are, and the provider drops them."],
  [/^ip nat outside$/, (_, p) => `outside of NAT${on(p)}`, () => "With no outside port nothing is translated at all, so every user is offline although routing looks right."],
  [/^ip nat inside source static tcp/, "opened port", () => "People on the internet can not open this service. Users inside notice nothing, so the first to complain is a customer."],
  [/^ip nat inside source static/, "fixed public address", () => "The server has no address that the internet can reach, and its own traffic goes out as somebody else."],
  [/^ip nat inside source list/, "address sharing", (m) => (/overload/.test(m.input) ? "Private users get no public address, so nobody can open the internet. If only `overload` is missing, the first user or two get out and everyone else fails." : "Inside users get no public address, so nobody can open the internet.")],
  [/^ip nat pool/, "public addresses for NAT", () => "The router has no address to give out, so translation fails for everyone who uses this pool."],
  [/^ip access-group (\S+) (in|out)/, (m, p) => `access list ${m[1]} ${m[2]}${on(p)}`, () => "A list that is not on a port does nothing: everything is still allowed. On the wrong port, or in the wrong direction, it can block people who should pass."],
  [/^access-class (\S+) in/, (_, p) => `who may log in${on(p)}`, () => "Anyone who can reach the device can try passwords on it, from any network."],
  [/^enable secret/, "admin password", (_, p) => `Anyone at the console can change everything. By remote login, ${p.dev} refuses to enter admin mode at all when no password is set.`],
  [/^service password-encryption/, "hidden passwords", () => "Line passwords can be read straight out of a backup, or over a shoulder."],
  [/^username (\S+)/, (m) => `user ${m[1]}`, () => "`login local` looks for this user. With no user there, everybody is locked out of remote login, and maybe of the console too."],
  [/^password/, (_, p) => `password${on(p)}`, () => "With `login` and no password, the device refuses every connection and says \"password required, but none set\"."],
  [/^login local/, (_, p) => `login by user name${on(p)}`, () => "The device does not ask for a user name. SSH needs one, so SSH logins fail."],
  [/^login block-for/, "limit on wrong passwords", () => "A program can guess passwords all night without a pause."],
  [/^login$/, (_, p) => `password check${on(p)}`, () => "The password is there but nobody is asked for it."],
  [/^transport input/, (_, p) => `ways to log in${on(p)}`, (m) => (/ssh/.test(m.input) ? "Telnet stays open, and it sends the password in plain text where anyone on the path can read it." : "Remote login may be refused.")],
  [/^exec-timeout/, (_, p) => `automatic log off${on(p)}`, () => "A session that someone left open stays open. The next person at the desk is the administrator."],
  [/^ip domain-name/, "domain name", () => "SSH keys can not be made without it, so SSH does not start."],
  [/^ip ssh version 2/, "SSH version 2", () => "The device still accepts version 1, which can be broken."],
  [/^ip ssh/, "SSH limits", () => "A login that hangs, or guesses, holds a line for too long."],
  [/^no ip domain-lookup/, "no lookup of typing errors", () => "Each mistyped command freezes the prompt for a while, as the device tries to look it up as a name."],
  [/^banner/, "warning message", () => "There is no notice that access is private. It weakens your case if you ever have to take action against an intruder."],
  [/^description/, (_, p) => `label${on(p)}`, () => "Nothing stops working. But the next person has to trace cables by hand, and may pull the wrong one."],
  [/^speed/, (_, p) => `speed${on(p)}`, () => "When the two ends have different fixed speeds, the link does not come up at all."],
  [/^duplex/, (_, p) => `duplex${on(p)}`, () => "When one end is full and the other is half, the link works but is slow and drops packets under load. Pings look fine."],
  [/^ip dhcp snooping trust/, (_, p) => `trusted DHCP port${on(p)}`, () => "The switch throws away the answers of the real DHCP server, so no client gets an address."],
  [/^ip dhcp snooping limit/, (_, p) => `DHCP request limit${on(p)}`, () => "One laptop can ask for every address in the pool, and then nobody else gets one."],
  [/^ip dhcp snooping vlan/, "DHCP snooping in the VLANs", () => "Snooping is on but watches no VLAN, so a home router under a desk can still hand out bad addresses."],
  [/^ip dhcp snooping/, "DHCP snooping", () => "Any device can act as a DHCP server and send users through itself."],
  [/^no ip dhcp snooping information option/, "no extra DHCP option", () => "The switch adds an option that many routers refuse, so clients get no address although snooping is set up right."],
  [/^ntp server/, "time server", () => "The clock is wrong, so log times do not match between devices, and certificates can look expired."],
  [/^logging trap/, "level of log messages", () => "The log server gets too little to be useful."],
  [/^logging \d/, "log server", () => "Messages stay on the device and are lost at a restart, just when you want to know why it restarted."],
  [/^service timestamps/, "time in the log", () => "Messages have no usable time, so you can not tell which fault came first."],
  [/^snmp-server/, "monitoring access", () => "The monitoring system can not read the device, so it shows it as down or not at all."],
  [/^no cdp/, "no device announcements", () => "The device tells everyone on that side its model and software version, which is a gift to an attacker."],
];

export function explain(line: string, place: Place): { what: string; breaks: string } {
  for (const [test, what, breaks] of rules) {
    const m = test.exec(line);
    if (m) return { what: typeof what === "string" ? what : what(m, place), breaks: typeof breaks === "string" ? breaks : breaks(m, place) };
  }
  if (line.startsWith("no ")) return { what: `\`${line.slice(3)}\` taken out`, breaks: "The old setting still works against the new one." };
  return { what: `\`${line}\`${on(place)}`, breaks: "The device does not do what the job asks for here." };
}
export const known = (line: string) => rules.some(([test]) => test.test(line)) || line.startsWith("no ");
