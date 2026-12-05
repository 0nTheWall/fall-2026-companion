---
id: ds-ch6
week: 6
mark: "Ch 6"
title: Naming
subtitle: Names, identifiers and addresses; finding a moving entity (broadcast, forwarding pointers, home agents, Chord, hierarchical location services); name spaces, links and mounting; iterative vs recursive resolution; DNS; attribute-based naming and LDAP
dates: "Lecture Wed 11/4 · Quiz 6 was due Tue 11/17"
book: "Book 6.1–6.5; the module objectives cite 6.2.3, 6.2.5, 6.3.2, 6.3.4 and 6.4. Lab 0 cites 6.1"
exams: ["Final"]
status: "Teaching version, rewritten 11/25 and checked the same day against the Chapter 6 slides (CS450-Ch06.pdf, 61 slides) and the Canvas module objectives"
---

:::overview
Every time one program uses another thing in a distributed system (a server, a file, a replica, a user), it has to **name** that thing and then **find where it is right now**. Turning a name into a place you can send a message is called **name resolution**, and this chapter is about doing it at scale while things move, crash and change.

The chapter splits names into three kinds, and each section of this page builds one:

1. **Flat names** are random-looking identifiers with no structure, such as a hash or a hardware address. Because the name says nothing about location, you need machinery to find the entity: broadcasting, forwarding pointers, a home that tracks it, a **distributed hash table** such as **Chord**, or a tree of directories.
2. **Structured names** are human-friendly paths like `ftp.cs.vu.nl` or `/home/steen/mbox`. They form a tree, which you resolve one label at a time. Splitting that tree across many servers, and choosing **iterative** or **recursive** resolution, is how the **Domain Name System (DNS)** scales to the whole internet.
3. **Attribute-based names** describe an entity by its properties ("a color printer on floor 2"). Directory services such as **LDAP** answer those searches.

The Canvas module lists three objectives:

- distinguish flat, structured and attribute-based naming, and pick one for a scenario;
- trace a resolution through the DNS hierarchy, and explain what caching buys and what it costs in staleness;
- explain how a distributed hash table places data and what happens when nodes join or leave.

For the final, the hand skills are: build a Chord finger table and trace a lookup, compare iterative and recursive resolution (messages, load, caching), read DNS records, and explain why names, identifiers and addresses are kept apart.
:::

:::key Before you start: what this chapter builds on
Four ideas from earlier. If one feels shaky, reread it first; this page leans on all of them.

- **<a href="#ds.sec.ds-ch1.notes">Chapter 1, scaling techniques</a>:** hide latency, **partition** the work, and **replicate and cache**. DNS uses all three, and it is the book's main example of a service that is logically centralized but physically distributed.
- **<a href="#ds.sec.ds-ch2.notes" data-focus="t-chord-as-the-chapter-2-slides-use-it">Chapter 2, Chord as the slides use it</a>:** the ring, $\text{succ}(k)$ and finger tables were already on the midterm. This page adds why lookups take $O(\log N)$ hops, how joins work, and more practice.
- **<a href="#ds.sec.ds-ch2.notes" data-focus="t-example-the-network-file-system-nfs">Chapter 2, NFS</a>:** the remote access model. Mounting a remote directory, below, is how NFS glues a server's files into your tree.
- **Your OS course (CS 360):** path names, hard links, symbolic links and `mount` on a single machine. A distributed name space is the same idea spread over many machines.

**Where this chapter leads:** <a href="#ds.sec.ds-ch7.notes">Chapter 7</a> explains why cached DNS answers can be stale (caching is replication, and DNS is eventually consistent). <a href="#ds.sec.ds-ch9.notes" data-focus="t-secure-naming">Chapter 9</a> makes naming secure.
:::

## Names, identifiers and addresses

### The problem

In Lab 0, nginx forwards requests to `kvnode`. But `kvnode` is not one machine. It is however many replica containers are running right now, each with its own address, and those addresses change whenever you scale, restart or kill a container. So which string should a client hold on to? The address works until the container moves. The name keeps working, but only if something translates it to the current addresses every time.

That is the whole chapter in one example: **names should stay put while addresses change, and something has to connect the two.**

### Three words that do most of the work

- An **entity** is anything you might want to use: a host, a printer, a file, a service, a user, a process, a web page.
- A **name** is a string of bits or characters that refers to an entity.
- To use an entity you need an **access point**, such as a particular network address and port. The **name of an access point is an address**. One entity can have several access points (a server with two network cards, a service with five replicas), and access points come and go (a laptop joins a new network, a container gets a new IP address).

Why not just use the address as the name? Because addresses **change** and can be **reused**. If you named the web server by its address and it moved, every reference to it would break, and the old address might now belong to something else. A name that stays the same when the entity moves is **location-independent**, and that is what you want to hand out.

### Identifiers

An **identifier** is a name with three strict properties:

1. It refers to **at most one** entity.
2. Each entity is referred to by **at most one** identifier.
3. It **always** refers to the same entity: it is never reused.

The slides also name a **pure name**: a name with no meaning at all, just a random string, which you can only compare for equality. An identifier doesn't have to be pure; it can carry content (a hash of a file's data is an identifier that says something about the file).

Identifiers are for machines. **Human-friendly names** (file names, host names like `ftp.cs.vu.nl`) are for people, and they break all three rules happily: one host can have several names, and names get reused when a company shuts down.

Because of these differences, resolution often runs in **two steps**:

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 160" role="img" aria-label="Three boxes left to right: human-friendly name kvnode, identifier, address 172.18.0.5 port 8080. A naming service maps the name to the identifier; a location service maps the identifier to the address." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><defs><marker id="c6f1a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--ds)"/></marker></defs><rect x="10.0" y="40.0" width="150.0" height="62.0" rx="8" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="85.0" y="67.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">Human-friendly name</text><text x="85.0" y="84.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">kvnode</text><rect x="225.0" y="40.0" width="150.0" height="62.0" rx="8" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="300.0" y="67.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">Identifier</text><text x="300.0" y="84.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">container 3f9c2e…</text><rect x="440.0" y="40.0" width="150.0" height="62.0" rx="8" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="515.0" y="67.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">Address</text><text x="515.0" y="84.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">172.18.0.5:8080</text><line x1="162.0" y1="71.0" x2="222.0" y2="71.0" marker-end="url(#c6f1a)" style="stroke:var(--ds);stroke-width:1.8;"/><line x1="377.0" y1="71.0" x2="437.0" y2="71.0" marker-end="url(#c6f1a)" style="stroke:var(--ds);stroke-width:1.8;"/><text x="192" y="28" text-anchor="middle" style="fill:var(--ds-ink);font-size:13px;font-weight:700">naming service</text><text x="407" y="28" text-anchor="middle" style="fill:var(--ds-ink);font-size:13px;font-weight:700">location service</text><text x="85" y="128" text-anchor="middle" style="fill:var(--muted);font-size:13px">for people;</text><text x="85" y="145" text-anchor="middle" style="fill:var(--muted);font-size:13px">may change or be shared</text><text x="300" y="128" text-anchor="middle" style="fill:var(--muted);font-size:13px">for machines;</text><text x="300" y="145" text-anchor="middle" style="fill:var(--muted);font-size:13px">one entity, never reused</text><text x="515" y="128" text-anchor="middle" style="fill:var(--muted);font-size:13px">where it is right now;</text><text x="515" y="145" text-anchor="middle" style="fill:var(--muted);font-size:13px">changes when it moves</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">Resolution usually runs in two steps. The left step rarely changes, so it can be cached heavily (structured naming, DNS). The right step changes whenever the entity moves, so it needs a mechanism built for updates (the flat-naming schemes in the next section).</figcaption></figure>

The two steps behave differently, which is why the chapter treats them separately:

| Step | How often the answer changes | What it needs | Covered in |
|---|---|---|---|
| Name → identifier | Rarely | Lots of caching and replication | Structured naming, DNS |
| Identifier → address | Every time the entity moves | Fast, reliable updates | Flat naming |

:::lab Lab 0, section 6.1
The Compose service name `kvnode` is a **name**. Each replica container has its own IP **address** (access point), and those come and go as you scale, kill or restart containers. nginx resolves `kvnode` through Docker's built-in DNS **on every request** (that's the `proxy_pass` fix the Lab 0 handout points you to), so the set of addresses it load-balances across tracks reality. If nginx had resolved the name once at start-up, it would keep sending traffic to dead addresses. Hard-coding container IPs would break for the same reason: an address is not an identifier.
:::

:::check Is it an identifier?
For each, decide whether it satisfies all three identifier properties: (a) an IP address, (b) the Compose service name `kvnode`, (c) a student number the college never reassigns, (d) a phone number, (e) the SHA-256 hash of a file's contents.
+++
- **(a) No.** A host can have several IP addresses, and addresses are reused when a container dies or a laptop leaves the network.
- **(b) No.** It refers to several replicas at once, which breaks property 1. It's a perfectly good *name*, just not an identifier.
- **(c) Yes.** One student, one number, never reused.
- **(d) No.** Numbers get reassigned after someone cancels a plan.
- **(e) Yes, for content.** The hash names one exact sequence of bytes, the same bytes always give the same hash, and a different file gives a different hash (collisions are astronomically unlikely). This "name = hash of the thing" idea comes back in secure flat naming below.
:::

## Flat naming: finding an entity from its identifier

A **flat name** has no structure: it says nothing about *where* the entity is. Given only a flat identifier, how do you find the entity's current address? The book gives five answers. They go roughly from "works on one local network" to "works across the whole internet," and each fixes a weakness of the one before.

### Broadcasting

The simplest idea: **ask everyone.** Send one message to every machine: "who has identifier X?" Only the machine that has X answers, with its address.

This is exactly how the **Address Resolution Protocol (ARP)** works on a local network. A machine knows the IP address it wants to reach and broadcasts "who has 192.168.1.7?"; the owner replies with its hardware (MAC) address.

**Where it breaks:** every machine has to listen to and process every query. That's fine on one LAN, and hopeless on a large network, where broadcasts would swamp everyone. **Multicasting** to a group instead of everyone helps a little, but the idea doesn't scale beyond a local network.

### Forwarding pointers

When an entity moves from A to B, it **leaves a pointer** at A that says "I'm at B now." A client that still has the old address follows the chain of pointers until it finds the entity.

- **Good:** simple, and nobody else has to be told about the move.
- **Bad:** if the entity moves a lot, chains get **long**, and every hop adds latency. Every intermediate location must stay alive to keep the chain intact: one crashed host breaks the chain.

For distributed objects the book implements this with **stub–scion pairs (SSP)**. The client-side proxy (stub) points to a server-side stub (scion); when the object moves, it leaves a new stub behind that points to the scion at its new location. Two fixes keep chains short: when a request reaches the object, the **current location is sent back** so the client's stub can point there directly (a **shortcut**), and chains can be collapsed periodically.

### Home-based approaches

Give every entity a fixed **home** that always knows where the entity is right now. The slides call this a **single-tiered scheme**: the entity's home address is registered at a naming service, the home keeps track of the entity's current **foreign address**, and a client contacts the home first and then continues to the foreign location.

The standard example is **Mobile IP**. A mobile device has a permanent **home address** on its home network, where a **home agent** keeps track of its current, temporary **care-of address** on whatever network it is visiting.

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 240" role="img" aria-label="Sender and mobile host are both in Seattle; the home agent is in Boston. Packets go sender to home agent to mobile host, a triangle. A dashed arrow shows the home agent telling the sender the care-of address; another shows later packets going directly." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><defs><marker id="c6f3a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--ds)"/></marker><marker id="c6f3b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--muted)"/></marker></defs><rect x="20.0" y="150.0" width="150.0" height="58.0" rx="8" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="95.0" y="175.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Sender</text><text x="95.0" y="192.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">in Seattle</text><rect x="225.0" y="20.0" width="150.0" height="58.0" rx="8" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="300.0" y="45.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Home agent</text><text x="300.0" y="62.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">home network, Boston</text><rect x="430.0" y="150.0" width="150.0" height="58.0" rx="8" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="505.0" y="175.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Mobile host</text><text x="505.0" y="192.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">care-of address, Seattle</text><line x1="110.0" y1="148.0" x2="250.0" y2="82.0" marker-end="url(#c6f3a)" style="stroke:var(--ds);stroke-width:1.8;"/><circle cx="165.0" cy="108.0" r="9" style="fill:var(--ds)"/><text x="165.0" y="112.3" text-anchor="middle" style="fill:var(--surface);font-size:11.5px;font-weight:700">1</text><text x="70" y="112" text-anchor="middle" style="fill:var(--muted);font-size:13px">to the home</text><text x="70" y="128" text-anchor="middle" style="fill:var(--muted);font-size:13px">address</text><line x1="350.0" y1="82.0" x2="490.0" y2="148.0" marker-end="url(#c6f3a)" style="stroke:var(--ds);stroke-width:1.8;"/><circle cx="435.0" cy="108.0" r="9" style="fill:var(--ds)"/><text x="435.0" y="112.3" text-anchor="middle" style="fill:var(--surface);font-size:11.5px;font-weight:700">3</text><text x="530" y="112" text-anchor="middle" style="fill:var(--muted);font-size:13px">tunneled to the</text><text x="530" y="128" text-anchor="middle" style="fill:var(--muted);font-size:13px">care-of address</text><path d="M270.0,82.0 Q213.0,130.1 140.0,146.0" marker-end="url(#c6f3b)" style="stroke:var(--muted);stroke-width:1.4; stroke-dasharray:5 4;fill:none"/><circle cx="213.0" cy="133.0" r="9" style="fill:var(--muted)"/><text x="213.0" y="137.3" text-anchor="middle" style="fill:var(--surface);font-size:11.5px;font-weight:700">2</text><line x1="174.0" y1="190.0" x2="426.0" y2="190.0" marker-end="url(#c6f3b)" style="stroke:var(--muted);stroke-width:1.6; stroke-dasharray:5 4;"/><circle cx="300.0" cy="190.0" r="9" style="fill:var(--muted)"/><text x="300.0" y="194.3" text-anchor="middle" style="fill:var(--surface);font-size:11.5px;font-weight:700">4</text><text x="300" y="226" text-anchor="middle" style="fill:var(--muted);font-size:13px">later packets go direct, a few blocks instead of across the country twice</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">Mobile IP, numbered as in the book. (1) The sender only knows the permanent home address, so the first packet crosses the country to the home network. (2) The home agent tells the sender where the host is now, and (3) tunnels that first packet to the care-of address. (4) Later packets go straight there. Without step 2 every packet would take the long way round: that detour is triangle routing.</figcaption></figure>

