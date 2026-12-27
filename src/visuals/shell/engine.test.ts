// Run with: npm test
import assert from "node:assert/strict";
import { test } from "node:test";
import { complete, createShell, dir, file, own, prompt, run, textOf, type Shell } from "./engine.ts";
import { scenarios } from "./scenarios.ts";
import { lets, machineOf } from "./tools.ts";

const fresh = () =>
  createShell(
    dir({
      home: dir({
        sam: own(
          dir({
            "notes.txt": file("buy milk\ncall the ISP\nback up the router"),
            "app.log": file("INFO start\nERROR disk full\nINFO retry\nerror again\nWARN slow"),
            ".hidden": file("secret"),
            "run.sh": file('#!/bin/bash\n# a comment\necho "hello $USER"\ntouch made.txt'),
            docs: dir({ "a.txt": file("one"), "b.txt": file("two") }),
          }),
          "sam",
        ),
      }),
      etc: dir({ shadow: file("root:*", 0o640), hostname: file("netlab") }),
      root: dir({}, 0o700),
      tmp: dir({}, 0o777),
    }),
  );

// Runs lines one after another and returns the last result.
function play(shell: Shell, ...lines: string[]) {
  let result = run(shell, lines[0]);
  for (const line of lines.slice(1)) result = run(result.shell, line);
  return result;
}
const text = (result: { lines: { text: string }[][] }) => result.lines.map((line) => line.map((seg) => seg.text).join("")).join("\n");

test("moving around", () => {
  const sh = fresh();
  assert.equal(run(sh, "pwd").stdout, "/home/sam");
  assert.equal(prompt(sh), "sam@netlab:~$ ");
  const inDocs = run(sh, "cd docs").shell;
  assert.equal(inDocs.cwd, "/home/sam/docs");
  assert.equal(prompt(inDocs), "sam@netlab:~/docs$ ");
  assert.equal(play(sh, "cd /etc", "cd").shell.cwd, "/home/sam");
  assert.equal(play(sh, "cd docs", "cd ..").shell.cwd, "/home/sam");
  assert.equal(play(sh, "cd /etc", "cd ~", "cd -").shell.cwd, "/etc");
  assert.match(text(run(sh, "cd nowhere")), /No such file or directory/);
  assert.match(text(run(sh, "cd notes.txt")), /Not a directory/);
  assert.match(text(run(sh, "cd /root")), /Permission denied/);
});

test("the original shell is never changed", () => {
  const sh = fresh();
  run(sh, "rm notes.txt");
  run(sh, "cd /tmp");
  assert.equal(sh.cwd, "/home/sam");
  assert.equal(textOf(sh, "notes.txt"), "buy milk\ncall the ISP\nback up the router");
});

test("listing", () => {
  const sh = fresh();
  assert.equal(run(sh, "ls").stdout, "app.log\ndocs\nnotes.txt\nrun.sh");
  assert.ok(run(sh, "ls -a").stdout.includes(".hidden"));
  assert.match(run(sh, "ls -l notes.txt").stdout, /^-rw-r--r-- 1 sam sam +\d+ .* notes\.txt$/);
  assert.match(run(sh, "ls -ld docs").stdout, /^drwxr-xr-x 2 sam sam/);
  assert.equal(run(sh, "ls *.txt").stdout, "notes.txt");
  assert.equal(run(sh, "ls docs/*.txt").stdout, "docs/a.txt\ndocs/b.txt");
  assert.equal(run(sh, "ls nothere").ok, false);
});

test("reading and filtering", () => {
  const sh = fresh();
  assert.equal(run(sh, "head -n 2 notes.txt").stdout, "buy milk\ncall the ISP");
  assert.equal(run(sh, "tail -1 notes.txt").stdout, "back up the router");
  assert.equal(run(sh, "wc -l notes.txt").stdout, "3 notes.txt");
  assert.equal(run(sh, "grep ERROR app.log").stdout, "ERROR disk full");
  assert.equal(run(sh, "grep -i error app.log").stdout, "ERROR disk full\nerror again");
  assert.equal(run(sh, "grep -c INFO app.log").stdout, "2");
  assert.equal(run(sh, "grep -v INFO app.log | wc -l").stdout, "3");
  assert.equal(run(sh, "grep -n WARN app.log").stdout, "5:WARN slow");
  assert.equal(run(sh, "grep nothing app.log").ok, false);
  // Plain grep reads | as an ordinary character. grep -E reads it as "or".
  assert.equal(run(sh, "grep 'INFO|WARN' app.log").stdout, "");
  assert.equal(run(sh, "grep -E 'INFO|WARN' app.log | wc -l").stdout, "3");
  assert.equal(run(sh, "grep -o '[A-Z]*' app.log | sort | uniq -c | sort -nr | head -n 1").stdout, "      2 INFO");
  assert.equal(run(sh, "grep -r two .").stdout, "./docs/b.txt:two");
  assert.equal(run(sh, 'cut -d " " -f 1 app.log | sort -u').stdout, "error\nERROR\nINFO\nWARN");
  assert.equal(run(sh, 'find . -name "*.txt"').stdout, "./docs/a.txt\n./docs/b.txt\n./notes.txt");
});

