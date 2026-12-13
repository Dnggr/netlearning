"use client";
import { useState } from "react";
import { rich } from "@/lib/rich";

// ---- Defence in depth ----

const layers = [
  { name: "People", holds: "Training, reporting, strong sign-in habits" },
  { name: "Edge", holds: "Firewall, mail filter, rate limits" },
  { name: "Network", holds: "VLANs and rules between them" },
  { name: "Device", holds: "Updates, disk encryption, anti-malware" },
  { name: "Application", holds: "MFA, least privilege" },
  { name: "Data", holds: "Encryption, backups" },
];

// For each attack: what every layer does about it. `stops` is false when that layer cannot help.
const attacks: { name: "phishing" | "guessing" | "laptop"; label: string; goal: string; layers: { stops: boolean; text: string }[] }[] = [
  {
    name: "phishing",
    label: "A phishing email with a poisoned attachment",
    goal: "The malware runs, spreads to the file server and encrypts everything on it.",
    layers: [
      { stops: true, text: "The receptionist has seen the training, notices the odd sender and reports the email without opening it." },
      { stops: true, text: "The mail filter recognises the attachment as dangerous and quarantines it before it reaches the inbox." },
      { stops: false, text: "The email arrives over a path that has to stay open, so separating the network does not stop the first infection. It matters later, when the malware tries to spread." },
      { stops: true, text: "The PC is patched, so the flaw the malware relies on is closed, and the anti-malware tool kills the file when it runs." },
      { stops: true, text: "The receptionist's account has no rights on the finance share, so the malware cannot touch those files. That is **least privilege** doing its job." },
      { stops: true, text: "Files do get encrypted, but last night's backup is offline and tested. Everything is restored by lunchtime and no ransom is paid." },
    ],
  },
  {
    name: "guessing",
    label: "A bot guessing passwords on the staff login page",
    goal: "The bot signs in as a member of staff and reads what they can read.",
    layers: [
      { stops: true, text: "Staff use a password manager, so every password is long, random and used nowhere else. None of them is on the bot's list." },
      { stops: true, text: "The edge notices hundreds of failed sign-ins from one address and blocks it after a handful. That is **rate limiting**." },
      { stops: false, text: "The login page has to be reachable from the internet, so the network layer lets the traffic through." },
      { stops: false, text: "Nothing is wrong with the server itself. The bot is using the front door, exactly as a real user would." },
      { stops: true, text: "The bot finds a correct password, but the login then asks for a code from the user's phone. Without it the password is worthless. That is **MFA**." },
      { stops: false, text: "Encrypting stored data does not help here. Once someone is signed in as a valid user, the system decrypts the data for them." },
    ],
  },
  {
    name: "laptop",
    label: "A laptop stolen from a car",
    goal: "The thief reads the customer files and saved passwords on the disk.",
    layers: [
      { stops: false, text: "The owner reports it within the hour, which starts the clock on everything else. Reporting alone does not protect the disk." },
      { stops: false, text: "The laptop is outside the building. The office firewall never sees it." },
      { stops: false, text: "IT cancels the laptop's VPN certificate, so it can no longer reach the office. The files already on the disk are still there." },
      { stops: true, text: "The disk is encrypted and the screen is locked. Without the owner's sign-in, the thief has a brick with scrambled contents." },
      { stops: true, text: "IT signs the user out everywhere and resets the password, so sessions saved in the browser stop working." },
      { stops: true, text: "The customer files were never on the laptop. They live on the company's server and the laptop only viewed them." },
    ],
  },
];

// Layers of defence that can be switched off one by one, to see what catches an attack next.
export function DefenceLayers() {
  const [attack, setAttack] = useState(0);
  const [on, setOn] = useState(layers.map(() => true));
  const story = attacks[attack];
  const stoppedAt = story.layers.findIndex((layer, i) => on[i] && layer.stops);
  const reached = (i: number) => stoppedAt === -1 || i <= stoppedAt;

  return (
    <div>
      <p className="font-bold">Pick an attack. Then switch off the layer that stopped it and see what catches it next.</p>
      <div className="mt-3 grid gap-2">
        {attacks.map((option, i) => (
          <button
            key={option.name}
            aria-pressed={attack === i}
            onClick={() => {
              setAttack(i);
              setOn(layers.map(() => true));
            }}
            className={`cursor-pointer rounded-md border-2 border-ink px-3 py-2 text-left font-bold transition-transform hover:translate-x-1 ${attack === i ? "bg-ink text-on-ink" : "bg-surface"}`}
          >
            {option.label}
          </button>
        ))}
      </div>

      <ol className="mt-4 grid gap-1.5">
        {layers.map((layer, i) => {
          const result = story.layers[i];
          const stop = stoppedAt === i;
          const state = !reached(i) ? "never reached" : !on[i] ? "switched off" : stop ? "stopped here" : "gets past";
          return (
            <li key={layer.name} className={`rounded-lg border-2 border-ink transition-colors ${stop ? "bg-pair-green/20" : reached(i) ? "bg-surface" : "border-dashed bg-panel"}`}>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2">
                <label className="flex cursor-pointer items-center gap-2 font-bold">
                  <input type="checkbox" checked={on[i]} onChange={() => setOn(on.map((value, n) => (n === i ? !value : value)))} className="h-5 w-5 accent-[#2e9b57]" />
                  <span>
                    {i + 1}. {layer.name}
                  </span>
                </label>
                <span className="text-sm text-muted">{layer.holds}</span>
                <span className={`ml-auto rounded px-2 py-0.5 text-sm font-bold ${stop ? "bg-pair-green text-on-green" : state === "gets past" || state === "switched off" ? "bg-pair-brown text-on-brown" : "border border-ink bg-panel text-ink"}`}>{state}</span>
              </div>
              {reached(i) && <p className={`px-3 pb-2 text-base ${on[i] ? "" : "text-muted line-through"}`}>{rich(result.text)}</p>}
            </li>
          );
        })}
      </ol>

      <p key={`${attack}-${stoppedAt}`} role="status" className={`pop mt-3 border-l-8 bg-panel px-4 py-3 ${stoppedAt === -1 ? "border-pair-brown" : "border-pair-green"}`}>
        {stoppedAt === -1 ? (
          <>
            <strong>The attack succeeds.</strong> {story.goal} Every layer that could have helped was missing. Real break-ins look like this: not one brilliant trick, but several ordinary gaps in a row.
          </>
        ) : (
          <>
            <strong>Stopped at layer {stoppedAt + 1}, {layers[stoppedAt].name}.</strong> Untick that layer to imagine it failing. No single control is reliable, so you plan for each one to fail and put another behind it. That is <strong>defence in depth</strong>.
          </>
        )}
      </p>
    </div>
  );
}

