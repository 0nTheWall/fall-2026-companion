---
id: ds-ch7
week: 7
mark: "Ch 7"
title: Consistency & replication
subtitle: Why replicate and what it costs; data-centric models (continuous, sequential, causal, entry, eventual); client-centric guarantees; where replicas go and how updates spread; primary-based, active and quorum protocols; caching on the Web
dates: "Lecture Wed 11/18 · Quiz 7 was due Tue 11/24"
book: "Book 7.1–7.6; the module objectives cite 7.1.1–7.1.2, 7.2.1–7.2.2, 7.3.1–7.3.4 and 7.5.1–7.5.3"
exams: ["Final"]
status: "Teaching version, rewritten 11/25 and checked the same day against the Chapter 7 slides (CS450-Ch07.pdf, 57 slides) and the Canvas module objectives; Quiz 7 answer key (posted 11/29) added 12/3"
---

:::overview
Keeping **several copies** of the same data on different machines makes a system **faster** (read whichever copy is nearest) and **harder to kill** (one copy dies, the others carry on). The price is that the copies can **disagree**: a write lands on one copy before the others, so a read from another copy may return old data. Forcing every copy to agree after every write is possible, but it makes every write wait on every machine, which throws away the speed you replicated for.

So this chapter asks three questions, and each part of this page answers one:

1. **What may a reader see?** That's a **consistency model**: a contract between the replicated store and the programs using it. **Data-centric** models describe the whole store (from *sequential*, where everyone agrees on one order of all writes, down to *eventual*, where copies only agree once writes stop). **Client-centric** models describe what *one* client sees as it moves between copies (it should never see its own writes vanish, or its view go backwards).
2. **Where do copies go, and how do updates reach them?** That's **replica management**: placement, and whether updates are pushed, pulled or leased.
3. **How is a model actually enforced?** Those are **consistency protocols**: **primary-backup**, **active replication**, and **quorums** ($N_R + N_W > N$).

The Canvas module lists three objectives: state the reasons to replicate and the price of keeping copies in step; place consistency models on a scale from strict to eventual and choose one for a stated requirement; and compare primary-based and replicated-write protocols on overhead and tolerance to failure.

For the final, the hand skills are: decide whether a history is sequentially or causally consistent, name the client-centric guarantee a scenario breaks, do quorum arithmetic, trace a primary-backup write, and pick push or pull for a workload. Lab 2 is this chapter in code: three replicas of your key-value store that have to stay in step.
:::

:::key Before you start: what this chapter builds on
Five ideas from earlier. If one feels shaky, reread it first; this page leans on all of them.

- **<a href="#ds.sec.ds-ch5a.notes" data-focus="t-totally-ordered-multicast-a-use-of-lamport-clock">Chapter 5a, totally ordered multicast</a>:** every process delivers every message in the same order. Active replication is exactly this, with the messages being writes.
- **<a href="#ds.sec.ds-ch5a.notes" data-focus="t-vector-clocks">Chapter 5a, vector clocks</a>:** one counter per process tells you whether one event could have influenced another. Causal consistency and the client-centric guarantees are built on them.
- **<a href="#ds.sec.ds-ch4.notes" data-focus="t-gossip-based-dissemination-epidemic-protocols">Chapter 4, gossip and anti-entropy</a>:** how eventual consistency actually spreads updates.
- **<a href="#ds.sec.ds-ch6.notes" data-focus="t-caching-ttl-and-staleness">Chapter 6, DNS caching and TTLs</a>:** the textbook example of an eventually consistent system.
- **Computer Architecture and CS 360:** write-through vs write-back caches, and locks (acquire, release). Both come back here in distributed form.

**Where this chapter leads:** <a href="#ds.sec.ds-ch8.notes" data-focus="t-how-many-replicas">Chapter 8</a> asks how many replicas you need to survive crashes, and makes a multi-replica update all-or-nothing with two-phase commit.
:::

## Why replicate, and what it costs

### The problem, from Lab 1

In Lab 1, a REST `GET` on port 8080 can return 404 for a key you just `PUT`. The proxy sends each request to any of the three `kvnode` containers, and only the one that handled your `PUT` has the key. Each container is its own separate store.

Lab 2 makes the three containers **replicas** of one store. That immediately raises the question this chapter is about: once a `put` has reached one replica, what is a `get` on another replica allowed to return, and what does it cost to promise more?

### Two reasons to replicate