test("changing files", () => {
  const sh = fresh();
  assert.equal(play(sh, "mkdir lab", "touch lab/x", "ls lab").stdout, "x");
  assert.match(text(play(sh, "mkdir lab", "mkdir lab")), /File exists/);
  assert.equal(play(sh, "mkdir -p a/b/c", "find a").stdout, "a\na/b\na/b/c");
  assert.equal(play(sh, "echo one > f.txt", "echo two >> f.txt", "cat f.txt").stdout, "one\ntwo");
  assert.equal(play(sh, "echo one > f.txt", "echo two > f.txt", "cat f.txt").stdout, "two");
  assert.equal(play(sh, "cp notes.txt docs/", "ls docs").stdout, "a.txt\nb.txt\nnotes.txt");
  assert.equal(play(sh, "mv notes.txt renamed.txt", "ls").stdout, "app.log\ndocs\nrenamed.txt\nrun.sh");
  assert.match(text(run(sh, "cp docs copy")), /-r not specified/);
  assert.equal(play(sh, "cp -r docs copy", "ls copy").stdout, "a.txt\nb.txt");
  assert.match(text(run(sh, "rm docs")), /Is a directory/);
  assert.equal(play(sh, "rm -r docs", "ls").stdout, "app.log\nnotes.txt\nrun.sh");
  assert.match(text(run(sh, "rmdir docs")), /Directory not empty/);
  assert.match(text(run(sh, "rm -rf /")), /dangerous/);
  assert.match(text(run(sh, "sudo rm -rf /")), /dangerous/);
});

test("permissions and sudo", () => {
  const sh = fresh();
  assert.match(text(run(sh, "cat /etc/shadow")), /Permission denied/);
  assert.equal(run(sh, "sudo cat /etc/shadow").stdout, "root:*");
  assert.equal(run(sh, "whoami").stdout, "sam");
  assert.equal(run(sh, "sudo whoami").stdout, "root");
  assert.match(text(run(sh, "touch /etc/new")), /Permission denied/);
  assert.equal(play(sh, "sudo touch /etc/new", "ls -l /etc/new").stdout.slice(0, 22), "-rw-r--r-- 1 root root");
  // The redirect is done by your own shell, not by sudo.
  assert.match(text(run(sh, "sudo echo x > /etc/new")), /Permission denied/);
  assert.match(play(sh, "chmod 600 notes.txt", "ls -l notes.txt").stdout, /^-rw-------/);
  assert.match(play(sh, "chmod 600 notes.txt", "chmod go+r notes.txt", "ls -l notes.txt").stdout, /^-rw-r--r--/);
  assert.match(play(sh, "chmod u=rwx,go= notes.txt", "ls -l notes.txt").stdout, /^-rwx------/);
  assert.match(text(play(sh, "chmod 000 notes.txt", "cat notes.txt")), /Permission denied/);
  assert.match(text(run(sh, "chown root notes.txt")), /Operation not permitted/);
  assert.match(text(run(sh, "chmod 600 /etc/hostname")), /Operation not permitted/);
  assert.match(text(run(sh, "sudo")), /usage: sudo/);
});

test("scripts", () => {
  const sh = fresh();
  assert.match(text(run(sh, "./run.sh")), /Permission denied/);
  assert.match(text(run(sh, "run.sh")), /command not found/);
  const ran = play(sh, "chmod +x run.sh", "./run.sh");
  assert.equal(ran.stdout, "hello sam");
  assert.equal(textOf(ran.shell, "made.txt"), "");
  assert.equal(run(sh, "bash run.sh").stdout, "hello sam");
  assert.equal(play(sh, "echo 'for i in 1 2; do echo hi $i; done' > loop.sh", "bash loop.sh").stdout, "hi 1\nhi 2");
});

