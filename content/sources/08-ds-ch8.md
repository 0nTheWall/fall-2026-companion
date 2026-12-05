---
id: ds-ch8
week: 9
mark: "Ch 8"
title: Fault tolerance
subtitle: "Failure models and redundancy; process groups and how big they must be; consensus by flooding, Raft and Paxos; CAP and failure detection; reliable RPC and group communication; two-phase commit; checkpointing and message logging"
dates: "Lecture Wed 11/25 · 2PC in the Mon 11/23 lab session · Quiz 8 was due Tue 12/1"
book: "Book 8.1–8.6; the module objectives cite 8.1.2, 8.1.3, 8.2.1, 8.2.3, 8.2.7, 8.2.8, 8.5, 8.6.2 and 8.6.3"
exams: ["Final"]
status: "Teaching version, rewritten 12/3 and checked the same day against the Chapter 8 slides (CS450-Ch08-short.pdf, 72 slides), the 11/23 two-phase commit slides and the Canvas module objectives"
---

:::overview
Machines crash, messages get lost, and a slow server looks exactly like a dead one. **Fault tolerance** means the system keeps doing its job anyway. You can't stop parts from failing, so you design so that the *whole* survives the failure of some *parts*.

This chapter is a toolkit, and the slides walk through it in six parts:

1. **Name the failure.** Crash, omission, timing, wrong answer, or anything at all (arbitrary). What you can detect depends on whether the system has time bounds (synchronous) or not (asynchronous).
2. **Replicate processes.** Put several identical processes in a **group**. To survive $k$ failures you need $k + 1$ members if they can only stop, and $2k + 1$ if they can lie. They must also **agree on the order of commands**, which is **consensus**: flooding, **Raft** and **Paxos**. **CAP** says what you must give up when the network splits.
3. **Make client–server calls reliable.** When an RPC (remote procedure call) gets no answer, the client can't know what happened, so "exactly once" is out of reach. You get **at least once** or **at most once**, and you design operations to be **idempotent**.
4. **Make group messages reliable**: every live member gets every message.
5. **Commit atomically.** **Two-phase commit** makes an update happen on every node or on none. It's Lab 2's CP5, and its weak spot is that it can **block** when the coordinator dies.
6. **Recover.** Checkpoints and message logs bring a crashed process back to a state that is **consistent** with everyone else's.

The Canvas module lists three objectives: classify a failure as crash, omission, timing or arbitrary, and tell a network fault from a failed process; explain how groups and redundancy mask failures and what tolerating $k$ failures requires; and walk through two-phase commit, find where it blocks, and describe what recovery has to do afterwards.

For the final, the hand skills are: classify a failure, size a group, trace flooding consensus and a Raft commit, explain why Paxos waits for LEARN messages, read the RPC server-crash table, trace 2PC through crashes and timeouts, and decide whether a set of checkpoints is consistent.
:::

:::key Before you start: what this chapter builds on
Five ideas from earlier chapters come back here.

- **<a href="#ds.sec.ds-ch1.notes" data-focus="t-dependability">Chapter 1, dependability</a>:** availability, reliability, safety, maintainability, and <a href="#ds.sec.ds-ch1.notes" data-focus="t-fault-error-failure">fault → error → failure</a>. This chapter is how you get them.
- **<a href="#ds.sec.ds-ch4.notes" data-focus="t-remote-procedure-call-rpc">Chapter 4, RPC</a>:** the call that looks local. Here you find out what it means when the server dies mid-call.
- **<a href="#ds.sec.ds-ch5b.notes" data-focus="t-leader-election-in-raft">Chapter 5b, leader election in Raft</a>:** Raft's leader comes back here, now with a log to protect.
- **<a href="#ds.sec.ds-ch5a.notes" data-focus="t-totally-ordered-multicast-a-use-of-lamport-clock">Chapter 5a, totally ordered multicast</a>:** "everyone applies the same commands in the same order" is what a fault-tolerant group needs.
- **<a href="#ds.sec.ds-ch7.notes" data-focus="t-primary-based-protocols">Chapter 7, primary-backup and quorums</a>:** replication for speed there, replication for survival here. Raft is a primary-backup protocol.

**Where this chapter leads:** <a href="#ds.sec.ds-ch9.notes" data-focus="t-trust-in-distributed-systems">Chapter 9</a> picks up arbitrary (malicious) failures as a *security* problem, and asks what happens when one attacker controls several members of your group.
:::

## Basic concepts

### Dependability

A component (a process or a channel) provides services to clients, and to do that it may need services from other components. The slides put it precisely: a component $C$ **depends on** $C^*$ if the correctness of $C$'s behavior depends on the correctness of $C^*$'s behavior. A failure in $C^*$ can show up as a failure in $C$.

Being **dependable** means four things:

| Requirement | What it means | In plain words |
|---|---|---|
| **Availability** | Readiness for usage | Is it up right now? |
| **Reliability** | Continuity of service delivery | How long does it keep running without a break? |
| **Safety** | Very low probability of catastrophes | When it fails, does anything terrible happen? |
| **Maintainability** | How easily a failed system can be repaired | How fast can you fix it? |

Availability and reliability are not the same. A system that crashes for one millisecond every hour is highly *available* (up 99.9999% of the time) but not *reliable* (it never runs more than an hour). The number from Chapter 1 still applies: availability $= \text{MTTF}/(\text{MTTF} + \text{MTTR})$.

The chain from <a href="#ds.sec.ds-ch1.notes" data-focus="t-fault-error-failure">Chapter 1</a>: a **fault** (the cause: a bad disk sector, a bug) can produce an **error** (a wrong bit of state), which can produce a **failure** (the component doesn't deliver what it promised). The book also sorts faults by how they behave over time: **transient** (happens once and goes away), **intermittent** (comes and goes) and **permanent** (stays until repaired). Fault tolerance is about stopping a fault from turning into a failure the *user* can see.

### Failure models

How exactly can a server fail? The slides' table, from mildest to worst:

| Type | What the server does |
|---|---|
| **Crash failure** | Halts, but worked correctly until it halted |
| **Omission failure**: receive omission, send omission | Fails to respond to incoming requests: fails to receive incoming messages, or fails to send messages |
| **Timing failure** | Its response lies outside a specified time interval |
| **Response failure**: value failure, state-transition failure | Its response is incorrect: the value is wrong, or it deviates from the correct flow of control |
| **Arbitrary failure** | May produce arbitrary responses at arbitrary times |

An **arbitrary** failure is also called a **Byzantine** failure. It covers everything: wrong answers, answers that contradict each other, and deliberate lying.

**Omission vs commission.** "Arbitrary" is often taken to mean "malicious," but the slides suggest a cleaner split. An **omission failure** is failing to do something you should have done (not replying). A **commission failure** is doing something you should *not* have done (replying with a forged value, sending a message twice). **Deliberate** failures, omission or commission, are really **security problems** (Chapter 9), and in general you can't tell a deliberate failure from an accidental one.

:::check Name the failure
(a) A server answers every request correctly, but 8 seconds late; the contract says 1 second. (b) A key-value node returns `v2` for a key whose value is `v3`. (c) A node's network card drops every outgoing packet, but the node keeps processing requests. (d) A node sends `GLOBAL_COMMIT` to one participant and `GLOBAL_ABORT` to another.
+++
(a) **Timing failure**: a correct answer outside the specified time interval. (b) **Response failure** of the **value** kind. (c) **Send omission**, a kind of omission failure. (d) **Arbitrary** (Byzantine): it tells different participants different things. It's also a **commission** failure: it did something it should never do.
:::

### Halting failures: can you even tell?

Suppose component $C$ stops hearing anything from $C^*$. Has $C^*$ crashed, or is it just slow, or are its messages being lost? From $C$'s side, **a crash, an omission failure and a timing failure can look exactly the same.** What you can conclude depends on what the system promises about time:

- **Asynchronous system:** no assumptions about how fast processes run or how long messages take. You **cannot reliably detect crash failures**: the silence might end in one more second.
- **Synchronous system:** process speeds and message delivery times are **bounded**. If the bound passes with no reply, something failed, so you **can reliably detect omission and timing failures**.
- **Partially synchronous system** (what real systems are): most of the time it behaves synchronously, but there is no bound on how long it may behave asynchronously. You **can normally** detect crash failures reliably, with timeouts, but sometimes you'll be wrong.

Given that, the slides list what you might be able to assume about a halting component:

| Halting type | What it means |
|---|---|
| **Fail-stop** | Crash failures, and they are reliably detectable |
| **Fail-noisy** | Crash failures, *eventually* reliably detectable |
| **Fail-silent** | Omission or crash failures: clients cannot tell what went wrong |
| **Fail-safe** | Arbitrary, yet benign failures (they cannot do any harm) |
| **Fail-arbitrary** | Arbitrary, with malicious failures |

Fail-stop is the assumption that makes algorithms easy, and it only really holds in a synchronous system. Real systems are closer to fail-noisy or fail-silent, which is why so much of this chapter is about timeouts that might be wrong.

### Redundancy

All fault tolerance comes down to **redundancy**: having more than strictly needed, so a failure can be **masked** (hidden from the user). Three kinds:

- **Information redundancy:** add extra bits so garbled data can be recovered. Checksums, Hamming codes, erasure codes.
- **Time redundancy:** design actions so they can simply be **done again** if something went wrong. A retransmitted message, a retried transaction. Good for **transient** and **intermittent** faults.
- **Physical redundancy:** add extra equipment or processes so the system survives some of them failing. This is the kind distributed systems use most: replicated servers, process groups, Lab 2's three nodes.

:::example Triple modular redundancy (book example, a Math 270 crossover)
Triple modular redundancy (TMR) is physical redundancy in hardware: build three copies of a component and put a majority voter after them. Each copy works independently with probability $p = 0.9$; the voter is perfect and needs 2 of 3. How likely is the stage to work?
+++
$P(\ge 2 \text{ of } 3) = \binom{3}{2}p^2(1-p) + p^3 = 3(0.81)(0.1) + 0.729 = 0.972$. In general $3p^2 - 2p^3$, which beats a single copy only when $p > 0.5$. This isn't on the slides, but it's the same "$2k + 1$ voters" idea as the next section, with $k = 1$.
:::

## Process resilience

### Process groups

The main way to protect against a failing process is to **replicate** it: run several identical processes as a **process group** that, from outside, behaves like one dependable process. A message to the group reaches every member, so if one fails the others take over.

- **Flat group:** every member is equal and decisions are made together. No single point of failure, but every decision takes a round of voting, so it's slower.
- **Hierarchical group:** one **coordinator** and several **workers**. Decisions are fast and simple, but if the coordinator fails the group has to replace it (an election, Chapter 5) before it can continue.

Groups also need **membership**: who is in the group right now. Lab 2's CP3 membership file is a static version of this.

### How many replicas?

A group is **$k$-fault tolerant** if it can mask any $k$ members failing at the same time ($k$ is the **degree of fault tolerance**). How many members does that take? It depends on how members can fail:

- **Halting failures** (crash, omission, timing): you need **$k + 1$** members. A halting member never produces a *wrong* answer, only no answer, so the answer of one survivor is good enough.
- **Arbitrary failures**: you need **$2k + 1$** members, so the correct result wins a **majority vote**: $k + 1$ correct answers outvote $k$ wrong ones.

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 236" role="img" aria-label="Left: three members, two crashed, one answers a, and the client takes a. Right: five members answer a, a, a, b, c; the vote picks a by 3 to 2." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><defs><marker id="c8f1a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--ds)"/></marker></defs><text x="140.0" y="20.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Halting failures: k + 1</text><text x="140.0" y="38.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">k = 2, so 3 members</text><rect x="30.0" y="60.0" width="64.0" height="44.0" rx="6" style="fill:var(--surface);stroke:var(--bad);stroke-width:1.4;stroke-dasharray:4 3"/><text x="62.0" y="86.5" text-anchor="middle" style="fill:var(--bad);font-size:13px;font-weight:700">crashed</text><rect x="110.0" y="60.0" width="64.0" height="44.0" rx="6" style="fill:var(--surface);stroke:var(--bad);stroke-width:1.4;stroke-dasharray:4 3"/><text x="142.0" y="86.5" text-anchor="middle" style="fill:var(--bad);font-size:13px;font-weight:700">crashed</text><rect x="190.0" y="60.0" width="64.0" height="44.0" rx="6" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="222.0" y="78.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">answers</text><text x="222.0" y="95.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">a</text><line x1="222.0" y1="106.0" x2="160.0" y2="150.0" marker-end="url(#c8f1a)" style="stroke:var(--ds);stroke-width:1.8;"/><rect x="80.0" y="152.0" width="120.0" height="36.0" rx="6" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="140.0" y="174.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">client takes a</text><text x="140.0" y="210.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">a silent member never gives a wrong answer,</text><text x="140.0" y="226.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">so any one survivor is enough</text><line x1="300" y1="10" x2="300" y2="226" style="stroke:var(--rule);stroke-width:1"/><text x="450.0" y="20.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Arbitrary failures, voting: 2k + 1</text><text x="450.0" y="38.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">k = 2, so 5 members</text><rect x="318.0" y="60.0" width="46.0" height="44.0" rx="6" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="341.0" y="86.5" text-anchor="middle" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">a</text><rect x="372.0" y="60.0" width="46.0" height="44.0" rx="6" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="395.0" y="86.5" text-anchor="middle" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">a</text><rect x="426.0" y="60.0" width="46.0" height="44.0" rx="6" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="449.0" y="86.5" text-anchor="middle" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">a</text><rect x="480.0" y="60.0" width="46.0" height="44.0" rx="6" style="fill:var(--surface);stroke:var(--bad);stroke-width:1.4;stroke-dasharray:4 3"/><text x="503.0" y="78.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">b</text><text x="503.0" y="95.0" text-anchor="middle" style="fill:var(--bad);font-size:13px;font-weight:700">wrong</text><rect x="534.0" y="60.0" width="46.0" height="44.0" rx="6" style="fill:var(--surface);stroke:var(--bad);stroke-width:1.4;stroke-dasharray:4 3"/><text x="557.0" y="78.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">c</text><text x="557.0" y="95.0" text-anchor="middle" style="fill:var(--bad);font-size:13px;font-weight:700">wrong</text><line x1="450.0" y1="106.0" x2="450.0" y2="150.0" marker-end="url(#c8f1a)" style="stroke:var(--ds);stroke-width:1.8;"/><rect x="370.0" y="152.0" width="160.0" height="36.0" rx="6" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="450.0" y="174.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">vote: a wins 3 to 2</text><text x="450.0" y="210.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">the k + 1 correct members outvote</text><text x="450.0" y="226.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">the k faulty ones, whatever they say</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">How big a k-fault-tolerant group must be, for k = 2. If members can only stop (crash, omission, timing), a member that does answer answers correctly, so k + 1 members leave at least one answer. If members can answer wrongly, you need a majority of correct answers: 2k + 1. Both counts assume every member is identical and processes the same commands in the same order.</figcaption></figure>