- **Reliability.** If one copy crashes, the others still answer. Copies also protect against corrupted data: with three copies you can take a majority vote, so one bad copy is outvoted.
- **Performance.** Two kinds: **size** (spread a heavy load over several servers) and **geography** (put a copy near each group of users, so reads don't cross an ocean). Replication and caching are the third scaling technique from <a href="#ds.sec.ds-ch1.notes" data-focus="t-techniques-for-scaling">Chapter 1</a>.

### The dilemma

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 232" role="img" aria-label="Left panel: a client reads from the nearest of three replicas, one short hop. Right panel: a client writes to the nearest replica, which must send the update to the other two and wait for their replies." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><defs><marker id="c7f1a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--ds)"/></marker><marker id="c7f1b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--muted)"/></marker></defs><text x="140" y="20" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Reads get faster</text><text x="140" y="38" text-anchor="middle" style="fill:var(--muted);font-size:13px">use the nearest copy</text><rect x="32.0" y="77.0" width="76.0" height="36.0" rx="6" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="70.0" y="99.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">replica 1</text><rect x="182.0" y="62.0" width="76.0" height="36.0" rx="6" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="220.0" y="84.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">replica 2</text><rect x="137.0" y="172.0" width="76.0" height="36.0" rx="6" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="175.0" y="194.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">replica 3</text><circle cx="40" cy="190" r="16" style="fill:var(--surface);stroke:var(--body);stroke-width:1.3"/><text x="40" y="194.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">C</text><text x="40" y="222" text-anchor="middle" style="fill:var(--muted);font-size:13px">client</text><line x1="46.0" y1="174.0" x2="64.0" y2="116.0" marker-end="url(#c7f1a)" style="stroke:var(--ds);stroke-width:2;"/><text x="98" y="150" style="fill:var(--ds-ink);font-size:13px;font-weight:700">read</text><text x="98" y="166" style="fill:var(--muted);font-size:13px">one short hop</text><line x1="300" y1="10" x2="300" y2="226" style="stroke:var(--rule);stroke-width:1"/><text x="450" y="20" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Writes get slower</text><text x="450" y="38" text-anchor="middle" style="fill:var(--muted);font-size:13px">copies must agree</text><rect x="342.0" y="77.0" width="76.0" height="36.0" rx="6" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="380.0" y="99.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">replica 1</text><rect x="492.0" y="62.0" width="76.0" height="36.0" rx="6" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="530.0" y="84.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">replica 2</text><rect x="447.0" y="172.0" width="76.0" height="36.0" rx="6" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="485.0" y="194.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">replica 3</text><circle cx="350" cy="190" r="16" style="fill:var(--surface);stroke:var(--body);stroke-width:1.3"/><text x="350" y="194.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">C</text><text x="350" y="222" text-anchor="middle" style="fill:var(--muted);font-size:13px">client</text><line x1="356.0" y1="174.0" x2="374.0" y2="116.0" marker-end="url(#c7f1a)" style="stroke:var(--ds);stroke-width:2;"/><line x1="420.0" y1="92.0" x2="490.0" y2="84.0" marker-end="url(#c7f1a)" style="stroke:var(--ds);stroke-width:1.6;"/><line x1="410.0" y1="112.0" x2="466.0" y2="170.0" marker-end="url(#c7f1a)" style="stroke:var(--ds);stroke-width:1.6;"/><path d="M492.0,98.0 Q454.8,111.0 416.0,104.0" marker-end="url(#c7f1b)" style="stroke:var(--muted);stroke-width:1.2; stroke-dasharray:4 3;fill:none"/><path d="M456.0,176.0 Q421.6,152.7 402.0,116.0" marker-end="url(#c7f1b)" style="stroke:var(--muted);stroke-width:1.2; stroke-dasharray:4 3;fill:none"/><text x="546" y="140" text-anchor="middle" style="fill:var(--ds-ink);font-size:13px;font-weight:700">write</text><text x="546" y="156" text-anchor="middle" style="fill:var(--muted);font-size:13px">every copy</text><text x="546" y="172" text-anchor="middle" style="fill:var(--muted);font-size:13px">must hear it</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">The replication dilemma. More copies make reads faster and more available, because any nearby copy will do. But if every copy must agree after every write, each write waits for the farthest, slowest replica, and the more copies you add the worse that gets. Everything in this chapter is a way to wait less on writes while keeping enough agreement for the application.</figcaption></figure>

The slides frame the problem with two terms from transactions. Two operations **conflict** if they touch the same data and at least one is a write: a **read–write conflict** (a read and a write act concurrently) or a **write–write conflict** (two concurrent writes). Keeping replicas consistent generally means making sure **all conflicting operations are done in the same order everywhere**.

To make every copy identical after every write, the copies have to **synchronize globally**: in effect, update all copies as one atomic step, in an order everyone agrees on. That takes several rounds of messages to every replica, so each write is as slow as the slowest, farthest copy, and it fails if any copy is unreachable. The more you replicate for speed, the slower writes get.

The way out is to **relax consistency**: promise less than "all copies are always identical," exactly as much as the application really needs, and no more. How much an application needs is what the consistency models describe.

## Data-centric consistency models

### The contract

A **data store** is the general name for wherever the data lives: a database, a file system, Lab 2's key-value store. It's replicated: every process reads and writes its own nearby copy, and writes spread to the other copies somehow.

A **consistency model** is a contract: if the processes follow the rules, the store promises which values a read may return. Stronger promises are easier to program against and cost more coordination.

Notation for the timeline diagrams: $W_i(x)a$ means "process $P_i$ writes value $a$ into item $x$," and $R_i(x)b$ means "$P_i$ reads $x$ and gets $b$." Each process gets a horizontal line, and time runs left to right. Every item starts out empty, written NIL.

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 206" role="img" aria-label="Four boxes in a row: linearizable, sequential, causal, eventual. An arrow runs from strong to weak. Stronger is easier to program but coordinates more per write; weaker is cheap and available but surprises clients." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><defs><marker id="c7f2a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--muted)"/></marker></defs><rect x="20.0" y="50.0" width="130.0" height="78.0" rx="8" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="85.0" y="76.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Linearizable</text><text x="85.0" y="93.5" text-anchor="middle" style="fill:var(--muted);font-size:13px">one order,</text><text x="85.0" y="110.5" text-anchor="middle" style="fill:var(--muted);font-size:13px">matching real time</text><rect x="165.0" y="50.0" width="130.0" height="78.0" rx="8" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="230.0" y="76.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Sequential</text><text x="230.0" y="93.5" text-anchor="middle" style="fill:var(--muted);font-size:13px">one order everyone</text><text x="230.0" y="110.5" text-anchor="middle" style="fill:var(--muted);font-size:13px">agrees on</text><rect x="310.0" y="50.0" width="130.0" height="78.0" rx="8" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="375.0" y="76.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Causal</text><text x="375.0" y="93.5" text-anchor="middle" style="fill:var(--muted);font-size:13px">agree only on writes</text><text x="375.0" y="110.5" text-anchor="middle" style="fill:var(--muted);font-size:13px">that may depend</text><rect x="455.0" y="50.0" width="130.0" height="78.0" rx="8" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="520.0" y="76.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Eventual</text><text x="520.0" y="93.5" text-anchor="middle" style="fill:var(--muted);font-size:13px">copies agree</text><text x="520.0" y="110.5" text-anchor="middle" style="fill:var(--muted);font-size:13px">once writes stop</text><line x1="30.0" y1="160.0" x2="570.0" y2="160.0" marker-end="url(#c7f2a)" style="stroke:var(--muted);stroke-width:1.4;"/><text x="20" y="182" style="fill:var(--body);font-size:13px">stronger: easier to program,</text><text x="20" y="198" style="fill:var(--body);font-size:13px">but every write coordinates more</text><text x="580" y="182" text-anchor="end" style="fill:var(--body);font-size:13px">weaker: cheap, fast, stays up</text><text x="580" y="198" text-anchor="end" style="fill:var(--body);font-size:13px">during failures, but surprises clients</text><text x="300" y="30" text-anchor="middle" style="fill:var(--muted);font-size:13px">What all processes are guaranteed to agree on</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">The data-centric models from strongest to weakest. Each one allows every history the one to its left allows, and more. Client-centric models (later on this page) are add-ons for the weak end: they keep eventual consistency but stop a single client from seeing its own world go backwards.</figcaption></figure>

### Continuous consistency

Instead of "consistent or not," you can say **how far apart** replicas may drift, and make them synchronize when they hit that limit. Yu and Vahdat's version measures three kinds of drift:

1. **Numerical deviation:** how different the values are, measured as a difference in value (stock prices within 0.02) or as a number of updates one replica has and the other hasn't seen (at most 3).
2. **Staleness deviation:** how old a replica's copy may get (weather data refreshed at least hourly).
3. **Ordering deviation:** how many **tentative** updates a replica may apply locally, possibly in a different order than they will finally commit in, before it must settle the order with the others.

The unit these bounds apply to is a **conit** (consistency unit): one data item, or a group of items whose consistency is tracked together. Choosing its size is a trade-off. A conit that holds both $x$ and $y$ forces a synchronization when $y$ changes, even for a reader who only cares about $x$ (**false sharing**). Very small conits avoid that but leave many more bounds to track.

The slides' worked example is a conit for one car's refueling log: $g$ (gallons added), $p$ (price paid) and $d$ (distance driven), replicated at A and B. Each update is tagged with the replica that made it and that replica's clock, and each replica keeps a **vector clock** (what time it knows at A, what time it knows at B).

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 240" role="img" aria-label="Two replicas of a conit with g, p and d. Replica A has applied B update 5 (permanent) and its own updates 8, 9 and 10 (tentative); vector clock (11, 5), order deviation 3, numerical deviation (2, 482). Replica B has applied its updates 5 and 6 (permanent) and 7 (tentative); vector clock (0, 8), order deviation 1, numerical deviation (3, 686)." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><text x="10" y="18" style="fill:var(--ink);font-size:13px;font-weight:700">Replica A</text><rect x="10" y="26" width="270" height="150" rx="8" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><rect x="22" y="36" width="246" height="26" rx="5" style="fill:var(--ds-soft);stroke:var(--ds);stroke-dasharray:4 3"/><text x="145" y="53.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">conit: g=95 p=78 d=558</text><rect x="22" y="76" width="160" height="20" rx="3" style="fill:var(--raise);stroke:var(--body);stroke-width:1"/><text x="30" y="90" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">⟨5,B⟩ g += 45</text><text x="190" y="90" style="fill:var(--muted);font-size:13px">→ g=45</text><rect x="22" y="100" width="160" height="20" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="30" y="114" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">⟨8,A⟩ g += 50</text><text x="190" y="114" style="fill:var(--muted);font-size:13px">→ g=95</text><rect x="22" y="124" width="160" height="20" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="30" y="138" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">⟨9,A⟩ p += 78</text><text x="190" y="138" style="fill:var(--muted);font-size:13px">→ p=78</text><rect x="22" y="148" width="160" height="20" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="30" y="162" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">⟨10,A⟩ d += 558</text><text x="190" y="162" style="fill:var(--muted);font-size:13px">→ d=558</text><text x="10" y="196" style="fill:var(--body);font-size:13px">vector clock (11, 5)</text><text x="10" y="214" style="fill:var(--body);font-size:13px">order deviation 3</text><text x="10" y="232" style="fill:var(--ds-ink);font-size:13px;font-weight:700">numerical deviation (2, 482)</text><text x="320" y="18" style="fill:var(--ink);font-size:13px;font-weight:700">Replica B</text><rect x="320" y="26" width="270" height="150" rx="8" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><rect x="332" y="36" width="246" height="26" rx="5" style="fill:var(--ds-soft);stroke:var(--ds);stroke-dasharray:4 3"/><text x="455" y="53.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">conit: g=45 p=70 d=412</text><rect x="332" y="76" width="160" height="20" rx="3" style="fill:var(--raise);stroke:var(--body);stroke-width:1"/><text x="340" y="90" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">⟨5,B⟩ g += 45</text><text x="500" y="90" style="fill:var(--muted);font-size:13px">→ g=45</text><rect x="332" y="100" width="160" height="20" rx="3" style="fill:var(--raise);stroke:var(--body);stroke-width:1"/><text x="340" y="114" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">⟨6,B⟩ p += 70</text><text x="500" y="114" style="fill:var(--muted);font-size:13px">→ p=70</text><rect x="332" y="124" width="160" height="20" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="340" y="138" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">⟨7,B⟩ d += 412</text><text x="500" y="138" style="fill:var(--muted);font-size:13px">→ d=412</text><text x="320" y="196" style="fill:var(--body);font-size:13px">vector clock (0, 8)</text><text x="320" y="214" style="fill:var(--body);font-size:13px">order deviation 1</text><text x="320" y="232" style="fill:var(--ds-ink);font-size:13px;font-weight:700">numerical deviation (3, 686)</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">The slides&#39; conit: one car&#39;s refueling log, with g = gallons added, p = price paid, d = distance driven. ⟨8,A⟩ means &quot;the update made at replica A at A&#39;s time 8.&quot; Shaded updates are permanent (committed, can&#39;t be rolled back); white ones are tentative. A&#39;s vector clock (11, 5) says A&#39;s own time is 11 and it has seen B&#39;s updates up to time 5. A holds three tentative updates (order deviation 3) and is missing B&#39;s two updates ⟨6,B⟩ and ⟨7,B⟩, worth 70 + 412 = 482 (numerical deviation (2, 482)). B is missing A&#39;s three, worth 50 + 78 + 558 = 686.</figcaption></figure>

How the two numbers are computed:

- **Order deviation** = the number of **tentative** updates a replica holds (applied locally, not yet permanent). A has three (⟨8,A⟩, ⟨9,A⟩, ⟨10,A⟩); B has one (⟨7,B⟩).
- **Numerical deviation** = (how many updates from *other* replicas it hasn't seen, their total **weight**). The weight of an update is how much it changes a value. A hasn't seen ⟨6,B⟩ (+70) or ⟨7,B⟩ (+412), so (2, 482). B hasn't seen A's three updates, so (3, 50 + 78 + 558) = (3, 686).

Continuous consistency then says: once one of these numbers would pass its bound, the replicas must synchronize.

:::check A third update at B
B now makes the update ⟨9,B⟩: $g \leftarrow g + 30$, and A hasn't received it yet. What are A's numerical deviation and B's order deviation now?
+++
A is now missing three updates from B, worth $70 + 412 + 30 = 512$: numerical deviation **(3, 512)**. B holds two tentative updates (⟨7,B⟩ and ⟨9,B⟩): order deviation **2**.
:::

### Sequential consistency

The classic definition, due to Lamport: the result of any execution is the same as if the operations of **all** processes had been executed in **some single sequential order**, and the operations of each individual process appear in that order **in the order its program issued them**.

In plain terms: you must be able to **shuffle all the operations into one line** (an **interleaving**) such that (1) every process's own operations stay in their program order, (2) every read returns the most recent write before it in that line, and (3) all processes are explained by the **same** line. The line doesn't have to match real time.

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 210" role="img" aria-label="Two timeline diagrams with four processes. In (a), P1 writes a, P2 writes b, and both P3 and P4 read b then a: sequentially consistent. In (b), P3 reads b then a while P4 reads a then b: not sequentially consistent." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><text x="10.0" y="18.0" style="fill:var(--ink);font-size:13px;font-weight:700">(a)</text><text x="10.0" y="52.5" style="fill:var(--ink);font-size:13px;font-weight:700">P1</text><line x1="38.0" y1="48.0" x2="284.0" y2="48.0" style="stroke:var(--rule);stroke-width:1.5"/><line x1="87.2" y1="43.0" x2="87.2" y2="53.0" style="stroke:var(--body);stroke-width:1.6"/><text x="87.2" y="39.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">W(x)a</text><text x="10.0" y="86.5" style="fill:var(--ink);font-size:13px;font-weight:700">P2</text><line x1="38.0" y1="82.0" x2="284.0" y2="82.0" style="stroke:var(--rule);stroke-width:1.5"/><line x1="124.1" y1="77.0" x2="124.1" y2="87.0" style="stroke:var(--body);stroke-width:1.6"/><text x="124.1" y="73.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">W(x)b</text><text x="10.0" y="120.5" style="fill:var(--ink);font-size:13px;font-weight:700">P3</text><line x1="38.0" y1="116.0" x2="284.0" y2="116.0" style="stroke:var(--rule);stroke-width:1.5"/><line x1="173.3" y1="111.0" x2="173.3" y2="121.0" style="stroke:var(--ds);stroke-width:1.6"/><text x="173.3" y="107.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">R(x)b</text><line x1="247.1" y1="111.0" x2="247.1" y2="121.0" style="stroke:var(--ds);stroke-width:1.6"/><text x="247.1" y="107.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">R(x)a</text><text x="10.0" y="154.5" style="fill:var(--ink);font-size:13px;font-weight:700">P4</text><line x1="38.0" y1="150.0" x2="284.0" y2="150.0" style="stroke:var(--rule);stroke-width:1.5"/><line x1="185.6" y1="145.0" x2="185.6" y2="155.0" style="stroke:var(--ds);stroke-width:1.6"/><text x="185.6" y="141.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">R(x)b</text><line x1="259.4" y1="145.0" x2="259.4" y2="155.0" style="stroke:var(--ds);stroke-width:1.6"/><text x="259.4" y="141.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">R(x)a</text><text x="10.0" y="184.0" style="fill:var(--good);font-size:13px;font-weight:700">✓ sequentially consistent</text><text x="10.0" y="201.0" style="fill:var(--muted);font-size:13px">order: W(x)b, W(x)a for everyone</text><line x1="305" y1="8" x2="305" y2="200" style="stroke:var(--rule);stroke-width:1"/><text x="320.0" y="18.0" style="fill:var(--ink);font-size:13px;font-weight:700">(b)</text><text x="320.0" y="52.5" style="fill:var(--ink);font-size:13px;font-weight:700">P1</text><line x1="348.0" y1="48.0" x2="594.0" y2="48.0" style="stroke:var(--rule);stroke-width:1.5"/><line x1="397.2" y1="43.0" x2="397.2" y2="53.0" style="stroke:var(--body);stroke-width:1.6"/><text x="397.2" y="39.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">W(x)a</text><text x="320.0" y="86.5" style="fill:var(--ink);font-size:13px;font-weight:700">P2</text><line x1="348.0" y1="82.0" x2="594.0" y2="82.0" style="stroke:var(--rule);stroke-width:1.5"/><line x1="434.1" y1="77.0" x2="434.1" y2="87.0" style="stroke:var(--body);stroke-width:1.6"/><text x="434.1" y="73.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">W(x)b</text><text x="320.0" y="120.5" style="fill:var(--ink);font-size:13px;font-weight:700">P3</text><line x1="348.0" y1="116.0" x2="594.0" y2="116.0" style="stroke:var(--rule);stroke-width:1.5"/><line x1="483.3" y1="111.0" x2="483.3" y2="121.0" style="stroke:var(--ds);stroke-width:1.6"/><text x="483.3" y="107.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">R(x)b</text><line x1="557.1" y1="111.0" x2="557.1" y2="121.0" style="stroke:var(--ds);stroke-width:1.6"/><text x="557.1" y="107.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">R(x)a</text><text x="320.0" y="154.5" style="fill:var(--ink);font-size:13px;font-weight:700">P4</text><line x1="348.0" y1="150.0" x2="594.0" y2="150.0" style="stroke:var(--rule);stroke-width:1.5"/><line x1="495.6" y1="145.0" x2="495.6" y2="155.0" style="stroke:var(--ds);stroke-width:1.6"/><text x="495.6" y="141.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">R(x)a</text><line x1="569.4" y1="145.0" x2="569.4" y2="155.0" style="stroke:var(--ds);stroke-width:1.6"/><text x="569.4" y="141.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">R(x)b</text><text x="320.0" y="184.0" style="fill:var(--bad);font-size:13px;font-weight:700">✗ not sequentially consistent</text><text x="320.0" y="201.0" style="fill:var(--muted);font-size:13px">P3 says b before a; P4 says a before b</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">Time runs left to right on each process&#39;s line; W(x)a means &quot;write a into x&quot; and R(x)b means &quot;read x and get b.&quot; In (a) both readers saw b first, so the single order &quot;b, then a&quot; explains everything, even though a was written earlier in real time. In (b) the readers disagree about the order of the two writes, and no single order can satisfy both.</figcaption></figure>

A quick way to spot a violation: look for **two processes that saw two writes in opposite orders**. If P3 saw b then a and P4 saw a then b, no single line works.

:::example Three processes, 90 possible runs
Three processes share $x$, $y$ and $z$, all starting at 0:

| P1 | P2 | P3 |
|---|---|---|
| `x = 1;` | `y = 1;` | `z = 1;` |
| `print(y, z);` | `print(x, z);` | `print(x, y);` |

Under sequential consistency, each run is one interleaving of these six statements that keeps each process's two statements in order. A run's **signature** is the six printed digits, in the order P1's output, P2's output, P3's output. (1) How many valid interleavings are there? (2) Why is the signature `000000` impossible? (3) Why is `001001` impossible?
+++
**(1)** $6!/(2!\,2!\,2!) = 720/8 = 90$: arrange six statements, but each process's two must stay in order, which divides by 2 three times. That's the multinomial count from <a href="#st.sec.st-w1.notes">Math 270, Week 1</a>. Four of them, for instance, give `001011`, `101011`, `110101` and `111111`.

**(2)** Look at the **last** statement executed in any run. Each process prints after it assigns, so the last statement is somebody's `print`, and by then all three assignments have happened. That print outputs `11`, so a signature with no `11` pair is impossible.

**(3)** `001001` says: P1 printed `00`, so P1's print came before `y = 1` and `z = 1`. P2 printed `10`, so P2's print came after `x = 1`. P3 printed `01`, so P3 printed **before** `x = 1`. Chain them: P3's print < `x = 1` < P1's print < `z = 1` < P3's print. P3's print would have to happen before itself: impossible. (A brute-force check of all 90 runs finds only 19 distinct signatures.)
:::

**How tricky can it get?** The slides' two-process example shows how many outcomes even sequential consistency allows. P1 does $W(x)a$ then $W(y)a$; P2 does $W(y)b$ then $W(x)b$. Both then read, after all four writes have finished: P1 reads $x$, P2 reads $y$. Keeping each process's order, the writes can interleave in $\binom{4}{2} = 6$ ways:

| Order of the four writes | P1 reads x | P2 reads y |
|---|---|---|
| W1(x)a, W1(y)a, W2(y)b, W2(x)b | b | b |
| W1(x)a, W2(y)b, W1(y)a, W2(x)b | b | a |
| W1(x)a, W2(y)b, W2(x)b, W1(y)a | b | a |
| W2(y)b, W1(x)a, W1(y)a, W2(x)b | b | a |
| W2(y)b, W1(x)a, W2(x)b, W1(y)a | b | a |
| W2(y)b, W2(x)b, W1(x)a, W1(y)a | a | a |

Three different results are possible, and one isn't: **P1 reads a and P2 reads b never happens**, even though each process reading back its own last write "looks correct."

**Linearizability** is the stronger relative. The slides' definition: each operation should appear to take effect **instantaneously at some moment between its start and its completion**. So it's sequential consistency **plus real time**: if one operation finishes before another starts, it must come first in the single line. A linearizable store behaves exactly like one copy. Sequential consistency lets a slow replica hand out an old value, as long as everyone's view can be explained by one line.

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 170" role="img" aria-label="Two timelines. In (a), P1 writes a to x then a to y and reads x as a; P2 writes b to y then b to x and reads y as b: not sequentially consistent. In (b), each write has a time interval; W(x)a ends before W(x)b begins and W(y)b ends before W(y)a begins, so the only result is x = b and y = a." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><text x="10.0" y="18.0" style="fill:var(--ink);font-size:13px;font-weight:700">(a) each process looks fine…</text><text x="10.0" y="56.5" style="fill:var(--ink);font-size:13px;font-weight:700">P1</text><line x1="38.0" y1="52.0" x2="284.0" y2="52.0" style="stroke:var(--rule);stroke-width:1.5"/><text x="62.6" y="43.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">W(x)a</text><text x="148.7" y="43.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">W(y)a</text><text x="247.1" y="43.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">R(x)a</text><text x="10.0" y="100.5" style="fill:var(--ink);font-size:13px;font-weight:700">P2</text><line x1="38.0" y1="96.0" x2="284.0" y2="96.0" style="stroke:var(--rule);stroke-width:1.5"/><text x="92.1" y="87.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">W(y)b</text><text x="173.3" y="87.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">W(x)b</text><text x="247.1" y="87.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">R(y)b</text><text x="10.0" y="140.0" style="fill:var(--bad);font-size:13px;font-weight:700">✗ not sequentially consistent</text><text x="10.0" y="157.0" style="fill:var(--muted);font-size:13px">no single order gives x = a and y = b</text><line x1="305" y1="8" x2="305" y2="160" style="stroke:var(--rule);stroke-width:1"/><text x="320.0" y="18.0" style="fill:var(--ink);font-size:13px;font-weight:700">(b) linearizable: boxes are run times</text><text x="320.0" y="56.5" style="fill:var(--ink);font-size:13px;font-weight:700">P1</text><line x1="348.0" y1="52.0" x2="594.0" y2="52.0" style="stroke:var(--rule);stroke-width:1.5"/><rect x="352.9" y="30.0" width="54.1" height="18" rx="3" style="fill:var(--raise);stroke:var(--rule)"/><text x="380.0" y="43.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">W(x)a</text><rect x="471.0" y="30.0" width="54.1" height="18" rx="3" style="fill:var(--raise);stroke:var(--rule)"/><text x="498.1" y="43.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">W(y)a</text><text x="564.5" y="43.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">R(x)b</text><text x="320.0" y="100.5" style="fill:var(--ink);font-size:13px;font-weight:700">P2</text><line x1="348.0" y1="96.0" x2="594.0" y2="96.0" style="stroke:var(--rule);stroke-width:1.5"/><rect x="377.5" y="74.0" width="54.1" height="18" rx="3" style="fill:var(--raise);stroke:var(--rule)"/><text x="404.6" y="87.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">W(y)b</text><rect x="446.4" y="74.0" width="54.1" height="18" rx="3" style="fill:var(--raise);stroke:var(--rule)"/><text x="473.5" y="87.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">W(x)b</text><text x="564.5" y="87.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">R(y)a</text><text x="320.0" y="140.0" style="fill:var(--good);font-size:13px;font-weight:700">✓ only one result is possible</text><text x="320.0" y="157.0" style="fill:var(--muted);font-size:13px">4 orders, all end x = b, y = a</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">The slides&#39; &quot;how tricky can it get?&quot; example; both reads happen after all four writes. (a) Each process reads back its own last write, which looks fine, but no single order of the four writes ends with x = a <em>and</em> y = b, so this history is not sequentially consistent. (b) With linearizability each write takes effect somewhere inside its box. W(x)a finishes before W(x)b starts and W(y)b finishes before W(y)a starts, which leaves four possible orders and one result. (The slides note that Fig. 7.7 in book version 4.03 has a bug here; this schedule is the corrected one.)</figcaption></figure>

In figure (b), $W_1(x)a$ finishes before $W_2(x)b$ starts and $W_2(y)b$ finishes before $W_1(y)a$ starts, so only four of the six orders remain, and all four give the same result. The slides point out that Fig. 7.7 in version 4.03 of the book has a bug here; use the slides' schedule.

:::check Sequential, linearizable, both, neither?
P1's write $W_1(x)1$ completes at 10:00:00.000. P2 starts a read of $x$ at 10:00:00.010 (later, in real time) and gets 0, the old value. Nothing else happens. Is the history sequentially consistent? Linearizable?
+++
**Sequentially consistent: yes.** The line $R_2(x)0,\ W_1(x)1$ explains it, and sequential consistency ignores real time. **Linearizable: no.** The write finished before the read started, so the read must come after it in the line, and then it would have to return 1.
:::

### Causal consistency

Sequential consistency makes everyone agree on the order of **all** writes, which needs a lot of coordination. Causal consistency asks only for agreement where it matters: **writes that are potentially causally related must be seen by all processes in the same order. Concurrent writes may be seen in different orders on different machines.**

When is $W(x)a$ potentially a cause of a later write $W(y)b$?

- the **same process** did both, in that order; or
- the second writer **read** $a$ (or something derived from it) before writing $b$, since $b$ might be computed from $a$; or
- there's a **chain** of those links (it's transitive).

If neither write could have influenced the other, they are **concurrent**.

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 210" role="img" aria-label="Two four-process timelines. In (a), P2 reads a and then writes b; P3 reads b then a, which violates causal consistency. In (b), P1 writes a then c, P2 reads a then writes b; P3 reads a, c, b and P4 reads a, b, c, which is causally but not sequentially consistent." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><defs><marker id="c7f4a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--ds)"/></marker></defs><text x="10.0" y="18.0" style="fill:var(--ink);font-size:13px;font-weight:700">(a)</text><text x="10.0" y="52.5" style="fill:var(--ink);font-size:13px;font-weight:700">P1</text><line x1="38.0" y1="48.0" x2="284.0" y2="48.0" style="stroke:var(--rule);stroke-width:1.5"/><line x1="74.9" y1="43.0" x2="74.9" y2="53.0" style="stroke:var(--body);stroke-width:1.6"/><text x="74.9" y="39.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">W(x)a</text><text x="10.0" y="86.5" style="fill:var(--ink);font-size:13px;font-weight:700">P2</text><line x1="38.0" y1="82.0" x2="284.0" y2="82.0" style="stroke:var(--rule);stroke-width:1.5"/><line x1="124.1" y1="77.0" x2="124.1" y2="87.0" style="stroke:var(--body);stroke-width:1.6"/><text x="124.1" y="73.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">R(x)a</text><line x1="190.5" y1="77.0" x2="190.5" y2="87.0" style="stroke:var(--body);stroke-width:1.6"/><text x="190.5" y="73.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">W(x)b</text><text x="10.0" y="120.5" style="fill:var(--ink);font-size:13px;font-weight:700">P3</text><line x1="38.0" y1="116.0" x2="284.0" y2="116.0" style="stroke:var(--rule);stroke-width:1.5"/><line x1="215.1" y1="111.0" x2="215.1" y2="121.0" style="stroke:var(--ds);stroke-width:1.6"/><text x="215.1" y="107.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">R(x)b</text><line x1="271.7" y1="111.0" x2="271.7" y2="121.0" style="stroke:var(--ds);stroke-width:1.6"/><text x="271.7" y="107.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">R(x)a</text><text x="10.0" y="154.5" style="fill:var(--ink);font-size:13px;font-weight:700">P4</text><line x1="38.0" y1="150.0" x2="284.0" y2="150.0" style="stroke:var(--rule);stroke-width:1.5"/><line x1="215.1" y1="145.0" x2="215.1" y2="155.0" style="stroke:var(--ds);stroke-width:1.6"/><text x="215.1" y="141.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">R(x)a</text><line x1="271.7" y1="145.0" x2="271.7" y2="155.0" style="stroke:var(--ds);stroke-width:1.6"/><text x="271.7" y="141.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">R(x)b</text><text x="10.0" y="184.0" style="fill:var(--bad);font-size:13px;font-weight:700">✗ violates causal consistency</text><text x="10.0" y="201.0" style="fill:var(--muted);font-size:13px">W(x)a → W(x)b, but P3 sees b first</text><line x1="78.9" y1="54.0" x2="121.1" y2="60.0" marker-end="url(#c7f4a)" style="stroke:var(--ds);stroke-width:1.5; stroke-dasharray:4 3;"/><line x1="305" y1="8" x2="305" y2="200" style="stroke:var(--rule);stroke-width:1"/><text x="320.0" y="18.0" style="fill:var(--ink);font-size:13px;font-weight:700">(b)</text><text x="320.0" y="52.5" style="fill:var(--ink);font-size:13px;font-weight:700">P1</text><line x1="348.0" y1="48.0" x2="594.0" y2="48.0" style="stroke:var(--rule);stroke-width:1.5"/><line x1="377.5" y1="43.0" x2="377.5" y2="53.0" style="stroke:var(--body);stroke-width:1.6"/><text x="377.5" y="39.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">W(x)a</text><line x1="483.3" y1="43.0" x2="483.3" y2="53.0" style="stroke:var(--body);stroke-width:1.6"/><text x="483.3" y="39.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">W(x)c</text><text x="320.0" y="86.5" style="fill:var(--ink);font-size:13px;font-weight:700">P2</text><line x1="348.0" y1="82.0" x2="594.0" y2="82.0" style="stroke:var(--rule);stroke-width:1.5"/><line x1="421.8" y1="77.0" x2="421.8" y2="87.0" style="stroke:var(--body);stroke-width:1.6"/><text x="421.8" y="73.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">R(x)a</text><line x1="500.5" y1="77.0" x2="500.5" y2="87.0" style="stroke:var(--body);stroke-width:1.6"/><text x="500.5" y="73.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">W(x)b</text><text x="320.0" y="120.5" style="fill:var(--ink);font-size:13px;font-weight:700">P3</text><line x1="348.0" y1="116.0" x2="594.0" y2="116.0" style="stroke:var(--rule);stroke-width:1.5"/><line x1="409.5" y1="111.0" x2="409.5" y2="121.0" style="stroke:var(--ds);stroke-width:1.6"/><text x="409.5" y="107.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">R(x)a</text><line x1="495.6" y1="111.0" x2="495.6" y2="121.0" style="stroke:var(--ds);stroke-width:1.6"/><text x="495.6" y="107.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">R(x)c</text><line x1="574.3" y1="111.0" x2="574.3" y2="121.0" style="stroke:var(--ds);stroke-width:1.6"/><text x="574.3" y="107.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">R(x)b</text><text x="320.0" y="154.5" style="fill:var(--ink);font-size:13px;font-weight:700">P4</text><line x1="348.0" y1="150.0" x2="594.0" y2="150.0" style="stroke:var(--rule);stroke-width:1.5"/><line x1="409.5" y1="145.0" x2="409.5" y2="155.0" style="stroke:var(--ds);stroke-width:1.6"/><text x="409.5" y="141.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">R(x)a</text><line x1="495.6" y1="145.0" x2="495.6" y2="155.0" style="stroke:var(--ds);stroke-width:1.6"/><text x="495.6" y="141.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">R(x)b</text><line x1="574.3" y1="145.0" x2="574.3" y2="155.0" style="stroke:var(--ds);stroke-width:1.6"/><text x="574.3" y="141.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">R(x)c</text><text x="320.0" y="184.0" style="fill:var(--good);font-size:13px;font-weight:700">✓ causal, ✗ not sequential</text><text x="320.0" y="201.0" style="fill:var(--muted);font-size:13px">b and c are concurrent: any order</text><line x1="381.5" y1="54.0" x2="418.8" y2="60.0" marker-end="url(#c7f4a)" style="stroke:var(--ds);stroke-width:1.5; stroke-dasharray:4 3;"/></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">The dashed arrow is the dependency: P2 read a before writing, so its write might depend on a. (a) Everyone must therefore see a before b, and P3 doesn&#39;t. (b) Here P2&#39;s write b and P1&#39;s write c are concurrent (neither process saw the other&#39;s value first), so P3 and P4 may order them differently. Both still see a first, so it is causally consistent; it is not sequentially consistent, because they disagree on b and c.</figcaption></figure>

To check a history: first draw every causal link (same process, or read-then-write), then check that every process that sees both ends of a link sees them in that order. Concurrent writes need no check.

Implementing it: tag each write with a **vector timestamp** (Chapter 5a's vector clocks). A replica that receives a write holds it back until it has applied every write that the timestamp says came before, which is exactly causally ordered multicast.

:::check Causal or not?
P1: $W(x)a$. P2: $W(x)b$, with no read first. P3: $R(x)b,\ R(x)a$. P4: $R(x)a,\ R(x)b$. Causally consistent? Sequentially consistent?
+++
P2 never read $a$, so the two writes are **concurrent**. P3 and P4 may order them differently: **causally consistent, yes.** **Sequentially consistent, no**: P3 and P4 saw the two writes in opposite orders. Compare figure (a) above, where the only change is that P2 read $a$ first, and the same reads become a violation.
:::

### Consistency models vs serializability

The slides connect these models to **serializability** from the world of transactions: can the operations of a set of transactions be interleaved so that the **final result matches some serial execution** of those transactions (one after another, in some order)?

:::example The slides' four schedules
Three transactions each reset $x$ and then add to it: T1 does `x = 0; x = x + 1`, T2 does `x = 0; x = x + 2`, T3 does `x = 0; x = x + 3`. Subscripts say which transaction runs each step. Which schedules are legal?

| | Steps in time order |
|---|---|
| S₁ | x =₁ 0, x =₁ x+1, x =₂ 0, x =₂ x+2, x =₃ 0, x =₃ x+3 |
| S₂ | x =₂ 0, x =₂ x+2, x =₁ 0, x =₁ x+1, x =₃ 0, x =₃ x+3 |
| S₃ | x =₁ 0, x =₂ 0, x =₁ x+1, x =₃ 0, x =₂ x+2, x =₃ x+3 |
| S₄ | x =₁ 0, x =₂ 0, x =₃ x+3, x =₃ 0, x =₁ x+1, x =₂ x+2 |
+++
Any serial order ends with $x$ equal to the last transaction's number: 1, 2 or 3.

- **S₁: legal.** It *is* serial (T1, T2, T3), final $x = 3$.
- **S₂: legal.** Serial in the order T2, T1, T3, final $x = 3$.
- **S₃: illegal.** Trace it: 0, 0, 1, 0, 2, 5. Final $x = 5$ can't come from any serial order.
- **S₄: illegal**, even though it ends with $x = 3$: T3 runs `x = x + 3` *before* its own `x = 0`, so T3's steps aren't in program order. A legal schedule must keep each transaction's own order, just as sequential consistency keeps each process's order.
:::

### Grouping operations: entry and release consistency

Real programs don't treat every single read and write as precious. They guard shared data with **locks**, and only look at the data while holding the lock. So enforce consistency **only at lock boundaries**, when a lock (the book calls it a **synchronization variable**) is acquired or released.

**Entry consistency**, as the slides put it, from the programmer's side:

- **Every shared data item has its own lock.** You lock an item before reading or writing it and unlock it when you're done. Nothing else: you never copy, push or refresh anything yourself.
- **Locking:** the system brings your copy of that item up to date (every change anyone has *finished* making), and only then does the lock call return. Your reads and writes on the item wait until it has.
- **Unlocking:** the system sends everything you wrote to the other replicas, then the unlock call returns.
- **Every lock call flushes, not only unlock:** locking a second item also publishes the writes you already made.
- **Everyone sees locks taken in the same order,** so two processes never hold the same lock at once.
- **An item you never lock is not covered:** it's never refreshed and never published, and you read whatever your local copy holds, however stale.

The book states the same thing as three formal rules: an acquire doesn't complete until all updates to the guarded data have arrived; exclusive (write) access needs nobody else to hold the lock, not even for reading; and after someone held it exclusively, the next holder must fetch the latest data from them.

:::example The book's entry consistency trace
Lock $L(x)$ guards $x$; lock $L(y)$ guards $y$; $U$ is unlock (release).

- P1: $L(x)\ W(x)a\ L(y)\ W(y)b\ U(x)\ U(y)$
- P2: $L(x)\ R(x)a\ R(y)\text{NIL}$
- P3: $L(y)\ R(y)b$

Is P2's $R(y)\text{NIL}$ a violation?
+++
No. P2 acquired the lock for $x$, so it is guaranteed to see $x = a$. It read $y$ **without** taking $y$'s lock, so the store promises nothing about $y$, and NIL is allowed. P3 took $y$'s lock after P1 released it, so it must see $b$. The rule of thumb: you only get guarantees for data whose lock you hold.
:::

The slides end with a question: how could entry consistency be made more or less invisible to programmers? A natural answer (the book's direction) is to hide the locks inside **distributed objects**: the runtime locks an object automatically whenever one of its methods is called and unlocks it when the method returns, so the programmer never writes a lock call.

**Release consistency** (in the book, not on the slides) is the coarser cousin: one set of rules for all shared data. When you **release** a lock, your local changes are sent out; when you **acquire** one, you bring your copies up to date first. Entry consistency moves less data, because acquiring a lock only fetches the data that lock guards.

**Consistency vs coherence** (also book only). A **coherence** model makes promises about each data item **separately**: all processes see that one item's writes in one order. A **consistency** model makes promises about a **set** of items together. With coherence alone, every item can look right on its own while a process still sees the new $x$ next to the old $y$.

### Eventual consistency

The weakest common promise: **if no updates happen for a long enough time, all replicas end up the same.** Nothing is promised about what you read in the meantime.

That sounds useless, but it fits a big class of systems where **writes are rare and write–write conflicts are rare or easy to settle**: DNS, where one owner writes each record; web caches, read-mostly catalogs, social feeds. Updates spread lazily by gossip and anti-entropy, so the system is cheap and stays available through failures.

The slides' definition is careful about conflicts: the stores are eventually consistent if, when updates stop, all updates up to that point propagate so that every replica ends up storing the same data. **Conflict resolution is not part of the propagation**; it happens **out of band**, by some other mechanism (often a person).

**Strong eventual consistency** moves conflict resolution **in band**: there is a **globally determined rule** that every replica applies the same way, so conflicting updates settle without outside help. The slides' example is **last writer wins**, using clocks synchronized with NTP to decide which update is "most recent" (simple, but the other write is silently lost). Data types designed so concurrent updates always merge, the **conflict-free replicated data types (CRDTs)** (a counter that adds increments, a set that unions), are another such rule, and lose nothing.

**Program consistency** looks at the program instead of the data. A problem $P$ is **monotonic** if, for any input sets $S \subseteq T$, its answers satisfy $P(S) \subseteq P(T)$: more input can only **add** to the answer, never take something back. A program solving a monotonic problem can start working with incomplete information and is guaranteed **never to roll back** when the missing information arrives. The slides' example is filling a shopping cart. (They note the book leaves out the "$S \subseteq T$" condition.)

In all of these, the point is the same: **avoid global synchronization**.

:::check Monotonic or not?
Replicas exchange order messages lazily. Which of these can each replica answer early without ever having to take its answer back: (a) "the set of items ordered so far," (b) "the cheapest item ordered so far," (c) "is the cart still under the 50-dollar free-shipping limit?"
+++
(a) **Monotonic**: more orders only add items, so nothing already reported is ever withdrawn. (b) **Not monotonic**: a later order can replace the answer with a cheaper item. (c) **Not monotonic**: a later item can turn "yes" into "no." Only (a) can safely be computed on incomplete information.
:::

The weak spot is a **single client that moves between replicas**: it may not see its own write, or it may see data go back in time. Client-centric models fix exactly that.

:::note CAP, briefly
Not on the slides, but useful context. If a **network partition** cuts some replicas off from the others, a replicated system must choose between **consistency** (refuse some requests rather than return out-of-date data) and **availability** (answer everything, possibly with stale or conflicting data). It can't have both during the partition. Eventual consistency is the availability choice; primary-based and quorum protocols lean toward consistency. PACELC adds the everyday half: even when the network is fine, you trade latency against consistency, because waiting for more replicas is slower.
:::

## Client-centric consistency models

### The setting

Picture one user whose requests land on different replicas over time. The slides' example: you use a distributed database through your notebook, reading and updating at location A, then continue at location B. Unless B's server is the same as A's, your updates from A may not have reached B yet, you may read newer entries than A had, and your updates at B may later conflict with those at A. What you care about is that **the entries you read and updated at A look at B the way you left them**. Lab 1's proxy sending each `GET` to any `kvnode` is the same situation. The store as a whole may only be eventually consistent. Client-centric models add promises about **what this one client sees**, which is far cheaper than making every client agree.

Notation (replicas are $L_1, L_2, \dots$; versions of $x$ are $x_1, x_2, \dots$):

- $W_1(x_1)$: process $P_1$ writes, producing version $x_1$.
- $W_2(x_1; x_2)$: $P_2$ produces $x_2$ **after** $x_1$'s writes arrived at its replica, so $x_2$ includes them. (You may also see this written $WS(x_1; x_2)$, for "write set.")
- $W_2(x_1 \mid x_2)$: $x_2$ was produced **concurrently** with $x_1$, without $x_1$'s writes.
- $R_1(x_2)$: $P_1$ reads and gets version $x_2$.

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 196" role="img" aria-label="Two diagrams with replicas L1 and L2. In (a), the client reads x1 at L1, x1 propagates to L2, and the client then reads x2 at L2, which includes x1: monotonic reads holds. In (b), x2 at L2 was produced without x1, so the client&#39;s second read misses data it already saw." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><defs><marker id="c7f5a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--muted)"/></marker></defs><text x="10.0" y="18.0" style="fill:var(--ink);font-size:13px;font-weight:700">(a) monotonic reads holds</text><text x="10.0" y="52.5" style="fill:var(--ink);font-size:13px;font-weight:700">L1</text><line x1="38.0" y1="48.0" x2="284.0" y2="48.0" style="stroke:var(--rule);stroke-width:1.5"/><line x1="74.9" y1="43.0" x2="74.9" y2="53.0" style="stroke:var(--body);stroke-width:1.6"/><text x="74.9" y="39.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">W₁(x₁)</text><line x1="148.7" y1="43.0" x2="148.7" y2="53.0" style="stroke:var(--ds);stroke-width:1.6"/><text x="148.7" y="39.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">R₁(x₁)</text><text x="10.0" y="108.5" style="fill:var(--ink);font-size:13px;font-weight:700">L2</text><line x1="38.0" y1="104.0" x2="284.0" y2="104.0" style="stroke:var(--rule);stroke-width:1.5"/><line x1="173.3" y1="99.0" x2="173.3" y2="109.0" style="stroke:var(--body);stroke-width:1.6"/><text x="173.3" y="95.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">W₂(x₁;x₂)</text><line x1="254.5" y1="99.0" x2="254.5" y2="109.0" style="stroke:var(--ds);stroke-width:1.6"/><text x="254.5" y="95.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">R₁(x₂)</text><text x="10.0" y="160.0" style="fill:var(--good);font-size:13px;font-weight:700">✓ x₂ includes x₁</text><text x="10.0" y="177.0" style="fill:var(--muted);font-size:13px">the client never goes back in time</text><line x1="80.9" y1="55.0" x2="143.3" y2="82.0" marker-end="url(#c7f5a)" style="stroke:var(--muted);stroke-width:1.3; stroke-dasharray:4 3;"/><text x="68.9" y="92.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">x₁ propagates</text><line x1="305" y1="8" x2="305" y2="192" style="stroke:var(--rule);stroke-width:1"/><text x="320.0" y="18.0" style="fill:var(--ink);font-size:13px;font-weight:700">(b) monotonic reads broken</text><text x="320.0" y="52.5" style="fill:var(--ink);font-size:13px;font-weight:700">L1</text><line x1="348.0" y1="48.0" x2="594.0" y2="48.0" style="stroke:var(--rule);stroke-width:1.5"/><line x1="384.9" y1="43.0" x2="384.9" y2="53.0" style="stroke:var(--body);stroke-width:1.6"/><text x="384.9" y="39.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">W₁(x₁)</text><line x1="458.7" y1="43.0" x2="458.7" y2="53.0" style="stroke:var(--ds);stroke-width:1.6"/><text x="458.7" y="39.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">R₁(x₁)</text><text x="320.0" y="108.5" style="fill:var(--ink);font-size:13px;font-weight:700">L2</text><line x1="348.0" y1="104.0" x2="594.0" y2="104.0" style="stroke:var(--rule);stroke-width:1.5"/><line x1="483.3" y1="99.0" x2="483.3" y2="109.0" style="stroke:var(--body);stroke-width:1.6"/><text x="483.3" y="95.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">W₂(x₁|x₂)</text><line x1="564.5" y1="99.0" x2="564.5" y2="109.0" style="stroke:var(--ds);stroke-width:1.6"/><text x="564.5" y="95.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">R₁(x₂)</text><text x="320.0" y="160.0" style="fill:var(--bad);font-size:13px;font-weight:700">✗ x₂ was made without x₁</text><text x="320.0" y="177.0" style="fill:var(--muted);font-size:13px">the client&#39;s second read misses x₁</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">Client-centric notation. Each line is a replica (L1, L2), and the red operations are one client&#39;s. W₂(x₁;x₂) means version x₂ was produced at L2 <em>after</em> x₁&#39;s writes arrived there, so x₂ includes them; W₂(x₁|x₂) means x₂ was produced concurrently, without them. The client read x₁ at L1, then moved to L2. In (a) what it reads there includes what it already saw. In (b) it doesn&#39;t: its view went backwards.</figcaption></figure>

### The four guarantees

Each one is a promise to a single process about a single item $x$:

| Guarantee | Promise | When it's missing |
|---|---|---|
| **Monotonic reads** | Once you've read a version of $x$, later reads return that version or a newer one | You read your inbox at the office in New York, then in a hotel in San Francisco, and messages you already saw have vanished (also: a calendar synced from different servers) |
| **Monotonic writes** | Your write to $x$ is applied at a replica before any later write of yours to $x$ | You update a program at server S₂, but the components it compiles and links against haven't been placed there; or versions of a replicated file get installed out of order |
| **Read your writes** | Your later reads of $x$ always see your own earlier write | You update your web page with a design tool, and the browser shows its old cached copy |
| **Writes follow reads** | Your write to $x$ goes to a replica only once it has the version of $x$ you read before writing | Reactions to a posted article appear for readers whose replica doesn't have the article yet (a read should "pull in" the write it depends on) |

The first two are about **your reads** or **your writes** keeping their own order; the last two link **your writes to your reads**.

:::check Which guarantee is broken?
(a) You edit a shared document on your laptop, then make a second edit from your phone. The phone's replica applies the second edit before the first has reached it. (b) You read a bug report, then post "fixed in build 12" on a replica that hasn't received the bug report. (c) You save a setting, and the next page load shows the old setting.
+++
(a) **Monotonic writes**: your two writes were applied out of order. (b) **Writes follow reads**: your write landed at a replica that doesn't have what you read. (c) **Read your writes**.
:::

### How they're implemented

Every write gets a globally unique **write identifier**, assigned by its **origin server** (the replica that accepted it). Each client keeps two sets:

- its **read set**: the writes behind every value it has read;
- its **write set**: the writes it has made itself.

The client **passes the relevant set to the server** with each request. Before serving it, the server pulls in **every write in that set** that it's missing (for a write, applying them in order first), does the operation, and the client updates its read or write set. The four guarantees are the four combinations of which request and which set:

| | Check the **read set** | Check the **write set** |
|---|---|---|
| **Before a read** | monotonic reads | read your writes |
| **Before a write** | writes follow reads | monotonic writes (apply those writes first) |

Sets of write identifiers grow without limit, so in practice each set is stored as a **vector timestamp**: entry $j$ is the highest write number from replica $j$ that the set includes. "Does the replica have every write in the set?" becomes "is the replica's vector at least the client's, entry by entry?", which is Chapter 5a's vector comparison.

## Replica management

### Where to put replica servers

Many possible sites, room for only a few servers. The slides give three approaches:

| Approach | How | Cost to compute |
|---|---|---|
| **First the crowd, then the stragglers** | Put the first server where it helps the most clients; put each next one where clients are still far from a server, until you run out | Costly |
| **Follow the big networks** | Rank the internet's networks by size, take the biggest, and put a server on the best-connected machine in each | Costly |
| **Draw a map and find the clusters** | Plot clients on a map where distance means delay, and drop a server wherever they bunch up | Relatively cheap |

Placement changes rarely (servers are physical), so even the costly ones can be affordable.

### Which content goes where

The slides picture three concentric rings of processes that can hold a copy:

- **Permanent replicas** (the inner ring): processes or machines that **always** have a replica, such as the servers in one cluster or a few mirror sites.
- **Server-initiated replicas**: processes that can **dynamically** host a replica **on request of another server** in the data store, according to where the requests come from.
- **Client-initiated replicas** (the outer ring): processes that host a replica **on request of a client**, that is, **client caches**. The server doesn't manage them, which is why cache consistency is a separate problem.

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 166" role="img" aria-label="A horizontal scale of request counts split by a deletion threshold and a replication threshold. Below the deletion threshold, drop the copy unless it is the last; between the thresholds, migrate it; above the replication threshold, add a copy near the requesting clients." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><rect x="30" y="76" width="170" height="28" rx="4" style="fill:var(--raise);stroke:var(--rule)"/><rect x="200" y="76" width="200" height="28" style="fill:var(--surface);stroke:var(--rule)"/><rect x="400" y="76" width="170" height="28" rx="4" style="fill:var(--ds-soft);stroke:var(--ds)"/><line x1="200" y1="66" x2="200" y2="114" style="stroke:var(--ink);stroke-width:2"/><text x="200" y="60" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">deletion threshold D</text><line x1="400" y1="66" x2="400" y2="114" style="stroke:var(--ink);stroke-width:2"/><text x="400" y="60" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">replication threshold R</text><text x="115.0" y="95" text-anchor="middle" style="fill:var(--body);font-size:13px">few requests</text><text x="300.0" y="95" text-anchor="middle" style="fill:var(--body);font-size:13px">moderate</text><text x="485.0" y="95" text-anchor="middle" style="fill:var(--body);font-size:13px">many requests</text><text x="115.0" y="134" text-anchor="middle" style="fill:var(--ds-ink);font-size:13px;font-weight:700">drop the copy here</text><text x="115.0" y="151" text-anchor="middle" style="fill:var(--muted);font-size:13px">(never the last copy)</text><text x="300.0" y="134" text-anchor="middle" style="fill:var(--ds-ink);font-size:13px;font-weight:700">migrate it</text><text x="300.0" y="151" text-anchor="middle" style="fill:var(--muted);font-size:13px">(toward the requesters)</text><text x="485.0" y="134" text-anchor="middle" style="fill:var(--ds-ink);font-size:13px;font-weight:700">add a copy near the</text><text x="485.0" y="151" text-anchor="middle" style="fill:var(--ds-ink);font-size:13px;font-weight:700">clients asking for it</text><text x="300" y="20" text-anchor="middle" style="fill:var(--muted);font-size:13px">requests for file F at server S, counted per region of clients</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">Server-initiated replication. Each server counts the requests it gets for each file and where they come from. Counts are aggregated by the server closest to the requesting clients. Too few, and the copy isn&#39;t worth keeping; a lot, and it pays to add a copy there. In between, the slides say to migrate the file toward the requesters.</figcaption></figure>

### What to send when data changes

| Send | What it is | Best when |
|---|---|---|
| **A notification** (invalidation; often used for caches) | "Your copy is out of date"; the replica fetches the new data only if someone reads it | Many writes, few reads: most new versions are never read |
| **The new data** (state transfer; the slides call it **passive replication**) | The updated value itself | Many reads per write |
| **The operation** (active replication) | "Add 10 to $x$"; every replica re-executes it | The operation is small and the data large; costs computing time at every replica |

No single approach is best; the slides stress that it depends on the available **bandwidth** and the **read-to-write ratio** at the replicas.

### Push, pull and leases

| | **Push** (server-based) | **Pull** (client-based) |
|---|---|---|
| State kept at the server | A list of every replica and cache to notify | None |
| Messages | The update (and, after an invalidation, a later fetch) | A poll, and the update if there is one |
| Response time at the client | Immediate (or one fetch after an invalidation) | Must poll and fetch: slower, and possibly stale between polls |
| Fits | Many reads per write, replicas that must be current | Few reads per write, huge numbers of clients (such as browser caches) |

Pushing to many replicas at once suits **multicast**; pulling is naturally one-to-one (**unicast**).

A **lease** combines them. The server promises to **push** updates to a client for a limited time; once the lease runs out, the client must **pull** (or renew the lease). That keeps the server's list of clients short, because expired leases drop off. How long a lease to give:

- **Age-based:** data that hasn't changed in a long time probably won't change soon, so give it a long lease.
- **Renewal-frequency-based:** clients that ask for an item often get long leases, so the server pushes to the clients that care.
- **State-based:** an overloaded server hands out short leases, so it has fewer clients to track and push to.

:::check Push or pull?
(a) A trading desk's three replicas of a price feed that must show every change at once. (b) Ten million browsers caching a news site's logo, which changes about once a year.
+++
(a) **Push**: few replicas, every change matters, and the server can easily track three subscribers. (b) **Pull** (or long, age-based leases): the server can't track ten million caches, and a rare change can wait for the next poll.
:::

### Managing replicated objects

When the replicated thing is an **object** with methods (rather than plain data), two kinds of scheduling matter:

- **Local schedules:** on one replica, invocations of the same object must not run concurrently on its internal data. Ordinary local locks are enough.
- **Global schedules:** every replica must apply the same changes in the same order, so no two independent invocations may run on different replicas at the same time. That needs **deterministic thread scheduling**: the same invocations, the same interleaving, everywhere.

A subtle problem appears when one replicated object **calls another** replicated object:

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 240" role="img" aria-label="Left: three replicas of object A each send the call to all three replicas of object B, so B runs it three times. Right: only A1, the coordinator of A, sends the call to B1, the coordinator of B, and the reply comes back the same way." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><defs><marker id="c7f11a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--ds)"/></marker><marker id="c7f11b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--muted)"/></marker></defs><text x="140" y="16" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">(a) every replica of A calls B</text><rect x="20" y="52" width="90" height="150" rx="10" style="fill:var(--raise);stroke:var(--rule)"/><text x="65" y="44" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">object A</text><rect x="32.0" y="64.0" width="66.0" height="34.0" rx="6" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="65.0" y="85.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">A1</text><rect x="32.0" y="110.0" width="66.0" height="34.0" rx="6" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="65.0" y="131.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">A2</text><rect x="32.0" y="156.0" width="66.0" height="34.0" rx="6" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="65.0" y="177.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">A3</text><rect x="170" y="52" width="90" height="150" rx="10" style="fill:var(--raise);stroke:var(--rule)"/><text x="215" y="44" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">object B</text><rect x="182.0" y="64.0" width="66.0" height="34.0" rx="6" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="215.0" y="85.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">B1</text><rect x="182.0" y="110.0" width="66.0" height="34.0" rx="6" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="215.0" y="131.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">B2</text><rect x="182.0" y="156.0" width="66.0" height="34.0" rx="6" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="215.0" y="177.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">B3</text><line x1="98.0" y1="81.0" x2="180.0" y2="81.0" marker-end="url(#c7f11a)" style="stroke:var(--ds);stroke-width:1.1;"/><line x1="98.0" y1="81.0" x2="180.0" y2="127.0" marker-end="url(#c7f11a)" style="stroke:var(--ds);stroke-width:1.1;"/><line x1="98.0" y1="81.0" x2="180.0" y2="173.0" marker-end="url(#c7f11a)" style="stroke:var(--ds);stroke-width:1.1;"/><line x1="98.0" y1="127.0" x2="180.0" y2="81.0" marker-end="url(#c7f11a)" style="stroke:var(--ds);stroke-width:1.1;"/><line x1="98.0" y1="127.0" x2="180.0" y2="127.0" marker-end="url(#c7f11a)" style="stroke:var(--ds);stroke-width:1.1;"/><line x1="98.0" y1="127.0" x2="180.0" y2="173.0" marker-end="url(#c7f11a)" style="stroke:var(--ds);stroke-width:1.1;"/><line x1="98.0" y1="173.0" x2="180.0" y2="81.0" marker-end="url(#c7f11a)" style="stroke:var(--ds);stroke-width:1.1;"/><line x1="98.0" y1="173.0" x2="180.0" y2="127.0" marker-end="url(#c7f11a)" style="stroke:var(--ds);stroke-width:1.1;"/><line x1="98.0" y1="173.0" x2="180.0" y2="173.0" marker-end="url(#c7f11a)" style="stroke:var(--ds);stroke-width:1.1;"/><text x="140" y="228" text-anchor="middle" style="fill:var(--bad);font-size:13px;font-weight:700">B runs the call 3 times</text><line x1="300" y1="8" x2="300" y2="234" style="stroke:var(--rule);stroke-width:1"/><text x="455" y="16" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">(b) one coordinator per group</text><rect x="330" y="52" width="90" height="150" rx="10" style="fill:var(--raise);stroke:var(--rule)"/><text x="375" y="44" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">object A</text><rect x="342.0" y="64.0" width="66.0" height="34.0" rx="6" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="375.0" y="85.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">A1</text><rect x="342.0" y="110.0" width="66.0" height="34.0" rx="6" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="375.0" y="131.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">A2</text><rect x="342.0" y="156.0" width="66.0" height="34.0" rx="6" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="375.0" y="177.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">A3</text><rect x="490" y="52" width="90" height="150" rx="10" style="fill:var(--raise);stroke:var(--rule)"/><text x="535" y="44" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">object B</text><rect x="502.0" y="64.0" width="66.0" height="34.0" rx="6" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="535.0" y="85.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">B1</text><rect x="502.0" y="110.0" width="66.0" height="34.0" rx="6" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="535.0" y="131.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">B2</text><rect x="502.0" y="156.0" width="66.0" height="34.0" rx="6" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="535.0" y="177.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">B3</text><line x1="408.0" y1="74.0" x2="500.0" y2="74.0" marker-end="url(#c7f11a)" style="stroke:var(--ds);stroke-width:2;"/><line x1="500.0" y1="90.0" x2="408.0" y2="90.0" marker-end="url(#c7f11b)" style="stroke:var(--muted);stroke-width:1.4; stroke-dasharray:4 3;"/><text x="455" y="66" text-anchor="middle" style="fill:var(--muted);font-size:13px">call</text><text x="455" y="106" text-anchor="middle" style="fill:var(--muted);font-size:13px">reply</text><text x="455" y="228" text-anchor="middle" style="fill:var(--good);font-size:13px;font-weight:700">B runs it once; replies reach all of A</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">Replicated objects calling replicated objects. (a) If every replica of A forwards its call, B&#39;s replicas run the same operation three times (bad for &quot;add 10&quot;). (b) Each group&#39;s coordinator (shaded) forwards one call and one reply; the other replicas of A get the reply from their coordinator, and B&#39;s coordinator passes the request on within its own group.</figcaption></figure>

The fix is to give each group a **coordinator**: only A's coordinator forwards the call, B's coordinator hands it to B's replicas, and the reply comes back through the coordinators to every replica of A.

## Consistency protocols

A consistency model says **what** readers may see; a protocol is **how** the replicas make that true.

### Protocols for continuous consistency

**Bounding numerical deviation.** The slides' setting: writes land at whichever replica is nearest and spread lazily, so a replica's value is only as good as the updates that have reached it, and no replica knows the true total without asking everyone. The protocol **divides up an error budget**:

1. Each replica declares a **budget** $\delta$: the most it will tolerate being short by.
2. That budget is split evenly among the $N - 1$ **other** servers, one share of $\delta/(N-1)$ each.
3. Each server watches how much weight of its **own** updates that replica hasn't seen yet.
4. When a server's unsent work for that replica exceeds its share, it **pushes its log** over.

No server ever computes the true value; each one only polices its own contribution to someone else's error, which is what makes this cheap.

Why $\delta/(N-1)$? A replica can be missing updates from each of the $N - 1$ other servers. If each of them keeps its unseen share at or below $\delta/(N-1)$, the total any replica is missing is at most $(N-1) \cdot \delta/(N-1) = \delta$.

**Bounding staleness.** Each replica remembers when it last heard from every other replica; if that is longer ago than the staleness bound, it pulls.

**Bounding ordering deviation.** Each replica limits how many tentative writes it holds. When the limit is reached, it stops accepting new ones and runs an agreement protocol with the others to commit the waiting writes in one final order.

:::check Picking the trigger
Four replicas share a counter with a numerical bound $\delta = 12$. After how much unseen weight must each replica push its own updates to another replica?
+++
$\delta/(N-1) = 12/3 = 4$. Each replica may be missing up to 4 from each of the other three, so at most 12 in total.
:::

### Primary-based protocols

Every data item has one **primary** copy that coordinates all writes to it. Because one place decides the order of writes, everyone applies them in the same order, which gives **sequential consistency**.

**Remote-write (primary-backup).** The primary stays put; writes travel to it. It's traditionally used in distributed databases and file systems that need a high degree of fault tolerance, and the replicas are often on the same LAN.

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 260" role="img" aria-label="Client 1 sends a write to backup B1, which forwards it to the primary. The primary sends the update to B1 and B2, waits for both to confirm, and then B1 tells the client the write is complete. Client 2 reads x from its local backup." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><defs><marker id="c7f7a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--ds)"/></marker><marker id="c7f7b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--muted)"/></marker></defs><rect x="10.0" y="30.0" width="96.0" height="44.0" rx="8" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="58.0" y="48.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Client 1</text><text x="58.0" y="65.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">writes x</text><rect x="10.0" y="186.0" width="96.0" height="44.0" rx="8" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="58.0" y="204.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Client 2</text><text x="58.0" y="221.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">reads x</text><rect x="170.0" y="30.0" width="112.0" height="44.0" rx="8" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="226.0" y="56.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Backup B1</text><rect x="400.0" y="108.0" width="120.0" height="44.0" rx="8" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="460.0" y="134.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Primary for x</text><rect x="170.0" y="186.0" width="112.0" height="44.0" rx="8" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="226.0" y="212.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Backup B2</text><line x1="108.0" y1="52.0" x2="166.0" y2="52.0" marker-end="url(#c7f7a)" style="stroke:var(--ds);stroke-width:1.8;"/><circle cx="137.0" cy="40.0" r="9" style="fill:var(--ds)"/><text x="137.0" y="44.3" text-anchor="middle" style="fill:var(--surface);font-size:11.5px;font-weight:700">1</text><line x1="284.0" y1="52.0" x2="398.0" y2="118.0" marker-end="url(#c7f7a)" style="stroke:var(--ds);stroke-width:1.8;"/><circle cx="340.0" cy="72.0" r="9" style="fill:var(--ds)"/><text x="340.0" y="76.3" text-anchor="middle" style="fill:var(--surface);font-size:11.5px;font-weight:700">2</text><path d="M400.0,132.0 Q329.4,119.2 286.0,62.0" marker-end="url(#c7f7a)" style="stroke:var(--ds);stroke-width:1.6;fill:none"/><circle cx="330.0" cy="120.0" r="9" style="fill:var(--ds)"/><text x="330.0" y="124.3" text-anchor="middle" style="fill:var(--surface);font-size:11.5px;font-weight:700">3</text><line x1="400.0" y1="142.0" x2="286.0" y2="198.0" marker-end="url(#c7f7a)" style="stroke:var(--ds);stroke-width:1.6;"/><circle cx="340.0" cy="160.0" r="9" style="fill:var(--ds)"/><text x="340.0" y="164.3" text-anchor="middle" style="fill:var(--surface);font-size:11.5px;font-weight:700">3</text><path d="M286.0,214.0 Q359.3,205.7 412.0,154.0" marker-end="url(#c7f7b)" style="stroke:var(--muted);stroke-width:1.3; stroke-dasharray:4 3;fill:none"/><circle cx="370.0" cy="206.0" r="9" style="fill:var(--muted)"/><text x="370.0" y="210.3" text-anchor="middle" style="fill:var(--surface);font-size:11.5px;font-weight:700">4</text><path d="M296.0,38.0 Q368.0,45.0 410.0,104.0" marker-end="url(#c7f7b)" style="stroke:var(--muted);stroke-width:1.3; stroke-dasharray:4 3;fill:none"/><circle cx="372.0" cy="50.0" r="9" style="fill:var(--muted)"/><text x="372.0" y="54.3" text-anchor="middle" style="fill:var(--surface);font-size:11.5px;font-weight:700">4</text><line x1="166.0" y1="64.0" x2="108.0" y2="64.0" marker-end="url(#c7f7b)" style="stroke:var(--muted);stroke-width:1.6; stroke-dasharray:4 3;"/><circle cx="137.0" cy="78.0" r="9" style="fill:var(--muted)"/><text x="137.0" y="82.3" text-anchor="middle" style="fill:var(--surface);font-size:11.5px;font-weight:700">5</text><line x1="108.0" y1="208.0" x2="166.0" y2="208.0" marker-end="url(#c7f7a)" style="stroke:var(--ds);stroke-width:1.4;"/><line x1="166.0" y1="220.0" x2="108.0" y2="220.0" marker-end="url(#c7f7b)" style="stroke:var(--muted);stroke-width:1.2; stroke-dasharray:4 3;"/><text x="137" y="244" text-anchor="middle" style="fill:var(--muted);font-size:13px">read: local copy</text><text x="440" y="186" style="fill:var(--muted);font-size:13px">1 write request</text><text x="440" y="202" style="fill:var(--muted);font-size:13px">2 forward to primary</text><text x="440" y="218" style="fill:var(--muted);font-size:13px">3 tell backups to update</text><text x="440" y="234" style="fill:var(--muted);font-size:13px">4 backups confirm</text><text x="440" y="250" style="fill:var(--muted);font-size:13px">5 write completed</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">Remote-write (primary-backup), numbered as in the book. Every write for x goes to x&#39;s primary, wherever the client connected (1, 2). The primary updates the backups (3) and waits until they all confirm (4) before the write counts as done (5). Reads are served by whichever copy is nearest. One primary orders all writes, so every copy applies them in the same order.</figcaption></figure>

