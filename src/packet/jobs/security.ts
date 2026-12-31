import type { Job } from "../types.ts";

export const security: Job[] = [
  {
    slug: "block-one-network", title: "Keep the workshop out of payroll", topic: "security", level: 2, minutes: 30,
    client: "A garage has its office, its workshop and a payroll PC behind one router. Everyone in the workshop shares one PC, and somebody has been looking at the payroll page. The office needs payroll, and the workshop does not.",
    needs: ["The workshop, 10.1.2.0/24, can not reach payroll, 10.1.3.0/24", "The office can", "The workshop still reaches the office"],
    devices: "R1 2911, PC1 PC, PC2 PC, SRV1 Server",
    links: ["R1 G0/0 - PC1 F0", "R1 G0/1 - PC2 F0", "R1 G0/2 - SRV1 F0"],
    hosts: ["PC1 10.1.1.10/24 10.1.1.1", "PC2 10.1.2.10/24 10.1.2.1", "SRV1 10.1.3.10/24 10.1.3.1"],
    config: { R1: `
# Addresses
interface G0/0
 ip address 10.1.1.1 255.255.255.0
 no shutdown
interface G0/1
 ip address 10.1.2.1 255.255.255.0
 no shutdown
interface G0/2
 ip address 10.1.3.1 255.255.255.0
 no shutdown
# The list
access-list 10 deny 10.1.2.0 0.0.0.255
access-list 10 permit any
# Use it at the door of payroll
interface G0/2
 ip access-group 10 out` },
    test: ["PC1 pings 10.1.3.10: replies.", "PC2 pings 10.1.3.10: \"Destination host unreachable\".", "PC2 pings 10.1.1.10: replies."],
    hints: ["0.0.0.255 is a wildcard: the mask turned inside out.", "Every list ends with a hidden \"deny any\", so you need the permit."],
    ask: [["Why is this list next to the target and not the source?", "A standard list only looks at who is sending. Near the source it would cut the workshop off from everything."], ["What happens without `permit any`?", "The hidden last line refuses the office too, so nobody gets to payroll."]],
  },
  {
    slug: "admins-only", title: "Only the administrator may log in", topic: "security", level: 2, minutes: 30,
    client: "The log of a notary's router shows login attempts from the waiting room. SSH is set up well, but anyone can try it. Logins should be accepted from the administrator's PC, 192.168.5.100, and from nowhere else.",
    needs: ["SSH only, with the user `admin`", "Only 192.168.5.100 may connect", "Other PCs can still use the router for their traffic"],
    devices: "R1 2911, S1 2960, PC1 PC, PC2 PC",
    links: ["R1 G0/0 - S1 G0/1", "PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/2"],
    hosts: ["PC1 192.168.5.100/24 192.168.5.1", "PC2 192.168.5.20/24 192.168.5.1"],
    config: { R1: `
# Address and SSH
hostname R1
ip domain-name notary.local
interface G0/0
 ip address 192.168.5.1 255.255.255.0
 no shutdown
crypto key generate rsa general-keys modulus 2048
ip ssh version 2
username admin privilege 15 secret Seal-And-Sign-3
# Who may connect
access-list 5 permit host 192.168.5.100
# Protect the login lines
line vty 0 4
 access-class 5 in
 login local
 transport input ssh` },
    test: ["PC1: `ssh -l admin 192.168.5.1` asks for the password.", "PC2: the same command is refused at once.", "PC2 still pings 192.168.5.1."],
    hints: ["On a line it is `access-class`. On a port it is `access-group`.", "If the long key command is refused, type `crypto key generate rsa` and answer 2048."],
    ask: [["Why not block SSH with a list on G0/0?", "It would also look at all traffic that only passes through. `access-class` covers logins to the router on every one of its addresses."], ["The administrator's PC dies. How do you get in?", "With the console cable, or from a PC that takes over 192.168.5.100. Plan this before you need it."]],
  },
  {
    slug: "web-only", title: "The page, and nothing but the page", topic: "security", level: 2, minutes: 35,
    client: "A tax office has a server with a web page for the public PCs in its hall. Those PCs should open the page and nothing else on that server: no file transfer, no ping, no remote login.",
    needs: ["The hall, 172.16.1.0/24, may use HTTP and HTTPS on 172.16.9.10", "Everything else from the hall is refused"],
    devices: "R1 2911, S1 2960, PC1 PC, PC2 PC, SRV1 Server",
    links: ["R1 G0/0 - S1 G0/1", "R1 G0/1 - SRV1 F0", "PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/2"],
    hosts: ["PC1 172.16.1.11/24 172.16.1.1", "PC2 172.16.1.12/24 172.16.1.1", "SRV1 172.16.9.10/24 172.16.9.1"],
    config: { R1: `
# Addresses
interface G0/0
 ip address 172.16.1.1 255.255.255.0
 no shutdown
interface G0/1
 ip address 172.16.9.1 255.255.255.0
 no shutdown
# What the hall may do
ip access-list extended HALL
 permit tcp 172.16.1.0 0.0.0.255 host 172.16.9.10 eq 80
 permit tcp 172.16.1.0 0.0.0.255 host 172.16.9.10 eq 443
# Use it where the hall comes in
interface G0/0
 ip access-group HALL in` },
    services: { SRV1: ["http"] },
    test: ["PC1 opens `http://172.16.9.10`.", "PC1 pings 172.16.9.10: refused, and that is right."],
    hints: ["You need no deny line. Whatever is not permitted is refused at the end."],
    ask: [["The page opens by address but not by name. Why?", "DNS is refused as well. You would add `permit udp ... eq 53` for the DNS server."], ["Why test the page and not the ping?", "The rules look at the kind of traffic. Here the ping fails on purpose while the page works."]],
  },
  {
    slug: "no-ping-from-guests", title: "Quiet for the guests", topic: "security", level: 2, minutes: 30,
    client: "Guests at a language school run scanning apps that ping every address of the school. The administrator wants pings from the guest network to the school refused, but the school's website has to stay open for them.",
    needs: ["No pings from 10.9.50.0/24 to 10.9.1.0/24", "All other traffic stays allowed"],
    devices: "R1 2911, PC1 PC, SRV1 Server",
    links: ["R1 G0/0 - PC1 F0", "R1 G0/1 - SRV1 F0"],
    hosts: ["PC1 10.9.50.10/24 10.9.50.1", "SRV1 10.9.1.10/24 10.9.1.1"],
    config: { R1: `
# Addresses
interface G0/0
 ip address 10.9.50.1 255.255.255.0
 no shutdown
interface G0/1
 ip address 10.9.1.1 255.255.255.0
 no shutdown
# The list
access-list 110 deny icmp 10.9.50.0 0.0.0.255 10.9.1.0 0.0.0.255 echo
access-list 110 permit ip any any
# Use it on the guest side
interface G0/0
 ip access-group 110 in` },
    services: { SRV1: ["http"] },
    test: ["PC1 pings 10.9.1.10: refused.", "PC1 opens `http://10.9.1.10`: works.", "SRV1 pings 10.9.50.10: works."],
    hints: ["`echo` is the question of a ping, and `echo-reply` is the answer. You only refuse the question."],
    ask: [["Why can the server still ping the guest?", "The guest then sends an echo-reply. The list refuses only echo."], ["Does this make the server invisible?", "No. A scanner can also try the web port. Less noise is not the same as protection."]],
  },
  {
    slug: "ssh-router", title: "A router ready for the field", topic: "security", level: 2, minutes: 35,
    client: "Your company sends routers to branch offices by post. Before one leaves, it needs a standard set of protections, so that it can be managed safely as soon as someone there plugs it in. You prepare the first one.",
    needs: ["SSH version 2 only, with the user `fieldops`", "Too many wrong passwords cause a pause", "Every session logs off after 5 minutes"],
    devices: "R1 2911, PC1 PC",
    links: ["R1 G0/0 - PC1 F0"],
    hosts: ["PC1 192.168.90.10/24 192.168.90.1"],
    config: { R1: `
# Identity and address
hostname R1
ip domain-name field.local
no ip domain-lookup
interface G0/0
 ip address 192.168.90.1 255.255.255.0
 no shutdown
# Passwords
enable secret Post-Box-11
service password-encryption
username fieldops privilege 15 secret Parcel-22
# SSH
crypto key generate rsa general-keys modulus 2048
ip ssh version 2
login block-for 120 attempts 3 within 60
# Console and remote lines
line console 0
 login local
 exec-timeout 5 0
line vty 0 4
 login local
 transport input ssh
 exec-timeout 5 0
# Warning
banner motd #Authorised staff only. All access is logged.#` },
    test: ["PC1: `ssh -l fieldops 192.168.90.1` works.", "Type a wrong password three times: the router refuses all logins for two minutes."],
    hints: ["Add the user before you set `login local`, or you lock yourself out of the console."],
    ask: [["What is the danger of `login block-for`?", "Someone can lock you out by failing on purpose. You can name an access list of addresses that are never blocked."], ["Why does the order of the steps matter?", "Keys need the names first, and `login local` needs a user. In the wrong order you get errors or a locked door."]],
  },
  {
    slug: "protect-database", title: "Guard the database", topic: "security", level: 3, minutes: 40,
    client: "An online shop has a web server and a database server in two networks, with the office in a third. Only the web server should talk to the database, on one port. The office may ping it, so that they can see that it is alive. Nobody else gets anything.",
    needs: ["Only 10.40.2.10 reaches the database, on TCP port 1433", "The office, 10.40.1.0/24, may only ping it"],
    devices: "R1 2911, PC1 PC, WEB1 Server, DB1 Server",
    links: ["R1 G0/0 - PC1 F0", "R1 G0/1 - WEB1 F0", "R1 G0/2 - DB1 F0"],
    hosts: ["PC1 10.40.1.10/24 10.40.1.1", "WEB1 10.40.2.10/24 10.40.2.1", "DB1 10.40.3.10/24 10.40.3.1"],
    config: { R1: `
# Addresses
interface G0/0
 description Office
 ip address 10.40.1.1 255.255.255.0
 no shutdown
interface G0/1
 description Web server
 ip address 10.40.2.1 255.255.255.0
 no shutdown
interface G0/2
 description Database
 ip address 10.40.3.1 255.255.255.0
 no shutdown
# The rules
ip access-list extended TO-DATABASE
 permit tcp host 10.40.2.10 host 10.40.3.10 eq 1433
 permit icmp 10.40.1.0 0.0.0.255 host 10.40.3.10 echo
 deny ip any any
# At the door of the database
interface G0/2
 ip access-group TO-DATABASE out` },
    test: ["PC1 pings 10.40.3.10: works.", "PC1 opens `http://10.40.3.10`: refused.", "`show access-lists` counts how often each line was used."],
    hints: ["The list is on G0/2 and works `out`: from the router towards the database.", "`deny ip any any` is there anyway, but if you write it you can see its counter."],
    ask: [["Why is it good to have this list in one place?", "All ways to the database go through G0/2. A new office network is refused without any change."], ["The web server is hacked. What is the damage?", "The attacker can use port 1433 on the database but nothing else there. The list makes the hole smaller, not zero."]],
  },
  {
    slug: "public-server", title: "A server for the public", topic: "security", level: 3, minutes: 45,
    client: "A theatre puts its ticket site on its own server. It gets a network of its own, away from the office. The internet may open the site and nothing else. If the server is ever taken over, it must not be a stepping stone to the office.",
    needs: ["From outside, only HTTP to 172.18.2.10", "The server can not open connections to the office, 172.18.1.0/24", "The office can open the site"],
    devices: "R1 2911, PC1 PC, SRV1 Server, NET1 PC",
    links: ["R1 G0/0 - PC1 F0", "R1 G0/1 - SRV1 F0", "R1 G0/2 - NET1 F0"],
    hosts: ["PC1 172.18.1.10/24 172.18.1.1", "SRV1 172.18.2.10/24 172.18.2.1", "NET1 203.0.113.50/24 203.0.113.1"],
    config: { R1: `
# Three sides
interface G0/0
 description Office
 ip address 172.18.1.1 255.255.255.0
 no shutdown
interface G0/1
 description Public server
 ip address 172.18.2.1 255.255.255.0
 no shutdown
interface G0/2
 description Internet
 ip address 203.0.113.1 255.255.255.0
 no shutdown
# From the internet
ip access-list extended FROM-INTERNET
 permit tcp any host 172.18.2.10 eq 80
# From the server
ip access-list extended FROM-SERVER
 permit tcp host 172.18.2.10 172.18.1.0 0.0.0.255 established
 deny ip any 172.18.1.0 0.0.0.255
 permit ip any any
# Put the lists in place
interface G0/2
 ip access-group FROM-INTERNET in
interface G0/1
 ip access-group FROM-SERVER in` },
    services: { SRV1: ["http"] },
    test: ["NET1 opens `http://172.18.2.10`: works.", "NET1 pings 172.18.1.10: refused.", "PC1 opens `http://172.18.2.10`: works.", "SRV1 pings 172.18.1.10: refused."],
    hints: ["NET1 is a PC that plays the internet.", "`established` lets answers through, but no new connections."],
    ask: [["What does `established` really look at?", "At flags in the TCP packet that say \"this belongs to a running talk\". An attacker can fake them, so a real firewall keeps a list of the talks."], ["The network for such a server has a name. Which?", "A DMZ, or demilitarised zone: between the outside and the inside."]],
  },
  {
    slug: "vlan-rules", title: "Rules between the VLANs", topic: "security", level: 3, minutes: 45,
    client: "A school has VLANs for teachers and pupils and one for the servers. Pupils may use the web server but not the server with the marks. Teachers may use both. One router stands in the middle, on a single trunk.",
    needs: ["Pupils, 10.50.20.0/24, reach only the web server 10.50.30.10 in the server network", "Pupils can not reach teachers", "Pupils still reach the internet"],
    devices: "R1 2911, S1 2960, PC1 PC, PC2 PC, WEB1 Server, MARKS1 Server",
    links: ["R1 G0/0 - S1 G0/1", "PC1 F0 - S1 F0/1", "PC2 F0 - S1 F0/2", "WEB1 F0 - S1 F0/23", "MARKS1 F0 - S1 F0/24"],
    hosts: ["PC1 10.50.10.11/24 10.50.10.1", "PC2 10.50.20.11/24 10.50.20.1", "WEB1 10.50.30.10/24 10.50.30.1", "MARKS1 10.50.30.20/24 10.50.30.1"],
    config: {
      S1: `
# VLANs
vlan 10
 name TEACHERS
vlan 20
 name PUPILS
vlan 30
 name SERVERS
# Ports
interface F0/1
 switchport mode access
 switchport access vlan 10
interface F0/2
 switchport mode access
 switchport access vlan 20
interface range F0/23-24
 switchport mode access
 switchport access vlan 30
interface G0/1
 switchport mode trunk`,
      R1: `
# The rule for pupils
ip access-list extended PUPILS
 permit tcp 10.50.20.0 0.0.0.255 host 10.50.30.10 eq 80
 deny ip any 10.50.30.0 0.0.0.255
 deny ip any 10.50.10.0 0.0.0.255
 permit ip any any
# Gateways
interface G0/0
 no shutdown
interface G0/0.10
 encapsulation dot1q 10
 ip address 10.50.10.1 255.255.255.0
interface G0/0.20
 encapsulation dot1q 20
 ip address 10.50.20.1 255.255.255.0
 ip access-group PUPILS in
interface G0/0.30
 encapsulation dot1q 30
 ip address 10.50.30.1 255.255.255.0`,
    },
    services: { WEB1: ["http"], MARKS1: ["http"] },
    test: ["PC2 opens `http://10.50.30.10`: works.", "PC2 opens `http://10.50.30.20`: refused.", "PC1 opens both."],
    hints: ["From special to general: first the exception, then the refusal, then the rest."],
    ask: [["Put `deny ip any 10.50.30.0` first. What changes?", "The web server is refused too, as the router stops at the first line that fits."], ["Can MARKS1 be attacked from WEB1?", "Yes. They are in one VLAN, so their traffic never passes the router. For more safety, give each its own VLAN."]],
  },
  {
    slug: "outbound-rules", title: "What may leave the office", topic: "security", level: 3, minutes: 40,
    client: "A virus at an advertising agency sent thousands of mails from the reception PC. The provider blocked the whole office. From now on only the mail server may send mail to the outside. Browsing and DNS stay open for everyone.",
    needs: ["Only 192.168.8.5 may use TCP port 25 to the outside", "Everybody else is refused on port 25 only"],
    devices: "R1 2911, S1 2960, PC1 PC, MAIL1 Server, SRV1 Server",
    links: ["R1 G0/0 - S1 G0/1", "R1 G0/1 - SRV1 F0", "PC1 F0 - S1 F0/1", "MAIL1 F0 - S1 F0/2"],
    hosts: ["PC1 192.168.8.20/24 192.168.8.1", "MAIL1 192.168.8.5/24 192.168.8.1", "SRV1 198.51.100.10/24 198.51.100.1"],
    config: { R1: `
# Addresses
interface G0/0
 ip address 192.168.8.1 255.255.255.0
 no shutdown
interface G0/1
 ip address 198.51.100.1 255.255.255.0
 no shutdown
# Mail rule
ip access-list extended OUTGOING
 permit tcp host 192.168.8.5 any eq 25
 deny tcp any any eq 25
 permit ip any any
# Where the office comes in
interface G0/0
 ip access-group OUTGOING in` },
    services: { SRV1: ["http"] },
    test: ["PC1 opens `http://198.51.100.10`: works.", "`show access-lists` on R1 lists the three lines in this order."],
    hints: ["`show run` writes `eq smtp` where you typed `eq 25`. Both mean the same."],
    ask: [["Most networks only filter what comes in. Why look at what goes out?", "It stops an infected PC from doing harm to others, and the refused packets tell you which PC it is."], ["How do you find the infected PC?", "Add `log` to the deny line. The router then writes the address of each refused sender in its log."]],
  },
  {
    slug: "hide-the-router", title: "Harden the edge router", topic: "security", level: 3, minutes: 45,
    client: "A solicitor's office had a security test. The report says that the router tells the outside its model, accepts packets from outside that claim to come from inside, and has a spare port that is on. You close all three.",
    needs: ["No CDP on the outside port G0/1", "Packets from outside with an inside address are dropped", "The spare port G0/2 is off and labelled"],
    devices: "R1 2911, PC1 PC, NET1 PC",
    links: ["R1 G0/0 - PC1 F0", "R1 G0/1 - NET1 F0"],
    hosts: ["PC1 192.168.77.10/24 192.168.77.1", "NET1 203.0.113.60/24 203.0.113.1"],
    config: { R1: `
# Inside
hostname R1
interface G0/0
 description Office
 ip address 192.168.77.1 255.255.255.0
 no shutdown
# Drop false senders
access-list 120 deny ip 10.0.0.0 0.255.255.255 any
access-list 120 deny ip 172.16.0.0 0.15.255.255 any
access-list 120 deny ip 192.168.0.0 0.0.255.255 any
access-list 120 permit ip any any
# Outside
interface G0/1
 description Internet
 ip address 203.0.113.1 255.255.255.0
 ip access-group 120 in
 no cdp enable
 no shutdown
# The spare port
interface G0/2
 description Not in use
 shutdown` },
    test: ["NET1 pings 192.168.77.10: works.", "Give NET1 the address 10.0.0.5 for a moment: refused. Set it back before you save."],
    hints: ["172.16.0.0 with the wildcard 0.15.255.255 covers 172.16 to 172.31."],
    ask: [["Why can no honest packet from the internet have a 192.168 address?", "Those addresses are private and are not routed on the internet. If one arrives from outside, somebody made it up."], ["NET1 can still reach the office PC. Is that good?", "No. This job only drops false senders. In real life the outside gets a list that permits what you offer and nothing else."]],
  },
];