test("the shell language", () => {
  const sh = fresh();
  assert.equal(run(sh, "echo $HOME '$HOME' \"in $PWD\"").stdout, "/home/sam $HOME in /home/sam");
  assert.equal(run(sh, "echo ~ ~/docs").stdout, "/home/sam /home/sam/docs");
  assert.equal(run(sh, "NAME=router; echo $NAME").stdout, "router");
  assert.equal(run(sh, 'echo "I am $(whoami) with $(ls | wc -l) things"').stdout, "I am sam with 4 things");
  assert.equal(run(sh, "cd docs && pwd").stdout, "/home/sam/docs");
  assert.equal(run(sh, "cd nowhere && pwd").stdout, "");
  assert.equal(run(sh, "cd nowhere; pwd").stdout, "/home/sam");
  assert.equal(run(sh, "echo a   b # not this").stdout, "a b");
  assert.equal(run(sh, "echo 'a   b'").stdout, "a   b");
  assert.match(text(run(sh, "ls |")), /syntax error/);
  assert.match(text(run(sh, "ls ;; pwd")), /syntax error/);
  assert.match(text(run(sh, 'echo "open')), /never closed/);
  assert.match(text(run(sh, 'echo "#!/bin/bash" > x.sh')), /event not found/);
  assert.equal(play(sh, "echo '#!/bin/bash' > x.sh", "cat x.sh").stdout, "#!/bin/bash");
  assert.equal(play(sh, "cat /etc/shadow", "sudo !!").stdout, "root:*");
  assert.match(text(run(sh, "ping 1.1.1.1")), /not part of this practice terminal/);
  assert.match(text(run(sh, "xyzzy")), /command not found/);
  assert.equal(run(sh, "clear").clear, true);
});

test("words that every object answers to are ordinary names", () => {
  const sh = fresh();
  for (const word of ["constructor", "toString", "__proto__", "hasOwnProperty"]) {
    assert.match(text(run(sh, word)), /command not found/, word);
    assert.match(text(run(sh, `cat ${word}`)), /No such file or directory/, word);
    assert.match(text(run(sh, `man ${word}`)), /No manual entry/, word);
    assert.equal(run(sh, `echo [$${word}]`).stdout, "[]", word);
    assert.equal(play(sh, `echo kept > ${word}`, `cat ${word}`).stdout, "kept", word);
    assert.equal(play(sh, `mkdir ${word}`, `touch ${word}/a`, `ls ${word}`).stdout, "a", word);
    assert.equal(play(sh, `touch ${word}`, `rm ${word}`, "ls").stdout, run(sh, "ls").stdout, word);
  }
});

test("tab completion", () => {
  const sh = fresh();
  assert.equal(complete(sh, "ca").input, "cat ");
  assert.equal(complete(sh, "cat no").input, "cat notes.txt ");
  assert.equal(complete(sh, "cd do").input, "cd docs/");
  assert.deepEqual(complete(sh, "cat docs/").choices, ["a.txt", "b.txt"]);
  assert.equal(complete(sh, "ls /e").input, "ls /etc/");
  assert.equal(complete(sh, "cat zzz").input, "cat zzz");
});

// Plays an exercise the way the "Show me" button would, and checks every task ticks off at the right moment.
for (const [name, scenario] of Object.entries(scenarios)) {
  test(`exercise: ${name}`, () => {
    let shell = createShell(scenario.files(), { ...scenario.options, state: scenario.state?.() });
    const done = scenario.missions.map(() => false);
    scenario.missions.forEach((mission, i) => {
      assert.equal(done[i], false, `task ${i + 1} was already ticked before its command ran: ${mission.goal}`);
      const result = run(shell, mission.show, scenario.commands);
      shell = result.shell;
      scenario.missions.forEach((other, n) => (done[n] ||= other.done(result.shell, result)));
      assert.equal(done[i], true, `task ${i + 1} did not tick after: ${mission.show}\n${text(result)}`);
    });
    assert.ok(done.every(Boolean));
  });
}

test("an exercise does not tick itself off on unrelated commands", () => {
  for (const scenario of Object.values(scenarios)) {
    let shell = createShell(scenario.files(), { ...scenario.options, state: scenario.state?.() });
    for (const line of ["help", "echo hello", "date", "history", "cd /tmp", "cd"]) {
      const result = run(shell, line, scenario.commands);
      shell = result.shell;
      scenario.missions.forEach((mission) => assert.equal(mission.done(result.shell, result), false, `"${line}" ticked: ${mission.goal}`));
    }
  }
});

test("the firewall reads rules top to bottom", () => {
  const { logs, firewall } = scenarios;
  const start = () => createShell(logs.files(), { ...logs.options, state: logs.state?.() });
  const attacker = "203.0.113.50";
  assert.equal(lets(machineOf(start()), 22, attacker), true);
  // Added at the end, the deny rule sits below "allow 22/tcp" and never gets its turn.
  assert.equal(lets(machineOf(run(start(), `sudo ufw deny from ${attacker}`, logs.commands).shell), 22, attacker), true);
  const blocked = machineOf(run(start(), `sudo ufw insert 1 deny from ${attacker}`, logs.commands).shell);
  assert.equal(lets(blocked, 22, attacker), false);
  assert.equal(lets(blocked, 22, "192.168.10.25"), true);
  assert.equal(lets(blocked, 3306), false);

  // Turning the firewall on with no SSH rule is refused, because on a real server it locks you out.
  const open = createShell(firewall.files(), { ...firewall.options, state: firewall.state?.() });
  const refused = run(open, "sudo ufw enable", firewall.commands);
  assert.equal(machineOf(refused.shell).fw.on, false);
  assert.match(text(refused), /lock yourself out/);
  assert.match(text(run(open, "ufw status", firewall.commands)), /need to be root/);
});

