"use client";
import { Console, type Show } from "./Console";
import type { IosStep } from "./IosSim";

const conf = /^conf(ig(ure)?)? t(erm(inal)?)?$/;
const end: (prompt: string) => IosStep = (prompt) => ({ goal: "", accept: /^end$/, show: "end", prompt });
const sh = (rest: string) => new RegExp(`^sh(ow)? ${rest}$`);
const fa = (n: string) => new RegExp(`^int(erface)? (f|fa|fastethernet) ?${n}$`);
const gi = (n: string) => new RegExp(`^int(erface)? (g|gi|gig|gigabitethernet) ?${n}$`);

const vlanTable = (fa3: number) => [
  "VLAN Name       Status    Ports",
  "---- ---------- --------- ---------------------",
  "1    default    active    Fa0/6, Fa0/7, Fa0/8",
  `10   SALES      active    Fa0/1, Fa0/2${fa3 === 10 ? ", Fa0/3" : ""}`,
  `20   IT         active    Fa0/4, Fa0/5${fa3 === 20 ? ", Fa0/3" : ""}`,
];
const status = (fa5: string) => [
  "Port    Name        Status        Vlan   Duplex  Speed",
  "Fa0/1   Sales-1     connected     10     a-full  a-100",
  "Fa0/2   Sales-2     connected     10     a-full  a-100",
  "Fa0/3   Sales-3     connected     10     a-full  a-100",
  "Fa0/4   IT-1        connected     20     a-full  a-100",
  `Fa0/5   Reception   ${fa5.padEnd(13)} 10     a-full  a-100`,
  "Gi0/1   Uplink      connected     trunk  a-full  a-1000",
];
const trunk = (allowed: string) => ["Port      Mode   Encapsulation  Status     Native vlan", "Gi0/1     on     802.1q         trunking   1", "", "Port      Vlans allowed on trunk", `Gi0/1     ${allowed}`];
const macTable = ["Vlan    Mac Address       Type      Ports", "----    --------------    -------   -----", "  10    0050.7966.6801    DYNAMIC   Fa0/1", "  10    0050.7966.6802    DYNAMIC   Fa0/2", "  20    0050.7966.6804    DYNAMIC   Fa0/4", "  10    00d0.bc1a.2201    DYNAMIC   Gi0/1"];

export const CliHealthy = () => (
  <Console
    start="SW1#"
    suggestions={["show interfaces status", "show vlan brief", "show interfaces trunk", "show mac address-table", "show ip interface brief", "show running-config"]}
    shows={[
      { accept: sh("int(erfaces?)? status"), out: status("connected") },
      { accept: sh("vlan( br(ief)?)?"), out: vlanTable(10) },
      { accept: sh("int(erfaces?)? trunk"), out: trunk("10,20") },
      { accept: sh("mac(-| )address-table"), out: macTable },
      { accept: sh("ip int(erface)? br(ief)?"), out: ["Interface      IP-Address      OK? Method Status                Protocol", "Vlan1          unassigned      YES unset  administratively down down", "Vlan99         192.168.99.2    YES manual up                    up"] },
      { accept: sh("run(ning-config)?"), out: ["hostname SW1", "!", "interface FastEthernet0/1", " description Sales-1", " switchport mode access", " switchport access vlan 10", "!", "interface GigabitEthernet0/1", " description Uplink", " switchport mode trunk", " switchport trunk allowed vlan 10,20", "!", "interface Vlan99", " ip address 192.168.99.2 255.255.255.0", "(output shortened)"] },
    ]}
  />
);