The write blocks until every backup has confirmed. That's slow but safe: when the client hears "done," the update survives the primary crashing. A **non-blocking** variant acknowledges the client as soon as the primary has updated its own copy: faster, but an update can be lost if the primary dies before passing it on.

**Local-write.** The primary **moves** to whoever wants to write. The book's sequence:

1. A process asks to write $x$.
2. The primary copy of $x$ moves to that process's server.
3. The write is acknowledged as complete.
4. The new primary tells the backups to update.
5. The backups acknowledge.

Successive writes by the same process are now local. That suits **mobile computing in disconnected mode**, the slides' example: ship all the relevant files to the user before disconnecting (taking the primary), work offline, and update the backups later.

:::example Counting a primary-backup write
A client sends a write directly to the primary; there are 4 backups. Counting every message until the client hears "done," how many messages are there, and which of them does the client wait for?
+++
1 request + 4 updates + 4 acknowledgments from the backups + 1 "done" to the client = **10 messages**. The client waits for all of them, because the primary only answers after the slowest backup has confirmed. That's the blocking cost.
:::

### Replicated-write protocols

Here writes can be carried out at **several** replicas instead of being funneled through one primary.

**Active replication.** Send each **operation** to every replica, and each replica executes it. Two requirements:

- All replicas must apply the operations in the **same order**: totally ordered multicast with Lamport timestamps (Chapter 5a), or a **sequencer**, a single process that stamps each operation with the next sequence number.
- Each operation must be **deterministic**: the same input must give the same result on every replica (no local clock reads, no random numbers), or the copies drift apart even with identical order.

