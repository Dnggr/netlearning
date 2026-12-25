import type { Module } from "./types";

export const module20: Module = {
  slug: "security-basics",
  title: "Cybersecurity basics",
  summary: "How attacks on ordinary people and small organisations really work, and the handful of habits that stop most of them: passwords, MFA, phishing, malware, encryption and backups. No background needed.",
  lessons: [
    {
      slug: "what-security-protects",
      title: "What security is really about",
      body: [
        "**Cybersecurity** is the work of keeping information, and the systems that hold it, safe from thieves, from accidents and from simple mistakes. It has less to do with hackers in hoodies than films suggest. Most of it is ordinary care, done every day.",
        "Every security decision protects one of three things. Together they are called the **CIA triad**, and they are the first thing any security course teaches.",
        {
          rows: [
            ["**Confidentiality**", "Only the right people can see it."],
            ["**Integrity**", "It is correct, and nobody has changed it who should not have."],
            ["**Availability**", "It is there when you need it."],
          ],
        },
        "Almost every incident you will ever read about is a failure of one of those three. Sort these.",
        { visual: "cia-sort" },
        "Three more words let you talk about danger precisely.",
        {
          rows: [
            ["**Vulnerability**", "A weakness: a missing update, a weak password, a door left unlocked."],
            ["**Threat**", "Something that could use the weakness: a criminal, a piece of malware, a flood, a careless colleague."],
            ["**Risk**", "How likely it is to happen, and how much it would hurt if it did."],
          ],
        },
        "You cannot remove every weakness, and you do not need to. Security is the craft of spending effort where the risk is highest. A blog about your cat and a hospital's patient database deserve different amounts of worry.",
        {
          real: "Most attacks are not aimed at anyone in particular. Programs sweep the whole internet all day, looking for any machine with a known weakness, and whatever answers gets attacked. You are not too small or too boring to be a target. You only have to be reachable and unpatched.",
        },
        "No single lock is trusted on its own. Security is built in layers, so that when one fails, and one always does, the next one catches the problem. That is called **defence in depth**.",
        { visual: "defence-layers" },
        {
          tip: "When you study any security tool, ask two questions. Which of the three does it protect: confidentiality, integrity or availability? And what happens when it fails? Those two questions will carry you through the whole subject.",
        },
      ],
      tricks: [
        "**CIA**: confidentiality is about secrets, integrity is about truth, availability is about access.",
        "A **vulnerability** is the hole. A **threat** is what might come through it. **Risk** is how much you should care.",
        "An attacker needs to find one gap. A defender plans for any single layer to fail.",
      ],
      check: {
        q: "Ransomware hits a hospital and staff cannot open patient records for two days. Which part of the CIA triad failed first?",
        options: ["Availability", "Confidentiality", "Integrity", "None of them, because nothing was stolen"],
        answer: 0,
        why: "The records still exist, but nobody can use them when they are needed. If the attackers also copied the records out, which modern ransomware gangs often do, confidentiality failed as well.",
      },
    },
    {
      slug: "passwords-and-mfa",
      title: "Passwords and proving who you are",
      body: [
        "Before a system lets you in, it asks two questions. Who are you? That is your user name. Can you prove it? That is **authentication**, and for most of computing history the only proof was a password.",
        "Passwords fail in three ordinary ways.",
        {
          rows: [
            ["**Guessing**", "Programs try the most common passwords first, then dictionary words with the usual tricks: a capital letter at the start, a number and an exclamation mark at the end."],
            ["**Reuse**", "A shop you used years ago is broken into and its password list is sold. Attackers then try each email and password pair on banks, email providers and everything else. This is called **credential stuffing**, and it works because people reuse passwords."],
            ["**Phishing**", "You are tricked into typing the password into a fake page. How strong it was makes no difference."],
          ],
        },
        "So what makes a password strong? Not looking complicated. A password is strong when a program would need a very long time to guess it, and that comes from **length** and **randomness**. Try some.",
        { visual: "password-lab" },
        "Two things stand out. Clever swaps, such as a zero for the letter o, add almost nothing, because guessing programs know every one of them. And a few random words beat a short jumble of symbols, while being far easier to type.",
        "Nobody can remember a different long random password for every account, and nobody should try. A **password manager** creates them, stores them encrypted and fills them in for you. You remember one strong passphrase, for the manager itself. A good manager also refuses to fill a password into a fake site, because the address does not match.",
        {
          warn: "One rule matters more than strength: never use the same password twice. When any one site is breached, and sooner or later one will be, a reused password opens all your other accounts.",
        },
        "Even a perfect password can be stolen. So important accounts ask for a second proof of a different kind. This is **multi-factor authentication**, or **MFA**. The kinds of proof are called factors.",
        { visual: "factor-sort" },
        "MFA works because the factors fail in different ways. A criminal on another continent can buy your password. They cannot also be holding your phone.",
        {
          head: ["Second factor", "How good it is"],
          rows: [
            ["A code by text message", "Much better than nothing. The weakest option, because phone numbers can be hijacked."],
            ["A code from an authenticator app", "Good. The code is made on your phone and changes every 30 seconds."],
            ["An approve prompt on your phone", "Good, as long as you only ever approve prompts you started yourself."],
            ["A security key or a passkey", "The best. It checks the site's real address before it answers, so a fake page gets nothing."],
          ],
        },
        "More and more services offer a **passkey** in place of a password. Your phone or computer keeps a secret key and proves that it holds it, once you have unlocked the device with a fingerprint, your face or a PIN. There is nothing to remember and nothing for a fake site to steal. When a service offers one, take it.",
        {
          real: "Attackers who already have a password sometimes send sign-in prompts again and again, often at night, hoping the tired owner taps Approve to make them stop. The trick is called MFA fatigue. A prompt you did not start means somebody has your password: deny it, then change the password.",
        },
      ],
      tricks: [
        "Length beats complexity. Five random words are stronger than eight strange characters.",
        "One password per account, kept in a password manager. Reuse is the real enemy.",
        "Switch on MFA for your email first. Whoever controls your email can reset every other account.",
        "A sign-in prompt you did not start is an alarm, not a nuisance. Deny it and change the password.",
      ],
      check: {
        q: "A website you use is breached and its password list leaks. Your password there was long and strong. What is the biggest danger?",
        options: ["If you reused it, attackers will try the same email and password on your other accounts", "Nothing, because the password was strong", "Your computer is now infected with malware", "The attackers can now copy your fingerprint"],
        answer: 0,
        why: "This is credential stuffing. Strength does not help once the password itself is known, and you cannot tell how well the site protected it. A unique password for every site keeps the damage to that one site.",
      },
    },
    {
      slug: "phishing",
      title: "Phishing and social engineering",
      body: [
        "The easiest way into a computer is to ask the person sitting at it. Tricking people, instead of breaking technology, is called **social engineering**. Its most common form is **phishing**: a message that pretends to come from someone you trust, sent to make you click a link, open a file or hand over a password.",
        "Phishing does not work because people are stupid. It works because it is designed to make you act before you think. Nearly every one pulls at least one of these levers.",
        {
          head: ["Lever", "What it sounds like"],
          rows: [
            ["Urgency", "Your account will be closed in 24 hours."],
            ["Authority", "This is the director. I need this done before the meeting."],
            ["Fear", "We detected an unusual sign-in. A payment has been taken."],
            ["Reward", "You are owed a refund. Claim it here."],
            ["Helpfulness", "Can you do me a quick favour? I am stuck in a meeting."],
          ],
        },
        "The feeling of being rushed is itself the warning sign. Here is a typical example. Find what is wrong with it.",
        { visual: "phish-spotter" },
        "Of everything in that email, the link matters most, because the link decides where your password goes. Reading a web address properly is a skill, and almost nobody is ever taught it.",
        "Find the first single slash after `https://`. The name just before that slash is the one that counts, and the owner is its last two parts joined by a dot. In `https://login.northbank.example/help` the owner is `northbank.example`. Anything further to the left is only a label, chosen by whoever owns that name.",
        { visual: "link-check" },
        "Phishing is not only email.",
        {
          rows: [
            ["**Smishing**", "The same trick by text message: a parcel fee, a bank alert, a message from a family member with a new number."],
            ["**Vishing**", "The same trick by phone call: this is your bank's fraud team. Callers can fake the number that shows on your screen."],
            ["**Spear phishing**", "A message written for one person, using their real name, job and colleagues, usually collected from public profiles."],
            ["**Business email compromise**", "A message that seems to come from a manager or a supplier, asking for a payment or for bank details to be changed. No link and no attachment, only a request."],
          ],
        },
        {
          warn: "A voice on the phone or a face on a video call is no longer proof of who is speaking. Both can be imitated by software. For anything that involves money or passwords, end the call and ring back on a number you already know.",
        },
        {
          tip: "When a message asks you to sign in, do not use its link at all. Open the site the way you normally do: from a bookmark, from the official app, or by typing the address. If the warning was real, it will be waiting for you there. In a few countries the ending of an address has two parts, such as .co.uk, and then the owner is the last three parts.",
        },
        {
          real: "If you do click or type something you should not have, tell IT or your bank straight away. The first hour matters more than anything else. Good workplaces thank people for reporting quickly, because the alternative is finding out three weeks later. Then change the password, starting with your email.",
        },
      ],
      tricks: [
        "Read an address from the first single slash backwards. The last name before it is who you are really talking to.",
        "Urgency is the tell. Real organisations give you time. Scams give you a deadline.",
        "Do not follow sign-in links in messages. Go to the site your usual way.",
        "Clicked something? Report it at once. Speed beats embarrassment.",
      ],
      check: {
        q: "Your bank's real site is `northbank.example`. Which of these links really leads to the bank?",
        options: ["`https://accounts.northbank.example/signin`", "`https://northbank.example.account-check.example/signin`", "`https://northbank-secure.example/signin`", "`http://northbank.example@198.51.100.7/signin`"],
        answer: 0,
        why: "Find the first single slash and read backwards. Only `accounts.northbank.example` ends in northbank.example. One link belongs to account-check.example, and northbank-secure.example is a different name with a hyphen in it. In the link with an @, everything before the @ is ignored, so it goes to a bare number.",
      },
    },
    {
      slug: "malware",
      title: "Malware and how it gets in",
      body: [
        "**Malware** is any software written to do harm: to steal, spy, destroy or hold to ransom. The word is short for malicious software. People say virus for all of it, but a virus is only one kind, and the differences tell you how each one spreads and how to stop it.",
        { visual: "malware-match" },
        "The three oldest kinds differ in how they travel. A **virus** hides inside a file and spreads when people open that file. A **worm** moves across the network by itself, with nobody clicking anything. A **trojan** looks like something you want, so you install it yourself.",
        "Malware has to arrive somehow. There are only a handful of ways in, and each one has a matching defence.",
        {
          head: ["How it gets in", "What stops it"],
          rows: [
            ["An attachment or a link in a message", "Pausing before you open anything you did not expect. Mail filters catch most of them, never all."],
            ["A flaw in software that has not been updated", "Installing updates promptly. This is the one way in that needs no mistake from you at all."],
            ["A download that pretends to be something else: a free game, a cracked program, a fake update", "Installing software only from the official store or from the maker's own site."],
            ["A USB stick that was found or borrowed", "Not plugging in a stick you cannot vouch for."],
            ["A stolen or guessed password", "Unique passwords and MFA, from the last lesson."],
          ],
        },
        "Notice how ordinary that list is. Three habits do most of the work.",
        {
          rows: [
            ["**Update**", "Switch on automatic updates for the operating system, the browser and your apps. An update is very often the fix for a hole that attackers already know about."],
            ["**Use an ordinary account**", "Do your daily work without administrator rights. Malware runs with the rights of whoever opened it, so less power for you means less power for it. The idea is called **least privilege**."],
            ["**Back up**", "Keep a copy of what matters somewhere the malware cannot reach."],
          ],
        },
        "Backups deserve a closer look, because they are the one defence that still works after everything else has failed. The classic rule is **3-2-1**: three copies of your data, on two different kinds of storage, with one copy kept somewhere else. A cloud backup service, plus an external drive that you unplug afterwards, covers it.",
        {
          warn: "A backup that is always connected is not safe from **ransomware**, which encrypts every drive it can reach, including a plugged-in backup drive and folders that sync to the cloud. At least one copy has to be offline, or protected against being changed. And a backup you have never tried to restore is only a hope.",
        },
        "Anti-malware software, such as the Defender tool built into Windows, is a worthwhile last layer. It recognises known malware and suspicious behaviour. It does not replace the habits above, and it cannot catch something brand new every time.",
        {
          real: "Ransomware gangs run like businesses, with help desks and negotiators. Many now steal a copy of the data before they encrypt it, and threaten to publish it if nobody pays. That is why a backup alone no longer ends the problem, and why keeping them out in the first place matters so much. Police and national security agencies advise against paying: it funds the next attack, and nothing guarantees you get your data back.",
        },
        {
          tip: "Signs worth acting on: a machine that is suddenly slow, a browser with a new home page or toolbars you did not add, security software that has been switched off, or friends receiving messages you did not send. Disconnect the device from the network and ask for help. Do not use it for banking in the meantime.",
        },
      ],
      tricks: [
        "A **virus** needs you to open something. A **worm** spreads by itself. A **trojan** is disguised as something you want.",
        "Updates are the defence that works while you sleep. Turn on automatic updates everywhere.",
        "**3-2-1**: three copies, two kinds of storage, one kept elsewhere. Then test a restore.",
        "An unexpected request to enable macros, or to install an update from a web page, is malware until proven otherwise.",
      ],
      check: {
        q: "A worm gets into an office and within minutes every PC is infected. How is that possible?",
        options: ["A worm spreads across the network by itself, through a flaw the PCs have in common", "Every member of staff opened the same attachment at the same moment", "The anti-malware software copied it to each PC", "Worms travel through the power cables"],
        answer: 0,
        why: "A worm needs no clicks. If the same unpatched flaw exists on every PC, one infection is enough. Patching closes the flaw, and splitting the network into segments limits how far a worm can reach.",
      },
    },
    {
      slug: "encryption",
      title: "Encryption, hashing and HTTPS",
      body: [
        "**Encryption** scrambles information so that only someone with the right **key** can read it. The scrambling method is public, and anyone may study it. The secret is the key. Start with the oldest method there is.",
        { visual: "cipher-lab" },
        "That cipher falls in seconds, because it has only 25 possible keys. Modern encryption rests on the same principle, a known method and a secret key, with one difference: the number of keys. The standard used today is called **AES**, and its strongest form has more possible keys than there are atoms in the Earth. Trying them all is not slow. It is impossible.",
        "There are two families, and real systems use both together.",
        {
          rows: [
            ["**Symmetric**", "One key locks and unlocks. It is fast, and it is used for the data itself. The difficulty is getting the key to the other person without anyone else seeing it."],
            ["**Asymmetric**", "A matched pair of keys. The **public key** can be handed to anyone, and it only locks. The **private key** never leaves its owner, and it is the only thing that unlocks. This solves the delivery problem, and it is how two strangers on the internet agree on a secret."],
          ],
        },
        "The pair also works the other way round. Something sealed with a private key can be checked by anyone who has the matching public key, which proves who sent it and that nobody altered it. That is a **digital signature**, and certificates and software updates depend on it.",
        "Encryption protects data in two situations. **In transit**, while it travels across a network: that is what HTTPS and VPNs do. And **at rest**, while it sits on a disk: that is what full-disk encryption on a laptop or a phone does.",
        "A **hash** is a different tool, and it is often confused with encryption. A hash function turns any amount of data into a short fingerprint of fixed length. The same input always gives the same fingerprint. The smallest change gives a completely different one. And it only goes one way: there is no key, and no way to turn a fingerprint back into the data.",
        { visual: "hash-lab" },
        "Hashes do two jobs that you rely on every day.",
        {
          rows: [
            ["Checking that nothing changed", "A publisher lists the hash of a download. If your copy gives the same hash, not one bit was altered on the way. That is integrity."],
            ["Storing passwords", "A well-built site never stores your password, only a hash of it. When you sign in, it hashes what you typed and compares the two. If the database is stolen, the thieves get fingerprints, not passwords."],
          ],
        },
        "Stolen hashes can still be attacked, by hashing billions of guesses and looking for a match. That is why a weak password falls even when the site did everything right. Good sites add a random value called a **salt** to each password before hashing it, and use hash functions that are slow on purpose, so that every guess costs the attacker time.",
        "Now put it all together. **HTTPS** is ordinary web traffic sent through an encrypted tunnel called **TLS**. Setting up that tunnel uses everything in this lesson.",
        { visual: "tls-handshake" },
        {
          warn: "The padlock in the address bar means the connection is encrypted and the certificate matches the name in the address. It does not mean the site is honest. Phishing sites have padlocks too. You still have to read the name.",
        },
        {
          real: "In a café, everyone shares the Wi-Fi and anyone can capture the traffic in the air. With HTTPS they can see which sites you visit, but not what you send or read. That is why nearly every site uses it now, and why a browser warning about a certificate deserves respect. It is the one moment your browser is telling you that the other end may not be who it claims to be.",
        },
      ],
      tricks: [
        "Encryption goes both ways, with a key. Hashing goes one way, with no key. If you can get the original back, it was not a hash.",
        "The method is public and the key is secret. Be wary of any product that keeps its method secret instead.",
        "The padlock says private, not trustworthy.",
        "Same input, same hash. One changed character, a completely different hash.",
      ],
      check: {
        q: "A well-built site stores a hash of your password, not the password itself. Why?",
        options: ["If the database is stolen, the thieves do not get the passwords themselves", "A hash can be turned back into the password if you forget it", "It lets the support staff read your password safely", "A hash takes up less space than a password"],
        answer: 0,
        why: "A hash cannot be reversed, so the site can check your password without ever keeping it. This is also why an honest site can only reset a forgotten password, and can never tell you what it was.",
      },
    },
    {
      slug: "safe-habits",
      title: "Ten habits that stop most attacks",
      body: [
        "You now know how the common attacks work. The good news is how few habits it takes to stop most of them. None of them needs special software or deep knowledge. This lesson turns the module into a list you can act on today.",
        { visual: "security-checklist" },
        "A few of those lines deserve a little more explanation.",
        "**Your email account is the master key.** Almost every other account can be reset by a message sent to your email. Whoever controls it controls the rest. Give it your strongest unique password, and MFA, before anything else.",
        "**Your home router is a computer too.** It arrived with an admin password, often printed on a sticker or shared by every unit of the same model. Change it. Use **WPA2** or **WPA3** for the Wi-Fi with a long passphrase, let the router update itself if it can, and put visitors and smart gadgets on the guest network, away from your laptop.",
        "**Public Wi-Fi is fine for most things now**, because HTTPS encrypts what you send. Two cautions remain. Never click through a certificate warning on a public network. And check the network's name with the staff, because anyone can set up a hotspot called Free Airport WiFi. A fake hotspot with a convincing name is called an **evil twin**. A **VPN** adds a second encrypted tunnel, which helps on networks you do not trust, and it is also how staff reach an office network from outside.",
        "**Share less than you could.** Your pet's name, your birthday and your first school are the answers to most security questions, and the raw material for a convincing spear-phishing email. What you post in public is research for anyone who wants to impersonate you or to fool you.",
        "Things will still go wrong sometimes. What you do in the first hour decides how much it costs.",
        {
          head: ["If this happens", "Do this first"],
          rows: [
            ["You typed a password into a site you now doubt", "Change that password at once from the real site, and anywhere else you used it. Check that MFA is on."],
            ["Your phone or laptop is lost or stolen", "Use the find-my-device service to lock or erase it. Change your email password. Tell your workplace if it held work accounts."],
            ["You get a sign-in alert or an MFA prompt you did not start", "Deny it and change the password. Somebody has it."],
            ["Your bank card details have been used", "Call the bank on the number printed on the card."],
            ["Your computer behaves as if it is infected", "Disconnect it from the network and ask for help. Do not sign in to anything important from it."],
          ],
        },
        {
          real: "Security people have a saying: you do not have to outrun the bear, only the other campers. Automated attacks go for the easiest targets first. Unique passwords, MFA and automatic updates take you out of that group, and most attackers never try anything harder.",
        },
        {
          tip: "Pick the first unticked line in the checklist and do it now, before the next lesson. One real change is worth more than ten good intentions. Then help someone in your family do the same. Explaining it is the best way to learn it.",
        },
        "Next comes Attacks and defences, where you stop protecting one person and start protecting a whole network. It uses the Linux terminal and what you know about addresses and ports, so this is a good moment to work through Linux from zero if you have not done so yet.",
      ],
      tricks: [
        "Email first: a unique password and MFA. It is the reset button for everything else.",
        "Automatic updates on every device, the router included.",
        "A backup you have restored from once is a backup. Anything else is a hope.",
        "When something feels wrong, act within the hour. Speed limits the damage.",
      ],
      check: {
        q: "You have time for only one thing today. Which protects the most?",
        options: ["Giving your email account a unique password and switching on MFA", "Changing the name of your Wi-Fi network", "Covering your laptop camera", "Clearing your browser history"],
        answer: 0,
        why: "Your email can reset nearly every other account, so protecting it protects them all. The other three do little or nothing against the common attacks.",
      },
    },
  ],
  quiz: [
    { q: "Which of these is a failure of integrity?", options: ["An attacker changes the amount on an invoice", "A server is offline during a power cut", "A stranger reads a private message", "A website is slow on a busy day"], answer: 0, why: "Integrity means the data is still correct. A power cut and a slow site are availability problems, and a stranger reading a message is a confidentiality problem." },
    { q: "What is the difference between a vulnerability and a threat?", options: ["A vulnerability is a weakness, and a threat is something that could use it", "A vulnerability is an attacker, and a threat is a weakness", "They are two words for the same thing", "A vulnerability exists only in hardware, and a threat only in software"], answer: 0, why: "An unpatched server is a vulnerability. The criminal scanning for unpatched servers is the threat. Risk is how likely the two are to meet, and how much it would hurt." },
    { q: "What makes a password strong against a guessing program?", options: ["Length and randomness", "Swapping letters for look-alike symbols", "Putting the year on the end", "Changing it every week"], answer: 0, why: "Guessing programs know the common words, the look-alike swaps and the usual endings. What they cannot shortcut is a long password with no pattern." },
    { q: "What is credential stuffing?", options: ["Trying user names and passwords leaked from one site on many other sites", "Trying every possible password on one account, in order", "Sending the same phishing email to thousands of people", "Filling a password box with random characters to crash a site"], answer: 0, why: "It relies entirely on people reusing passwords. A unique password for every account defeats it." },
    { q: "Which second factor protects best against a fake sign-in page?", options: ["A security key or a passkey", "A code sent by text message", "A second password", "A security question"], answer: 0, why: "A key or passkey checks the real address of the site before it answers, so a look-alike page gets nothing. A code can be typed into a fake page just as a password can." },
    { q: "A text says a parcel is being held and you must pay a small fee within two hours. What is the clearest warning sign?", options: ["The pressure to act quickly", "That it mentions a parcel", "That it arrived in the morning", "That it uses a company name"], answer: 0, why: "A deadline is there to stop you thinking. Check the delivery in the courier's own app or site, not through the link in the message." },
    { q: "Who owns the site in `https://secure.payments.shopwell.example/login`?", options: ["`shopwell.example`", "`secure.payments`", "`payments.shopwell`", "`login`"], answer: 0, why: "Read backwards from the first single slash: the last two parts before it are the owner. secure and payments are labels chosen by that owner, and login is a page on the site." },
    { q: "Which kind of malware spreads from machine to machine with nobody clicking anything?", options: ["A worm", "A trojan", "A virus", "Spyware"], answer: 0, why: "A worm moves by itself through an unpatched flaw. A virus needs someone to open an infected file, and a trojan needs someone to install it." },
    { q: "Why should one backup copy be kept offline?", options: ["Ransomware encrypts every drive and synced folder it can reach, connected backups included", "Offline drives are faster than online ones", "Online backups never work", "An offline copy does not need testing"], answer: 0, why: "A backup the malware can reach is a backup the malware can destroy. An unplugged drive, or a service that keeps old versions safe from change, survives." },
    { q: "What does the padlock in a browser's address bar tell you?", options: ["The connection is encrypted, and the certificate matches the site's name", "The site has been inspected and is safe to trust", "The site cannot contain malware", "Your password is strong enough"], answer: 0, why: "The padlock is about the connection, not the character of the site. Anyone can get a certificate for a name they own, including a scammer." },
    { q: "Which statement about a hash is true?", options: ["It cannot be turned back into the original data", "It can be unlocked with the right key", "Two different files usually give the same hash", "It is always longer than the data it came from"], answer: 0, why: "A hash is a one-way fingerprint with no key. That is what makes it right for checking files and for storing passwords." },
  ],
  tips: [
    "You do not need to be technical to be secure. Four habits cover most of it: unique passwords, MFA, updates and backups.",
    "Protect your email account first. It resets everything else.",
    "Urgency is a warning sign. Slow down exactly when a message tells you to hurry.",
    "Read the name before the first single slash. That is who you are talking to.",
    "Report mistakes quickly. The first hour matters most.",
  ],
};
