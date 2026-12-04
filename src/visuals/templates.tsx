"use client";
import { Template } from "./Template";

export const TemplateTests = () => (
  <Template
    title="Test table"
    text={`No. | What I am testing                         | Command (from where)             | Expected            | Result | Pass?
1   | Staff PC gets an address by DHCP           | ipconfig (Staff PC)              | 10.20.10.x /24      |        |
2   | Staff PC reaches its gateway               | ping 10.20.10.1 (Staff PC)       | Replies             |        |
3   | Staff PC reaches the file server           | ping 10.20.40.10 (Staff PC)      | Replies             |        |
4   | Staff PC reaches the internet by name      | ping www.example.com (Staff PC)  | Replies             |        |
5   | Guest PC reaches the internet              | ping 8.8.8.8 (Guest PC)          | Replies             |        |
6   | Guest PC cannot reach the file server      | ping 10.20.40.10 (Guest PC)      | No replies          |        |
7   | Trunks carry every VLAN                    | show interfaces trunk (each switch) | 10,20,30,40,99   |        |
8   | Remote login is SSH only                   | telnet 10.20.99.2 (Staff PC)     | Refused             |        |
9   | Unknown device on an access port           | Plug a second PC into Fa0/5      | Port err-disabled   |        |
10  | One uplink fails                           | Unplug Gi0/1 on ACC1, ping again | Replies continue    |        |`}
  />
);

export const TemplateWriteup = () => (
  <Template
    title="Project write-up, two pages"
    text={`PROJECT: Office network for [company], [number] users on [number] floors

1. REQUIREMENTS
   Users and devices:
   Applications that matter most:
   Acceptable downtime:
   Growth expected in three years:

2. DESIGN
   Topology chosen, and why it fits these numbers:
   Diagram: [link or image]
   What happens if each device fails:
   Single points of failure I accepted, and why:

3. ADDRESSING
   VLAN | Purpose | Subnet | Gateway | DHCP range | Room for growth

4. SECURITY
   Zones and what may talk to what:
   Device hardening (SSH, passwords, unused ports, port security):

5. STANDARDS
   Cabling:            Switching:            Wireless:

6. TESTING
   Test table: [link]
   The failure I simulated, what happened, what I changed:

7. WHAT I WOULD DO NEXT
   With more budget:
   With more time:

8. WHAT I LEARNED
   The hardest problem I hit, how I found the cause, and how I fixed it:`}
  />
);