**Quorum-based protocols (Gifford).** Each copy carries a **version number**. To **write**, a client must get a **write quorum** of $N_W$ replicas to accept, and the new version number is one more than the highest it saw. To **read**, it must contact a **read quorum** of $N_R$ replicas and use the copy with the highest version. With $N$ replicas, two rules:

$$N_R + N_W > N \quad\text{(no read–write conflicts)} \qquad\qquad N_W > N/2 \quad\text{(no write–write conflicts)}$$

Both are the pigeonhole principle. If $N_R + N_W > N$, a read set and a write set chosen from $N$ replicas can't fit side by side without sharing a member, so every read reaches at least one replica that has the latest write. If $N_W > N/2$, two write sets can't be disjoint either, so two conflicting writes can't both succeed without one seeing the other.

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 252" role="img" aria-label="Three grids of 12 replicas labeled A to L. In (a), a write quorum of 10 and a read quorum of 3 that overlaps it. In (b), two write quorums of 6, A to F and G to L, that do not overlap. In (c), a read quorum of one replica and a write quorum of all 12." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><text x="100" y="18" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">(a) N<tspan baseline-shift="sub" font-size="10">R</tspan> = 3, N<tspan baseline-shift="sub" font-size="10">W</tspan> = 10</text><text x="100" y="35" text-anchor="middle" style="fill:var(--muted);font-size:13px">correct</text><circle cx="32" cy="64" r="17" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="32" y="68.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">A</text><circle cx="78" cy="64" r="17" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="78" y="68.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">B</text><circle cx="124" cy="64" r="17" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="124" y="68.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">C</text><circle cx="170" cy="64" r="17" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="170" y="68.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">D</text><circle cx="32" cy="110" r="17" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="32" y="114.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">E</text><circle cx="78" cy="110" r="17" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="78" y="114.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">F</text><circle cx="124" cy="110" r="17" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><circle cx="124" cy="110" r="21" style="stroke:var(--ink);stroke-width:2"/><text x="124" y="114.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">G</text><circle cx="170" cy="110" r="17" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="170" y="114.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">H</text><circle cx="32" cy="156" r="17" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="32" y="160.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">I</text><circle cx="78" cy="156" r="17" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="78" y="160.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">J</text><circle cx="124" cy="156" r="17" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.4"/><circle cx="124" cy="156" r="21" style="stroke:var(--ink);stroke-width:2"/><text x="124" y="160.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">K</text><circle cx="170" cy="156" r="17" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.4"/><circle cx="170" cy="156" r="21" style="stroke:var(--ink);stroke-width:2"/><text x="170" y="160.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">L</text><text x="100" y="208" text-anchor="middle" style="fill:var(--good);font-size:13px;font-weight:700">✓ every read meets every write</text><text x="300" y="18" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">(b) N<tspan baseline-shift="sub" font-size="10">R</tspan> = 7, N<tspan baseline-shift="sub" font-size="10">W</tspan> = 6</text><text x="300" y="35" text-anchor="middle" style="fill:var(--muted);font-size:13px">write–write conflict</text><circle cx="232" cy="64" r="17" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="232" y="68.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">A</text><circle cx="278" cy="64" r="17" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="278" y="68.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">B</text><circle cx="324" cy="64" r="17" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="324" y="68.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">C</text><circle cx="370" cy="64" r="17" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="370" y="68.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">D</text><circle cx="232" cy="110" r="17" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="232" y="114.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">E</text><circle cx="278" cy="110" r="17" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="278" y="114.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">F</text><circle cx="324" cy="110" r="17" style="fill:var(--raise);stroke:var(--body);stroke-width:1.4;stroke-dasharray:3 2"/><text x="324" y="114.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">G</text><circle cx="370" cy="110" r="17" style="fill:var(--raise);stroke:var(--body);stroke-width:1.4;stroke-dasharray:3 2"/><text x="370" y="114.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">H</text><circle cx="232" cy="156" r="17" style="fill:var(--raise);stroke:var(--body);stroke-width:1.4;stroke-dasharray:3 2"/><text x="232" y="160.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">I</text><circle cx="278" cy="156" r="17" style="fill:var(--raise);stroke:var(--body);stroke-width:1.4;stroke-dasharray:3 2"/><text x="278" y="160.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">J</text><circle cx="324" cy="156" r="17" style="fill:var(--raise);stroke:var(--body);stroke-width:1.4;stroke-dasharray:3 2"/><text x="324" y="160.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">K</text><circle cx="370" cy="156" r="17" style="fill:var(--raise);stroke:var(--body);stroke-width:1.4;stroke-dasharray:3 2"/><text x="370" y="160.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">L</text><text x="300" y="208" text-anchor="middle" style="fill:var(--bad);font-size:13px;font-weight:700">✗ two writes, no overlap</text><text x="500" y="18" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">(c) N<tspan baseline-shift="sub" font-size="10">R</tspan> = 1, N<tspan baseline-shift="sub" font-size="10">W</tspan> = 12</text><text x="500" y="35" text-anchor="middle" style="fill:var(--muted);font-size:13px">read one, write all</text><circle cx="432" cy="64" r="17" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="432" y="68.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">A</text><circle cx="478" cy="64" r="17" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="478" y="68.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">B</text><circle cx="524" cy="64" r="17" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="524" y="68.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">C</text><circle cx="570" cy="64" r="17" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="570" y="68.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">D</text><circle cx="432" cy="110" r="17" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="432" y="114.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">E</text><circle cx="478" cy="110" r="17" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><circle cx="478" cy="110" r="21" style="stroke:var(--ink);stroke-width:2"/><text x="478" y="114.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">F</text><circle cx="524" cy="110" r="17" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="524" y="114.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">G</text><circle cx="570" cy="110" r="17" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="570" y="114.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">H</text><circle cx="432" cy="156" r="17" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="432" y="160.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">I</text><circle cx="478" cy="156" r="17" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="478" y="160.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">J</text><circle cx="524" cy="156" r="17" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="524" y="160.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">K</text><circle cx="570" cy="156" r="17" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="570" y="160.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">L</text><text x="500" y="208" text-anchor="middle" style="fill:var(--good);font-size:13px;font-weight:700">✓ but one crash stops writes</text><circle cx="40" cy="238" r="9" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="56" y="242.5" style="fill:var(--body);font-size:13px">a write quorum</text><circle cx="190" cy="238" r="9" style="fill:var(--raise);stroke:var(--body);stroke-width:1.4;stroke-dasharray:3 2"/><text x="206" y="242.5" style="fill:var(--body);font-size:13px">a second, concurrent write quorum</text><circle cx="460" cy="238" r="11" style="stroke:var(--ink);stroke-width:2"/><text x="478" y="242.5" style="fill:var(--body);font-size:13px">a read quorum</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">Gifford&#39;s quorums with N = 12 replicas, the book&#39;s three cases. (a) Any 3 replicas you read must include at least one of the 10 that took the last write, because 3 + 10 &gt; 12: even if you happen to pick K and L, the third one (here G) is up to date. (b) Reads are still safe (7 + 6 &gt; 12), but two writes can each collect 6 replicas with no replica in common, so neither knows about the other. (c) Reads are as cheap as possible; every write needs all 12 replicas up.</figcaption></figure>

