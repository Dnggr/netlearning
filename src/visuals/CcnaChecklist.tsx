"use client";
import { toggleDone, useProgress } from "@/lib/progress";

const items = [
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

// Ticks are saved with the rest of the learner's progress.
export function CcnaChecklist() {
  const { done } = useProgress();
  const count = items.filter(([id]) => done.includes(`ccna/${id}`)).length;
  return (
    <div>
      <p className="font-bold">Book the exam when you can tick every line honestly.</p>
      <ul className="mt-3 grid gap-1.5">
        {items.map(([id, text]) => {
          const ticked = done.includes(`ccna/${id}`);
          return (
            <li key={id}>
              <label className={`flex cursor-pointer items-start gap-3 rounded-md border-2 border-ink px-3 py-2 transition-transform hover:translate-x-1 ${ticked ? "bg-pair-green/15" : "bg-surface"}`}>
                <input type="checkbox" checked={ticked} onChange={() => toggleDone(`ccna/${id}`)} className="mt-1.5 h-5 w-5 flex-none accent-[#2e9b57]" />
                <span>{text}</span>
              </label>
            </li>
          );
        })}
      </ul>
      <p role="status" className="mt-3 font-bold">
        {count} of {items.length} ticked. {count === items.length ? "You are ready." : "Each unticked line is your next study session."}
      </p>
    </div>
  );
}