Both counts rest on **two assumptions** the slides spell out: all members are **identical**, and all members **process commands in the same order**. Then all nonfaulty members do exactly the same thing, and the counting works. The second assumption is not free. Getting every member to agree on the order of commands is the consensus problem, next.

:::note Byzantine agreement needs more: 3k + 1
$2k + 1$ is enough when a *client* votes on the members' outputs. If the members have to **agree among themselves** while $k$ of them lie (and can tell different members different things), the book shows you need $3k + 1$. The slides don't cover Byzantine agreement in Chapter 8, but the Chapter 9 slides use the rule in its other form: a Byzantine fault-tolerant group of $n$ can tolerate $k \le (n-1)/3$ rogue members, as in Practical Byzantine Fault Tolerance.
:::

:::check Size the group
(a) A service must survive 3 servers crashing at once. (b) Clients take the majority of the replicas' answers, and up to 2 replicas may return garbage. (c) A Raft or Paxos cluster must keep working with 2 servers crashed.
+++
(a) $k + 1 = 4$. (b) $2k + 1 = 5$. (c) $2f + 1 = 5$: Raft and Paxos need a *majority* of servers alive (see "Comparing Raft and Paxos" below), so they survive $f$ crashes out of $2f + 1$, not $k + 1$. A majority is what guarantees that any two groups of live servers share a member, so a new leader can't miss a committed command.
:::

### Consensus

For the counting above to work, every **nonfaulty** member must execute **the same commands in the same order**. Restated: the nonfaulty members must reach **consensus** on which command to execute next.

Why is that hard? Members propose commands concurrently, messages arrive in different orders at different members, some messages are lost, and a member may crash halfway through sending something, so some members got it and others didn't. Each member must decide using only what reached *it*, yet all must decide the same.

### Flooding-based consensus

The simplest algorithm, under strong assumptions: a group $P = \{P_1, \ldots, P_n\}$ with **fail-stop** failures (so crashes are reliably detected). A client asks some $P_i$ to execute a command, and every $P_i$ keeps a list of proposed commands. Then, in **rounds**:

1. In round $r$, each $P_i$ multicasts the set of commands it knows, $C_i^r$, to all others.
2. At the end of round $r$, each $P_i$ merges everything it received into a new set $C_i^{r+1}$.
3. It picks the next command with a **globally shared, deterministic** function: $\text{cmd}_i \leftarrow \text{select}(C_i^{r+1})$.