export const CliWrongVlan = () => (
  <Console
    start="SW1#"
    brief="A new Sales PC was plugged into port Fa0/3 this morning. It gets an address from the IT range, and the Sales printer does not see it."
    shows={[
      { accept: sh("vlan( br(ief)?)?"), out: vlanTable(20) },
      { accept: sh("int(erfaces?)? status"), out: status("connected").map((l) => l.replace("Sales-3     connected     10", "Sales-3     connected     20")) },
      { accept: sh("int(erfaces?)? trunk"), out: trunk("10,20") },
      { accept: sh("run(ning-config)?( int(erface)? .*)?"), out: ["interface FastEthernet0/3", " description Sales-3", " switchport mode access", " switchport access vlan 20"] },
    ]}
    fix={[
      { goal: "", accept: conf, show: "configure terminal", prompt: "SW1(config)#" },
      { goal: "", accept: fa("0/3"), show: "interface fa0/3", prompt: "SW1(config-if)#" },
      { goal: "", accept: /^sw(itchport)? acc(ess)? vlan 10$/, show: "switchport access vlan 10", prompt: "SW1(config-if)#" },
      end("SW1#"),
    ]}
    after={[{ accept: sh("vlan( br(ief)?)?"), out: vlanTable(10) }]}
    hints={["The address a PC gets depends on the VLAN its port is in. Which command lists the ports of each VLAN?", "show vlan brief puts Fa0/3 in VLAN 20, which is IT. Sales is VLAN 10.", "configure terminal, interface fa0/3, switchport access vlan 10, end."]}
    done="Fixed. Run show vlan brief again to prove it: Fa0/3 is now in SALES."
  />
);

export const CliTrunk = () => (
  <Console
    start="SW1#"
    brief="VLAN 30 (Guests) was created last week. Guests on this switch work. Guests on SW2, which hangs off port Gi0/1, get no address. Sales and IT on SW2 are fine."
    shows={[
      { accept: sh("vlan( br(ief)?)?"), out: [...vlanTable(10), "30   GUESTS     active    Fa0/6"] },
      { accept: sh("int(erfaces?)? trunk"), out: trunk("10,20") },
      { accept: sh("int(erfaces?)? status"), out: status("connected") },
      { accept: sh("run(ning-config)?( int(erface)? .*)?"), out: ["interface GigabitEthernet0/1", " description Uplink to SW2", " switchport mode trunk", " switchport trunk allowed vlan 10,20"] },
    ]}
    fix={[
      { goal: "", accept: conf, show: "configure terminal", prompt: "SW1(config)#" },
      { goal: "", accept: gi("0/1"), show: "interface gi0/1", prompt: "SW1(config-if)#" },
      { goal: "", accept: /^sw(itchport)? trunk allowed vlan (add 30|10, ?20, ?30)$/, show: "switchport trunk allowed vlan add 30", prompt: "SW1(config-if)#" },
      end("SW1#"),
    ]}
    after={[{ accept: sh("int(erfaces?)? trunk"), out: trunk("10,20,30") }]}
    hints={["Two VLANs cross to SW2 and one does not. What sits between the two switches and decides which VLANs may cross?", "show interfaces trunk lists the allowed VLANs as 10,20. VLAN 30 was never added.", "On interface gi0/1: switchport trunk allowed vlan add 30. The word add matters. Without it you replace the whole list and cut off VLANs 10 and 20."]}
    done="Fixed. The trunk now carries VLAN 30. On a real network you would check SW2's end of the trunk as well."
  />
);

