"use client";
import { IosSim, type IosStep } from "./IosSim";

const en = /^en(able)?$/;
const conf = /^conf(ig(ure)?)? t(erm(inal)?)?$/;
const fa = (n: string) => new RegExp(`^int(erface)? (f|fa|fastethernet) ?${n}$`);
const gi = (n: string) => new RegExp(`^int(erface)? (g|gi|gig|gigabitethernet) ?${n.replace(".", "\\.")}$`);
const noShut = /^no shut(down)?$/;
const ip = (addr: string, mask: string) => new RegExp(`^ip add(ress)? ${addr.replaceAll(".", "\\.")} ${mask.replaceAll(".", "\\.")}$`);

const basics: IosStep[] = [
  { goal: "Enter privileged mode, where you can see everything on the device.", accept: en, show: "enable", prompt: "Switch#" },
  { goal: "Enter global configuration mode, where you can change things.", accept: conf, show: "configure terminal", prompt: "Switch(config)#" },
  { goal: "Name this switch SW1.", accept: /^hostname sw1$/, show: "hostname SW1", prompt: "SW1(config)#" },
  { goal: "Protect privileged mode with an encrypted password. Choose any password.", accept: /^enable secret \S+$/, show: "enable secret Net-Learn1", prompt: "SW1(config)#" },
  { goal: "Scramble the other passwords stored in the configuration.", accept: /^service password-encryption$/, show: "service password-encryption", prompt: "SW1(config)#" },
  { goal: "Leave configuration mode.", accept: /^(end|exit)$/, show: "end", prompt: "SW1#", output: ["%SYS-5-CONFIG_I: Configured from console by console"] },
  { goal: "Save your work, or it is gone after the next restart.", accept: /^(copy run(ning-config)? start(up-config)?|wr(ite)?( mem(ory)?)?)$/, show: "copy running-config startup-config", prompt: "SW1#", output: ["Building configuration...", "[OK]"] },
];

const vlans: IosStep[] = [
  { goal: "Enter global configuration mode.", accept: conf, show: "configure terminal", prompt: "SW1(config)#" },
  { goal: "Create VLAN 10.", accept: /^vlan 10$/, show: "vlan 10", prompt: "SW1(config-vlan)#" },
  { goal: "Name it SALES.", accept: /^name sales$/, show: "name SALES", prompt: "SW1(config-vlan)#" },
  { goal: "Create VLAN 20.", accept: /^vlan 20$/, show: "vlan 20", prompt: "SW1(config-vlan)#" },
  { goal: "Name it IT.", accept: /^name it$/, show: "name IT", prompt: "SW1(config-vlan)#" },
  { goal: "Go to port FastEthernet0/1, where a Sales PC is plugged in.", accept: fa("0/1"), show: "interface fastethernet0/1", prompt: "SW1(config-if)#" },
  { goal: "Make it an access port: a port for one end device.", accept: /^sw(itchport)? mode acc(ess)?$/, show: "switchport mode access", prompt: "SW1(config-if)#" },
  { goal: "Put the port in VLAN 10.", accept: /^sw(itchport)? acc(ess)? vlan 10$/, show: "switchport access vlan 10", prompt: "SW1(config-if)#" },
  { goal: "Return to privileged mode.", accept: /^end$/, show: "end", prompt: "SW1#" },
  {
    goal: "Check your work.",
    accept: /^sh(ow)? vlan( br(ief)?)?$/,
    show: "show vlan brief",
    prompt: "SW1#",
    output: ["VLAN Name       Status    Ports", "---- ---------- --------- --------------------", "1    default    active    Fa0/2, Fa0/3, Fa0/4", "10   SALES      active    Fa0/1", "20   IT         active"],
  },
];

const trunk: IosStep[] = [
  { goal: "Go to GigabitEthernet0/1, the port that leads to the router.", accept: gi("0/1"), show: "interface gigabitethernet0/1", prompt: "SW1(config-if)#" },
  { goal: "Make it a trunk, so that it carries more than one VLAN.", accept: /^sw(itchport)? mode trunk$/, show: "switchport mode trunk", prompt: "SW1(config-if)#" },
  { goal: "Allow only VLANs 10 and 20 across it.", accept: /^sw(itchport)? trunk allowed vlan 10, ?20$/, show: "switchport trunk allowed vlan 10,20", prompt: "SW1(config-if)#" },
  { goal: "Return to privileged mode.", accept: /^end$/, show: "end", prompt: "SW1#" },
  {
    goal: "Check that the trunk is up.",
    accept: /^sh(ow)? int(erfaces?)? trunk$/,
    show: "show interfaces trunk",
    prompt: "SW1#",
    output: ["Port      Mode   Encapsulation  Status     Native vlan", "Gi0/1     on     802.1q         trunking   1", "", "Port      Vlans allowed on trunk", "Gi0/1     10,20"],
  },
];

