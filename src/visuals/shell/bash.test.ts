// Run with: npm test
// Each case was run in real bash once; the expected text is what bash printed to standard output.
// Error lines are left out on both sides, because the practice terminal words some errors for beginners.
import assert from "node:assert/strict";
import { test } from "node:test";
import { createShell, dir, file, own, run } from "./engine.ts";

const files: Record<string, string> = {
  "notes.txt": "buy milk\ncall the ISP\nback up the router",
  "app.log": "INFO start\nERROR disk full\nINFO retry\nerror again\nWARN slow",
  "hosts.csv": "web01,10.0.0.5,ubuntu\ndb01,10.0.0.9,rocky\nweb02,10.0.0.6,ubuntu",
  "sizes.txt": "4.0K\tdocs\n1.2G\tlogs\n512M\tcache\n20K\tetc"
};

const cases: [string[], string][] = [
  [["echo $?","false","echo $?","true; echo $?"], "0\n1\n0"],
  [["ls nothing || echo missing"], "missing"],
  [["true && echo yes || echo no","false && echo yes || echo no"], "yes\nno"],
  [["echo $((2 + 3 * 4)) $((17 / 5)) $((17 % 5)) $(( (1+2)*3 ))"], "14 3 2 9"],
  [["N=5; echo $((N * 2)) ${N}x"], "10 5x"],
  [["for i in 1 2 3; do echo n$i; done"], "n1\nn2\nn3"],
  [["for f in *.txt; do echo file $f; done"], "file notes.txt\nfile sizes.txt"],
  [["for i in $(seq 1 3); do echo $i; done"], "1\n2\n3"],
  [["seq 2 2 8"], "2\n4\n6\n8"],
  [["if [ -f notes.txt ]; then echo here; else echo gone; fi"], "here"],
  [["if [ -d notes.txt ]; then echo dir; elif [ -f notes.txt ]; then echo file; fi"], "file"],
  [["[ 3 -gt 2 ] && echo bigger","[ abc = abc ] && echo same","[ -z \"\" ] && echo empty","[ ! -e nope ] && echo absent"], "bigger\nsame\nempty\nabsent"],
  [["test 2 -lt 1; echo $?"], "1"],
  [["c=0; while [ $c -lt 3 ]; do c=$((c+1)); echo round $c; done"], "round 1\nround 2\nround 3"],
  [["c=5; until [ $c -le 2 ]; do echo $c; c=$((c-1)); done"], "5\n4\n3"],
  [["for i in 1 2 3 4; do if [ $i -eq 3 ]; then break; fi; echo $i; done"], "1\n2"],
  [["for i in 1 2 3; do if [ $i -eq 2 ]; then continue; fi; echo $i; done"], "1\n3"],
  [["greet() { echo hello $1; }","greet sam","greet"], "hello sam\nhello"],
  [["count() { echo $# args: $@; }","count a b c"], "3 args: a b c"],
  [["sed 's/INFO/info/' app.log"], "info start\nERROR disk full\ninfo retry\nerror again\nWARN slow"],
  [["sed 's/i/I/g' notes.txt"], "buy mIlk\ncall the ISP\nback up the router"],
  [["sed '/INFO/d' app.log"], "ERROR disk full\nerror again\nWARN slow"],
  [["sed -i 's/milk/bread/' notes.txt","cat notes.txt"], "buy bread\ncall the ISP\nback up the router"],
  [["awk '{print $1}' app.log"], "INFO\nERROR\nINFO\nerror\nWARN"],
  [["awk -F, '{print $2, $1}' hosts.csv"], "10.0.0.5 web01\n10.0.0.9 db01\n10.0.0.6 web02"],
  [["awk '/ERROR/ {print $2}' app.log"], "disk"],
  [["awk '{print NR, $NF}' notes.txt"], "1 milk\n2 ISP\n3 router"],
  [["sort -t , -k 3 hosts.csv"], "db01,10.0.0.9,rocky\nweb01,10.0.0.5,ubuntu\nweb02,10.0.0.6,ubuntu"],
  [["sort -h sizes.txt"], "4.0K\tdocs\n20K\tetc\n512M\tcache\n1.2G\tlogs"],
  [["sort -hr sizes.txt | head -n 2"], "1.2G\tlogs\n512M\tcache"],
  [["cut -d , -f 1 hosts.csv | sort -r"], "web02\nweb01\ndb01"],
  [["printf '%s is %d\\n' web 1 db 2"], "web is 1\ndb is 2"],
  [["printf '%-6s|\\n' ab"], "ab    |"],
  [["basename /var/log/syslog","basename backup.tar.gz .gz","dirname /var/log/syslog","dirname notes.txt"], "syslog\nbackup.tar\n/var/log\n."],
  [["alias ll='ls -l'","alias"], "alias ll='ls -l'"],
  [["alias hi='echo hello'","hi there"], "hello there"],
  [["type cd","type echo"], "cd is a shell builtin\necho is a shell builtin"],
  [["X=1; [ $X -eq 1 ] && echo one"], "one"],
  [["echo 'echo inside $1 $#' > s.sh","bash s.sh a b"], "inside a 2"],
  [["printf 'if [ -f \"$1\" ]; then\\n  echo found $1\\nelse\\n  echo no $1\\n  exit 3\\nfi\\n' > t.sh","bash t.sh notes.txt","bash t.sh zzz; echo code $?"], "found notes.txt\nno zzz\ncode 3"],
  [["printf 'for w in \"$@\"; do\\n  echo [$w]\\ndone\\n' > a.sh","bash a.sh x 'y z'"], "[x]\n[y z]"],
  [["printf 'set -e\\necho one\\nfalse\\necho two\\n' > e.sh","bash e.sh; echo code $?"], "one\ncode 1"],
  [["printf 'set -e\\nfalse && echo never\\necho still here\\n' > e2.sh","bash e2.sh"], "still here"],
  [["printf 'set -e\\nif false; then echo no; fi\\necho after if\\n' > e3.sh","bash e3.sh"], "after if"],
  [["printf 'set -u\\necho start\\necho $MISSING\\necho end\\n' > u.sh","bash u.sh; echo code $?"], "start\ncode 1"],
  [["printf 'set -o pipefail\\ngrep nothing app.log | sort\\necho code $?\\n' > pf.sh","bash pf.sh"], "code 1"],
  [["grep nothing app.log | sort; echo code $?"], "code 0"],
  [["awk 'NR==2 {print $1}' app.log","awk -F, '$3 == \"ubuntu\" {print $1}' hosts.csv","awk 'NF > 2 {print $NF}' app.log"], "ERROR\nweb01\nweb02\nfull"],
  [["ls [an]*.txt","ls *.[ct]sv"], "notes.txt\nhosts.csv"],
  [["truncate -s 0 app.log","wc -l app.log"], "0 app.log"],
  [["echo 'X=from_file' > vars.sh","source vars.sh","echo $X"], "from_file"],
  [["echo 'alias say=echo' > al.sh",". al.sh","say hi there"], "hi there"],
  [["f() { if [ $1 -gt 5 ]; then return 1; fi; echo small; }","f 3; echo $?","f 9; echo $?"], "small\n0\n1"],
  [["for a in x y; do for b in 1 2; do echo $a$b; done; done"], "x1\nx2\ny1\ny2"],
  [["total=0; for n in 3 4 5; do total=$((total + n)); done; echo $total"], "12"],
  [["if grep -q ERROR app.log; then echo found errors; fi"], "found errors"],
  [["for f in nothing*.zz; do echo [$f]; done"], "[nothing*.zz]"],
  [["ls nothing 2>/dev/null; echo code $?"], "code 2"],
  [["ls nothing notes.txt > out.txt 2>&1","cat out.txt"], "ls: cannot access 'nothing': No such file or directory\nnotes.txt"],
  [["ls nothing 2> err.txt","cat err.txt"], "ls: cannot access 'nothing': No such file or directory"],
  [["cat notes.txt > /dev/null && echo quiet"], "quiet"],
  [["grep -q zzz app.log || echo absent"], "absent"],
  [["ls nothing &> both.txt","wc -l both.txt"], "1 both.txt"],
  [["x=$(grep -c zzz app.log || true); echo count $x"], "count 0"],
  [["echo 'echo name $0' > z.sh","bash z.sh","chmod +x z.sh","./z.sh"], "name z.sh\nname ./z.sh"],
  [["X=set; echo ${MISSING:-fallback} ${X:-none}"], "fallback set"],
  [["printf 'limit=${1:-80}\\necho $limit\\n' > d.sh","bash d.sh","bash d.sh 50"], "80\n50"],
  [["echo hidden >&2","echo shown"], "shown"],
  [["grep -l ERROR app.log notes.txt"], "app.log"],
  [["a=$(echo one; echo two); echo $a"], "one two"],
];

function viaEngine(lines: string[]): string {
  const home: Record<string, ReturnType<typeof file>> = {};
  for (const [name, text] of Object.entries(files)) home[name] = file(text);
  let sh = createShell(dir({ home: dir({ sam: own(dir(home), "sam") }), tmp: dir({}, 0o777) }));
  const out: string[] = [];
  for (const line of lines) {
    const result = run(sh, line);
    sh = result.shell;
    for (const row of result.lines) if (!row.some((seg) => seg.tone === "err")) out.push(row.map((seg) => seg.text).join(""));
  }
  return out.join("\n");
}

for (const [lines, expected] of cases) {
  test(`same as bash: ${lines.join(" ⏎ ")}`, () => assert.equal(viaEngine(lines), expected));
}