export const CliErrDisabled = () => (
  <Console
    start="SW1#"
    brief="The reception PC on Fa0/5 has been dead since lunch. The receptionist says a visitor plugged a laptop into her socket for a few minutes to charge it. The laptop is gone and her PC is plugged back in."
    shows={[
      { accept: sh("int(erfaces?)? status"), out: status("err-disabled") },
      { accept: sh("port-security( int(erface)? .*)?"), out: ["Port Security              : Enabled", "Port Status                : Secure-shutdown", "Violation Mode             : Shutdown", "Maximum MAC Addresses      : 1", "Last Source Address:Vlan   : a4b1.c1d2.e3f4:10", "Security Violation Count   : 1"] },
      { accept: sh("vlan( br(ief)?)?"), out: vlanTable(10) },
      { accept: sh("run(ning-config)?( int(erface)? .*)?"), out: ["interface FastEthernet0/5", " description Reception", " switchport mode access", " switchport access vlan 10", " switchport port-security", " switchport port-security maximum 1", " switchport port-security violation shutdown"] },
    ]}
    fix={[
      { goal: "", accept: conf, show: "configure terminal", prompt: "SW1(config)#" },
      { goal: "", accept: fa("0/5"), show: "interface fa0/5", prompt: "SW1(config-if)#" },
      { goal: "", accept: /^shut(down)?$/, show: "shutdown", prompt: "SW1(config-if)#", output: ["%LINK-5-CHANGED: Interface FastEthernet0/5, changed state to administratively down"] },
      { goal: "", accept: /^no shut(down)?$/, show: "no shutdown", prompt: "SW1(config-if)#", output: ["%LINK-3-UPDOWN: Interface FastEthernet0/5, changed state to up"] },
      end("SW1#"),
    ]}
    after={[
      { accept: sh("int(erfaces?)? status"), out: status("connected") },
      { accept: sh("port-security( int(erface)? .*)?"), out: ["Port Security              : Enabled", "Port Status                : Secure-up", "Violation Mode             : Shutdown", "Maximum MAC Addresses      : 1", "Security Violation Count   : 0"] },
    ]}
    hints={["Start with the state of the port itself: show interfaces status.", "err-disabled means the switch shut the port to protect the network. show port-security interface fa0/5 says why: an unknown MAC address appeared.", "The port does not recover by itself. Enter interface fa0/5, type shutdown, then no shutdown, then end."]}
    done="Fixed. The port is back up. Port security did its job, so leave it switched on."
  />
);

const brief = (gi1: string) => ["Interface              IP-Address      OK? Method Status                Protocol", "GigabitEthernet0/0     192.168.1.1     YES manual up                    up", `GigabitEthernet0/1     203.0.113.2     YES manual ${gi1}`];

export const CliShutdown = () => (
  <Console
    start="R1#"
    brief="Nobody in the office has had internet since a maintenance job last night. Everyone can still print and reach the file server. R1 is the office router: Gi0/0 faces the office and Gi0/1 faces the provider."
    shows={[
      { accept: sh("ip int(erface)? br(ief)?"), out: brief("administratively down down") },
      { accept: sh("ip ro(ute)?"), out: ["Gateway of last resort is not set", "", "C    192.168.1.0/24 is directly connected, GigabitEthernet0/0"] },
      { accept: sh("run(ning-config)?( int(erface)? .*)?"), out: ["interface GigabitEthernet0/1", " description To provider", " ip address 203.0.113.2 255.255.255.252", " shutdown", "!", "ip route 0.0.0.0 0.0.0.0 203.0.113.1"] },
      { accept: /^ping .+$/, out: ["Sending 5, 100-byte ICMP Echos, timeout is 2 seconds:", ".....", "Success rate is 0 percent (0/5)"] },
    ]}
    fix={[
      { goal: "", accept: conf, show: "configure terminal", prompt: "R1(config)#" },
      { goal: "", accept: gi("0/1"), show: "interface gi0/1", prompt: "R1(config-if)#" },
      { goal: "", accept: /^no shut(down)?$/, show: "no shutdown", prompt: "R1(config-if)#", output: ["%LINK-5-CHANGED: Interface GigabitEthernet0/1, changed state to up"] },
      end("R1#"),
    ]}
    after={[
      { accept: sh("ip int(erface)? br(ief)?"), out: brief("up                    up") },
      { accept: sh("ip ro(ute)?"), out: ["Gateway of last resort is 203.0.113.1 to network 0.0.0.0", "", "C    192.168.1.0/24 is directly connected, GigabitEthernet0/0", "C    203.0.113.0/30 is directly connected, GigabitEthernet0/1", "S*   0.0.0.0/0 [1/0] via 203.0.113.1"] },
      { accept: /^ping .+$/, out: ["Sending 5, 100-byte ICMP Echos, timeout is 2 seconds:", "!!!!!", "Success rate is 100 percent (5/5)"] },
    ]}
    hints={["Local things work and everything outside fails, for everyone. Look at the router's ports: show ip interface brief.", "Gi0/1 is administratively down. That phrase means a person shut it, and nobody switched it back on after the maintenance.", "configure terminal, interface gi0/1, no shutdown, end."]}
    done="Fixed. Look at show ip route again: the default route is back, because its next hop is reachable again."
  />
);

