---
id: ds-fin
week: 12
order: 9.5
mark: "Fin"
title: Final exam review
subtitle: "Wednesday 12/9, 11:30–1:20, B262. The whole course in the midterm's format: multiple choice plus five written problems. Two double-sided sheets of notes, no devices"
dates: "Built 12/5 from the practice exam (posted Fri 12/4), the Final exam page and the 12/4 announcement"
book: "Instructor's practice exam (CS450Fall2026FinalPractice.pdf, 11 pages); Chapter 5 Part 3 slides (CS450-Ch05-Part3.pdf, 23 slides); Chapter 3 slides, slide 57 (paradigms for code mobility)"
exams: ["Final"]
status: "Checked 12/5 on Canvas against the practice exam, the Final exam page, the 12/4 announcement and the Chapter 5 Part 3 slides. The practice-exam answers here are worked out on this page, not taken from an instructor key; he goes over the exam in the Mon 12/7 session"
---

:::overview
The final covers **the whole course** with **the same shape of questions as the midterm**, says the Final exam page on Canvas. The practice exam, posted Friday 12/4, shows what that shape is: **ten 2-point multiple-choice questions** drawn from every chapter, then **five written problems**: processes and threads, Lamport clocks with Ricart & Agrawala, a naming walk-through, two-phase commit, and Kerberos. Dr. Grabs asked everyone to try it before **Monday's session**, where he'll go over it.

What to do with the four days, in order of payoff:

1. **The practice exam, timed and closed-book**, from the Canvas PDF. Then check it against the worked answers below, and against his on Monday.
2. **What the practice exam skips but the final can ask:** elections, vector clocks, quorums, client-centric consistency, failure models and group sizes, RPC semantics, Diffie–Hellman and the reflection attack. The checklist below links each one to its chapter page.
3. **Chapter 5 Part 3**, distributed event matching and location systems. It was lectured, but no other page in this companion covers it, so it's taught here.
4. **The mock final at the bottom of this page, timed (110 minutes).** It covers the topics the practice exam left out, in the same format.
5. **Write the four sides of notes last**, around what you got wrong.

Math 270's final is the next day (Thu 12/10), so the plan below shares the days with the [Math final review](#st.sec.st-fin.notes).
:::

:::key Before you start: what this page draws on
- **Every chapter page.** This page doesn't re-teach them; each answer links to the heading that explains it.
- **<a href="#ds.sec.ds-mid.notes">The midterm review</a>:** the format, the reflection questions and the hand calculations for Chapters 1–5a are all still in scope.
- **Lab 2 and the 11/6 written exercise:** CP3–CP5 are a Lamport clock, a Ricart & Agrawala lock and two-phase commit, which is practice-exam Questions 3 and 5 in code.

**Where this page leads:** Wednesday's final. The Math 270 review takes over Wednesday evening.
:::

## Logistics

| | Final exam |
|---|---|
| **When** | **Wednesday Dec 9, 11:30–1:20** (110 minutes) |
| **Where** | **B262**, not the midterm's room |
| **Covers** | The full course: Chapters 1–9, including Chapter 5 Part 3. The midterm also asked about the lab checkpoints, so expect the labs' ideas too |
| **Allowed** | **Two letter-size sheets, handwritten or printed, both sides** (four sides). Nothing else comes into the room, and **no electronic devices of any kind**: laptops, phones, tablets, smart watches, e-readers |
| **Format** | The same shape as the midterm. The practice exam: 10 multiple-choice questions at 2 points each, then five written problems, 100 points in all |
| **Grade weight** | 20%, one of the course's five equal parts |
| **Bonus** | The course-evaluation screenshot: 35 points in the Lab assignments group (about 2.8 points of the course grade), due **Wed 12/9, 11:59 pm** |

Links (Canvas needs you signed in):