Quorums also set how many crashes each operation survives: a **write** still succeeds with up to $N - N_W$ replicas down, and a **read** with up to $N - N_R$. Read one, write all (**ROWA**) makes reads cheap and lets one crashed replica stop every write; bigger read quorums buy write availability.

:::example The book's three quorum choices ($N = 12$)
(a) $N_R = 3, N_W = 10$ (b) $N_R = 7, N_W = 6$ (c) $N_R = 1, N_W = 12$. Which are correct, and how many replicas can be down for writes to still work in each?
+++
(a) $3 + 10 = 13 > 12$ ✓ and $10 > 6$ ✓. **Correct.** Writes survive $12 - 10 = 2$ failures.

(b) $7 + 6 = 13 > 12$ ✓ but $6 > 6$ ✗. **Write–write conflicts are possible:** two writes can each gather 6 disjoint replicas. (Writes would survive 6 failures, which is the temptation.)

(c) $1 + 12 > 12$ ✓ and $12 > 6$ ✓. **Correct**: this is ROWA. Writes survive **0** failures.
:::

:::tool quorum
:::

:::check Design a quorum
$N = 7$. What is the smallest write quorum, and then the smallest read quorum that goes with it? How many failures can reads and writes each survive?
+++
$N_W > 3.5$, so $N_W = 4$. Then $N_R + 4 > 7$, so $N_R = 4$. Writes survive $7 - 4 = 3$ failures and so do reads. A majority for both is the balanced choice.
:::