const routes = (branch: string) => ["Gateway of last resort is 203.0.113.1 to network 0.0.0.0", "", "C    192.168.1.0/24 is directly connected, GigabitEthernet0/0", "C    10.0.0.0/30 is directly connected, GigabitEthernet0/2", "C    203.0.113.0/30 is directly connected, GigabitEthernet0/1", ...branch.split("|"), "S*   0.0.0.0/0 [1/0] via 203.0.113.1"];

export const CliRoute = () => (
  <Console
    start="R1#"
    brief="A new branch office opened today with the network 192.168.50.0/24, reached through the branch router at 10.0.0.2. Head office cannot reach anything there. The engineer who set it up says the route is in."
    shows={[
      { accept: sh("ip ro(ute)?"), out: routes("S    192.168.5.0/24 [1/0] via 10.0.0.2") },
      { accept: sh("ip int(erface)? br(ief)?"), out: ["Interface              IP-Address      OK? Method Status   Protocol", "GigabitEthernet0/0     192.168.1.1     YES manual up       up", "GigabitEthernet0/1     203.0.113.2     YES manual up       up", "GigabitEthernet0/2     10.0.0.1        YES manual up       up"] },
      { accept: sh("run(ning-config)?.*"), out: ["ip route 0.0.0.0 0.0.0.0 203.0.113.1", "ip route 192.168.5.0 255.255.255.0 10.0.0.2"] },
      { accept: /^ping 10\.0\.0\.2$/, out: ["!!!!!", "Success rate is 100 percent (5/5)"] },
      { accept: /^no ip route 192\.168\.5\.0 255\.255\.255\.0( 10\.0\.0\.2)?$/, out: [] },
    ]}
    fix={[
      { goal: "", accept: conf, show: "configure terminal", prompt: "R1(config)#" },
      { goal: "", accept: /^ip route 192\.168\.50\.0 255\.255\.255\.0 10\.0\.0\.2$/, show: "ip route 192.168.50.0 255.255.255.0 10.0.0.2", prompt: "R1(config)#" },
      end("R1#"),
    ]}
    after={[
      { accept: sh("ip ro(ute)?"), out: routes("S    192.168.50.0/24 [1/0] via 10.0.0.2") },
      { accept: /^ping 192\.168\.50\.\d+$/, out: ["!!!!!", "Success rate is 100 percent (5/5)"] },
    ]}
    hints={["The router can only send packets where its routing table says. Read show ip route line by line, and compare each network with the ticket.", "There is a static route to 192.168.5.0/24. The branch is 192.168.50.0/24. One digit is missing, so branch traffic follows the default route to the internet instead.", "configure terminal, then ip route 192.168.50.0 255.255.255.0 10.0.0.2, then end. Removing the wrong route with no ip route 192.168.5.0 255.255.255.0 10.0.0.2 is good housekeeping."]}
    done="Fixed. The table now has a route to 192.168.50.0/24. A typo in a static route gives no error, which is why you always read the table back."
  />
);

const acl = (first: string[]) => ["Extended IP access list 110", ...first, "    20 permit ip any any (8812 matches)"];