test("packages appear only once installed", () => {
  const { packages } = scenarios;
  const shell = createShell(packages.files(), { state: packages.state?.() });
  assert.match(text(run(shell, "tree", packages.commands)), /can be installed with/);
  assert.match(text(run(shell, "apt install tree", packages.commands)), /are you root/);
  assert.match(text(run(shell, "sudo apt install tree", packages.commands)), /apt update first/);
  let result = run(shell, "sudo apt update && sudo apt install cowsay tree", packages.commands);
  assert.deepEqual(machineOf(result.shell).apt.installed, ["cowsay", "tree"]);
  result = run(result.shell, "cowsay hello", packages.commands);
  assert.match(result.stdout, /< hello >/);
});

test("diff prints what the real diff prints", () => {
  // Each answer was printed by GNU diff once.
  const cases = [
    ["a\nb\nc", "a\nb\nx\nc", "2a3\n> x"],
    ["a\nb\nc", "a\nc", "2d1\n< b"],
    ["a\nb\nc\nd", "a\nX\nY\nd", "2,3c2,3\n< b\n< c\n---\n> X\n> Y"],
    ["a\nb", "a\nb", ""],
    ["a\nb\nc", "z\na\nb\nc\nq\nr", "0a1\n> z\n3a5,6\n> q\n> r"],
    ["one\ntwo\nthree\nfour\nfive", "one\n2\nthree\nfour\n5\nsix", "2c2\n< two\n---\n> 2\n5c5,6\n< five\n---\n> 5\n> six"],
  ];
  for (const [a, b, want] of cases) assert.equal(run(createShell(dir({ home: dir({ sam: dir({ a: file(a), b: file(b) }) }) })), "diff a b", scenarios.integrity.commands).stdout, want);
});

test("fingerprints are the real ones, and a changed file fails its check", () => {
  const sh = createShell(dir({ home: dir({ sam: own(dir({ a: file("hello") }), "sam") }) }));
  const go = (from: typeof sh, line: string) => run(from, line, scenarios.integrity.commands);
  assert.equal(go(sh, "sha256sum a").stdout, "5891b5b522d5df086d0ff0b110fbd9d21bb4fc7163af34d08286a2e846f6be03  a");
  const saved = go(sh, "sha256sum a > list").shell;
  assert.equal(go(saved, "sha256sum -c list").stdout, "a: OK");
  assert.match(text(go(go(saved, "echo x >> a").shell, "sha256sum -c list")), /1 computed checksum did NOT match[\s\S]*a: FAILED/);
});

test("the web server refuses a broken configuration and obeys permissions", () => {
  const { rescue, forbidden } = scenarios;
  const sh = createShell(rescue.files(), { ...rescue.options, state: rescue.state?.() });
  const refused = run(sh, "sudo systemctl start nginx", rescue.commands);
  assert.match(text(refused), /control process exited with error code/);
  assert.match(text(run(refused.shell, "journalctl -xeu nginx", rescue.commands)), /invalid number of arguments in "root" directive in \/etc\/nginx\/sites-enabled\/bikes:6/);
  const locked = createShell(forbidden.files(), { ...forbidden.options, state: forbidden.state?.() });
  assert.match(text(run(locked, "curl -I localhost", forbidden.commands)), /403 Forbidden/);
  assert.match(text(run(locked, "curl http://localhost/nothing.html; chmod 755 /var/www/bikes; curl localhost/nothing.html", forbidden.commands)), /404 Not Found/);
  // Opening the file to everyone does not help while its directory is shut.
  assert.match(text(run(run(locked, "chmod 777 /var/www/bikes/index.html", forbidden.commands).shell, "curl -I localhost", forbidden.commands)), /403/);
});

test("find can search by permission, and ls shows the set-user-ID bit", () => {
  const { hunt } = scenarios;
  const sh = createShell(hunt.files(), { ...hunt.options, state: hunt.state?.() });
  assert.match(text(run(sh, "ls -l /usr/bin/passwd", hunt.commands)), /^-rwsr-xr-x/);
  assert.deepEqual(run(sh, "sudo find / -perm -4000", hunt.commands).stdout.split("\n"), ["/usr/bin/passwd", "/usr/bin/sudo", "/var/tmp/.x"]);
});