If everyone ends up with the same set, the deterministic `select` makes them all pick the same command. The difficulty is knowing whether you have the same set as everyone else.

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 232" role="img" aria-label="Four process timelines. In round 1, P1 sends to P2 and crashes; P2, P3 and P4 multicast to each other. P2 decides after round 1. In round 2, P2 multicasts its set to P3 and P4, and they decide." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><defs><marker id="c8f2a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--ds)"/></marker><marker id="c8f2b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--muted)"/></marker></defs><rect x="62" y="24" width="190" height="188" rx="6" style="fill:var(--raise);opacity:0.5"/><rect x="262" y="24" width="190" height="188" rx="6" style="fill:var(--raise);opacity:0.5"/><text x="157.0" y="18.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">round 1</text><text x="357.0" y="18.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">round 2</text><text x="14.0" y="56.5" style="fill:var(--ink);font-size:13px;font-weight:700">P1</text><line x1="48" y1="52" x2="132" y2="52" style="stroke:var(--body);stroke-width:1.5"/><line x1="132" y1="52" x2="460" y2="52" style="stroke:var(--rule);stroke-width:1.2;stroke-dasharray:5 4"/><text x="14.0" y="104.5" style="fill:var(--ink);font-size:13px;font-weight:700">P2</text><line x1="48" y1="100" x2="460" y2="100" style="stroke:var(--body);stroke-width:1.5"/><text x="14.0" y="152.5" style="fill:var(--ink);font-size:13px;font-weight:700">P3</text><line x1="48" y1="148" x2="460" y2="148" style="stroke:var(--body);stroke-width:1.5"/><text x="14.0" y="200.5" style="fill:var(--ink);font-size:13px;font-weight:700">P4</text><line x1="48" y1="196" x2="460" y2="196" style="stroke:var(--body);stroke-width:1.5"/><line x1="80.0" y1="52.0" x2="150.0" y2="98.0" marker-end="url(#c8f2a)" style="stroke:var(--ds);stroke-width:1.6;"/><line x1="90.0" y1="52.0" x2="132.0" y2="120.0" style="stroke:var(--muted);stroke-width:1.5;stroke-dasharray:4 3"/><line x1="137.1" y1="116.8" x2="126.9" y2="123.2" style="stroke:var(--muted);stroke-width:1.8"/><line x1="137.0" y1="52.0" x2="143.0" y2="52.0" style="stroke:var(--bad);stroke-width:2"/><line x1="135.5" y1="55.5" x2="137.7" y2="57.7" style="stroke:var(--bad);stroke-width:2"/><line x1="132.0" y1="57.0" x2="132.0" y2="63.0" style="stroke:var(--bad);stroke-width:2"/><line x1="128.5" y1="55.5" x2="126.3" y2="57.7" style="stroke:var(--bad);stroke-width:2"/><line x1="127.0" y1="52.0" x2="121.0" y2="52.0" style="stroke:var(--bad);stroke-width:2"/><line x1="128.5" y1="48.5" x2="126.3" y2="46.3" style="stroke:var(--bad);stroke-width:2"/><line x1="132.0" y1="47.0" x2="132.0" y2="41.0" style="stroke:var(--bad);stroke-width:2"/><line x1="135.5" y1="48.5" x2="137.7" y2="46.3" style="stroke:var(--bad);stroke-width:2"/><text x="146.0" y="44.0" style="fill:var(--bad);font-size:13px;font-weight:700">P1 crashes mid-multicast</text><line x1="90.0" y1="100.0" x2="210.0" y2="151.0" marker-end="url(#c8f2b)" style="stroke:var(--muted);stroke-width:1.1;"/><line x1="90.0" y1="100.0" x2="210.0" y2="199.0" marker-end="url(#c8f2b)" style="stroke:var(--muted);stroke-width:1.1;"/><line x1="112.0" y1="148.0" x2="232.0" y2="97.0" marker-end="url(#c8f2b)" style="stroke:var(--muted);stroke-width:1.1;"/><line x1="112.0" y1="148.0" x2="232.0" y2="199.0" marker-end="url(#c8f2b)" style="stroke:var(--muted);stroke-width:1.1;"/><line x1="134.0" y1="196.0" x2="254.0" y2="97.0" marker-end="url(#c8f2b)" style="stroke:var(--muted);stroke-width:1.1;"/><line x1="134.0" y1="196.0" x2="254.0" y2="145.0" marker-end="url(#c8f2b)" style="stroke:var(--muted);stroke-width:1.1;"/><rect x="293.0" y="93.0" width="14" height="14" rx="2" style="fill:var(--raise);stroke:var(--body);stroke-width:1.2"/><text x="300.0" y="126.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:13px;font-weight:700">decide</text><line x1="318.0" y1="100.0" x2="426.0" y2="145.0" marker-end="url(#c8f2a)" style="stroke:var(--ds);stroke-width:1.4;"/><line x1="318.0" y1="100.0" x2="426.0" y2="193.0" marker-end="url(#c8f2a)" style="stroke:var(--ds);stroke-width:1.4;"/><rect x="433.0" y="141.0" width="14" height="14" rx="2" style="fill:var(--raise);stroke:var(--body);stroke-width:1.2"/><text x="440.0" y="174.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:13px;font-weight:700">decide</text><rect x="433.0" y="189.0" width="14" height="14" rx="2" style="fill:var(--raise);stroke:var(--body);stroke-width:1.2"/><text x="440.0" y="222.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:13px;font-weight:700">decide</text><text x="472.0" y="92.0" style="fill:var(--body);font-size:13px">P2 heard from</text><text x="472.0" y="108.0" style="fill:var(--body);font-size:13px">everyone: it decides</text><text x="472.0" y="124.0" style="fill:var(--body);font-size:13px">after round 1</text><text x="472.0" y="156.0" style="fill:var(--body);font-size:13px">P3 and P4 can’t tell</text><text x="472.0" y="172.0" style="fill:var(--body);font-size:13px">what P2 got from P1,</text><text x="472.0" y="188.0" style="fill:var(--body);font-size:13px">so one more round</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">Flooding-based consensus, the slides’ example. In each round every process multicasts the commands it knows; at the end of the round it merges what arrived and, once it is sure it has the same set as everyone else, applies a shared deterministic select() to pick the command. P1 crashes after its command reached only P2. P2 heard from everyone, so it can decide. P3 and P4 detected the crash but cannot know whether P2 got P1’s command, so they wait another round, receive P2’s set, and then decide the same command.</figcaption></figure>

:::check Why can P2 decide, but not P3?
In the example, $P_1$'s command reached $P_2$ and nobody else before $P_1$ crashed. $P_3$ knows $P_1$ crashed. Why can't it just decide on the commands it has?
+++
$P_3$ doesn't know whether $P_1$'s command reached anyone. If it reached $P_2$, then $P_2$'s set contains a command $P_3$'s set lacks, and `select` could give them different answers. $P_2$ heard from every process that was alive, so it knows it has every command that exists, and it can decide. $P_3$ and $P_4$ must wait one more round, in which $P_2$ forwards what it has, and then all three hold the same set.
:::

### Raft

Raft (2014) was designed to be **understandable**, and it's what most new systems use. The setting: a few servers, typically **five**, each keeping a **log** of operations, some of them **committed**.

- One server is the **leader** for the current **term** (a numbered period of leadership). The leader decides which pending operation is committed next, so Raft is a **primary-backup** approach (<a href="#ds.sec.ds-ch7.notes" data-focus="t-primary-based-protocols">Chapter 7</a>).
- **All committed operations have the same position in every server's log.** That's the whole point: same commands, same order.

**Submitting an operation** (the slides' steps):

1. A client submits operation $o$.
2. The leader appends $\langle o, t, n + 1 \rangle$ to its own log: the operation, the current term $t$, and its position $n + 1$ (the log had length $n$).
3. The log is (conceptually) broadcast to the other servers. In practice only the new entries are sent.
4. The others (conceptually) copy the log and acknowledge.
5. When a **majority** of acknowledgments arrives, the leader **commits** $o$.

At the end, every server has the same view of the log and knows which entries are committed. Anything a backup had in its log that disagrees with the leader's is overwritten.

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 260" role="img" aria-label="Five rows of log cells, one per server. Entries 1 to 4 are on at least three servers and marked committed; entry 5 is only on A and B. D has two entries and E three." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><text x="152.0" y="36.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">index 1</text><text x="236.0" y="36.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">index 2</text><text x="320.0" y="36.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">index 3</text><text x="404.0" y="36.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">index 4</text><text x="488.0" y="36.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">index 5</text><text x="98.0" y="65.5" text-anchor="end" style="fill:var(--ink);font-size:13px;font-weight:700">A (leader)</text><rect x="112.0" y="46.0" width="80" height="30" rx="4" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.2"/><text x="152.0" y="65.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">t1 · x←3</text><rect x="196.0" y="46.0" width="80" height="30" rx="4" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.2"/><text x="236.0" y="65.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">t1 · y←1</text><rect x="280.0" y="46.0" width="80" height="30" rx="4" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.2"/><text x="320.0" y="65.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">t2 · x←7</text><rect x="364.0" y="46.0" width="80" height="30" rx="4" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.2"/><text x="404.0" y="65.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">t2 · z←4</text><rect x="448.0" y="46.0" width="80" height="30" rx="4" style="fill:var(--surface);stroke:var(--body);stroke-width:1.2;stroke-dasharray:4 3"/><text x="488.0" y="65.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">t2 · y←9</text><text x="98.0" y="103.5" text-anchor="end" style="fill:var(--body);font-size:13px">B</text><rect x="112.0" y="84.0" width="80" height="30" rx="4" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.2"/><text x="152.0" y="103.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">t1 · x←3</text><rect x="196.0" y="84.0" width="80" height="30" rx="4" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.2"/><text x="236.0" y="103.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">t1 · y←1</text><rect x="280.0" y="84.0" width="80" height="30" rx="4" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.2"/><text x="320.0" y="103.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">t2 · x←7</text><rect x="364.0" y="84.0" width="80" height="30" rx="4" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.2"/><text x="404.0" y="103.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">t2 · z←4</text><rect x="448.0" y="84.0" width="80" height="30" rx="4" style="fill:var(--surface);stroke:var(--body);stroke-width:1.2;stroke-dasharray:4 3"/><text x="488.0" y="103.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">t2 · y←9</text><text x="98.0" y="141.5" text-anchor="end" style="fill:var(--body);font-size:13px">C</text><rect x="112.0" y="122.0" width="80" height="30" rx="4" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.2"/><text x="152.0" y="141.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">t1 · x←3</text><rect x="196.0" y="122.0" width="80" height="30" rx="4" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.2"/><text x="236.0" y="141.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">t1 · y←1</text><rect x="280.0" y="122.0" width="80" height="30" rx="4" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.2"/><text x="320.0" y="141.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">t2 · x←7</text><rect x="364.0" y="122.0" width="80" height="30" rx="4" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.2"/><text x="404.0" y="141.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">t2 · z←4</text><rect x="448.0" y="122.0" width="80" height="30" rx="4" style="fill:none;stroke:var(--rule);stroke-width:1;stroke-dasharray:2 3"/><text x="98.0" y="179.5" text-anchor="end" style="fill:var(--body);font-size:13px">D</text><rect x="112.0" y="160.0" width="80" height="30" rx="4" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.2"/><text x="152.0" y="179.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">t1 · x←3</text><rect x="196.0" y="160.0" width="80" height="30" rx="4" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.2"/><text x="236.0" y="179.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">t1 · y←1</text><rect x="280.0" y="160.0" width="80" height="30" rx="4" style="fill:none;stroke:var(--rule);stroke-width:1;stroke-dasharray:2 3"/><rect x="364.0" y="160.0" width="80" height="30" rx="4" style="fill:none;stroke:var(--rule);stroke-width:1;stroke-dasharray:2 3"/><rect x="448.0" y="160.0" width="80" height="30" rx="4" style="fill:none;stroke:var(--rule);stroke-width:1;stroke-dasharray:2 3"/><text x="98.0" y="217.5" text-anchor="end" style="fill:var(--body);font-size:13px">E</text><rect x="112.0" y="198.0" width="80" height="30" rx="4" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.2"/><text x="152.0" y="217.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">t1 · x←3</text><rect x="196.0" y="198.0" width="80" height="30" rx="4" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.2"/><text x="236.0" y="217.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">t1 · y←1</text><rect x="280.0" y="198.0" width="80" height="30" rx="4" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.2"/><text x="320.0" y="217.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">t2 · x←7</text><rect x="364.0" y="198.0" width="80" height="30" rx="4" style="fill:none;stroke:var(--rule);stroke-width:1;stroke-dasharray:2 3"/><rect x="448.0" y="198.0" width="80" height="30" rx="4" style="fill:none;stroke:var(--rule);stroke-width:1;stroke-dasharray:2 3"/><line x1="446.0" y1="42" x2="446.0" y2="236" style="stroke:var(--ds);stroke-width:2"/><text x="440.0" y="250.0" text-anchor="end" style="fill:var(--ds-ink);font-size:13px;font-weight:700">committed up to here</text><text x="454.0" y="250.0" style="fill:var(--muted);font-size:13px">entry 5: on 2 of 5</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">Raft’s logs on five servers (t1, t2 are terms). The leader appends each client operation as ⟨o, t, n + 1⟩: the operation, the current term and its position. It sends the new entries to the followers, and an entry is committed once a majority (3 of 5) holds it, so entries 1–4 are committed and entry 5, held only by A and B, is not yet. A follower that missed entries (D, E) is brought up to date by the leader. If A crashes, only a server whose log is at least as up to date can win the election, so the new leader holds every committed entry.</figcaption></figure>

**Choosing a new leader** is the election from <a href="#ds.sec.ds-ch5b.notes" data-focus="t-leader-election-in-raft">Chapter 5b</a>: a follower that hears nothing from the leader for a while volunteers, increases the term by 1, and asks for votes; each server votes for the first candidate it hears from in a term, and a majority wins. Slightly different timeouts per follower keep two followers from volunteering at once. Chapter 8 adds one condition: **a server won't vote for a candidate whose log is less up to date than its own.** So:

- The new leader has **the most committed operations** in its log (any majority that elected it overlaps the majority that stored each committed entry).
- Any committed operations the other backups are missing are eventually sent to them by the new leader.

Raft is everywhere: **etcd** (the store behind the Kubernetes control plane), HashiCorp's Consul, Nomad and Vault, CockroachDB, TiKV, YugabyteDB, Kafka's KRaft controller (which replaced ZooKeeper), RabbitMQ quorum queues, MongoDB.

### Paxos, built up step by step

Paxos (Lamport, 1989–2001) is older and harder; Google's Chubby lock service and Spanner, Azure Storage and Cassandra's lightweight transactions use it. The slides don't present the full protocol. They **build it up from scratch** to show where consensus algorithms come from, and that reasoning is what to know.

**Assumptions** (deliberately weak, so realistic): the system is partially synchronous (it may even be asynchronous); messages may be lost, duplicated or reordered; a corrupted message can be detected and ignored; operations are deterministic; processes may **crash** but not fail arbitrarily; processes don't collude.

**Step 1: a leader and a backup.** Start with one server and add a backup. To make both execute commands in the same order, the primary, called the **leader**, gives every command a unique sequence number (a timestamp). Clients send their commands to all servers; the leader decides the order by sending **ACCEPT(o, t)**: "operation $o$ gets number $t$." Clients get a confirmation that says in which order their operation ran. (Commands themselves can always be restored from clients or servers, so the protocol is only about these control messages.)

**Step 2: lost messages.** How does the leader know the backup got ACCEPT(o, t)? The backup answers with **LEARN(o, t)**. If the leader notices $o$ hasn't been learned, it retransmits ACCEPT(o, t) **with the original timestamp**.

**Step 3: one crash breaks it.** Now let the leader crash at the wrong moment:

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 244" role="img" aria-label="Timelines for C1, S1, S2, C2. S1 sends ACCEPT(o1, 1) which is lost, executes o1, replies to C1 and crashes. S2 becomes leader, sends ACCEPT(o2, 1), executes o2 and replies to C2." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><defs><marker id="c8f4a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--ds)"/></marker><marker id="c8f4b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--muted)"/></marker></defs><text x="12.0" y="44.5" style="fill:var(--ink);font-size:13px;font-weight:700">C1</text><line x1="46" y1="40" x2="590" y2="40" style="stroke:var(--body);stroke-width:1.4"/><text x="12.0" y="100.5" style="fill:var(--ink);font-size:13px;font-weight:700">S1</text><line x1="46" y1="96" x2="300" y2="96" style="stroke:var(--ink);stroke-width:2.4"/><line x1="300" y1="96" x2="590" y2="96" style="stroke:var(--rule);stroke-width:1.2;stroke-dasharray:5 4"/><text x="12.0" y="156.5" style="fill:var(--ink);font-size:13px;font-weight:700">S2</text><line x1="46" y1="152" x2="360" y2="152" style="stroke:var(--body);stroke-width:1.4"/><line x1="360" y1="152" x2="590" y2="152" style="stroke:var(--ink);stroke-width:2.4"/><text x="12.0" y="212.5" style="fill:var(--ink);font-size:13px;font-weight:700">C2</text><line x1="46" y1="208" x2="590" y2="208" style="stroke:var(--body);stroke-width:1.4"/><text x="50.0" y="118.0" style="fill:var(--muted);font-size:13px">leader</text><text x="364.0" y="174.0" style="fill:var(--muted);font-size:13px">leader</text><line x1="60.0" y1="40.0" x2="92.0" y2="94.0" marker-end="url(#c8f4b)" style="stroke:var(--muted);stroke-width:1.2;"/><line x1="64.0" y1="40.0" x2="112.0" y2="150.0" marker-end="url(#c8f4b)" style="stroke:var(--muted);stroke-width:1.2;"/><line x1="60.0" y1="208.0" x2="92.0" y2="98.0" marker-end="url(#c8f4b)" style="stroke:var(--muted);stroke-width:1.2;"/><line x1="64.0" y1="208.0" x2="112.0" y2="154.0" marker-end="url(#c8f4b)" style="stroke:var(--muted);stroke-width:1.2;"/><text x="70.0" y="30.0" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">o1</text><text x="70.0" y="226.0" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">o2</text><line x1="150.0" y1="96.0" x2="200.0" y2="146.0" style="stroke:var(--muted);stroke-width:1.5;stroke-dasharray:4 3"/><line x1="204.2" y1="141.8" x2="195.8" y2="150.2" style="stroke:var(--muted);stroke-width:1.8"/><text x="140.0" y="86.0" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">ACCEPT(o1, 1)</text><rect x="223.0" y="89.0" width="14" height="14" rx="2" style="fill:var(--raise);stroke:var(--body);stroke-width:1.2"/><text x="230.0" y="120.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">o1</text><line x1="246.0" y1="92.0" x2="286.0" y2="44.0" marker-end="url(#c8f4a)" style="stroke:var(--ds);stroke-width:1.5;"/><text x="292.0" y="34.0" style="fill:var(--body);font-size:13px">reply: o1 ran as #1</text><line x1="305.0" y1="96.0" x2="311.0" y2="96.0" style="stroke:var(--bad);stroke-width:2"/><line x1="303.5" y1="99.5" x2="305.7" y2="101.7" style="stroke:var(--bad);stroke-width:2"/><line x1="300.0" y1="101.0" x2="300.0" y2="107.0" style="stroke:var(--bad);stroke-width:2"/><line x1="296.5" y1="99.5" x2="294.3" y2="101.7" style="stroke:var(--bad);stroke-width:2"/><line x1="295.0" y1="96.0" x2="289.0" y2="96.0" style="stroke:var(--bad);stroke-width:2"/><line x1="296.5" y1="92.5" x2="294.3" y2="90.3" style="stroke:var(--bad);stroke-width:2"/><line x1="300.0" y1="91.0" x2="300.0" y2="85.0" style="stroke:var(--bad);stroke-width:2"/><line x1="303.5" y1="92.5" x2="305.7" y2="90.3" style="stroke:var(--bad);stroke-width:2"/><text x="372.0" y="142.0" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">ACCEPT(o2, 1)</text><rect x="463.0" y="145.0" width="14" height="14" rx="2" style="fill:var(--raise);stroke:var(--body);stroke-width:1.2"/><text x="470.0" y="176.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">o2</text><line x1="486.0" y1="156.0" x2="526.0" y2="204.0" marker-end="url(#c8f4a)" style="stroke:var(--ds);stroke-width:1.5;"/><text x="430.0" y="236.0" style="fill:var(--body);font-size:13px">reply: o2 ran as #1</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">Why Paxos never executes too early (the slides’ two-server problem). The leader S1 numbers o1 as operation 1 and sends ACCEPT(o1, 1), but that message is lost. S1 executes o1 and tells C1, then crashes before retransmitting. S2 takes over, has never heard of o1, and numbers o2 as operation 1. C1 and C2 now hold contradictory histories. The fix: a server may not execute an operation until it knows the other nonfaulty servers have learned it (their LEARN messages), which with three servers becomes “at least one other LEARN,” so a majority has it.</figcaption></figure>

The leader executed $o_1$ and answered the client *before* knowing the backup had it. **Fix: never execute an operation before it is clear it has been learned.**

**Step 4: three servers, two crashes.** With three servers, the same thing can happen one level deeper: $S_1$ sends ACCEPT($o_1$, 1); $S_2$ learns it, but the copy to $S_3$ is lost. $S_1$ and $S_2$ execute $o_1$ and then both crash. $S_3$ becomes leader, never heard of $o_1$, and gives $o_2$ number 1. So $S_1$ must also wait until it knows $S_3$ has learned $o_1$. That gives the **fundamental rule: a server $S$ cannot execute an operation $o$ until it has received a LEARN($o$) from all other nonfaulty servers.**

**Step 5: failure detection is unreliable.** You can't reliably tell a crashed server from a slow one, so "all other *nonfaulty* servers" is something you can't know for sure. Practical answer: use timeouts, and accept that a detected failure may be false.

**Step 6: three servers is the minimum.** Paxos needs **at least three servers**, and with three the rule becomes: **$S$ cannot execute $o$ until it has received at least one other LEARN($o$)**. With its own copy, that makes two of three: a **majority** will execute $o$, so whichever server leads next has heard of it.

**Step 7: the leader fails.** Simplify: $S_1$ starts as leader, a server can tell it missed a message (a gap in the timestamps) and recover it, and leadership passes in a fixed order $S_1 \to S_2 \to S_3$. If a *backup* crashes, nothing goes wrong. If the leader crashes:

- *After executing $o_1$:* it had a LEARN from at least one backup, so at least one of $S_2$, $S_3$ has $o_1$. If $S_3$ never saw it and $S_2$ takes over and sends ACCEPT($o_2$, 2), $S_3$ sees the unexpected timestamp and says it missed $o_1$; $S_2$ retransmits ACCEPT($o_1$, 1). If instead $S_2$ missed it, then $S_3$ has it; when $S_2$ sends ACCEPT($o_2$, 1) with a stale timestamp, $S_3$ tells $S_2$ it missed ACCEPT($o_1$, 1), and $S_2$ catches up.
- *After only sending ACCEPT($o_1$, 1):* the same gap detection lets the survivors catch up as soon as the new leader proposes something.

Conclusion on the slides: **Paxos with three servers behaves correctly when a single server crashes, no matter when the crash happens.**

**Step 8: false crash detections.** Suppose $S_2$ wrongly decides $S_1$ crashed and takes over, and $S_3$ then receives a delayed ACCEPT($o_1$, 1) from $S_1$ after ACCEPT($o_2$, 1) from $S_2$. If $S_3$ knew who the current leader was, it could reject the late message. So **leaders include their identifier in their messages**.

**Step 9: progress.** Identifiers still leave a problem: two servers can both believe they are leader, and then they don't agree on much; they're stuck. The fix is an **explicit leadership takeover**: before a new leader sends any ACCEPT, it informs the others and makes sure every operation the old leader started has been flushed (executed by enough servers). In the full protocol that's the **propose / promise** exchange (details in the book).

### Comparing Raft and Paxos

| | Raft | Paxos |
|---|---|---|
| Guarantees | Survives $f$ crashes out of $2f + 1$ servers; needs a quiet network to make progress; does **not** handle lying (Byzantine) servers | The same |
| Who may lead | Only a server with an up-to-date log | Anyone; the new leader then recovers what the old one left |
| When leadership changes cost | At **election** time | At **recovery** time |
| What you get | A complete design you can implement | An algorithm, with the engineering left to you |

The last row is why recent systems chose Raft.

### CAP: consistency, availability, partitions

The **CAP theorem**: any networked system providing shared data can provide only **two** of these three:

- **C, consistency:** a shared, replicated item appears as a single, up-to-date copy.
- **A, availability:** updates will always eventually be executed (every request gets a response).
- **P, partition tolerance:** the system tolerates the process group being split by the network.

The slides' conclusion: in a network subject to communication failures, it is **impossible** to build an atomic read/write shared memory that guarantees a response to every request.

The intuition with two processes $P$ and $Q$ that can no longer talk to each other:

- Let **both** go ahead and answer requests → no consistency (they'll diverge).
- Let only **one** go ahead → no availability (the other side's clients get no answer).
- Assume they can always talk → you've assumed partitions away, which a real network doesn't allow.

Since partitions happen, the practical choice is **C or A during a partition**. Raft and Paxos choose C: a minority side can't commit anything. DNS and the eventually consistent stores of <a href="#ds.sec.ds-ch7.notes" data-focus="t-eventual-consistency">Chapter 7</a> choose A.

### Failure detection

How can one process tell that another has crashed? The general model: each process has a **failure detection module**. Process $P$ probes $Q$; if $Q$ reacts, $P$ considers it alive; if $Q$ doesn't react within $t$ time units, $P$ **suspects** $Q$ has crashed. In a synchronous system a suspected crash is a known crash. Elsewhere it's only a suspicion.

In practice ($Q$ sends **heartbeats**):

- If $P$ hasn't received a heartbeat from $Q$ within time $t$, $P$ suspects $Q$.
- If a message from $Q$ arrives later: $P$ stops suspecting $Q$ **and increases its timeout $t$**, since it was too impatient.
- If $Q$ really crashed, $P$ keeps suspecting it, correctly.

This adaptive timeout is how "partially synchronous" systems get "eventually reliable" detection (fail-noisy).

## Reliable client–server communication

### What can go wrong with an RPC

Five things, from the slides:

1. The client can't locate the server.
2. The request message from client to server is lost.
3. The server crashes after receiving a request.
4. The reply message from server to client is lost.
5. The client crashes after sending a request.

The first two are easy: (1) report back to the client (an exception); (2) resend the request after a timeout. The other three are where the trouble is. (<a href="#ds.sec.ds-ch4.notes" data-focus="t-when-a-call-gets-no-answer-book-8-3-2">Chapter 4</a> previewed this.)

### Server crashes

A server can (a) receive, execute and reply normally; (b) receive, execute, then crash before replying; or (c) receive and crash before executing. In (b) and (c) the client sees the same thing, no reply, but needs different responses: in (b) the work is done, in (c) it isn't. Since the client can't tell, there are two possible promises:

- **At-least-once semantics:** the server guarantees it will carry out the operation **at least once**, no matter what (keep retrying). It may run twice.
- **At-most-once semantics:** the server guarantees it will carry out the operation **at most once** (don't retry blindly). It may not run at all.

**Exactly once is impossible in general**, and the slides prove it with a document server. The server does three things: **M** = send the completion message, **P** = complete the processing of the document, and **C** = crash. When it recovers, it tells the client it crashed. The server can choose to send M before P or after P; the crash can come at any point. Brackets mean "never happened":

- M → P → C: crash after reporting completion (and after the update).
- M → C (→ P): crash after reporting completion, but before the update.
- P → M → C: crash after both.
- P → C (→ M): the update happened, then a crash before reporting.
- C (→ P → M) and C (→ M → P): crash before doing anything.

The client chooses when to reissue its request: always, never, only when it got the completion message (ACKed), or only when it didn't. The slides' table, read across each row:

| Client reissues | MPC | MC(P) | C(MP) | PMC | PC(M) | C(PM) |
|---|---|---|---|---|---|---|
| **Always** | DUP | OK | OK | DUP | DUP | OK |
| **Never** | OK | ZERO | ZERO | OK | OK | ZERO |
| **Only when ACKed** | DUP | OK | ZERO | DUP | OK | ZERO |
| **Only when not ACKed** | OK | ZERO | OK | OK | DUP | OK |

The first three columns are the server strategy "M then P", the last three "P then M". OK = processed once, DUP = processed twice, ZERO = not processed at all. **Every row has a DUP or a ZERO**, so no combination of client and server strategies is safe. Fully transparent recovery from a server crash is impossible.

:::check Read the table
The server sends the completion message before processing (M → P). It crashes after sending M but before P. The client got M, and its policy is "reissue only when not ACKed." What happens?
+++
That's column MC(P), row "only when not ACKed": **ZERO**. The client got the completion message so it doesn't reissue, but the server never processed the document. Under "always" or "only when ACKed" the same crash gives OK, but those rows fail elsewhere (DUP for MPC).
:::

### Lost replies

The client sees no answer, and it can't tell whether the request was lost, the server crashed, or the reply was lost. The partial fix is to make operations **idempotent**: repeating one has the same effect as doing it once, so retrying is harmless.

- Idempotent: **pure reads**, and **strict overwrites** ("set balance to 100," Lab 1's `PUT k v`).
- Not idempotent: "add 100 to the balance," "append this line," most banking transactions.

For the non-idempotent ones, the usual addition (from the book) is to number each request so the server recognizes a retransmission and returns the saved reply instead of executing again.

### Client crashes: orphans

If the client crashes after sending a request, the server keeps working and holding resources for nobody. That's an **orphan computation**. The slides' remedies:

- When the client recovers, it **kills or rolls back** its orphans.
- **Option 1, epochs:** when the client recovers, it broadcasts a **new epoch number**; servers kill every computation that belongs to the client's older epochs.
- **Option 2, expiration:** every computation must complete within $T$ time units; older ones are simply removed.

## Reliable group communication

A message sent to a process group $G$ should be delivered to **each member** of $G$. The slides stress one distinction: **receiving** a message (it arrived at the machine) is not **delivering** it (handing it to the application). A middleware layer receives, then decides when it is safe to deliver.

**If processes don't fail**, reliable group communication is just **reliable multicasting**: is every message received and delivered by each recipient, as the sender intended? The usual scheme: the sender numbers its messages and keeps a history buffer of the ones not yet acknowledged; each receiver acknowledges, notices gaps in the sequence numbers, and gets the missing messages retransmitted (**catch-up**) **before delivering** later ones, so delivery is complete and in order.

**If processes can fail**, the definition becomes: communication is reliable when a message is received and delivered by **all nonfaulty group members**. The tricky part: the members must **agree on what the group looks like** before a received message can be delivered. If a member crashes while a multicast is in flight, the survivors must agree whether that message counts. (The book's answer is **virtual synchrony**: a message is delivered to all members of the current group view or to none. It isn't on the slides.)

## Distributed commit

### The problem

Make an operation be performed by **each member of a process group, or by none at all.** Examples: reliable multicasting (a message delivered to all recipients or none), and a **distributed transaction** (each local part must succeed, or the whole thing is undone). In Lab 2, a `put` must land on all three replicas or on none.

### Two-phase commit

The process that started the computation acts as **coordinator**; the processes that must commit are the **participants**.

- **Phase 1a:** the coordinator sends **VOTE_REQUEST** to all participants (also called a pre-write).
- **Phase 1b:** each participant answers **VOTE_COMMIT** (it can commit its local part) or **VOTE_ABORT**. If it votes abort, it aborts its local computation right away.
- **Phase 2a:** the coordinator collects the votes. If **all** are VOTE_COMMIT, it sends **GLOBAL_COMMIT** to everyone; otherwise **GLOBAL_ABORT**.
- **Phase 2b:** each participant that voted commit waits for the global decision and acts on it.

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 374" role="img" aria-label="Coordinator: INIT to WAIT on commit, sending VOTE_REQUEST; WAIT to ABORT on a VOTE_ABORT or timeout, sending GLOBAL_ABORT; WAIT to COMMIT on all VOTE_COMMIT, sending GLOBAL_COMMIT. Participant: INIT to READY on VOTE_REQUEST, sending VOTE_COMMIT; INIT to ABORT on VOTE_REQUEST or timeout, sending VOTE_ABORT; READY to ABORT on GLOBAL_ABORT; READY to COMMIT on GLOBAL_COMMIT." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><defs><marker id="c8f5a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--ds)"/></marker></defs><text x="150.0" y="18.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Coordinator</text><rect x="102.0" y="33.0" width="96.0" height="34.0" rx="17" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="150.0" y="54.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">INIT</text><rect x="102.0" y="123.0" width="96.0" height="34.0" rx="17" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="150.0" y="144.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">WAIT</text><rect x="22.0" y="223.0" width="96.0" height="34.0" rx="17" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="70.0" y="244.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">ABORT</text><rect x="182.0" y="223.0" width="96.0" height="34.0" rx="17" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="230.0" y="244.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">COMMIT</text><line x1="150.0" y1="67.0" x2="150.0" y2="121.0" marker-end="url(#c8f5a)" style="stroke:var(--ds);stroke-width:1.8;"/><circle cx="150.0" cy="94.0" r="9" style="fill:var(--ds)"/><text x="150.0" y="98.3" text-anchor="middle" style="fill:var(--surface);font-size:11.5px;font-weight:700">1</text><line x1="132.0" y1="157.0" x2="86.0" y2="221.0" marker-end="url(#c8f5a)" style="stroke:var(--ds);stroke-width:1.8;"/><circle cx="109.0" cy="189.0" r="9" style="fill:var(--ds)"/><text x="109.0" y="193.3" text-anchor="middle" style="fill:var(--surface);font-size:11.5px;font-weight:700">2</text><line x1="168.0" y1="157.0" x2="214.0" y2="221.0" marker-end="url(#c8f5a)" style="stroke:var(--ds);stroke-width:1.8;"/><circle cx="191.0" cy="189.0" r="9" style="fill:var(--ds)"/><text x="191.0" y="193.3" text-anchor="middle" style="fill:var(--surface);font-size:11.5px;font-weight:700">3</text><text x="10.0" y="288.0" style="fill:var(--ink);font-size:11.5px;font-family:var(--f-mono)">1  commit → VOTE_REQUEST</text><text x="10.0" y="306.0" style="fill:var(--ink);font-size:11.5px;font-family:var(--f-mono)">2  a VOTE_ABORT or timeout → GLOBAL_ABORT</text><text x="10.0" y="324.0" style="fill:var(--ink);font-size:11.5px;font-family:var(--f-mono)">3  all VOTE_COMMIT → GLOBAL_COMMIT</text><line x1="306" y1="10" x2="306" y2="360" style="stroke:var(--rule);stroke-width:1"/><text x="455.0" y="18.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Participant</text><rect x="407.0" y="33.0" width="96.0" height="34.0" rx="17" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="455.0" y="54.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">INIT</text><rect x="407.0" y="123.0" width="96.0" height="34.0" rx="17" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="455.0" y="144.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">READY</text><rect x="327.0" y="223.0" width="96.0" height="34.0" rx="17" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="375.0" y="244.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">ABORT</text><rect x="487.0" y="223.0" width="96.0" height="34.0" rx="17" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="535.0" y="244.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">COMMIT</text><line x1="455.0" y1="67.0" x2="455.0" y2="121.0" marker-end="url(#c8f5a)" style="stroke:var(--ds);stroke-width:1.8;"/><circle cx="455.0" cy="94.0" r="9" style="fill:var(--ds)"/><text x="455.0" y="98.3" text-anchor="middle" style="fill:var(--surface);font-size:11.5px;font-weight:700">1</text><line x1="414.0" y1="62.0" x2="366.0" y2="221.0" marker-end="url(#c8f5a)" style="stroke:var(--ds);stroke-width:1.8;"/><circle cx="392.0" cy="130.0" r="9" style="fill:var(--ds)"/><text x="392.0" y="134.3" text-anchor="middle" style="fill:var(--surface);font-size:11.5px;font-weight:700">2</text><line x1="437.0" y1="157.0" x2="391.0" y2="221.0" marker-end="url(#c8f5a)" style="stroke:var(--ds);stroke-width:1.8;"/><circle cx="414.0" cy="189.0" r="9" style="fill:var(--ds)"/><text x="414.0" y="193.3" text-anchor="middle" style="fill:var(--surface);font-size:11.5px;font-weight:700">3</text><line x1="473.0" y1="157.0" x2="519.0" y2="221.0" marker-end="url(#c8f5a)" style="stroke:var(--ds);stroke-width:1.8;"/><circle cx="496.0" cy="189.0" r="9" style="fill:var(--ds)"/><text x="496.0" y="193.3" text-anchor="middle" style="fill:var(--surface);font-size:11.5px;font-weight:700">4</text><text x="318.0" y="288.0" style="fill:var(--ink);font-size:11.5px;font-family:var(--f-mono)">1  VOTE_REQUEST → VOTE_COMMIT</text><text x="318.0" y="306.0" style="fill:var(--ink);font-size:11.5px;font-family:var(--f-mono)">2  VOTE_REQUEST or timeout → VOTE_ABORT</text><text x="318.0" y="324.0" style="fill:var(--ink);font-size:11.5px;font-family:var(--f-mono)">3  GLOBAL_ABORT → ack</text><text x="318.0" y="342.0" style="fill:var(--ink);font-size:11.5px;font-family:var(--f-mono)">4  GLOBAL_COMMIT → ack</text><text x="150.0" y="350.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">WAIT times out: decide abort</text><text x="455.0" y="366.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">READY times out: ask the others; may block</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">Two-phase commit as two state machines. Each numbered arrow is listed below its diagram as “message received → message sent”. The coordinator moves INIT → WAIT when it sends VOTE_REQUEST and leaves WAIT only with every vote in, or on a timeout. A participant that votes VOTE_ABORT goes straight to ABORT; one that votes VOTE_COMMIT enters READY and gives up the right to decide alone. The shaded states are where a timeout matters, and READY is the one where it can block.</figcaption></figure>

Count the messages for $n$ participants: $n$ vote requests, $n$ votes, $n$ decisions, so $3n$, plus $n$ acknowledgments if participants confirm.

:::tool twopc
:::

### When a participant crashes

A participant that crashes in state $S$ and recovers into $S$ (it logged its state) must work out what to do:

| Recovers in | What it does |
|---|---|
| **INIT** | No problem: it never knew about the protocol, so it aborts (the coordinator can't have committed without its vote) |
| **READY** | It voted commit and is waiting for the decision. It needs to know which way to go, so the coordinator's decision must have been **logged** somewhere it can find |
| **ABORT** | Make entering ABORT **idempotent**, e.g., removing the workspace of results (it may do it twice) |
| **COMMIT** | Make entering COMMIT idempotent too, e.g., copying the workspace to storage |

Two observations from the slides. Participants should keep their results in a **temporary workspace** until the decision, which makes both commit (copy it in) and abort (throw it away) simple to redo after a failure. And logging the coordinator's decision **at every participant** forces a disk write on all of them, which is expensive.

**The cheaper alternative: ask another participant.** A participant $P$ recovering into READY contacts another participant $Q$:

| State of $Q$ | Action by $P$ |
|---|---|
| COMMIT | Make the transition to COMMIT (the decision was commit) |
| ABORT | Make the transition to ABORT |
| INIT | Make the transition to ABORT ($Q$ never voted, so the coordinator can't have decided commit) |
| READY | Contact another participant |

No participant has to log the decision, so this saves I/O. But if **all** participants are READY, nobody knows the decision, and the protocol **blocks**: apparently the coordinator is the one that failed, and the protocol says the decision has to come from the coordinator.

### When the coordinator crashes

The real problem is that the coordinator's final decision **may not be available for some time, or may be lost.** So participants use timeouts:

| Who times out | In state | Safe action |
|---|---|---|
| Participant | INIT (waiting for VOTE_REQUEST) | Abort locally |
| Coordinator | WAIT (waiting for votes) | Decide GLOBAL_ABORT and send it |
| Participant | READY (waiting for the decision) | Ask the other participants, using the table above; if all are READY, **block** |

The essence, in the slides' words: **a recovering participant cannot make a local decision; it depends on other, possibly failed, processes.** A READY participant promised to commit if told to, so it can't abort on its own; and it doesn't know the coordinator chose commit, so it can't commit on its own.

:::example Coordinator crashes after the votes
Three participants all vote VOTE_COMMIT and enter READY. The coordinator crashes before sending a decision. Participant $P_1$ times out and asks $P_2$ and $P_3$. What happens? What changes if the coordinator had already sent GLOBAL_COMMIT to $P_3$ before crashing?
+++
**All READY:** $P_2$ and $P_3$ are READY too, so the table says "contact another participant," and there's nobody left to ask. All three **block** until the coordinator recovers and reads its log. (If its log has no decision, it can safely decide abort, since nobody has heard a decision.)

**$P_3$ got GLOBAL_COMMIT:** $P_3$ is in COMMIT, so when $P_1$ asks it, $P_1$ moves to COMMIT, and $P_2$ does the same. No blocking: one participant that knows the decision is enough. That's why the slides' participant code keeps answering other participants' requests after it has decided.
:::

### The slides' code, in words

The slides end the 2PC part with the book's Python for both roles. Read it as the state machines above:

**Coordinator.** Log WAIT, then send VOTE_REQUEST to every participant. Loop until every participant has voted: receive with a timeout; if the receive **times out**, or any vote is VOTE_ABORT, log ABORT, send GLOBAL_ABORT and stop. Otherwise remove that participant from the "still waiting" list. When the list is empty, log COMMIT and send GLOBAL_COMMIT. Notice the order: **the decision is logged before it is sent**, so a coordinator that crashes after sending can't forget what it decided.

**Participant.** Log INIT and wait for VOTE_REQUEST with a timeout. If it **times out**, the coordinator is presumed dead: give up and decide LOCAL_ABORT. Otherwise do the local work; if it can't commit, send VOTE_ABORT and log LOCAL_ABORT. If it can, log READY, send VOTE_COMMIT, and wait for the decision with a timeout. If that wait **times out**, log NEED_DECISION, send NEED_DECISION to the other participants, and wait until one answers with GLOBAL_COMMIT, GLOBAL_ABORT or LOCAL_ABORT (a LOCAL_ABORT means that participant never voted commit, so abort is safe). Log the outcome. Then **keep serving**: whenever another participant sends NEED_DECISION, answer with your decision.

Two things to be able to point at in that code: where it **blocks** (the READY participant's loop, if nobody ever answers), and why **logging before sending** matters.

:::note Three-phase commit (book only)
The book's fix for blocking is **three-phase commit**, which adds a PRECOMMIT state between READY and COMMIT so that no state can be followed directly by both COMMIT and ABORT. Survivors can then always decide without the coordinator, as long as the network doesn't partition. It isn't on the slides, and it's rarely used in practice: real systems replicate the coordinator with Raft or Paxos instead.
:::

:::lab CP5 and Lab 2 in these terms
Lab 2's CP5 is this section in Java: the node that receives a `put` acts as coordinator, the three nodes are participants, and a node is killed mid-transaction in the screencast. The slide rules map directly: **log a state change before sending the message it implies**; a coordinator that times out in WAIT aborts; a participant in INIT that times out aborts; a participant in READY must find out the decision before acting. Keeping the new value in a temporary workspace until GLOBAL_COMMIT makes "commit" and "abort" both easy to repeat after a restart.
:::

## Recovery

### Forward and backward recovery

When a failure has happened, the system has to be brought back into an **error-free state**:

- **Forward error recovery:** find a new state from which the system can continue. You must know in advance which errors can happen (error-correcting codes do this).
- **Backward error recovery:** bring the system back to a **previous** error-free state. This is what's used in practice, and it requires **recovery points**: saved states (checkpoints) to go back to.

In a distributed system this is harder than in one process, because the processes must **cooperate** to find a state they can *all* go back to that makes sense together.

### Consistent recovery state

The requirement: **every message that has been received is also shown to have been sent in the state of the sender.** If process $P_2$'s saved state says it received $m$, then $P_1$'s saved state must say it sent $m$; otherwise, after rolling back, $P_2$ remembers an effect without its cause. (A message shown as sent but not yet received is fine: it's in transit, and it can be resent.)

A set of checkpoints, one per process, that meets this rule is a **consistent global checkpoint**. Assuming processes checkpoint regularly, the **recovery line** is the **most recent consistent global checkpoint**.

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 210" role="img" aria-label="Two process timelines with checkpoints. Messages m1 from P1 to P2, m2 from P2 to P1, m3 from P1 to P2. A green curve joins P1 at its last checkpoint and P2 at its last checkpoint, labeled recovery line. A dashed red curve joins P1 at its third checkpoint and P2 at its last, labeled inconsistent cut, m3 received but not sent." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><defs><marker id="c8f6a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--ds)"/></marker></defs><text x="12.0" y="74.5" style="fill:var(--ink);font-size:13px;font-weight:700">P1</text><line x1="44" y1="70" x2="560" y2="70" style="stroke:var(--body);stroke-width:1.5"/><text x="12.0" y="174.5" style="fill:var(--ink);font-size:13px;font-weight:700">P2</text><line x1="44" y1="170" x2="520" y2="170" style="stroke:var(--body);stroke-width:1.5"/><rect x="54.0" y="64.0" width="12" height="12" style="fill:var(--ink)"/><rect x="144.0" y="64.0" width="12" height="12" style="fill:var(--ink)"/><rect x="294.0" y="64.0" width="12" height="12" style="fill:var(--ink)"/><rect x="464.0" y="64.0" width="12" height="12" style="fill:var(--ink)"/><rect x="54.0" y="164.0" width="12" height="12" style="fill:var(--ink)"/><rect x="194.0" y="164.0" width="12" height="12" style="fill:var(--ink)"/><rect x="414.0" y="164.0" width="12" height="12" style="fill:var(--ink)"/><text x="60.0" y="56.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">initial state</text><line x1="110.0" y1="70.0" x2="175.0" y2="166.0" marker-end="url(#c8f6a)" style="stroke:var(--ds);stroke-width:1.5;"/><text x="148.0" y="112.0" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">m1</text><line x1="240.0" y1="170.0" x2="270.0" y2="74.0" marker-end="url(#c8f6a)" style="stroke:var(--ds);stroke-width:1.5;"/><text x="262.0" y="128.0" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">m2</text><line x1="340.0" y1="70.0" x2="395.0" y2="166.0" marker-end="url(#c8f6a)" style="stroke:var(--ds);stroke-width:1.5;"/><text x="372.0" y="112.0" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">m3</text><line x1="525.0" y1="170.0" x2="531.0" y2="170.0" style="stroke:var(--bad);stroke-width:2"/><line x1="523.5" y1="173.5" x2="525.7" y2="175.7" style="stroke:var(--bad);stroke-width:2"/><line x1="520.0" y1="175.0" x2="520.0" y2="181.0" style="stroke:var(--bad);stroke-width:2"/><line x1="516.5" y1="173.5" x2="514.3" y2="175.7" style="stroke:var(--bad);stroke-width:2"/><line x1="515.0" y1="170.0" x2="509.0" y2="170.0" style="stroke:var(--bad);stroke-width:2"/><line x1="516.5" y1="166.5" x2="514.3" y2="164.3" style="stroke:var(--bad);stroke-width:2"/><line x1="520.0" y1="165.0" x2="520.0" y2="159.0" style="stroke:var(--bad);stroke-width:2"/><line x1="523.5" y1="166.5" x2="525.7" y2="164.3" style="stroke:var(--bad);stroke-width:2"/><text x="520.0" y="196.0" text-anchor="middle" style="fill:var(--bad);font-size:13px;font-weight:700">P2 fails</text><path d="M470,52 Q452,120 420,188" style="stroke:var(--good);stroke-width:2.2;fill:none"/><text x="476.0" y="40.0" style="fill:var(--good);font-size:13px;font-weight:700">recovery line</text><text x="476.0" y="56.0" style="fill:var(--muted);font-size:13px">consistent</text><path d="M300,52 Q350,120 420,192" style="stroke:var(--bad);stroke-width:2;stroke-dasharray:6 4;fill:none"/><text x="150.0" y="36.0" style="fill:var(--bad);font-size:13px;font-weight:700">inconsistent cut</text><text x="150.0" y="52.0" style="fill:var(--muted);font-size:13px">m3 received, not sent</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">Black squares are checkpoints. A set of checkpoints, one per process, is a consistent cut when every message it records as received is also recorded as sent; a message sent but not yet received is fine (it is in transit, or will be resent). Pairing P1’s checkpoint at 300 with P2’s at 420 is inconsistent: P2’s state includes m3, but P1’s doesn’t include sending it. When P2 fails, the recovery line is the most recent consistent cut, here P1’s last checkpoint with P2’s last.</figcaption></figure>

### Cascaded rollback

If processes checkpoint at the "wrong" moments, no recent combination of checkpoints is consistent, and the recovery line may lie all the way back at **system startup**. Rolling one process back forces another back, which forces the first back further, and so on. That's a **cascaded rollback** (the book calls it the domino effect).

### Independent checkpointing

Each process takes checkpoints whenever it likes, independently, which risks a cascaded rollback to startup. To compute the recovery line afterwards, processes record dependencies:

- $CP_i(m)$ is the $m$th checkpoint of process $P_i$, and $INT_i(m)$ is the interval between $CP_i(m-1)$ and $CP_i(m)$.
- When $P_i$ sends a message during interval $INT_i(m)$, it piggybacks the pair $(i, m)$.
- When $P_j$ receives that message during its interval $INT_j(n)$, it records the dependency $INT_i(m) \to INT_j(n)$, and saves it to storage when it takes checkpoint $CP_j(n)$.

Then: **if $P_i$ rolls back to $CP_i(m-1)$, $P_j$ must roll back to $CP_j(n-1)$**, because $P_j$'s state after that point depends on a message $P_i$ no longer remembers sending. And that rollback may trigger further rollbacks of whoever depends on $P_j$.

:::example Tracing a rollback
$P_1$ sends $m$ during $INT_1(3)$, and $P_2$ receives it during $INT_2(5)$. Later $P_2$ sends $m'$ during $INT_2(5)$, which $P_3$ receives during $INT_3(2)$. $P_1$ crashes and rolls back to $CP_1(2)$. Who else rolls back, and to where?
+++
$P_1$ is back at $CP_1(2)$, the start of $INT_1(3)$, so it no longer sent $m$. $P_2$ has the dependency $INT_1(3) \to INT_2(5)$, so it rolls back to $CP_2(4)$. That undoes sending $m'$, and $P_3$ has $INT_2(5) \to INT_3(2)$, so $P_3$ rolls back to $CP_3(1)$. One crash, three rollbacks: the cascade.
:::

### Coordinated checkpointing

Avoid the cascade by having all processes checkpoint **together**, after a globally coordinated action. The simple version is a **two-phase blocking protocol**:

1. A coordinator multicasts a checkpoint request.
2. Each participant takes a checkpoint, **stops sending application messages**, and reports back that it has checkpointed.
3. When every checkpoint is confirmed, the coordinator broadcasts "checkpoint done," and everyone continues.

No application message crosses the checkpoint line, so the set is always consistent and **cascading rollbacks can't happen**. An optimization from the slides: only the processes that depend on the coordinator's recovery need to take part; the rest can be ignored.

### Message logging

Checkpoints are expensive. The alternative: checkpoint less often, and **log the messages** received since the last checkpoint, so a process can **replay** its behavior from that checkpoint.

This works under the **piecewise deterministic** execution model: a process's execution is a sequence of **state intervals**, each starting with a **nondeterministic** event (such as receiving a message), and everything within an interval is **deterministic**. Record the nondeterministic events, and replaying them from a checkpoint reproduces the process exactly.

**When must a message be logged? To avoid orphans.** Process $Q$ receives and delivers $m_1$ and $m_2$, but $m_2$ is never logged. Then $Q$ sends $m_3$ to $R$, which delivers it. Now $Q$ crashes and replays from its log, which lacks $m_2$, so the replayed $Q$ may never send $m_3$. $R$ is an **orphan process**: its state depends on a message that, in the recovered system, was never sent. $R$'s later work is disconnected from what $P$ and $Q$ are doing, and it may do useless work or get stuck.

The slides make this precise:

- $DEP(m)$: the processes to which $m$ has been delivered, plus any process to which a message causally dependent on the delivery of $m$ has been delivered.
- $COPY(m)$: the processes that have a copy of $m$ but have **not yet reliably stored** it.
- $FAIL$: the set of crashed processes.

**$Q$ is orphaned $\iff$ there is a message $m$ with $Q \in DEP(m)$ and $COPY(m) \subseteq FAIL$.** Some message $Q$ depends on is gone for good, because every process that had a copy has crashed before storing it.

Two kinds of protocol:

- **Pessimistic logging:** for each message that isn't yet stable (stored), at most one process depends on it: $|DEP(m)| \le 1$. In practice, **an unstable message must be made stable before the process sends its next message.** Orphans can't happen; you pay a disk write before each send.
- **Optimistic logging:** let messages stay unstable, but if $COPY(m) \subseteq FAIL$, make sure that **eventually** $DEP(m) \subseteq FAIL$ too: roll back each orphan $Q$ until $Q \notin DEP(m)$. You "kill" potential orphans after a crash instead of logging everything up front, which can be cheaper when crashes are rare.

:::check Orphan or not?
$Q$ delivered $m$ from $P$ and then sent $m'$ to $R$, which delivered it. $m$ was never written to stable storage, and only $Q$ had a copy. $Q$ crashes. Is $R$ an orphan? What would pessimistic logging have done differently?
+++
$R \in DEP(m)$ (it delivered $m'$, which causally depends on $m$), and $COPY(m) = \{Q\} \subseteq FAIL$. So **$R$ is an orphan**. Pessimistic logging would have made $m$ stable before $Q$ was allowed to send $m'$, so $COPY(m)$ would be empty and $Q$ could replay $m$ after the crash.
:::

## Slides vs book: what to prioritize

The slides follow the book closely but skip some sections. For the final, the slide material comes first.

| On the slides (study first) | Book only (lower priority) |
|---|---|
| Dependability, failure types, omission vs commission, halting types, redundancy | Transient / intermittent / permanent faults (still worth a line), TMR |
| $k + 1$ and $2k + 1$, flooding consensus, Raft, Paxos built up step by step, Raft vs Paxos | Byzantine agreement and $3k + 1$ (the Ch 9 slides use $k \le (n-1)/3$), FLP impossibility |
| CAP, heartbeat failure detection | |
| Five RPC failures, at-least/at-most once, the M/P/C table, idempotence, orphans (epochs, expiration) | Reincarnation variants, scalable reliable multicast and feedback suppression |
| Receive vs deliver, reliable multicast with catch-up | Virtual synchrony, the six multicast orderings |
| 2PC: phases, state machines, failing participant, asking other participants, failing coordinator, the Python | Three-phase commit |
| Forward/backward recovery, recovery line, cascaded rollback, independent and coordinated checkpointing, message logging, $DEP$/$COPY$/$FAIL$, pessimistic vs optimistic | Stable storage |

## What to be able to do by the final

| Skill | Where on this page |
|---|---|
| Classify a failure (including omission vs commission); say what a synchronous, asynchronous or partially synchronous system can detect | "Failure models", "Halting failures" |
| Size a group for $k$ halting or arbitrary failures; size a Raft/Paxos cluster | "How many replicas?" and its check |
| Trace flooding consensus and say who can decide when | "Flooding-based consensus" |
| Trace a Raft commit; say why the new leader has every committed entry | "Raft" |
| Explain why Paxos waits for LEARN messages, why it needs three servers, and why leaders send identifiers | "Paxos, built up step by step" |
| Explain CAP with two processes | "CAP" |
| List the five RPC failures; read the M/P/C table; pick idempotent operations; handle orphans | "Reliable client–server communication" |
| Trace 2PC through any crash or timeout; use the "ask another participant" table; find where it blocks | "Distributed commit" and the 2PC stepper |
| Decide whether a cut is consistent; trace a cascaded rollback; identify an orphan with $DEP$/$COPY$/$FAIL$ | "Recovery" |

:::sheet
**Dependability:** availability (ready) · reliability (continuous) · safety (no catastrophe) · maintainability (repair). $C$ depends on $C^*$. Fault → error → failure; transient / intermittent / permanent. Availability $=$ MTTF/(MTTF + MTTR).

**Failures:** crash · omission (receive/send) · timing · response (value/state-transition) · arbitrary (Byzantine). **Omission** = didn't do what it should; **commission** = did what it shouldn't; deliberate = security problem. **Async:** can't detect crashes · **sync:** can detect omission/timing · **partially sync:** normally can. Fail-stop (reliably detectable) · fail-noisy (eventually) · fail-silent (can't tell what) · fail-safe (benign) · fail-arbitrary (malicious). **Redundancy:** information · time · physical. TMR: $3p^2 - 2p^3$.

**Groups:** flat (no single point, slow votes) vs hierarchical (coordinator). $k$-fault tolerant: halting $k+1$; arbitrary + voting $2k+1$ (Byzantine agreement $3k+1$, $k \le (n-1)/3$). Assumes identical members, same command order → consensus. **Flooding:** fail-stop; per round multicast $C_i^r$, merge, deterministic select; decide only if sure your set is everyone's (heard from all), else another round. **Raft:** leader per term; append $\langle o, t, n+1\rangle$, send entries, commit on majority acks; vote only for candidates with logs at least as up to date → new leader has all commits; random-ish timeouts. **Paxos (slides):** ACCEPT(o, t) from leader, LEARN(o, t) back, resend with same $t$; never execute before learned; rule: wait for LEARN from all other nonfaulty servers; ≥3 servers, then one other LEARN (majority); leaders send their identifier (reject stale ACCEPT); takeover flushes old leader's ops (propose/promise). **Raft vs Paxos:** both $f$ of $2f+1$ crashes, need quiet network, no Byzantine; Raft only up-to-date leaders, pays at election; Paxos anyone, pays at recovery. **CAP:** pick 2 of consistency, availability, partition tolerance → during a partition, C or A. **Failure detector:** heartbeat within $t$ else suspect; late message → unsuspect, increase $t$.

**RPC failures:** can't locate (report) · lost request (resend) · server crash · lost reply · client crash. **At-least-once** (retry, may duplicate) vs **at-most-once** (may not run). M/P/C table: every client reissue strategy (always / never / only when ACKed / only when not ACKed) × server order (M→P, P→M) has a DUP or ZERO → exactly-once impossible. **Idempotent:** reads, strict overwrites; not "add". **Orphans:** kill on recovery; new epoch number; expire after $T$.

**Group communication:** receive ≠ deliver. No failures: sequence numbers + history + acks, catch up before delivering. With failures: delivered to all nonfaulty members; agree on membership first.

**2PC:** VOTE_REQUEST → VOTE_COMMIT/VOTE_ABORT (abort voter aborts now) → GLOBAL_COMMIT only if all commit, else GLOBAL_ABORT. Coordinator INIT→WAIT→COMMIT/ABORT; participant INIT→READY→COMMIT/ABORT (INIT→ABORT on abort vote). $3n$ messages (+$n$ acks). **Participant recovers:** INIT → abort; READY → needs decision (log it: costly) or ask $Q$: COMMIT→commit, ABORT→abort, INIT→abort, READY→ask another; all READY → **block**. ABORT/COMMIT entries idempotent; temporary workspace. **Timeouts:** participant INIT → abort; coordinator WAIT → GLOBAL_ABORT; READY → ask others. Log before send. 3PC (book): PRECOMMIT, no blocking without partitions.

**Recovery:** forward (new state) vs backward (checkpoint; used). Consistent: every received message shown as sent. Recovery line = most recent consistent global checkpoint. Cascaded rollback → back to start. **Independent:** piggyback $(i, m)$ from $INT_i(m)$; receiver logs $INT_i(m) \to INT_j(n)$ at $CP_j(n)$; $P_i$ to $CP_i(m-1)$ ⇒ $P_j$ to $CP_j(n-1)$. **Coordinated:** request → checkpoint + stop sending → report → done; no cascade. **Message logging:** piecewise deterministic; orphan $Q \iff \exists m: Q \in DEP(m) \wedge COPY(m) \subseteq FAIL$. Pessimistic $|DEP(m)| \le 1$: make stable before next send. Optimistic: roll orphans back until $Q \notin DEP(m)$.
:::

:::pitfalls
- Sizing a Raft or Paxos cluster with $k + 1$. They need a live **majority**: $2f + 1$ servers survive $f$ crashes. $k + 1$ is for a group whose *client* takes any single answer.
- Using $2k + 1$ when members must agree among themselves while some lie. Voting on outputs is $2k + 1$; Byzantine agreement is $3k + 1$.
- Saying a crash can always be detected. Only in a synchronous system (fail-stop). Asynchronous: never reliably; partially synchronous: normally, with timeouts that can be wrong.
- Mixing up the failure types: a correct but late answer is **timing**, a wrong value is **response (value)**, no answer is **omission** or **crash**.
- Thinking a Raft entry is committed when the leader appends it. It's committed once a **majority** has stored it.
- Letting a Paxos server execute an operation as soon as it gets ACCEPT. It must first know the operation has been **learned** (with three servers: one other LEARN).
- Claiming exactly-once RPC is achievable in general. The M/P/C table shows every strategy can duplicate or lose the operation.
- Calling "add 100" idempotent. Only reads and strict overwrites are.
- Saying a READY participant may abort on timeout. It promised to commit if told to; it must find the decision.
- Saying a participant in INIT that times out must block. It can abort: the coordinator can't decide commit without its vote.
- Forgetting that one participant in COMMIT (or ABORT, or INIT) is enough to decide. 2PC only blocks when **every** reachable participant is READY.
- Calling a cut inconsistent because a message was **sent but not received**. That's fine (in transit). Inconsistent is **received but not sent**.
- Saying coordinated checkpointing can cascade. It can't; independent checkpointing can.
- Thinking pessimistic logging logs "eventually." It makes each message stable **before the next send**, which is what rules out orphans.
:::

:::connect
- **Lab 2:** CP3's membership list is the process group; CP4's per-key lock is mutual exclusion that must survive a crashed holder; CP5 is two-phase commit across three nodes, including a node killed mid-transaction: this chapter's timeout and recovery tables, exactly.
- **Chapter 1:** dependability and fault → error → failure are defined there; "you can't tell slow from dead" is one of the eight fallacies' consequences.
- **Chapter 4:** RPC's promise of looking like a local call breaks down here, which is why at-most-once and idempotence matter.
- **Chapter 5:** Raft's leader election is a Chapter 5 election plus a log condition; totally ordered multicast is what a fault-tolerant group needs.
- **Chapter 7:** Raft is primary-backup; majorities are quorums; CAP is why eventually consistent stores exist.
- **Chapter 9:** arbitrary failures done on purpose are attacks; a Sybil attacker who registers several identities breaks the $k \le (n-1)/3$ assumption without breaking any protocol rule.
- **Math 270:** TMR's $3p^2 - 2p^3$ is a binomial probability; availability $= \text{MTTF}/(\text{MTTF} + \text{MTTR})$ is a long-run fraction of time.
:::

```cards
- id: piOJMTYy
  q: Paxos as the slides build it, in four rules?
  a: "The leader numbers each operation and sends ACCEPT(o, t); a backup answers LEARN(o, t), and the leader resends ACCEPT with the same t until it's learned. A server never executes an operation before it knows it has been learned (with three servers: at least one other LEARN, so a majority has it). Leaders put their identifier in messages so a stale leader's ACCEPT can be rejected, and a new leader first flushes the old leader's outstanding operations (propose/promise)."
  tag: algorithm
- id: gT3cwgQb
  q: Pessimistic vs optimistic message logging?
  a: "Pessimistic: every unstable message has at most one dependent ($|DEP(m)| \\le 1$), so a process makes a message stable before sending its next message; no orphans. Optimistic: messages may stay unstable; if $COPY(m) \\subseteq FAIL$, roll orphans back until $DEP(m) \\subseteq FAIL$. Cheaper when crashes are rare."
  tag: compare
- id: heKCCvnN
  q: What is an orphan computation in RPC, and the slides' remedies?
  a: Work a server keeps doing for a client that crashed. The recovered client kills or rolls back its orphans; or it broadcasts a new epoch number and servers kill computations from older epochs; or every computation must finish within T time units and older ones are removed.
  tag: list
- id: t-depends
  q: When does component C depend on C*?
  a: When the correctness of C's behavior depends on the correctness of C*'s behavior. Components are processes or channels.
  tag: definition
- id: t-dep4
  q: The four dependability requirements, each in a phrase?
  a: "Availability: readiness for usage. Reliability: continuity of service delivery. Safety: very low probability of catastrophes. Maintainability: how easily a failed system can be repaired."
  tag: list
- id: t-omcom
  q: Omission vs commission failure?
  a: Omission is failing to take an action you should have taken; commission is taking an action you should not have taken. Deliberate ones are security problems, and you generally can't tell deliberate from accidental.
  tag: compare
- id: t-syncdetect
  q: What can you detect in an asynchronous, a synchronous and a partially synchronous system?
  a: "Asynchronous (no time bounds): crashes can't be detected reliably. Synchronous (bounded speeds and delays): omission and timing failures can be detected reliably. Partially synchronous (usually synchronous, unbounded asynchronous periods): crashes can normally be detected reliably."
  tag: compare
- id: t-halt5
  q: The five halting-failure assumptions?
  a: "Fail-stop: crash, reliably detectable. Fail-noisy: crash, eventually detectable. Fail-silent: omission or crash, clients can't tell which. Fail-safe: arbitrary but benign. Fail-arbitrary: arbitrary and malicious."
  tag: list
- id: t-groupassume
  q: What two assumptions do the k + 1 and 2k + 1 group sizes rest on?
  a: All members are identical, and all members process commands in the same order, so every nonfaulty member does exactly the same thing.
  tag: concept
- id: t-flood
  q: Flooding consensus in three steps, and when may a process decide?
  a: "Each round, multicast your set of known commands; merge what you receive; apply a shared deterministic select(). A process may decide only when it knows its set is the same as everyone's (it heard from every live process); otherwise it waits another round."
  tag: algorithm
- id: t-raftentry
  q: What does a Raft leader do with a client operation o?
  a: "Appends $\\langle o, t, n+1\\rangle$ (operation, current term, next position) to its log, sends the new entries to the followers, and commits o once a majority has acknowledged."
  tag: algorithm
- id: t-raftvote
  q: Why does Raft's new leader hold every committed operation?
  a: A server refuses to vote for a candidate whose log is less up to date than its own. Every committed entry is on a majority, and every winning majority overlaps it, so the winner has that entry.
  tag: concept
- id: t-paxos3
  q: Why does Paxos need at least three servers?
  a: With two, the leader would have to hear LEARN from the backup before executing, and if either is down nothing can proceed safely. With three, one other LEARN plus its own copy is a majority, so the next leader is guaranteed to know the operation.
  tag: concept
- id: t-paxosid
  q: Why do Paxos leaders include their identifier in messages?
  a: Crash detection can be wrong. If an old leader's delayed ACCEPT arrives after the new leader's, a server that knows the current leader can reject the stale message.
  tag: concept
- id: t-raftpaxos
  q: Raft vs Paxos in three lines?
  a: Both survive f crashes of 2f + 1, need a quiet network to progress, and don't handle lying nodes. Raft lets only an up-to-date server lead and pays at election time; Paxos lets anyone lead and pays at recovery time. Raft is a full implementation design, Paxos an algorithm.
  tag: compare
- id: t-cap
  q: The CAP theorem and its two-process intuition?
  a: "A networked shared-data system can have only two of consistency, availability and partition tolerance. If P and Q can't communicate: both proceed → no consistency; one proceeds → no availability; assume they always can → no partition tolerance."
  tag: concept
- id: t-heartbeat
  q: Practical failure detection with heartbeats?
  a: If P gets no heartbeat from Q within t, P suspects Q. If a message from Q arrives later, P stops suspecting it and increases t. If Q really crashed, P keeps suspecting it.
  tag: algorithm
- id: t-mpc
  q: In the document-server example, what are M, P and C?
  a: "M: the server sends the completion message. P: it completes processing the document. C: it crashes. The server picks M before P or P before M; the crash can come anywhere."
  tag: definition
- id: t-mpctable
  q: What does the M/P/C table prove?
  a: For each client reissue strategy (always, never, only when ACKed, only when not ACKed) and each server order, some crash point gives DUP (processed twice) or ZERO (not processed). No combination is safe, so fully transparent server recovery, and exactly-once, are impossible.
  tag: concept
- id: t-idem
  q: Which operations are idempotent, per the slides?
  a: Pure reads and strict overwrites. Many operations, like most banking transactions, are not.
  tag: list
- id: t-recvdeliv
  q: Receiving vs delivering a group message?
  a: Receiving means it arrived at the machine; delivering means it was handed to the application. Reliable multicast holds a received message back (to catch up on missing ones, or to agree on membership) before delivering it.
  tag: compare
- id: t-reliablegc
  q: When is group communication reliable if processes can fail?
  a: When every message is received and delivered by all nonfaulty group members. The hard part is agreeing on who the group is before delivering.
  tag: definition
- id: t-2pcphases
  q: 2PC's four steps?
  a: "1a: coordinator sends VOTE_REQUEST. 1b: each participant replies VOTE_COMMIT or VOTE_ABORT (and aborts right away if it votes abort). 2a: all commit → GLOBAL_COMMIT, otherwise GLOBAL_ABORT. 2b: participants act on the decision."
  tag: algorithm
- id: t-2pcrecover
  q: A 2PC participant recovers into each state. What does it do?
  a: "INIT: abort. READY: it needs the decision (from a log, or by asking). ABORT: redo the abort idempotently (remove the workspace). COMMIT: redo the commit idempotently (copy the workspace to storage)."
  tag: algorithm
- id: t-2pclog
  q: Why do the slides prefer asking other participants over logging the coordinator's decision?
  a: Logging the decision forces a disk write at every participant, which is costly. Asking another participant needs no extra write, but blocks if all participants are READY.
  tag: compare
- id: t-2pcworkspace
  q: Why do 2PC participants keep results in a temporary workspace?
  a: Commit becomes "copy the workspace to storage" and abort becomes "throw the workspace away," and both are easy to repeat after a crash.
  tag: concept
- id: t-2pccode
  q: In the slides' coordinator code, what happens on a receive timeout?
  a: It treats it like a VOTE_ABORT, logs ABORT, sends GLOBAL_ABORT and stops. The decision is always logged before it is sent.
  tag: concept
- id: t-fwdback
  q: Forward vs backward error recovery, and which is used?
  a: Forward finds a new state to continue from (needs to know the errors in advance); backward returns to a previous error-free state using recovery points. Backward is used in practice.
  tag: compare
- id: t-recline
  q: Consistent recovery state and recovery line?
  a: Consistent means every message recorded as received is also recorded as sent. The recovery line is the most recent consistent global checkpoint.
  tag: definition
- id: t-intdep
  q: The independent-checkpointing rollback rule?
  a: "If $P_i$ sent a message in $INT_i(m)$ that $P_j$ received in $INT_j(n)$, then when $P_i$ rolls back to $CP_i(m-1)$, $P_j$ must roll back to $CP_j(n-1)$, which may cascade further."
  tag: formula
- id: t-coordcp
  q: Coordinated checkpointing's blocking protocol?
  a: The coordinator multicasts a checkpoint request; each process checkpoints, stops sending application messages and reports back; once all have confirmed, the coordinator broadcasts checkpoint-done and everyone continues. No cascading rollbacks.
  tag: algorithm
- id: t-orphanq
  q: When is process Q an orphan?
  a: "When some message m has $Q \\in DEP(m)$ (Q depends on m's delivery) and $COPY(m) \\subseteq FAIL$ (everyone who held an unstored copy has crashed)."
  tag: formula
```

```practice
- type: mc
  id: t-commission
  level: 1
  q: |-
    A replica sends a client an acknowledgment for a write it never performed. In the slides' terms, this is:
  choices: ["An omission failure", "A commission failure", "A timing failure", "A crash failure"]
  answer: 1
  solution: |-
    It took an action it should not have taken: a commission failure (and an arbitrary one). An omission failure would be *not* doing something it should.
- type: mc
  id: t-detect
  level: 2
  q: |-
    In which kind of system can a process reliably conclude that a silent peer has crashed?
  choices: ["Asynchronous", "Synchronous", "Any system, given a long enough timeout", "None: crashes can never be detected"]
  answer: 1
  solution: |-
    Only with bounded execution speeds and message delays (synchronous) does "no reply within the bound" prove a failure. In an asynchronous system the reply may still come; in a partially synchronous one, detection normally works but can be wrong.
- type: num
  id: t-k1
  level: 1
  q: |-
    A group's clients accept any single reply. Members fail only by crashing. How many members tolerate 3 simultaneous crashes?
  answer: 4
  solution: |-
    Halting failures need $k + 1 = 4$: one survivor's answer is correct.
- type: num
  id: t-raftack
  level: 1
  q: |-
    A Raft cluster has 7 servers. Counting the leader's own copy, how many servers must hold an entry before the leader commits it?
  answer: 4
  solution: |-
    A majority of 7 is 4.
- type: num
  id: t-raftsize
  level: 1
  q: |-
    You want a Raft cluster that keeps committing with any 3 servers crashed. Minimum number of servers?
  answer: 7
  solution: |-
    $2f + 1 = 7$: with 3 down, 4 remain, a majority of 7.
- type: free
  id: t-floodq
  level: 2
  q: |-
    Flooding consensus, four processes. In round 1, $P_1$ crashes after its command reached only $P_4$. Who can decide at the end of round 1, and why can't the others?
  answer: |-
    Only $P_4$. It heard from every live process, including $P_1$, so it holds every command that exists and its select() is final. $P_2$ and $P_3$ know $P_1$ crashed but not whether its command reached anyone, so their sets might differ from $P_4$'s; they wait a round, receive $P_4$'s set, and then decide the same command.
  solution: |-
    The rule: decide only when you're sure your set equals everyone's.
- type: free
  id: t-paxoswait
  level: 3
  q: |-
    In the slides' two-server Paxos scenario, the leader executes $o_1$ and replies to its client before hearing LEARN($o_1$) from the backup, then crashes. Explain what goes wrong and the rule that prevents it.
  answer: |-
    The backup never got ACCEPT($o_1$, 1), so when it takes over it numbers the next operation $o_2$ as 1 and executes it. Client 1 was told $o_1$ ran first; client 2 is told $o_2$ ran first: the histories contradict each other. The rule: a server may not execute an operation until it knows the operation has been learned by the other (nonfaulty) servers; with three servers, until it has at least one other LEARN, so a majority has it.
  solution: |-
    This is why Paxos needs three servers: waiting for every other server would stall on any single crash.
- type: mc
  id: t-capq
  level: 2
  q: |-
    During a network partition, both halves of a replicated store keep accepting writes for the same keys. Which CAP property have they given up?
  choices: ["Availability", "Partition tolerance", "Consistency", "None; this is allowed by CAP"]
  answer: 2
  solution: |-
    Letting both sides go ahead keeps them available but lets the copies diverge: no consistency.
- type: mc
  id: t-mpcq
  level: 2
  q: |-
    The server processes before replying (P → M). It processes the document, then crashes before sending the completion message. The client always reissues after a crash. Result?
  choices: ["OK", "DUP", "ZERO", "It depends on the network"]
  answer: 1
  solution: |-
    Column PC(M), row "always": the document was processed, the client reissues, it's processed again: DUP.
- type: mc
  id: t-idemq
  level: 1
  q: |-
    Which operation can a client safely retry after a lost reply?
  choices: ["append(log, line)", "deposit(acct, 100)", "put(key, value) that overwrites", "increment(counter)"]
  answer: 2
  solution: |-
    A strict overwrite is idempotent: doing it twice leaves the same state as doing it once. The others add something each time.
- type: num
  id: t-2pcmsgs
  level: 1
  q: |-
    2PC with 4 participants, everyone votes commit, participants acknowledge the decision. How many messages in total?
  answer: 16
  solution: |-
    VOTE_REQUEST 4 + votes 4 + GLOBAL_COMMIT 4 = $3n = 12$, plus 4 acknowledgments = 16.
- type: mc
  id: t-2pcask
  level: 2
  q: |-
    A participant recovers in READY with no decision logged. It contacts participant Q, which is in ABORT. What should it do?
  choices: ["Block until the coordinator recovers", "Commit", "Abort", "Ask another participant"]
  answer: 2
  solution: |-
    Q in ABORT means the outcome was abort (or Q voted abort, which forces it). Make the transition to ABORT.
- type: mc
  id: t-2pcwait
  level: 1
  q: |-
    The coordinator has sent VOTE_REQUEST and times out waiting for one participant's vote. What does the slides' code do?
  choices: ["Keep waiting forever", "Send GLOBAL_COMMIT to the ones that voted", "Log ABORT and send GLOBAL_ABORT", "Ask the participants for each other's votes"]
  answer: 2
  solution: |-
    A timeout in WAIT is treated like a VOTE_ABORT. That's always safe: nobody can have committed without a GLOBAL_COMMIT.
- type: free
  id: t-2pclab
  level: 3
  q: |-
    Lab 2: three nodes, node A coordinates `put(k, v)`. A logs GLOBAL_COMMIT, sends it to B, and crashes before sending it to C. C is READY. Walk through what C does, and what A does when it restarts.
  answer: |-
    C times out in READY and asks the others for the decision. B is in COMMIT, so C commits too. (If C had only reached A, which is down, it would have to keep trying: block.) When A restarts, its log says GLOBAL_COMMIT, so it resends GLOBAL_COMMIT to anyone that hasn't acknowledged; B and C apply it idempotently.
  solution: |-
    Logging the decision before sending it is what lets A finish the job after restarting.
- type: num
  id: t-rollback
  level: 2
  q: |-
    Independent checkpointing. $P_1$ sent a message during $INT_1(4)$ that $P_2$ received during $INT_2(6)$. $P_1$ rolls back to $CP_1(3)$. To which checkpoint number must $P_2$ roll back (assuming no other dependencies)?
  answer: 5
  solution: |-
    The dependency is $INT_1(4) \to INT_2(6)$. $P_1$ rolling back to $CP_1(3)$ undoes the send, so $P_2$ rolls back to $CP_2(6-1) = CP_2(5)$.
- type: mc
  id: t-cutq
  level: 1
  q: |-
    Which pair of checkpoints is inconsistent?
  choices: ["P1's state shows m sent; P2's state doesn't show m received", "P2's state shows m received; P1's state doesn't show m sent", "Neither shows m", "Both show m"]
  answer: 1
  solution: |-
    Received but not sent would be an effect without a cause after recovery. Sent but not received is fine: the message is in transit.
- type: mc
  id: t-pessq
  level: 2
  q: |-
    Under pessimistic message logging, a process that has delivered an unlogged message m wants to send a new message. What must it do first?
  choices: ["Nothing; logging happens in the background", "Make m stable (log it)", "Take a full checkpoint", "Ask the sender of m to log it"]
  answer: 1
  solution: |-
    Pessimistic logging keeps $|DEP(m)| \le 1$ for unstable m, so m must be made stable before the process sends anything that could make another process depend on m.
```

```vocab
- term: Commission failure
  def: A component does something it should not have done, such as sending a forged or duplicate message. The opposite of an omission failure.
- term: Partially synchronous system
  def: A system that behaves synchronously most of the time, with no bound on how long it may behave asynchronously. Crashes can normally be detected with timeouts, but a timeout can be wrong.
- term: ACCEPT and LEARN (Paxos)
  def: "The leader's ACCEPT(o, t) says operation o gets sequence number t; a server's LEARN(o, t) confirms it has it. The leader resends ACCEPT with the same t until it is learned."
  eg: With three servers, a server executes o only after at least one other LEARN(o).
- term: Temporary workspace
  def: Where a 2PC participant keeps its results until the global decision. Commit copies it to storage, abort deletes it, and both are easy to repeat after a crash.
- term: Orphan computation
  def: Work a server keeps doing for a client that has crashed. Removed by the recovered client, by a new epoch number, or by expiring after a time limit.
- term: Epoch number
  def: A counter a recovering client broadcasts so that servers kill every computation belonging to its older epochs.
- term: Cascaded rollback
  def: Rolling back one process forces others to roll back, which forces more, possibly to system startup. Caused by checkpoints taken at the wrong moments.
- term: DEP, COPY and FAIL
  def: "For a message m: DEP(m) is the processes that depend on its delivery, COPY(m) the processes holding a copy not yet stored, FAIL the crashed processes. Q is an orphan if Q is in DEP(m) and COPY(m) is a subset of FAIL."
```