const stick: IosStep[] = [
  { goal: "Create a sub-interface for VLAN 10 on GigabitEthernet0/0. Name it 0/0.10.", accept: gi("0/0.10"), show: "interface gigabitethernet0/0.10", prompt: "R1(config-subif)#" },
  { goal: "Tell it to read the 802.1Q tag for VLAN 10.", accept: /^encap(sulation)? dot1q 10$/, show: "encapsulation dot1q 10", prompt: "R1(config-subif)#" },
  { goal: "Give it the gateway address for VLAN 10: 192.168.10.1, mask 255.255.255.0.", accept: ip("192.168.10.1", "255.255.255.0"), show: "ip address 192.168.10.1 255.255.255.0", prompt: "R1(config-subif)#" },
  { goal: "Create the sub-interface for VLAN 20: 0/0.20.", accept: gi("0/0.20"), show: "interface gigabitethernet0/0.20", prompt: "R1(config-subif)#" },
  { goal: "Tell it to read the tag for VLAN 20.", accept: /^encap(sulation)? dot1q 20$/, show: "encapsulation dot1q 20", prompt: "R1(config-subif)#" },
  { goal: "Give it the gateway address for VLAN 20: 192.168.20.1, mask 255.255.255.0.", accept: ip("192.168.20.1", "255.255.255.0"), show: "ip address 192.168.20.1 255.255.255.0", prompt: "R1(config-subif)#" },
  { goal: "Go to the physical port, GigabitEthernet0/0.", accept: gi("0/0"), show: "interface gigabitethernet0/0", prompt: "R1(config-if)#" },
  { goal: "Switch it on. Router ports stay off until you say otherwise.", accept: noShut, show: "no shutdown", prompt: "R1(config-if)#", output: ["%LINK-5-CHANGED: Interface GigabitEthernet0/0, changed state to up"] },
];

const router: IosStep[] = [
  { goal: "Enter privileged mode.", accept: en, show: "enable", prompt: "Router#" },
  { goal: "Enter global configuration mode.", accept: conf, show: "configure terminal", prompt: "Router(config)#" },
  { goal: "Name this router R1.", accept: /^hostname r1$/, show: "hostname R1", prompt: "R1(config)#" },
  { goal: "Go to GigabitEthernet0/0, the port facing your own network.", accept: gi("0/0"), show: "interface gigabitethernet0/0", prompt: "R1(config-if)#" },
  { goal: "Give it the address 192.168.1.1 with the mask 255.255.255.0.", accept: ip("192.168.1.1", "255.255.255.0"), show: "ip address 192.168.1.1 255.255.255.0", prompt: "R1(config-if)#" },
  { goal: "Switch the port on.", accept: noShut, show: "no shutdown", prompt: "R1(config-if)#", output: ["%LINK-5-CHANGED: Interface GigabitEthernet0/0, changed state to up"] },
  { goal: "Go to GigabitEthernet0/1, the port facing your provider.", accept: gi("0/1"), show: "interface gigabitethernet0/1", prompt: "R1(config-if)#" },
  { goal: "Give it the address 203.0.113.2 with the mask 255.255.255.252.", accept: ip("203.0.113.2", "255.255.255.252"), show: "ip address 203.0.113.2 255.255.255.252", prompt: "R1(config-if)#" },
  { goal: "Switch the port on.", accept: noShut, show: "no shutdown", prompt: "R1(config-if)#", output: ["%LINK-5-CHANGED: Interface GigabitEthernet0/1, changed state to up"] },
  { goal: "Go back to global configuration mode.", accept: /^exit$/, show: "exit", prompt: "R1(config)#" },
  { goal: "Add a default route: send everything else to the provider at 203.0.113.1.", accept: /^ip route 0\.0\.0\.0 0\.0\.0\.0 203\.0\.113\.1$/, show: "ip route 0.0.0.0 0.0.0.0 203.0.113.1", prompt: "R1(config)#" },
  { goal: "Return to privileged mode.", accept: /^end$/, show: "end", prompt: "R1#" },
  {
    goal: "Look at the routing table.",
    accept: /^sh(ow)? ip ro(ute)?$/,
    show: "show ip route",
    prompt: "R1#",
    output: ["Gateway of last resort is 203.0.113.1 to network 0.0.0.0", "", "C    192.168.1.0/24 is directly connected, GigabitEthernet0/0", "C    203.0.113.0/30 is directly connected, GigabitEthernet0/1", "S*   0.0.0.0/0 [1/0] via 203.0.113.1"],
  },
];

