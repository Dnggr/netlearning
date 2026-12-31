# Packet Tracer activities

**Why:** learners build real jobs in Cisco Packet Tracer and get instant marking, with no teacher.

**What:** a "Packet Tracer" tab with 100 activities. Each has a scenario, devices, cabling, addresses,
steps, questions, hints and an upload box. The upload is a `.pkt` the learner built. The browser turns it
into XML, checks it, and says what is wrong, how to fix it and what else it breaks.

**Not included:** starter `.pkt` files, sending files to a server, live ping tests, `.pka` files.

**Approaches:** (1) the converter copied into this site: picked, because nothing leaves the browser and
there is one step. (2) Link to the converter site: the learner moves files by hand. (3) A server: loses privacy.

**How it works**
- `src/packet/convert/`: from Packet-Tracer-.pkt-to-XML. Keep the two in step.
- `src/packet/read.ts`: XML to a small model. Anything it cannot find is `undefined`, never "wrong".
- `src/packet/plan.ts`: one activity to its list of checks. The steps, the fixes and the checks all come
  from the same solution, so they cannot disagree.
- `src/packet/rules.ts`: what each command is for and what breaks without it.
- `src/packet/jobs/`: the 100 activities.

**Checked** on one real file from Packet Tracer 9.0.0: devices, cables, VLANs, interface settings, DHCP pools, HTTP, gateways, SSH keys and the saved state are read correctly.

**Open:** not yet seen in a real file are DNS records, and the saved spelling of commands that the file did not use (such as OSPF, NAT, HSRP, EtherChannel, port security and access lists). The tests use made-up files for these. When a right answer is marked wrong, add its spelling to `normalise` in `src/packet/ios.ts`, with a test. The page tells learners that the checker is new.