The slides list three problems:

- **Triangle routing (poor geographical scalability):** if nobody learns the care-of address, every packet detours through the home network, even when the sender and the device are in the same city. Step 2 in the figure is the fix: after the first packet, the sender learns the care-of address and talks to the device directly.
- **The home address has to be supported for the entity's whole lifetime.** If the home network goes down, nobody can find the entity.
- **The home is fixed.** If the entity moves somewhere permanently, its home is now a pointless detour and a single point of failure. The slides' fix: add another level of naming. Look the home up in DNS, so the home itself can be moved by changing a record.

:::example How long is the triangle?
A sender and a mobile host are both in Seattle, 5 ms apart one way. The host's home agent is in Boston, 35 ms one way from each of them. How long does the first packet take to arrive, and how long do later packets take once the sender knows the care-of address?
+++
First packet: Seattle → Boston (35 ms), then tunneled Boston → Seattle (35 ms), so **70 ms**. Once the sender knows the care-of address, packets go direct: **5 ms**, fourteen times faster. Without route optimization, every packet would cost 70 ms.
:::

### Distributed hash tables: Chord

The first three schemes all have a weak spot: broadcasting doesn't scale, chains break, and homes are fixed points. A **distributed hash table (DHT)** spreads the job over all the nodes, with no special node and no broadcasting. Chord is the DHT you need to know for the exam.

#### The ring

Pick a number of bits $m$. Every node gets an $m$-bit identifier, usually the hash of its IP address, and every data item gets an $m$-bit **key**, the hash of its name. Picture the $2^m$ possible values arranged clockwise around a **ring**, so that counting past $2^m - 1$ wraps back to 0.