### Cache-coherence protocols

Caches are replicas the client controls. Two design questions:

- **Detection:** *when* is a stale copy noticed? Before the program runs, when the cached item is used (check with the server first), or while a transaction runs, checking at commit time.
- **Enforcement:** *how* are copies kept in line? Don't cache shared data at all; **invalidate** other copies when one is written; or **propagate** the update to them.

For writes the choice is the one from your Computer Architecture course. **Write-through** caches send every write to the server immediately, so the server is always current. **Write-back** caches hold writes and send them later: fewer messages and faster writes, but a crash loses what hadn't been sent, and other clients see old data in the meantime.

## Example: caching and replication on the Web

The Web is mostly eventual consistency with client-centric patches:

- **Client-side caches** sit in the **browser** and at the client's site, notably in a **web proxy**.
- **Caches at internet providers** reduce traffic between providers and speed up clients. They can get nasty when a request has to pass through many providers.
- **Cooperative caching:** proxies check each other's caches before going to the origin server.
- **Keeping caches fresh.** Two options on the slides. Option 1: the cache **contacts the origin server** to check whether its copy is still up to date (a **conditional GET**: "send it only if it changed since this time," which costs a round trip but no data if nothing changed). Option 2: give each cached page an **expiration time** based on how long ago it was last modified, $T_\text{expire} = \alpha\,(T_\text{cached} - T_\text{last modified}) + T_\text{cached}$ with $\alpha = 0.2$; until then the page counts as valid. That's age-based leases again.
- **Content delivery networks (CDNs)** keep replicas of a site's content on edge servers around the world, and use DNS to send each client to a nearby one: Chapter 6's naming, used for replica selection.
- Pages built from a **database** are harder. The slides compare three ways to serve them from edge servers:

| Edge holds | How a query is answered | Catch |
|---|---|---|
| **A database copy** | The edge has the same data as the origin and answers anything | Every write must reach every edge |
| **A content-aware cache** | The edge checks whether a normal query can be answered from the data it has cached | The server must know which data is cached at each edge |
| **A content-blind cache** | The edge stores each query with its result, and returns the result when exactly the same query comes again | Only exact repeats hit; invalidation is coarse |

:::lab Lab 2 in these terms
Lab 2's three nodes hold replicas of the store, and CP5 (due Wed 12/2, with Lab 2) makes a `put` commit on all three through two-phase commit. If a `put` only reports success after all three nodes have committed it, and a `get` reads one node, that's read one, write all: any later `get` sees the `put`, wherever the proxy sends it, which fixes Lab 1's 404. The price is the read-one, write-all trade-off: a `put` can't finish if any node is down, and two-phase commit can block waiting for a crashed coordinator (Chapter 8). The other cost is the one from the top of this page: a replicated write waits on more nodes, so write latency rises even though reads could go anywhere. (The planned Lab 2 performance report that would have measured this was dropped on 11/26, but the trade-off is still fair game on the final.)
:::

## What the Quiz 7 answer key adds

Dr. Grabs posted an answer key for Quiz 7 on 11/29, with a rationale for every answer, and walked through it in the 11/30 lab session. It's the clearest statement of how he expects these questions to be reasoned, so it's worth knowing even if you've done the checks above.

:::warn The "signature" errata (Quiz 7, question 1)
The quiz defined a signature as the prints **in the order they happen**. The textbook (page 399) defines it as **P1's output, then P2's, then P3's**, whatever order the prints happened in; Figure 7.5 shows a run that prints 010111 but has signature 110101. The two definitions give different answers, so the question was dropped and everyone got full credit. This page uses the textbook's definition. The rule that holds under both: **whichever process prints last has seen all three writes**, so at least one of the three pairs in any possible signature is 11.
:::

**Data-centric questions.** Linearizable implies sequentially consistent, which implies causally consistent. So a correct answer always ticks a *suffix* of the three (all three; sequential and causal; causal only; or none), and "linearizable but not causal" is impossible. The duration of each write (drawn as a grey box) matters **only** for linearizability.

| Schedule (writes on $x$; reads by other processes, later) | Valid under | Why |
|---|---|---|
| $W_1(x)a$ then $W_2(x)b$, not overlapping; $P_3$ and $P_4$ both read $b$, $b$ | All three | $W(x)a$, $W(x)b$, then the reads explains everything and respects real time |
| $W_1(x)a$ and $W_2(x)b$ **overlap** in time; $P_3$ later reads $a$ | All three | Overlapping writes may be linearized in either order: $W(x)b$, $W(x)a$, $R(x)a$ |
| Same, but $W_1(x)a$ **finishes before** $W_2(x)b$ starts; $P_3$ later reads $a$ | Sequential and causal | Real time forces $a$ before $b$, so a later read must see $b$ to be linearizable; sequential consistency ignores real time |
| Concurrent $W_1(x)a$ and $W_2(x)b$; $P_3$ reads $a$ then $b$, $P_4$ reads $b$ then $a$ | Causal only | Concurrent writes may be seen in different orders under causal consistency, but no single total order exists |
| $P_2$ reads $a$ and then writes $b$; $P_3$ reads $b$ then $a$ | None | The read makes $W(x)a \to W(x)b$ causal, so everyone must see $a$ first |
| Same, but $P_3$ reads $a$ then $b$ (like $P_4$) | Sequential and causal | Everyone agrees on $a$ before $b$. Not linearizable: $W(x)b$ had finished before $P_3$'s first read began, so that read should have returned $b$ |

