> A computer is a machine that can only do a few trivial things, arranged in enormous towers of abstraction. Understanding the tower removes the magic — and most of the helplessness.

## Why this matters

You will spend much of your life inside computed systems: deciding what you see, whether you get a loan, where your data goes. Basic literacy about how they work makes you better at using them, better at fixing them, harder to exploit, and less intimidated by the people who build them.

## Core knowledge

**From the bottom up**
- **A transistor is a switch.** Combine switches into logic gates; gates into arithmetic and memory; and that is all a processor fundamentally is.
- **Everything is numbers.** Text, images, audio, video — all encoded as binary numbers under an agreed convention. There is no other kind of data.
- **The CPU executes tiny instructions** very fast: fetch, decode, execute. Billions per second, each one trivial.
- **Memory hierarchy**: registers (tiny, instant), cache, RAM (fast, volatile — lost on power off), storage (slow, persistent). "It ran out of memory" and "the disk is full" are different problems.
- **The operating system** manages hardware and shares it between programs, enforcing separation so one program cannot trample another.
- **Programs are files**; running programs are processes. A file has no power until something executes it — which is why executing files from untrusted sources is dangerous.
- **Code is compiled or interpreted** into instructions the machine can run. A programming language is a human convenience, not a machine requirement.

**Networks**
- **Packets.** Your data is chopped into small labelled pieces, routed independently, and reassembled. Nothing is a continuous pipe.
- **IP addresses** identify machines; **DNS** translates names to addresses; **HTTP(S)** is the convention browsers and servers use to talk; **TLS** (the padlock) encrypts it in transit and authenticates the server — but says nothing about whether the site is honest.
- **A server is just a computer** that answers requests. "The cloud" is someone else's computer in a datacentre.
- **Latency vs bandwidth.** Bandwidth is capacity; latency is delay. Video calls fail on latency; downloads fail on bandwidth.

**Practical mental models**
- Most faults resolve to: no power, no connection, out of space, out of memory, wrong permissions, wrong version, or something cached. Check in that order.
- Restarting works because it clears accumulated state.
- If it worked yesterday, something changed. Find the change.

## Practices

1. **Learn your file system.** Where files actually live, absolute vs relative paths, and what an extension does (and does not) guarantee.
2. **Open a terminal** and learn six commands: list, change directory, copy, move, remove, and search. This alone changes your relationship with a computer.
3. **Write twenty lines of code** that do something you want — rename photos, total a spreadsheet column, fetch a page. The point is the loop of edit-run-fail-fix.
4. **View source on a web page** and change something in the browser's developer tools. Seeing that pages are just text is a real conceptual unlock.
5. **Practise a debugging protocol**: reproduce it, isolate it, change one thing at a time, read the actual error message. This protocol works far outside computing.
6. **Learn what your data does** when you press send: which company's computers, in which country, retained how long.

## Common traps

- Assuming the error message is unreadable without reading it. It usually names the problem.
- Changing five things at once, then not knowing which fixed it.
- Treating "the cloud" as a place rather than as a contract with a company.
- Believing the padlock means a site is trustworthy. It means the connection is encrypted.
- Thinking you are too old or not mathematical enough. Programming is mostly careful reading and stubbornness.

## Signals you have it

You can navigate a filesystem in a terminal, read an error message and act on it, explain what happens when you type an address into a browser, and you have written a small program that did something useful.

## Go deeper

- *Code*, Charles Petzold — from switches to computers, brilliantly, with no prerequisites.
- [CS50 (Harvard, free)](https://cs50.harvard.edu/x/) — the best free introduction to computer science that exists.
- [The Missing Semester (MIT, free)](https://missing.csail.mit.edu/) — the terminal, version control and tooling nobody teaches.
- [How DNS Works](https://howdns.works/) — a genuinely charming free explainer.