- [Final exam page](https://bc.instructure.com/courses/2732453/assignments/41817250)
- [Practice exam (PDF)](https://bc.instructure.com/courses/2732453/files/327857809), in the Exams module
- [Course modules](https://bc.instructure.com/courses/2732453/modules), for every chapter's slides

### How the multiple choice is scored

The practice exam's rules for Question 1: **more than one option may be correct**, **each wrong tick costs 1 point**, and a question can't go below 0. With 2 points per question:

- **Tick only what you can justify.** One wrong tick costs half the question.
- **Look for a second correct option before moving on.** Three of the ten practice questions have two.
- The exam doesn't say how a partly right answer is scored. If Monday's review says, write it on your sheet.

### The practice exam at a glance

| Part | What it asks | Chapter |
|---|---|---|
| 1(a) | Which code-mobility paradigm a downloaded validation script is | 3 |
| 1(b) | Temporally decoupled but referentially coupled | 2 |
| 1(c) | Reasons to use threads | 3 |
| 1(d) | What separates a remote procedure call from a local one | 4 |
| 1(e) | Which clocks can detect concurrent events | 5a |
| 1(f) | Route a Chord lookup | 2, 6 |
| 1(g) | Which consistency model allows a schedule | 7 |
| 1(h) | What the <abbr>CAP</abbr> theorem relates | 8 |
| 1(i) | Stretch of an overlay path | 4 |
| 1(j) | Which key keeps a message confidential | 9 |
| 2 | Response times rose after distributing an app, though CPU use is low | 3 (and 1, 4) |
| 3 | Lamport clocks and Ricart & Agrawala on a three-process trace | 5a, 5b, 7 |
| 4 | A URL resolved through DNS, a web server and an NFS mount | 6 |
| 5 | Complete a two-phase commit; then the coordinator crashes | 8 |
| 6 | Kerberos: where replays are stopped, and what that assumes | 9, 5a |

The written problems' points are printed as "XX" on the practice copy, so 80 points are spread over five problems. If they're even, that's 16 points each: about **20 minutes for the multiple choice and 18 minutes per problem**. That's an estimate, not something he said.

The midterm also had **pseudo-code**; the practice exam has none, but the final could. The [midterm review's](#ds.sec.ds-mid.notes) pseudo-code list still applies. From after the midterm, add Ricart & Agrawala's receive rule and the two-phase commit (2PC) coordinator and participant loops (<a href="#ds.sec.ds-ch8.notes" data-focus="t-the-slides-code-in-words">Chapter 8, the slides' code in words</a>).

## Practice exam, worked

Try the exam first from the Canvas PDF, which has the figures. The questions are paraphrased here, and the answers are this page's own, not the instructor's key. Where a question can be read more than one way, the answer says so.

### Question 1: multiple choice

:::check 1(a). A validation script downloaded from the server
A web form's input check is written as code (the exam says a Java applet) that the browser downloads from the server and runs on the client. Client–server, code on demand, remote evaluation, or mobile agents?
+++
**Code on demand** only. The Chapter 3 slides' "Paradigms for code mobility" (slide 57) sorts the four by where the code starts and where it runs:

| Paradigm | The code starts at | It runs at | Example |
|---|---|---|---|
| Client–server | server | server | an ordinary remote call; no code moves |
| Remote evaluation | client | server | sending a query or job to run where the data is |
| **Code on demand** | **server** | **client** | JavaScript or an applet the browser downloads |
| Mobile agents | client | client, then server: it moves itself, execution state and all | a process that migrates between machines |

Code on demand is also **weak mobility** (code plus initialization data, restarted at the target), which the <a href="#ds.sec.ds-ch3.notes" data-focus="t-code-migration">Chapter 3 page</a> covers. That page doesn't name the four paradigms, so write the table on your sheet.
:::

:::check 1(b). Temporally decoupled, referentially coupled
Which is it: a public post on a social network, a private email to a friend, a broadcast over UDP, or a call to an NTP time server?
+++
**The private email.** You name the recipient (referentially coupled), and they don't have to be online when you send it (temporally decoupled). That's the book's **mailbox** model. The others: a public post is a **shared data space** (you don't address readers, and they read later); a UDP broadcast is **event-based** (no named receiver, but only processes listening right now get it); a call to an NTP server is **direct** (coupled both ways). The four-way table is in <a href="#ds.sec.ds-ch2.notes" data-focus="t-publish-subscribe-and-coordination-models">Chapter 2, coordination models</a>.
:::

:::check 1(c). Why threads?
To avoid needless blocking? To make debugging easier? To exploit parallelism? To improve storage capacity?
+++
**Avoiding needless blocking** and **exploiting parallelism.** A thread that blocks on input/output or a remote call leaves the others running, and threads can run on several cores at once. Debugging gets *harder* (races, nondeterminism), and threads add no storage. See <a href="#ds.sec.ds-ch3.notes" data-focus="t-threads">Chapter 3, threads</a>.
:::

:::check 1(d). Local vs remote procedure calls
Which distinguish them: (1) the two machines may represent data differently (byte order), (2) pointers from the caller mean nothing on the callee's machine, (3) the callee has no stack to run the procedure on, (4) a remote call fails only when the called function fails?
+++
**(1) and (2).** Both are why parameters must be **marshaled** (<a href="#ds.sec.ds-ch4.notes" data-focus="t-parameter-passing-why-it-s-not-really-local">Chapter 4, parameter passing</a>). (3) is false: the server stub calls the procedure as an ordinary local call, on the server's own stack. (4) is false and is the main point of Chapter 8's RPC section: a remote call can also fail because the client can't locate the server, the request or the reply is lost, the server crashes, or the client crashes (<a href="#ds.sec.ds-ch8.notes" data-focus="t-what-can-go-wrong-with-an-rpc">Chapter 8, what can go wrong</a>).
:::

:::check 1(e). Detecting concurrency
Lamport clocks, vector clocks, physical clocks synchronized with NTP, or Lamport clocks with a process-ID tiebreak?
+++
**Vector clocks** only: $a \parallel b$ exactly when neither $VC(a) \le VC(b)$ nor $VC(b) \le VC(a)$. Lamport clocks only promise $a \to b \Rightarrow C(a) < C(b)$, so $C(a) < C(b)$ can't tell "caused" from "concurrent". A tiebreak makes the order total, which hides concurrency further. Synchronized physical clocks are accurate only to within a bound, and real time doesn't capture causality anyway. See <a href="#ds.sec.ds-ch5a.notes" data-focus="t-vector-clocks">Chapter 5a, vector clocks</a>.
:::

:::check 1(f). lookup(7)@11 on the book's Chord ring
The figure is the book's ring: $m = 5$ (identifiers 0–31) and nodes 1, 4, 9, 11, 14, 18, 20, 21, 28. How is a lookup of key 7 that starts at node 11 routed? Options: 11 → 10 → 9; around the ring through every node; 11 → 28 → 4 → 9; 11 → 18 → 4 → 9.
+++
**11 → 28 → 4 → 9.**

- $FT_{11} = \{14, 14, 18, 20, 28\}$, since finger $i$ is $\text{succ}(11 + 2^{i-1})$. Key 7 isn't in $(11, 14]$, so forward to the **farthest finger not past 7**: going clockwise from 11, all of 14, 18, 20, 28 come before 7, and 28 is the farthest.
- $FT_{28} = \{1, 1, 1, 4, 14\}$. 7 isn't in $(28, 1]$; 14 is past 7, so forward to 4.
- At 4: $7 \in (4, 9]$, so 9 holds the key.

The traps: 11 → 18 → 4 → 9 uses a finger, but not the farthest one; 11 → 10 → 9 visits a node that doesn't exist; walking the successors works but takes $O(N)$ hops, which is what fingers avoid. Practice in <a href="#ds.sec.ds-ch6.notes" data-focus="t-distributed-hash-tables-chord">Chapter 6, Chord</a>.
:::

:::check 1(g). Which model allows this schedule?
$P_1$: W(x)a. $P_2$: W(x)b, overlapping in time with $P_1$'s write, with no read first. $P_3$: R(x)a, then R(x)b. $P_4$: R(x)b, then R(x)a. Linearizable, "serially consistent", causally consistent, or none?
+++
**Causally consistent** only. The two writes are concurrent ($P_2$ never read a), so different processes may see them in different orders. It is **not** sequentially consistent, because $P_3$ and $P_4$ disagree on the order, and so not linearizable either. "Serially consistent" isn't one of the course's model names; read it as *sequential* consistency, and it fails either way. (Serializability is the transaction property; see <a href="#ds.sec.ds-ch7.notes" data-focus="t-consistency-models-vs-serializability">Chapter 7, models vs serializability</a>.) This exact schedule is the "Causal or not?" check in <a href="#ds.sec.ds-ch7.notes" data-focus="t-causal-consistency">Chapter 7, causal consistency</a>.
:::

:::check 1(h). The <abbr>CAP</abbr> theorem
What does the <abbr>CAP</abbr> theorem relate?
+++
**Consistency, availability, partition tolerance.** During a network partition a replicated system must give up one of consistency and availability. See <a href="#ds.sec.ds-ch8.notes" data-focus="t-cap-consistency-availability-partitions">Chapter 8, CAP</a>.
:::

:::check 1(i). Stretch from D to A
The figure is the book's application-level multicast example: end hosts A–E attached to routers Ra–Re with link costs A–Ra 1, B–Rb 1, C–Rc 1, D–Rd 1, E–Re 1, Ra–Rb 7, Ra–Re 30, Re–Rc 20, Rc–Rd 5, Rb–Rd 40. The overlay is the chain A – B – E – D – C. What is the stretch from D to A: 73/47, 75/49 or 68/49?
+++
**75/49** (about 1.53). Stretch is the overlay path's delay divided by the best path in the underlying network.

| Overlay hop | Physical route | Cost |
|---|---|---|
| D → E | D–Rd–Rc–Re–E | 1 + 5 + 20 + 1 = 27 |
| E → B | E–Re–Ra–Rb–B | 1 + 30 + 7 + 1 = 39 |
| B → A | B–Rb–Ra–A | 1 + 7 + 1 = 9 |
| **Overlay total** | | **75** |
| Direct D → A | D–Rd–Rb–Ra–A | 1 + 40 + 7 + 1 = **49** |

(The other direct route, D–Rd–Rc–Re–Ra–A, costs 57.) **73/47 is the book's own example**, from B to C, so it's there to catch anyone who memorized the number. Definitions in <a href="#ds.sec.ds-ch4.notes" data-focus="t-application-level-tree-based-multicast">Chapter 4, tree-based multicast</a>.
:::

:::check 1(j). Keeping a message confidential
So that only the receiver can read it, the sender encrypts with: the receiver's public key; the sender's public key; a shared secret key (symmetric); the receiver's secret key; the sender's secret key?
+++
**The receiver's public key** and **the shared secret key.** Only the receiver's secret key undoes $PK_{\text{receiver}}$, and only the two holders of $K_{A,B}$ can read a symmetric message (assuming nobody else has the key). The sender's **secret** key makes a signature: anyone with the sender's public key can read it. The sender's **public** key would let only the sender read it. The receiver's secret key isn't the sender's to use. See <a href="#ds.sec.ds-ch9.notes" data-focus="t-symmetric-and-asymmetric-cryptosystems">Chapter 9, the two kinds of cryptosystem</a>.
:::

### Question 2: slower after distributing

:::example Response times went up, CPU use is low
A popular application was spread from one machine over several to share the load. Response times **increased**, and CPU utilization on every machine stays **under 30%**. What would you do, and why?
+++
**Diagnose first: low CPU use plus slower responses means requests spend their time waiting, not computing.** By Chapter 1's queueing formula $R = S/(1-U)$, at $U < 0.3$ waiting for the CPU stretches a request by less than $1/0.7 \approx 1.43$. So the extra time is in $S$ itself: each request now includes network round trips that used to be local calls. That's two of the eight fallacies, "latency is zero" and "transport cost is zero" (<a href="#ds.sec.ds-ch1.notes" data-focus="t-the-eight-fallacies">Chapter 1</a>).

Steps, each with its reason:

1. **Measure where one request's time goes.** Time each hop end to end and count the remote calls per request. If threads are blocked while the CPU is idle, that confirms it.
2. **Stop blocking on the network.** A single-threaded server, or one with too few threads, sits idle during every remote call. A dispatcher/worker design with enough threads, or asynchronous calls, lets other requests run meanwhile. Independent remote calls made **in parallel** cost the slowest call instead of the sum. This is <a href="#ds.sec.ds-ch3.notes" data-focus="t-multithreaded-servers">Chapter 3's case for multithreaded servers</a> and hiding communication latency.
3. **Make fewer, bigger calls.** Splitting a program at the wrong place turns cheap local calls into many small remote ones. Batch requests, use coarser interfaces, and keep connections open instead of paying a TCP handshake per call.
4. **Move the code or the data.** Put the components that talk the most on the same machine, or move code to the data (<a href="#ds.sec.ds-ch3.notes" data-focus="t-code-migration">code migration</a>). Cache or replicate read-mostly data near where it's used (Chapter 7), at some cost in consistency.
5. **Look for a shared bottleneck that isn't the CPU:** one lock, a central database or coordinator that every request passes through, a disk, or a saturated link. Idle CPUs everywhere is what a serialized bottleneck looks like.

Close with how you'd know it worked: response times fall, and CPU utilization *rises*, because the machines are working instead of waiting. A complete answer names the diagnosis (latency and blocking, not computation), gives at least two remedies, and says why each helps.
:::

### Question 3: Lamport clocks and Ricart & Agrawala

The figure: $P_2$ has a local event $b_1$, then sends an ordinary message $m$ ($b_2$) to $P_1$ ($a_1$) and $P_3$ ($c_1$). $P_1$ sends REQUEST at $a_2$ to $P_2$ ($b_3$) and $P_3$ ($c_3$); $P_3$ sends REQUEST at $c_2$ to $P_1$ ($a_3$) and $P_2$ ($b_4$). REPLYs go $b_3 \to a_4$, $c_3 \to a_5$, $b_4 \to c_4$ and $a_7 \to c_5$. $a_6$ and $c_6$ are local events. All clocks start at 0.

This is the 11/6 written exercise and Lab 2's CP4 in one figure: CP4's LOCK is the REQUEST and its GRANT is the REPLY.

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 372" role="img" aria-label="Three process timelines. P2 sends an ordinary message m (timestamp 2) to P1 and P3. P1 and P3 each send a REQUEST with timestamp 4. P2 replies to both at once; P3 replies to P1 at once; P1 defers P3, enters, then replies. Lamport values: a1 3, a2 4, a3 5, a4 6, a5 7, a6 8, a7 9; b1 1, b2 2, b3 5, b4 6; c1 3, c2 4, c3 5, c4 7, c5 10, c6 11." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><defs><marker id="axis" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--body)"/></marker><marker id="lg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--muted)"/></marker><marker id="rq" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--ds)"/></marker><marker id="om" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--muted)"/></marker></defs><text x="16.0" y="77.0" style="fill:var(--ink);font-size:13px;font-weight:700">P1</text><line x1="46" y1="72.0" x2="588" y2="72.0" marker-end="url(#axis)" style="stroke:var(--body);stroke-width:1.4"/><text x="16.0" y="173.0" style="fill:var(--ink);font-size:13px;font-weight:700">P2</text><line x1="46" y1="168.0" x2="588" y2="168.0" marker-end="url(#axis)" style="stroke:var(--body);stroke-width:1.4"/><text x="16.0" y="269.0" style="fill:var(--ink);font-size:13px;font-weight:700">P3</text><line x1="46" y1="264.0" x2="588" y2="264.0" marker-end="url(#axis)" style="stroke:var(--body);stroke-width:1.4"/><line x1="118.5" y1="164.2" x2="148.4" y2="76.7" marker-end="url(#om)" style="stroke:var(--muted);stroke-width:1.4; stroke-dasharray:2 3;"/><line x1="118.5" y1="171.8" x2="148.4" y2="259.3" marker-end="url(#om)" style="stroke:var(--muted);stroke-width:1.4; stroke-dasharray:2 3;"/><line x1="185.9" y1="75.4" x2="242.0" y2="163.8" marker-end="url(#rq)" style="stroke:var(--ds);stroke-width:1.6;"/><line x1="185.2" y1="75.7" x2="254.8" y2="259.3" marker-end="url(#rq)" style="stroke:var(--ds);stroke-width:1.6;"/><line x1="202.3" y1="260.2" x2="266.9" y2="76.7" marker-end="url(#rq)" style="stroke:var(--ds);stroke-width:1.6;"/><line x1="203.6" y1="261.0" x2="282.9" y2="171.7" marker-end="url(#rq)" style="stroke:var(--ds);stroke-width:1.6;"/><line x1="247.2" y1="165.0" x2="323.5" y2="75.8" marker-end="url(#rq)" style="stroke:var(--ds);stroke-width:1.6; stroke-dasharray:6 4;"/><line x1="258.5" y1="260.5" x2="357.2" y2="76.4" marker-end="url(#rq)" style="stroke:var(--ds);stroke-width:1.6; stroke-dasharray:6 4;"/><line x1="288.8" y1="171.1" x2="364.1" y2="260.2" marker-end="url(#rq)" style="stroke:var(--ds);stroke-width:1.6; stroke-dasharray:6 4;"/><line x1="426.5" y1="75.9" x2="468.7" y2="259.1" marker-end="url(#rq)" style="stroke:var(--ds);stroke-width:1.6; stroke-dasharray:6 4;"/><circle cx="150.0" cy="72.0" r="4" style="fill:var(--ink)"/><rect x="137.0" y="31.0" width="26" height="20" rx="4" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="150.0" y="46.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-weight:700;font-family:var(--f-mono)">3</text><text x="150.0" y="92.0" text-anchor="middle" style="fill:var(--muted);font-size:11.5px">a<tspan dy="4" style="font-size:10px">1</tspan><tspan dy="-4">​</tspan></text><circle cx="183.8" cy="72.0" r="4" style="fill:var(--ink)"/><rect x="170.8" y="31.0" width="26" height="20" rx="4" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.2"/><text x="183.8" y="46.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-weight:700;font-family:var(--f-mono)">4</text><text x="183.8" y="92.0" text-anchor="middle" style="fill:var(--muted);font-size:11.5px">a<tspan dy="4" style="font-size:10px">2</tspan><tspan dy="-4">​</tspan></text><circle cx="268.6" cy="72.0" r="4" style="fill:var(--ink)"/><rect x="255.6" y="31.0" width="26" height="20" rx="4" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="268.6" y="46.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-weight:700;font-family:var(--f-mono)">5</text><text x="268.6" y="92.0" text-anchor="middle" style="fill:var(--muted);font-size:11.5px">a<tspan dy="4" style="font-size:10px">3</tspan><tspan dy="-4">​</tspan></text><circle cx="326.8" cy="72.0" r="4" style="fill:var(--ink)"/><rect x="313.8" y="31.0" width="26" height="20" rx="4" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="326.8" y="46.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-weight:700;font-family:var(--f-mono)">6</text><text x="326.8" y="92.0" text-anchor="middle" style="fill:var(--muted);font-size:11.5px">a<tspan dy="4" style="font-size:10px">4</tspan><tspan dy="-4">​</tspan></text><circle cx="359.6" cy="72.0" r="4" style="fill:var(--ink)"/><rect x="346.6" y="31.0" width="26" height="20" rx="4" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="359.6" y="46.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-weight:700;font-family:var(--f-mono)">7</text><text x="359.6" y="92.0" text-anchor="middle" style="fill:var(--muted);font-size:11.5px">a<tspan dy="4" style="font-size:10px">5</tspan><tspan dy="-4">​</tspan></text><rect x="387.3" y="67.0" width="10" height="10" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.5"/><rect x="379.3" y="31.0" width="26" height="20" rx="4" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.2"/><text x="392.3" y="46.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-weight:700;font-family:var(--f-mono)">8</text><text x="392.3" y="92.0" text-anchor="middle" style="fill:var(--muted);font-size:11.5px">a<tspan dy="4" style="font-size:10px">6</tspan><tspan dy="-4">​</tspan></text><circle cx="425.6" cy="72.0" r="4" style="fill:var(--ink)"/><rect x="412.6" y="31.0" width="26" height="20" rx="4" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="425.6" y="46.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-weight:700;font-family:var(--f-mono)">9</text><text x="425.6" y="92.0" text-anchor="middle" style="fill:var(--muted);font-size:11.5px">a<tspan dy="4" style="font-size:10px">7</tspan><tspan dy="-4">​</tspan></text><rect x="68.6" y="163.0" width="10" height="10" style="fill:var(--surface);stroke:var(--ink);stroke-width:1.3"/><rect x="60.6" y="131.0" width="26" height="20" rx="4" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="73.6" y="146.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-weight:700;font-family:var(--f-mono)">1</text><text x="73.6" y="188.0" text-anchor="middle" style="fill:var(--muted);font-size:11.5px">b<tspan dy="4" style="font-size:10px">1</tspan><tspan dy="-4">​</tspan></text><circle cx="117.2" cy="168.0" r="4" style="fill:var(--ink)"/><rect x="104.2" y="131.0" width="26" height="20" rx="4" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="117.2" y="146.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-weight:700;font-family:var(--f-mono)">2</text><text x="117.2" y="188.0" text-anchor="middle" style="fill:var(--muted);font-size:11.5px">b<tspan dy="4" style="font-size:10px">2</tspan><tspan dy="-4">​</tspan></text><circle cx="244.6" cy="168.0" r="4" style="fill:var(--ink)"/><rect x="247.6" y="131.0" width="26" height="20" rx="4" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="260.6" y="146.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-weight:700;font-family:var(--f-mono)">5</text><text x="244.6" y="188.0" text-anchor="middle" style="fill:var(--muted);font-size:11.5px">b<tspan dy="4" style="font-size:10px">3</tspan><tspan dy="-4">​</tspan></text><circle cx="286.2" cy="168.0" r="4" style="fill:var(--ink)"/><rect x="289.2" y="131.0" width="26" height="20" rx="4" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="302.2" y="146.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-weight:700;font-family:var(--f-mono)">6</text><text x="286.2" y="188.0" text-anchor="middle" style="fill:var(--muted);font-size:11.5px">b<tspan dy="4" style="font-size:10px">4</tspan><tspan dy="-4">​</tspan></text><circle cx="150.0" cy="264.0" r="4" style="fill:var(--ink)"/><rect x="137.0" y="283.0" width="26" height="20" rx="4" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="150.0" y="298.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-weight:700;font-family:var(--f-mono)">3</text><text x="150.0" y="320.0" text-anchor="middle" style="fill:var(--muted);font-size:11.5px">c<tspan dy="4" style="font-size:10px">1</tspan><tspan dy="-4">​</tspan></text><circle cx="201.0" cy="264.0" r="4" style="fill:var(--ink)"/><rect x="188.0" y="283.0" width="26" height="20" rx="4" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.2"/><text x="201.0" y="298.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-weight:700;font-family:var(--f-mono)">4</text><text x="201.0" y="320.0" text-anchor="middle" style="fill:var(--muted);font-size:11.5px">c<tspan dy="4" style="font-size:10px">2</tspan><tspan dy="-4">​</tspan></text><circle cx="256.6" cy="264.0" r="4" style="fill:var(--ink)"/><rect x="243.6" y="283.0" width="26" height="20" rx="4" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="256.6" y="298.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-weight:700;font-family:var(--f-mono)">5</text><text x="256.6" y="320.0" text-anchor="middle" style="fill:var(--muted);font-size:11.5px">c<tspan dy="4" style="font-size:10px">3</tspan><tspan dy="-4">​</tspan></text><circle cx="367.4" cy="264.0" r="4" style="fill:var(--ink)"/><rect x="354.4" y="283.0" width="26" height="20" rx="4" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="367.4" y="298.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-weight:700;font-family:var(--f-mono)">7</text><text x="367.4" y="320.0" text-anchor="middle" style="fill:var(--muted);font-size:11.5px">c<tspan dy="4" style="font-size:10px">4</tspan><tspan dy="-4">​</tspan></text><circle cx="469.8" cy="264.0" r="4" style="fill:var(--ink)"/><rect x="456.8" y="283.0" width="26" height="20" rx="4" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="469.8" y="298.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-weight:700;font-family:var(--f-mono)">10</text><text x="469.8" y="320.0" text-anchor="middle" style="fill:var(--muted);font-size:11.5px">c<tspan dy="4" style="font-size:10px">5</tspan><tspan dy="-4">​</tspan></text><rect x="508.0" y="259.0" width="10" height="10" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.5"/><rect x="500.0" y="283.0" width="26" height="20" rx="4" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.2"/><text x="513.0" y="298.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-weight:700;font-family:var(--f-mono)">11</text><text x="513.0" y="320.0" text-anchor="middle" style="fill:var(--muted);font-size:11.5px">c<tspan dy="4" style="font-size:10px">6</tspan><tspan dy="-4">​</tspan></text><text x="392.3" y="22.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:12px;font-weight:700">enters</text><text x="513.0" y="338.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:12px;font-weight:700">enters</text><text x="268.6" y="22.0" text-anchor="middle" style="fill:var(--bad);font-size:12px;font-weight:700">defers</text><line x1="60" y1="360.0" x2="94" y2="360.0" marker-end="url(#lg)" style="stroke:var(--muted);stroke-width:1.6;stroke-dasharray:2 3;"/><text x="102.0" y="364.0" style="fill:var(--muted);font-size:11.5px">ordinary message</text><line x1="243.2" y1="360.0" x2="277.2" y2="360.0" marker-end="url(#lg)" style="stroke:var(--ds);stroke-width:1.6;"/><text x="285.2" y="364.0" style="fill:var(--muted);font-size:11.5px">REQUEST</text><line x1="361.6" y1="360.0" x2="395.6" y2="360.0" marker-end="url(#lg)" style="stroke:var(--ds);stroke-width:1.6;stroke-dasharray:6 4;"/><text x="403.6" y="364.0" style="fill:var(--muted);font-size:11.5px">REPLY</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">The practice exam's Question 3 with every Lamport value filled in (start at 0, add 1 before each event, a receive takes max(own, message) + 1). Both REQUESTs (highlighted, at a<sub>2</sub> and c<sub>2</sub>) carry timestamp 4, one step after receiving m, which carries 2. The tie goes to the lower process number, so P1 defers P3's request at a<sub>3</sub>, enters at a<sub>6</sub>, and its REPLY at a<sub>7</sub> is what lets P3 in at c<sub>6</sub>. The figure draws each receive-and-reply as one event, so a REPLY carries the receiving event's value.</figcaption></figure>

:::example (a) The clock values
Fill in every event's Lamport value.
+++
| Event | What happens | Value |
|---|---|---|
| $b_1$ | local | 1 |
| $b_2$ | send $m$, which carries 2 | 2 |
| $a_1$, $c_1$ | receive $m$: $\max(0, 2) + 1$ | 3 |
| $a_2$, $c_2$ | send REQUEST, which carries 4 | 4 |
| $b_3$ | receive $P_1$'s REQUEST: $\max(2, 4) + 1$, and reply | 5 |
| $b_4$ | receive $P_3$'s REQUEST: $\max(5, 4) + 1$, and reply | 6 |
| $a_3$ | receive $P_3$'s REQUEST: $\max(4, 4) + 1$; defer it | 5 |
| $c_3$ | receive $P_1$'s REQUEST: $\max(4, 4) + 1$, and reply | 5 |
| $a_4$ | receive $P_2$'s REPLY (5): $\max(5, 5) + 1$ | 6 |
| $a_5$ | receive $P_3$'s REPLY (5): $\max(6, 5) + 1$ | 7 |
| $a_6$ | local: $P_1$ enters the critical section | 8 |
| $a_7$ | send the deferred REPLY to $P_3$ | 9 |
| $c_4$ | receive $P_2$'s REPLY (6): $\max(5, 6) + 1$ | 7 |
| $c_5$ | receive $P_1$'s REPLY (9): $\max(7, 9) + 1$ | 10 |
| $c_6$ | local: $P_3$ enters the critical section | 11 |

The figure gives each receive-and-reply a single box, so it is one event, and the REPLY carries that event's value. Rules in <a href="#ds.sec.ds-ch5a.notes" data-focus="t-lamport-clocks">Chapter 5a, Lamport clocks</a>.
:::

:::example (b)–(d) Who replies, who enters, and why the reply is the release
(b) At the four REQUEST arrivals, does the receiver reply at once or defer, and why? (c) Who enters the critical section first, and what decided it? (d) Why is the deferred REPLY the release? What breaks if $P_1$ replies at once at $a_3$?
+++
**(b)**

| Arrival | The receiver… | Decision | Why |
|---|---|---|---|
| $b_3$: $P_1$'s request at $P_2$ | doesn't want the critical section | reply now | nothing to compete with |
| $b_4$: $P_3$'s request at $P_2$ | doesn't want it | reply now | same |
| $c_3$: $P_1$'s request at $P_3$ | wants it; its own request is (4, $P_3$) | reply now | $(4, P_1)$ ranks first: equal timestamps, lower process number |
| $a_3$: $P_3$'s request at $P_1$ | wants it; its own request is (4, $P_1$) | **defer** | its own request ranks first |

Compare the **requests' timestamps** (4 against 4), not the clocks at the moment of arrival ($a_3$ and $c_3$ are both 5).

**(c)** **$P_1$**, at $a_6$, once it has both REPLYs ($a_4$ and $a_5$). Both requests carry Lamport time 4, because each was sent one event after receiving $m$ (which carried 2). So the **process-ID tiebreak** decides: $(4, P_1) < (4, P_3)$. That total order is what Ricart & Agrawala needs (<a href="#ds.sec.ds-ch5b.notes" data-focus="t-distributed-algorithm-ricart-agrawala">Chapter 5b</a>). Lab 2's handout makes the same point: equal timestamps are routine, and without the tiebreak both nodes would enter.

**(d)** Ricart & Agrawala has **no RELEASE message**. A process enters only with a REPLY from every other process, and a process that is inside, or ahead in line, withholds its REPLY. So the deferred REPLY $P_1$ sends at $a_7$, after leaving, is $P_3$'s last missing permission: sending it *is* releasing. That's why the algorithm needs only $2(N-1)$ messages per entry (4 here) against Lamport's $3(N-1)$.

If $P_1$ replied at once at $a_3$, $P_3$ would hold REPLYs from $P_1$ and $P_2$ and enter, while $P_1$, holding REPLYs from $P_2$ and $P_3$, enters too. **Two processes in the critical section**: the replicas of $x$ can take conflicting writes. Mutual exclusion, the safety property, is gone.
:::

### Question 4: naming a file through two machines

The figure: a browser requests `http://www.cs450.edu/papers/archive/paxos.html`. Machine A is the web server and an NFS client. Its document root, `html`, holds `index.html` and `papers/`; `papers/` holds `intro.html` and `archive/`. `archive` is a **mount point** that stores the reference `nfs://fsB.cs450.edu/export/docs`. Machine B is the NFS server: its tree is `export/`, with `backup` and `docs/`, and `docs/` (the **mounting point**) holds `paxos.html` and `raft.html`. Every machine can query DNS.

:::warn The Canvas figure has no step numbers
Parts (a)–(c) refer to steps ①–⑧, but the posted figure (checked 12/5) shows no step markers, and it shows the URL without an HTTP request. The numbering below is the one that fits the questions. Check it against Monday's review.
:::

| Step | Who | What gets resolved |
|---|---|---|
| ① | browser → DNS | "What is the address of `www.cs450.edu`?" |
| ② | DNS → browser | A's IP address |
| ③ | browser → A | `GET /papers/archive/paxos.html` (with `Host: www.cs450.edu`) |
| ④ | A's web server | URL path → local path: the document root `html` + `/papers/archive/paxos.html` |
| ⑤ | A's file system | `html` → `papers` → `archive`, a mount point holding `nfs://fsB.cs450.edu/export/docs` |
| ⑥ | A → DNS → A | `fsB.cs450.edu` → B's IP address |
| ⑦ | A → B | "Look up `paxos.html` in `/export/docs`" (NFS) |
| ⑧ | B → A → browser | the file goes back to A, which sends it as the HTTP response |

:::example (a)–(e) Worked
(a) What is resolved in ① and ②? What local path does A reach in ④, and what supplied the prefix? (b) Why is `archive` different from `papers`? Name the three names in the reference it stores and what each resolves to. Which needs DNS a second time? (c) Who resolves `paxos.html`, in whose name space? Does anything the browser receives reveal B? (d) Name the three name spaces and the closure mechanism of each. Which of `archive` and `docs` is the mounting point? (e) B is powered off: what does the browser see, from whom? B renames `/export/docs`: what must change, and does the URL?
+++
**(a)** ① and ② resolve the **host name** `www.cs450.edu`, in the DNS name space, to A's address. In ④, A reaches `html/papers/archive/paxos.html`: the document root plus the URL path. The prefix comes from the **web server's configuration** (its document root setting), not from the URL. It's where resolution of URL paths starts on A.

**(b)** `papers` is an ordinary directory: A resolves the next label in its own name space. `archive` is a **mount point**: instead of children, it stores a reference into a **foreign** name space, so resolution leaves A's file system. The reference holds three names:

- `nfs`: the **access protocol**, which A resolves to its NFS client.
- `fsB.cs450.edu`: the **server's host name**, resolved by DNS to B's address. This is the **second DNS lookup**, made by A, not the browser.
- `/export/docs`: a **path in B's name space**, resolved by B's NFS server to `docs`, the mounting point.

**(c)** **B's NFS server** resolves `paxos.html`, in **B's** name space (inside `docs`); A only passes it on. Nothing the browser receives reveals B: it talks only to A, and the URL names a path in A's name space. That's location transparency, and the mount is what provides it.

**(d)** The three name spaces: DNS (host names), A's document tree (the URL path), and B's exported file system. Closure mechanisms, meaning where resolution implicitly starts: for DNS, every resolver is configured with a name server to ask, and resolvers ship with the root servers' addresses; for A, the web server's document root; for B, its exported directory, which the reference's path `/export/docs` points into. **`docs` is the mounting point** (theirs); `archive` is the mount point (yours). See <a href="#ds.sec.ds-ch6.notes" data-focus="t-where-resolution-starts-the-closure-mechanism">Chapter 6, closure</a> and <a href="#ds.sec.ds-ch6.notes" data-focus="t-mounting">mounting</a>.

**(e)** With B off, the browser still talks only to A, so whatever it sees comes **from A**: once A's NFS request times out, an error page or a request that hangs until the browser gives up. `index.html` and `intro.html` still work, since they live on A. B's existence stays hidden, but failure transparency is lost. If B renames `/export/docs`, the **mount reference on A** must change (A's mount configuration, then a remount). **The URL doesn't change**: it names a path in A's name space, and the mount maps that path onto B's tree. That decoupling is the point of mounting.
:::

### Question 5: two-phase commit

The figure gives $P_1$ (the coordinator) sending VOTE_REQUEST to $P_2$ and $P_3$, and says both participants can commit.

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 306" role="img" aria-label="Three timelines. P1 sends VOTE_REQUEST to P2 and P3 (given). P2 and P3 send VOTE_COMMIT back. P1 logs COMMIT and sends GLOBAL_COMMIT to P2 and P3, who acknowledge. States: P1 INIT, WAIT, COMMIT; P2 and P3 INIT, READY, COMMIT." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><defs><marker id="axis" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--body)"/></marker><marker id="lg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--muted)"/></marker><marker id="given" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--muted)"/></marker><marker id="add" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--ds)"/></marker><marker id="lg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--muted)"/></marker></defs><text x="16.0" y="63.0" style="fill:var(--ink);font-size:13px;font-weight:700">P1</text><line x1="46" y1="58.0" x2="588" y2="58.0" marker-end="url(#axis)" style="stroke:var(--body);stroke-width:1.4"/><text x="16.0" y="155.0" style="fill:var(--ink);font-size:13px;font-weight:700">P2</text><line x1="46" y1="150.0" x2="588" y2="150.0" marker-end="url(#axis)" style="stroke:var(--body);stroke-width:1.4"/><text x="16.0" y="247.0" style="fill:var(--ink);font-size:13px;font-weight:700">P3</text><line x1="46" y1="242.0" x2="588" y2="242.0" marker-end="url(#axis)" style="stroke:var(--body);stroke-width:1.4"/><text x="16.0" y="38.0" style="fill:var(--muted);font-size:11.5px">coordinator</text><line x1="102.2" y1="61.4" x2="157.3" y2="145.8" marker-end="url(#given)" style="stroke:var(--muted);stroke-width:1.5;"/><line x1="101.8" y1="61.6" x2="187.8" y2="237.5" marker-end="url(#given)" style="stroke:var(--muted);stroke-width:1.5;"/><text x="96.0" y="46.0" style="fill:var(--muted);font-size:11.5px">VOTE_REQUEST (given)</text><line x1="217.0" y1="146.5" x2="265.5" y2="62.3" marker-end="url(#add)" style="stroke:var(--ds);stroke-width:1.8; stroke-dasharray:6 4;"/><line x1="241.2" y1="238.2" x2="298.4" y2="62.8" marker-end="url(#add)" style="stroke:var(--ds);stroke-width:1.8; stroke-dasharray:6 4;"/><text x="266.0" y="194.0" style="fill:var(--ds-ink);font-size:11.5px;font-family:var(--f-mono);font-weight:700">VOTE_COMMIT</text><rect x="325.0" y="53.0" width="10" height="10" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.5"/><text x="330.0" y="44.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:12px;font-weight:700">log COMMIT</text><line x1="347.3" y1="61.3" x2="407.1" y2="145.9" marker-end="url(#add)" style="stroke:var(--ds);stroke-width:1.8; stroke-dasharray:10 3 2 3;"/><line x1="346.8" y1="61.6" x2="437.7" y2="237.6" marker-end="url(#add)" style="stroke:var(--ds);stroke-width:1.8; stroke-dasharray:10 3 2 3;"/><text x="386.0" y="100.0" style="fill:var(--ds-ink);font-size:11.5px;font-family:var(--f-mono);font-weight:700">GLOBAL_COMMIT</text><line x1="471.9" y1="146.5" x2="517.6" y2="62.4" marker-end="url(#given)" style="stroke:var(--muted);stroke-width:1.3; stroke-dasharray:2 3;"/><line x1="496.0" y1="238.1" x2="543.7" y2="62.8" marker-end="url(#given)" style="stroke:var(--muted);stroke-width:1.3; stroke-dasharray:2 3;"/><text x="540.0" y="44.0" text-anchor="middle" style="fill:var(--muted);font-size:11.5px">acks</text><circle cx="100.0" cy="58.0" r="4" style="fill:var(--ink)"/><circle cx="160.0" cy="150.0" r="4" style="fill:var(--ink)"/><circle cx="190.0" cy="242.0" r="4" style="fill:var(--ink)"/><circle cx="215.0" cy="150.0" r="4" style="fill:var(--ink)"/><circle cx="240.0" cy="242.0" r="4" style="fill:var(--ink)"/><circle cx="268.0" cy="58.0" r="4" style="fill:var(--ink)"/><circle cx="300.0" cy="58.0" r="4" style="fill:var(--ink)"/><circle cx="345.0" cy="58.0" r="4" style="fill:var(--ink)"/><circle cx="410.0" cy="150.0" r="4" style="fill:var(--ink)"/><circle cx="440.0" cy="242.0" r="4" style="fill:var(--ink)"/><circle cx="470.0" cy="150.0" r="4" style="fill:var(--ink)"/><circle cx="495.0" cy="242.0" r="4" style="fill:var(--ink)"/><circle cx="520.0" cy="58.0" r="4" style="fill:var(--ink)"/><circle cx="545.0" cy="58.0" r="4" style="fill:var(--ink)"/><text x="70.0" y="78.0" text-anchor="middle" style="fill:var(--ink);font-size:11.5px;font-family:var(--f-mono)">INIT</text><text x="200.0" y="78.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:11.5px;font-family:var(--f-mono);font-weight:700">WAIT</text><text x="420.0" y="78.0" text-anchor="middle" style="fill:var(--ink);font-size:11.5px;font-family:var(--f-mono)">COMMIT</text><text x="110.0" y="170.0" text-anchor="middle" style="fill:var(--ink);font-size:11.5px;font-family:var(--f-mono)">INIT</text><text x="300.0" y="170.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:11.5px;font-family:var(--f-mono);font-weight:700">READY</text><text x="470.0" y="170.0" text-anchor="middle" style="fill:var(--ink);font-size:11.5px;font-family:var(--f-mono)">COMMIT</text><text x="120.0" y="262.0" text-anchor="middle" style="fill:var(--ink);font-size:11.5px;font-family:var(--f-mono)">INIT</text><text x="330.0" y="262.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:11.5px;font-family:var(--f-mono);font-weight:700">READY</text><text x="510.0" y="262.0" text-anchor="middle" style="fill:var(--ink);font-size:11.5px;font-family:var(--f-mono)">COMMIT</text><line x1="60" y1="294.0" x2="94" y2="294.0" marker-end="url(#lg)" style="stroke:var(--muted);stroke-width:1.6;"/><text x="102.0" y="298.0" style="fill:var(--muted);font-size:11.5px">given in the question</text><line x1="279.20000000000005" y1="294.0" x2="313.20000000000005" y2="294.0" marker-end="url(#lg)" style="stroke:var(--ds);stroke-width:1.6;stroke-dasharray:6 4;"/><text x="321.2" y="298.0" style="fill:var(--muted);font-size:11.5px">vote</text><line x1="376.00000000000006" y1="294.0" x2="410.00000000000006" y2="294.0" marker-end="url(#lg)" style="stroke:var(--ds);stroke-width:1.6;stroke-dasharray:10 3 2 3;"/><text x="418.0" y="298.0" style="fill:var(--muted);font-size:11.5px">global decision</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">Question 5(a) completed. P2 and P3 can both commit, so each answers VOTE_COMMIT and enters READY. Once both votes are in, P1 <strong>logs</strong> COMMIT, then sends GLOBAL_COMMIT to both. The slides' participant state machine also acknowledges the decision (the gray dotted acks); the question's legend has only votes and the decision, so the acks are optional. The state names under each line are the two-phase commit states from Chapter 8; READY (highlighted) is where a participant has given up the right to decide alone.</figcaption></figure>

:::example (a) Complete the protocol
Add the remaining messages.
+++
$P_2$ and $P_3$ each send **VOTE_COMMIT** and enter READY. With both votes in, $P_1$ **logs COMMIT first**, then sends **GLOBAL_COMMIT** to both. If you draw the acknowledgments from the slides' participant state machine, label them; the question's legend lists only the vote and the global decision. Get the order right: the decision is logged **before** it is sent, so a coordinator that crashes after sending can't forget it. See <a href="#ds.sec.ds-ch8.notes" data-focus="t-two-phase-commit">Chapter 8, two-phase commit</a>.
:::

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 262" role="img" aria-label="P1 sends GLOBAL_COMMIT to P2, then crashes; the copy for P3 never arrives. P3 stays in READY, times out, asks P2 what was decided, P2 answers COMMIT, and P3 commits." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><defs><marker id="axis" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--body)"/></marker><marker id="lg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--muted)"/></marker><marker id="add" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--ds)"/></marker><marker id="lg" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--muted)"/></marker></defs><text x="16.0" y="55.0" style="fill:var(--ink);font-size:13px;font-weight:700">P1</text><line x1="46" y1="50" x2="206" y2="50" style="stroke:var(--body);stroke-width:1.4"/><text x="16.0" y="141.0" style="fill:var(--ink);font-size:13px;font-weight:700">P2</text><line x1="46" y1="136.0" x2="588" y2="136.0" marker-end="url(#axis)" style="stroke:var(--body);stroke-width:1.4"/><text x="16.0" y="227.0" style="fill:var(--ink);font-size:13px;font-weight:700">P3</text><line x1="46" y1="222.0" x2="588" y2="222.0" marker-end="url(#axis)" style="stroke:var(--body);stroke-width:1.4"/><line x1="152.4" y1="53.2" x2="212.0" y2="132.0" marker-end="url(#add)" style="stroke:var(--ds);stroke-width:1.8; stroke-dasharray:10 3 2 3;"/><circle cx="150.0" cy="50.0" r="4" style="fill:var(--ink)"/><circle cx="215.0" cy="136.0" r="4" style="fill:var(--ink)"/><text x="226.0" y="106.0" style="fill:var(--ds-ink);font-size:11.5px;font-family:var(--f-mono);font-weight:700">GLOBAL_COMMIT</text><line x1="180.0" y1="50.0" x2="250.0" y2="176.0" style="stroke:var(--muted);stroke-width:1.5;stroke-dasharray:8 3 2 3"/><line x1="255.2" y1="173.1" x2="244.8" y2="178.9" style="stroke:var(--muted);stroke-width:1.8"/><circle cx="180.0" cy="50.0" r="4" style="fill:var(--ink)"/><line x1="217.0" y1="50.0" x2="223.0" y2="50.0" style="stroke:var(--bad);stroke-width:2"/><line x1="215.5" y1="53.5" x2="217.7" y2="55.7" style="stroke:var(--bad);stroke-width:2"/><line x1="212.0" y1="55.0" x2="212.0" y2="61.0" style="stroke:var(--bad);stroke-width:2"/><line x1="208.5" y1="53.5" x2="206.3" y2="55.7" style="stroke:var(--bad);stroke-width:2"/><line x1="207.0" y1="50.0" x2="201.0" y2="50.0" style="stroke:var(--bad);stroke-width:2"/><line x1="208.5" y1="46.5" x2="206.3" y2="44.3" style="stroke:var(--bad);stroke-width:2"/><line x1="212.0" y1="45.0" x2="212.0" y2="39.0" style="stroke:var(--bad);stroke-width:2"/><line x1="215.5" y1="46.5" x2="217.7" y2="44.3" style="stroke:var(--bad);stroke-width:2"/><text x="226.0" y="55.0" style="fill:var(--bad);font-size:12px;font-weight:700">P1 crashes</text><text x="60.0" y="158.0" text-anchor="middle" style="fill:var(--ink);font-size:11.5px;font-family:var(--f-mono)">READY</text><text x="300.0" y="158.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:11.5px;font-family:var(--f-mono);font-weight:700">COMMIT</text><text x="60.0" y="244.0" text-anchor="middle" style="fill:var(--ink);font-size:11.5px;font-family:var(--f-mono)">READY</text><text x="260.0" y="244.0" text-anchor="middle" style="fill:var(--muted);font-size:11.5px">still READY: may not decide alone</text><rect x="368" y="213" width="18" height="18" rx="9" style="fill:var(--surface);stroke:var(--ds);stroke-width:1.4"/><text x="377.0" y="226.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:12px;font-weight:700">t</text><text x="377.0" y="248.0" text-anchor="middle" style="fill:var(--muted);font-size:11.5px">timeout</text><line x1="392.0" y1="218.5" x2="437.5" y2="140.3" marker-end="url(#add)" style="stroke:var(--ds);stroke-width:1.6;"/><circle cx="390.0" cy="222.0" r="4" style="fill:var(--ink)"/><circle cx="440.0" cy="136.0" r="4" style="fill:var(--ink)"/><text x="402.0" y="188.0" text-anchor="end" style="fill:var(--muted);font-size:11.5px">“what was decided?”</text><line x1="452.0" y1="139.5" x2="497.5" y2="217.7" marker-end="url(#add)" style="stroke:var(--ds);stroke-width:1.6;"/><circle cx="450.0" cy="136.0" r="4" style="fill:var(--ink)"/><circle cx="500.0" cy="222.0" r="4" style="fill:var(--ink)"/><text x="512.0" y="188.0" text-anchor="middle" style="fill:var(--muted);font-size:11.5px">“COMMIT”</text><text x="548.0" y="244.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:11.5px;font-family:var(--f-mono);font-weight:700">COMMIT</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">Question 5(b). P3 voted VOTE_COMMIT, so it is in READY: it promised to commit if told to, and it can't know which way P1 decided. On its own it may neither commit nor abort. It can time out and ask the other participant: P2 is in COMMIT, so P3 commits. Had P2 still been READY too, both would block until P1 recovers and reads its log.</figcaption></figure>

:::example (b) The coordinator crashes after telling $P_2$
$P_1$ crashes right after sending the outcome to $P_2$, before $P_3$ receives it. What state is $P_3$ in, and what can it do on its own?
+++
$P_3$ is in **READY**. On its own it can **neither commit nor abort**. It can't abort, because it voted to commit and $P_1$ may have decided commit (it did, and $P_2$ has already committed). It can't commit either, because it doesn't know $P_2$'s vote, so it can't rule out a GLOBAL_ABORT.

What it *can* do:

- **Wait** for $P_1$ to recover. $P_1$ logged COMMIT before sending, so after a restart it resends the decision.
- **Time out and ask the other participant.** $P_2$ is in COMMIT, so $P_3$ commits. Had $P_2$ been in INIT or ABORT, $P_3$ would abort; had $P_2$ been READY too, both would **block** until $P_1$ came back.

That blocking case is two-phase commit's known weakness. See <a href="#ds.sec.ds-ch8.notes" data-focus="t-when-the-coordinator-crashes">Chapter 8, when the coordinator crashes</a>.
:::

### Question 6: Kerberos and replays

The figure is the slides' Kerberos sign-on, messages 1–7, the same as in <a href="#ds.sec.ds-ch9.notes" data-focus="t-kerberos-and-tls">Chapter 9, Kerberos and TLS</a>. Message 6, to the ticket granting service (TGS), is $K_{AS,TGS}(A, K_{A,TGS}), B, K_{A,TGS}(t)$.

:::example (a) Where are replays stopped? (b) What does that assume?
(a) Where in the message flow is there protection against replays? Which messages provide it, and how is their content checked to spot a replay? (b) What is the underlying assumption, and what mechanisms could implement it?
+++
**(a) Message 6, through the authenticator $K_{A,TGS}(t)$.** The ticket $K_{AS,TGS}(A, K_{A,TGS})$ alone proves nothing about freshness: anyone who copied message 6 off the network could send it again. What makes a replay detectable is the timestamp $t$ encrypted with the session key. The TGS:

1. decrypts the ticket with $K_{AS,TGS}$, the key it shares with the authentication service (AS), and learns $A$ and $K_{A,TGS}$;
2. decrypts $K_{A,TGS}(t)$ with that session key;
3. accepts only if $t$ is close to its own clock, within a small window. An old message 6 sent again later fails this check;
4. remembers the authenticators it has seen inside the window and rejects an exact repeat.

An attacker can't produce a fresh $K_{A,TGS}(t)$ without the session key, which only Alice's workstation (via her password, message 3) and the TGS have. Tickets also carry an expiry time, which limits how long a stolen one is useful. The same pattern protects Alice's first message to Bob, $K_{A,B}(t)$, and Bob proves himself with $K_{A,B}(t + 1)$; that part isn't in this figure.

**(b) The assumption: the clocks are synchronized.** Alice's workstation, the TGS and every server must agree on the time to within the acceptance window, and the time source must be trustworthy. If clocks drift apart, honest requests get rejected; if an attacker can set a server's clock back, old authenticators look fresh again. Mechanisms, from <a href="#ds.sec.ds-ch5a.notes" data-focus="t-clock-synchronization-algorithms">Chapter 5a</a>: **NTP** against trusted (ideally authenticated) time servers, the **Berkeley algorithm** inside one organization, or **GPS** receivers. A server-side cache of recent authenticators covers the window. Needham–Schroeder avoids the clock assumption by using **nonces** instead, at the cost of extra messages (<a href="#ds.sec.ds-ch9.notes" data-focus="t-needham-schroeder">Chapter 9</a>).
:::

## What the practice exam skips, but the final can ask

The practice exam leaves out a lot of the course. A checklist; if you can't do a line from memory, follow its link.

| Chapter | Can you… | Where |
|---|---|---|
| 1 | List the transparency types with an example each; compute $A = \frac{MTTF}{MTTF + MTTR}$ and $R = \frac{S}{1-U}$; recite the eight fallacies | <a href="#ds.sec.ds-ch1.notes" data-focus="t-design-goal-2-distribution-transparency">transparency</a>, <a href="#ds.sec.ds-ch1.notes" data-focus="t-a-centralized-service-as-a-queue">queueing</a> |
| 2 | Classify styles and architectures; build a Chord finger table; contrast structured and unstructured peer-to-peer | <a href="#ds.sec.ds-ch2.notes" data-focus="t-structured-peer-to-peer">structured P2P</a> |
| 3 | Compare server models; virtual machines vs containers; weak vs strong mobility and the four paradigms | <a href="#ds.sec.ds-ch3.notes" data-focus="t-virtualization">virtualization</a> |
| 4 | Trace the RPC steps; at-least-once vs at-most-once; persistent vs transient; gossip and rumor spreading | <a href="#ds.sec.ds-ch4.notes" data-focus="t-the-ten-steps">RPC steps</a>, <a href="#ds.sec.ds-ch4.notes" data-focus="t-gossip-based-dissemination-epidemic-protocols">gossip</a> |
| 5a | NTP offset and delay; Berkeley; **vector clocks**; totally ordered and causal multicast | <a href="#ds.sec.ds-ch5a.notes" data-focus="t-ntp-and-cristian-s-idea">NTP</a>, <a href="#ds.sec.ds-ch5a.notes" data-focus="t-causally-ordered-multicast">causal multicast</a> |
| 5b | Compare the four mutual-exclusion algorithms; trace **bully** and **ring** elections; Raft's election; gossip aggregation | <a href="#ds.sec.ds-ch5b.notes" data-focus="t-comparison">comparison</a>, <a href="#ds.sec.ds-ch5b.notes" data-focus="t-the-bully-algorithm-garcia-molina">bully</a> |
| 5, Part 3 | Event matching; positioning with landmarks; Vivaldi | below |
| 6 | Flat naming (forwarding pointers, home-based); **iterative vs recursive** resolution; DNS records and caching | <a href="#ds.sec.ds-ch6.notes" data-focus="t-iterative-vs-recursive-resolution">resolution</a> |
| 7 | Sequential, causal and linearizable schedules; the **client-centric** guarantees; **quorums** | <a href="#ds.sec.ds-ch7.notes" data-focus="t-the-four-guarantees">client-centric</a>, <a href="#ds.sec.ds-ch7.notes" data-focus="t-replicated-write-protocols">quorums</a> |
| 8 | **Failure models**; group sizes $k + 1$, $2k + 1$, $3k + 1$; Raft and Paxos; RPC failure classes; two-phase commit (2PC) recovery tables | <a href="#ds.sec.ds-ch8.notes" data-focus="t-failure-models">failure models</a>, <a href="#ds.sec.ds-ch8.notes" data-focus="t-how-many-replicas">group sizes</a> |
| 9 | Signatures; **Diffie–Hellman** by hand and the man in the middle; **the reflection attack**; Needham–Schroeder; TLS; access control lists vs capabilities | <a href="#ds.sec.ds-ch9.notes" data-focus="t-key-management-diffie-hellman">Diffie–Hellman</a>, <a href="#ds.sec.ds-ch9.notes" data-focus="t-the-optimized-protocol-and-the-reflection-attack">reflection</a> |
| Labs | CP0's Compose stack and what kill, pause and disconnect simulate; CP1's line protocol; CP2's REST and concurrency; CP3–CP5 as Questions 3 and 5 | <a href="#ds.sec.ds-mid.notes">midterm review</a> |

**Hand calculations to have on your sheet:**

| What | Formula or method |
|---|---|
| Availability, queueing | $A = \frac{MTTF}{MTTF + MTTR}$; $U = \lambda S$, $R = \frac{S}{1-U}$ |
| NTP | $\theta = \frac{(T_2 - T_1) + (T_3 - T_4)}{2}$, $\delta = \frac{(T_4 - T_1) - (T_3 - T_2)}{2}$ |
| Lamport, vector clocks | $C = \max(C, ts) + 1$; vector: element-wise max, then bump your own entry |
| Mutual exclusion messages | centralized 3; Ricart & Agrawala $2(N-1)$; Lamport $3(N-1)$ |
| Chord | finger $i$ = $\text{succ}(p + 2^{i-1})$; forward to the farthest finger not past $k$ |
| Multicast | link stress = copies on one link; stretch = overlay cost ÷ direct cost |
| Quorums | $N_R + N_W > N$ and $N_W > N/2$ |
| Group sizes | crash $k + 1$; arbitrary with voting $2k + 1$; agreement among members $3k + 1$ |
| Diffie–Hellman | public $p, g$; send $g^x \bmod p$ and $g^y \bmod p$; key $g^{xy} \bmod p$ |
| Positioning | $d + 1$ landmarks in $d$ dimensions; GPS needs 4 (x, y, z and the receiver's clock offset) |

## Chapter 5 Part 3: event matching and location systems

The third Chapter 5 lecture (slides CS450-Ch05-Part3.pdf, posted Mon 11/2; its recording in the Chapter 5 module is marked "at the end") covered the chapter's last two sections: matching published events to subscriptions, and working out where a node is. Nothing else in this companion teaches them.

**Builds on:** publish–subscribe from <a href="#ds.sec.ds-ch2.notes" data-focus="t-publish-subscribe-and-coordination-models">Chapter 2</a>, gossip-built overlays from <a href="#ds.sec.ds-ch5b.notes" data-focus="t-overlay-construction">Chapter 5b</a>, and GPS from <a href="#ds.sec.ds-ch5a.notes" data-focus="t-gps-positioning-is-timing">Chapter 5a</a>. **Leads to:** attribute-based naming in Chapter 6, and public-key encryption in Chapter 9.

### Distributed event matching

A process states which events interest it in a **subscription** $S$; another **publishes** a **notification** $N$. The system must decide whether $S$ matches $N$. Deciding it is easy; the hard part is doing it at scale.

The general approach: map each subscription to a set of servers, $\textit{sub2node}(S)$, and each notification to a set, $\textit{not2node}(N)$, so that the two sets always **share a server**. That server does the matching.

| Scheme | How the sets are chosen | Verdict |
|---|---|---|
| Centralized | one server for everything | simple; doesn't scale |
| **Topic-based** | each subscription and notification carries one topic; each topic has one server, its **rendezvous node** (a server may handle several topics) | simple, like hashing a key to a node |
| **Content-based** | subscriptions are conditions on attributes: a range ("1 ≤ x < 10"), containment ("x ∈ {red, blue}"), or a prefix or suffix (a web address starting with "https") | hard: no single key to hash |

**Selective notification routing.** Brokers route content-based notifications by remembering where subscriptions came from:

1. Broadcast each subscription to all nodes.
2. Each broker builds a table of (subject, destination) pairs: for each outgoing interface, the filter that subscribers behind it asked for.
3. Attach the destination information to each notification and forward it only along interfaces whose filter it matches, toward the relevant rendezvous nodes. Routers use the same information for their routing tables.

**Gossiping: Sub-2-Sub.** Model each event as values of $N$ attributes $a_1, \ldots, a_N$ (numbers). A subscription such as $\langle a_1 \to 3.0,\ a_4 \to [0.0, 0.5) \rangle$ says $a_1$ must be 3.0 and $a_4$ must lie in $[0, 0.5)$, and the others don't matter. So each subscription is a **region of an $N$-dimensional space**. Subscribers gossip to find others whose regions overlap theirs and form a **cluster per shared interest**. A notification then only has to reach the right cluster. This gives **two overlay layers**: a random peer-sampling layer for discovery underneath, and the interest clusters on top. It's the lower and upper lists of Chapter 5b's overlay construction.

**Secure publish–subscribe** runs into three dilemmas:

- **Referential decoupling** means publisher and subscriber don't know each other, so they can't set up a secure channel.
- Not knowing where a message came from is an **integrity** problem.
- A **trusted broker** may be impossible to find for sensitive data, but without one, who does the matching? A routing problem.

The slides' answer is to **match on encrypted data**. With **PEKS** (public-key encryption with keyword search), the stored message is $m^* = [\,PK(m) \mid PEKS(PK, KW_1) \mid \cdots \mid PEKS(PK, KW_n)\,]$: the message encrypted with a public key, plus each of its $n$ keywords encrypted too. A subscriber gets the matching secret key, and a **trapdoor** $T_W$ is generated for each keyword $W$. $T_W(m^*)$ is true exactly when $W$ is one of the message's keywords, so a server holding the trapdoors can match without decrypting the message or its keywords. (How trapdoors are built is beyond the course; the slides say so.)

### Location systems

Large systems often need a sense of **distance** between nodes, for example to pick a nearby replica. That starts with a node's position.

**Positioning with landmarks.** In $d$ dimensions a node needs **$d + 1$ landmarks** with known positions. It measures its distance to each and solves the equations: in 2D, three equations in two unknowns $(x_P, y_P)$.

**GPS** is the same idea with satellites as the landmarks, and the measured signal delay standing in for distance. The satellites' clocks are accurate and synchronized, but the receiver's isn't, so its clock offset $\Delta_r$ is a fourth unknown: **4 satellites, 4 equations, 4 unknowns** $(x, y, z, \Delta_r)$.

**WiFi-based location.** Given a database of access points with coordinates and an estimate of the distance to each, **three** detected access points give your position. The database comes from **war driving**: drive around with a WiFi device and a GPS receiver, recording which access points you see where. An access point detected at $N$ known locations $\vec x_1, \ldots, \vec x_N$ is placed at their **centroid**, $\frac{1}{N}\sum_i \vec x_i$. The problems: each GPS reading has limited accuracy, an access point's range isn't uniform, and $N$ may be small.

**Logical positioning.** Use latency as distance. The trouble is that latencies fluctuate and needn't be consistent with *any* geometry. The slides' 1D example measures $P$–$Q$ = 1.0, $Q$–$R$ = 2.0 and $P$–$R$ = 2.8. On a line, $P$–$R$ would have to be 3.0 or 1.0, so no placement fits all three. So you **minimize the error** instead:

- $N$ landmark nodes $L_1, \ldots, L_N$ measure their pairwise latencies $\tilde d(L_i, L_j)$. A central node places them to minimize $\sum_{i}\sum_{j > i} \left(\frac{\tilde d(L_i, L_j) - \hat d(L_i, L_j)}{\tilde d(L_i, L_j)}\right)^2$, where $\hat d$ is the distance in the computed coordinates. Dividing by $\tilde d$ makes the error **relative**: 10 ms off on a 300 ms link is fine, 10 ms off on a 20 ms link is not.
- Any other node $P$ measures its latency to the $N$ landmarks and places itself the same way, in $m < N$ dimensions. In practice $m$ = 6 or 7 gets latency estimates within a factor of 2. The slides' note explains why more dimensions than a map: latency doesn't follow geography (two servers in one city can be 40 ms apart if their traffic leaves town to a peering point and comes back), and a node on a slow access link is far from everyone, which no flat map can show.

**Vivaldi** drops the landmarks and the central node. Picture every pair of nodes joined by a spring whose rest length is their measured latency. Node $P_i$ repeatedly:

1. measures its latency $\tilde d(P_i, P_j)$ to some node $P_j$ and receives $P_j$'s coordinates $\vec x_j$;
2. computes the error $e = \tilde d(P_i, P_j) - \hat d(P_i, P_j)$ (measured minus current distance);
3. computes the direction $\vec u = u(\vec x_i - \vec x_j)$, the unit vector from $P_j$ toward $P_i$;
4. computes the force $\vec F_{ij} = e \cdot \vec u$;
5. moves a small step along the force: $\vec x_i \leftarrow \vec x_i + \delta \cdot \vec F_{ij}$.

Everyone does this at once and the mesh relaxes. No node is special.

:::warn Vivaldi's step 5 on the slides
The slide "Logical Positioning: Vivaldi" (checked 12/5) writes step 5 as $\vec x_i \leftarrow \vec x_i + \delta \cdot \vec u$. The force the slide defines is $\vec F_{ij} = e \cdot \vec u$, and moving along it is $\delta \cdot \vec F_{ij} = \delta\, e\, \vec u$. With $\delta \cdot \vec u$ alone, a node always moves *away* from $P_j$, even when it's already too far ($e < 0$), and by the same amount however big the error is. When the node is too close ($e > 0$) both versions move it the same way, which makes the slip easy to miss. Use $\delta \cdot \vec F_{ij}$; if a question uses the slide's formula, say which one you're applying.
:::

:::check Part 3 by hand
(1) A broker has two outgoing interfaces: toward node 3 with filter $a \in [0, 3]$, toward node 4 with filter $a \in [2, 5]$. Where do notifications with $a$ = 2.5, 4 and 7 go? (2) An access point was seen during war driving at (0, 0), (4, 0) and (2, 6). Where is it placed? (3) Why does a GPS receiver need four satellites for a 3D fix? (4) One Vivaldi step in 1D: $x_i = 0$, $x_j = 10$, measured latency 6, $\delta = 0.5$. Where does $P_i$ move, with the force and with the slide's $\delta \cdot u$?
+++
(1) 2.5 matches both filters: nodes 3 and 4. 4 matches only $[2, 5]$: node 4. 7 matches neither, so it isn't forwarded on either interface.
(2) The centroid: $\left(\frac{0 + 4 + 2}{3}, \frac{0 + 0 + 6}{3}\right) = (2, 2)$.
(3) Four unknowns: $x$, $y$, $z$ and the receiver's clock offset. The satellites' clocks are synchronized; the receiver's isn't.
(4) $\hat d = 10$, so $e = 6 - 10 = -4$ (too far). $\vec u = u(0 - 10) = -1$. $F = e \cdot u = 4$, so $x_i \leftarrow 0 + 0.5 \times 4 = 2$: $P_i$ moves **toward** $P_j$, and the distance becomes 8, closer to 6. With $\delta \cdot u$: $x_i \leftarrow 0 + 0.5 \times (-1) = -0.5$, **away** from $P_j$, and the error grows to 4.5. That is the slide's problem.
:::

## Your four sides of notes

The midterm allowed the same two sheets for Chapters 1–5a alone. The final allows the same two sheets for everything, so your midterm sheets have to shrink to about one side. A layout:

| Side | Contents |
|---|---|
| **1** | Chapters 1–4, condensed from your midterm sheets: transparency types, the fallacies, availability and queueing, the coupling table, the Chord rule, the code-mobility table, RPC steps and failure classes, stretch and link stress, gossip |
| **2** | Chapter 5: NTP and Berkeley, Lamport and vector rules, the mutual-exclusion comparison table, Ricart & Agrawala's receive rule with the tiebreak, bully, ring and Raft elections, and Part 3 in five lines |
| **3** | Chapters 6–7: closure, mount point vs mounting point, iterative vs recursive, DNS records; one example schedule for each consistency model; the four client-centric guarantees; quorum rules |
| **4** | Chapters 8–9: failure models, group sizes, Raft vs Paxos, CAP, the two-phase commit (2PC) state machines and the "ask another participant" table; the key table (which key does what), Diffie–Hellman, the reflection attack, Needham–Schroeder, Kerberos messages 6–7 with the authenticator, TLS |

On the Reference tab, the **"Final (whole course)"** preset now includes this page's sheet, which has the practice exam's patterns and Part 3.

**What not to spend space on:** lab code, history, anything you can rederive in a minute (like $2(N-1)$), and the book's long examples. Write the rule and one tiny example.

## The plan, Saturday to Wednesday

The right column is the [Math 270 final review's](#st.sec.st-fin.notes) plan, so the two don't collide. Times are rough; the order matters more.

| Day | CS 450 | Math 270 (its own plan) |
|---|---|---|
| **Sat 12/5** (~2.5 h) | **The practice exam**, timed (110 min), with only your midterm sheets. Then check it against this page and list what you missed | Week 10 |
| **Sun 12/6** (~2 h) | **Quiz 9** (Chapter 9), due 11:59 pm. Then this page's Chapter 5 Part 3 section, and the chapter sections behind Saturday's misses | Week 9; post Homework 10 |
| **Mon 12/7** (session + ~2 h) | **Practice-exam review** in the Monday session: bring your questions, and note anywhere his answers differ from this page. Evening: the checklist above; draft sides 1–2 | Weeks 1–7; course-evaluation extra credit |
| **Tue 12/8** (~3 h) | Morning: **the mock final below**, timed. Then office hours (student success day) for anything still unclear. Draft sides 3–4 | The Math mock final; Math sides 3–4 |
| **Wed 12/9** | Morning: this page's cards once, then your sheets. Nothing new. **Final 11:30–1:20, B262.** Course-evaluation bonus due 11:59 pm | Evening: Math pitfalls and sheets |

The trade-off: Tuesday holds both mock finals. If that's too much, take the CS mock on Monday evening and do the checklist on Tuesday morning.

## Mock final

In the practice exam's format, but on what it leaves out: ten multiple-choice questions (2 points each; more than one option may be correct; a wrong tick costs 1) and five written problems. Set a timer for **110 minutes** and use only your draft sheets. Solutions are folded; the numeric parts are also on the Practice tab.

:::example Part 1. Multiple choice (20 points)
**(a)** A proxy spreads requests over three identical replicas behind one name. Which transparencies does that give clients? ☐ location ☐ replication ☐ concurrency ☐ failure, without anything else added

**(b)** Under at-least-once semantics, which requests are safe to retry? ☐ GET x ☐ PUT x = 5 ☐ "add 5 to x" ☐ DELETE x

**(c)** $VC(a) = (2, 1, 0)$ and $VC(b) = (1, 2, 0)$. ☐ $a \to b$ ☐ $b \to a$ ☐ $a \parallel b$ ☐ $a$ and $b$ must have equal Lamport timestamps

**(d)** Bully algorithm, processes 1–8. Coordinator 8 crashes and process 3 notices first. Who becomes coordinator? ☐ 3 ☐ 4 ☐ 7 ☐ 8

**(e)** $N = 9$ replicas. Which $(N_R, N_W)$ prevent both read–write and write–write conflicts? ☐ (5, 5) ☐ (2, 8) ☐ (4, 5) ☐ (1, 9)

**(f)** You post a comment and reload, and the reload, served by another replica, doesn't show it. Which guarantee failed? ☐ monotonic reads ☐ monotonic writes ☐ read your writes ☐ writes follow reads

**(g)** A group must mask 2 members that may return arbitrary wrong values, with the client voting on the replies. Smallest group? ☐ 3 ☐ 4 ☐ 5 ☐ 7

**(h)** Diffie–Hellman with $p = 23$, $g = 5$; Alice picks $x = 6$, Bob $y = 15$. Their shared key? ☐ 2 ☐ 8 ☐ 19 ☐ 4

**(i)** Which subscriptions need content-based rather than topic-based matching? ☐ everything tagged "weather" ☐ temperature between 20 and 30 ☐ URLs starting with "https" ☐ the topic "stocks/apple"

**(j)** A GPS receiver needs four satellites for a 3D fix because the unknowns are: ☐ x, y, z and the receiver's clock offset ☐ x, y, z and the satellites' clock offset ☐ x, y, z and the signal speed ☐ only x, y, z (the fourth is a spare)
+++
**(a)** Location and replication: one name hides where and how many. Not concurrency (that's about sharing a resource safely), and not failure unless the proxy detects a dead replica and retries elsewhere (<a href="#ds.sec.ds-ch1.notes" data-focus="t-design-goal-2-distribution-transparency">Chapter 1</a>).
**(b)** GET, PUT x = 5 and DELETE: they're idempotent, so running one twice leaves the same result. "Add 5" twice adds 10.
**(c)** $a \parallel b$ only. Neither vector is $\le$ the other. Lamport timestamps of concurrent events can be anything.
**(d)** 7. Process 3 sends ELECTION to 4–8; 4, 5, 6 and 7 answer and run their own elections; only 7 gets no answer from above, so it wins and sends COORDINATOR.
**(e)** (5, 5), (2, 8) and (1, 9). (4, 5) fails $N_R + N_W > N$: $9 \not> 9$. (1, 9) is read-one, write-all.
**(f)** Read your writes.
**(g)** 5, which is $2k + 1$: the 3 correct replies outvote the 2 wrong ones. 7, which is $3k + 1$, is what the members need to *agree among themselves*.
**(h)** 2. Alice sends $5^6 \bmod 23 = 8$, Bob sends $5^{15} \bmod 23 = 19$; then $19^6 \bmod 23 = 8^{15} \bmod 23 = 2$. (Shortcut: $19 \equiv -4$, and $(-4)^6 = 4096 = 178 \cdot 23 + 2$.)
**(i)** The range and the prefix. A tag or a topic is a single key that can be hashed to a rendezvous node.
**(j)** x, y, z and the receiver's clock offset. The satellites' clocks are accurate and synchronized.
:::

:::example Q2. Threads and queues (Chapters 1, 3)
Each request needs 10 ms of CPU, and half the requests also wait 40 ms for a reply from a remote service. (a) A single-threaded server: maximum requests per second? (b) A multithreaded server with enough threads on one CPU: maximum? (c) At 50 requests/s on the multithreaded server, the CPU utilization and the average time a request spends waiting for and using the CPU? (d) Connect this to practice-exam Question 2.
+++
(a) The average request ties up the single thread for $10 + 0.5 \times 40 = 30$ ms, so $1000/30 \approx 33$ requests/s.
(b) While one thread waits, others compute, so only the CPU limits it: $1000/10 = 100$ requests/s.
(c) $U = \lambda S = 50 \times 0.010 = 0.5$. Time at the CPU, including the queue: $R = \frac{S}{1-U} = \frac{10}{0.5} = 20$ ms. Add the average remote wait of $0.5 \times 40 = 20$ ms: about 40 ms per request.
(d) The single-threaded server is CPU-idle two thirds of the time ($20/30$ of each request is waiting), just like practice Question 2's machines under 30%. Threads turn the waiting into overlap. More machines don't help if each still blocks on every remote call.
:::

:::example Q3. Elections (Chapter 5b)
Processes 1–8; coordinator 8 crashes and process 5 notices. (a) Trace the bully election: who sends ELECTION to whom, who answers OK, who wins and announces? (b) Count the messages, if a process that's already holding an election doesn't start another. (c) Then 8 recovers. What happens? (d) The same crash with the ring algorithm on the ring 1 → 2 → … → 8 → 1, started by 5: what list comes back to 5, and what is announced?
+++
(a) 5 sends ELECTION to 6, 7, 8. 6 and 7 answer OK (8 is dead). 6 sends ELECTION to 7 and 8; 7 answers OK. 7 sends ELECTION to 8, gets no answer, wins, and sends COORDINATOR to everyone.
(b) ELECTION: 3 (from 5) + 2 (from 6) + 1 (from 7) = 6. OK: 2 (to 5) + 1 (to 6) = 3. COORDINATOR: 6, one to each live process 1–6. Total **15** (16 if you count the COORDINATOR sent to the dead 8).
(c) 8 holds an election. Nobody is higher, so it wins at once and sends COORDINATOR to all: it "bullies" 7 out.
(d) The list grows as it travels, skipping the dead 8: [5] → [5, 6] → [5, 6, 7] → [5, 6, 7, 1] → … → back at 5 as [5, 6, 7, 1, 2, 3, 4]. 5 sees its own ID, picks the highest, and circulates COORDINATOR(7) once around the ring.
:::

:::example Q4. Quorums and a partition (Chapters 7, 8)
Five replicas A–E, with $N_R = 2$ and $N_W = 4$. (a) Do these values prevent both kinds of conflict? (b) A write of version 7 reached A, B, C and D, but not E. A client reads from D and E. What does it return, and why is that guaranteed? (c) A partition splits {A, B, C} from {D, E}. Which side can read, and which can write? (d) Which CAP choice is this? How would you set $N_R$ and $N_W$ so that the three-replica side can keep writing?
+++
(a) Yes: $2 + 4 = 6 > 5$ (read–write) and $4 > 2.5$ (write–write).
(b) D has version 7 and E has 6, so it returns version 7, the highest. Any 2 replicas must include one of the 4 that took the last write, since $2 + 4 > 5$.
(c) Reads need 2 replicas: both sides can read, and each side still has a replica with version 7. Writes need 4: **neither** side can write.
(d) It gives up availability (writes) to stay consistent: in CAP terms it chooses consistency during the partition. Use $N_W = 3$ (still $> 2.5$) and $N_R = 3$ (so $3 + 3 > 5$). Then {A, B, C} can read and write, and {D, E} can do neither, which is the usual majority choice.
:::

:::example Q5. Chord and resolution (Chapter 6)
Ring with $m = 5$ and nodes 2, 7, 13, 19, 24, 29. (a) Finger tables of nodes 2 and 19. (b) Route lookup(27)@2. (c) Which nodes store keys 31 and 0? (d) Node 26 joins. Which keys move, and from which node? (e) In one sentence each: who does the work in iterative and in recursive name resolution, and which lets intermediate servers cache?
+++
(a) $FT_2 = \text{succ}(3, 4, 6, 10, 18) = \{7, 7, 7, 13, 19\}$. $FT_{19} = \text{succ}(20, 21, 23, 27, 3) = \{24, 24, 24, 29, 7\}$ (since $19 + 16 = 35 \equiv 3$).
(b) **2 → 19 → 24 → 29.** At 2: 27 isn't in $(2, 7]$; the farthest finger not past 27 is 19. At 19: 27 isn't in $(19, 24]$; 29 and 7 are past 27, so go to 24. At 24: $27 \in (24, 29]$, so 29 holds it.
(c) Both 31 and 0 are stored at **2**: no node is $\ge 31$, so the successor wraps around.
(d) Node 29 held $(24, 29]$. Node 26 takes $(24, 26]$, keys **25 and 26**, from **29**. No other node changes.
(e) Iterative: the client's resolver asks each server in turn and follows referrals. Recursive: each server asks the next on the client's behalf, so every server on the path sees, and can cache, the answers below it (<a href="#ds.sec.ds-ch6.notes" data-focus="t-iterative-vs-recursive-resolution">Chapter 6</a>).
:::

:::example Q6. Breaking an authentication protocol (Chapter 9)
Alice and Bob share $K_{A,B}$ and use the "optimized" protocol: Alice → Bob: $A, R_A$; Bob → Alice: $R_B, K_{A,B}(R_A)$; Alice → Bob: $K_{A,B}(R_B)$. (a) Show how Chuck, who doesn't know $K_{A,B}$, convinces Bob he is Alice. (b) Why doesn't this work against the five-message protocol? (c) Diffie–Hellman with $p = 11$, $g = 2$, $x = 4$, $y = 7$: what is sent, and what is the key? (d) How does a man in the middle defeat plain Diffie–Hellman, and what stops him?
+++
(a) **Session 1:** Chuck → Bob: $A, R_C$. Bob → Chuck: $R_B, K_{A,B}(R_C)$. Chuck can't answer $R_B$ yet. **Session 2:** Chuck → Bob: $A, R_B$. Bob → Chuck: $R_{B2}, K_{A,B}(R_B)$. Chuck drops session 2 and sends $K_{A,B}(R_B)$ in session 1. Bob accepts him as Alice. This is the **reflection attack**: Bob encrypted his own challenge for Chuck.
(b) In the five-message protocol Bob encrypts nothing until the initiator has answered *his* challenge, so there's no way to get $K_{A,B}(R_B)$ out of Bob.
(c) Alice sends $2^4 \bmod 11 = 5$; Bob sends $2^7 \bmod 11 = 128 - 121 = 7$. Key: $7^4 \bmod 11 = 5^7 \bmod 11 = 3$. (Check: $7^2 = 49 \equiv 5$, $5^2 = 25 \equiv 3$.)
(d) Chuck runs Diffie–Hellman separately with each of them, sending his own $g^z$ to both, then decrypts and re-encrypts everything in between. Plain Diffie–Hellman gives confidentiality but not **authentication**. The fix is to sign the Diffie–Hellman values with a key certified by a certification authority, as TLS does (<a href="#ds.sec.ds-ch9.notes" data-focus="t-what-diffie-hellman-doesn-t-give-you">Chapter 9</a>).
:::

**Scoring yourself:** count a written part right only if the reasoning is there. The instructions promise partial credit for shown reasoning, so on the real exam write the rule you're applying before the answer.

## The last 30 minutes before the exam

Not for learning, just loading the patterns:

- **Multiple choice:** tick only what you can defend; look for a second right answer.
- **Lamport + Ricart & Agrawala:** $\max + 1$ on receive; compare requests by timestamp, then process ID; the deferred reply is the release.
- **Naming:** mount point is yours, mounting point is theirs; the reference holds protocol, server and path; the server's name needs DNS.
- **Two-phase commit (2PC):** log before you send; READY can't decide alone; ask another participant, or block.
- **Kerberos:** the encrypted timestamp $K_{A,TGS}(t)$ stops replays, and it assumes synchronized clocks.
- **Chord:** farthest finger not past $k$.

:::pitfalls
- **Comparing clock values at arrival instead of the requests' timestamps** in Ricart & Agrawala. $a_3$ = 5 is not $P_1$'s request time; 4 is.
- **Forgetting the tiebreak.** Equal Lamport timestamps are normal; the process ID decides.
- **Adding a RELEASE message to Ricart & Agrawala.** That's Lamport's algorithm; here the deferred REPLY is the release.
- **Mixing up mount point and mounting point.** Mount point = your directory holding the reference; mounting point = the directory in the foreign name space.
- **Saying the browser contacts B.** In the naming question, only A talks to B; the browser never learns B exists.
- **Letting a READY participant abort on a timeout.** Only INIT may abort on its own; READY must find out the decision.
- **Sending the decision before logging it** in two-phase commit.
- **Calling the Kerberos ticket the replay protection.** The ticket can be copied; the encrypted timestamp is what's checked.
- **Using the book's 73/47 for every stretch question.** Recompute the path for the nodes asked.
- **Ticking the sender's secret key for confidentiality.** That's a signature: anyone with the public key can read it.
- **Treating "serially consistent" as a real model.** It means sequential here; serializability is about transactions.
- **Vivaldi with $\delta \cdot u$.** Move along the force, $\delta\, e\, \vec u$.
- **Exactly-once RPC.** Not achievable in general; it's at-least-once with idempotent operations, or at-most-once.
:::

:::connect
- **Chapter 5a → Questions 3 and 6:** Lamport clocks order the mutual-exclusion requests; synchronized clocks make Kerberos timestamps meaningful.
- **Chapter 5b → Question 3 → Lab 2 CP4:** Ricart & Agrawala is the per-key lock; LOCK and GRANT are REQUEST and REPLY.
- **Chapter 2 → Chapter 6 → Question 4:** NFS's remote access model becomes mounting, a mount point that holds a reference into another name space.
- **Chapter 8 → Question 5 → Lab 2 CP5:** the two state machines and the termination table, in code with a durable log.
- **Chapter 9 → Question 6 and Question 1(j):** which key gives confidentiality and which authentication; tickets plus authenticators.
- **Chapter 2's coupling table → Part 3:** event matching is how publish–subscribe gets its referential decoupling at scale, and why that decoupling makes security hard.
- **Chapter 5a's GPS → Part 3's location systems:** positioning is timing; the receiver's clock is the fourth unknown.
:::

:::sheet
**Format.** 10 multiple-choice questions × 2 points (more than one may be right; −1 per wrong tick, floor 0) + 5 written problems; 100 points, 110 min. Practice exam: processes and threads; Lamport + Ricart & Agrawala; naming through DNS, a web server and NFS; two-phase commit; Kerberos.

**Code mobility** (slide 57): client–server (code and execution at the server) · remote evaluation (client's code runs at the server) · code on demand (server's code runs at the client: applets, JavaScript) · mobile agents (code and execution state move).

**Coupling:** referential + temporal = direct; referential only = mailbox (email); temporal only = event-based (UDP broadcast); neither = shared data space.

**Ricart & Agrawala trace:** clocks $\max(C, ts) + 1$; request = (timestamp, process ID); receiver not interested → reply; in the critical section → defer; also wants → lower pair wins. Enter with $N - 1$ replies; the deferred reply is the release; $2(N-1)$ messages. Replying early → two processes inside.

**Naming walk:** host name via DNS → web server maps the URL path under its document root (the closure) → a mount point holds protocol://server/path → server name via DNS again → the foreign server resolves the rest in its own name space. Mount point = yours, mounting point = theirs. Rename on the server → change the mount, not the URL.

**Two-phase commit (2PC):** VOTE_REQUEST → VOTE_COMMIT/VOTE_ABORT → coordinator logs, then GLOBAL_COMMIT/ABORT (→ ack). READY can't decide alone: ask another participant (COMMIT → commit; ABORT or INIT → abort; READY → ask the next; all READY → block).

**Kerberos replay:** message 6 carries $K_{A,TGS}(t)$; the ticket granting service (TGS) opens the ticket with $K_{AS,TGS}$, decrypts $t$, accepts only if $t$ is within the window of its clock, and caches seen authenticators. Assumes synchronized clocks: NTP, Berkeley, GPS. Nonces (Needham–Schroeder) avoid that.

**Stretch** = overlay cost ÷ best direct cost (practice D→A: 75/49; the book's B→C: 73/47).

**Part 3.** Matching: sub2node(S) ∩ not2node(N) ≠ ∅; topic-based → rendezvous node per topic; content-based (ranges, sets, prefixes) is hard; selective routing: broadcast subscriptions, filter per interface. Sub-2-Sub: subscriptions are regions of attribute space; gossip clusters overlapping interests (two overlay layers). Secure pub-sub: PEKS keywords + trapdoor $T_W(m^*)$. Positioning: $d + 1$ landmarks; GPS 4 unknowns $(x, y, z, \Delta_r)$; WiFi: 3 access points, war driving, centroid. Logical: minimize $\sum\left(\frac{\tilde d - \hat d}{\tilde d}\right)^2$; $m$ = 6–7. Vivaldi: $e = \tilde d - \hat d$, $\vec u = u(\vec x_i - \vec x_j)$, $\vec x_i \leftarrow \vec x_i + \delta\, e\, \vec u$ (the slide writes $\delta \vec u$).
:::

```cards
- id: fin-when
  q: When, where and what's allowed on the CS 450 final?
  a: "Wed 12/9, 11:30–1:20, B262. Two letter-size sheets, both sides, handwritten or printed. No devices of any kind. Whole course, same shape as the midterm."
  tag: fact
- id: fin-mc
  q: How is the multiple choice scored?
  a: "2 points each; more than one option may be correct; −1 per wrong tick; a question can't go below 0. Tick only what you can justify."
  tag: fact
- id: fin-mob
  q: The four paradigms for code mobility?
  a: "Client–server (nothing moves), remote evaluation (client's code runs at the server), code on demand (server's code runs at the client), mobile agents (code and execution state move)."
  tag: compare
- id: fin-couple
  q: Temporally decoupled but referentially coupled?
  a: "The mailbox model, e.g. email: you name the recipient, who can read it later."
  tag: concept
- id: fin-ra-tie
  q: In Ricart & Agrawala, two requests both carry Lamport time 4. Who wins?
  a: "The lower process ID: requests are compared as (timestamp, ID) pairs. Compare the requests' timestamps, not the clocks at arrival."
  tag: trap
- id: fin-ra-release
  q: Why does Ricart & Agrawala need no RELEASE message?
  a: "A process enters only with a REPLY from every other process. The holder defers its REPLY until it leaves, so sending the deferred REPLY is the release. 2(N − 1) messages per entry."
  tag: concept
- id: fin-mount
  q: Mount point vs mounting point, and what the mount reference holds?
  a: "Mount point: your directory that stores the reference. Mounting point: the directory in the foreign name space. The reference holds the access protocol, the server's name and the path, e.g. nfs://fsB.cs450.edu/export/docs."
  tag: compare
- id: fin-2pc-ready
  q: The coordinator crashes; a participant is READY. What can it do?
  a: "Not decide alone. Wait for the coordinator, or ask another participant: COMMIT → commit, ABORT or INIT → abort, READY → ask another; all READY → block."
  tag: algorithm
- id: fin-kerb
  q: Where does Kerberos stop replays, and what does that assume?
  a: "The authenticator K_A,TGS(t) in message 6: the ticket granting service accepts only a timestamp within its window and remembers recent ones. It assumes synchronized clocks (NTP, Berkeley, GPS)."
  tag: concept
- id: fin-stretch
  q: How do you compute stretch?
  a: "Overlay path cost ÷ best direct path cost between the same two hosts. Practice exam D→A: 75/49."
  tag: formula
- id: fin-conf
  q: Which keys keep a message confidential to the receiver?
  a: "The receiver's public key, or a symmetric key only the two of them share. The sender's secret key gives a signature, not secrecy."
  tag: trap
- id: fin-match
  q: Topic-based vs content-based matching?
  a: "Topic-based: one topic → one rendezvous node, like hashing a key. Content-based: conditions on attribute values (ranges, sets, prefixes), with no single key to hash, so it's hard to scale."
  tag: compare
- id: fin-gps
  q: Why does GPS need four satellites?
  a: "Four unknowns: x, y, z and the receiver's clock offset. In general, d + 1 landmarks for d dimensions."
  tag: concept
- id: fin-vivaldi
  q: One Vivaldi step?
  a: "Measure latency to P_j, error e = measured − current distance, direction u from P_j toward P_i, force F = e·u, move x_i ← x_i + δ·F. (The slide writes δ·u, which ignores the error's size and sign.)"
  tag: algorithm
- id: fin-peks
  q: How can a broker match encrypted publications?
  a: "PEKS: the message is stored with each keyword encrypted under a public key; a subscriber gives the broker a trapdoor T_W, and T_W(m*) is true exactly when W is one of the keywords."
  tag: concept
```

```practice
- type: mc
  id: fin-p1a
  level: 1
  q: |-
    Practice 1(a): a web form's validation code is downloaded from the server and runs in the browser. Which paradigm?
  choices: ["Client–server", "Code on demand", "Remote evaluation", "Mobile agents"]
  answer: 1
  solution: |-
    The code starts at the server and runs at the client: code on demand (Chapter 3 slides, slide 57).
- type: mc
  id: fin-p1b
  level: 1
  q: |-
    Practice 1(b): which is temporally decoupled but referentially coupled?
  choices: ["A public post on a social network", "A private email to a friend", "A UDP broadcast", "A call to an NTP time server"]
  answer: 1
  solution: |-
    You name the recipient (referentially coupled), who reads it later (temporally decoupled): the mailbox model.
- type: free
  id: fin-p1c
  level: 1
  q: |-
    Practice 1(c): which are reasons to use threads in a distributed system: avoiding needless blocking, easier debugging, exploiting parallelism, more storage?
  answer: |-
    Avoiding needless blocking and exploiting parallelism.
  solution: |-
    Threads make debugging harder, and they add no storage.
- type: free
  id: fin-p1d
  level: 2
  q: |-
    Practice 1(d): which distinguish remote from local procedure calls? (1) different data representations, (2) pointers are meaningless remotely, (3) no stack at the callee, (4) a remote call fails only if the function fails.
  answer: |-
    (1) and (2).
  solution: |-
    The server stub makes an ordinary local call, on its own stack. Remote calls also fail through lost messages and crashes.
- type: mc
  id: fin-p1e
  level: 1
  q: |-
    Practice 1(e): which clocks can detect that two events are concurrent?
  choices: ["Lamport clocks", "Vector clocks", "NTP-synchronized physical clocks", "Lamport clocks with a process-ID tiebreak"]
  answer: 1
  solution: |-
    Only vector clocks: $a \parallel b$ when neither vector is $\le$ the other.
- type: mc
  id: fin-p1f
  level: 2
  q: |-
    Practice 1(f): book ring ($m = 5$; nodes 1, 4, 9, 11, 14, 18, 20, 21, 28). Route lookup(7)@11.
  choices: ["11 → 10 → 9", "11 → 14 → 18 → 20 → 21 → 28 → 1 → 4 → 9", "11 → 28 → 4 → 9", "11 → 18 → 4 → 9"]
  answer: 2
  solution: |-
    $FT_{11} = \{14, 14, 18, 20, 28\}$: the farthest finger not past 7 is 28. $FT_{28} = \{1, 1, 1, 4, 14\}$: go to 4. At 4, $7 \in (4, 9]$.
- type: mc
  id: fin-p1g
  level: 2
  q: |-
    Practice 1(g): $P_1$ W(x)a; $P_2$ W(x)b (no read first); $P_3$ R(x)a R(x)b; $P_4$ R(x)b R(x)a. Valid under:
  choices: ["Linearizability", "Sequential consistency", "Causal consistency", "None of these"]
  answer: 2
  solution: |-
    The writes are concurrent, so they may be seen in different orders: causal yes, sequential no.
- type: num
  id: fin-p1i
  level: 2
  q: |-
    Practice 1(i): the overlay path D → E → B → A costs 75 and the best direct route costs 49. Stretch? (Fraction allowed.)
  answer: 75/49
  value: 1.530612
  tol: 0.01
  solution: |-
    D→E 27, E→B 39, B→A 9; direct D–Rd–Rb–Ra–A = 49. Stretch $75/49 \approx 1.53$.
- type: free
  id: fin-p1j
  level: 2
  q: |-
    Practice 1(j): to keep a message readable only by the receiver, the sender encrypts with which key(s)?
  answer: |-
    The receiver's public key, or a symmetric key shared only by the two of them.
  solution: |-
    The sender's secret key makes a signature (anyone can read it); the sender's public key would let only the sender read it.
- type: num
  id: fin-p3c5
  level: 2
  q: |-
    Practice Q3: P1's deferred REPLY leaves at $a_7$ with Lamport value 9, and P3's clock is 7 just before it arrives. Value at $c_5$?
  answer: 10
  tol: 0.001
  solution: |-
    $\max(7, 9) + 1 = 10$.
- type: free
  id: fin-p3tie
  level: 2
  q: |-
    Practice Q3: both REQUESTs carry Lamport time 4. Who enters first, and what does each requester do when the other's REQUEST arrives?
  answer: |-
    $P_1$ enters first: $(4, P_1) < (4, P_3)$. $P_3$ replies to $P_1$ at once; $P_1$ defers $P_3$ until it leaves, then sends the REPLY.
  solution: |-
    Compare the requests' (timestamp, process ID) pairs, not the clocks at arrival.
- type: free
  id: fin-p4
  level: 2
  q: |-
    Practice Q4: the reference `nfs://fsB.cs450.edu/export/docs` stored at A's mount point `archive`. Name the three names and who resolves each.
  answer: |-
    `nfs`: the access protocol, resolved by A to its NFS client. `fsB.cs450.edu`: B's host name, resolved by DNS (A's second lookup). `/export/docs`: a path in B's name space, resolved by B's NFS server.
  solution: |-
    `docs` is the mounting point, `archive` the mount point. The URL doesn't change if B renames the directory; the mount reference does.
- type: free
  id: fin-p5
  level: 2
  q: |-
    Practice Q5(b): the coordinator crashes after sending GLOBAL_COMMIT to $P_2$ but before $P_3$ gets it. $P_3$'s state, and its options?
  answer: |-
    READY. It can't commit or abort alone. It waits for the coordinator, or asks $P_2$: $P_2$ is in COMMIT, so $P_3$ commits.
  solution: |-
    If every participant were READY, they would block until the coordinator recovered.
- type: free
  id: fin-p6
  level: 2
  q: |-
    Practice Q6: which part of Kerberos message 6 protects against replay, and what does the ticket granting service (TGS) check?
  answer: |-
    The authenticator $K_{A,TGS}(t)$. The TGS opens the ticket with $K_{AS,TGS}$ to get $K_{A,TGS}$, decrypts $t$, and accepts only if $t$ is within its window (and not seen before). This assumes synchronized clocks.
  solution: |-
    The ticket alone can be copied and resent; only the holder of the session key can make a fresh authenticator.
- type: free
  id: fin-p2
  level: 3
  q: |-
    Practice Q2: response times rose after distributing an application, but CPU use stays under 30%. Give the diagnosis and two remedies with reasons.
  answer: |-
    Requests wait instead of compute: network round trips and blocking. Remedies: multithreaded or asynchronous servers and parallel remote calls (hide latency); fewer, coarser calls and persistent connections; co-locate chatty components or move code to data; cache or replicate read-mostly data; find a shared non-CPU bottleneck.
  solution: |-
    At $U < 0.3$, queueing adds less than a factor $1/0.7$, so the extra time is in the service time itself.
- type: free
  id: fin-cd
  level: 2
  q: |-
    Part 3: which notifications does a broker forward toward node 3 (filter $a \in [0, 3]$) and node 4 (filter $a \in [2, 5]$), for $a$ = 2.5, 4 and 7?
  answer: |-
    2.5 → both; 4 → node 4 only; 7 → neither.
  solution: |-
    Selective notification routing forwards along each interface whose filter matches.
- type: num
  id: fin-viv
  level: 3
  q: |-
    Part 3, Vivaldi in 1D: $x_i = 0$, $x_j = 10$, measured latency 6, $\delta = 0.5$. New $x_i$, moving along the force $\delta\, e\, u$?
  answer: 2
  tol: 0.001
  solution: |-
    $e = 6 - 10 = -4$, $u = -1$, $F = 4$, $x_i = 0 + 0.5 \cdot 4 = 2$: toward $P_j$. (The slide's $\delta \cdot u$ would give $-0.5$, moving away.)
- type: num
  id: fin-gps
  level: 1
  q: |-
    Part 3: how many satellites does a GPS receiver need for a 3D position?
  answer: 4
  tol: 0.001
  solution: |-
    Unknowns $x, y, z$ and the receiver's clock offset.
- type: num
  id: fin-m-dh
  level: 2
  q: |-
    Mock (h): Diffie–Hellman with $p = 23$, $g = 5$, $x = 6$, $y = 15$. Shared key?
  answer: 2
  tol: 0.001
  solution: |-
    $5^6 \bmod 23 = 8$, $5^{15} \bmod 23 = 19$; $19^6 \equiv (-4)^6 = 4096 \equiv 2 \pmod{23}$.
- type: mc
  id: fin-m-bully
  level: 1
  q: |-
    Mock (d): bully algorithm, processes 1–8, coordinator 8 crashed, process 3 notices. New coordinator?
  choices: ["3", "4", "7", "8"]
  answer: 2
  solution: |-
    The highest live process wins: 7.
- type: free
  id: fin-m-quorum
  level: 2
  q: |-
    Mock (e): with $N = 9$, which of (5, 5), (2, 8), (4, 5), (1, 9) are valid $(N_R, N_W)$?
  answer: |-
    (5, 5), (2, 8) and (1, 9).
  solution: |-
    Need $N_R + N_W > 9$ and $N_W > 4.5$; (4, 5) gives $9 \not> 9$.
- type: num
  id: fin-m-threads
  level: 2
  q: |-
    Mock Q2: 10 ms of CPU per request, half also wait 40 ms remotely. Single-threaded maximum throughput, in requests per second?
  answer: 1000/30
  value: 33.333
  tol: 0.02
  answerText: "≈ 33 per second"
  solution: |-
    Average busy time $10 + 0.5 \times 40 = 30$ ms per request.
- type: num
  id: fin-m-resp
  level: 2
  q: |-
    Mock Q2(c): multithreaded, 50 requests/s, 10 ms CPU each. Average time waiting for and using the CPU, in ms?
  answer: 20
  tol: 0.01
  solution: |-
    $U = 50 \times 0.01 = 0.5$; $R = 10/(1 - 0.5) = 20$ ms.
- type: num
  id: fin-m-msgs
  level: 3
  q: |-
    Mock Q3(b): bully election, processes 1–8, 8 dead, 5 starts. Total ELECTION + OK + COORDINATOR messages, not counting any sent to the dead 8 for COORDINATOR?
  answer: 15
  tol: 0.001
  solution: |-
    ELECTION 3 + 2 + 1 = 6; OK 2 + 1 = 3; COORDINATOR to 1–6: 6. Total 15.
- type: free
  id: fin-m-chord
  level: 2
  q: |-
    Mock Q5: ring $m = 5$ with nodes 2, 7, 13, 19, 24, 29. Route lookup(27)@2, and say which keys move when node 26 joins.
  answer: |-
    2 → 19 → 24 → 29. Node 26 takes keys 25 and 26 from node 29.
  solution: |-
    $FT_2 = \{7, 7, 7, 13, 19\}$, $FT_{19} = \{24, 24, 24, 29, 7\}$; at 24, $27 \in (24, 29]$.
- type: free
  id: fin-m-reflect
  level: 3
  q: |-
    Mock Q6: show the reflection attack on the three-message protocol $A, R_A$; $R_B, K_{A,B}(R_A)$; $K_{A,B}(R_B)$.
  answer: |-
    Session 1: Chuck sends $A, R_C$; Bob replies $R_B, K_{A,B}(R_C)$. Session 2: Chuck sends $A, R_B$; Bob replies $R_{B2}, K_{A,B}(R_B)$. Chuck sends $K_{A,B}(R_B)$ in session 1 and is accepted as Alice.
  solution: |-
    Bob encrypts his own challenge for the attacker. The five-message protocol makes the initiator prove itself first.
- type: num
  id: fin-m-dh2
  level: 2
  q: |-
    Mock Q6(c): Diffie–Hellman with $p = 11$, $g = 2$, $x = 4$, $y = 7$. Key?
  answer: 3
  tol: 0.001
  solution: |-
    $2^4 \bmod 11 = 5$, $2^7 \bmod 11 = 7$; $7^4 \bmod 11 = (7^2)^2 = 5^2 = 25 \equiv 3$.
```

```vocab
- term: Rendezvous node
  def: "In topic-based publish–subscribe, the one server responsible for a topic: subscriptions and notifications for it both go there, so they meet."
- term: Content-based publish–subscribe
  def: "Subscriptions are conditions on attribute values (ranges, sets, prefixes) instead of a single topic, which makes scalable matching hard."
- term: Selective notification routing
  def: "Brokers learn which filters lie behind each interface (subscriptions are broadcast first) and forward a notification only along interfaces whose filter it matches."
- term: Sub-2-Sub
  def: "A gossip-based scheme that clusters subscribers whose subscription regions overlap in attribute space, so a notification only needs to reach one cluster."
- term: PEKS
  def: "Public-key encryption with keyword search: a message's keywords are encrypted so that a broker holding a trapdoor for a keyword can test for it without decrypting anything."
- term: Trapdoor
  def: "In PEKS, a value T_W that lets its holder test whether an encrypted message has keyword W, and nothing more."
- term: Landmark
  def: "A node or satellite with a known position; d + 1 of them fix a position in d dimensions."
- term: War driving
  def: "Building a WiFi location database by recording which access points are seen where, with a GPS receiver; each access point is placed at the centroid of its sightings."
- term: Logical positioning
  def: "Giving nodes coordinates in an m-dimensional space so that distances approximate measured latencies, by minimizing the relative squared error."
- term: Vivaldi
  def: "Decentralized logical positioning: each node treats its measured latencies as springs and repeatedly moves a small step along the net force, with no landmarks or central node."
```
