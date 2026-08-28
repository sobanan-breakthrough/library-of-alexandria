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

## Six commands that change everything


Open a terminal — Terminal on macOS and Linux, PowerShell or WSL on Windows — and learn these. This is the point at which a computer stops being a sealed box.

| Command | What it does | Why it matters |
| --- | --- | --- |
| `pwd` | Prints where you are | Almost every confusion is not knowing where you are |
| `ls` | Lists what is here | See what the graphical view hides |
| `cd folder` | Moves you into a folder | `cd ..` goes up one |
| `cp a b` | Copies | Backups, before you break something |
| `mv a b` | Moves or renames | Renaming a thousand files becomes possible |
| `grep -r "text" .` | Searches inside files, recursively | Find the one line in ten thousand |

::: example What this makes possible
Renaming 400 holiday photos by date, finding every file that mentions an old address, checking what is actually filling your disk, or spotting the one line in a config file that is wrong. All of it is tedious or impossible by clicking, and quick here.
:::

## The debugging protocol


This works far outside computing — on cars, boilers, recipes, arguments and organisations.

1. **Reproduce it.** If you cannot make it happen on purpose, you cannot know you have fixed it.
2. **Read the actual error message.** It usually names the problem. People skip this step constantly.
3. **Check the obvious list**: no power, no connection, out of space, out of memory, wrong permissions, wrong version, something cached.
4. **What changed?** If it worked yesterday, something is different. Updates, a new file, a changed setting, a full disk.
5. **Bisect.** Disable half the possible causes. Which half still fails? Repeat. Ten possibilities become one in three or four steps.
6. **Change one thing at a time.** Change five and you will not know which fixed it — and you will have introduced two new problems.
7. **Write down what worked.** You will meet this again in a year and have forgotten entirely.

::: numbers Orders of magnitude worth carrying
- A CPU executes on the order of **billions** of simple instructions per second.
- Reading from RAM takes about **100 nanoseconds**; from an SSD, tens of **microseconds**; from a spinning disk, **milliseconds**. Each step is roughly a hundred to a thousand times slower.
- A round trip across the Atlantic on a network is about **70–90 milliseconds** — bounded by the speed of light in fibre, not by your provider.
- **8 bits** = 1 byte; a plain text page is a few **kilobytes**; a photo a few **megabytes**; an hour of video a few **gigabytes**.
:::

## Do this month


- [ ] Open a terminal and use all six commands once
- [ ] Find out where your files actually live on disk
- [ ] Write twenty lines of code that do something you want
- [ ] Open developer tools on a web page and change some text
- [ ] Practise the debugging protocol on something non-technical
- [ ] Read one error message properly instead of dismissing it

## Common questions


**What are the six terminal commands worth learning?**
`ls` (list), `cd` (change directory), `cp` (copy), `mv` (move or rename), `rm` (remove — careful, there is no bin), and `grep` (search inside files). Add `man` to read the manual for any of them. That set turns the terminal from a wall into a tool.

**Which programming language should I learn first?**
Python for general purpose and data, JavaScript if you want to build things that run in a browser. The first language matters far less than finishing something small in it. Language wars are a way of avoiding writing code.

**What actually happens when I type an address into a browser?**
Your machine asks DNS to turn the name into an IP address, opens a connection to that address, negotiates encryption with TLS, sends an HTTP request, and receives text back — HTML, then CSS and JavaScript it asks for separately. The browser turns that text into what you see. Nothing magical happens at any step.

**Why is it slow?**
Usually one of: latency (distance and round trips), bandwidth (capacity), a slow server, too much JavaScript, or your own machine short of memory. Latency causes the "everything hangs briefly" feeling; bandwidth causes slow downloads. They are different problems with different fixes.

**How much of "the cloud" should I worry about?**
Enough to know it is someone else's computer under someone else's jurisdiction and terms. That matters for privacy, for what happens if they close the service, and for whether you can get your data out. Always know your export route.

**Is it too late to learn this at my age?**
No. Programming is mostly careful reading, breaking problems down, and stubbornness — none of which decline in the way people assume. The main barrier is the belief that everyone else found it easy, which is false.

**What is the difference between RAM, storage and a processor, in plain terms?**
The processor does the work, RAM is the desk you work on (fast, wiped when the power goes), storage is the filing cabinet (slow, keeps things). "Out of memory" and "disk full" are different problems, and buying more of the wrong one is a common waste.

## Myths worth killing


- **"Computers are logical, so they never make mistakes."** They execute instructions exactly, including wrong ones. Nearly all bugs are human.
- **"Deleting a file destroys it."** Usually it removes the pointer. Recovery is often possible, which matters both for accidents and for privacy when you dispose of a device.
- **"Incognito / private browsing hides me from my employer or ISP."** It does not.
- **"You need to be good at maths to program."** For most software, you need arithmetic and logic. The mathematical fields are a specialism, not an entry requirement.
- **"AI writes the code now, so there is no point learning."** The people who benefit most from these tools are those who can read code and tell when it is wrong.
- **"Restarting is a superstition."** It clears accumulated state, which genuinely fixes a large class of faults.

## When it goes wrong


**A debugging protocol that works far beyond computers.** Reproduce it reliably, read the actual error message, isolate by halving the problem space, change one thing at a time, and check your assumptions about what is running. Most people skip the first two and change five things at once.

**Something worked yesterday and does not today.** Something changed. An update, a setting, a certificate, a disk filling up, a password expiring. Find the change rather than theorising about causes.

**You have lost data.** Stop writing to the device immediately — continued use is what makes recovery impossible. Then consider whether the copy you need exists elsewhere. Then set up the backup you did not have.

## Numbers worth knowing


| Figure | Why it matters |
| --- | --- |
| **6 commands** | ls, cd, cp, mv, rm, grep — plus man. That set unlocks the terminal. |
| **7 causes** | No power, no connection, out of space, out of memory, wrong permissions, wrong version, something cached. Check in that order. |
| **1 change at a time** | The whole of debugging. Changing five things means learning nothing. |
| **RAM vs disk** | Volatile working space versus persistent storage. "Out of memory" and "disk full" are different problems. |
| **20 lines** | Enough code to do something you actually want, which is the point at which the loop clicks. |
| **The padlock** | Means encrypted in transit. Says nothing about whether the site is honest. |

## Go deeper

- *Code*, Charles Petzold — from switches to computers, brilliantly, with no prerequisites.
- [CS50 (Harvard, free)](https://cs50.harvard.edu/x/) — the best free introduction to computer science that exists.
- [The Missing Semester (MIT, free)](https://missing.csail.mit.edu/) — the terminal, version control and tooling nobody teaches.
- [How DNS Works](https://howdns.works/) — a genuinely charming free explainer.