export const CliAcl = () => (
  <Console
    start="R1#"
    brief="Since yesterday, staff can ping the intranet server at 10.0.0.5 but its website will not open. Every other site works. Someone was tidying up access lists yesterday afternoon."
    shows={[
      { accept: sh("(ip )?access-lists?( 110)?"), out: acl(["    10 deny tcp any host 10.0.0.5 eq 443 (214 matches)"]) },
      { accept: sh("ip int(erface)?( (g|gi|gigabitethernet) ?0/0)?"), out: ["GigabitEthernet0/0 is up, line protocol is up", "  Internet address is 192.168.1.1/24", "  Outgoing access list is not set", "  Inbound  access list is 110"] },
      { accept: sh("ip int(erface)? br(ief)?"), out: ["Interface              IP-Address      OK? Method Status   Protocol", "GigabitEthernet0/0     192.168.1.1     YES manual up       up", "GigabitEthernet0/1     10.0.0.1        YES manual up       up"] },
      { accept: sh("ip ro(ute)?"), out: ["C    192.168.1.0/24 is directly connected, GigabitEthernet0/0", "C    10.0.0.0/24 is directly connected, GigabitEthernet0/1"] },
      { accept: /^ping 10\.0\.0\.5$/, out: ["!!!!!", "Success rate is 100 percent (5/5)"] },
    ]}
    fix={[
      { goal: "", accept: conf, show: "configure terminal", prompt: "R1(config)#" },
      { goal: "", accept: /^ip access-list ext(ended)? 110$/, show: "ip access-list extended 110", prompt: "R1(config-ext-nacl)#" },
      { goal: "", accept: /^no 10$/, show: "no 10", prompt: "R1(config-ext-nacl)#" },
      end("R1#"),
    ]}
    after={[{ accept: sh("(ip )?access-lists?( 110)?"), out: acl([]) }]}
    hints={["Ping works, so routing is fine in both directions. One port on one server is refused. What on a router refuses traffic by port?", "show access-lists: line 10 denies TCP to 10.0.0.5 on port 443, and its match counter is climbing. Ping is not TCP, so it falls through to line 20.", "configure terminal, ip access-list extended 110, no 10, end. Removing one numbered line is safer than deleting and retyping the whole list."]}
    done="Fixed. The deny line is gone and web traffic to the server reaches the permit line."
  />
);

// ---- Linux ----
const P = "user@web01:~$ ";
const ipAddr = ["1: lo: <LOOPBACK,UP,LOWER_UP>", "    inet 127.0.0.1/8 scope host lo", "2: eth0: <BROADCAST,MULTICAST,UP,LOWER_UP>", "    link/ether 52:54:00:1a:2b:3c", "    inet 10.0.2.15/24 brd 10.0.2.255 scope global eth0"];
const ipRoute = ["default via 10.0.2.1 dev eth0", "10.0.2.0/24 dev eth0 proto kernel scope link src 10.0.2.15"];
const pingOk = (host: string) => [`PING ${host}: 56 data bytes`, `64 bytes from ${host}: icmp_seq=1 ttl=57 time=11.2 ms`, `64 bytes from ${host}: icmp_seq=2 ttl=57 time=10.9 ms`, "2 packets transmitted, 2 received, 0% packet loss"];
const listening = (web: boolean) => ["Netid State  Local Address:Port  Process", "tcp   LISTEN 0.0.0.0:22          sshd", ...(web ? ["tcp   LISTEN 0.0.0.0:80          nginx", "tcp   LISTEN 0.0.0.0:443         nginx"] : [])];
const linuxBasics: Show[] = [
  { accept: /^ip (a|addr|address)( show)?$/, out: ipAddr },
  { accept: /^ip (r|route)( show)?$/, out: ipRoute },
  { accept: /^ping (-c ?\d+ )?(10\.0\.2\.1|8\.8\.8\.8|1\.1\.1\.1)$/, out: pingOk("8.8.8.8") },
  { accept: /^hostname$/, out: ["web01"] },
];

export const LinuxExplore = () => (
  <Console
    start={P}
    suggestions={["ip addr", "ip route", "ping -c 2 8.8.8.8", "ss -tlnp", "dig example.com", "cat /etc/resolv.conf", "traceroute 8.8.8.8", "curl -I https://example.com"]}
    shows={[
      ...linuxBasics,
      { accept: /^(sudo )?ss -[tulnp]+$/, out: listening(true) },
      { accept: /^dig (\+short )?example\.com$/, out: [";; ANSWER SECTION:", "example.com.   3600  IN  A  93.184.216.34", "", ";; Query time: 12 msec", ";; SERVER: 10.0.2.1#53"] },
      { accept: /^ping (-c ?\d+ )?example\.com$/, out: pingOk("93.184.216.34") },
      { accept: /^cat \/etc\/resolv\.conf$/, out: ["nameserver 10.0.2.1"] },
      { accept: /^trace(route|path) .+$/, out: [" 1  10.0.2.1      0.4 ms", " 2  203.0.113.1   3.1 ms", " 3  198.51.100.9  8.7 ms", " 4  8.8.8.8       11.0 ms"] },
      { accept: /^curl -I https?:\/\/.+$/, out: ["HTTP/2 200", "content-type: text/html; charset=UTF-8", "server: nginx"] },
    ]}
  />
);

