import type { Module } from "./types";

export const module34: Module = {
  slug: "web-security",
  title: "How websites are attacked and defended",
  summary:
    "Most attacks today aim at websites. See the famous holes for yourself in safe labs: text that turns into commands, comments that turn into programs, and numbers that open other people's pages. Then learn how each one is closed.",
  lessons: [
    {
      slug: "never-trust-the-browser",
      title: "The one rule: never trust the browser",
      body: [
        "A website is a talk between two computers. Your **browser** asks. The **server** answers, and it often looks things up in a **database**, which is a big, ordered store of facts.",
        "Here is the thing that new builders forget. The server belongs to the company. The browser belongs to the visitor. Everything that comes from the browser was in the visitor's hands, so the visitor could have changed it.",
        "Think of a shop where you fill in your own price tags. Most people are honest. The shop still needs to check the tags at the till.",
        { visual: "trust-sort" },
        "So a check in the page is only a help for honest people. It can say at once that a date is wrong. The check that protects the site must be made again on the server, where no visitor can reach it.",
        "Nearly every hole in this module comes from breaking this one rule. Someone trusted what came in.",
        {
          head: ["What was trusted", "What goes wrong"],
          rows: [
            ["Text that goes in a database question", "**SQL injection**"],
            ["Text that is shown to others", "**Cross-site scripting**, or XSS"],
            ["The number in the address", "**Broken access control**"],
            ["The ticket that says who you are", "Stolen sessions"],
          ],
        },
        {
          real: "There is a free, worldwide list of the biggest dangers for websites, called the **OWASP Top 10**. It is made by volunteers, and companies ask about it in job interviews. Broken access control is at the very top.",
        },
        {
          warn: "Try these ideas only in the labs on this page, or on practice sites that you run on your own computer. To try them on a real website without written permission is a crime, even if you mean well and break nothing.",
        },
      ],
      tricks: ["The browser belongs to the visitor. So does everything it sends.", "Hidden is not the same as protected.", "Check in the page to be kind. Check on the server to be safe."],
      check: {
        q: "A shop puts the price in a hidden field of the order form. Why is that a mistake?",
        options: ["The visitor can change it before it is sent", "Hidden fields make a page slow", "Prices are not allowed in forms", "The price may be too long for the field"],
        answer: 0,
        why: "Hidden only means not drawn on the screen. The visitor's own browser holds the form. The server must take the price from its own database.",
      },
    },
    {
      slug: "sql-injection",
      title: "SQL injection: text that turns into a command",
      body: [
        "Databases have their own language, called **SQL**. A question in SQL looks almost like English: `SELECT * FROM members WHERE name = 'Mia'`. It means: show me every member whose name is Mia. The quote marks show where the name starts and ends.",
        "Now a site lets you type the name. A careless builder takes your text and glues it between the quote marks. What if your text has a quote mark in it, too?",
        { visual: "query-lab" },
        "That is **SQL injection**. The database got one long line and could not tell which part came from the builder and which part from you.",
        "Imagine a note to a shopkeeper that says: give this child ___. A child writes in the gap: an apple. And also all the sweets. The shopkeeper reads one note and obeys all of it.",
        "The cure is simple and complete. Send the question and the text **apart**. The question has a `?` where the text belongs. This is called a **parameterised query**.",
        {
          code: '# Dangerous: the text is glued in\ndb.run("SELECT * FROM members WHERE name = \'" + name + "\'")\n\n# Safe: the text is sent apart\ndb.run("SELECT * FROM members WHERE name = ?", name)',
          title: "The same question in Python, twice",
        },
        "Some people try to remove the dangerous signs instead. That fails sooner or later. There is always one more trick, and an honest O'Neil loses his quote mark. Keep the text apart and you need no list of bad signs.",
        {
          real: "This trick has been known since 1998, and it still leaks millions of records each year. It is not hard to stop. It is only easy to forget, once, in one place.",
        },
        {
          tip: "The database should help, too. Give the website's own account only the rights it needs. If it may read lamps and nothing else, then a hole in the lamp page cannot empty the table of members. That is **least privilege** again.",
        },
      ],
      tricks: ["Never glue. Use a `?` and send the text apart.", "A site that breaks on O'Neil has this hole.", "Give the website's database account as few rights as it can live with."],
      check: {
        q: "What is the best way to stop SQL injection?",
        options: ["Send the typed text apart from the question", "Remove every quote mark that people type", "Hide the search box from strangers", "Make the database password longer"],
        answer: 0,
        why: "With a parameterised query, the text can only ever be a value. Lists of bad signs always miss one, and they hurt people with real names like O'Neil.",
      },
    },
    {
      slug: "cross-site-scripting",
      title: "Cross-site scripting: words that turn into a program",
      body: [
        "Web pages are made of text with small signs in it, called **tags**. The tag `<b>` makes words bold. The tag `<script>` starts a program that runs in the browser of whoever opens the page.",
        "Many sites show what visitors wrote: comments, names, reviews. So what if a visitor writes a tag?",
        { visual: "escape-lab" },
        "That is **cross-site scripting**, or **XSS**. The attacker does not break in to the server at all. They leave a trap in the page, and the trap goes off in the browsers of other people.",
        "The program runs as if it were part of the site. It can read what the visitor can read, and press the buttons that the visitor can press. If an admin opens the page, it can do what the admin can do.",
        "The cure is called **escaping**. Before the site shows any text, it swaps the special signs for safe codes. `<` becomes `&lt;`. The browser draws the sign and does not obey it. Modern tools for building sites do this by themselves. The holes appear where someone switched it off.",
        {
          head: ["Another layer", "What it does"],
          rows: [
            ["**Content Security Policy**", "A header that tells the browser which programs may run on this page. A trap from a stranger is not on the list."],
            ["**HttpOnly** cookies", "Programs in the page cannot read the sign-in ticket."],
          ],
        },
        {
          tip: "SQL injection and XSS are the same mistake in two places: someone's **words** were treated as **orders**. One hits the database, the other hits the browser. Once you see that, you will spot the next kind by yourself.",
        },
      ],
      tricks: ["Words went in, and orders came out. That is every injection.", "Escape when you show it, not only when you save it.", "Leave your tool's own escaping switched on."],
      check: {
        q: "A comment with a `<script>` tag in it runs when others open the page. Who is harmed first?",
        options: ["The visitors who open the page", "The person who wrote the comment", "The company that made the browser", "Nobody, because the server is safe"],
        answer: 0,
        why: "The program runs in each visitor's browser, signed in as them. The server only passed it on.",
      },
    },
    {
      slug: "access-control",
      title: "Whose page is this?",
      body: [
        "A hotel gives you a key card. It proves that you are a guest. But it should open **your** room, not every room. Websites often get the first part right and forget the second.",
        {
          rows: [
            ["**Authentication**", "Who are you? You prove it with a password or a passkey."],
            ["**Authorisation**", "What may you do? The server must check it each time you ask for something."],
          ],
        },
        "Try a shop that forgot the second question.",
        { visual: "access-lab" },
        "There was no clever trick. You changed a number. This is **broken access control**, and it is the most common serious hole on the web, because a scanner cannot see it easily. The page works. It just works for the wrong person.",
        "The same fault has other faces. An ordinary user types `/admin` in the address bar, and the page opens. Or a button to delete things is hidden from normal users, but the server obeys anyone who sends the request.",
        "How do builders stop it?",
        {
          rows: [
            ["Start with no", "Every page is closed until a rule opens it. This is **default deny**, just like a firewall."],
            ["Check on the server", "Each time, for each thing: is this theirs?"],
            ["Check in one place", "If every page has its own check, someone will forget one."],
            ["Test as two people", "Sign in as Mia. Then try to open what belongs to Tom."],
          ],
        },
        {
          tip: "Long random numbers in addresses make guessing harder. That is good, but it is not a lock. Links get copied, shared and saved. The check for the owner must be there as well.",
        },
      ],
      tricks: ["Signed in is not the same as allowed.", "Hiding a button does not stop a request.", "Test with two accounts. It finds more than any scanner."],
      check: {
        q: "A school site hides the Change marks button from students. The server does not check who sends the request. Is it safe?",
        options: ["No, a student can send the request without the button", "Yes, because nobody can press a hidden button", "Yes, as long as the site uses HTTPS", "No, because the button should be a different colour"],
        answer: 0,
        why: "The button is only a drawing in the browser. The server must ask who is sending the request, every time.",
      },
    },
    {
      slug: "logins-and-cookies",
      title: "Logins, tickets and cookies",
      body: [
        "The web has a bad memory. Each time you click, the server sees a new request and has no idea who sent it. So how does a site know that you signed in a minute ago?",
        "It gives you a ticket, like the one from a cloakroom. After you sign in, the server makes a long random number and writes down that this number belongs to you. That is a **session**. Your browser keeps the number in a **cookie** and shows it with every click.",
        "This means that the ticket is as good as your password while it lasts. Whoever holds it **is** you. They do not need your password, and they are not asked for a second factor.",
        "So the ticket must be guarded.",
        {
          head: ["Rule", "Why"],
          rows: [
            ["Long and random", "Nobody can guess the next one."],
            ["`Secure`", "The browser only sends it over HTTPS."],
            ["`HttpOnly`", "Programs in the page cannot read it."],
            ["`SameSite`", "The browser does not send it when another site tries to act in your name. That trick is called **CSRF**."],
            ["It ends", "It stops after a while, and at once when you sign out."],
          ],
        },
        "Now be the reviewer. Here is a small club's plan for its login.",
        { visual: "cookie-spotter" },
        {
          real: "Some malware does not even look for passwords any more. It copies the cookies out of the browser and sends them away. This is why it matters to keep your computer clean, and to sign out on machines that others use.",
        },
        {
          tip: "Building a site of your own? Do not write the login yourself. Use the one that comes with a well-known framework, or let people sign in through a service made for it. Thousands of experts have looked at those.",
        },
      ],
      tricks: ["A session cookie is a cloakroom ticket. Whoever holds it gets the coat.", "`Secure`, `HttpOnly`, `SameSite`. All three, every time.", "Sign out must kill the ticket on the server."],
      check: {
        q: "An attacker copies your session cookie. What can they do?",
        options: ["Use the site as you, until the session ends", "Read your password from inside the cookie", "Nothing, because they have no password", "Only see which pages exist"],
        answer: 0,
        why: "The ticket proves that you have already signed in. The password is not inside it, and the site will not ask for it again. Signing out on the server makes the ticket worthless.",
      },
    },
    {
      slug: "secrets-and-updates",
      title: "Secrets, updates and a second look",
      body: [
        "Nobody writes a whole website alone. A small site can use hundreds of ready-made parts, written by strangers and shared for free. Each part is called a **dependency**. That is how people build so fast. It also means that a hole in one part is a hole in your site.",
        "In December 2021 a flaw was found in a small Java part called Log4j. It only wrote log messages. It was also inside a huge number of programs all over the world, and many companies spent weeks finding out where they used it.",
        "So make a list of your parts, and let a tool watch it. `npm audit` and `pip-audit` compare your list with the known holes. Then update, often and in small steps.",
        "The other quiet danger is a **secret** in the code: a password or an **API key**, which is a password for programs. Code gets copied, shared and put online. Programs search public code day and night, and a cloud key can be found and misused within minutes.",
        {
          warn: "A secret that has been in shared code is burned. Deleting the line does not help, because the old version is still in the history. Change the key first. Tidy up after.",
        },
        "Keep secrets outside the code, in a file that is never shared, or better in a **secrets manager**. Then ask a friend to read your work. You know what you meant to write. They see what you wrote.",
        { visual: "code-review" },
        "One more round, with everything from this module.",
        { visual: "web-match" },
        {
          real: "Many companies invite people to look for holes, with clear rules and a reward. This is a **bug bounty**. Look for a file called `security.txt` on a company's site. It says how to tell them about a hole that you found.",
        },
      ],
      tricks: ["Know your parts. You cannot fix what you do not know you use.", "Secret in the code? Change it first, delete it second.", "Let someone else read it. Always."],
      check: {
        q: "You see that a password was in code that you put online last week. What do you do first?",
        options: ["Change the password", "Delete the line and say nothing", "Rename the file it was in", "Wait to see if anyone uses it"],
        answer: 0,
        why: "Assume that someone has it. The old version of the code can still be read, so only a new password closes the door.",
      },
    },
  ],
  quiz: [
    {
      q: "Why must a server check everything that a browser sends?",
      options: ["The visitor controls the browser and can change it all", "Browsers make a lot of spelling mistakes", "The network often mixes up the letters", "The law says that each page must be read twice"],
      answer: 0,
      why: "A check in the page can be skipped. Only the server is out of the visitor's reach.",
    },
    {
      q: "What happens in SQL injection?",
      options: ["Typed text is read as part of a database question", "Too many visitors ask for the same page at once", "The database runs out of disk space", "A password is guessed letter by letter"],
      answer: 0,
      why: "The text was glued in to the question, so a quote mark could end the value and start a command.",
    },
    {
      q: "What does a parameterised query do?",
      options: ["It sends the question and the value apart", "It scrambles the whole database with a key", "It asks each question two times", "It limits how long a name can be"],
      answer: 0,
      why: "The question is fixed before the value arrives. The value can never become a command.",
    },
    {
      q: "Where does the program run in cross-site scripting?",
      options: ["In the browsers of other visitors", "Inside the database", "On the attacker's own server", "In the firewall"],
      answer: 0,
      why: "The site passes the attacker's words on, and each visitor's browser obeys them.",
    },
    {
      q: "What does escaping do?",
      options: ["It makes special signs show up as plain text", "It lets a visitor leave a dangerous page fast", "It removes all long words from a comment", "It hides comments from strangers"],
      answer: 0,
      why: "`<` becomes `&lt;`, so the browser draws the sign and does not start a tag.",
    },
    {
      q: "You are signed in, and by changing a number you see someone else's bill. What is this called?",
      options: ["Broken access control", "SQL injection", "Denial of service", "Phishing"],
      answer: 0,
      why: "The server knew who you were. It forgot to ask if the bill was yours.",
    },
    {
      q: "What does the word `HttpOnly` do for a cookie?",
      options: ["Programs in the page cannot read it", "It is only ever sent over plain HTTP", "It never runs out", "It is deleted after one click"],
      answer: 0,
      why: "So a trap in the page cannot copy the sign-in ticket. Secure is the one that asks for HTTPS.",
    },
    {
      q: "Why should a site not say: that password is wrong for this user?",
      options: ["It tells an attacker that the user exists", "It is too long to read on a small screen", "It makes the password weaker", "People find it rude"],
      answer: 0,
      why: "Then a program can find out which names are real, and guess passwords only for those.",
    },
    {
      q: "How should a site store passwords?",
      options: ["As a slow, salted hash", "As plain text, on a server in a locked room", "In the cookie of each user", "Written backwards"],
      answer: 0,
      why: "A hash cannot be turned back. The salt makes equal passwords look different, and slow makes guessing cost a lot.",
    },
    {
      q: "A flaw is found in a free part that your site uses. What do you do?",
      options: ["Update that part and test the site", "Nothing, since you did not write that part", "Take the word free off your site", "Tell visitors to use another browser"],
      answer: 0,
      why: "A hole in a part is a hole in your site. A list of your parts tells you quickly if you use it.",
    },
    {
      q: "You think that you have found a hole in a real shop's website. What is right?",
      options: ["Stop, and tell the shop in the way they ask for", "Test it on a few real orders, to be quite sure of it", "Tell your friends so that they can look", "Copy some data as proof"],
      answer: 0,
      why: "Look for security.txt or a contact page. Going further without permission is a crime, even with good intentions.",
    },
  ],
  tips: [
    "For every box on a page, ask: what if someone types something strange here?",
    "Injection has one cure: keep words apart from orders.",
    "Build a tiny site at home, break it, then fix it. OWASP has free practice sites made for that, such as Juice Shop.",
    "Have two test accounts, always. Half of the holes on the web show up when Mia tries to open Tom's page.",
  ],
};
