> These systems are extraordinary at producing plausible text and confidently wrong about facts. Both halves matter.

## Why this matters

AI systems now sit between you and information, employment, credit, healthcare triage and public services. Using them well is a significant advantage; misunderstanding them produces confident errors with your name on them. This is a literacy, not a technical speciality.

## Core knowledge

- **What a large language model does.** It predicts likely continuations of text, trained on vast corpora. It has no database of facts to consult and no direct access to truth — fluency and accuracy are separate properties, which is precisely why errors are hard to spot.
- **Hallucination is structural, not a bug being patched.** Systems can produce fabricated citations, quotes, cases, statistics and people, in perfect format. Verify anything consequential in a primary source.
- **Training data has a cut-off**, and unless a system is retrieving live sources it does not know what happened after it. Retrieval-augmented systems are better but still summarise whatever they found, well or badly.
- **Bias is inherited and amplified.** Models learn the patterns in their training data, including historical discrimination. Automated decisions can launder that bias behind an appearance of neutrality.
- **Prompting matters, and it is not magic.** Context, a clear task, a stated audience, constraints, examples, and asking for reasoning all measurably improve output.
- **It cannot know what it does not know.** Confidence in the output is not correlated with correctness in the way it is with a knowledgeable human.
- **Your inputs may be retained.** Do not paste other people's personal data, medical information, credentials or confidential material into consumer AI tools without checking the terms.
- **Automation bias is the real risk.** Humans systematically over-trust automated output, especially when tired or busy. Knowing this is the main defence.
- **Detection tools are unreliable** and falsely accuse non-native writers disproportionately. Do not treat any AI-detection score as evidence.
- **Displacement is uneven.** These tools change tasks before they change jobs. The durable value sits in judgement, accountability, physical work, relationships and taste — and in being the person who verifies.

## Practices

1. **Use it for drafts, structure, translation, summarising, brainstorming and explanation** — the things where you can evaluate the output.
2. **Never use it as your only source for a fact.** Ask it for the source, then go and read the source. If the source does not exist, you have learned something important.
3. **Give it context**: who you are, what you are trying to do, what the constraints are, what good looks like. Thin prompts produce generic output.
4. **Ask it to argue against itself.** "What is the strongest objection to that answer?" surfaces errors well.
5. **Keep a verification rule**: anything going to a customer, a regulator, a court, a patient or the public gets checked by a human against a primary source. Write the rule down before you need it.
6. **Redact before pasting.** Names, addresses, medical details, financial data, anything under a confidentiality obligation.
7. **Learn what it is bad at** by testing it on things you know well. That calibration is the whole skill.

## Common traps

- Trusting citations because they look real. Fabricated references are among the most common failure modes.
- Asking for arithmetic or precise counting from a text model and not checking it.
- Using it to make a decision you cannot explain afterwards. You remain accountable.
- Pasting confidential or personal data into a consumer tool.
- Treating output as neutral because a machine produced it.
- Assuming it will not improve. Judge current capability by testing, not by memory of last year.

## Signals you have it

You can name three things these systems are genuinely good at and three where they reliably fail, you verify anything consequential, and you have caught a confident error yourself.

## Worked example


**A fabricated citation, caught in ninety seconds.** Someone asks a model for research on whether a workplace intervention improves retention. It answers confidently and cites: *Harrison & Okafor (2019), "Structured onboarding and 24-month retention", Journal of Organizational Behavior, 40(3), 287–304.*

The check:

1. **Search the exact title in quotation marks.** Nothing.
2. **Search the authors plus the journal.** No such paper.
3. **Check the volume and issue.** Volume 40 issue 3 exists; its contents do not include this.
4. **Ask the model for a link or DOI.** It produces a DOI. The DOI resolves to a completely different paper.

The citation is a fabrication with correct formatting, a plausible journal, plausible authors, a plausible page range, and a plausible year. This is the characteristic failure: not obviously wrong, but confidently and specifically invented — and the format is exactly what makes people not check.

::: example The rule that follows from this
Anything going to a customer, a regulator, a court, a patient, a funder or the public gets checked against a primary source by a human. Write the rule down before you need it, because you will be busy and tired at the moment it matters.
:::

## What it is good at, and where it fails


| Genuinely good at | Reliably weak at |
| --- | --- |
| First drafts you will edit | Anything where you cannot evaluate the answer |
| Restructuring text you provide | Citations, references, quotations, case law |
| Explaining a concept several ways | Precise arithmetic and counting |
| Translation and tone adjustment | Knowing what it does not know |
| Summarising a document you supply | Recent events without live retrieval |
| Generating options to react to | Reasoning it cannot show you |
| Naming what you already half-know | Being accountable for a decision |
| Boilerplate and format conversion | Anything requiring physical presence or duty of care |

## Say it like this


::: script Prompts that measurably improve output
**Give context, task, constraints and audience**
"I'm a [role] writing for [audience]. I need [task]. Constraints: [length, tone, what to avoid]. Here's the source material: [paste]."

**Ask for the reasoning, then check it**
"Work through this step by step, and tell me which step you're least confident about."