The pairs differ in one detail each (the gap between two writes; the order of one process's two reads), which is exactly the kind of change to look for on the final.

**Client-centric questions.** The key's method for checking a guarantee: version $x_j$ is at least as recent as $x_i$ **only if you can walk from $x_i$ to $x_j$ through a chain of ";" links**. A "|" anywhere on the way breaks the chain, and so does a missing link; with no chain, neither version is more recent. Check each guarantee by looking only at the one process's own operations, left to right:

- **Monotonic reads:** every later read returns the same version or a more recent one.
- **Monotonic writes:** the later write's version is more recent than the earlier write's.
- **Read your writes:** every later read returns a version at least as recent as what the process wrote.
- **Writes follow reads:** the write produces a version more recent than every version the process read before it.

:::example The key's last two questions
Process 1 writes $x_1$ at copy $L_1$ and later reads $x_1$ there. Then it moves to copy $L_2$, where process 2 has written $x_2$, reads $x_2$, and writes $x_3$. (a) At $L_2$, the history is $W_2(x_1;x_2)$, $R_1(x_2)$, $W_1(x_2 \mid x_3)$. (b) At $L_2$, it is $W_2(x_1 \mid x_2)$, $R_1(x_2)$, $W_1(x_1;x_3)$. Which guarantees hold in each?
+++
(a) **Monotonic reads and read your writes.** $x_1 ; x_2$ is a chain, so the second read ($x_2$) is more recent than the first ($x_1$) and than process 1's own write ($x_1$). Both write guarantees fail: $x_3$ conflicts with $x_2$, so no chain runs from $x_1$ to $x_3$, and the write isn't on a version at least as recent as the $x_2$ just read.

(b) **Monotonic writes only.** $x_2$ conflicts with $x_1$, so the second read is neither the same as nor more recent than the first, and doesn't reflect process 1's write. $x_3$ follows $x_1$ directly, so the two writes are in order. Writes follow reads still fails: $x_3$ reaches back past the $x_2$ that was read.

Same four operations in the same places; only the two separators changed.
:::

## Choosing a model and a protocol

| The application needs | Model | Typical protocol | Example |
|---|---|---|---|
| Behave exactly like one copy | Linearizable | Primary-backup, quorums with real-time ordering | Lock service, account balance |
| Everyone agrees on one order of updates | Sequential | Primary-based, active replication with total order | Replicated state machine |
| Replies never appear before what they reply to | Causal | Vector timestamps, causally ordered multicast | Comments, chat |
| Shared data only matters under a lock | Entry or release | Fetch at acquire, push at release | Distributed shared objects |
| Cheap, always available, read-mostly | Eventual (plus client-centric guarantees for each user) | Gossip, anti-entropy, push/pull, leases | DNS, web caches, mail |
| A bounded amount of drift is fine | Continuous | Push when unseen weight exceeds $\delta/(N-1)$; pull when too stale | Prices, scores, sensor data |

## What to be able to do by the final

| Skill | Where on this page |
|---|---|
| State the two reasons to replicate and the dilemma | "Why replicate, and what it costs" |
| Decide whether a history is sequentially consistent, causally consistent, both or neither | The two timeline figures and their checks |
| Explain why a signature like `000000` is impossible | "Three processes, 90 possible runs" |
| List the possible results of a two-process schedule, and say what linearizability adds | "How tricky can it get?" and the linearizability check |
| Decide whether a transaction schedule is serializable | "The slides' four schedules" |
| Compute order and numerical deviation for a conit | The refueling conit and its check |
| Explain entry consistency from the lock trace; define strong eventual consistency and monotonic problems | "The book's entry consistency trace", "Eventual consistency" |
| Name the client-centric guarantee a scenario breaks, and the check that enforces it | "The four guarantees" and the read set / write set table |
| Compare the three placement approaches; choose between invalidation, state and operation; push, pull and leases; explain replicated invocations | "Replica management" |
| Trace and count a primary-backup write; describe local-write | "Primary-based protocols" |
| Check quorum rules and failure tolerance for a given $N$ | "Replicated-write protocols" and the quorum tool |

:::sheet
**Why replicate:** reliability (switch to another copy while repairing; majority vote) + performance (size, geography). Conflicting ops (read–write, write–write) must run in the same order everywhere. **Dilemma:** identical copies need global synchronization on every write → writes as slow as the slowest replica → relax consistency to what the application needs.

**Continuous** (per **conit**): numerical deviation (value or # unseen updates) · staleness · ordering (# tentative writes). Big conit → false sharing. Slides' refueling conit: A (11,5): order dev 3, numerical dev (2, 70+412=482); B (0,8): order dev 1, (3, 50+78+558=686). Error budget δ split over N−1 others: push your log to a replica when its unseen weight of yours > δ/(N−1).

**Sequential:** one interleaving all processes agree on, each program's order kept; real time irrelevant. Violation: two processes saw two writes in opposite orders. 3-process print example: 6!/(2!2!2!) = 90 runs; last statement is a print → some "11", so 000000 impossible; 001001 impossible (cycle). Two-process example (W1(x)a W1(y)a | W2(y)b W2(x)b, then read x, y): 6 orders, results (b,b), (b,a)×4, (a,a); never (a,b). **Linearizable:** each op takes effect at an instant between its start and end = sequential + real time; slides' schedule → 4 orders, only (b,a) (book v4.03 Fig. 7.7 is buggy). **Serializable:** schedule's result = some serial order AND each transaction's steps in order (S₃ → 5 illegal; S₄ illegal: T3 out of order).

**Causal:** causally related writes (same process; read-then-write; transitive) seen in the same order by all; concurrent writes in any order. Vector timestamps; hold a write until its predecessors are applied. **Entry:** one lock per item; lock = bring my copy up to date, then return; unlock = send my writes, then return; every lock call also flushes earlier writes; never-locked items never refreshed (NIL is legal). Transparent via distributed objects. **Release:** push at release, pull at acquire, all shared data. **Coherence** = per item; **consistency** = across items. **Eventual:** agree once writes stop; conflict resolution out of band. **Strong eventual:** global in-band rule (last writer wins via NTP; CRDTs). **Monotonic problem:** $S \subseteq T \Rightarrow P(S) \subseteq P(T)$; start early, never roll back (shopping cart). **CAP:** under a partition pick C or A; PACELC: else latency vs consistency.

**Client-centric** (one process, one item, across replicas): $W_2(x_1;x_2)$ includes $x_1$, $W_2(x_1 \mid x_2)$ doesn't. **Monotonic reads** (never older than read) · **monotonic writes** (own writes in order) · **read your writes** · **writes follow reads** (write only where the read version is). Client passes its set to the server; server pulls in missing writes first. Before a read: read set (MR), write set (RYW). Before a write: read set (WFR), write set (MW). Write IDs from the origin server; sets as vector timestamps.

**Placement:** crowd-then-stragglers (costly) · biggest networks (costly) · delay map + clusters (cheap). Rings: permanent (always) · server-initiated (on another server's request; < D drop, > R replicate, between migrate) · client-initiated (client caches). **Send:** invalidation (caches; writes ≫ reads) · data = passive replication (reads ≫ writes) · operation = active replication; depends on bandwidth and read/write ratio. Replicated objects: local schedules (local locks) + global schedules (deterministic threads); replicated invocations → coordinator per group. **Push** (server keeps client list; immediate; multicast) vs **pull** (stateless; poll; unicast). **Leases:** push until expiry, then pull; age-, renewal-, state-based.

**Primary-based:** remote-write/primary-backup (1 request, forward, update all backups, wait for all acks, done; blocking; sequential; databases and file systems, often one LAN; non-blocking variant can lose writes) · local-write (primary migrates to the writer; disconnected mobile work). **Active replication:** same order everywhere (total-order multicast or sequencer) + deterministic operations. **Quorums:** $N_R+N_W>N$ (read–write), $N_W>N/2$ (write–write); highest version wins. Writes survive $N-N_W$ failures, reads $N-N_R$. $N=12$: (3,10) ok · (7,6) write–write conflict · (1,12) ROWA. $N = 7$: (4,4).

**Cache coherence:** detection (when) vs enforcement (forbid, invalidate, propagate); write-through vs write-back. **Web:** browser, proxy and provider caches; cooperative caching; freshness by asking the origin (conditional GET) or $T_\text{expire}=\alpha(T_\text{cached}-T_\text{last mod})+T_\text{cached}$, $\alpha=0.2$. Edge: full database copy · content-aware cache · content-blind cache. CDN edge chosen via DNS.
:::

:::pitfalls
- Thinking sequential consistency must follow real time. That's linearizability. Sequential consistency only needs *some* order that everybody agrees on.
- Calling two writes concurrent when the second process **read** the first value before writing. The read makes them causally related.
- Forgetting that causal links are transitive: if $a \to b$ and $b \to c$, everyone must see $a$ before $c$ too.
- Thinking entry consistency promises anything about data read **without** its lock. It doesn't; NIL is a legal answer.
- Using only $N_R + N_W > N$ and forgetting $N_W > N/2$. The (7, 6) quorum passes the first rule and fails the second.
- Writing $N_W \ge N/2$ instead of $N_W > N/2$. With $N = 12$, 6 is not enough.
- Mixing up monotonic reads (don't go back in time on *reads*) with read-your-writes (see *your own* writes).
- Mixing up which set is checked: reads check the **read set** for monotonic reads but the **write set** for read your writes.
- Writing "push = pull by the server." Push needs the server to keep state about clients; pull doesn't.
- Saying primary-backup gives linearizability for free. With local reads at backups, a read can return a value the primary has already overwritten.
- Assuming eventual consistency means "usually inconsistent." With few writes, replicas converge quickly. The problem is the lack of any *guarantee*.
- Forgetting that active replication also needs **deterministic** operations, not just a total order.
- Using Fig. 7.7 from book version 4.03 for linearizability. The slides say it has a bug; use their schedule (four orders, one result).
- Calling S₄ serializable because it ends with x = 3. T3 runs `x = x + 3` before its own `x = 0`, so its steps are out of order.
- Thinking entry consistency only publishes at unlock. On the slides, every lock call flushes the writes you already made.
- Saying eventual consistency includes conflict resolution. It's out of band; building the resolution rule in makes it *strong* eventual consistency.
- Placing data at a server between the two thresholds and "keeping" it. Between D and R, the slides say to migrate it.
:::

:::connect
- **Chapter 5a:** totally ordered multicast gives active replication and sequential consistency; causally ordered multicast gives causal consistency; vector clocks track write sets.
- **Chapter 4:** gossip and anti-entropy are how eventual consistency converges.
- **Chapter 8:** primary-backup and quorums are also fault-tolerance mechanisms. Two-phase commit makes a multi-replica update atomic; consensus (Paxos, Raft) makes replicas agree despite failures.
- **Chapter 6:** DNS is the textbook eventually consistent system, and CDNs use DNS to pick a nearby replica.
- **Lab 1 → Lab 2:** Lab 1's REST 404 is the missing-replication problem; Lab 2's CP5 two-phase commit across three nodes makes every `put` reach all replicas.
- **Math 270:** the quorum rules are pigeonhole arguments: two sets of sizes $a$ and $b$ drawn from $N$ must intersect when $a + b > N$. The 90 runs of the print example are a multinomial count.
:::

```cards
- id: t-dilemma-cost
  q: Why do more replicas make strongly consistent writes slower?
  a: Each write must reach and be confirmed by every copy before it counts, so it waits for the slowest, farthest replica, and fails if any copy is unreachable. More copies means more waiting.
  tag: concept
- id: t-interleave
  q: The three conditions for a history to be sequentially consistent?
  a: There is one interleaving of all operations that (1) keeps each process's operations in program order, (2) has every read return the latest write before it in that interleaving, and (3) explains every process at once.
  tag: definition
- id: t-sig000
  q: In the three-process print example, why can't the signature be 000000?
  a: The last statement executed must be a print (each process prints after assigning), and by then all three assignments have happened, so that print outputs 11.
  tag: concept
- id: t-sig90
  q: How many valid interleavings does the three-process print example have, and why?
  a: "$6!/(2!\\,2!\\,2!) = 90$: six statements, with each process's two kept in order."
  tag: formula
- id: t-linearex
  q: A write finishes, then (later in real time) another process reads the old value. Sequential? Linearizable?
  a: Sequentially consistent (order the read first); not linearizable (real time forces the read after the write).
  tag: compare
- id: t-causalcheck
  q: Two steps to check a history for causal consistency?
  a: (1) Mark causal links between writes (same process, or a read of the first before the second, and chains of these). (2) Check that every process that sees both ends of a link sees them in that order. Concurrent writes need no check.
  tag: algorithm
- id: t-entry-nil
  q: Under entry consistency, P2 holds the lock for x but reads y without y's lock and gets NIL. Violation?
  a: No. Entry consistency only guarantees data whose lock you hold.
  tag: trap
- id: t-coherence
  q: Consistency model vs coherence model?
  a: A coherence model promises one agreed order of writes for each data item separately; a consistency model makes promises about a set of items together.
  tag: compare
- id: t-rwsets
  q: Which client set does a replica check before serving each guarantee?
  a: "Before a read: read set for monotonic reads, write set for read your writes. Before a write: read set for writes follow reads, write set for monotonic writes."
  tag: algorithm
- id: t-delta
  q: Why does each server push when its unseen updates exceed $\delta/(N-1)$?
  a: A replica can be missing updates from each of the other $N-1$ servers; if each keeps its unseen share at most $\delta/(N-1)$, the total is at most $\delta$.
  tag: formula
- id: t-thresholds
  q: Server-initiated replication's two thresholds?
  a: Below the deletion threshold, drop the copy (never the last one); above the replication threshold, add a copy near the requesting clients; in between, keep it or migrate it.
  tag: algorithm
- id: t-active-det
  q: Two requirements of active replication?
  a: The same operation order at every replica (total-order multicast or a sequencer) and deterministic operations (no local clocks or random numbers).
  tag: list
- id: t-quorum-avail
  q: How many failed replicas can quorum reads and writes each survive?
  a: "Writes: $N - N_W$. Reads: $N - N_R$. ROWA reads survive $N-1$, writes survive none."
  tag: formula
- id: t-adaptive
  q: The adaptive TTL heuristic for web caches?
  a: "$T_\\text{expire} = \\alpha(T_\\text{cached} - T_\\text{last modified}) + T_\\text{cached}$: a page that went unchanged for a long time before caching is trusted for longer (an age-based lease)."
  tag: formula
```

```cards
- id: t-conflictops
  q: What are read–write and write–write conflicts, and what must replicas agree on?
  a: A read–write conflict is a read and a write acting concurrently on the same data; a write–write conflict is two concurrent writes. Consistent replicas must perform all conflicting operations in the same order everywhere.
  tag: definition
- id: t-tricky
  q: P1 writes x=a then y=a; P2 writes y=b then x=b; then P1 reads x and P2 reads y. Which result is impossible under sequential consistency?
  a: P1 reading a while P2 reads b. The six orders give (b,b), (b,a) four times, and (a,a).
  tag: trap
- id: t-lindef
  q: The slides' definition of linearizability?
  a: Each operation appears to take effect instantaneously at some moment between its start and its completion. That adds real-time order to sequential consistency.
  tag: definition
- id: t-serial
  q: When is a schedule of transactions serializable (legal)?
  a: When its final result matches some serial execution of the transactions and each transaction's own steps stay in order.
  tag: definition
- id: t-strongev
  q: Eventual vs strong eventual consistency?
  a: Eventual consistency resolves conflicts out of band, outside the propagation. Strong eventual consistency builds in a globally determined resolution rule (last writer wins with NTP time, or merging data types), so it happens in band.
  tag: compare
- id: t-monotonic
  q: What is a monotonic problem, and why does it matter?
  a: "One where more input only adds to the answer: $S \\subseteq T \\Rightarrow P(S) \\subseteq P(T)$. A program solving it can start with incomplete information and never has to roll back (filling a shopping cart)."
  tag: concept
- id: t-entrylock
  q: What do lock and unlock do under entry consistency, per the slides?
  a: Lock brings your copy of that item up to date before returning; unlock sends your writes to the other replicas before returning. Every lock call also publishes writes you already made; items you never lock are never refreshed or published.
  tag: algorithm
- id: t-conitnums
  q: How are order deviation and numerical deviation computed for a conit?
  a: Order deviation is the number of tentative updates the replica holds. Numerical deviation is (number of other replicas' updates it hasn't seen, their total weight), e.g. (2, 70 + 412) = (2, 482).
  tag: formula
- id: t-placement3
  q: The slides' three replica-placement approaches and their cost?
  a: First the crowd, then the stragglers (costly); follow the biggest networks (costly); map clients by delay and put servers where they cluster (relatively cheap).
  tag: list
- id: t-schedules
  q: Local vs global schedules for replicated objects?
  a: Local schedules serialize invocations on one replica's object with local locks. Global schedules make every replica apply the same invocations in the same order, which needs deterministic thread scheduling.
  tag: compare
- id: t-replinv
  q: What goes wrong when a replicated object calls another replicated object, and the fix?
  a: Every replica of the caller forwards the call, so the callee runs it once per caller replica. Fix with a coordinator per group that forwards one call and one reply.
  tag: concept
- id: t-edge3
  q: Three ways an edge server can serve database-backed pages?
  a: A full database copy (answers anything; every write reaches every edge), a content-aware cache (answers queries from cached data; server tracks what's cached), a content-blind cache (stores exact query/result pairs).
  tag: list
```

```practice
- type: mc
  id: t-sigq
  level: 2
  q: |-
    Three processes, all variables starting at 0. P1: `x = 1; print(y, z);` P2: `y = 1; print(x, z);` P3: `z = 1; print(x, y);`. Under sequential consistency, which signature (P1's output, then P2's, then P3's) is impossible?
  choices: ["001011", "101011", "110101", "001001"]
  answer: 3
  solution: |-
    `001001` means P1 printed before `z = 1`, and P3 printed before `x = 1` (it saw x = 0). But P3 assigns z before printing, and P1 assigns x before printing, so P3's print < `x = 1` < P1's print < `z = 1` < P3's print, a cycle. The other three are valid runs from the book.
- type: num
  id: t-sig90n
  level: 1
  q: |-
    In the same example, how many interleavings of the six statements keep each process's two statements in program order?
  answer: 90
  solution: |-
    $6!/(2!\,2!\,2!) = 720/8 = 90$.
- type: mc
  id: t-causalbook
  level: 2
  q: |-
    P1: $W(x)a$, then $W(x)c$. P2: $R(x)a$, then $W(x)b$. P3: $R(x)a, R(x)c, R(x)b$. P4: $R(x)a, R(x)b, R(x)c$. Which is true?
  choices: ["Sequentially and causally consistent", "Causally consistent but not sequentially consistent", "Sequentially consistent but not causally consistent", "Neither"]
  answer: 1
  solution: |-
    Causal links: $W(x)a \to W(x)c$ (same process) and $W(x)a \to W(x)b$ (P2 read a first). Everyone sees a first, so causal holds. $W(x)b$ and $W(x)c$ are concurrent, so P3 and P4 may disagree on them, which rules out sequential consistency.
- type: mc
  id: t-seqq
  level: 1
  q: |-
    P1: $W(x)a$. P2: $W(x)b$. P3: $R(x)a, R(x)b$. P4: $R(x)a, R(x)a$. Is this sequentially consistent?
  choices: ["Yes", "No, P4 should have seen b", "No, P3 and P4 disagree", "Only if a was written first in real time"]
  answer: 0
  solution: |-
    The line $W(x)a, R_3(x)a, R_4(x)a, R_4(x)a, W(x)b, R_3(x)b$ explains every process. P4 simply did both its reads before b arrived, which is allowed.
- type: mc
  id: t-linq
  level: 2
  q: |-
    $W_1(x)1$ completes at time 10. At time 12, P2 reads $x$ and gets 0 (the initial value). Nothing else happens. Which is true?
  choices: ["Linearizable and sequentially consistent", "Sequentially consistent but not linearizable", "Linearizable but not sequentially consistent", "Neither"]
  answer: 1
  solution: |-
    The order $R_2(x)0, W_1(x)1$ satisfies sequential consistency. Linearizability also requires real-time order, and the write finished before the read began.
- type: mc
  id: t-entryq
  level: 2
  q: |-
    Entry consistency. P1: $L(x)\,W(x)a\,L(y)\,W(y)b\,U(x)\,U(y)$. P2 later does $L(x)\,R(x)?\,R(y)?$ (it never takes y's lock). Which results are guaranteed?
  choices: ["x = a and y = b", "x = a; y may be NIL or b", "Neither value is guaranteed", "y = b; x may be NIL"]
  answer: 1
  solution: |-
    Acquiring x's lock guarantees P2 sees P1's update to x. Nothing is promised for y, because P2 didn't acquire y's lock.
- type: mc
  id: t-mw
  level: 1
  q: |-
    You edit a shared document on your laptop and then make a second edit from your phone. The phone's replica applies the second edit before your first edit has reached it. Which guarantee is broken?
  choices: ["Monotonic reads", "Monotonic writes", "Read your writes", "Writes follow reads"]
  answer: 1
  solution: |-
    Two writes by the same process were applied out of order at a replica.
- type: mc
  id: t-ryw-check
  level: 2
  q: |-
    To guarantee **read your writes**, what must a replica check before serving a client's read?
  choices: ["That it has every write in the client's read set", "That it has every write in the client's write set", "That the client holds a lease", "That a write quorum has been reached"]
  answer: 1
  solution: |-
    The client's own writes are its write set; the replica must have them all before answering a read. Checking the read set before a read is monotonic reads.
- type: free
  id: t-lab404
  level: 2
  q: |-
    In Lab 1, a REST `GET` through the proxy can return 404 for a key you just `PUT`. Name the client-centric guarantee the user experiences as broken, and explain why it's really a bigger problem than that.
  answer: |-
    **Read your writes**: your own `PUT` isn't visible to your next `GET`. But the stores aren't replicas at all: each container keeps its own data and nothing is propagated, so the key will never show up on the other two containers, not even eventually. Lab 2 has to add replication (CP5's two-phase commit sends each `put` to all three nodes) before any consistency model applies.
  solution: |-
    Client-centric guarantees assume an underlying store that is at least eventually consistent.
- type: num
  id: t-delta-n
  level: 1
  q: |-
    Five replicas share a value with numerical bound $\delta = 20$. Above what amount of unseen weight must a replica push its own updates to another replica?
  answer: 5
  solution: |-
    $\delta/(N-1) = 20/4 = 5$.
- type: mc
  id: t-thr
  level: 1
  q: |-
    A server holds a copy of file F. Requests for F from the region it serves have dropped below the deletion threshold. It's not the last copy. What does server-initiated replication do?
  choices: ["Replicate F to more servers", "Drop its copy of F", "Push F to every client", "Nothing; thresholds only apply to new files"]
  answer: 1
  solution: |-
    Below the deletion threshold the copy isn't worth keeping. The only exception is the last copy, which is never dropped.
- type: mc
  id: t-lease-age
  level: 1
  q: |-
    With age-based leases, which item gets the longest lease?
  choices: ["A page changed five minutes ago", "A page unchanged for two years", "A page requested most often", "A page on an overloaded server"]
  answer: 1
  solution: |-
    Data that hasn't changed for a long time is unlikely to change soon. (Most-requested is renewal-based; overloaded server is state-based, and that gives *short* leases.)
- type: num
  id: t-pbcount
  level: 1
  q: |-
    Primary-backup with 1 primary and 4 backups. A client sends a write directly to the primary. How many messages are sent in total until the client hears that the write is done?
  answer: 10
  solution: |-
    1 request + 4 updates + 4 acknowledgments + 1 reply = 10.
- type: num
  id: t-qw-fail
  level: 1
  q: |-
    $N = 12$, $N_R = 3$, $N_W = 10$. What is the largest number of replicas that can be down while writes still succeed?
  answer: 2
  solution: |-
    A write needs 10 of 12, so at most $12 - 10 = 2$ can be down. Reads would survive $12 - 3 = 9$.
- type: num
  id: t-q7
  level: 1
  q: |-
    $N = 7$ replicas. With the smallest write quorum that prevents write–write conflicts, what is the smallest read quorum that prevents read–write conflicts?
  answer: 4
  solution: |-
    $N_W > 3.5$ gives $N_W = 4$; then $N_R + 4 > 7$ gives $N_R = 4$.
- type: free
  id: t-activedet
  level: 2
  q: |-
    Three replicas use active replication with a sequencer, so every replica applies operations in exactly the same order. One operation is "set `lastSeen` to the current time." After a while the replicas hold different values. Why, and how do you fix it?
  answer: |-
    The operation isn't **deterministic**: each replica reads its own clock when it executes it, and the clocks (and execution moments) differ. Same order isn't enough; every operation must produce the same result everywhere. Fix: have the client or sequencer pick the timestamp once and send "set `lastSeen` to 10:42:07.311" as the operation.
  solution: |-
    The same goes for random numbers, thread scheduling, or reading local files.
- type: num
  id: t-adaptive-n
  level: 2
  q: |-
    A page was last modified 10 days before a proxy cached it. Using the adaptive TTL rule with $\alpha = 0.2$, for how many days after caching does the proxy treat it as fresh?
  answer: 2
  unit: days
  solution: |-
    $T_\text{expire} - T_\text{cached} = \alpha(T_\text{cached} - T_\text{last modified}) = 0.2 \times 10 = 2$ days.
```

```practice
- type: mc
  id: t-trickyq
  level: 2
  q: |-
    P1: $W(x)a$ then $W(y)a$. P2: $W(y)b$ then $W(x)b$. After all four writes, P1 reads $x$ and P2 reads $y$. Under sequential consistency, which result is **impossible**?
  choices: ["P1 reads b, P2 reads b", "P1 reads b, P2 reads a", "P1 reads a, P2 reads a", "P1 reads a, P2 reads b"]
  answer: 3
  solution: |-
    P1 reading a needs $W(x)b$ before $W(x)a$, so $W(y)b < W(x)b < W(x)a < W(y)a$, which makes $y = a$. So (a, b) can't happen; the six orders give (b,b), (b,a) four times, and (a,a).
- type: num
  id: t-trickyn
  level: 1
  q: |-
    In the same example, how many orders of the four writes keep each process's program order?
  answer: 6
  solution: |-
    Choose which 2 of the 4 positions hold P1's writes: $\binom{4}{2} = 6$.
- type: mc
  id: t-serialq
  level: 2
  q: |-
    T1: `x = 0; x = x + 1`. T2: `x = 0; x = x + 2`. T3: `x = 0; x = x + 3`. Schedule: x =₁ 0, x =₂ 0, x =₃ x+3, x =₃ 0, x =₁ x+1, x =₂ x+2. It ends with x = 3. Is it legal?
  choices: ["Yes, because 3 is the result of a serial order ending with T3", "No, because T3's own steps are out of order", "No, because the final value is 5", "Yes, because every transaction runs both of its steps"]
  answer: 1
  solution: |-
    This is the slides' S₄. Its final value happens to be 3, but T3 runs `x = x + 3` before its own `x = 0`, so it doesn't respect T3's program order, and no serial execution has that.
- type: num
  id: t-conit-b
  level: 2
  q: |-
    In the slides' refueling conit, B hasn't seen A's updates ⟨8,A⟩: g += 50, ⟨9,A⟩: p += 78 and ⟨10,A⟩: d += 558. What is the weight part of B's numerical deviation?
  answer: 686
  solution: |-
    $50 + 78 + 558 = 686$, so B's numerical deviation is (3, 686).
- type: mc
  id: t-strongq
  level: 1
  q: |-
    Replicas settle conflicting writes by keeping the one with the latest NTP-synchronized timestamp, applied the same way everywhere. This is an example of…
  choices: ["Eventual consistency with out-of-band resolution", "Strong eventual consistency", "Sequential consistency", "Entry consistency"]
  answer: 1
  solution: |-
    A globally determined resolution rule built into propagation (in band) is what makes it strong eventual consistency. Plain eventual consistency leaves conflicts to be resolved out of band.
- type: mc
  id: t-monoq
  level: 2
  q: |-
    Which of these problems is monotonic, so a replica can answer early and never take it back?
  choices: ["The cheapest item ordered so far", "Whether the cart is under the free-shipping limit", "The set of items ordered so far", "The most recent order"]
  answer: 2
  solution: |-
    More input only adds items to the set: $S \subseteq T \Rightarrow P(S) \subseteq P(T)$. The others can change their answer when more orders arrive.
- type: mc
  id: t-entryflush
  level: 2
  q: |-
    Under entry consistency as the slides describe it, P1 does $L(x)\,W(x)a\,L(y)$. When is $W(x)a$ published to the other replicas?
  choices: ["Only when P1 unlocks x", "When P1 locks y, since every lock call flushes earlier writes", "Never, unless another process locks x", "Immediately, as part of the write"]
  answer: 1
  solution: |-
    The slides note that locking a second item also publishes the writes you already made; every lock call flushes, not only unlock.
- type: mc
  id: t-placeq
  level: 1
  q: |-
    Which replica-placement approach do the slides call relatively cheap to compute?
  choices: ["First the crowd, then the stragglers", "Follow the biggest networks", "Draw a delay map and put servers where clients cluster", "Put a replica at every candidate site"]
  answer: 2
  solution: |-
    Clustering clients on a delay map is the cheap one; the greedy approach and ranking networks are both computationally costly.
- type: num
  id: t-replinv-n
  level: 1
  q: |-
    Object A has 3 replicas and calls a method of object B. If every replica of A forwards the call and nothing deduplicates it, how many times does B (each of its replicas) execute the method?
  answer: 3
  solution: |-
    Once per replica of A. That's the replicated-invocation problem; a coordinator per group fixes it by forwarding the call only once.
- type: mc
  id: t-edgeq
  level: 2
  q: |-
    An edge server keeps a copy of past queries and their results and answers only when exactly the same query comes in again. Which alternative is this?
  choices: ["Full database copy", "Content-aware cache", "Content-blind cache", "Cooperative caching"]
  answer: 2
  solution: |-
    It doesn't look inside the data: it matches whole queries. A content-aware cache instead checks whether a query can be answered from the cached data.
```

```practice
- type: mc
  id: t-q7-overlap
  level: 2
  q: |-
    $P_1$ performs $W(x)a$ from time 1 to 4 and $P_2$ performs $W(x)b$ from time 3 to 6. At time 9, $P_3$ reads $x$ and gets $a$. Under which models is this valid?
  choices: ["Linearizable, sequential and causal", "Sequential and causal only", "Causal only", "None of them"]
  answer: 0
  solution: |-
    The writes overlap in real time, so a linearization may place $W(x)b$ first: $W(x)b$, $W(x)a$, $R(x)a$. That order also satisfies sequential and causal consistency (Quiz 7, question 3).
- type: mc
  id: t-q7-gap
  level: 2
  q: |-
    Same as before, but now $W(x)a$ runs from time 1 to 2 and $W(x)b$ from time 4 to 6. $P_3$ still reads $a$ at time 9. Under which models is this valid?
  choices: ["Linearizable, sequential and causal", "Sequential and causal only", "Causal only", "None of them"]
  answer: 1
  solution: |-
    $W(x)a$ finishes before $W(x)b$ starts, so every linearization puts $a$ first and $b$ last; the read at time 9 should return $b$. Sequential consistency ignores real time: $W(x)b$, $W(x)a$, $R(x)a$ works (Quiz 7, question 4).
- type: mc
  id: t-q7-causal
  level: 2
  q: |-
    $P_1$ writes $a$ to $x$. $P_2$ reads $x$, gets $a$, then writes $b$. $P_3$ reads $b$ then $a$; $P_4$ reads $a$ then $b$. Under which models is this valid?
  choices: ["Linearizable, sequential and causal", "Sequential and causal only", "Causal only", "None of them"]
  answer: 3
  solution: |-
    $P_2$ read $a$ before writing $b$, so $W(x)a \to W(x)b$ is a causal link and every process must see $a$ first. $P_3$ sees $b$ first, so it isn't even causal (Quiz 7, question 6).
- type: mc
  id: t-q7-suffix
  level: 1
  q: |-
    On a "tick every model the schedule is valid under" question with linearizable, sequential and causal, which answer can never be right?
  choices: ["Sequential and causal", "Causal only", "Linearizable and causal, but not sequential", "None of the three"]
  answer: 2
  solution: |-
    Linearizable implies sequential implies causal, so the ticks always form a suffix of that list. Linearizable without sequential is impossible.
```

```vocab
- term: Adaptive TTL
  def: A web-cache rule that sets how long a cached page counts as fresh from how long it had gone unchanged before it was cached. A page untouched for a long time is trusted for longer.
- term: CDN (content delivery network)
  def: A network of edge servers around the world that hold copies of a site's content. DNS sends each user to a nearby edge server.
- term: Coherence model
  def: A promise about one data item at a time, that everyone sees that item's writes in a single order. A consistency model makes promises about a set of items together.
- term: Conditional GET
  def: A web request that says "send this page only if it changed since this time." If it didn't, the server answers "not modified" with no body, so the cache can keep its copy.
- term: CRDT (conflict-free replicated data type)
  def: A data type designed so that concurrent updates at different replicas can always be merged automatically into the same result, such as a counter that adds up increments or a set that takes the union.
- term: Deterministic operation
  def: An operation that gives the same result on every replica given the same starting state. Active replication needs this; reading the local clock or a random number breaks it.
- term: Last writer wins
  def: Settling a conflict between replicas by keeping the write with the latest timestamp. Simple, but the other write is silently lost.
- term: Release consistency
  def: Consistency enforced only at lock boundaries, for all shared data at once. Releasing a lock sends your changes out; acquiring one brings your copies up to date.
- term: Signature (of an execution)
  def: In the book's three-process example, the six printed digits of one run, P1's output first. Checking which signatures are possible tests whether you understand sequential consistency.
- term: Tentative write
  def: A write a replica has applied locally but whose final position in the global order isn't settled yet. Ordering deviation limits how many a replica may hold.
- term: Version number
  def: A counter stored with each copy in a quorum system. A read takes the copy with the highest version; a write sets the version one higher than the highest it found.
- term: Conflicting operations
  def: Two operations on the same data where at least one is a write, either a read–write conflict or a write–write conflict. Replicas must perform them in the same order everywhere.
- term: Strong eventual consistency
  def: Eventual consistency plus a globally determined rule for settling conflicting updates, built into propagation (for example, last writer wins by NTP time).
- term: Monotonic problem
  def: A problem whose answer only grows as input grows; if S is contained in T, the answer for S is contained in the answer for T. Programs for such problems never have to roll back.
- term: Serializability
  def: From transactions. A schedule is serializable if its result matches some one-after-another execution of the transactions, with each transaction's own steps kept in order.
- term: Passive replication
  def: The slides' name for spreading updates by sending the new data (the state) to the replicas, as opposed to active replication, which sends the operation.
- term: Deterministic thread scheduling
  def: Making every replica interleave the same invocations in exactly the same way, so replicated objects stay identical.
- term: Content-aware cache
  def: An edge cache that answers a database query from data it already holds when it can. The origin server must know what each edge has cached.
- term: Content-blind cache
  def: An edge cache that stores each query together with its result and answers only an exact repeat of that query.
- term: Cooperative caching
  def: Web proxies checking each other's caches before going to the origin server.
- term: Latency
  def: The delay between asking for something and getting the answer. A replicated write that must wait for several nodes has higher latency than one that waits for only one.
  eg: In Lab 2, a put that commits on three nodes through two-phase commit takes longer than Lab 1's single-node put.
```