export const LinuxService = () => (
  <Console
    start={P}
    brief="Customers say the company website is down. This is the web server, web01. You are logged in over SSH, so the machine itself is up and reachable."
    suggestions={["ss -tlnp", "curl -I http://localhost", "systemctl status nginx", "ip addr"]}
    shows={[
      ...linuxBasics,
      { accept: /^(sudo )?ss -[tulnp]+$/, out: listening(false) },
      { accept: /^curl (-I )?https?:\/\/(localhost|127\.0\.0\.1|10\.0\.2\.15)\/?$/, out: ["curl: (7) Failed to connect to localhost port 80: Connection refused"] },
      { accept: /^(sudo )?systemctl status nginx$/, out: ["nginx.service - A high performance web server", "     Loaded: loaded (/lib/systemd/system/nginx.service; enabled)", "     Active: inactive (dead) since Tue 09:14:02; 2h 3min ago"] },
      { accept: /^(sudo )?journalctl -u nginx.*$/, out: ["09:14:02 web01 systemd[1]: Stopping nginx...", "09:14:02 web01 systemd[1]: Stopped A high performance web server."] },
    ]}
    fix={[{ goal: "", accept: /^sudo systemctl (re)?start nginx$/, show: "sudo systemctl start nginx", prompt: P }]}
    after={[
      { accept: /^(sudo )?ss -[tulnp]+$/, out: listening(true) },
      { accept: /^curl (-I )?https?:\/\/(localhost|127\.0\.0\.1|10\.0\.2\.15)\/?$/, out: ["HTTP/1.1 200 OK", "Server: nginx"] },
      { accept: /^(sudo )?systemctl status nginx$/, out: ["nginx.service - A high performance web server", "     Active: active (running) since Tue 11:17:40; 5s ago"] },
    ]}
    hints={["The server answers SSH, so the network path is fine. Is anything listening on the web ports? ss -tlnp shows every listening port.", "Only port 22 is listening. Nothing is on 80 or 443, so the web server program is not running. Ask the service manager: systemctl status nginx.", "The service is inactive. Start it: sudo systemctl start nginx. Then prove it with curl -I http://localhost."]}
    done="Fixed. nginx is running again. Next you would read the logs to find out who or what stopped it at 09:14."
  />
);

export const LinuxDns = () => (
  <Console
    start={P}
    brief="A script on this server that downloads updates has failed all night with 'could not resolve host'. Find out which part of the network is failing."
    suggestions={["ip route", "ping -c 2 8.8.8.8", "ping -c 2 example.com", "dig example.com", "cat /etc/resolv.conf", "dig @1.1.1.1 example.com"]}
    shows={[
      ...linuxBasics,
      { accept: /^ping (-c ?\d+ )?example\.com$/, out: ["ping: example.com: Temporary failure in name resolution"] },
      { accept: /^dig (\+short )?example\.com$/, out: [";; communications error to 10.0.2.99#53: timed out", ";; no servers could be reached"] },
      { accept: /^cat \/etc\/resolv\.conf$/, out: ["nameserver 10.0.2.99"] },
      { accept: /^dig @(1\.1\.1\.1|8\.8\.8\.8) example\.com$/, out: [";; ANSWER SECTION:", "example.com.   3600  IN  A  93.184.216.34", "", ";; SERVER: 1.1.1.1#53"] },
      { accept: /^ping (-c ?\d+ )?10\.0\.2\.99$/, out: ["From 10.0.2.15 icmp_seq=1 Destination Host Unreachable", "2 packets transmitted, 0 received, 100% packet loss"] },
    ]}
    diagnosis={{
      q: "What is the cause?",
      options: ["The server has no route to the internet", "The DNS server it is configured to use, 10.0.2.99, does not answer", "The website example.com is down", "The network cable is unplugged"],
      answer: 1,
      why: "Ping to 8.8.8.8 works, so the route is fine. Only names fail. resolv.conf points at 10.0.2.99, which times out, and asking 1.1.1.1 directly works. The fix is to point the server at a DNS server that answers.",
    }}
  />
);