**Make it argue against itself**
"What's the strongest objection to that answer? What would make it wrong?"

**Force the uncertainty into the open**
"Mark anything you're not confident about, and tell me what you'd need to verify it."

**Demand checkable sources**
"Give me sources I can verify, with links. If you're not certain a source exists, say so instead of providing one."

**Refuse the fluent-but-empty answer**
"That's too general to act on. Give me the specific version for [my situation]."
:::

## Use it well


- [ ] Test it on a subject you know well, and note where it fails
- [ ] Check every citation it gives you, once, to see what happens
- [ ] Write your own verification rule for consequential work
- [ ] Redact names and personal data before pasting anything
- [ ] Ask it to argue against its own answer
- [ ] Never use it for a decision you could not explain yourself afterwards

## Common questions


**How do these systems actually work, in one paragraph?**
A large language model is trained to predict likely continuations of text across an enormous corpus, and that training produces a system that can follow instructions, summarise, translate, draft and reason to a useful degree. It has no database of facts to look up and no direct access to truth — which is why fluency and accuracy are separate properties, and why the errors are hard to spot.

**Why does it make things up?**
Because producing plausible text is what it does, and a fabricated citation is highly plausible text. This is structural rather than a bug awaiting a patch, though retrieval, tool use and better training reduce it. The practical rule: anything consequential gets verified in a primary source.

**Is it thinking? Does it understand?**
Contested, and mostly the wrong question for practical purposes. What is observable: it performs many tasks that used to require understanding, it fails in ways no understanding human would, and it has no persistent stake in being right. Decide what to trust it with based on tested performance, not on a position about consciousness.

**How do I get better results?**
Give it context — who you are, what you are trying to achieve, what constraints apply, what good looks like — and ask for reasoning. Provide an example. Then ask it to critique its own answer, or to argue the opposite. Thin prompts get generic output.

**Is it safe to paste work documents into it?**
Check the terms and your employer's policy. Consumer tools may retain inputs and use them for training; business tiers often do not. Never paste other people's personal or medical data, credentials, or anything under a confidentiality obligation. Redact first.

**Will it take my job?**
It changes tasks faster than it changes jobs. What has held up so far: work requiring physical presence, accountability, trust with a specific person, judgement about what should be done, and verification of output. The people most exposed are those whose role is producing routine text or code without owning the outcome.

**Can teachers or employers detect AI writing?**
Not reliably. Detection tools have significant false-positive rates and disproportionately accuse non-native English writers. Any accusation based solely on a detector score is unsound, and it is reasonable to say so and ask for the evidence.

**How do I use it for learning without cheating myself?**
Use it to explain, to generate practice questions, to check your reasoning after you have attempted something, and to translate jargon. Do not use it to produce the artefact you were supposed to think through — the thinking was the point. See [Learning How to Learn](#/module/mind/learning-how-to-learn).

## Myths worth killing


- **"It is just autocomplete."** Technically descended from prediction, practically capable of a great deal more. The dismissal leads people to under-use a real tool.
- **"It is basically a person."** It has no continuity, no stake, and no accountability. Treating it as a colleague leads people to over-trust it.
- **"If it cites a source, the source exists."** Fabricated references in correct format are among the commonest failure modes.
- **"It is objective because it is a machine."** It reproduces the patterns in its training data, including historical discrimination, behind an appearance of neutrality.
- **"More confident output means more reliable output."** Confidence and correctness are far less correlated than they are in a knowledgeable human.
- **"I will stay ahead by refusing to use it."** Understanding what it does badly requires using it. Refusal is not a strategy for judging it.

## When it goes wrong


**You sent something out with a fabricated fact in it.** Correct it immediately and say how it happened. Several professionals have been sanctioned for filing AI-invented case citations; the sanction was for not checking, not for using the tool.

**It confidently contradicts you on something you know.** You are probably right. Ask it for the source, check the source, and treat the episode as calibration data about where it fails.

**You have started outsourcing thinking you need to keep.** Notice the skills you no longer practise. Deliberately do some work unaided — writing, arithmetic, first drafts — to keep the capability you are relying on to check the output.

## Numbers worth knowing


| Figure | Why it matters |
| --- | --- |
| **Every consequential claim** | Verify in a primary source. Fabricated citations arrive in perfect format. |
| **Training cut-off** | Unless a system is retrieving live sources, it does not know what happened after it. |
| **0** | Reliability of AI-detection scores as evidence, particularly against non-native English writers. |
| **Redact first** | Never paste personal, medical, credential or confidential data into a consumer tool. |
| **2 lists** | Three things it is genuinely good at, three where it reliably fails. Test both yourself. |
| **You remain accountable** | For anything sent to a customer, regulator, court or patient. |

## Go deeper

- [Elements of AI](https://www.elementsofai.com/) — free, non-technical, from the University of Helsinki.
- [AI Fluency (Anthropic, free)](https://www.anthropic.com/learn) — practical guidance on working with these systems well.
- *Weapons of Math Destruction*, Cathy O'Neil — on automated decisions and their victims.
