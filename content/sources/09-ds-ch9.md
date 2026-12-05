---
id: ds-ch9
week: 10
mark: "Ch 9"
title: Security
subtitle: "Security principles and privacy; symmetric and public-key cryptography, hashes and signatures; Diffie–Hellman and key distribution; challenge–response, key distribution centers, Needham–Schroeder, Kerberos and TLS; trust, Sybil and eclipse attacks; access control and OAuth; monitoring"
dates: "Lecture Wed 12/2 · Quiz 9 due Sun 12/6, 11:59 pm"
book: "Book 9.1–9.6; the module objectives cite 9.2.2, 9.2.4, 9.3.2, 9.4.2, 9.4.3, 9.5.1–9.5.3 and 6.2.5"
exams: ["Final"]
status: "Teaching version, rewritten 12/3 and checked the same day against the Chapter 9 slides (CS450-Ch09.pdf, 59 slides, posted 12/2) and the Canvas module objectives"
---

:::overview
Fault tolerance (Chapter 8) assumed things break by accident. Security assumes someone is **trying** to break them. A secure system keeps information from the wrong people, keeps it from being changed by the wrong people, and keeps it usable by the right ones.

The slides cover six parts, and so does this page:

1. **Introduction:** what security protects (confidentiality, integrity, availability), the four mechanisms (encryption, authentication, authorization, monitoring), design principles, and privacy.
2. **Cryptography:** symmetric and public-key systems, hash functions and digital signatures, and **Diffie–Hellman**, which lets two strangers agree on a key over an open network but doesn't tell them *who* they agreed with.
3. **Authentication:** proving who you are. Challenge–response with nonces, how a "shortcut" breaks it, key distribution centers, **Needham–Schroeder**, and the two protocols you use every day: **Kerberos** (inside an organization) and **TLS** (the padlock in your browser).
4. **Trust:** what's left to trust once everything is specified. **Sybil** and **eclipse** attacks, blockchains, and decentralized accounting.
5. **Authorization:** who may do what. Access control lists, capabilities, policies (mandatory, discretionary, role-based, attribute-based), delegation and **OAuth**.
6. **Monitoring:** finding out afterwards what actually happened. Audit logs, firewalls, intrusion detection.

The Canvas module lists three objectives: explain how two parties who have never met establish an authenticated, confidential channel; compare approaches to access control and say where enforcement belongs in a distributed design; and explain why a compromised name service undermines everything above it, and what it means to trust a system.

For the final, the hand skills are: compute a small Diffie–Hellman key, show the man in the middle, trace and break authentication protocols (especially the reflection attack), explain what each nonce in Needham–Schroeder does, walk through Kerberos and the TLS handshake, compare access control lists with capabilities, and compute accuracy and precision for an intrusion detector.
:::

:::key Before you start: what this chapter builds on
- **<a href="#ds.sec.ds-ch1.notes" data-focus="t-security-preview-of-ch-9">Chapter 1, security preview</a>:** security as part of dependability.
- **<a href="#ds.sec.ds-ch8.notes" data-focus="t-how-many-replicas">Chapter 8, arbitrary failures</a>:** a malicious process is an arbitrary failure on purpose, and the group-size rules come back as $k \le (n-1)/3$.
- **<a href="#ds.sec.ds-ch5b.notes" data-focus="t-malicious-nodes-the-hub-attack">Chapter 5b, the hub attack</a> and <a href="#ds.sec.ds-ch5b.notes" data-focus="t-elections-by-lottery-proof-of-work-and-proof-of-stake">proof of work and proof of stake</a>:** both reappear here as the eclipse attack and as the price of an identity.
- **<a href="#ds.sec.ds-ch6.notes" data-focus="t-secure-flat-naming">Chapter 6, secure naming</a> and <a href="#ds.sec.ds-ch6.notes" data-focus="t-secure-dns">secure DNS</a>:** you can't authenticate a server whose name you can't trust.
- **Math:** modular arithmetic ($a \bmod p$) for Diffie–Hellman; Math 270's confusion matrix for intrusion detection.

**Where this chapter leads:** the final. This is the last chapter of the course.
:::

## Introduction to security

### What security protects

A **dependable** system (Chapter 1, Chapter 8) provides availability, reliability, safety and maintainability. Security adds two more properties to that list:

- **Confidentiality:** information is disclosed only to authorized parties.
- **Integrity:** changes to a system's assets can be made only in an authorized way, so the data stays accurate and complete.

Together with availability, these give the three threats security protects against:

| Threat | Property it violates | Example |
|---|---|---|
| Unauthorized information **disclosure** | Confidentiality | Someone reads your messages on the wire |
| Unauthorized information **modification** | Integrity | Someone changes the amount in a transfer |
| Unauthorized **denial of use** | Availability | Someone floods the server so real users can't get in |

### Security mechanisms

Four mechanisms, and each one is a part of this chapter:

- **Encryption:** transform data into something an attacker can't understand, or can't modify without it being noticed.
- **Authentication:** verify a claimed identity.
- **Authorization:** check whether an authenticated entity has the rights to access a resource.
- **Monitoring and auditing:** trace, continuously, who accesses what.

Authentication comes before authorization: you can't check what Alice may do until you know it's Alice.

### Design principles

The slides list five principles for designing secure systems:

- **Fail-safe defaults:** the defaults should already protect you. The infamous counterexample is edge devices shipped with the login "admin, admin."
- **Open design:** no **security by obscurity**. Assume every part of the system is open to review; it should be secure anyway.
- **Separation of privilege:** no critical part of the system can ever be fully controlled by a single entity.
- **Least privilege:** a process operates with the fewest privileges it needs.
- **Least common mechanism:** if several components need the same mechanism, they should all get the same implementation of it (one well-tested authentication library, not five homegrown ones).

### Where to put security mechanisms

Security can be built into any layer: the network, the middleware, the operating system, or the application. The trend is **end-to-end security**: mechanisms implemented at the level of the **application**, like the encryption in WhatsApp, so the lower layers and the servers in between never see the plaintext. The question behind every design is **which layer do you trust?** Whatever you rely on for security, everything under it has to be trusted too. The book calls the set of everything you must trust the **trusted computing base**, and it should be as small as possible.

### Privacy and the GDPR

**Privacy** and **confidentiality** are related but different. Privacy is a property of a **person**; confidentiality is a property of **data**. Privacy can be *invaded*, confidentiality can be *breached*, and keeping data confidential is **not enough** to guarantee privacy: a company can keep your data perfectly secret from everyone else and still use it in ways you never agreed to.

The **right to privacy** is about "a right to appropriate flow of personal information": controlling who gets to see what, when, and how. A person should be able to **stop and revoke** a flow of their personal information.

The GDPR is a comprehensive set of regulations protecting personal data. The slides show what it means for a database: each rule needs extra information stored with the data, and an action to enforce it.

| GDPR rule (examples) | Extra information stored | Action |
|---|---|---|
| Collect data only for explicit purposes; don't use it for purposes the person objected to | Purpose, objections | Index the metadata |
| Don't store data indefinitely; let customers erase their data | A time to live (TTL) | Delete on time |
| Let customers see their data and the metadata about it | Person id; purpose, TTL, origin, sharing | Index the metadata |
| Let customers opt out of automated decision-making | Automated decisions | Index the metadata |
| Safeguard data; don't grant unlimited access | | Access control |
| Audit operations on personal data, and share the audit trails | Audit trail | Monitor and log |
| Implement appropriate data security | | Encryption |

Every mechanism in this chapter shows up in that last column.

## Cryptography

### The basic notation

- **Plaintext** $P$: the original message. **Ciphertext** $C$: its encrypted form.
- Encryption with key $E_K$: $C = E_K(P)$. Decryption with key $D_K$: $P = D_K(C)$.

### Symmetric and asymmetric cryptosystems

Both satisfy $P = D_K(E_K(P))$. They differ in the keys:

- **Symmetric:** the decryption key is the encryption key, $D_K = E_K$. Both sides share one secret key, written $K_{A,B}$ for Alice and Bob. Fast, but the key has to get to both sides somehow.
- **Asymmetric**, or **public-key:** $D_K \neq E_K$. Each party $X$ has a **public key** $PK_X$, which anyone may know, and a **secret key** $SK_X$, which only $X$ knows. What one key encrypts, only the other decrypts.

Public keys give you two different things, depending on which key you use:

- **Confidential message:** encrypt with the **receiver's public key**, $C = PK_\text{receiver}(m)$. Only the receiver's secret key opens it.
- **Authenticated message:** encrypt with the **sender's secret key**, $C = SK_\text{sender}(m)$. Anyone can open it with the sender's public key, and only the sender could have made it.

**Homomorphic encryption** is a newer kind: you can do arithmetic on ciphertexts, and the result is the encryption of the arithmetic on the plaintexts: $E_K(x) \star E_K(y) = E_K(x \star y)$. A cloud server could then compute on your data without ever seeing it.

### Hash functions and digital signatures