**The storage rule:** key $k$ is stored at $\text{succ}(k)$, the **first node whose identifier is $\ge k$**, going clockwise and wrapping past the top. Put another way, each node is responsible for the keys from just after its predecessor up to and including itself.

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 430" role="img" aria-label="A ring of 32 positions with nodes 1, 4, 9, 11, 14, 18, 20, 21 and 28. Dashed fingers from node 1 go to 4, 9 and 18. The lookup for key 26 from node 1 goes 1 to 18 to 20 to 21 to 28." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><defs><marker id="c6f2a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--ds)"/></marker><marker id="c6f2b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--muted)"/></marker></defs><circle cx="215" cy="215" r="165" style="stroke:var(--rule);stroke-width:1.5"/><line x1="215.0" y1="54.0" x2="215.0" y2="46.0" style="stroke:var(--rule);stroke-width:1"/><text x="215.0" y="36.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">0</text><line x1="246.4" y1="57.1" x2="248.0" y2="49.2" style="stroke:var(--rule);stroke-width:1"/><line x1="276.6" y1="66.3" x2="279.7" y2="58.9" style="stroke:var(--rule);stroke-width:1"/><line x1="304.4" y1="81.1" x2="308.9" y2="74.5" style="stroke:var(--rule);stroke-width:1"/><line x1="328.8" y1="101.2" x2="334.5" y2="95.5" style="stroke:var(--rule);stroke-width:1"/><line x1="348.9" y1="125.6" x2="355.5" y2="121.1" style="stroke:var(--rule);stroke-width:1"/><line x1="363.7" y1="153.4" x2="371.1" y2="150.3" style="stroke:var(--rule);stroke-width:1"/><line x1="372.9" y1="183.6" x2="380.8" y2="182.0" style="stroke:var(--rule);stroke-width:1"/><line x1="376.0" y1="215.0" x2="384.0" y2="215.0" style="stroke:var(--rule);stroke-width:1"/><text x="398.0" y="219.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">8</text><line x1="372.9" y1="246.4" x2="380.8" y2="248.0" style="stroke:var(--rule);stroke-width:1"/><line x1="363.7" y1="276.6" x2="371.1" y2="279.7" style="stroke:var(--rule);stroke-width:1"/><line x1="348.9" y1="304.4" x2="355.5" y2="308.9" style="stroke:var(--rule);stroke-width:1"/><line x1="328.8" y1="328.8" x2="334.5" y2="334.5" style="stroke:var(--rule);stroke-width:1"/><text x="344.4" y="348.4" text-anchor="middle" style="fill:var(--muted);font-size:13px">12</text><line x1="304.4" y1="348.9" x2="308.9" y2="355.5" style="stroke:var(--rule);stroke-width:1"/><line x1="276.6" y1="363.7" x2="279.7" y2="371.1" style="stroke:var(--rule);stroke-width:1"/><line x1="246.4" y1="372.9" x2="248.0" y2="380.8" style="stroke:var(--rule);stroke-width:1"/><line x1="215.0" y1="376.0" x2="215.0" y2="384.0" style="stroke:var(--rule);stroke-width:1"/><text x="215.0" y="402.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">16</text><line x1="183.6" y1="372.9" x2="182.0" y2="380.8" style="stroke:var(--rule);stroke-width:1"/><line x1="153.4" y1="363.7" x2="150.3" y2="371.1" style="stroke:var(--rule);stroke-width:1"/><line x1="125.6" y1="348.9" x2="121.1" y2="355.5" style="stroke:var(--rule);stroke-width:1"/><line x1="101.2" y1="328.8" x2="95.5" y2="334.5" style="stroke:var(--rule);stroke-width:1"/><line x1="81.1" y1="304.4" x2="74.5" y2="308.9" style="stroke:var(--rule);stroke-width:1"/><line x1="66.3" y1="276.6" x2="58.9" y2="279.7" style="stroke:var(--rule);stroke-width:1"/><line x1="57.1" y1="246.4" x2="49.2" y2="248.0" style="stroke:var(--rule);stroke-width:1"/><line x1="54.0" y1="215.0" x2="46.0" y2="215.0" style="stroke:var(--rule);stroke-width:1"/><text x="32.0" y="219.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">24</text><line x1="57.1" y1="183.6" x2="49.2" y2="182.0" style="stroke:var(--rule);stroke-width:1"/><line x1="66.3" y1="153.4" x2="58.9" y2="150.3" style="stroke:var(--rule);stroke-width:1"/><text x="45.9" y="149.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">26</text><line x1="81.1" y1="125.6" x2="74.5" y2="121.1" style="stroke:var(--rule);stroke-width:1"/><line x1="101.2" y1="101.2" x2="95.5" y2="95.5" style="stroke:var(--rule);stroke-width:1"/><line x1="125.6" y1="81.1" x2="121.1" y2="74.5" style="stroke:var(--rule);stroke-width:1"/><line x1="153.4" y1="66.3" x2="150.3" y2="58.9" style="stroke:var(--rule);stroke-width:1"/><line x1="183.6" y1="57.1" x2="182.0" y2="49.2" style="stroke:var(--rule);stroke-width:1"/><line x1="245.6" y1="61.0" x2="324.6" y2="105.4" marker-end="url(#c6f2b)" style="stroke:var(--muted);stroke-width:1.2; stroke-dasharray:4 4;"/><line x1="245.6" y1="61.0" x2="367.0" y2="245.2" marker-end="url(#c6f2b)" style="stroke:var(--muted);stroke-width:1.2; stroke-dasharray:4 4;"/><line x1="245.4" y1="62.0" x2="155.3" y2="359.1" marker-end="url(#c6f2a)" style="stroke:var(--ds);stroke-width:2.4;"/><circle cx="200.4" cy="210.6" r="9" style="fill:var(--ds)"/><text x="200.4" y="214.9" text-anchor="middle" style="fill:var(--surface);font-size:11.5px;font-weight:700">1</text><line x1="155.3" y1="359.1" x2="104.7" y2="325.3" marker-end="url(#c6f2a)" style="stroke:var(--ds);stroke-width:2.4;"/><circle cx="144.4" cy="320.6" r="9" style="fill:var(--ds)"/><text x="144.4" y="324.9" text-anchor="middle" style="fill:var(--surface);font-size:11.5px;font-weight:700">2</text><line x1="104.7" y1="325.3" x2="85.3" y2="301.7" marker-end="url(#c6f2a)" style="stroke:var(--ds);stroke-width:2.4;"/><circle cx="115.1" cy="297.0" r="9" style="fill:var(--ds)"/><text x="115.1" y="301.3" text-anchor="middle" style="fill:var(--surface);font-size:11.5px;font-weight:700">3</text><line x1="85.3" y1="301.7" x2="104.7" y2="104.7" marker-end="url(#c6f2a)" style="stroke:var(--ds);stroke-width:2.4;"/><circle cx="95.0" cy="203.2" r="9" style="fill:var(--ds)"/><text x="95.0" y="207.5" text-anchor="middle" style="fill:var(--surface);font-size:11.5px;font-weight:700">4</text><rect x="56.6" y="145.9" width="12" height="12" transform="rotate(45 62.6 151.9)" style="fill:var(--surface);stroke:var(--ds);stroke-width:2"/><circle cx="247.2" cy="53.2" r="7" style="fill:var(--ds);stroke:var(--surface);stroke-width:2"/><text x="251.5" y="36.1" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">1</text><circle cx="331.7" cy="98.3" r="7" style="fill:var(--ds);stroke:var(--surface);stroke-width:2"/><text x="347.2" y="87.3" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">4</text><circle cx="376.8" cy="247.2" r="7" style="fill:var(--ds);stroke:var(--surface);stroke-width:2"/><text x="398.4" y="256.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">9</text><circle cx="352.2" cy="306.7" r="7" style="fill:var(--ds);stroke:var(--surface);stroke-width:2"/><text x="370.5" y="323.4" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">11</text><circle cx="278.1" cy="367.4" r="7" style="fill:var(--ds);stroke:var(--surface);stroke-width:2"/><text x="286.6" y="392.3" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">14</text><circle cx="151.9" cy="367.4" r="7" style="fill:var(--ds);stroke:var(--surface);stroke-width:2"/><text x="143.4" y="392.3" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">18</text><circle cx="98.3" cy="331.7" r="7" style="fill:var(--ds);stroke:var(--surface);stroke-width:2"/><text x="82.8" y="351.7" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">20</text><circle cx="77.8" cy="306.7" r="7" style="fill:var(--ds);stroke:var(--surface);stroke-width:2"/><text x="59.5" y="323.4" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">21</text><circle cx="98.3" cy="98.3" r="7" style="fill:var(--ds);stroke:var(--surface);stroke-width:2"/><text x="82.8" y="87.3" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">28</text><text x="425" y="40" style="fill:var(--ink);font-size:13px;font-weight:700">Ring m = 5 (positions 0–31)</text><circle cx="432" cy="64" r="7" style="fill:var(--ds)"/><text x="447" y="68" style="fill:var(--body);font-size:13px">node</text><rect x="426" y="85" width="12" height="12" transform="rotate(45 432 91)" style="fill:var(--surface);stroke:var(--ds);stroke-width:2"/><text x="447" y="95" style="fill:var(--body);font-size:13px">key 26</text><line x1="425" y1="117" x2="441" y2="117" style="stroke:var(--muted);stroke-width:1.2;stroke-dasharray:4 4"/><text x="447" y="121" style="fill:var(--body);font-size:13px">fingers of node 1</text><text x="447" y="138" style="fill:var(--muted);font-size:13px">FT₁ = 4, 4, 9, 9, 18</text><line x1="425" y1="160" x2="441" y2="160" style="stroke:var(--ds);stroke-width:2.4"/><text x="447" y="164" style="fill:var(--body);font-size:13px">lookup(26) from 1</text><circle cx="433.0" cy="192.0" r="9" style="fill:var(--ds)"/><text x="433.0" y="196.3" text-anchor="middle" style="fill:var(--surface);font-size:11.5px;font-weight:700">1</text><text x="449" y="196" style="fill:var(--ink);font-size:13px;font-weight:700">1 → 18</text><text x="449" y="213" style="fill:var(--muted);font-size:13px">farthest finger ≤ 26</text><circle cx="433.0" cy="232.0" r="9" style="fill:var(--ds)"/><text x="433.0" y="236.3" text-anchor="middle" style="fill:var(--surface);font-size:11.5px;font-weight:700">2</text><text x="449" y="236" style="fill:var(--ink);font-size:13px;font-weight:700">18 → 20</text><text x="449" y="253" style="fill:var(--muted);font-size:13px">fingers 20,20,28,28,4</text><circle cx="433.0" cy="272.0" r="9" style="fill:var(--ds)"/><text x="433.0" y="276.3" text-anchor="middle" style="fill:var(--surface);font-size:11.5px;font-weight:700">3</text><text x="449" y="276" style="fill:var(--ink);font-size:13px;font-weight:700">20 → 21</text><text x="449" y="293" style="fill:var(--muted);font-size:13px">fingers 21,28,28,28,4</text><circle cx="433.0" cy="312.0" r="9" style="fill:var(--ds)"/><text x="433.0" y="316.3" text-anchor="middle" style="fill:var(--surface);font-size:11.5px;font-weight:700">4</text><text x="449" y="316" style="fill:var(--ink);font-size:13px;font-weight:700">21 → 28</text><text x="449" y="333" style="fill:var(--muted);font-size:13px">26 ∈ (21, 28]: done</text><text x="425" y="370" style="fill:var(--body);font-size:13px">Node 28 = succ(26)</text><text x="425" y="387" style="fill:var(--body);font-size:13px">stores key 26.</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">The textbook ring. Each node stores the keys between its predecessor (exclusive) and itself (inclusive), so node 28 holds keys 22–28. Node 1&#39;s fingers (dashed) jump 1, 2, 4, 8 and 16 positions ahead. The lookup for key 26 jumps far first, then takes smaller and smaller steps, never passing 26.</figcaption></figure>

In the figure ($m = 5$, so positions 0–31), node 28 is responsible for keys 22–28, node 1 for keys 29, 30, 31 and 0 and 1 (the wrap), node 4 for keys 2–4, and so on.

This placement is called **consistent hashing**, and its payoff shows up when nodes come and go. When a node joins, it only takes over keys from **one** node, its successor; when it leaves, it hands its keys to that same successor. Everybody else is untouched. (Compare a normal hash table, `key % N`: change $N$ and almost every key moves.)

#### Finger tables

To find $\text{succ}(k)$, a node could just pass the request clockwise from successor to successor. That works but takes up to $N$ hops. Instead, each node $p$ keeps a **finger table** of $m$ shortcuts:
$$FT_p[i] = \text{succ}(p + 2^{i-1}) \pmod{2^m}, \qquad i = 1, \dots, m$$

In words: entry $i$ is "the node responsible for the spot $2^{i-1}$ positions ahead of me." The spots are 1, 2, 4, 8, … ahead, so the fingers reach a little way, a bit further, and finally halfway around the ring.

Building one by hand is a four-column table. For node 1 on the book's ring:

| $i$ | $2^{i-1}$ | $p + 2^{i-1}$ | $FT_1[i] = \text{succ}(\cdot)$ |
|---|---|---|---|
| 1 | 1 | 2 | **4** |
| 2 | 2 | 3 | **4** |
| 3 | 4 | 5 | **9** |
| 4 | 8 | 9 | **9** (9 is a node, and succ is "≥") |
| 5 | 16 | 17 | **18** |

Near the top of the ring, take the sum **mod $2^m$** before looking up the successor. For node 28: $28 + 4 = 32 \to 0$, and $\text{succ}(0) = 1$.

#### Lookup

**The rule:** node $p$ looking for key $k$:

1. If $k$ lies between $p$ and its first finger, that is, $k \in (p, FT_p[1]]$, then $FT_p[1]$ (its successor) stores $k$. Send the request there; done.
2. Otherwise, forward the request to the **farthest finger that does not pass $k$** (the book writes this as $FT_p[j] \le k < FT_p[j+1]$, read around the ring). Repeat from that node.

The slides write step 1 as $p < k < FT_p[1]$, without the "or equal." Nothing changes: if $k = FT_p[1]$ exactly, step 2 picks $FT_p[1]$ anyway, since it's the farthest finger that doesn't pass $k$.

**Why it's fast:** the fingers are $1, 2, 4, \dots, 2^{m-1}$ positions apart, so whatever the remaining distance to $k$, some finger covers at least half of it. Each hop at least halves the distance, so a lookup takes $O(\log N)$ hops for $N$ nodes. With a million nodes that's about 20 hops, not a million.

:::example The textbook ring
$m = 5$, nodes {1, 4, 9, 11, 14, 18, 20, 21, 28}. Build $FT_1$ and $FT_{28}$, then trace a lookup of key 26 from node 1 and key 12 from node 28.
+++
$FT_1$: succ(2)=**4**, succ(3)=**4**, succ(5)=**9**, succ(9)=**9**, succ(17)=**18**.

$FT_{28}$: succ(29)=**1**, succ(30)=**1**, succ(0)=**1**, succ(4)=**4**, succ(12)=**14** (wrapping mod 32).

**Key 26 from 1:** 26 is not in (1, 4], so take the farthest finger of 1 not past 26: that's 18, so 1 → 18. At 18 the fingers are {20, 20, 28, 28, 4}; 28 would pass 26, so → 20. At 20 the fingers are {21, 28, 28, 28, 4}, so → 21. At 21, $26 \in (21, FT_{21}[1] = 28]$, so → **28**, which stores key 26. Path: 1 → 18 → 20 → 21 → 28, four hops.

**Key 12 from 28:** 28 → 4 → 9 → 11 → 14. Node 14 = succ(12) stores it.
:::

:::tool chord
:::

:::check Build a finger table
Same ring. Build $FT_{14}$, then say which node stores key 30 and trace its lookup from node 11 ($FT_{11} = \{14, 14, 18, 20, 28\}$).
+++
$FT_{14}$: succ(15) = **18**, succ(16) = **18**, succ(18) = **18**, succ(22) = **28**, succ(30) = **1** (no node from 30 to 31, so wrap to 1).

Key 30 is stored at succ(30) = **1**. From 11: 30 is not in (11, 14], and the farthest finger not past 30 is 28, so 11 → 28. At 28, $30 \in (28, FT_{28}[1] = 1]$ (that interval wraps past 31), so → **1**. Two hops.
:::

#### The book's Python version

The slides show the book's Python class for a Chord node. Its finger table is laid out slightly differently from the math above, which is worth knowing if code shows up on the exam:

- `FT[0]` holds the node's **predecessor**, `FT[1]` to `FT[m]` hold the fingers $\text{succ}(p + 2^{i-1})$, and one extra slot at the end holds the node's own identifier.
- Its local lookup checks three cases in order: if $k$ is in (predecessor, self], **this node** stores it; else if $k$ is in (self, `FT[1]`], the **successor** does; otherwise it scans for the $i$ with $k$ in [`FT[i]`, `FT[i+1]`) and forwards to **`FT[i]`**, which is the "farthest finger that doesn't pass $k$" rule.

Here is the same logic as a short sketch (mine, not the book's code), with `between(k, a, b)` meaning "$k$ is in $[a, b)$ going clockwise":

```python
def next_hop(self, k):
    if between(k, self.pred + 1, self.id + 1):   # k in (pred, self]
        return self.id                            # I store k
    if between(k, self.id + 1, self.FT[1] + 1):  # k in (self, FT[1]]
        return self.FT[1]                         # my successor stores k
    for i in range(1, self.m):                    # farthest finger not past k
        if between(k, self.FT[i], self.FT[i + 1]):
            return self.FT[i]
    return self.FT[self.m]
```

#### Joining, leaving and keeping the ring correct

A node $p$ that wants to join asks any existing node to look up $\text{succ}(p+1)$, which is its future successor. It links in between that node and its predecessor and takes over the keys it is now responsible for. In the Chapter 2 example, a node joining at 25 takes keys 22–25 from node 28; node 28 keeps 26–28, and nobody else changes.

Nodes join and crash all the time, so no table stays correct for long. Each node periodically runs a **stabilization** step: ask your successor for its predecessor, and if a new node has slipped in between, adopt it as your successor. Finger tables are refreshed the same way, one entry at a time. Lookups still work while fingers are slightly stale, because a stale finger just means a slightly longer route.

#### Network proximity

Ring neighbors are chosen by hash, so consecutive identifiers can be on different continents, and a 5-hop lookup can cross the ocean five times. Three fixes:

- **Topology-aware node assignment:** give nearby machines nearby identifiers. Hard in practice, and it can unbalance the ring.
- **Proximity routing:** keep several candidate next hops for each step and pick the one with the lowest delay. The slides' Chord example: $FT_p[i]$ is the first node in the interval $[p + 2^{i-1},\ p + 2^i - 1]$, but any node in that interval would make the same progress, so $p$ can store several of them and forward to the closest.
- **Proximity neighbor selection:** when the protocol allows a choice of which node to put in a routing table, choose a nearby one.

:::warn The three Chord mistakes that cost points
- **$\ge$, not $>$.** If a node's identifier is exactly $k$, it stores $k$ (succ(9) = 9 in $FT_1$ above).
- **Forgetting to wrap.** Take $p + 2^{i-1}$ mod $2^m$, and remember $\text{succ}$ wraps past the top to the smallest node.
- **Overshooting.** Forward to the farthest finger that does *not* pass $k$, never to the finger closest to $k$ from the far side.
:::

### Hierarchical location services

Chord is great for lookups but ignores geography. A **hierarchical location service** builds geography in. Divide the network into a **tree of domains**: the root domain covers everything, its children cover continents or countries, and so on down to small **leaf domains** (a campus network, a cell tower). Each domain has a **directory node** that keeps a record for every entity inside the domain:

- Usually at a **leaf**, the record holds the entity's **address**. (The slides' invariant allows the address to sit in an intermediate node too, for example for an entity that moves around a lot inside that region.)
- Higher up, the record holds a **pointer to a child domain**, and the slides state the rule exactly: an intermediate node points to a child **if and only if** the subtree under that child stores an address of the entity.

So the **root knows about every entity**, but only which branch to look in, and an upward lookup always stops at the root at the latest.

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 260" role="img" aria-label="A tree: root directory, two middle directories A and B, four leaf domains. The root and dir(B) hold pointer records for entity E, and leaf B2 holds its address. A lookup from leaf A1 goes up to A, up to the root, down to B, and down to B2." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><defs><marker id="c6f4a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--ds)"/></marker></defs><line x1="300" y1="54" x2="160" y2="98" style="stroke:var(--rule);stroke-width:1.5"/><line x1="300" y1="54" x2="440" y2="98" style="stroke:var(--rule);stroke-width:1.5"/><line x1="160" y1="134" x2="80" y2="178" style="stroke:var(--rule);stroke-width:1.5"/><line x1="160" y1="134" x2="240" y2="178" style="stroke:var(--rule);stroke-width:1.5"/><line x1="440" y1="134" x2="380" y2="178" style="stroke:var(--rule);stroke-width:1.5"/><line x1="440" y1="134" x2="520" y2="178" style="stroke:var(--rule);stroke-width:1.5"/><rect x="238.0" y="18.0" width="124.0" height="40.0" rx="6" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="300.0" y="34.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">root dir.</text><text x="300.0" y="51.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:13px;font-weight:700">E → B</text><rect x="98.0" y="98.0" width="124.0" height="40.0" rx="6" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="160.0" y="114.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">dir(A)</text><text x="160.0" y="131.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">no record of E</text><rect x="378.0" y="98.0" width="124.0" height="40.0" rx="6" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="440.0" y="114.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">dir(B)</text><text x="440.0" y="131.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:13px;font-weight:700">E → B2</text><rect x="18.0" y="178.0" width="124.0" height="40.0" rx="6" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="80.0" y="194.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">leaf A1</text><text x="80.0" y="211.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">no record of E</text><rect x="178.0" y="178.0" width="124.0" height="40.0" rx="6" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="240.0" y="194.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">leaf A2</text><text x="240.0" y="211.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">no record of E</text><rect x="318.0" y="178.0" width="124.0" height="40.0" rx="6" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="380.0" y="194.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">leaf B1</text><text x="380.0" y="211.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">no record of E</text><rect x="458.0" y="178.0" width="124.0" height="40.0" rx="6" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="520.0" y="194.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">leaf B2</text><text x="520.0" y="211.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:13px;font-weight:700">E → address</text><text x="80" y="248" text-anchor="middle" style="fill:var(--body);font-size:13px">client here</text><text x="520" y="248" text-anchor="middle" style="fill:var(--body);font-size:13px">entity E here</text><path d="M54.0,178.0 Q89.5,149.1 134.0,138.0" marker-end="url(#c6f4a)" style="stroke:var(--ds);stroke-width:2.2;fill:none"/><circle cx="70.6" cy="158.0" r="9" style="fill:var(--ds)"/><text x="70.6" y="162.3" text-anchor="middle" style="fill:var(--surface);font-size:11.5px;font-weight:700">1</text><path d="M134.0,98.0 Q201.3,68.4 274.0,58.0" marker-end="url(#c6f4a)" style="stroke:var(--ds);stroke-width:2.2;fill:none"/><circle cx="180.6" cy="78.0" r="9" style="fill:var(--ds)"/><text x="180.6" y="82.3" text-anchor="middle" style="fill:var(--surface);font-size:11.5px;font-weight:700">2</text><path d="M326.0,58.0 Q393.3,87.6 466.0,98.0" marker-end="url(#c6f4a)" style="stroke:var(--ds);stroke-width:2.2;fill:none"/><circle cx="419.4" cy="78.0" r="9" style="fill:var(--ds)"/><text x="419.4" y="82.3" text-anchor="middle" style="fill:var(--surface);font-size:11.5px;font-weight:700">3</text><path d="M466.0,138.0 Q501.5,166.9 546.0,178.0" marker-end="url(#c6f4a)" style="stroke:var(--ds);stroke-width:2.2;fill:none"/><circle cx="529.4" cy="158.0" r="9" style="fill:var(--ds)"/><text x="529.4" y="162.3" text-anchor="middle" style="fill:var(--surface);font-size:11.5px;font-weight:700">4</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">A lookup for entity E from leaf domain A1. It climbs (1, 2) until it reaches a directory with a record for E, here the root, then follows pointers down (3, 4) to the leaf that holds E&#39;s address. If E had been in A2, the lookup would have turned around at dir(A) and never touched the root: nearby lookups stay nearby.</figcaption></figure>

- **Lookup:** start at your own leaf's directory. If it has no record, go **up** to the parent, and keep climbing until a directory has a record. Then follow pointers **down** to the leaf holding the address. If the entity is nearby, the lookup turns around early and never reaches the root. That **locality** is the main selling point.
- **Several addresses.** A replicated entity can have addresses in several leaf domains. Their common ancestor then has a pointer down each branch, and a lookup that climbs until *some* node knows the entity naturally finds the nearest copy.
- **Insert (adding an address, such as a new replica of E):** the insert request climbs from the new leaf until it reaches the first directory that already knows E. Then a chain of pointers is created from that directory down to the new leaf, which stores the address. **Delete** works the same way in reverse, removing records until it reaches a directory that still has another pointer for the entity.
- **Can it scale?** The root seems to need a record for every entity in the world. The slides' answer is to separate the **logical design** from the **physical implementation**: the logical root (and every other logical directory node) is spread over many physical hosts, choosing a different host **per entity**, so each host stores the root-level records for only some entities. At each level $k$ the hosts are split into as many groups as there are domains at that level, and $LS_k(E, A)$ names the one location server in the level-$k$ domain containing address $A$ that is responsible for $E$.

:::example Moving within a domain
In the figure, entity E moves from leaf B2 to leaf B1. Which directory records change?
+++
B1 gets a new record holding E's new address. dir(B) changes its pointer from B2 to B1. B2 deletes its record. The **root does not change**: it still says "E is somewhere under B," which is still true. Moves within a region only update that region, which is the same locality benefit as for lookups.
:::

### Secure flat naming

Without special measures you simply trust whatever the resolution process hands back. The slides give two ways to do better:

- **Secure the identifier-to-entity association** with a **self-certifying name**: derive the name from the entity itself. For a read-only entity, the identifier is the **hash of its data**, so anyone can rehash what they received and compare. Otherwise the identifier is (or contains) the entity's **public key**, and the entity returns its data with a digital signature that the key verifies.
- **Secure the resolution process** itself, which is much more involved; for structured names that's Secure DNS, below.

### Comparing the flat-naming schemes

| Scheme | Works at what scale | Cost of a lookup | Weak spot |
|---|---|---|---|
| Broadcasting | One LAN | One broadcast, everyone listens | Floods the network if it's large |
| Forwarding pointers | Any, for slow movers | One hop per move | Long, fragile chains |
| Home-based | Internet | Detour via the home | Triangle routing; the home must always exist |
| Chord (DHT) | Internet, millions of nodes | $O(\log N)$ hops | Hops ignore geography |
| Hierarchical location service | Worldwide | Up to the common ancestor, then down | The root holds a record for everything |

## Structured naming: name spaces

Flat names are good for machines. People want names they can read and remember, and that are organized so related things share a prefix. That's **structured naming**.

### The naming graph

A **name space** is drawn as a labeled, directed **naming graph**:

- A **leaf node** represents an entity (a file, a host). It has no outgoing edges.
- A **directory node** has a table of (edge label, node identifier) pairs: one outgoing edge per name it contains.
- A **path name** is a sequence of edge labels, such as `/home/steen/mbox`. Resolving it means starting at a node and following the labels one at a time.

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 335" role="img" aria-label="A naming graph. Root n0 has edges home to n1 and keys to n5. n1 has edges elke, max and steen. n4 (steen) has edges mbox and .twmrc to files, keys to n5 (a hard link), and mykeys to a leaf that stores the path /keys (a symbolic link)." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><defs><marker id="c6f5a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--body)"/></marker><marker id="c6f5b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--ds)"/></marker></defs><line x1="284.4" y1="38.9" x2="177.4" y2="100.1" marker-end="url(#c6f5a)" style="stroke:var(--body);stroke-width:1.4;"/><text x="206.0" y="66.0" text-anchor="middle" style="fill:var(--body);font-size:13px;font-family:var(--f-mono)">home</text><line x1="316.3" y1="37.7" x2="451.9" y2="101.5" marker-end="url(#c6f5a)" style="stroke:var(--body);stroke-width:1.4;"/><text x="407.0" y="66.0" text-anchor="middle" style="fill:var(--body);font-size:13px;font-family:var(--f-mono)">keys</text><line x1="146.6" y1="122.0" x2="74.9" y2="186.6" marker-end="url(#c6f5a)" style="stroke:var(--body);stroke-width:1.4;"/><text x="86.0" y="155.0" text-anchor="middle" style="fill:var(--body);font-size:13px;font-family:var(--f-mono)">elke</text><line x1="160.0" y1="128.0" x2="160.0" y2="180.0" marker-end="url(#c6f5a)" style="stroke:var(--body);stroke-width:1.4;"/><text x="144.0" y="155.0" text-anchor="middle" style="fill:var(--body);font-size:13px;font-family:var(--f-mono)">max</text><line x1="173.9" y1="121.4" x2="254.5" y2="187.3" marker-end="url(#c6f5a)" style="stroke:var(--body);stroke-width:1.4;"/><text x="241.0" y="155.0" text-anchor="middle" style="fill:var(--body);font-size:13px;font-family:var(--f-mono)">steen</text><line x1="255.6" y1="210.8" x2="164.4" y2="279.2" marker-end="url(#c6f5a)" style="stroke:var(--body);stroke-width:1.4;"/><text x="180.0" y="249.0" text-anchor="middle" style="fill:var(--body);font-size:13px;font-family:var(--f-mono)">mbox</text><line x1="273.9" y1="217.6" x2="286.1" y2="272.4" marker-end="url(#c6f5a)" style="stroke:var(--body);stroke-width:1.4;"/><text x="250.0" y="253.0" text-anchor="middle" style="fill:var(--body);font-size:13px;font-family:var(--f-mono)">.twmrc</text><path d="M286.4,192.6 Q356.8,128.1 451.8,118.2" marker-end="url(#c6f5b)" style="stroke:var(--ds);stroke-width:1.4;fill:none"/><text x="358.0" y="179.0" text-anchor="middle" style="fill:var(--ds);font-size:13px;font-family:var(--f-mono)">keys</text><line x1="286.1" y1="208.0" x2="433.9" y2="282.0" marker-end="url(#c6f5a)" style="stroke:var(--body);stroke-width:1.4;"/><text x="404.0" y="249.0" text-anchor="middle" style="fill:var(--body);font-size:13px;font-family:var(--f-mono)">mykeys</text><circle cx="300" cy="30" r="17" style="fill:var(--surface);stroke:var(--body);stroke-width:1.3"/><text x="300" y="34.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">n0</text><circle cx="160" cy="110" r="17" style="fill:var(--surface);stroke:var(--body);stroke-width:1.3"/><text x="160" y="114.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">n1</text><circle cx="60" cy="200" r="17" style="fill:var(--surface);stroke:var(--body);stroke-width:1.3"/><text x="60" y="204.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">n2</text><circle cx="160" cy="200" r="17" style="fill:var(--surface);stroke:var(--body);stroke-width:1.3"/><text x="160" y="204.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">n3</text><circle cx="270" cy="200" r="17" style="fill:var(--surface);stroke:var(--body);stroke-width:1.3"/><text x="270" y="204.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">n4</text><circle cx="470" cy="110" r="17" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="470" y="114.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">n5</text><rect x="104" y="275" width="92" height="30" rx="4" style="fill:var(--raise);stroke:var(--rule);stroke-width:1"/><text x="150" y="290" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">mbox</text><text x="150" y="320" text-anchor="middle" style="fill:var(--muted);font-size:13px">file</text><rect x="244" y="275" width="92" height="30" rx="4" style="fill:var(--raise);stroke:var(--rule);stroke-width:1"/><text x="290" y="290" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">.twmrc</text><text x="290" y="320" text-anchor="middle" style="fill:var(--muted);font-size:13px">file</text><rect x="404" y="275" width="92" height="30" rx="4" style="fill:var(--raise);stroke:var(--rule);stroke-width:1"/><text x="450" y="290" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">"/keys"</text><text x="450" y="320" text-anchor="middle" style="fill:var(--muted);font-size:13px">symbolic link</text><text x="520" y="150" text-anchor="middle" style="fill:var(--ds-ink);font-size:13px;font-weight:700">two paths reach n5:</text><text x="520" y="167" text-anchor="middle" style="fill:var(--muted);font-size:13px">/keys</text><text x="520" y="184" text-anchor="middle" style="fill:var(--muted);font-size:13px">/home/steen/keys</text><text x="520" y="201" text-anchor="middle" style="fill:var(--muted);font-size:13px">(a hard link)</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">A naming graph (the book&#39;s example, slightly trimmed). Circles are directory nodes; boxes are leaf nodes. Resolving <code>/home/steen/mbox</code> means starting at n0 (the closure mechanism tells you where n0 is) and following the labels home → steen → mbox. Node n5 has two paths into it, which is a hard link. The leaf <code>mykeys</code> just stores the text <code>/keys</code>, which is resolved again when you use it: a symbolic link.</figcaption></figure>

- Nodes can store **attributes**, not just a table of children: the entity's type, an identifier, its address, nicknames. Directory nodes can have attributes too.
- An **absolute** path name starts at the root (`/home/steen/mbox`); a **relative** one starts at the current directory (`steen/mbox` from `/home`).
- A **global name** means the same thing everywhere in the system; a **local name** depends on where it is used (`./config` means different files on different machines).

### Where resolution starts: the closure mechanism

To resolve a name you have to know **where to begin**: which node is the root, or which directory is "current." That built-in knowledge is the **closure mechanism**, and it is usually invisible. Your shell knows its current directory; the OS knows where the root file system is; every DNS resolver ships with a file listing the root servers' addresses. The slides' examples of where resolution implicitly starts:

| Name | Where resolution starts |
|---|---|
| `www.distributed-systems.net` | at a DNS name server |
| `/home/maarten/mbox` | at the local NFS file server |
| `0031 20 598 7784` | by dialing the phone number |
| `77.167.55.6` | by routing a message to that IP address |

You can't resolve your way to the starting point (how would you start?), so the closure mechanism is always implicit.

### Linking: hard and symbolic

The slides use the book's terms: what we've used so far, a **path name**, is resolved by following edges from node to node, and a second path to the same node is a **hard link**. A **soft link** (symbolic link) is a node that contains the *name* of another node.

- **Hard link:** several paths lead to the **same node**. In the figure, `/keys` and `/home/steen/keys` both reach n5. Neither path is the "real" one.
- **Symbolic link:** a **leaf node that stores a path name**. When resolution reaches it, it reads the stored path and starts resolving *that*. In the figure, `/home/steen/mykeys` stores the text `/keys`.

The difference shows up when things move: rename `/keys` and the hard link still reaches n5, but the symbolic link now points at a path that doesn't exist (a dangling link). In exchange, symbolic links can point **anywhere**, including into another machine's name space, which hard links can't.

:::os From your OS course
This is the CS 360 file-system chapter. On one machine, a directory entry maps a name to an inode number, and a **hard link** (`ln target name`) is just a second directory entry with the same inode number; the inode's link count goes up, and the file survives until the count reaches 0. A **symbolic link** (`ln -s target name`) is a small file whose contents are a path. The distributed version is the same picture, with nodes spread across servers.
:::

### Mounting

**Mounting** glues a directory from a **foreign name space**, often on another machine, into your own tree. A directory node in your name space, the **mount point**, stores a reference to a directory node in the foreign name space, the **mounting point**. Memory trick: the mount point is **yours**; the mounting point is **theirs**.

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 262" role="img" aria-label="Two name spaces side by side. On your machine, /remote/vu is the mount point. On server flits.cs.vu.nl, /home/steen is the mounting point. A dashed arrow joins them, labeled nfs://flits.cs.vu.nl/home/steen." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><defs><marker id="c6f6a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--ds)"/></marker><marker id="c6f6b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--body)"/></marker></defs><rect x="10" y="10" width="270" height="215" rx="10" style="fill:var(--raise);stroke:var(--rule)"/><rect x="320" y="10" width="270" height="215" rx="10" style="fill:var(--raise);stroke:var(--rule)"/><text x="145" y="32" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Your machine</text><text x="455" y="32" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Server flits.cs.vu.nl</text><line x1="145" y1="80" x2="90" y2="121" marker-end="url(#c6f6b)" style="stroke:var(--body);stroke-width:1.3"/><text x="83.5" y="105.0" text-anchor="middle" style="fill:var(--body);font-size:13px;font-family:var(--f-mono)">remote</text><line x1="145" y1="80" x2="205" y2="121" marker-end="url(#c6f6b)" style="stroke:var(--body);stroke-width:1.3"/><text x="205.0" y="105.0" text-anchor="middle" style="fill:var(--body);font-size:13px;font-family:var(--f-mono)">home</text><line x1="90" y1="150" x2="90" y2="181" marker-end="url(#c6f6b)" style="stroke:var(--body);stroke-width:1.3"/><text x="72.0" y="170.0" text-anchor="middle" style="fill:var(--body);font-size:13px;font-family:var(--f-mono)">vu</text><line x1="455" y1="80" x2="455" y2="111" marker-end="url(#c6f6b)" style="stroke:var(--body);stroke-width:1.3"/><text x="429.0" y="100.0" text-anchor="middle" style="fill:var(--body);font-size:13px;font-family:var(--f-mono)">home</text><line x1="455" y1="140" x2="455" y2="171" marker-end="url(#c6f6b)" style="stroke:var(--body);stroke-width:1.3"/><text x="427.0" y="160.0" text-anchor="middle" style="fill:var(--body);font-size:13px;font-family:var(--f-mono)">steen</text><circle cx="145" cy="66" r="14" style="fill:var(--surface);stroke:var(--body);stroke-width:1.2"/><circle cx="90" cy="136" r="14" style="fill:var(--surface);stroke:var(--body);stroke-width:1.2"/><circle cx="90" cy="196" r="14" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.6"/><circle cx="205" cy="136" r="14" style="fill:var(--surface);stroke:var(--body);stroke-width:1.2"/><circle cx="455" cy="66" r="14" style="fill:var(--surface);stroke:var(--body);stroke-width:1.2"/><circle cx="455" cy="126" r="14" style="fill:var(--surface);stroke:var(--body);stroke-width:1.2"/><circle cx="455" cy="186" r="14" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.6"/><text x="122" y="200" style="fill:var(--ds-ink);font-size:13px;font-weight:700">mount point</text><text x="478" y="190" style="fill:var(--ds-ink);font-size:13px;font-weight:700">mounting</text><text x="478" y="206" style="fill:var(--ds-ink);font-size:13px;font-weight:700">point</text><path d="M106.0,214.0 Q273.3,232.0 438.0,198.0" marker-end="url(#c6f6a)" style="stroke:var(--ds);stroke-width:2; stroke-dasharray:6 4;fill:none"/><text x="300" y="252" text-anchor="middle" style="fill:var(--muted);font-size:13px">/remote/vu stores: nfs://flits.cs.vu.nl/home/steen  (protocol, server, path on the server)</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">Mounting. Your directory <code>/remote/vu</code> (the <strong>mount point</strong>, yours) refers to the directory <code>/home/steen</code> on the server (the <strong>mounting point</strong>, theirs). After the mount, <code>/remote/vu/mbox</code> resolves into the server&#39;s name space. The reference has to say how to talk to the server (NFS), which server, and where in its tree to start.</figcaption></figure>

The reference has to contain three things: the **access protocol** (how to talk to the server, such as NFS), the **server's name**, and the **name of the mounting point** in the server's name space. Written as one URL: `nfs://flits.cs.vu.nl/home/steen`. This is how NFS from Chapter 2 makes remote files look local: resolution reaches `/remote/vu`, sees the mount, and continues inside the server's tree.

**Naming in NFS.** A server **exports** part of its file system, and clients **import** it by mounting. Each client mounts what it wants wherever it wants, so different clients can end up with **different name spaces** for the same files: `/remote/vu/mbox` on your laptop might be `/mnt/steen/mbox` on someone else's. That's a local name, not a global one.

**Mounting is not transitive before NFSv4.** Suppose server A exports a directory that itself contains a mount from server B. A client that mounts A's directory does *not* automatically see B's files: before NFSv4, server A won't chase that mount on the client's behalf, so the client must mount B's subdirectory itself. NFSv4 added **referrals**, which tell the client where the subtree really lives so it can mount it automatically. (The note on the slide says server A "would chase it"; the figure and the NFSv4 fix only make sense if A would *not*.)

:::check Mount point or mounting point?
Your laptop mounts the course server's `/srv/labs` at `~/labs`. Which is the mount point, and which is the mounting point? What does `~/labs/lab2/README.md` resolve to?
+++
`~/labs` is the **mount point** (on your laptop, yours). `/srv/labs` is the **mounting point** (on the server, theirs). `~/labs/lab2/README.md` resolves to `/srv/labs/lab2/README.md` in the server's name space.
:::

## Implementing a large name space

One name space for the whole internet can't live on one server: too many names, too many lookups, too many owners. So it is split up.

### Three layers

The book (and the slides, which call them **levels**) divides a large name space into three layers, from the top of the tree down. The global level's directory nodes are run **jointly by different administrations**; the administrational level's nodes can be grouped so that each group belongs to one administration; the managerial level's main issue is mapping its many directory nodes onto local name servers efficiently.

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 276" role="img" aria-label="A DNS tree drawn over three horizontal bands. Global layer: the root and com, edu, nl, jp, org. Administrational layer: vu and tue under nl, cs and ee under vu. Managerial layer: ftp, www, pc24 under cs and mail under ee. A dashed outline marks the zone cs.vu.nl." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><rect x="0" y="10" width="600" height="84" rx="6" style="fill:var(--raise)"/><text x="12" y="32" style="fill:var(--ink);font-size:13px;font-weight:700">Global layer</text><text x="12" y="49" style="fill:var(--muted);font-size:13px">root and top-level domains</text><rect x="0" y="100" width="600" height="84" rx="6" style="fill:var(--raise)"/><text x="12" y="122" style="fill:var(--ink);font-size:13px;font-weight:700">Administrational layer</text><text x="12" y="139" style="fill:var(--muted);font-size:13px">one organization each</text><rect x="0" y="190" width="600" height="84" rx="6" style="fill:var(--raise)"/><text x="12" y="212" style="fill:var(--ink);font-size:13px;font-weight:700">Managerial layer</text><text x="12" y="229" style="fill:var(--muted);font-size:13px">hosts and services</text><line x1="330" y1="34" x2="230" y2="70" style="stroke:var(--muted);stroke-width:1.2"/><line x1="330" y1="34" x2="290" y2="70" style="stroke:var(--muted);stroke-width:1.2"/><line x1="330" y1="34" x2="380" y2="70" style="stroke:var(--muted);stroke-width:1.2"/><line x1="330" y1="34" x2="440" y2="70" style="stroke:var(--muted);stroke-width:1.2"/><line x1="330" y1="34" x2="500" y2="70" style="stroke:var(--muted);stroke-width:1.2"/><line x1="380" y1="70" x2="340" y2="130" style="stroke:var(--muted);stroke-width:1.2"/><line x1="380" y1="70" x2="440" y2="130" style="stroke:var(--muted);stroke-width:1.2"/><line x1="340" y1="130" x2="300" y2="160" style="stroke:var(--muted);stroke-width:1.2"/><line x1="340" y1="130" x2="390" y2="160" style="stroke:var(--muted);stroke-width:1.2"/><line x1="300" y1="160" x2="230" y2="238" style="stroke:var(--muted);stroke-width:1.2"/><line x1="300" y1="160" x2="300" y2="238" style="stroke:var(--muted);stroke-width:1.2"/><line x1="300" y1="160" x2="370" y2="238" style="stroke:var(--muted);stroke-width:1.2"/><line x1="390" y1="160" x2="440" y2="238" style="stroke:var(--muted);stroke-width:1.2"/><rect x="315.0" y="23" width="30.0" height="22" rx="11" style="fill:var(--surface);stroke:var(--body);stroke-width:1"/><text x="330" y="38.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">·</text><rect x="209.5" y="59" width="41.0" height="22" rx="11" style="fill:var(--surface);stroke:var(--body);stroke-width:1"/><text x="230" y="74.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">com</text><rect x="269.5" y="59" width="41.0" height="22" rx="11" style="fill:var(--surface);stroke:var(--body);stroke-width:1"/><text x="290" y="74.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">edu</text><rect x="364.0" y="59" width="32.0" height="22" rx="11" style="fill:var(--surface);stroke:var(--body);stroke-width:1"/><text x="380" y="74.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">nl</text><rect x="424.0" y="59" width="32.0" height="22" rx="11" style="fill:var(--surface);stroke:var(--body);stroke-width:1"/><text x="440" y="74.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">jp</text><rect x="479.5" y="59" width="41.0" height="22" rx="11" style="fill:var(--surface);stroke:var(--body);stroke-width:1"/><text x="500" y="74.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">org</text><rect x="324.0" y="119" width="32.0" height="22" rx="11" style="fill:var(--surface);stroke:var(--body);stroke-width:1"/><text x="340" y="134.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">vu</text><rect x="419.5" y="119" width="41.0" height="22" rx="11" style="fill:var(--surface);stroke:var(--body);stroke-width:1"/><text x="440" y="134.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">tue</text><rect x="284.0" y="149" width="32.0" height="22" rx="11" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.2"/><text x="300" y="164.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">cs</text><rect x="374.0" y="149" width="32.0" height="22" rx="11" style="fill:var(--surface);stroke:var(--body);stroke-width:1"/><text x="390" y="164.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">ee</text><rect x="209.5" y="227" width="41.0" height="22" rx="11" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.2"/><text x="230" y="242.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">ftp</text><rect x="279.5" y="227" width="41.0" height="22" rx="11" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.2"/><text x="300" y="242.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">www</text><rect x="345.0" y="227" width="50.0" height="22" rx="11" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.2"/><text x="370" y="242.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">pc24</text><rect x="415.0" y="227" width="50.0" height="22" rx="11" style="fill:var(--surface);stroke:var(--body);stroke-width:1"/><text x="440" y="242.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">mail</text><path d="M276,146 L324,146 L398,256 L202,256 Z" style="stroke:var(--ds);stroke-width:1.5;stroke-dasharray:5 4;stroke-linejoin:round"/><text x="535" y="214" text-anchor="middle" style="fill:var(--ds-ink);font-size:13px;font-weight:700">zone cs.vu.nl</text><text x="535" y="231" text-anchor="middle" style="fill:var(--muted);font-size:13px">one name server</text><text x="535" y="248" text-anchor="middle" style="fill:var(--muted);font-size:13px">(plus replicas)</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">The name space split into three layers. Higher layers are small and almost never change, so they can be replicated worldwide and cached for days. Lower layers are huge and change often, so they stay with the organization that owns them. A <strong>zone</strong> (dashed) is the part of the tree one name server is responsible for; <code>cs.vu.nl</code> is one zone, <code>vu.nl</code> another.</figcaption></figure>

| | **Global layer** | **Administrational layer** | **Managerial layer** |
|---|---|---|---|
| Nodes | Root and top-level directories (`nl`, `com`) | Directories run by one organization (`vu.nl`, `cs.vu.nl`) | Low-level directories and hosts inside a department |
| Geographical scale | Worldwide | Organization | Department |
| Number of nodes | Few | Many | Vast numbers |
| Responsiveness to lookups | Seconds | Milliseconds | Immediate |
| Update propagation | Lazy | Immediate | Immediate |
| Number of replicas | Many | None or few | None |
| Client-side caching | Yes | Yes | Sometimes |

The table follows from one fact: **the higher the layer, the more stable it is.** The list of top-level domains almost never changes, so it can be copied to hundreds of servers, cached for days, and updated lazily; a slow lookup there hardly matters because clients rarely need to repeat it. A department's hosts change all the time, so their records stay on the department's own server, updates take effect at once, and lookups must be fast because they happen constantly.

### Iterative vs recursive resolution

Resolving `ftp.cs.vu.nl` means walking the tree root → `nl` → `vu.nl` → `cs.vu.nl` → `ftp`. The book writes this as `root:<nl, vu, cs, ftp>`. The question is **who walks**.

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 300" role="img" aria-label="Two panels. Iterative: the client sends a request to root, nl, vu.nl and cs.vu.nl in turn and gets a reply from each. Recursive: the client sends one request to root, root asks nl, nl asks vu.nl, vu.nl asks cs.vu.nl, and the answer flows back up the chain to the client." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><defs><marker id="c6f8a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--ds)"/></marker><marker id="c6f8b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--muted)"/></marker></defs><text x="140" y="18" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Iterative</text><rect x="4.0" y="112.0" width="82.0" height="50.0" rx="6" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="45.0" y="133.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">client&#39;s</text><text x="45.0" y="150.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">resolver</text><rect x="164.0" y="33.0" width="98.0" height="34.0" rx="6" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="213.0" y="54.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">root</text><rect x="164.0" y="93.0" width="98.0" height="34.0" rx="6" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="213.0" y="114.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">nl</text><rect x="164.0" y="153.0" width="98.0" height="34.0" rx="6" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="213.0" y="174.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">vu.nl</text><rect x="164.0" y="213.0" width="98.0" height="34.0" rx="6" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="213.0" y="234.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">cs.vu.nl</text><line x1="88.0" y1="128.0" x2="160.0" y2="46.0" marker-end="url(#c6f8a)" style="stroke:var(--ds);stroke-width:1.5;"/><line x1="160.0" y1="55.0" x2="88.0" y2="144.0" marker-end="url(#c6f8b)" style="stroke:var(--muted);stroke-width:1.2; stroke-dasharray:4 3;"/><line x1="88.0" y1="128.0" x2="160.0" y2="106.0" marker-end="url(#c6f8a)" style="stroke:var(--ds);stroke-width:1.5;"/><line x1="160.0" y1="115.0" x2="88.0" y2="144.0" marker-end="url(#c6f8b)" style="stroke:var(--muted);stroke-width:1.2; stroke-dasharray:4 3;"/><line x1="88.0" y1="128.0" x2="160.0" y2="166.0" marker-end="url(#c6f8a)" style="stroke:var(--ds);stroke-width:1.5;"/><line x1="160.0" y1="175.0" x2="88.0" y2="144.0" marker-end="url(#c6f8b)" style="stroke:var(--muted);stroke-width:1.2; stroke-dasharray:4 3;"/><line x1="88.0" y1="128.0" x2="160.0" y2="226.0" marker-end="url(#c6f8a)" style="stroke:var(--ds);stroke-width:1.5;"/><line x1="160.0" y1="235.0" x2="88.0" y2="144.0" marker-end="url(#c6f8b)" style="stroke:var(--muted);stroke-width:1.2; stroke-dasharray:4 3;"/><text x="45" y="186" text-anchor="middle" style="fill:var(--muted);font-size:13px">8 messages,</text><text x="45" y="202" text-anchor="middle" style="fill:var(--muted);font-size:13px">all to and</text><text x="45" y="218" text-anchor="middle" style="fill:var(--muted);font-size:13px">from the client</text><text x="140" y="276" text-anchor="middle" style="fill:var(--muted);font-size:13px">each server replies with a referral:</text><text x="140" y="292" text-anchor="middle" style="fill:var(--muted);font-size:13px">&quot;I don&#39;t know, ask this server&quot;</text><line x1="300" y1="8" x2="300" y2="296" style="stroke:var(--rule);stroke-width:1"/><text x="450" y="18" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Recursive</text><rect x="314.0" y="112.0" width="82.0" height="50.0" rx="6" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="355.0" y="133.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">client&#39;s</text><text x="355.0" y="150.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">resolver</text><rect x="474.0" y="33.0" width="98.0" height="34.0" rx="6" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="523.0" y="54.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">root</text><rect x="474.0" y="93.0" width="98.0" height="34.0" rx="6" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="523.0" y="114.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">nl</text><rect x="474.0" y="153.0" width="98.0" height="34.0" rx="6" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="523.0" y="174.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">vu.nl</text><rect x="474.0" y="213.0" width="98.0" height="34.0" rx="6" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="523.0" y="234.5" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">cs.vu.nl</text><line x1="398.0" y1="128.0" x2="470.0" y2="46.0" marker-end="url(#c6f8a)" style="stroke:var(--ds);stroke-width:1.5;"/><line x1="470.0" y1="56.0" x2="398.0" y2="144.0" marker-end="url(#c6f8b)" style="stroke:var(--muted);stroke-width:1.2; stroke-dasharray:4 3;"/><path d="M576.0,52.0 Q590.0,71.5 576.0,91.0" marker-end="url(#c6f8a)" style="stroke:var(--ds);stroke-width:1.5;fill:none"/><path d="M472.0,104.0 Q458.0,83.0 472.0,62.0" marker-end="url(#c6f8b)" style="stroke:var(--muted);stroke-width:1.2; stroke-dasharray:4 3;fill:none"/><path d="M576.0,112.0 Q590.0,131.5 576.0,151.0" marker-end="url(#c6f8a)" style="stroke:var(--ds);stroke-width:1.5;fill:none"/><path d="M472.0,164.0 Q458.0,143.0 472.0,122.0" marker-end="url(#c6f8b)" style="stroke:var(--muted);stroke-width:1.2; stroke-dasharray:4 3;fill:none"/><path d="M576.0,172.0 Q590.0,191.5 576.0,211.0" marker-end="url(#c6f8a)" style="stroke:var(--ds);stroke-width:1.5;fill:none"/><path d="M472.0,224.0 Q458.0,203.0 472.0,182.0" marker-end="url(#c6f8b)" style="stroke:var(--muted);stroke-width:1.2; stroke-dasharray:4 3;fill:none"/><text x="355" y="186" text-anchor="middle" style="fill:var(--muted);font-size:13px">client sends 1,</text><text x="355" y="202" text-anchor="middle" style="fill:var(--muted);font-size:13px">gets 1 answer</text><text x="450" y="276" text-anchor="middle" style="fill:var(--muted);font-size:13px">each server asks the next one and</text><text x="450" y="292" text-anchor="middle" style="fill:var(--muted);font-size:13px">can cache what comes back</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">Resolving <code>ftp.cs.vu.nl</code> with nothing cached. Solid arrows are requests, dashed arrows replies. <strong>Iterative:</strong> the client walks the tree itself, one server at a time. <strong>Recursive:</strong> the client asks once and the servers walk the tree among themselves, so every server on the way back sees, and can cache, the answers below it.</figcaption></figure>

The slides write a resolution request as $\textit{resolve}(dir, [name_1, \dots, name_K])$: "starting at directory $dir$, follow these labels." Server$_0$, which stores $dir$, can resolve $name_1$ to the next directory $dir_1$. The two methods differ in what happens next.

- **Iterative:** the client's resolver asks the root, which replies with a **referral**: "I don't know `ftp.cs.vu.nl`, but here is the server for `nl`." The resolver asks `nl`, gets a referral to `vu.nl`, and so on. The **client** does all the walking.
- **Recursive:** the resolver asks the root to resolve the **whole name**. The root asks `nl` to resolve `<vu, cs, ftp>`, which asks `vu.nl`, which asks `cs.vu.nl`. The answer comes back along the same chain.

| | Iterative | Recursive |
|---|---|---|
| Load on high-level servers | **Lower:** answer with a referral and forget the request | **Higher:** each server holds state for every request in progress. That's why DNS root servers refuse recursive queries |
| Caching | Only at the client's resolver | **Every server on the path** can cache results for later clients |
| Communication cost | The client may cross a long-distance link at every step | Servers are often close to each other, so it can be cheaper overall |

#### Why recursive caching is so effective

In recursive resolution, each server **sees the answers for everything below it** on the way back, so it can cache all of them. For `root:<nl, vu, cs, ftp>` with nothing cached (#⟨…⟩ means "the address of the node at that path"):

| Server | Asked to resolve | Looks up | Passes to child | Receives and caches | Returns |
|---|---|---|---|---|---|
| cs.vu.nl | ⟨ftp⟩ | #⟨ftp⟩ | — | — | #⟨ftp⟩ |
| vu.nl | ⟨cs, ftp⟩ | #⟨cs⟩ | ⟨ftp⟩ | #⟨ftp⟩ | #⟨cs⟩, #⟨cs, ftp⟩ |
| nl | ⟨vu, cs, ftp⟩ | #⟨vu⟩ | ⟨cs, ftp⟩ | #⟨cs⟩, #⟨cs, ftp⟩ | #⟨vu⟩, #⟨vu, cs⟩, #⟨vu, cs, ftp⟩ |
| root | ⟨nl, vu, cs, ftp⟩ | #⟨nl⟩ | ⟨vu, cs, ftp⟩ | #⟨vu⟩, #⟨vu, cs⟩, #⟨vu, cs, ftp⟩ | all four |

Read it bottom-up: the answers grow as they climb. Afterwards the root can answer a request for `www.cs.vu.nl` by going **straight** to the `cs.vu.nl` server, skipping `nl` and `vu.nl`. With iterative resolution only the client's resolver would have learned that.

:::example Long-distance links
A client in Seattle resolves `ftp.cs.vu.nl`. All four name servers are in Europe. A round trip across the Atlantic takes 150 ms; a round trip between two European servers takes 10 ms. Ignoring processing time and caching, how long does each method take?
+++
**Iterative:** the client makes four round trips across the Atlantic (root, `nl`, `vu.nl`, `cs.vu.nl`): $4 \times 150 = 600$ ms.

**Recursive:** one round trip across the Atlantic (client ↔ root), plus three round trips inside Europe (root ↔ `nl`, `nl` ↔ `vu.nl`, `vu.nl` ↔ `cs.vu.nl`): $150 + 3 \times 10 = 180$ ms.

Same number of messages (eight), but recursive resolution puts most of them on short links. That's the "communication cost" row of the table.
:::

#### What DNS actually does: both

Real DNS mixes the two. Your laptop runs a tiny **stub resolver** that sends one **recursive** query to a **recursive resolver** (your internet provider's, your router's, or a public one). That resolver then walks the tree **iteratively**, asking the root, then the top-level domain server, then the organization's server, each of which answers with a referral or the final record. So the client gets the simplicity of recursion, the heavily loaded root and top-level servers only ever answer iteratively, and the caching happens at the shared recursive resolver, which serves thousands of clients.

The slides' **modern DNS** slide adds one twist. Traditionally, the recursive resolver belongs to the **client's organization** (your company's or your internet provider's). Today, many clients **bypass** their organization's resolver and send their queries to a **third-party resolver** run by someone else, such as the public resolvers big internet companies operate.

You can watch the iterative walk yourself:

```bash
dig +trace www.example.com    # starts at a root server and follows each referral down
```

:::tool dnsres
:::

### Scalability

- **Size:** a few servers at the top receive an enormous number of requests. That's survivable only because the top layers are stable, so they can be **replicated** widely and **cached** everywhere. Most lookups never reach the root at all.
- **Geography:** mapping name-space nodes to servers that can be anywhere introduces an **implicit location dependency** (the slides' term): resolving a name means talking to wherever its servers happen to be. Long-distance links are slow, so caching close to clients and resolving recursively near the servers both help.
- **Mobility:** the design assumes a host's address rarely changes. The slides' observation: the most important attribute of many nodes is the entity's **address**, and once nodes are heavily replicated, a traditional name service is unsuitable for locating mobile entities. If `ftp.cs.vu.nl` moved to another organization's network, you'd either have to update its record (fine) or make the old name an alias for a name in the new domain (every lookup then takes an extra round). For entities that move often, the better design is the two-step picture from the start of the page: use DNS for **name → identifier**, which never changes, and a location service from the flat-naming section for **identifier → address**.

## The Domain Name System (DNS)

The internet's naming service, DNS, is the book's main example of everything above.

### Name space, domains and zones

Its name space is a tree. Each node has a **label** (up to 63 characters, case-insensitive), and a full name is the labels read from the node up to the root, separated by dots: `ftp.cs.vu.nl`. Every node has exactly one incoming edge, so the slides identify an edge's label with the node's label. The subtree under a node is a **domain**, and a **domain name** is the path name to that domain's root node.

The unit of administration is a **zone**: the part of the tree that one name server is responsible for. A zone is not the same as a domain. The domain `vu.nl` includes everything under it, but the organization can **delegate** the subtree `cs.vu.nl` to the computer science department's own name server; then the `vu.nl` zone holds everything under `vu.nl` *except* `cs.vu.nl`, which is a separate zone. Each zone is served by a primary name server and usually some replicas.

### Resource records

Each node stores a set of **resource records**. The ones to know (the slides' table, plus AAAA):

| Record | Associated with | Holds |
|---|---|---|
| **SOA** (start of authority) | Zone | Information about the zone: its primary server, an administrator's email, a serial number and timers |
| **A** | Host | The host's IPv4 address; **AAAA** (the IPv6 address record) does the same for IPv6 |
| **MX** (mail exchange) | Domain | The mail server(s) for the domain, with a priority each |
| **SRV** (service) | Domain | A server for a specific service, such as `_ldap._tcp` |
| **NS** (name server) | Zone | A name server for the zone; how a parent zone delegates to a child |
| **CNAME** (canonical name) | Node | "This name is an alias; the real name is …" The slides call it a **symbolic link** |
| **PTR** (pointer) | Host | The canonical name of a host, used for reverse lookup (IP address → name) |
| **HINFO** (host info) | Host | Information about the host, such as its machine and operating system |
| **TXT** (text) | Any | Arbitrary text, used for verification and email policies |

:::example Reading a zone
Here is a small zone modeled on the book's `cs.vu.nl` example (host names and addresses are illustrative):

```text
cs.vu.nl.        SOA    star.cs.vu.nl. hostmaster.cs.vu.nl. (2026110101 7200 3600 2419200 3600)
cs.vu.nl.        NS     star.cs.vu.nl.
cs.vu.nl.        NS     top.cs.vu.nl.
cs.vu.nl.        MX 1   mail.cs.vu.nl.
cs.vu.nl.        MX 2   zephyr.cs.vu.nl.
star.cs.vu.nl.   A      130.37.24.6
top.cs.vu.nl.    A      130.37.20.4
mail.cs.vu.nl.   A      130.37.24.11
www.cs.vu.nl.    CNAME  soling.cs.vu.nl.
soling.cs.vu.nl. A      130.37.20.20
ftp.cs.vu.nl.    CNAME  soling.cs.vu.nl.
```

(1) Which servers can answer authoritatively for this zone? (2) Where does email to `steen@cs.vu.nl` go first? (3) What does a lookup of `www.cs.vu.nl` return, and how many records does the resolver need?
+++
(1) The two **NS** records: `star.cs.vu.nl` and `top.cs.vu.nl`, at the addresses in their A records. Since those servers' own names are inside the zone, the parent zone `vu.nl` must also hand out their addresses (called **glue records**), or nobody could reach them to ask.

(2) The **MX** record with the lowest number wins: `mail.cs.vu.nl` (priority 1), which is at 130.37.24.11. `zephyr` is the backup.

(3) `www.cs.vu.nl` is a **CNAME** for `soling.cs.vu.nl`, so the resolver follows the alias and returns soling's **A** record, 130.37.20.20. Two records: the CNAME and the A. Note that `ftp` is an alias for the same host: one machine, two names, which is exactly why a host name isn't an identifier.
:::

### Caching, TTL and staleness

Every record comes with a **time to live (TTL)** in seconds. A resolver that fetches a record may cache it until the TTL runs out, then must ask again. Caching is what keeps the root and top-level servers from melting, and the cost is **staleness**: if the owner changes a record, resolvers that cached the old one keep answering with it until their copy expires. DNS is **eventually consistent**: stop changing a record, wait one TTL, and everyone agrees.

Operators work with this. Before moving a server they lower the record's TTL (say from a day to a minute), wait for the old long TTL to expire everywhere, make the change, and raise the TTL again afterwards.

### Secure DNS

Caching makes DNS fast, and it also makes a forged answer spread. **Secure DNS**, also called DNSSEC, lets a resolver check that a record really came from the zone's owner. The slides' version:

1. **Signed sets.** In each zone, resource records of the same type are grouped into a set (all the IPv4 addresses of the zone, all its name servers, …), and each set is **signed**.
2. **Zone-signing key.** The public key that checks those signatures is published in the zone itself.
3. **Key-signing key.** All of the zone's zone-signing keys are grouped into a set that is signed with a second secret key; its public half is the key-signing key.
4. **Chain of trust.** A hash of the key-signing key is stored in, and signed by, the **parent zone**. The parent's keys are vouched for by *its* parent, and so on up to the root, whose key resolvers are configured to trust.

So to trust an answer for `www.cs.vu.nl`, a resolver checks the record set's signature with `cs.vu.nl`'s zone-signing key, that key with `cs.vu.nl`'s key-signing key, that key's hash against what `vu.nl` signed, and so on up to the root. Chapter 9 returns to this.

### The root

The root zone is logically one node, but it's served by 13 named root server identities (`a.root-servers.net` to `m.root-servers.net`), each replicated at many sites worldwide using **anycast**: all copies share one address, and the network delivers your query to the nearest one. That's Chapter 1's "logically centralized, physically distributed," in production.

:::check Stale for how long?
A record has a TTL of 3,600 seconds. A resolver cached it at 9:20. The owner changes the address at 10:00. Until when can that resolver hand out the old address? What is the worst case over all resolvers?
+++
Until its copy expires at **10:20**, so 20 minutes of stale answers. The worst case is a resolver that fetched the record just before 10:00: it could serve the old address until almost 11:00, a full TTL after the change.
:::

## Attribute-based naming

Sometimes you don't know the name of what you want, only what it's like: "any color printer on floor 2," "the main server of the CS department." **Attribute-based naming** describes an entity by a set of **(attribute, value)** pairs and lets you **search** for matches. Systems that do this are called **directory services**.

### LDAP

The standard is the **Lightweight Directory Access Protocol (LDAP)**, a simplified descendant of the X.500 directory standard.

- Each **entry** is a set of attribute–value pairs. Some attributes are single-valued, some (like a list of mail servers) multi-valued.
- The collection of all entries is the **directory information base (DIB)**.
- Each entry has a few **naming attributes**, each called a **relative distinguished name (RDN)**, such as `CN=Main server`. Listing an entry's RDNs from the top down gives its globally unique **distinguished name (DN)**:
$$\texttt{/C=NL/O=VU University/OU=Comp. Sc./CN=Main server}$$
- Arranging entries by their DNs gives a tree, the **directory information tree (DIT)**. So LDAP is attribute-based for **searching**, but hierarchical for **naming** and for distributing the directory across servers, much like DNS.

The book's example entry:

| Attribute | Abbreviation | Value |
|---|---|---|
| Country | C | NL |
| Locality | L | Amsterdam |
| Organization | O | VU University |
| OrganizationalUnit | OU | Computer Science |
| CommonName | CN | Main server |
| Mail_Servers | — | 137.37.20.3, 130.37.24.6, 137.37.20.10 |
| FTP_Server | — | 130.37.20.20 |
| WWW_Server | — | 130.37.20.20 |

A search such as "all main servers at VU University, in any department" is written on the slides as
```text
search("(C=NL)(O=VU University)(OU=*)(CN=Main server)")
```
(Real LDAP filter syntax puts an `&` in front, meaning "all of these.") The `*` is a wildcard. On the slides this search returns **two** entries, because the Computer Science department has two machines under "Main server," told apart by a further naming attribute, `HostName`: `star` and `zephyr`, each with its own `HostAddress`. Their DNs are the same up to `CN=Main server` and differ in the last RDN. A **lookup** by DN is cheap, since you just walk the tree like DNS. A **search** with wildcards is expensive in a distributed directory, because every server that might hold a matching entry, here every department's, has to be asked.

### Decentralized implementations

Two ways to get attribute search without a central directory:

- **A distributed index.** Give each attribute its own index server (or spread (attribute, value) pairs over a DHT): to find entities with `lastName = Smith`, ask the server for `lastName`. The slides list the drawbacks: a query on $k$ attributes means contacting $k$ servers; a common value returns a huge list to intersect (`lastName = Smith ∧ firstName = Pheriby` drags in every Smith); and **range queries** such as `price ∈ [1000, 2500]` have no easy support, because hashing destroys order.
- **Space-filling curves.** Map the $N$-dimensional space of $N$ attributes onto **one** dimension, in a way that keeps nearby points nearby, then split that line among index servers (for example with a DHT). The slides use a **Hilbert curve**: in the two-attribute case, a curve of order $k$ divides the square into $2^{2k}$ subsquares and visits each once, so it has $2^{2k}$ indices. A range query is a **rectangle** in the attribute space; it overlaps some subsquares, which gives a **set of indices** to look up, each held by some server.
- **Semantic overlay networks.** Link each node to nodes with similar content, using the gossip-based overlay construction from <a href="#ds.sec.ds-ch5b.notes">Chapter 5b</a>. A search starts at semantically close neighbors, where matches are likely, and only floods further if needed.

### Named-data networking

The slides spend more time on this than the book does. The idea: retrieve an entity by its **name**, not by an address. An IP address names an **access point**, a place in the topology; the thing you actually want has no name the network understands. A named-data networking (NDN) name names **the data itself**, for example `/distributed-systems.net/books/DistributedSystems/4/01/Naming`, and in the slides' vision NDN takes over IP's role in a future internet.

**Is routing by name really different?** The slides' answer: not fundamentally. Routers already forward IPv4 traffic by announcing address **prefixes** through BGP (the Border Gateway Protocol); NDN routers announce **name prefixes** the same way and forward by the longest matching prefix. Each router keeps two tables:

| Table | Maps | Used for |
|---|---|---|
| **Forwarding information base** | name prefix → outgoing interface(s) | sending an **interest** (a request naming the data) toward the data |
| **Pending interest table** | requested name → the interface(s) it came in on, with an expiry time | sending the **data** back along the reverse path to everyone who asked |

For example, with entries `/distributed-systems.net → 2` and `/bellevuecollege.edu/cs450 → 0`, an interest for `/bellevuecollege.edu/cs450/lab2/...` goes out interface 0 (the longest matching prefix), and the router notes in its pending interest table which interface asked. When the data comes back, it's forwarded to that interface, and the router can **cache** it, so the next request for the same name is answered nearby.

## The lecture's take-aways

The last slide sums up the chapter in five points:

1. **Naming and locating are two different jobs.** Keeping them apart (name → identifier → address) is what lets things move.
2. **Aggregation is what makes everything here scale,** and it only works when everything under one entry shares what that entry claims. A DNS zone, an HLS domain and a routing prefix all summarize many names in one record.
3. **Replication and caching need content that doesn't change.** That's why the global layer can be cached for days and why mobile entities need a location service.
4. **Every indirection costs a second resolution.** A CNAME, a symbolic link, a home agent or a forwarding pointer each adds a lookup.
5. **Resolution has to start somewhere, and that starting point can never itself be a name.** That's the closure mechanism.

## Choosing a kind of name

| | Flat | Structured | Attribute-based |
|---|---|---|---|
| Looks like | `3f9c2e…`, a MAC address, a hash | `ftp.cs.vu.nl`, `/home/steen/mbox` | `(OU=Comp. Sc.)(CN=Main server)` |
| For | Machines | People | People and programs that know *what* they need but not its name |
| Resolved by | Broadcast, pointers, home, DHT, location tree | Walking the tree label by label | Searching a directory |
| Example system | ARP, Mobile IP, Chord | DNS, file systems, NFS | LDAP |
| Main strength | Survives moves; no central authority needed | Readable; easy to delegate and cache | Find things without knowing their names |
| Main weakness | Meaningless to people; need extra machinery to find | Assumes addresses rarely change | Searches are expensive when distributed |

## What to be able to do by the final

The final is on paper with two double-sided note sheets, so practice the parts you do by hand:

| Skill | Where on this page |
|---|---|
| Say what a name, address and identifier are, and why addresses make poor names | "Names, identifiers and addresses," then the "Is it an identifier?" check |
| Explain each flat-naming scheme and its weak spot (triangle routing, broken chains, broadcast cost) | The comparison table at the end of "Flat naming" |
| Build a finger table, including wrap-around; trace a lookup; say which keys move when a node joins | "Distributed hash tables: Chord" and the Chord tool |
| Trace a hierarchical location service lookup and update | The figure and "Moving within a domain" |
| Explain hard vs symbolic links, and mount point vs mounting point | "Linking" and "Mounting" |
| Reproduce the three-layer table from its one idea (higher = more stable) | "Three layers" |
| Compare iterative and recursive resolution on load, caching and cost; fill in the recursive caching table | "Iterative vs recursive resolution" |
| Name the DNS record for a job; read a small zone; reason about TTL staleness | "The Domain Name System" |
| Write an LDAP DN and explain why distributed search is expensive | "LDAP" |

:::sheet
**Name** → entity. **Address** = name of an access point (changes, can be reused). **Pure name:** random string, comparison only. **Identifier:** refers to ≤1 entity, each entity has ≤1 identifier, never reused. **Location-independent** names survive moves. Two steps: name → identifier (naming service, stable, cache it) → address (location service, changes on every move).

**Flat naming:** broadcast (ARP; one LAN only) · forwarding pointers (chain per move; fragile; SSP chains; shortcut by returning the current location) · **home-based** (single-tiered: home address registered at a naming service, home tracks the foreign address; Mobile IP: home agent knows the care-of address and tunnels; **triangle routing**; fix = tell the sender the care-of address; home supported for the entity's lifetime; permanent moves → another naming level, DNS) · **DHT** · **hierarchical location service** (domain tree; address in a leaf or intermediate node; pointer to a child iff that subtree stores an address; root knows all; lookup goes up until a node knows E (at worst the root), then down; insert of a new address goes up to the first node that knows E, then a pointer chain down; replicas → nearest found; scale by mapping each logical node to different physical hosts per entity, $LS_k(E,A)$) · secure: self-certifying id = hash(data) for read-only entities, else public key + signature.

**Chord:** $m$-bit ring; key $k$ at $\text{succ}(k)$ = first node $\ge k$ (wrap). Node stores (pred, self]. $FT_p[i]=\text{succ}(p+2^{i-1}) \bmod 2^m$, $i=1..m$. If $k\in(p, FT_p[1]]$ → $FT_p[1]$; else forward to the farthest finger not past $k$. $O(\log N)$ hops (each hop halves the distance). Join at $p$: takes keys (pred, $p$] from its successor only. Stabilization repairs successors and fingers. Book ring {1,4,9,11,14,18,20,21,28}: $FT_1=\{4,4,9,9,18\}$, $FT_{28}=\{1,1,1,4,14\}$; 26@1: 1→18→20→21→28; 12@28: 28→4→9→11→14. Slides: step 1 as $p<k<FT_p[1]$ (same result). Book's Python: FT[0] = predecessor, FT[1..m] = fingers. Proximity: topology-aware IDs, proximity routing (any node in $[p+2^{i-1}, p+2^i-1]$ works for finger $i$), proximity neighbor selection.

**Name spaces:** naming graph; leaf vs directory nodes; absolute/relative; global/local; **closure mechanism** = where to start (always implicit). Nodes can hold attributes. Hard link = several paths to one node; symbolic link = leaf storing a path (can dangle). **Mount point** (yours) → **mounting point** (theirs); needs protocol + server + path, e.g. `nfs://flits.cs.vu.nl/home/steen`. NFS: server exports, clients import → per-client name spaces; mounts not transitive before NFSv4 (referrals fix it).

**Layers:** global (worldwide, few nodes, seconds, lazy, many replicas, cache) · administrational (org, many, ms, immediate, few/none, cache) · managerial (dept, vast, immediate, immediate, none, sometimes). Higher = more stable.

**Iterative** (client walks; referrals; low root load; caching only at the client; every step may be long-distance) vs **recursive** (servers walk; state on servers; DNS roots refuse; every server caches everything below it; cheaper if servers are close). 4 servers: 8 messages either way; recursive puts 2 on the client's link. Real DNS: stub → recursive resolver → iterative walk; modern: clients bypass their org's resolver for a third-party one. Slides' notation: $\textit{resolve}(dir,[name_1..name_K])$.

**DNS:** domain = subtree; **zone** = part one server manages (minus delegated subzones). Domain name = path to a domain's root. Records: SOA zone · A/AAAA address · MX mail (lowest number first) · SRV service · NS name server (delegation; glue = A records for in-zone NS) · CNAME alias (symbolic link) · PTR canonical host name (reverse) · HINFO host info · TXT. **Secure DNS:** record sets per type signed; zone-signing key in the zone; key-signing key signs the zone-signing keys; its hash stored and signed by the parent → chain to the root. TTL caching → stale up to one TTL; eventually consistent. 13 root identities, anycast.

**LDAP:** entries = attribute–value pairs; DIB = all entries; RDN = one naming attribute (`CN=Main server`); DN = sequence of RDNs (`/C=NL/O=VU University/OU=Comp. Sc./CN=Main server`), globally unique; DNs form the DIT. Lookup cheap, wildcard search expensive when distributed. Search on slides returns 2 entries (HostName star, zephyr). Distributed index: k attributes → k servers, big intersections, no range queries. Hilbert curve of order k (2 attributes): $2^{2k}$ indices; range query = rectangle → set of indices → DHT. Semantic overlays. **NDN:** name the data, not the access point; route by name prefix like BGP; forwarding information base (prefix → out), pending interest table (name → in, expiry); routers cache.

**Take-aways:** naming ≠ locating · aggregation scales only if everything under an entry shares its claim · caching needs stable content · every indirection = another resolution · the starting point can't be a name.
:::

:::pitfalls
- $\text{succ}(k)$ is the first node **≥ k**, not > k. If a node has identifier exactly $k$, it stores $k$.
- Forgetting to wrap around mod $2^m$ when computing fingers near the top of the ring ($28 + 4 = 32 \to 0$, so succ(0) = 1).
- Following the "closest finger" *past* the key. Never overshoot: take the farthest finger that doesn't pass $k$.
- Saying a joining node takes keys from its **predecessor**. It takes them from its **successor**, which used to be responsible for them.
- Swapping mount point (the local directory, yours) and mounting point (the remote directory, theirs).
- Assuming NFS mounts are transitive. Before NFSv4, mounting server A's directory does not give you the subtree A itself mounted from server B.
- Saying an HLS stores addresses only at leaves. The invariant allows an intermediate node to hold one; what's fixed is that a pointer to a child exists exactly when that subtree stores an address.
- Saying a self-certifying name is always a hash of a public key. For read-only data it's the hash of the data; otherwise it's the public key (with signed data).
- Saying recursive resolution puts *less* load on servers. It puts more; its benefits are caching along the path and shorter links.
- Saying recursive resolution sends fewer messages in total. With nothing cached it's the same number; only the client's share is smaller.
- Treating a domain and a zone as the same thing. A zone excludes subdomains that have been delegated to another server.
- Mixing up MX (mail) and NS (name server), or CNAME (alias) and PTR (reverse lookup).
- Calling an IP address, a host name or a Compose service name an identifier. Each can refer to several things or be reused.
- Thinking a hierarchical location service always goes to the root. It turns around at the first directory with a record.
:::

:::connect
- **Lab 0:** Docker DNS maps the stable name `kvnode` to changing addresses, which is the section 6.1 point about names vs addresses.
- **Lab 2, CP3:** the membership file is a tiny static naming service: node name → address. If a node moved, every copy of the file would have to change, which is why real systems use a naming or location service instead.
- **Chapter 2:** structured peer-to-peer = DHTs; the hypercube and Chord are both key → node mappings.
- **Chapter 5b:** semantic overlay networks for attribute search are built with the gossip-based overlay construction from Chapter 5b.
- **Chapter 7:** DNS caching with a time to live (TTL) on each record is eventual consistency, and replicating the top layers is replication for scale. "Lower the TTL before a move" is a consistency trade-off.
- **Chapter 9:** "secure naming" builds on the self-certifying names and Secure DNS sections here.
- **Quiz 6 (Naming):** was due Tue 11/17; its questions come from this chapter.
:::

```cards
- id: t-twostep
  q: Why does resolution often go name → identifier → address in two steps?
  a: The first step rarely changes, so it can be cached and replicated heavily (DNS). The second changes whenever the entity moves, so it needs a service built for fast updates (a location service). Mixing them would force either slow updates or useless caches.
  tag: concept
- id: t-consistent
  q: What does consistent hashing buy Chord when a node joins or leaves?
  a: Only one node's keys change hands. A joining node takes the keys between its predecessor and itself from its successor; a leaving node hands its keys to its successor. Everyone else is unaffected.
  tag: concept
- id: t-whylog
  q: Why does a Chord lookup take $O(\log N)$ hops?
  a: Fingers point $1, 2, 4, \dots, 2^{m-1}$ positions ahead, so some finger always covers at least half the remaining distance to the key. Each hop halves the distance.
  tag: concept
- id: t-stabilize
  q: What does Chord's stabilization do, and why are lookups still correct with stale fingers?
  a: Periodically, each node asks its successor for its predecessor and adopts any node that joined in between, and refreshes fingers one at a time. Stale fingers only make routes longer; correctness depends on successor pointers.
  tag: concept
- id: t-hlsupdate
  q: Entity E moves between two leaves under the same parent in a hierarchical location service. Which records change?
  a: The new leaf adds E's address, the old leaf deletes its record, and the common parent switches its pointer. Directories above the parent don't change.
  tag: algorithm
- id: t-selfcert
  q: What is a self-certifying name?
  a: An identifier derived from the entity itself, so anyone can check what they received without trusting a third party. For a read-only entity it's the hash of its data; otherwise it's the entity's public key, and the data comes with a signature that key verifies.
  tag: definition
- id: t-symdangle
  q: Rename `/keys`. What happens to a hard link and to a symbolic link that pointed at it?
  a: The hard link still reaches the same node (it's just another path to it). The symbolic link stores the old path text, so it now dangles.
  tag: compare
- id: t-reccache
  q: In recursive resolution of `root:<nl, vu, cs, ftp>`, what can the root cache afterwards?
  a: "The addresses for every node below it on the path: #⟨vu⟩, #⟨vu, cs⟩ and #⟨vu, cs, ftp⟩ (relative to nl). Each server caches everything that comes back up through it."
  tag: concept
- id: t-dnshybrid
  q: How does real DNS combine iterative and recursive resolution?
  a: The client's stub resolver makes one recursive query to a recursive resolver, which walks the tree iteratively (root, top-level domain, organization). Root and top-level servers only ever answer iteratively.
  tag: concept
- id: t-zonedomain
  q: Domain vs zone?
  a: A domain is a whole subtree of the name space. A zone is the part one name server is responsible for; it excludes subdomains that have been delegated to other servers (via NS records).
  tag: compare
- id: t-glue
  q: What is a glue record, and why is it needed?
  a: An A record for a zone's name server, served by the parent zone. If the name server's own name is inside the zone it serves (ns.cs.vu.nl for cs.vu.nl), you couldn't resolve its address without already reaching it.
  tag: definition
- id: t-ldapsearch
  q: Why is an LDAP lookup by DN cheap but a wildcard search expensive?
  a: A DN names one path in the tree, so you walk it like DNS. A search such as `(OU=*)` can match entries on many servers, all of which must be asked.
  tag: compare
```

```cards
- id: t-purename
  q: What is a pure name?
  a: A name with no meaning at all, just a random string, useful only for checking whether two names are equal. An identifier doesn't have to be pure; it can carry content.
  tag: definition
- id: t-hlsinv
  q: The three invariants of a hierarchical location service tree?
  a: An entity's address is stored in a leaf or intermediate node; an intermediate node has a pointer to a child if and only if that child's subtree stores an address of the entity; the root knows about every entity.
  tag: list
- id: t-hlsscale
  q: How does a hierarchical location service avoid one huge root?
  a: Separate the logical design from the physical implementation. Each logical directory node, the root included, is spread over many hosts, choosing a different host per entity, so each host keeps the records of only some entities.
  tag: concept
- id: t-nfstrans
  q: Why must an NFS client sometimes mount a subdirectory from a second server itself?
  a: Before NFSv4, mounting isn't transitive. If server A's exported tree contains a mount from server B, A won't follow it for the client. NFSv4 referrals tell the client where to mount it automatically.
  tag: concept
- id: t-securedns
  q: How does a resolver come to trust a Secure DNS answer?
  a: The record set is signed; the zone-signing key that verifies it is signed by the zone's key-signing key; a hash of that key is stored and signed in the parent zone, and so on up to the root key it already trusts.
  tag: algorithm
- id: t-moderndns
  q: Traditional vs modern organization of DNS resolution?
  a: Traditionally each client uses the resolver run by its own organization. In the modern organization many clients bypass it and use a third-party resolver.
  tag: compare
- id: t-distindex
  q: Three drawbacks of a distributed attribute index?
  a: A query on k attributes contacts k servers; a common value (lastName = Smith) returns a huge list to intersect; range queries have no easy support.
  tag: list
- id: t-hilbert
  q: How many indices does a Hilbert curve of order k have for two attributes, and how does a range query use it?
  a: "$2^{2k}$, one per subsquare. A range query is a rectangle; the subsquares it overlaps give a set of indices, each mapped to a server (for example via a DHT)."
  tag: formula
- id: t-ndntables
  q: Forwarding information base vs pending interest table in NDN?
  a: The forwarding information base maps name prefixes to outgoing interfaces, to send interests toward the data. The pending interest table remembers which interfaces asked for each name (with an expiry), to send the data back.
  tag: compare
- id: t-takeaways
  q: The lecture's five take-aways for naming?
  a: Naming and locating are different jobs; aggregation scales only when everything under an entry shares its claim; replication and caching need content that doesn't change; every indirection costs another resolution; resolution must start somewhere that isn't itself a name.
  tag: list
```

```practice
- type: free
  id: t-ft14
  level: 1
  q: |-
    Chord, $m = 5$, nodes {1, 4, 9, 11, 14, 18, 20, 21, 28}. Build the finger table of node **14**.
  answer: |-
    $FT_{14}[i] = \text{succ}(14 + 2^{i-1})$:

    - i=1: succ(15) = **18**
    - i=2: succ(16) = **18**
    - i=3: succ(18) = **18** (18 is a node, and succ means ≥)
    - i=4: succ(22) = **28**
    - i=5: succ(30) = **1** (nothing in 30–31, so wrap to 1)
  solution: |-
    Check with the Chord tool: choose node 14.
- type: num
  id: t-key30
  level: 1
  q: |-
    Same ring. Which node stores key **30**?
  answer: 1
  solution: |-
    No node has an identifier from 30 to 31, so succ(30) wraps past the top of the ring to the smallest node, **1**.
- type: free
  id: t-l30
  level: 2
  q: |-
    Same ring. Trace the lookup of key **30** starting at node **11** ($FT_{11} = \{14, 14, 18, 20, 28\}$, $FT_{28} = \{1, 1, 1, 4, 14\}$).
  answer: |-
    At 11: 30 is not in (11, 14], so forward to the farthest finger that doesn't pass 30, which is **28**.
    At 28: $30 \in (28, FT_{28}[1]] = (28, 1]$, an interval that wraps past 31, so forward to **1**, which stores key 30.
    Path: 11 → 28 → 1 (2 hops).
  solution: |-
    The wrap-around interval (28, 1] contains 29, 30, 31, 0 and 1.
- type: free
  id: t-ring4
  level: 2
  q: |-
    A different ring: $m = 4$ (positions 0–15), nodes {2, 5, 7, 11, 14}. Build $FT_7$, then trace a lookup of key **4** starting at node 7.
  answer: |-
    $FT_7$: succ(8) = **11**, succ(9) = **11**, succ(11) = **11**, succ(15) = **2** (wrap).

    Lookup of 4 from 7: 4 is not in (7, 11]. Going clockwise from 7, the fingers are 11 (4 steps) and 2 (11 steps); key 4 is 13 steps away, so neither passes it, and the farthest is **2**. At 2, $FT_2 = \{5, 5, 7, 11\}$ and $4 \in (2, 5]$, so forward to **5**, which stores key 4. Path: 7 → 2 → 5.
  solution: |-
    "Doesn't pass $k$" is measured clockwise from the current node, which is why 2 counts as "before" 4 here even though 2 < 7.
- type: num
  id: t-join16
  level: 2
  q: |-
    On the book's ring {1, 4, 9, 11, 14, 18, 20, 21, 28} ($m = 5$), a new node joins with identifier **16**. How many keys does it take over?
  answer: 2
  solution: |-
    Its predecessor is 14, so it becomes responsible for keys 15 and 16, which it takes from its successor, **18**. That's 2 keys. Fingers that change elsewhere: $FT_{14}[1]$ and $FT_{14}[2]$ (succ(15), succ(16)) and $FT_{11}[3]$ (succ(15)) now point to 16 instead of 18.
- type: mc
  id: t-hlsmove
  level: 2
  q: |-
    In a hierarchical location service, entity E moves from leaf domain B2 to leaf domain B1, which have the same parent directory dir(B). Which records change?
  choices: ["Only B1 and B2", "B1, B2 and dir(B), but not the root", "Every directory from B2 up to the root and back down to B1", "Only the root"]
  answer: 1
  solution: |-
    B1 adds E's address, B2 deletes its record, and dir(B) switches its pointer from B2 to B1. The root's record still says "E is under B," which is still true, so it doesn't change.
- type: mc
  id: t-identifier
  level: 1
  q: |-
    Which of these is a true identifier in the book's sense?
  choices: ["An IP address", "The host name www.example.com", "A Compose service name such as kvnode", "A student number that is never reassigned"]
  answer: 3
  solution: |-
    An identifier refers to at most one entity, each entity has at most one, and it's never reused. IP addresses and host names get reused and an entity can have several; `kvnode` refers to several replicas at once.
- type: free
  id: t-links
  level: 2
  q: |-
    `/home/steen/keys` is a hard link to the directory `/keys`, and `/home/steen/mykeys` is a symbolic link to `/keys`. An administrator renames `/keys` to `/secrets`. What happens when you open each of the two paths in your home directory?
  answer: |-
    `/home/steen/keys` still works: a hard link is a second path to the **same node**, and renaming changes only the other path's label.

    `/home/steen/mykeys` fails: a symbolic link stores the **path text** `/keys`, which no longer resolves. It's a dangling link.
  solution: |-
    The trade-off: symbolic links can break, but they can point anywhere, including into another machine's name space.
- type: mc
  id: t-mountq
  level: 1
  q: |-
    Your laptop mounts the server directory `/srv/labs` at `~/labs`. Which statement is right?
  choices: ["~/labs is the mounting point and /srv/labs is the mount point", "~/labs is the mount point and /srv/labs is the mounting point", "Both are mount points", "A mount needs only the server name; the path is optional"]
  answer: 1
  solution: |-
    The mount point is yours (the local directory); the mounting point is theirs (the directory in the foreign name space). The reference must include the protocol, the server and the path.
- type: num
  id: t-recclient
  level: 1
  q: |-
    `ftp.cs.vu.nl` is resolved **recursively** starting at the root, with nothing cached. How many messages does the **client's resolver** send and receive in total?
  answer: 2
  solution: |-
    One request to the root and one reply. The other six messages (root ↔ nl, nl ↔ vu.nl, vu.nl ↔ cs.vu.nl) are between servers. The total is 8, the same as iterative.
- type: num
  id: t-rectime
  level: 2
  q: |-
    A client in Seattle resolves `ftp.cs.vu.nl`; all four name servers are in Europe. A transatlantic round trip takes 150 ms and a round trip between European servers takes 10 ms. Ignoring processing and caching, how many milliseconds does **recursive** resolution take?
  answer: 180
  unit: ms
  solution: |-
    One transatlantic round trip (client ↔ root) plus three short ones (root ↔ nl ↔ vu.nl ↔ cs.vu.nl): $150 + 3 \times 10 = 180$ ms. Iterative would take $4 \times 150 = 600$ ms.
- type: mc
  id: t-rootcache
  level: 3
  q: |-
    In the book's model, the root has just resolved `root:<nl, vu, cs, ftp>` recursively and cached the results. A new client asks the root (recursively) for `www.cs.vu.nl`. Which server does the root contact first?
  choices: ["The nl server", "The vu.nl server", "The cs.vu.nl server", "None: the root already has the answer for www"]
  answer: 2
  solution: |-
    On the way back the root cached #⟨vu⟩, #⟨vu, cs⟩ and #⟨vu, cs, ftp⟩ (below nl), so it knows the `cs.vu.nl` server's address and skips `nl` and `vu.nl`. It never saw `www`, so it still has to ask `cs.vu.nl`.
- type: mc
  id: t-cname
  level: 1
  q: |-
    `www.example.com` is just another name for `web-17.example-cdn.net`. Which DNS record says so?
  choices: ["A", "PTR", "CNAME", "NS"]
  answer: 2
  solution: |-
    A CNAME (canonical name) record makes a name an alias for another. PTR is the reverse lookup from an address to a name; NS names a zone's name server; A gives an IPv4 address.
- type: num
  id: t-ttl
  level: 1
  q: |-
    A record has a TTL of 3,600 s. A resolver cached it at 9:20. The owner changes the address at 10:00. For how many minutes after the change can that resolver still return the old address?
  answer: 20
  unit: min
  solution: |-
    Its copy expires at 9:20 + 60 min = 10:20, so 20 minutes. Over all resolvers the worst case approaches one full TTL (60 minutes).
- type: free
  id: t-dn
  level: 2
  q: |-
    An LDAP entry has Country = US, Organization = Bellevue College, OrganizationalUnit = Computer Science, CommonName = Lab server. Write its distinguished name, say which part is the entry's RDN, and explain why "all lab servers in any department" costs more than looking up this one entry.
  answer: |-
    DN: `/C=US/O=Bellevue College/OU=Computer Science/CN=Lab server`. Its RDN is `CN=Lab server` (each component is an RDN of the entry at that level).

    Looking up one DN walks one path in the directory information tree. A search with `OU=*` can match entries held by every department's server, so all of them must be searched.
  solution: |-
    Same structure as the book's `/C=NL/O=VU University/OU=Comp. Sc./CN=Main server`.
```

```practice
- type: num
  id: t-hilbert-n
  level: 1
  q: |-
    Two attributes are indexed with a Hilbert curve of order 3. How many indices (subsquares) does the curve have?
  answer: 64
  solution: |-
    $2^{2k}$ with $k = 3$ gives $2^6 = 64$.
- type: num
  id: t-distidx-k
  level: 1
  q: |-
    A distributed index keeps one index server per attribute. How many index servers does a query on `country`, `city` and `price` contact?
  answer: 3
  solution: |-
    One per attribute in the query, $k = 3$. That's the first drawback on the slides; the client then has to intersect the three result lists.
- type: mc
  id: t-sdns-parent
  level: 2
  q: |-
    In Secure DNS, where is a hash of `cs.vu.nl`'s key-signing key stored and signed?
  choices: ["In the cs.vu.nl zone itself", "In the parent zone, vu.nl", "At every resolver that caches it", "Only at the root"]
  answer: 1
  solution: |-
    The parent zone vouches for the child's key-signing key, and its own key is vouched for by its parent, up to the root. That chain is what lets a resolver trust a record from any zone.
- type: mc
  id: t-ndn-pit
  level: 2
  q: |-
    An NDN router receives the data for a name it forwarded an interest for. How does it know which interface(s) to send the data out of?
  choices: ["From its forwarding information base", "From its pending interest table", "From the data packet's destination IP address", "It floods the data to every interface"]
  answer: 1
  solution: |-
    The pending interest table recorded which interfaces the interest came in on (with an expiry), so the data retraces that path. The forwarding information base is for the other direction: sending interests toward the data.
- type: mc
  id: t-nfs-nested
  level: 2
  q: |-
    Server A exports `/packages`, which contains `/packages/install`, itself mounted from server B. A client using NFSv3 mounts A's `/packages`. What does it see under `install`?
  choices: ["B's files, because A forwards the requests", "Nothing useful until the client mounts B's directory itself", "A copy of B's files that A keeps in sync", "An error: nested mounts are illegal"]
  answer: 1
  solution: |-
    Before NFSv4, mounting isn't transitive, so the client must import B's subdirectory itself. NFSv4 referrals let the client be pointed to B and mount it automatically.
- type: mc
  id: t-hls-inv
  level: 2
  q: |-
    In a hierarchical location service, when does an intermediate directory node hold a pointer to one of its children for entity E?
  choices: ["Always, so lookups can go down", "Exactly when that child's subtree stores an address of E", "Only if E's home domain is under that child", "Only at the root"]
  answer: 1
  solution: |-
    That's the slides' invariant. It's why a lookup can climb until any node knows E and then follow pointers down to an address, and why the root (which covers everything) knows about every entity.
```

```vocab
- term: Authoritative name server
  def: A name server that holds the real records for a zone, as opposed to a resolver that only has cached copies. A zone's NS records list its authoritative servers.
- term: Consistent hashing
  def: Placing keys and nodes on the same ring and storing each key at the first node at or after it. When a node joins or leaves, only the keys next to it move, unlike key mod N, where changing N moves almost every key.
- term: Glue record
  def: An A record for a zone's name server that the parent zone hands out, needed when the name server's own name is inside the zone it serves.
  eg: The nl servers give out the address of ns.vu.nl along with the referral to vu.nl.
- term: Location service
  def: A service that maps an identifier to the entity's current address and is built to be updated whenever the entity moves. Chord and hierarchical location services are examples.
- term: Recursive resolver
  def: The DNS server that takes one recursive query from a client, walks the name tree iteratively on its behalf, caches the answers and returns the result. Your internet provider or router usually runs one.
- term: Self-certifying name
  def: A name computed from the entity itself, such as the hash of its public key or of its content, so anyone can check that what they received matches the name.
- term: Stub resolver
  def: The small piece of the operating system that sends a single recursive DNS query to a recursive resolver and waits for the answer.
- term: Pure name
  def: A name with no meaning at all, just a random string, that you can only compare for equality.
- term: Foreign address
  def: In a home-based scheme, the entity's current address away from home, which the home keeps track of. Mobile IP calls it the care-of address.
- term: Zone-signing key
  def: In Secure DNS, the public key published in a zone that checks the signatures on that zone's record sets.
- term: Key-signing key
  def: In Secure DNS, the key whose signature covers a zone's set of zone-signing keys. A hash of it is stored and signed in the parent zone, which builds the chain of trust up to the root.
- term: Forwarding information base
  def: In named-data networking, a router's table from name prefixes to the interfaces to send interests out of, much like an IP routing table but for names.
- term: Pending interest table
  def: In named-data networking, a router's record of which interfaces asked for which names (with an expiry time), so returning data can be sent back to everyone who asked.
- term: Distributed index
  def: Attribute-based lookup where each attribute (or attribute value) is handled by its own index server. Easy to build, but multi-attribute queries contact many servers and range queries are hard.
- term: Third-party resolver
  def: A DNS resolver run by someone other than the client's own organization or internet provider. Many clients now send their queries to one directly.
```