const dhcp: IosStep[] = [
  { goal: "Keep addresses 192.168.10.1 to 192.168.10.20 out of the pool. They are for the router, servers and printers.", accept: /^ip dhcp excluded-address 192\.168\.10\.1 192\.168\.10\.20$/, show: "ip dhcp excluded-address 192.168.10.1 192.168.10.20", prompt: "R1(config)#" },
  { goal: "Create a DHCP pool called SALES.", accept: /^ip dhcp pool sales$/, show: "ip dhcp pool SALES", prompt: "R1(dhcp-config)#" },
  { goal: "Say which network the pool serves: 192.168.10.0, mask 255.255.255.0.", accept: /^network 192\.168\.10\.0 255\.255\.255\.0$/, show: "network 192.168.10.0 255.255.255.0", prompt: "R1(dhcp-config)#" },
  { goal: "Tell clients that their default gateway is 192.168.10.1.", accept: /^default-router 192\.168\.10\.1$/, show: "default-router 192.168.10.1", prompt: "R1(dhcp-config)#" },
  { goal: "Tell clients to use the DNS server at 192.168.10.5.", accept: /^dns-server 192\.168\.10\.5$/, show: "dns-server 192.168.10.5", prompt: "R1(dhcp-config)#" },
  { goal: "Return to privileged mode.", accept: /^end$/, show: "end", prompt: "R1#" },
  {
    goal: "See which addresses have been handed out.",
    accept: /^sh(ow)? ip dhcp bind(ing)?$/,
    show: "show ip dhcp binding",
    prompt: "R1#",
    output: ["IP address       Client-ID/Hardware address   Lease expiration   Type", "192.168.10.21    0100.5e3c.5282.1a            1 day              Automatic"],
  },
];

const secure: IosStep[] = [
  { goal: "Set the domain name netlearning.local. The switch needs one before it can make encryption keys.", accept: /^ip domain[- ]name netlearning\.local$/, show: "ip domain-name netlearning.local", prompt: "SW1(config)#" },
  { goal: "Generate the RSA keys that SSH uses.", accept: /^crypto key gen(erate)? rsa( .*)?$/, show: "crypto key generate rsa", prompt: "SW1(config)#", output: ["The name for the keys will be: SW1.netlearning.local", "% Generating 2048 bit RSA keys, keys will be non-exportable...[OK]"] },
  { goal: "Create a user called admin with an encrypted password of your choice.", accept: /^username admin (privilege 15 )?secret \S+$/, show: "username admin secret Net-Learn1", prompt: "SW1(config)#" },
  { goal: "Go to the lines used for remote logins.", accept: /^line vty 0 (4|15)$/, show: "line vty 0 4", prompt: "SW1(config-line)#" },
  { goal: "Allow SSH only. This switches Telnet off.", accept: /^transport input ssh$/, show: "transport input ssh", prompt: "SW1(config-line)#" },
  { goal: "Make those lines check the list of local users.", accept: /^login local$/, show: "login local", prompt: "SW1(config-line)#" },
  { goal: "Go back to global configuration mode.", accept: /^exit$/, show: "exit", prompt: "SW1(config)#" },
  { goal: "Go to FastEthernet0/24, a port nobody uses.", accept: fa("0/24"), show: "interface fastethernet0/24", prompt: "SW1(config-if)#" },
  { goal: "Switch the unused port off.", accept: /^shut(down)?$/, show: "shutdown", prompt: "SW1(config-if)#", output: ["%LINK-5-CHANGED: Interface FastEthernet0/24, changed state to administratively down"] },
];

export const IosBasics = () => <IosSim start="Switch>" steps={basics} done="The switch has a name, a password and a saved configuration." />;
export const IosVlans = () => <IosSim start="SW1#" steps={vlans} done="VLANs 10 and 20 exist, and port 1 is in Sales." />;
export const IosTrunk = () => <IosSim start="SW1(config)#" steps={trunk} done="The trunk carries VLANs 10 and 20 to the router." />;
export const IosStick = () => <IosSim start="R1(config)#" steps={stick} done="The router is now the gateway for both VLANs, so they can reach each other." />;
export const IosRouter = () => <IosSim start="Router>" steps={router} done="The router connects your network to the provider." />;
export const IosDhcp = () => <IosSim start="R1(config)#" steps={dhcp} done="The router now hands out addresses to the Sales VLAN." />;
export const IosSecure = () => <IosSim start="SW1(config)#" steps={secure} done="Remote access is SSH only, and the unused port is off." />;