A **hash function** $H$ takes a message $m$ of any length and produces a bit string $h = H(m)$ of **fixed length**. For security, it must be infeasible to go back from $h$ to $m$, or to find two messages with the same hash (the book's one-way and collision-resistance properties).

A **digital signature** combines a hash with a secret key. Public-key encryption is slow, so Alice signs a short digest instead of the whole message:

- **Alice** computes $H(m)$, encrypts it with her secret key, and sends $[m, \text{sig}]$ with $\text{sig} = SK_A(H(m))$.
- **Bob** receives $[m, \text{sig}]$, computes $h' = H(m)$ himself, and checks $h' = PK_A(\text{sig})$.

If they match, the message wasn't modified (integrity) and only Alice could have signed it (authenticity). It also means Alice can't later deny having sent it.

:::check Which key?
Alice wants to send Bob a message only Bob can read, signed so Bob knows it's from her. Which keys does she use, and for what?
+++
She signs with **her secret key**, $SK_A(H(m))$, so Bob can check it with $PK_A$. She encrypts with **Bob's public key**, $PK_B(\ldots)$, so only $SK_B$ opens it. In practice she'd encrypt with a fresh symmetric session key and send that key under $PK_B$, because public-key encryption is slow.
:::

### Key management: Diffie–Hellman

Every protocol below needs keys. How do Alice and Bob get a shared key in the first place, if all they have is an open network?

**Diffie–Hellman (1976).** Alice and Bob agree on two large, **non-secret** numbers $p$ and $g$ (with specific mathematical properties).

1. Alice picks a secret $x$ and sends $p$, $g$ and $g^x \bmod p$.
2. Bob picks a secret $y$ and sends $g^y \bmod p$.
3. Alice computes $(g^y \bmod p)^x = g^{xy} \bmod p$. Bob computes $(g^x \bmod p)^y = g^{xy} \bmod p$.

Both now hold $g^{xy} \bmod p$. An eavesdropper saw $g^x \bmod p$ and $g^y \bmod p$, but getting $x$ back from $g^x \bmod p$ (the discrete logarithm) is infeasible for large $p$, so it can't compute the key.

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 238" role="img" aria-label="Left: Alice sends p, g, g to the x mod p to Bob; Bob sends g to the y mod p back; both compute g to the xy. Right: Alice sends g to the x to Chuck, Chuck sends g to the c to Bob, Bob sends g to the y to Chuck, Chuck sends g to the c to Alice; Alice and Bob each share a key with Chuck." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><defs><marker id="c9f1a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--ds)"/></marker><marker id="c9f1b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--bad)"/></marker></defs><text x="150.0" y="16.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Diffie–Hellman</text><text x="150.0" y="32.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">public: p and g</text><text x="40.0" y="43.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Alice</text><text x="40.0" y="58.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">picks x</text><rect x="34.0" y="66" width="12" height="104.0" rx="2" style="fill:var(--raise);stroke:var(--rule);stroke-width:1"/><text x="260.0" y="43.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Bob</text><text x="260.0" y="58.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">picks y</text><rect x="254.0" y="66" width="12" height="104.0" rx="2" style="fill:var(--raise);stroke:var(--rule);stroke-width:1"/><line x1="47.0" y1="96.0" x2="253.0" y2="96.0" marker-end="url(#c9f1a)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="93.6" y="74.0" width="112.8" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="150.0" y="87.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">p, g, g<tspan dy="-5" style="font-size:10px">x</tspan><tspan dy="5">​</tspan> mod p</text><text x="87.6" y="87.0" text-anchor="end" style="fill:var(--muted);font-size:11px">1</text><line x1="253.0" y1="140.0" x2="47.0" y2="140.0" marker-end="url(#c9f1a)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="115.2" y="118.0" width="69.6" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="150.0" y="131.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">g<tspan dy="-5" style="font-size:10px">y</tspan><tspan dy="5">​</tspan> mod p</text><text x="109.2" y="131.0" text-anchor="end" style="fill:var(--muted);font-size:11px">2</text><text x="4.0" y="192.0" style="fill:var(--body);font-size:13px">computes (g<tspan dy="-5" style="font-size:10px">y</tspan><tspan dy="5">​</tspan>)<tspan dy="-5" style="font-size:10px">x</tspan><tspan dy="5">​</tspan></text><text x="300.0" y="192.0" text-anchor="end" style="fill:var(--body);font-size:13px">computes (g<tspan dy="-5" style="font-size:10px">x</tspan><tspan dy="5">​</tspan>)<tspan dy="-5" style="font-size:10px">y</tspan><tspan dy="5">​</tspan></text><text x="150.0" y="214.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:13px;font-weight:700">both hold g<tspan dy="-5" style="font-size:10px">xy</tspan><tspan dy="5">​</tspan> mod p</text><text x="150.0" y="230.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">an eavesdropper sees only g<tspan dy="-5" style="font-size:10px">x</tspan><tspan dy="5">​</tspan> and g<tspan dy="-5" style="font-size:10px">y</tspan><tspan dy="5">​</tspan></text><line x1="306" y1="8" x2="306" y2="236" style="stroke:var(--rule);stroke-width:1"/><text x="456.0" y="16.0" text-anchor="middle" style="fill:var(--bad);font-size:13px;font-weight:700">Chuck in the middle</text><text x="456.0" y="32.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">nothing ties g<tspan dy="-5" style="font-size:10px">x</tspan><tspan dy="5">​</tspan> to Alice</text><text x="336.0" y="58.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Alice</text><rect x="330.0" y="66" width="12" height="104.0" rx="2" style="fill:var(--raise);stroke:var(--rule);stroke-width:1"/><text x="456.0" y="58.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Chuck</text><rect x="450.0" y="66" width="12" height="104.0" rx="2" style="fill:var(--raise);stroke:var(--rule);stroke-width:1"/><text x="576.0" y="58.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Bob</text><rect x="570.0" y="66" width="12" height="104.0" rx="2" style="fill:var(--raise);stroke:var(--rule);stroke-width:1"/><line x1="343.0" y1="96.0" x2="449.0" y2="96.0" marker-end="url(#c9f1b)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="382.0" y="74.0" width="28.0" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="396.0" y="87.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">g<tspan dy="-5" style="font-size:10px">x</tspan><tspan dy="5">​</tspan></text><line x1="463.0" y1="96.0" x2="569.0" y2="96.0" marker-end="url(#c9f1b)" style="stroke:var(--bad);stroke-width:1.6;"/><rect x="502.0" y="74.0" width="28.0" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="516.0" y="87.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">g<tspan dy="-5" style="font-size:10px">c</tspan><tspan dy="5">​</tspan></text><line x1="569.0" y1="140.0" x2="463.0" y2="140.0" marker-end="url(#c9f1b)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="502.0" y="118.0" width="28.0" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="516.0" y="131.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">g<tspan dy="-5" style="font-size:10px">y</tspan><tspan dy="5">​</tspan></text><line x1="449.0" y1="140.0" x2="343.0" y2="140.0" marker-end="url(#c9f1b)" style="stroke:var(--bad);stroke-width:1.6;"/><rect x="382.0" y="118.0" width="28.0" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="396.0" y="131.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">g<tspan dy="-5" style="font-size:10px">c</tspan><tspan dy="5">​</tspan></text><text x="456.0" y="192.0" text-anchor="middle" style="fill:var(--body);font-size:13px">Alice shares g<tspan dy="-5" style="font-size:10px">xc</tspan><tspan dy="5">​</tspan> with Chuck,</text><text x="456.0" y="208.0" text-anchor="middle" style="fill:var(--body);font-size:13px">Bob shares g<tspan dy="-5" style="font-size:10px">yc</tspan><tspan dy="5">​</tspan> with Chuck;</text><text x="456.0" y="226.0" text-anchor="middle" style="fill:var(--bad);font-size:13px;font-weight:700">Chuck reads and rewrites all of it</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">Left: Diffie–Hellman. p and g are large public numbers. Alice keeps x secret and sends g^x mod p; Bob keeps y secret and sends g^y mod p. Each raises what it received to its own secret, and both get g^xy mod p. Getting x from g^x mod p (the discrete logarithm) is infeasible, so an eavesdropper learns nothing. Right: the same exchange gives no authentication. Chuck runs one exchange with Alice and another with Bob, ends up holding both keys, and relays (or rewrites) everything while each side believes its channel is secure.</figcaption></figure>

:::example A small Diffie–Hellman exchange
$p = 23$, $g = 5$. Alice picks $x = 6$, Bob picks $y = 15$. What do they send, and what key do they share?
+++
Alice sends $5^6 \bmod 23$: $5^2 = 25 \equiv 2$, so $5^6 = (5^2)^3 \equiv 2^3 = 8$. Bob sends $5^{15} \bmod 23 = 19$ (square and multiply: $5^4 \equiv 4$, $5^8 \equiv 16$, $5^{15} = 5^8 \cdot 5^4 \cdot 5^2 \cdot 5 \equiv 16 \cdot 4 \cdot 2 \cdot 5 = 640 \equiv 19$). Alice computes $19^6 \bmod 23 = 2$; Bob computes $8^{15} \bmod 23 = 2$. Shared key: **2**. On the exam, keep the numbers small and reduce mod $p$ after every multiplication.
:::

### What Diffie–Hellman doesn't give you

The slides are explicit:

- Diffie–Hellman gives **confidentiality**: it defeats an eavesdropper completely.
- It does **nothing against a man in the middle**, because it doesn't prove identity. Chuck intercepts, runs one exchange with Alice and another with Bob, and ends up holding two valid keys. Alice and Bob each believe their channel is secure; Chuck reads and rewrites everything.
- Why: nothing in the exchange ties $g^x$ to Alice. **You end up sharing a key with *somebody*.**

That leaves two problems: **whose key is this?** (authenticity: certificates and a certification authority) and **how do I get one key to a whole group?** (a trusted third party hands it out).

### Distributing keys

For a secure channel you need **both** confidentiality and authentication:

- **Symmetric keys.** Confidentiality needs no pre-existing secure channel: Diffie–Hellman lets both sides agree on a key over an open one. Authentication does: each side **signs its Diffie–Hellman value with a key certified by a certification authority (CA)**. "Diffie–Hellman plus a signature" is how secure channels are built.
- **Public keys.** A public key doesn't need to be kept secret, but you do need to know it's **authentic**, really Bob's and not Chuck's. So it is distributed as a **certificate**: the key and its owner's name, signed by a CA. You must trust that authority, or be able to verify *its* signature in turn (a chain of certificates up to one you already trust).

## Authentication

### What authentication means

**Authentication** is verifying the claimed identity of a person, a software component, a device, and so on. Four bases for it:

- What the client **knows**: a password, a PIN.
- What the client **has**: an ID card, a phone, a software token.
- What the client **is**: static biometrics, like a fingerprint or face.
- What the client **does**: dynamic biometrics, like voice or typing patterns.

### Authentication needs integrity, and vice versa

Each is meaningless without the other:

- Authentication without integrity: Bob knows for sure that Alice sent $m$, but $m$ may have been modified on the way. What good is that?
- Integrity without authentication: Bob has a guaranteed unmodified message saying he just won \$1,000,000. From whom?

So authentication protocols also set up a **session key** to protect the integrity (and usually the confidentiality) of everything that follows.

### Using a shared secret key: challenge–response

Alice and Bob already share a secret key $K_{A,B}$. The protocol:

1. Alice announces that she wants to talk to Bob: $A$.
2. Bob returns a **nonce** $R_B$, a random number used only for this occasion.
3. Alice returns $K_{A,B}(R_B)$. Only someone who owns $K_{A,B}$ can do that, so **Bob knows he's talking to Alice**.
4. Alice sends her own nonce $R_A$.
5. Bob returns $K_{A,B}(R_A)$, so **Alice knows she's talking to Bob**.

The nonce is what makes it safe: an eavesdropper who recorded an old $K_{A,B}(R_B)$ can't reuse it, because the next session has a fresh $R_B$.

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 252" role="img" aria-label="Left: five messages between Alice and Bob: A; R_B; K_A,B of R_B; R_A; K_A,B of R_A. Right: three messages: A, R_A; R_B and K_A,B of R_A; K_A,B of R_B." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><defs><marker id="c9f2a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--ds)"/></marker></defs><text x="150.0" y="16.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Challenge–response, five messages</text><text x="40.0" y="36.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Alice</text><rect x="34.0" y="44" width="12" height="198.0" rx="2" style="fill:var(--raise);stroke:var(--rule);stroke-width:1"/><text x="260.0" y="36.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Bob</text><rect x="254.0" y="44" width="12" height="198.0" rx="2" style="fill:var(--raise);stroke:var(--rule);stroke-width:1"/><line x1="47.0" y1="74.0" x2="253.0" y2="74.0" marker-end="url(#c9f2a)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="136.0" y="52.0" width="28.0" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="150.0" y="65.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">A</text><text x="130.0" y="65.0" text-anchor="end" style="fill:var(--muted);font-size:11px">1</text><line x1="253.0" y1="112.0" x2="47.0" y2="112.0" marker-end="url(#c9f2a)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="136.0" y="90.0" width="28.0" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="150.0" y="103.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">R<tspan dy="4" style="font-size:10px">B</tspan><tspan dy="-4">​</tspan></text><text x="130.0" y="103.0" text-anchor="end" style="fill:var(--muted);font-size:11px">2</text><line x1="47.0" y1="150.0" x2="253.0" y2="150.0" marker-end="url(#c9f2a)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="115.2" y="128.0" width="69.6" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="150.0" y="141.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">K<tspan dy="4" style="font-size:10px">A,B</tspan><tspan dy="-4">​</tspan>(R<tspan dy="4" style="font-size:10px">B</tspan><tspan dy="-4">​</tspan>)</text><text x="109.2" y="141.0" text-anchor="end" style="fill:var(--muted);font-size:11px">3</text><line x1="47.0" y1="188.0" x2="253.0" y2="188.0" marker-end="url(#c9f2a)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="136.0" y="166.0" width="28.0" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="150.0" y="179.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">R<tspan dy="4" style="font-size:10px">A</tspan><tspan dy="-4">​</tspan></text><text x="130.0" y="179.0" text-anchor="end" style="fill:var(--muted);font-size:11px">4</text><line x1="253.0" y1="226.0" x2="47.0" y2="226.0" marker-end="url(#c9f2a)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="115.2" y="204.0" width="69.6" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="150.0" y="217.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">K<tspan dy="4" style="font-size:10px">A,B</tspan><tspan dy="-4">​</tspan>(R<tspan dy="4" style="font-size:10px">A</tspan><tspan dy="-4">​</tspan>)</text><text x="109.2" y="217.0" text-anchor="end" style="fill:var(--muted);font-size:11px">5</text><line x1="306" y1="8" x2="306" y2="250" style="stroke:var(--rule);stroke-width:1"/><text x="456.0" y="16.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">The “optimized” three messages</text><text x="336.0" y="36.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Alice</text><rect x="330.0" y="44" width="12" height="146.0" rx="2" style="fill:var(--raise);stroke:var(--rule);stroke-width:1"/><text x="576.0" y="36.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Bob</text><rect x="570.0" y="44" width="12" height="146.0" rx="2" style="fill:var(--raise);stroke:var(--rule);stroke-width:1"/><line x1="343.0" y1="74.0" x2="569.0" y2="74.0" marker-end="url(#c9f2a)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="432.0" y="52.0" width="48.0" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="456.0" y="65.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">A, R<tspan dy="4" style="font-size:10px">A</tspan><tspan dy="-4">​</tspan></text><text x="426.0" y="65.0" text-anchor="end" style="fill:var(--muted);font-size:11px">1</text><line x1="569.0" y1="122.0" x2="343.0" y2="122.0" marker-end="url(#c9f2a)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="406.8" y="100.0" width="98.4" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="456.0" y="113.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">R<tspan dy="4" style="font-size:10px">B</tspan><tspan dy="-4">​</tspan>, K<tspan dy="4" style="font-size:10px">A,B</tspan><tspan dy="-4">​</tspan>(R<tspan dy="4" style="font-size:10px">A</tspan><tspan dy="-4">​</tspan>)</text><text x="400.8" y="113.0" text-anchor="end" style="fill:var(--muted);font-size:11px">2</text><line x1="343.0" y1="170.0" x2="569.0" y2="170.0" marker-end="url(#c9f2a)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="421.2" y="148.0" width="69.6" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="456.0" y="161.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">K<tspan dy="4" style="font-size:10px">A,B</tspan><tspan dy="-4">​</tspan>(R<tspan dy="4" style="font-size:10px">B</tspan><tspan dy="-4">​</tspan>)</text><text x="415.2" y="161.0" text-anchor="end" style="fill:var(--muted);font-size:11px">3</text><text x="456.0" y="214.0" text-anchor="middle" style="fill:var(--body);font-size:13px">same checks, fewer messages,</text><text x="456.0" y="230.0" text-anchor="middle" style="fill:var(--bad);font-size:13px;font-weight:700">and now it can be broken</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">Authentication with a shared secret key K_A,B. Left: Alice names herself; Bob sends a fresh nonce R_B; Alice returns it encrypted with K_A,B, which only she (and Bob) could do, so Bob knows he is talking to Alice. Then the same in the other direction, so Alice knows she is talking to Bob. Right: packing the challenges into fewer messages looks equivalent, but Bob now encrypts a challenge chosen by whoever opened the session, which is exactly what the reflection attack below exploits.</figcaption></figure>

### The "optimized" protocol and the reflection attack

Five messages seems wasteful, so put Alice's nonce into her first message and let Bob answer both at once. Three messages, the same checks. And now **it's broken**:

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 250" role="img" aria-label="Chuck and Bob. Message 1 A, R_C; message 2 R_B and K_A,B of R_C; message 3 A, R_B in a second session; message 4 R_B2 and K_A,B of R_B; message 5 K_A,B of R_B back into the first session." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><defs><marker id="c9f3a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--ds)"/></marker><marker id="c9f3b" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--bad)"/></marker></defs><text x="80.0" y="17.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Chuck</text><text x="80.0" y="32.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">pretends to be Alice</text><rect x="74.0" y="40" width="12" height="202.0" rx="2" style="fill:var(--raise);stroke:var(--rule);stroke-width:1"/><text x="420.0" y="17.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Bob</text><text x="420.0" y="32.0" text-anchor="middle" style="fill:var(--muted);font-size:13px"></text><rect x="414.0" y="40" width="12" height="202.0" rx="2" style="fill:var(--raise);stroke:var(--rule);stroke-width:1"/><line x1="87.0" y1="66.0" x2="413.0" y2="66.0" marker-end="url(#c9f3b)" style="stroke:var(--bad);stroke-width:1.6;"/><rect x="226.0" y="44.0" width="48.0" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="250.0" y="57.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">A, R<tspan dy="4" style="font-size:10px">C</tspan><tspan dy="-4">​</tspan></text><text x="220.0" y="57.0" text-anchor="end" style="fill:var(--muted);font-size:11px">1</text><line x1="413.0" y1="100.0" x2="87.0" y2="100.0" marker-end="url(#c9f3b)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="200.8" y="78.0" width="98.4" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="250.0" y="91.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">R<tspan dy="4" style="font-size:10px">B</tspan><tspan dy="-4">​</tspan>, K<tspan dy="4" style="font-size:10px">A,B</tspan><tspan dy="-4">​</tspan>(R<tspan dy="4" style="font-size:10px">C</tspan><tspan dy="-4">​</tspan>)</text><text x="194.8" y="91.0" text-anchor="end" style="fill:var(--muted);font-size:11px">2</text><line x1="87.0" y1="146.0" x2="413.0" y2="146.0" marker-end="url(#c9f3b)" style="stroke:var(--bad);stroke-width:1.6;"/><rect x="226.0" y="124.0" width="48.0" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="250.0" y="137.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">A, R<tspan dy="4" style="font-size:10px">B</tspan><tspan dy="-4">​</tspan></text><text x="220.0" y="137.0" text-anchor="end" style="fill:var(--muted);font-size:11px">3</text><line x1="413.0" y1="180.0" x2="87.0" y2="180.0" marker-end="url(#c9f3b)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="197.2" y="158.0" width="105.6" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="250.0" y="171.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">R<tspan dy="4" style="font-size:10px">B2</tspan><tspan dy="-4">​</tspan>, K<tspan dy="4" style="font-size:10px">A,B</tspan><tspan dy="-4">​</tspan>(R<tspan dy="4" style="font-size:10px">B</tspan><tspan dy="-4">​</tspan>)</text><text x="191.2" y="171.0" text-anchor="end" style="fill:var(--muted);font-size:11px">4</text><line x1="87.0" y1="226.0" x2="413.0" y2="226.0" marker-end="url(#c9f3b)" style="stroke:var(--bad);stroke-width:1.6;"/><rect x="215.2" y="204.0" width="69.6" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="250.0" y="217.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">K<tspan dy="4" style="font-size:10px">A,B</tspan><tspan dy="-4">​</tspan>(R<tspan dy="4" style="font-size:10px">B</tspan><tspan dy="-4">​</tspan>)</text><text x="209.2" y="217.0" text-anchor="end" style="fill:var(--muted);font-size:11px">5</text><path d="M440,50 q8,0 8,8 L448,75.0 l6,4 l-6,4 L448,100 q0,8 -8,8" style="stroke:var(--muted);stroke-width:1.2;fill:none"/><text x="462.0" y="83.5" style="fill:var(--muted);font-size:13px">first session</text><path d="M440,130 q8,0 8,8 L448,155.0 l6,4 l-6,4 L448,180 q0,8 -8,8" style="stroke:var(--muted);stroke-width:1.2;fill:none"/><text x="462.0" y="163.5" style="fill:var(--muted);font-size:13px">second session</text><path d="M440,210 q8,0 8,8 L448,219.0 l6,4 l-6,4 L448,228 q0,8 -8,8" style="stroke:var(--muted);stroke-width:1.2;fill:none"/><text x="462.0" y="227.5" style="fill:var(--muted);font-size:13px">first session</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">The reflection attack on the “optimized” protocol. Chuck doesn’t know K_A,B. He opens a session as Alice (1), and Bob replies with his challenge R_B (2). Chuck opens a second session and sends R_B back as if it were his own challenge (3); Bob obligingly encrypts it (4). Chuck abandons the second session and uses Bob’s own answer to finish the first (5). Bob now believes he is talking to Alice. The fix is to make the two directions distinguishable, which the five-message version does by having the initiator prove itself first.</figcaption></figure>

Chuck never learns $K_{A,B}$. He gets **Bob to do the encryption for him**, by opening a second session and reflecting Bob's own challenge back at him. In the five-message protocol this doesn't work: Bob never encrypts anything until the other side has proven itself first. The general lesson: protocol shortcuts that look harmless often aren't, and both directions of a protocol must be distinguishable.

:::check Why does the five-message version resist the reflection?
In the five-message protocol, Chuck opens a session as Alice and receives $R_B$. Can he open a second session and get Bob to encrypt $R_B$ for him?
+++
No. In the second session Chuck again sends only "$A$," and Bob answers with a **new** challenge $R_{B2}$, encrypting nothing. Bob only encrypts the initiator's nonce (message 5) **after** the initiator has answered Bob's challenge (message 3), which Chuck can't do. There's no way to get $K_{A,B}(R_B)$ out of Bob.
:::

### Using a key distribution center (KDC)

Shared keys don't scale: $N$ parties need $N(N-1)/2$ pairwise keys. A **key distribution center** (KDC) shares **one** secret key with each party, $K_{A,KDC}$, $K_{B,KDC}$, …, so $N$ keys in total.

- Alice tells the KDC she wants to talk to Bob.
- The KDC generates a **fresh** shared key $K_{A,B}$ and sends it to Alice encrypted with $K_{A,KDC}$, and to Bob encrypted with $K_{B,KDC}$.

In practice it's better to use a **ticket**: the KDC sends **both** copies to Alice, and Alice passes Bob's copy, $K_{B,KDC}(K_{A,B})$, to Bob along with her request. Only Bob can open the ticket, so Alice can carry it without reading it, and the KDC never has to contact Bob.

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 236" role="img" aria-label="Alice sends A, B to the key distribution center; the center returns K_A,KDC of K_A,B and K_B,KDC of K_A,B; Alice sends A and the ticket K_B,KDC of K_A,B to Bob." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><defs><marker id="c9f4a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--ds)"/></marker></defs><text x="40.0" y="38.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Alice</text><rect x="34.0" y="46" width="12" height="144.0" rx="2" style="fill:var(--raise);stroke:var(--rule);stroke-width:1"/><text x="330.0" y="23.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Key distribution</text><text x="330.0" y="38.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">center</text><rect x="324.0" y="46" width="12" height="144.0" rx="2" style="fill:var(--raise);stroke:var(--rule);stroke-width:1"/><text x="560.0" y="38.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Bob</text><rect x="554.0" y="46" width="12" height="144.0" rx="2" style="fill:var(--raise);stroke:var(--rule);stroke-width:1"/><line x1="47.0" y1="76.0" x2="323.0" y2="76.0" marker-end="url(#c9f4a)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="164.6" y="54.0" width="40.8" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="185.0" y="67.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">A, B</text><text x="158.6" y="67.0" text-anchor="end" style="fill:var(--muted);font-size:11px">1</text><line x1="323.0" y1="120.0" x2="47.0" y2="120.0" marker-end="url(#c9f4a)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="85.4" y="98.0" width="199.2" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="185.0" y="111.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">K<tspan dy="4" style="font-size:10px">A,K​DC</tspan><tspan dy="-4">​</tspan>(K<tspan dy="4" style="font-size:10px">A,B</tspan><tspan dy="-4">​</tspan>), K<tspan dy="4" style="font-size:10px">B,K​DC</tspan><tspan dy="-4">​</tspan>(K<tspan dy="4" style="font-size:10px">A,B</tspan><tspan dy="-4">​</tspan>)</text><text x="79.4" y="111.0" text-anchor="end" style="fill:var(--muted);font-size:11px">2</text><line x1="47.0" y1="170.0" x2="553.0" y2="170.0" marker-end="url(#c9f4a)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="240.0" y="148.0" width="120.0" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="300.0" y="161.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">A, K<tspan dy="4" style="font-size:10px">B,K​DC</tspan><tspan dy="-4">​</tspan>(K<tspan dy="4" style="font-size:10px">A,B</tspan><tspan dy="-4">​</tspan>)</text><text x="234.0" y="161.0" text-anchor="end" style="fill:var(--muted);font-size:11px">3</text><text x="330.0" y="210.0" text-anchor="middle" style="fill:var(--body);font-size:13px">the ticket K<tspan dy="4" style="font-size:10px">B,K​DC</tspan><tspan dy="-4">​</tspan>(K<tspan dy="4" style="font-size:10px">A,B</tspan><tspan dy="-4">​</tspan>): only Bob can open it,</text><text x="330.0" y="226.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">and the center doesn’t have to reach Bob itself</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">A key distribution center (KDC) shares one long-term key with each party, so N parties need N keys instead of N(N−1)/2. Alice asks for a key to talk to Bob (1). The center makes a fresh session key K_A,B and returns it twice: once encrypted for Alice, once encrypted for Bob (2). Alice forwards Bob’s copy, the ticket, herself (3). Without the ticket, the center would have to send Bob his copy directly, and Bob might receive it before or after Alice’s first message.</figcaption></figure>

### Needham–Schroeder

For request–response messages, you want to be sure a received response belongs to the request you sent; otherwise an attacker can **replay** an old response. The general principle: **use nonces to relate request and response messages**. The Needham–Schroeder protocol puts nonces everywhere:

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 262" role="img" aria-label="Five messages. 1: Alice to center, R_A1, A, B. 2: center to Alice, K_A,KDC of R_A1, B, K_A,B and the ticket. 3: Alice to Bob, K_A,B of R_A2 and the ticket. 4: Bob to Alice, K_A,B of R_A2 minus 1 and R_B. 5: Alice to Bob, K_A,B of R_B minus 1." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><defs><marker id="c9f5a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--ds)"/></marker></defs><text x="40.0" y="38.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Alice</text><rect x="34.0" y="46" width="12" height="210.0" rx="2" style="fill:var(--raise);stroke:var(--rule);stroke-width:1"/><text x="430.0" y="23.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Key distribution</text><text x="430.0" y="38.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">center</text><rect x="424.0" y="46" width="12" height="210.0" rx="2" style="fill:var(--raise);stroke:var(--rule);stroke-width:1"/><text x="570.0" y="38.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Bob</text><rect x="564.0" y="46" width="12" height="210.0" rx="2" style="fill:var(--raise);stroke:var(--rule);stroke-width:1"/><line x1="47.0" y1="76.0" x2="423.0" y2="76.0" marker-end="url(#c9f5a)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="196.6" y="54.0" width="76.8" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="235.0" y="67.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">R<tspan dy="4" style="font-size:10px">A1</tspan><tspan dy="-4">​</tspan>, A, B</text><text x="190.6" y="67.0" text-anchor="end" style="fill:var(--muted);font-size:11px">1</text><line x1="423.0" y1="116.0" x2="47.0" y2="116.0" marker-end="url(#c9f5a)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="95.8" y="94.0" width="278.4" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="235.0" y="107.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">K<tspan dy="4" style="font-size:10px">A,K​DC</tspan><tspan dy="-4">​</tspan>(R<tspan dy="4" style="font-size:10px">A1</tspan><tspan dy="-4">​</tspan>, B, K<tspan dy="4" style="font-size:10px">A,B</tspan><tspan dy="-4">​</tspan>, K<tspan dy="4" style="font-size:10px">B,K​DC</tspan><tspan dy="-4">​</tspan>(A, K<tspan dy="4" style="font-size:10px">A,B</tspan><tspan dy="-4">​</tspan>))</text><text x="89.8" y="107.0" text-anchor="end" style="fill:var(--muted);font-size:11px">2</text><line x1="47.0" y1="160.0" x2="563.0" y2="160.0" marker-end="url(#c9f5a)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="205.4" y="138.0" width="199.2" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="305.0" y="151.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">K<tspan dy="4" style="font-size:10px">A,B</tspan><tspan dy="-4">​</tspan>(R<tspan dy="4" style="font-size:10px">A2</tspan><tspan dy="-4">​</tspan>), K<tspan dy="4" style="font-size:10px">B,K​DC</tspan><tspan dy="-4">​</tspan>(A, K<tspan dy="4" style="font-size:10px">A,B</tspan><tspan dy="-4">​</tspan>)</text><text x="199.4" y="151.0" text-anchor="end" style="fill:var(--muted);font-size:11px">3</text><line x1="563.0" y1="200.0" x2="47.0" y2="200.0" marker-end="url(#c9f5a)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="237.8" y="178.0" width="134.4" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="305.0" y="191.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">K<tspan dy="4" style="font-size:10px">A,B</tspan><tspan dy="-4">​</tspan>(R<tspan dy="4" style="font-size:10px">A2</tspan><tspan dy="-4">​</tspan> − 1, R<tspan dy="4" style="font-size:10px">B</tspan><tspan dy="-4">​</tspan>)</text><text x="231.8" y="191.0" text-anchor="end" style="fill:var(--muted);font-size:11px">4</text><line x1="47.0" y1="240.0" x2="563.0" y2="240.0" marker-end="url(#c9f5a)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="255.8" y="218.0" width="98.4" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="305.0" y="231.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">K<tspan dy="4" style="font-size:10px">A,B</tspan><tspan dy="-4">​</tspan>(R<tspan dy="4" style="font-size:10px">B</tspan><tspan dy="-4">​</tspan> − 1)</text><text x="249.8" y="231.0" text-anchor="end" style="fill:var(--muted);font-size:11px">5</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">The Needham–Schroeder protocol. Nonce R_A1 ties the center’s answer (2) to Alice’s request (1), so an old answer can’t be replayed at her; and message 2 names B, so Chuck can’t swap in a key for someone else. Alice then gives Bob the ticket plus a challenge R_A2 (3). Bob proves he could open the ticket by returning R_A2 − 1 and challenges her with R_B (4); Alice answers R_B − 1 (5). Its weakness: nothing in message 3 is fresh for Bob, so whoever learns an old K_A,B can replay last week’s ticket.</figcaption></figure>

What each piece does:

- $R_{A1}$ in message 1, returned in message 2: Alice knows the KDC's answer is fresh, not an old reply replayed at her.
- $B$ inside message 2: Alice knows the key is for Bob, so Chuck can't redirect the request to himself.
- $R_{A2}$ in message 3, returned as $R_{A2} - 1$ in message 4: Bob proves he could open the ticket, so he knows $K_{A,B}$.
- $R_B$ in message 4, returned as $R_B - 1$ in message 5: Alice proves she knows $K_{A,B}$ too.

The slides' questions: **what stops Alice from replaying last week's ticket? What could go wrong?** Nothing in message 3 is fresh **for Bob**. If Chuck ever learns an old $K_{A,B}$, he can replay the old message 3 and complete the protocol as Alice. Bob needs a nonce of his own in the ticket. The slides' fix: Alice first contacts Bob, who replies with $K_{B,KDC}(R_{B1})$; Alice includes that in her request to the KDC, and the KDC puts $R_{B1}$ **inside Bob's ticket**, $K_{B,KDC}(A, K_{A,B}, R_{B1})$. Now $R_{B1}$ ties Bob's first message to the ticket Alice brings back, and an old ticket won't contain it.

### Using public-key cryptography

Without a shared key or a KDC, but with each other's (certified) public keys:

1. Alice sends $PK_B(A, R_A)$: her name and a nonce, encrypted so only Bob can read it.
2. Bob generates a **session key** $K_{A,B}$ and sends $PK_A(R_A, R_B, K_{A,B})$. Returning $R_A$ proves he owns $SK_B$ (only he could decrypt message 1); his own $R_B$ challenges Alice.
3. Alice decrypts, and proves she is Alice by sending $K_{A,B}(R_B)$, encrypted with the new session key.

Why a session key at all, instead of using the public keys forever? Public-key operations are slow; a short-lived key limits how much ciphertext an attacker can collect; and if a session key leaks, only that session is exposed.

### Kerberos and TLS

The slides' summary: we now have all the parts. Challenge–response, nonces for freshness, a KDC so we don't need a key for every pair, and certificates so a public key can be trusted. Two widely used protocols put them together for opposite settings:

| | Kerberos | TLS |
|---|---|---|
| Setting | Inside **one organization**: everyone registered in advance | The **open internet**: the client has never met the server |
| Trusted third party | A server that is **online** and involved in every conversation | A CA that signed the server's certificate **months ago** and is **offline** during the exchange |
| Keys | **Symmetric** throughout | **Public key** to start, then symmetric for the traffic |
| Where you meet it | Signing into a Windows domain; Microsoft Active Directory | HTTPS: the padlock in your browser |

**Kerberos.** An authentication service (AS) and a ticket granting service (TGS):

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 320" role="img" aria-label="Seven messages among Alice, her workstation, the authentication service and the ticket granting service: login; A; the encrypted session key and TGS ticket; password prompt; password; the TGS ticket, B and an encrypted timestamp; and the session key K_A,B with a ticket for Bob naming A." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><defs><marker id="c9f6a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--ds)"/></marker></defs><text x="30.0" y="38.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Alice</text><rect x="24.0" y="46" width="12" height="268.0" rx="2" style="fill:var(--raise);stroke:var(--rule);stroke-width:1"/><text x="120.0" y="23.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Alice’s</text><text x="120.0" y="38.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">workstation</text><rect x="114.0" y="46" width="12" height="268.0" rx="2" style="fill:var(--raise);stroke:var(--rule);stroke-width:1"/><text x="455.0" y="23.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">AS</text><text x="455.0" y="38.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">authentication</text><rect x="449.0" y="46" width="12" height="268.0" rx="2" style="fill:var(--raise);stroke:var(--rule);stroke-width:1"/><text x="555.0" y="23.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">TGS</text><text x="555.0" y="38.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">grants tickets</text><rect x="549.0" y="46" width="12" height="268.0" rx="2" style="fill:var(--raise);stroke:var(--rule);stroke-width:1"/><line x1="37.0" y1="76.0" x2="113.0" y2="76.0" marker-end="url(#c9f6a)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="51.0" y="54.0" width="48.0" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="75.0" y="67.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">login</text><text x="45.0" y="67.0" text-anchor="end" style="fill:var(--muted);font-size:11px">1</text><line x1="127.0" y1="110.0" x2="448.0" y2="110.0" marker-end="url(#c9f6a)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="273.5" y="88.0" width="28.0" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="287.5" y="101.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">A</text><text x="267.5" y="101.0" text-anchor="end" style="fill:var(--muted);font-size:11px">2</text><line x1="448.0" y1="150.0" x2="127.0" y2="150.0" marker-end="url(#c9f6a)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="162.7" y="128.0" width="249.6" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="287.5" y="141.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">K<tspan dy="4" style="font-size:10px">A,AS</tspan><tspan dy="-4">​</tspan>(K<tspan dy="4" style="font-size:10px">A,TGS</tspan><tspan dy="-4">​</tspan>, K<tspan dy="4" style="font-size:10px">AS,TGS</tspan><tspan dy="-4">​</tspan>(A, K<tspan dy="4" style="font-size:10px">A,TGS</tspan><tspan dy="-4">​</tspan>))</text><text x="156.7" y="141.0" text-anchor="end" style="fill:var(--muted);font-size:11px">3</text><line x1="113.0" y1="184.0" x2="37.0" y2="184.0" marker-end="url(#c9f6a)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="36.6" y="162.0" width="76.8" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="75.0" y="175.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">password?</text><text x="30.6" y="175.0" text-anchor="end" style="fill:var(--muted);font-size:11px">4</text><line x1="37.0" y1="218.0" x2="113.0" y2="218.0" marker-end="url(#c9f6a)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="58.2" y="196.0" width="33.6" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="75.0" y="209.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">pwd</text><text x="52.2" y="209.0" text-anchor="end" style="fill:var(--muted);font-size:11px">5</text><line x1="127.0" y1="258.0" x2="548.0" y2="258.0" marker-end="url(#c9f6a)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="216.3" y="236.0" width="242.4" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="337.5" y="249.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">K<tspan dy="4" style="font-size:10px">AS,TGS</tspan><tspan dy="-4">​</tspan>(A, K<tspan dy="4" style="font-size:10px">A,TGS</tspan><tspan dy="-4">​</tspan>), B, K<tspan dy="4" style="font-size:10px">A,TGS</tspan><tspan dy="-4">​</tspan>(t)</text><text x="210.3" y="249.0" text-anchor="end" style="fill:var(--muted);font-size:11px">6</text><line x1="548.0" y1="298.0" x2="127.0" y2="298.0" marker-end="url(#c9f6a)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="216.3" y="276.0" width="242.4" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="337.5" y="289.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">K<tspan dy="4" style="font-size:10px">A,TGS</tspan><tspan dy="-4">​</tspan>(B, K<tspan dy="4" style="font-size:10px">A,B</tspan><tspan dy="-4">​</tspan>), K<tspan dy="4" style="font-size:10px">B,TGS</tspan><tspan dy="-4">​</tspan>(A, K<tspan dy="4" style="font-size:10px">A,B</tspan><tspan dy="-4">​</tspan>)</text><text x="210.3" y="289.0" text-anchor="end" style="fill:var(--muted);font-size:11px">7</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">Kerberos sign-on, as on the slides. The authentication service (AS) answers Alice’s login name with a ticket for the ticket granting service (TGS), all encrypted with a key derived from her password, K_A,AS (3). The workstation asks for the password (4, 5) only to decrypt that reply; the password never crosses the network. From then on, Alice asks the TGS for a session key with each server she wants (6, 7), sending the TGS ticket plus a timestamp t encrypted with K_A,TGS. The ticket for Bob must name Alice, K_B,TGS(A, K_A,B): the book prints B in that slot, which the slides flag as an error, since Bob needs to learn who is talking to him.</figcaption></figure>

- **1–2.** Alice types her login name; her workstation sends $A$ to the AS.
- **3.** The AS returns a ticket for the TGS, $K_{AS,TGS}(A, K_{A,TGS})$, with a session key $K_{A,TGS}$, all encrypted with a key $K_{A,AS}$ derived from Alice's password.
- **4–5.** To decrypt that, the workstation asks Alice for her password. She is now logged in. The AS is used once per login, which makes Kerberos a **single sign-on** system.
- **6–7.** When Alice wants to talk to Bob, the workstation sends the TGS ticket, the name $B$, and a timestamp $t$ under $K_{A,TGS}$; the TGS returns a session key $K_{A,B}$ for her and a ticket $K_{B,TGS}(A, K_{A,B})$ for Bob.

**The slides flag an error in the book here:** the book puts $B$ in the first slot of Bob's ticket, $K_{B,TGS}(B, K_{A,B})$. That's of little use to Bob: he already knows he is Bob. What he needs to learn from the ticket is **who** he'll be sharing $K_{A,B}$ with, so the ticket must name **$A$**.

Then Alice opens a secure channel with Bob:

| # | Message | What it achieves |
|---|---|---|
| 1 | Alice → Bob: $K_{B,TGS}(A, K_{A,B})$, $K_{A,B}(t)$ | Only Bob can open the ticket and then decrypt the timestamp; the ticket proves he's talking to Alice |
| 2 | Bob → Alice: $K_{A,B}(t + 1)$ | Bob proves his identity by bumping the timestamp and encrypting it with the session key |

Both now use $K_{A,B}$. Kerberos uses **timestamps** (and ticket lifetimes) where Needham–Schroeder used nonces, which is how it stops old tickets from being replayed.

**TLS (Transport Layer Security).** Putting it all together for the open internet:

- The server proves who it is with a **certificate signed by a CA**. No shared secret is needed beforehand.
- Both sides run **Diffie–Hellman** to agree on a session key over the open network.
- The server **signs its Diffie–Hellman value with its certified key**: authentication and confidentiality in one step. This is the "Diffie–Hellman plus a signature" from above, and it's what stops the man in the middle.
- Each side adds a **fresh random value** (nonce), so an old handshake can't be replayed.
- The traffic itself uses **symmetric** encryption, since public keys are far too slow for bulk data.
- The session key is **thrown away** when the connection closes: one key, one conversation.
- **No KDC** in the path: the CA signed the certificate months ago and is offline during the handshake.

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 280" role="img" aria-label="Client and server. m1: client Diffie-Hellman value, nonce R_C and group G. m2: server Diffie-Hellman value and nonce R_S. m3: server certificate encrypted with SK*. Then data encrypted with SK**. SK* is derived from the hash of m1 and m2 and the shared secret; SK** from the hash of m1, m2 and m3 and the shared secret." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><defs><marker id="c9f7a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--ds)"/></marker></defs><text x="70.0" y="25.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Client</text><text x="70.0" y="40.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">picks x</text><rect x="64.0" y="48" width="12" height="198.0" rx="2" style="fill:var(--raise);stroke:var(--rule);stroke-width:1"/><text x="530.0" y="25.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Server</text><text x="530.0" y="40.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">picks y; key pair certified</text><rect x="524.0" y="48" width="12" height="198.0" rx="2" style="fill:var(--raise);stroke:var(--rule);stroke-width:1"/><line x1="77.0" y1="86.0" x2="523.0" y2="86.0" marker-end="url(#c9f7a)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="196.8" y="64.0" width="206.4" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="300.0" y="77.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">m1: PK<tspan dy="4" style="font-size:10px">C</tspan><tspan dy="-4">​</tspan><tspan dy="-5" style="font-size:10px">D​H</tspan><tspan dy="5">​</tspan> = g<tspan dy="-5" style="font-size:10px">x</tspan><tspan dy="5">​</tspan> mod p, R<tspan dy="4" style="font-size:10px">C</tspan><tspan dy="-4">​</tspan>, G</text><line x1="523.0" y1="130.0" x2="77.0" y2="130.0" marker-end="url(#c9f7a)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="207.6" y="108.0" width="184.8" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="300.0" y="121.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">m2: PK<tspan dy="4" style="font-size:10px">S</tspan><tspan dy="-4">​</tspan><tspan dy="-5" style="font-size:10px">D​H</tspan><tspan dy="5">​</tspan> = g<tspan dy="-5" style="font-size:10px">y</tspan><tspan dy="5">​</tspan> mod p, R<tspan dy="4" style="font-size:10px">S</tspan><tspan dy="-4">​</tspan></text><line x1="523.0" y1="186.0" x2="77.0" y2="186.0" marker-end="url(#c9f7a)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="186.0" y="164.0" width="228.0" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="300.0" y="177.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">m3: SK*<tspan dy="4" style="font-size:10px">C,S</tspan><tspan dy="-4">​</tspan>(server certificate)</text><line x1="77.0" y1="230.0" x2="523.0" y2="230.0" marker-end="url(#c9f7a)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="247.2" y="208.0" width="105.6" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="300.0" y="221.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">SK**<tspan dy="4" style="font-size:10px">C,S</tspan><tspan dy="-4">​</tspan>(data)</text><text x="300.0" y="152.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">both compute g<tspan dy="-5" style="font-size:10px">xy</tspan><tspan dy="5">​</tspan> mod p, then the two session keys</text><text x="160.0" y="268.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">SK* = f(H(m1 | m2), g<tspan dy="-5" style="font-size:10px">xy</tspan><tspan dy="5">​</tspan>)</text><text x="430.0" y="268.0" text-anchor="middle" style="fill:var(--ink);font-size:12.5px;font-family:var(--f-mono)">SK** = f(H(m1 | m2 | m3), g<tspan dy="-5" style="font-size:10px">xy</tspan><tspan dy="5">​</tspan>)</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">The TLS handshake as the slides draw it (TLS 1.3 in outline). G names the group: which p and g to use. Each side sends its Diffie–Hellman value and a fresh nonce (m1, m2), so both can compute g^xy mod p; the nonces mean an old handshake can’t be replayed. The server then sends its certificate, signed by a certification authority, already encrypted under the first derived key SK* (m3); the slides add that the server signs its Diffie–Hellman value with its certified key, which is what stops a man in the middle. Data then flows under SK**, which also hashes in m3. When the connection closes, the keys are thrown away.</figcaption></figure>

:::check The slides' two TLS questions
(a) Where is Diffie–Hellman in the figure? (b) Why does TLS derive two keys, $SK^*$ and $SK^{**}$, instead of using $g^{xy} \bmod p$ directly?
+++
(a) $m_1$ carries the client's Diffie–Hellman value $g^x \bmod p$, and $m_2$ carries the server's $g^y \bmod p$; both sides compute the shared secret $g^{xy} \bmod p$ ($SK^{DH}_{C,S}$).

(b) One reasonable answer: each derived key **hashes in the handshake messages**. $SK^*$ depends on $H(m_1 \mid m_2)$, so it's tied to this handshake's nonces and parameters: fresh every time, and a tampered $m_1$ or $m_2$ gives the two sides different keys. It protects the handshake itself, including the server's certificate in $m_3$. $SK^{**}$ also hashes in $m_3$, so the key protecting the data is bound to the server's certificate as well; and using separate keys for the handshake and for the traffic means one never leaks anything about the other.
:::

## Trust in distributed systems

### What trust means

**Trust** is the assurance that one entity holds that another will perform particular actions according to a specific expectation.

The slides' twist: once the expectations are made **explicit**, do we still need to talk about trust? Take a Byzantine fault-tolerant process group of size $n$ (Chapter 8):

- **Specification:** the group tolerates at most $k \le (n-1)/3$ processes going rogue.
- **Realization:** Practical Byzantine Fault Tolerance (PBFT), for example.
- If **more** than $k$ processes fail, all bets are off. So it isn't about trust; it's about **meeting specifications**.

If a group often fails to meet its specification, you may start to doubt its *reliability*, but that's something else than (dis)trusting it.

### What the specification can't cover

A rule like $k \le (n-1)/3$ rests on two facts **the protocol itself can't verify**:

- **who the $n$ members are**: that they really are $n$ independent parties;
- **what each member sees**: the real network, not a compromised version of it.

Two attacks go after exactly these.

**Sybil attack:** one entity creates **many identities**. A group of 7 tolerates 2 rogue members ($k \le 6/3 = 2$). One adversary who registers 3 identities holds 3 of the 7. No key was broken, no machine compromised, no message forged; it just joined more times. **The specification wasn't violated; it never applied**: the group believed it had 7 independent members, and it had 5.

**Eclipse attack:** use those identities to control **what a single node sees**. Fill a victim's list of peers with colluders, and it is cut off from every honest node. The slides' example is the hub attack from <a href="#ds.sec.ds-ch5b.notes" data-focus="t-malicious-nodes-the-hub-attack">Chapter 5b</a>: in a gossip-based service, when peers exchange links to other peers, a colluding node returns links only to other colluders, until the victim knows only colluders. **Sybil buys the identities; eclipse spends them on a target.** The general solution on the slides: a centralized certification authority that vouches for identities.

So identity and visibility are now the things you must trust. Who vouches for them?

:::check Count the Sybils
A Byzantine fault-tolerant group has $n = 10$ members. (a) How many rogue members can it tolerate? (b) An attacker controls one real member and registers more identities. How many extra identities make the group's guarantee meaningless?
+++
(a) $k \le (10 - 1)/3 = 3$, so 3. (b) The attacker needs more than 3 of the members, so 4 identities in total: 3 extra on top of the member it already controls. (If joining adds the new identities to $n$, recompute: with $n = 13$ the group tolerates 4, so the attacker needs 5 of them.) Either way, nothing in the protocol notices.
:::

### Trusting a system: blockchains

Blockchains address both problems for **permissionless** systems, where anyone may join:

- **Integrity:** a blockchain is an **append-only** chain of blocks, each containing the hash of the previous one. Changing block $B_k$ changes its hash, which is stored in $B_{k+1}$, so $B_{k+1}$ would have to change, which changes its hash, stored in $B_{k+2}$, and so on. No change goes unnoticed.
- **Identity:** make **creating an identity cost something**. **Proof of work:** validators run a computational race, which takes considerable computing resources. **Proof of stake:** pick a validator according to how many tokens it owns, which means risking the loss of those tokens. A Sybil attacker now pays for every identity.

### Preventing Sybil attacks with decentralized accounting

A third approach, without a central authority or a costly race: **decentralized accounting**. The setting: $P$ has one unit of work to give away; $\text{choice}(P)$ is the set of nodes asking $P$ to work for them, and $P$ picks one.

Only two things move the books:

- **Contribution:** $Q$ performs work for others, so $\text{cap}(Q)$ rises.
- **Consumption:** $P$ performs work for $Q$, so $\text{cap}(Q)$ falls.

$$\text{cap}(Q) = \max\{\,Q\text{'s contribution reaching } P - Q\text{'s consumption from } P,\ 0\,\}$$

Contribution flows **transitively**: $Q$ never has to have worked for $P$ directly, as long as $P$ can see the work. It forms a loop: $Q$ contributes, so $\text{cap}(Q)$ rises, so $P$ picks $Q$, so $P$ works for $Q$, so $\text{cap}(Q)$ falls, so $Q$ contributes again. $\text{cap}(Q)$ is a **balance**, not a score: it's spent when used, and none of it comes from anyone's claim about themselves, only from work $P$ can see.

**Why Sybils don't help:** all of $Q$'s identities draw on **one shared balance**. If $Q$ creates Sybils $Q_1, \ldots, Q_n$, their joint balance $T\text{cap}(Q)$ is the sum of the individual balances.

- Work between Sybils is a wash: $Q_1$ works for $Q_2$, so $Q_1$ goes up 1, $Q_2$ goes down 1, and the total is unchanged.
- Only honest work grows the total, and only work $P$ can see (work for a node $P$ has never heard of adds nothing from $P$'s point of view).
- Every unit $P$ hands over is spent: $P$ gives $Q_1$ one unit, and $T\text{cap}(Q)$ drops by 1.

So $P$ gives away **at most $T\text{cap}(Q)$ units in total**, however many identities $Q$ invents; at 0, $P$ looks elsewhere. $Q$ can only "attack" if it already did real work for honest nodes, at which point it isn't an attack, it's getting paid.

:::example A shared balance
$P$ can see that $Q$ has contributed 6 units of work to honest nodes, and $P$ has already done 2 units for $Q$. $Q$ now creates Sybils $Q_1$ and $Q_2$ and has them do 10 units of work for each other. How many more units will $P$ give to $Q$, $Q_1$ and $Q_2$ combined?
+++
$\text{cap}(Q) = \max\{6 - 2, 0\} = 4$. The 10 units between $Q_1$ and $Q_2$ are a wash: each unit raises one balance and lowers the other, so the joint balance stays 4. $P$ gives at most **4** more units to the three of them together.
:::

### Do we still need trust?

The slides' answer: **no mechanism removes trust; each one moves it somewhere else and puts a price on abusing it.**

- **Certification authority:** trust one party, completely.
- **Proof of work / proof of stake:** trust that the cost is high enough.
- **Decentralized accounting:** trust no party in particular, but rely on signed records, on enough of the graph reaching you, and on your own first-hand books.

None of them makes lying impossible. Accounting makes it **pointless**: a liar's payoff is capped by the real work it actually did. Security that needs nobody to lie is brittle; security where lying doesn't pay is what you can ship. **You never eliminate trust; you choose where to put it, and what it costs to abuse.**

### Secure naming

One of the module objectives: explain why a compromised **name service** undermines everything above it. Every protocol on this page starts from a name: Alice wants to talk to "Bob," a browser wants "bank.example." If an attacker controls the answer to "where is bank.example?", the client connects to the attacker, and every protocol above runs correctly with the wrong party. Authentication then depends on what the certificate says, which is why TLS checks that the certificate's name matches the name the user asked for.

Two defenses from <a href="#ds.sec.ds-ch6.notes" data-focus="t-secure-flat-naming">Chapter 6</a>:

- **Signed name records**, as in DNSSEC: each zone's records are signed, and each zone's key is vouched for by its parent, up to a trusted root key. A forged answer fails verification. You still trust the root.
- **Self-certifying names:** the name contains (a hash of) the owner's public key, so the client checks the key against the name itself, with no third party. The price: names are no longer human-friendly.

## Authorization

### Access control: the general model

**Authorization** makes sure that authenticated entities only access the resources they're allowed to. The general model: a **subject** sends a request for an operation; a **reference monitor** checks it and passes on only authorized requests to the **object**. The reference monitor must be **tamperproof**, so it is generally implemented under full control of the operating system, or on a secure server.

That's the answer to "where does enforcement belong?": at a point every request has to pass through and the requester can't bypass or modify. In a distributed design, that's the server that holds the object, not the client.

The slides list what a server protects its objects against: **invalid operations**, **unauthorized access**, and **unauthorized invokers**.

### Access control policies

Four ways to decide who gets access:

- **Mandatory access control:** a **central administration** defines who gets access to what.
- **Discretionary access control:** the **owner** of an object can change its access rights, including who may access it.
- **Role-based access control (RBAC):** users aren't authorized by identity but by the **role** they have in the organization (student, instructor, admin).
- **Attribute-based access control (ABAC):** attributes of the user and of the object are considered when deciding on a specific access rule.

### The access control matrix: lists and capabilities

In theory, build a matrix where $M[s, o]$ is the set of rights subject $s$ has on object $o$. In practice the matrix is huge and mostly empty, so it's stored in pieces:

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 236" role="img" aria-label="Top: a client sends request r as subject s; the server checks its access control list. Bottom: a client sends a request on object o together with capability C; the server checks that C is genuine and contains r." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><defs><marker id="c9f9a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--ds)"/></marker></defs><text x="300.0" y="24.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Access control list</text><rect x="20.0" y="36.0" width="200.0" height="70.0" rx="6" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="120.0" y="58.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">client</text><text x="120.0" y="75.5" text-anchor="middle" style="fill:var(--muted);font-size:13px">request r</text><text x="120.0" y="92.5" text-anchor="middle" style="fill:var(--muted);font-size:13px">as subject s</text><line x1="222.0" y1="71.0" x2="352.0" y2="71.0" marker-end="url(#c9f9a)" style="stroke:var(--ds);stroke-width:1.8;"/><text x="287.0" y="64.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">(s, r)</text><rect x="356.0" y="36.0" width="224.0" height="70.0" rx="6" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="468.0" y="58.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">server</text><text x="468.0" y="75.5" text-anchor="middle" style="fill:var(--muted);font-size:13px">if s is in the list and</text><text x="468.0" y="92.5" text-anchor="middle" style="fill:var(--muted);font-size:13px">r is in its entry: grant</text><text x="300.0" y="144.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Capability</text><rect x="20.0" y="156.0" width="200.0" height="70.0" rx="6" style="fill:var(--surface);stroke:var(--rule);stroke-width:1.2"/><text x="120.0" y="178.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">client</text><text x="120.0" y="195.5" text-anchor="middle" style="fill:var(--muted);font-size:13px">request r</text><text x="120.0" y="212.5" text-anchor="middle" style="fill:var(--muted);font-size:13px">on object o, passing C</text><line x1="222.0" y1="191.0" x2="352.0" y2="191.0" marker-end="url(#c9f9a)" style="stroke:var(--ds);stroke-width:1.8;"/><text x="287.0" y="184.0" text-anchor="middle" style="fill:var(--ds-ink);font-size:12.5px;font-family:var(--f-mono);font-weight:700">(o, r) + C</text><rect x="356.0" y="156.0" width="224.0" height="70.0" rx="6" style="fill:var(--ds-soft);stroke:var(--ds);stroke-width:1.4"/><text x="468.0" y="178.5" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">server</text><text x="468.0" y="195.5" text-anchor="middle" style="fill:var(--muted);font-size:13px">if the client holds C and</text><text x="468.0" y="212.5" text-anchor="middle" style="fill:var(--muted);font-size:13px">r appears in C: grant</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">The access control matrix M[s, o] (rights of subject s on object o) is too big and sparse to store, so it is stored by column or by row. An access control list is a column: kept with the object, it lists who may do what, and the server checks the requester against it. A capability is a row entry: an unforgeable token the subject carries, naming an object and rights, and the server only checks the token.</figcaption></figure>

| | Access control list (ACL) | Capability |
|---|---|---|
| What it is | A column of the matrix: who may do what to **this object** | An entry of a row: an unforgeable token saying the holder may do these things to **that object** |
| Kept by | The server, with the object | The client |
| Request | $(s, r)$: "I am $s$, I want to do $r$" | $(o, r)$ plus the capability $C$ |
| Server checks | $s$ appears in the list and $r$ is in its entry | The client owns $C$ and $r$ appears in $C$ |
| Revoking one user | Easy: edit the list | Hard: the token is out in the world (use expiry, or an indirection) |
| Delegating | The owner edits the list | Hand over (a restricted copy of) the capability |

### Attribute-based access control

ABAC rules can draw on five classes of attributes:

- **User attributes:** name, date of birth, current roles, department, qualifications, contract status. They may depend on the role (teacher or student).
- **Object attributes:** creator, last-modified time, version, file type, size, and information about the content.
- **Environmental attributes:** the current state of the system, such as date and time, workload, maintenance status.
- **Connection attributes:** the current session, such as IP address, session duration, bandwidth and latency, the type and strength of security used.
- **Administrative attributes:** global policies, such as minimum security settings and maximum session durations.

Example rule: "staff may read records of their own department, during working hours, over an encrypted connection."

### Delegation and security proxies

Alice's mail provider stores her mailbox and makes her log in to read it. Alice wants her **own local mail client** to read her mail. How does she let the client act on her behalf? Handing it her credentials is a bad idea: why should the application, or the machine it runs on, be trusted with **all** her rights?

The answer is a **security proxy**: a certificate that delegates a limited set of rights $R$.

- Alice creates a certificate $[R, PK_\text{proxy}]_A$: the rights $R$ and the public part of a new key pair, signed by Alice. She passes it to Bob together with the secret part, $SK_\text{proxy}$, sent encrypted.
- When Bob wants to use the rights, he presents the certificate to the server.
- The server challenges Bob to prove he knows $SK_\text{proxy}$ (it sends $PK_\text{proxy}(N)$ and expects $N$ back).
- Bob does, which proves Alice delegated $R$ to him.

### OAuth

**OAuth** (Open Authorization) is how delegation is done on the web today. Four roles:

- **Resource owner:** typically an end user (Alice).
- **Client:** an application that should act on behalf of the resource owner (her mail client).
- **Resource server:** the interface through which the resource is normally accessed (her mailbox).
- **Authorization server:** hands out credentials to a client on behalf of a resource owner.

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 368" role="img" aria-label="Seven steps among the mail client, Alice’s browser, the authorization server and the resource server, as described in the caption." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><defs><marker id="c9f8a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L10,5 L0,9 Z" style="fill:var(--ds)"/></marker></defs><text x="60.0" y="25.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Mail client</text><text x="60.0" y="40.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">registered, has id cid</text><rect x="54.0" y="48" width="12" height="288.0" rx="2" style="fill:var(--raise);stroke:var(--rule);stroke-width:1"/><text x="210.0" y="25.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Alice</text><text x="210.0" y="40.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">her browser</text><rect x="204.0" y="48" width="12" height="288.0" rx="2" style="fill:var(--raise);stroke:var(--rule);stroke-width:1"/><text x="380.0" y="25.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Authorization</text><text x="380.0" y="40.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">server</text><rect x="374.0" y="48" width="12" height="288.0" rx="2" style="fill:var(--raise);stroke:var(--rule);stroke-width:1"/><text x="545.0" y="25.0" text-anchor="middle" style="fill:var(--ink);font-size:13px;font-weight:700">Resource server</text><text x="545.0" y="40.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">her mailbox</text><rect x="539.0" y="48" width="12" height="288.0" rx="2" style="fill:var(--raise);stroke:var(--rule);stroke-width:1"/><line x1="203.0" y1="80.0" x2="67.0" y2="80.0" marker-end="url(#c9f8a)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="57.0" y="58.0" width="156.0" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="135.0" y="71.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">act for me, rights R</text><text x="51.0" y="71.0" text-anchor="end" style="fill:var(--muted);font-size:11px">1</text><line x1="67.0" y1="120.0" x2="373.0" y2="120.0" marker-end="url(#c9f8a)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="163.6" y="98.0" width="112.8" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="220.0" y="111.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">[cid, R, H(S)]</text><text x="157.6" y="111.0" text-anchor="end" style="fill:var(--muted);font-size:11px">2</text><line x1="217.0" y1="160.0" x2="373.0" y2="160.0" marker-end="url(#c9f8a)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="220.6" y="138.0" width="148.8" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="295.0" y="151.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">logs in, confirms R</text><text x="214.6" y="151.0" text-anchor="end" style="fill:var(--muted);font-size:11px">3</text><line x1="373.0" y1="200.0" x2="67.0" y2="200.0" marker-end="url(#c9f8a)" style="stroke:var(--ds);stroke-width:1.6;"/><rect x="134.8" y="178.0" width="170.4" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="220.0" y="191.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">AC: authorization code</text><text x="128.8" y="191.0" text-anchor="end" style="fill:var(--muted);font-size:11px">4</text><line x1="67.0" y1="240.0" x2="373.0" y2="240.0" marker-end="url(#c9f8a)" style="stroke:var(--ds);stroke-width:1.6; stroke-dasharray:5 3;"/><rect x="170.8" y="218.0" width="98.4" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="220.0" y="231.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">[cid, AC, S]</text><text x="164.8" y="231.0" text-anchor="end" style="fill:var(--muted);font-size:11px">5</text><line x1="373.0" y1="280.0" x2="67.0" y2="280.0" marker-end="url(#c9f8a)" style="stroke:var(--ds);stroke-width:1.6; stroke-dasharray:5 3;"/><rect x="156.4" y="258.0" width="127.2" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="220.0" y="271.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">AT: access token</text><text x="150.4" y="271.0" text-anchor="end" style="fill:var(--muted);font-size:11px">6</text><line x1="67.0" y1="320.0" x2="538.0" y2="320.0" marker-end="url(#c9f8a)" style="stroke:var(--ds);stroke-width:1.6; stroke-dasharray:5 3;"/><rect x="217.3" y="298.0" width="170.4" height="18" rx="3" style="fill:var(--surface);stroke:var(--rule);stroke-width:1"/><text x="302.5" y="311.0" text-anchor="middle" style="fill:var(--ink);font-size:12px;font-family:var(--f-mono)">presents AT, gets mail</text><text x="211.3" y="311.0" text-anchor="end" style="fill:var(--muted);font-size:11px">7</text><circle cx="210" cy="120" r="5" style="fill:var(--ink)"/><circle cx="210" cy="200" r="5" style="fill:var(--ink)"/><text x="300.0" y="358.0" text-anchor="middle" style="fill:var(--muted);font-size:13px">dot: passes through Alice’s browser · dashed: client and servers directly, never via the browser</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">The slides’ OAuth flow: delegating Alice’s rights to her mail client without giving it her password. The client picks a secret S and sends only its hash H(S) along with its id and the requested rights (2). Alice logs in at the authorization server herself and confirms (3). The authorization code AC comes back through her browser (4), but AC alone is useless: the client must present it together with S (5), and the server checks H(S) against step 2 before issuing the access token AT (6). S and AT never pass through the browser, and the resource server only ever sees AT (7).</figcaption></figure>

The two things to notice: **Alice's password goes only to the authorization server**, never to the client. And the authorization code passes through the browser, but on its own it's useless; the client must also present the secret $S$, which never goes through the browser, before it gets the access token. (This "secret plus hash" step is what the OAuth standard calls proof key for code exchange.)

## Monitoring

### Why prevention isn't enough

Everything so far is **prevention**: encryption, authentication, authorization. All of it assumes the policy is right and that nobody got through. But keys leak, credentials get phished, software grants more than it meant to, and an insider doing exactly what they're permitted to do breaks no rule at all. So you also need to answer, afterwards: **what actually happened?**

The mechanism is **monitoring and auditing**, continuously tracing access to resources:

- **Audit logging:** record every access: who, what, when, from where, allowed or denied.
- **Log aggregation**, in a SIEM system: pull the logs from every machine into one place to search across them and raise alerts.
- **Firewalls:** block traffic at the boundary.
- **Intrusion detection:** look for known attack patterns, or for anomalies.

**Log integrity:** the log has to be **append-only** and **shipped off the machine immediately**, because an intruder's first move is to edit it.

In practice: on premises, Linux `auditd`, the Windows Event Log and database audit features for logging, with Splunk or Elastic for analysis; in the cloud, AWS CloudTrail, Google Cloud Audit Logs and Microsoft Entra ID logs, with Microsoft Sentinel, Google Security Operations or AWS Security Hub for analysis.

### Firewalls

A firewall keeps anything nasty from coming in, and also stops unwanted traffic from going out. Three types:

- **Packet-filtering gateway:** works as a router and filters packets on their source and destination addresses.
- **Application-level gateway:** inspects the **content** of incoming and outgoing messages (a gateway that filters spam email).
- **Proxy gateway:** a front end to an application, filtering the way an application-level gateway does (a web proxy).

### Intrusion detection

Two flavors:

- **Signature-based:** match traffic against patterns of **known** intrusions. Hard when an attack spans a series of packets, and blind to new attacks.
- **Anomaly-based:** model typical behavior, then flag behavior that isn't typical. It can catch new attacks; it relies heavily on modern AI techniques, and it raises more false alarms.

A detector's quality is measured with its true and false positives and negatives (TP, TN, FP, FN). Maximize both:

$$\text{accuracy} = \frac{TP + TN}{TP + TN + FP + FN} \qquad \text{precision} = \frac{TP}{TP + FP}$$

Accuracy: what fraction of all verdicts were right. Precision: of the alarms raised, what fraction were real attacks.

:::example Scoring a detector
Over a day, a detector sees 1,000 connections. 100 are attacks: it flags 90 of them and misses 10. Of the 900 normal ones, it wrongly flags 20. Accuracy and precision?
+++
$TP = 90$, $FN = 10$, $FP = 20$, $TN = 880$. Accuracy $= (90 + 880)/1000 = 0.97$. Precision $= 90/(90 + 20) = 90/110 \approx 0.818$. High accuracy can hide a lot of false alarms when attacks are rare: about 1 alarm in 5 is wrong here.
:::

## Slides vs book: what to prioritize

| On the slides (study first) | Book only, or only briefly mentioned |
|---|---|
| Confidentiality, integrity, availability; the four mechanisms; the five design principles; end-to-end security; privacy and the GDPR | The trusted computing base, layering, focus of control; the older "interception, interruption, modification, fabrication" threat list |
| $PK$/$SK$ notation, signatures with hashes, homomorphic encryption, Diffie–Hellman and its man in the middle, signed key distribution | The internals of specific ciphers and hash functions |
| Challenge–response, the reflection attack, KDC with tickets, Needham–Schroeder and the $R_{B1}$ fix, public-key authentication, Kerberos (and the ticket errata), TLS | |
| Trust as meeting specifications, Sybil and eclipse attacks, blockchains, decentralized accounting | Secure naming (in the objectives through Chapter 6, not on these slides) |
| Reference monitor, the four policies, ACL vs capability, ABAC attributes, security proxy, OAuth | Revocation details |
| Audit logs and their integrity, firewalls, signature vs anomaly detection, accuracy and precision | |

## What to be able to do by the final

| Skill | Where on this page |
|---|---|
| Name the three threats and four mechanisms; apply the five design principles | "Introduction to security" |
| Say which key to use for confidentiality and for authentication; sign and verify with a hash | "Cryptography" |
| Compute a small Diffie–Hellman key; draw the man in the middle; say how a signature fixes it | "Key management: Diffie–Hellman" and the next two sections |
| Trace challenge–response; find the reflection attack in the "optimized" protocol | "Using a shared secret key" and "The reflection attack" |
| Explain a KDC ticket and each nonce in Needham–Schroeder, and the replay weakness | "Using a key distribution center", "Needham–Schroeder" |
| Walk through Kerberos (and say why the ticket names $A$) and the TLS handshake | "Kerberos and TLS" |
| Explain Sybil and eclipse attacks against $k \le (n-1)/3$; compute a decentralized-accounting balance | "Trust in distributed systems" |
| Explain why a compromised name service breaks authentication | "Secure naming" |
| Compare ACLs and capabilities; place the reference monitor; describe a security proxy and the OAuth flow | "Authorization" |
| Compute accuracy and precision for an intrusion detector | "Intrusion detection" |

:::sheet
**Protects:** confidentiality (disclosure) · integrity (modification) · availability (denial of use). **Mechanisms:** encryption · authentication · authorization · monitoring/auditing. **Principles:** fail-safe defaults · open design (no obscurity) · separation of privilege · least privilege · least common mechanism. End-to-end = in the application. Privacy (person, invaded) ≠ confidentiality (data, breached). GDPR: purpose, TTL deletion, person-id access, audit trail, access control, encryption.

**Crypto:** $C = E_K(P)$, $P = D_K(C)$. Symmetric $D_K = E_K$ ($K_{A,B}$); asymmetric $PK_X$, $SK_X$. Confidential $PK_\text{receiver}(m)$; authenticated $SK_\text{sender}(m)$. Homomorphic $E(x) \star E(y) = E(x \star y)$. Hash: fixed length. Signature: send $[m, SK_A(H(m))]$; check $H(m) = PK_A(\text{sig})$. **Diffie–Hellman:** public $p, g$; send $g^x$, $g^y \bmod p$; key $g^{xy} \bmod p$. Confidentiality only; man in the middle → sign DH values with a CA-certified key. Public keys distributed as CA-signed certificates.

**Authentication:** knows / has / is / does. Needs integrity. **Challenge–response:** $A$; $R_B$; $K_{A,B}(R_B)$; $R_A$; $K_{A,B}(R_A)$. **"Optimized"** $A,R_A$; $R_B, K_{A,B}(R_A)$; $K_{A,B}(R_B)$ → **reflection**: second session gets Bob to encrypt his own $R_B$. **KDC:** $N$ keys; $K_{A,KDC}(K_{A,B})$, ticket $K_{B,KDC}(K_{A,B})$ via Alice. **Needham–Schroeder:** $R_{A1}, A, B$ → $K_{A,KDC}(R_{A1}, B, K_{A,B}, K_{B,KDC}(A, K_{A,B}))$ → $K_{A,B}(R_{A2})$ + ticket → $K_{A,B}(R_{A2}-1, R_B)$ → $K_{A,B}(R_B - 1)$. Weakness: old ticket replay; fix: Bob's $K_{B,KDC}(R_{B1})$ goes into the ticket. **Public key:** $PK_B(A, R_A)$ → $PK_A(R_A, R_B, K_{A,B})$ → $K_{A,B}(R_B)$. **Kerberos** (one org, online server, symmetric, single sign-on): AS gives $K_{A,AS}(K_{A,TGS}, K_{AS,TGS}(A, K_{A,TGS}))$; TGS gives $K_{A,TGS}(B, K_{A,B}), K_{B,TGS}(A, K_{A,B})$ (ticket names $A$; book wrongly $B$); to Bob: ticket + $K_{A,B}(t)$ → $K_{A,B}(t+1)$. **TLS** (internet, offline CA, public then symmetric): $m_1$ $g^x$, $R_C$, $G$; $m_2$ $g^y$, $R_S$; $m_3$ $SK^*$(certificate); data $SK^{**}$; $SK^* = f(H(m_1|m_2), g^{xy})$, $SK^{**} = f(H(m_1|m_2|m_3), g^{xy})$; server signs its DH value; keys discarded at close.

**Trust:** assurance of expected behavior; with explicit specs it's meeting specs ($k \le (n-1)/3$). Spec can't verify who the $n$ are or what they see. **Sybil:** many identities (7 tolerates 2; 3 fake = spec never applied). **Eclipse:** surround a victim with colluders (hub attack). Fix: central CA. **Blockchain:** hash chain = integrity; proof of work / stake = identities cost. **Decentralized accounting:** $\text{cap}(Q) = \max\{\text{contribution seen} - \text{consumption}, 0\}$; Sybils share one balance; inter-Sybil work is a wash. Trust is moved and priced, never removed. Name service compromised → every protocol talks to the wrong party; signed records, self-certifying names.

**Authorization:** reference monitor, tamperproof (OS or secure server). Mandatory (central) · discretionary (owner) · role-based · attribute-based (user, object, environment, connection, administrative). Matrix $M[s,o]$ → ACL (column, with object, easy revoke) or capability (client token, easy delegate, hard revoke). **Proxy:** $[R, PK_\text{proxy}]_A$ + $SK_\text{proxy}$; server challenges $PK_\text{proxy}(N)$. **OAuth:** owner, client, resource server, authorization server; client sends $H(S)$, gets code via browser, trades code + $S$ for access token directly.

**Monitoring:** audit log (append-only, ship off-box) · aggregation (SIEM) · firewalls: packet-filtering / application-level / proxy · intrusion detection: signature (known) vs anomaly (novel, more false alarms). Accuracy $\frac{TP+TN}{TP+TN+FP+FN}$; precision $\frac{TP}{TP+FP}$.
:::

:::pitfalls
- Encrypting with the sender's **public** key to "sign." A signature uses the sender's **secret** key; confidentiality uses the receiver's **public** key.
- Saying Diffie–Hellman authenticates the parties. It only stops eavesdroppers; you need signed Diffie–Hellman values (certificates) against a man in the middle.
- Thinking the "optimized" three-message protocol is equivalent to the five-message one. It falls to the reflection attack.
- Saying a nonce gives confidentiality. A nonce gives **freshness**; it stops replays.
- Forgetting what each Needham–Schroeder nonce is for. $R_{A1}$: the KDC's reply is fresh. $R_{A2}$: Bob knows the key. $R_B$: Alice knows the key. $R_{B1}$ (the fix): Bob's ticket is fresh.
- Copying the book's Kerberos ticket $K_{B,TGS}(B, K_{A,B})$. The slides correct it to $K_{B,TGS}(A, K_{A,B})$: Bob needs to learn who's on the other end.
- Saying Kerberos and TLS need the trusted party online. Kerberos does (the AS and TGS); TLS doesn't (the CA signed the certificate long before).
- Thinking a Sybil attack breaks the cryptography or the protocol. It breaks the *assumption* that the $n$ members are independent.
- Mixing up Sybil (many identities) and eclipse (surrounding one victim's view).
- Saying capabilities are easy to revoke. ACLs are; capabilities are easy to *delegate*.
- Putting the access check in the client. The reference monitor has to be somewhere the requester can't bypass: the server or the OS.
- Giving a delegated application your password. Use a proxy certificate or OAuth: limited rights, and the password stays with the authorization server.
- Using accuracy alone for a detector. With rare attacks, accuracy can be high while most alarms are false; check precision too.
:::

:::connect
- **Chapter 8:** a malicious process is an arbitrary failure on purpose; Byzantine fault tolerance needs $n \ge 3k + 1$, which Sybil attacks get around by inflating $k$.
- **Chapter 5b:** proof of work and proof of stake were "elections by lottery"; here they put a price on identities. The hub attack is an eclipse attack.
- **Chapter 6:** secure flat naming (self-certifying names) and secure DNS are how names become trustworthy; a compromised name service sends every protocol here to the wrong party.
- **Chapter 4:** TLS is the security layer under HTTPS. Lab 1's REST interface runs over plain HTTP, so anyone on the path could read or change its traffic.
- **Chapter 1:** confidentiality and integrity join availability, reliability, safety and maintainability in dependability.
- **Math 270:** accuracy and precision come from the confusion matrix; Diffie–Hellman is modular exponentiation.
:::

```cards
- id: wvGcJylf
  q: The three threats security protects against, and the property each violates?
  a: Unauthorized information disclosure (confidentiality), unauthorized information modification (integrity), unauthorized denial of use (availability).
  tag: list
- id: lZhTGM8g
  q: The four security mechanisms?
  a: Encryption, authentication, authorization, and monitoring and auditing.
  tag: list
- id: Vmr9akAr
  q: Symmetric vs asymmetric cryptography?
  a: "Symmetric: one shared key, $D_K = E_K$ (e.g. $K_{A,B}$); fast, but the key must be distributed. Asymmetric: a public key $PK_X$ and a secret key $SK_X$, $D_K \\neq E_K$; slow, but public keys can be published, and it enables signatures."
  tag: compare
- id: RT0eh7Xq
  q: How is a digital signature made and checked?
  a: "Alice sends $[m, \\text{sig}]$ with $\\text{sig} = SK_A(H(m))$. Bob computes $h' = H(m)$ and checks $h' = PK_A(\\text{sig})$."
  tag: algorithm
- id: vLmFXUO2
  q: The Diffie–Hellman exchange?
  a: "Public $p$ and $g$. Alice picks secret $x$ and sends $g^x \\bmod p$; Bob picks $y$ and sends $g^y \\bmod p$. Both compute $g^{xy} \\bmod p$."
  tag: algorithm
- id: nxjQbBiI
  q: Needham–Schroeder's weakness, and the fix on the slides?
  a: "Nothing in the ticket is fresh for Bob, so anyone who learns an old $K_{A,B}$ can replay last week's ticket. Fix: Bob first gives Alice $K_{B,KDC}(R_{B1})$, the KDC puts $R_{B1}$ in Bob's ticket, and Bob checks it. (Kerberos uses timestamps and ticket lifetimes instead.)"
  tag: concept
- id: t-cia
  q: Confidentiality vs integrity, as the slides define them?
  a: "Confidentiality: information is disclosed only to authorized parties. Integrity: alterations to a system's assets can be made only in an authorized way, so they stay accurate and complete."
  tag: definition
- id: t-principles
  q: The five security design principles on the slides?
  a: Fail-safe defaults, open design (no security by obscurity), separation of privilege, least privilege, least common mechanism.
  tag: list
- id: t-privacy
  q: Privacy vs confidentiality?
  a: Privacy is a property of a person and can be invaded; confidentiality is a property of data and can be breached. Keeping data confidential doesn't guarantee privacy. The right to privacy is a right to appropriate flow of personal information, including stopping and revoking a flow.
  tag: compare
- id: t-pksk
  q: Which key makes a message confidential, and which makes it authenticated?
  a: "Confidential: encrypt with the receiver's public key, $PK_\\text{receiver}(m)$. Authenticated: encrypt with the sender's secret key, $SK_\\text{sender}(m)$."
  tag: concept
- id: t-homo
  q: What is homomorphic encryption?
  a: "Operations on ciphertexts match operations on plaintexts: $E_K(x) \\star E_K(y) = E_K(x \\star y)$. A server can compute on data it can't read."
  tag: definition
- id: t-dhmissing
  q: What does Diffie–Hellman achieve, and what does it miss?
  a: It gives confidentiality (defeats an eavesdropper) but no authentication, so a man in the middle can run one exchange with each side. Nothing ties g^x to Alice. Fix by signing the Diffie–Hellman values with a CA-certified key.
  tag: concept
- id: t-authbases
  q: Four bases for authentication?
  a: What the client knows (password, PIN), has (card, phone, token), is (fingerprint, face) or does (voice, typing pattern).
  tag: list
- id: t-reflect
  q: How does the reflection attack break the three-message protocol?
  a: "Chuck opens session 1 as Alice and gets Bob's challenge R_B; opens session 2 and sends R_B as his own challenge, so Bob returns $K_{A,B}(R_B)$; then uses that answer to finish session 1."
  tag: algorithm
- id: t-ticket
  q: What is a ticket, and why use one?
  a: "The KDC's copy of the session key for Bob, $K_{B,KDC}(K_{A,B})$, handed to Alice to pass on. Only Bob can open it, and the KDC doesn't have to contact Bob itself."
  tag: definition
- id: t-nsnonces
  q: What does each nonce in Needham–Schroeder prove?
  a: "$R_{A1}$, returned by the KDC: the reply is fresh. $R_{A2} - 1$ from Bob: Bob knows $K_{A,B}$. $R_B - 1$ from Alice: Alice knows $K_{A,B}$."
  tag: concept
- id: t-pkauth
  q: Mutual authentication with public keys, three messages?
  a: "$PK_B(A, R_A)$; Bob replies $PK_A(R_A, R_B, K_{A,B})$ (returning R_A proves he owns SK_B); Alice replies $K_{A,B}(R_B)$."
  tag: algorithm
- id: t-kerbtls
  q: Kerberos vs TLS?
  a: "Kerberos: inside one organization, everyone registered, a trusted server online in every exchange, symmetric keys (Windows domains). TLS: across the open internet, a CA signed the certificate months ago and is offline, public key to start then symmetric; HTTPS runs on it."
  tag: compare
- id: t-kerbsteps
  q: Kerberos in three phases?
  a: "Login: the AS returns $K_{A,AS}(K_{A,TGS}, K_{AS,TGS}(A, K_{A,TGS}))$, which the workstation decrypts with the password. Per server: the TGS returns $K_{A,TGS}(B, K_{A,B})$ and ticket $K_{B,TGS}(A, K_{A,B})$. Channel: Alice sends the ticket and $K_{A,B}(t)$, Bob replies $K_{A,B}(t+1)$."
  tag: algorithm
- id: t-kerberrata
  q: What's wrong with the book's Kerberos ticket for Bob?
  a: "The book writes $K_{B,TGS}(B, K_{A,B})$. Bob already knows he's B; the ticket must tell him who the key is shared with, so it should be $K_{B,TGS}(A, K_{A,B})$."
  tag: trap
- id: t-tls
  q: TLS's handshake ideas, per the slides?
  a: Server certificate signed by a CA; Diffie–Hellman for the session key; the server signs its DH value with its certified key; fresh nonces from both sides; symmetric encryption for the traffic; keys discarded at close; no KDC online.
  tag: list
- id: t-trustdef
  q: Trust, per the slides, and why explicit specifications change the question?
  a: Trust is the assurance that another entity will act according to a specific expectation. Once expectations are explicit (a BFT group tolerates k ≤ (n−1)/3 rogue members), it's about meeting specifications, not trust.
  tag: definition
- id: t-sybil
  q: Why does a Sybil attack defeat k ≤ (n − 1)/3 without breaking any rule?
  a: The bound assumes the n members are independent. One adversary registering several identities holds more than k of them; no key is broken and no message forged; the specification simply never applied.
  tag: concept
- id: t-eclipse
  q: Eclipse attack, and its relation to Sybil?
  a: Colluders fill a victim's peer list so it's cut off from every honest node (e.g. the gossip hub attack). Sybil buys the identities; eclipse spends them on a target.
  tag: compare
- id: t-chain
  q: Why can't a block in a blockchain be changed unnoticed?
  a: Each block stores the hash of the previous one. Changing B_k changes its hash, so B_{k+1} must change, which changes its hash, and so on to the end.
  tag: concept
- id: t-cap
  q: Decentralized accounting's balance cap(Q)?
  a: "$\\text{cap}(Q) = \\max\\{Q\\text{'s contribution reaching } P - Q\\text{'s consumption from } P, 0\\}$. Rises when Q works for others (as P can see), falls when P works for Q."
  tag: formula
- id: t-capsybil
  q: Why don't Sybils help against decentralized accounting?
  a: All of Q's identities share one joint balance. Work among Sybils is a wash, only honest work P can see grows it, and every unit P gives spends it, so P gives at most Tcap(Q) in total.
  tag: concept
- id: t-trustmoved
  q: "The slides' takeaway: do we still need trust?"
  a: "Yes. No mechanism removes trust; it moves it and prices its abuse: a CA (trust one party), proof of work/stake (trust the cost), accounting (trust your own books). Make lying pointless rather than impossible."
  tag: concept
- id: t-refmon
  q: What is the reference monitor, and where must it run?
  a: The component that checks every request from a subject before it reaches the object. It must be tamperproof, so it runs under the operating system's control or on a secure server.
  tag: definition
- id: t-policies
  q: Mandatory vs discretionary vs role-based vs attribute-based access control?
  a: "Mandatory: a central administration decides. Discretionary: the object's owner decides, including who else may. Role-based: rights follow your role, not your identity. Attribute-based: rules over attributes of user, object, environment, connection and administration."
  tag: compare
- id: t-proxy
  q: How does a security proxy delegate rights R from Alice to Bob?
  a: "Alice gives Bob a signed certificate $[R, PK_\\text{proxy}]_A$ and the secret $SK_\\text{proxy}$. Bob presents the certificate; the server challenges him to prove he knows $SK_\\text{proxy}$; he does, which shows Alice delegated R."
  tag: algorithm
- id: t-oauth
  q: OAuth's four roles, and why the authorization code alone is useless?
  a: Resource owner, client, resource server, authorization server. The code passes through the browser, but the client must present it with a secret S (whose hash it sent earlier) to get the access token, and S never goes through the browser.
  tag: concept
- id: t-logint
  q: Two requirements for audit-log integrity?
  a: Append-only, and shipped off the machine immediately, because an intruder's first move is to edit the log.
  tag: list
- id: t-accprec
  q: Accuracy and precision for an intrusion detector?
  a: "Accuracy $= (TP + TN)/(TP + TN + FP + FN)$: fraction of verdicts that were right. Precision $= TP/(TP + FP)$: fraction of alarms that were real."
  tag: formula
```

```practice
- type: mc
  id: wiznjq86
  level: 1
  q: |-
    An attacker records a valid, encrypted "transfer \$50 to Bob" message and sends it again an hour later. Which addition stops this?
  choices: ["Encrypting the message with a stronger cipher", "Adding a hash of the message", "A nonce or timestamp that ties the message to this session", "A packet-filtering firewall"]
  answer: 2
  solution: |-
    Replaying needs no decryption or modification, so stronger encryption and a hash don't help: the old message is still valid. Freshness does: a nonce or timestamp makes yesterday's message recognizably old.
- type: mc
  id: b5hm358k
  level: 2
  q: |-
    Alice wants Bob to be sure a message came from her and wasn't altered. What should she send along with $m$?
  choices: ["$PK_B(m)$", "$PK_A(H(m))$", "$SK_A(H(m))$", "$SK_B(H(m))$"]
  answer: 2
  solution: |-
    Sign the hash with her secret key; Bob checks it with $PK_A$. $PK_B(m)$ gives confidentiality, not origin, and Alice doesn't have $SK_B$.
- type: num
  id: 2yqHf7kC
  level: 2
  q: |-
    Diffie–Hellman with $p = 13$, $g = 2$. Alice's secret is $x = 2$, Bob's is $y = 5$. What is the shared key?
  answer: 10
  solution: |-
    Alice sends $2^2 = 4$. Bob sends $2^5 = 32 \bmod 13 = 6$. Alice: $6^2 = 36 \bmod 13 = 10$. Bob: $4^5 = 1024 \bmod 13 = 10$. Shared key 10 ($= 2^{10} \bmod 13$).
- type: num
  id: t-dh11
  level: 2
  q: |-
    Diffie–Hellman with $p = 11$, $g = 2$, $x = 3$, $y = 4$. What does Alice send, and what is the shared key? (Enter the key.)
  answer: 4
  solution: |-
    Alice sends $2^3 = 8$; Bob sends $2^4 = 16 \bmod 11 = 5$. Alice: $5^3 = 125 \bmod 11 = 4$. Bob: $8^4 = 4096 \bmod 11 = 4$ ($8^2 = 64 \equiv 9$, $9^2 = 81 \equiv 4$). Key 4.
- type: free
  id: t-mitm
  level: 2
  q: |-
    Explain in three sentences why plain Diffie–Hellman is vulnerable to a man in the middle, and how TLS closes the hole.
  answer: |-
    Nothing in the exchange proves that $g^x$ came from Alice or $g^y$ from Bob, so Chuck can run one exchange with each and hold a key with both. Each side thinks it shares a key with the other, while Chuck decrypts, reads and re-encrypts everything. In TLS the server signs its Diffie–Hellman value with a key certified by a CA, so the client can check that $g^y$ really came from the named server.
  solution: |-
    "You end up sharing a key with somebody": confidentiality without authentication.
- type: mc
  id: t-reflectq
  level: 2
  q: |-
    In the reflection attack on the three-message protocol, what does Chuck use to finish the first session?
  choices: ["$K_{A,B}$, which he cracked", "Bob's own encryption of $R_B$, obtained in a second session", "Alice's answer, intercepted from an earlier day", "The KDC's ticket"]
  answer: 1
  solution: |-
    Chuck sends Bob's challenge $R_B$ back to Bob as the challenge of a second session; Bob encrypts it, and Chuck replays that encryption in the first session.
- type: num
  id: t-kdckeys
  level: 1
  q: |-
    200 users. How many long-term keys does a KDC need, compared with $N(N-1)/2$ pairwise shared keys? Enter the KDC's number.
  answer: 200
  solution: |-
    One key shared with each user: 200, instead of $200 \cdot 199 / 2 = 19{,}900$ pairwise keys.
- type: mc
  id: t-nsq
  level: 2
  q: |-
    In Needham–Schroeder, why does the KDC include $B$ inside $K_{A,KDC}(R_{A1}, B, K_{A,B}, \ldots)$?
  choices: ["So Bob can read it", "So Alice knows the key is for Bob, and an attacker can't substitute another name in message 1", "To make the message longer", "So the ticket is fresh for Bob"]
  answer: 1
  solution: |-
    Message 1 is sent in the clear. If Chuck changed "B" to "C", Alice would get a key shared with Chuck. Seeing B inside the encrypted reply tells her the KDC made the key for Bob.
- type: free
  id: t-kerbq
  level: 2
  q: |-
    The slides say the book's Kerberos ticket $K_{B,TGS}(B, K_{A,B})$ is wrong. Explain why it would be of little use to Bob, and give the correct ticket.
  answer: |-
    Bob already knows his own name; from the ticket he needs to learn **who** the session key $K_{A,B}$ is shared with, so he knows who he is authenticating. The correct ticket is $K_{B,TGS}(A, K_{A,B})$.
  solution: |-
    That's also what lets the ticket "prove that Bob is talking to Alice" in the secure-channel step.
- type: mc
  id: t-kerbtlsq
  level: 1
  q: |-
    Which statement is true?
  choices: ["TLS needs the CA online during the handshake", "Kerberos uses public-key cryptography throughout", "Kerberos involves a trusted server online in every conversation; TLS's CA is offline", "TLS reuses the same session key across connections"]
  answer: 2
  solution: |-
    Kerberos's AS and TGS are online; TLS's CA signed the certificate months ago. Kerberos is symmetric throughout, and TLS discards its keys when the connection closes.
- type: num
  id: t-sybilq
  level: 2
  q: |-
    A Byzantine fault-tolerant group has 7 members, and the attacker controls none. How many Sybil identities must the attacker get admitted in place of honest members to exceed the group's tolerance?
  answer: 3
  solution: |-
    $k \le (7-1)/3 = 2$, so 3 identities break the guarantee, exactly the slides' example: the group believes it has 7 independent members and has 5.
- type: num
  id: t-capq
  level: 2
  q: |-
    $P$ sees 9 units of work $Q$ did for honest nodes, and $P$ has already done 4 units for $Q$. $Q$'s two Sybils then do 6 units of work for each other. How many more units will $P$ do for $Q$ and its Sybils combined?
  answer: 5
  solution: |-
    $\text{cap}(Q) = \max\{9 - 4, 0\} = 5$. Work between Sybils is a wash for the joint balance, so the total stays 5.
- type: mc
  id: t-aclq
  level: 2
  q: |-
    You must be able to cut off one user's access to one file immediately. Which mechanism makes that easiest?
  choices: ["Capabilities", "Access control lists", "A security proxy", "Diffie–Hellman"]
  answer: 1
  solution: |-
    The ACL sits with the object: remove the user's entry. Capabilities already handed out keep working until they expire or an indirection is revoked.
- type: mc
  id: t-policyq
  level: 1
  q: |-
    "Any user in the role Instructor may edit grades for courses they teach." Which policy is this, mainly?
  choices: ["Mandatory", "Discretionary", "Role-based", "None of these"]
  answer: 2
  solution: |-
    Rights follow the role, not the individual identity. (The "courses they teach" condition is an attribute, so an attribute-based policy could express it too.)
- type: free
  id: t-oauthq
  level: 3
  q: |-
    In the slides' OAuth flow, an attacker steals the authorization code AC from Alice's browser history. Why can't the attacker get Alice's mail?
  answer: |-
    To turn AC into an access token, the client must send AC together with the secret S, whose hash H(S) it registered in step 2. The authorization server recomputes H(S) and compares. S never passed through the browser, so the attacker doesn't have it, and the code alone gets nothing.
  solution: |-
    "S never goes through the browser. AC does, and AC on its own is useless without S."
- type: num
  id: t-precq
  level: 2
  q: |-
    An intrusion detector raised 50 alarms; 30 were real attacks. It missed 10 attacks, and correctly passed 910 normal connections. What is its precision? (Two decimals.)
  answer: "0.60"
  value: 0.6
  tol: 0.005
  solution: |-
    $TP = 30$, $FP = 20$. Precision $= 30/50 = 0.60$. (Accuracy $= (30 + 910)/(30 + 910 + 20 + 10) = 940/970 \approx 0.969$.)
- type: mc
  id: t-firewallq
  level: 1
  q: |-
    A gateway that drops incoming email containing known spam phrases is a…
  choices: ["Packet-filtering gateway", "Application-level gateway", "Signature-free gateway", "Reference monitor"]
  answer: 1
  solution: |-
    It inspects message content, which is the application-level gateway.
```

```vocab
- term: Fail-safe defaults
  def: A design principle; the system's default settings already protect it. Shipping devices with the login "admin, admin" violates it.
- term: Least privilege
  def: A design principle; each process runs with the fewest privileges it needs.
- term: Open design
  def: A design principle; security must not depend on keeping the design secret ("no security by obscurity").
- term: End-to-end security
  def: Security mechanisms implemented in the application itself, so lower layers and servers in between never see plaintext (e.g. encryption in WhatsApp).
- term: Privacy
  def: A property of a person; a right to appropriate flow of personal information, including stopping and revoking a flow. Differs from confidentiality, a property of data.
- term: Homomorphic encryption
  def: Encryption where operations on ciphertexts give the encryption of the operation on plaintexts, so data can be processed without being decrypted.
- term: Authentication service and ticket granting service
  def: "Kerberos's two servers. The authentication service (AS) logs a user in once and issues a ticket for the ticket granting service (TGS), which then issues session keys and tickets for each server the user contacts."
- term: Single sign-on
  def: Logging in once and then reaching many services without typing a password again; Kerberos achieves it with the ticket granting service.
- term: Decentralized accounting
  def: A Sybil defense in which each node gives work only to nodes whose visible net contribution, cap(Q), is positive; all of an attacker's identities share one balance.
- term: Proof of stake
  def: Choosing a validator in proportion to the tokens it owns, so misbehaving risks losing them; makes identities costly.
- term: Security proxy
  def: A signed certificate that delegates a limited set of rights, plus a secret key the delegate must prove it knows.
- term: OAuth
  def: Open Authorization, the web's standard way to let an application act for a user with limited rights, via an authorization server, without giving the application the user's password.
- term: Access token
  def: In OAuth, what the client presents to the resource server; obtained by trading the authorization code plus the client's secret.
- term: Audit log
  def: A record of every access (who, what, when, from where, allowed or denied); must be append-only and shipped off the machine.
- term: Accuracy and precision (intrusion detection)
  def: "Accuracy: (TP + TN) / all verdicts. Precision: TP / (TP + FP), the fraction of alarms that were real."
```
