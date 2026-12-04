"use client";
import { toggleDone, useProgress } from "@/lib/progress";

// A list to tick off. Ticks are saved with the rest of the learner's progress, under `prefix`.
export function Checklist({ prefix, intro, ready, items }: { prefix: string; intro: string; ready: string; items: string[][] }) {
  const { done } = useProgress();
  const count = items.filter(([id]) => done.includes(`${prefix}/${id}`)).length;
  return (
    <div>
      <p className="font-bold">{intro}</p>
      <ul className="mt-3 grid gap-1.5">
        {items.map(([id, text]) => {
          const ticked = done.includes(`${prefix}/${id}`);
          return (
            <li key={id}>
              <label className={`flex cursor-pointer items-start gap-3 rounded-md border-2 border-ink px-3 py-2 transition-transform hover:translate-x-1 ${ticked ? "bg-pair-green/15" : "bg-surface"}`}>
                <input type="checkbox" checked={ticked} onChange={() => toggleDone(`${prefix}/${id}`)} className="mt-1.5 h-5 w-5 flex-none accent-[#2e9b57]" />
                <span>{text}</span>
              </label>
            </li>
          );
        })}
      </ul>
      <p role="status" className="mt-3 font-bold">
        {count} of {items.length} ticked. {count === items.length ? ready : "Each unticked line is your next piece of work."}
      </p>
    </div>
  );
}

const ccna = [
  ["subnet", "I can subnet any /24 to /30 in my head in under a minute."],
  ["tables", "I can read a routing table and say which route a packet takes."],
  ["vlan", "I can configure VLANs, a trunk and inter-VLAN routing without notes."],
  ["stp", "I can find the root bridge and the blocked port in a diagram."],
  ["ospf", "I can configure single-area OSPF and explain how neighbours form."],
  ["acl", "I can write a standard and an extended ACL and say where to apply each."],
  ["services", "I can configure DHCP, NAT and NTP on a router."],
  ["security", "I can configure SSH and port security, and explain DHCP snooping."],
  ["wireless", "I can describe how access points and a controller work together, and WPA2 versus WPA3."],
  ["automation", "I can read a JSON document and explain what a REST API and a controller do."],
  ["labs", "I have built every lab topic myself in a simulator, at least twice."],
  ["mocks", "I score above 85% on full timed practice exams, more than once."],
];

export const CcnaChecklist = () => <Checklist prefix="ccna" intro="Book the exam when you can tick every line honestly." ready="You are ready." items={ccna} />;

const capstone = [
  ["brief", "I wrote down the requirements: users, rooms, applications, uptime, budget, growth."],
  ["diagram", "I drew a physical diagram and a logical diagram, with every link and VLAN labelled."],
  ["addresses", "I made an address table: every VLAN, subnet, gateway and fixed address."],
  ["build", "I built the network in Packet Tracer with VLANs, trunks and inter-VLAN routing."],
  ["services", "DHCP hands out addresses in every VLAN, and the network reaches a simulated internet."],
  ["security", "SSH only, unused ports off, port security on access ports, and guests cannot reach staff."],
  ["test", "I have a test table: what I tested, the command, the expected result and the real result."],
  ["failure", "I unplugged one link or device, recorded what happened, and wrote down what I learned."],
  ["configs", "I saved every device's configuration to a text file."],
  ["writeup", "I wrote the project up in two pages using the template."],
  ["share", "I put the diagrams, configurations and write-up somewhere I can link to from my CV."],
  ["explain", "I can present the whole project out loud in five minutes without notes."],
];
export const CapstoneChecklist = () => <Checklist prefix="capstone" intro="The project is finished when every line is true." ready="You have a project to show an employer." items={capstone} />;