// ---- How an attack unfolds ----

const chain = [
  {
    stage: "Look",
    formal: "Reconnaissance",
    attacker: "Reads the clinic's website and staff profiles. Learns who works at the front desk, which software the booking page uses, and what the email addresses look like.",
    see: "Almost nothing. It is public information, viewed the way any visitor would view it.",
    breaks: "Publish less. Staff lists, software version numbers and internal phone extensions help an attacker more than a customer.",
  },
  {
    stage: "Get in",
    formal: "Initial access",
    attacker: "Emails the receptionist a fake delivery notice. The link opens a copy of the clinic's sign-in page, and the receptionist types a real password into it.",
    see: "A sign-in from a country nobody works in, minutes after a strange email arrived.",
    breaks: "**MFA** makes the stolen password useless on its own. Phishing training and a one-click way to report a suspicious email catch the rest.",
  },
  {
    stage: "Get more power",
    formal: "Privilege escalation",
    attacker: "The receptionist's account cannot do much. The attacker looks for a way up: a shared spreadsheet of passwords, or an old PC that never got its updates.",
    see: "An ordinary account opening files it never opens, or trying to run admin tools.",
    breaks: "**Least privilege** and **patching**. No shared password files, and no account with more rights than its job needs.",
  },
  {
    stage: "Spread",
    formal: "Lateral movement",
    attacker: "Uses the new rights to hop from the front-desk PC to the file server, then to the server holding patient records.",
    see: "One PC suddenly talking to many machines it has never contacted before.",
    breaks: "**Segmentation**. If the front desk sits in its own VLAN with a firewall rule in the way, there is no road from that PC to the records server.",
  },
  {
    stage: "Do the damage",
    formal: "Actions on objectives",
    attacker: "Copies the patient records out, then encrypts the servers and leaves a ransom note.",
    see: "A huge upload at 3 in the morning. Then files that will not open.",
    breaks: "Alerts on unusual uploads, and **offline, tested backups** so that encrypted servers can be rebuilt without paying.",
  },
];

// An attack as a chain of stages, each one a chance to stop it.
export function AttackChain() {
  const [step, setStep] = useState(0);
  const link = chain[step];
  return (
    <div>
      <p className="font-bold">A break-in is a chain of steps, not a single moment. Follow one against a small clinic.</p>
      <ol className="mt-3 flex flex-wrap items-center gap-y-2">
        {chain.map((item, i) => (
          <li key={item.stage} className="flex items-center">
            {i > 0 && <span aria-hidden className={`h-1 w-3 sm:w-6 ${i <= step ? "bg-pair-orange" : "bg-line"}`} />}
            <button
              aria-pressed={step === i}
              aria-label={`Stage ${i + 1}: ${item.stage}`}
              onClick={() => setStep(i)}
              className={`cursor-pointer rounded-full border-2 border-ink px-3 py-1 text-base font-bold transition-transform hover:-translate-y-0.5 ${step === i ? "bg-pair-orange text-on-orange" : i < step ? "bg-ink text-on-ink" : "bg-surface"}`}
            >
              {i + 1}. {item.stage}
            </button>
          </li>
        ))}
      </ol>

      <div key={step} role="status" className="pop mt-4 grid gap-2">
        <p className="text-sm text-muted">
          Stage {step + 1} of {chain.length}. Security teams call this <strong className="text-ink">{link.formal.toLowerCase()}</strong>.
        </p>
        <p className="border-l-8 border-pair-brown bg-panel px-4 py-3">
          <strong>What the attacker does.</strong> {link.attacker}
        </p>
        <p className="border-l-8 border-pair-blue bg-panel px-4 py-3">
          <strong>What a defender could notice.</strong> {link.see}
        </p>
        <p className="border-l-8 border-pair-green bg-panel px-4 py-3">
          <strong>What breaks the chain here.</strong> {rich(link.breaks)}
        </p>
      </div>

      <div className="mt-4 flex gap-3">
        <button className="btn btn-quiet" disabled={step === 0} onClick={() => setStep(step - 1)}>
          Back
        </button>
        <button className="btn" disabled={step === chain.length - 1} onClick={() => setStep(step + 1)}>
          Next stage
        </button>
      </div>
      {step === chain.length - 1 && <p className="mt-3 font-bold">The attacker needed all five stages to work. The defender only had to break one.</p>}
    </div>
  );
}
