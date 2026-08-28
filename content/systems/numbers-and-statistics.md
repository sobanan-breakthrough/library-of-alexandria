> You do not need to be good at maths. You need to be hard to fool with numbers, which is a different and much smaller skill.

## Why this matters

Numbers are the primary vehicle of modern persuasion, in medicine, politics, advertising, work and news. A small set of habits — asking for the denominator, checking the base rate, estimating orders of magnitude — protects you against most of it.

## Core knowledge

- **Always ask "out of what?"** A percentage with no denominator is meaningless. "Cases doubled" from 2 to 4 is very different from 2,000 to 4,000.
- **Relative vs absolute risk.** "Raises your risk by 50%" may mean going from 2 in 10,000 to 3 in 10,000. Relative figures are used precisely because they sound larger. Always ask for the absolute numbers.
- **Base rates rule.** If a disease affects 1 in 1,000 and a test is "99% accurate", most positive results will still be false positives. This is the most commonly and consequentially misunderstood fact in all of applied statistics.
- **Correlation is not causation**, and the reasons are specific: reverse causation, confounding variables, and selection effects. Ask what third thing could cause both.
- **Averages hide distributions.** Mean, median and mode diverge sharply with skew — as in income, where the mean is dragged up by extremes. Ask for the median and the spread.
- **Regression to the mean.** Extreme results tend to be followed by less extreme ones for statistical reasons alone. Vast numbers of "the intervention worked" claims are this.
- **Small samples produce wild results.** The most extreme outcomes always come from the smallest groups.
- **Survivorship bias.** You see the funds that survived, the businesses that made it, the buildings that stood.
- **Estimation is a superpower.** Break a question into pieces you can guess to within a factor of ten. Order-of-magnitude reasoning catches nonsense instantly.
- **Compounding is not intuitive.** Anything growing by a percentage repeatedly grows explosively. Divide 70 by the growth rate for a rough doubling time.
- **Graph tricks**: truncated axes, dual axes, cumulative totals presented as rates, and unlabelled scales.

## Practices

1. **Ask three questions of any statistic**: out of what, compared to what, and who collected it?
2. **Convert everything to "out of 1,000 people".** Almost all risk confusion dissolves in this format.
3. **Practise estimation weekly.** How many bricks in that wall? How much does the UK spend per person on health? Guess, then check. Calibration improves fast.
4. **Redraw a misleading chart** with a zero baseline and see what remains.
5. **Look for the denominator in every news number** you read this week. It is missing more often than not.
6. **Learn to read a confidence interval** as the range of values compatible with the data, and treat a result whose interval crosses zero with caution.
7. **Do the compounding maths** on your own debts and savings once. It changes behaviour more than any exhortation.

## Common traps

- Believing precision implies accuracy. "£4,283.71 per household" is not more reliable for having decimals.
- Comparing raw counts between populations of different sizes.
- Treating a percentage change of a percentage as a percentage point change. They differ enormously.
- Accepting a single study as settled, especially a small one with a surprising result.
- Assuming your own experience is representative. It is a sample of one, non-randomly selected.

## Signals you have it

You instinctively ask for the denominator, you can estimate an unfamiliar quantity to within a factor of ten, and you can explain why a 99% accurate test for a rare disease mostly returns false positives.

## Worked example


**The screening test everyone gets wrong.** A disease affects 1 in 1,000 people. A test detects 99% of cases and gives a false positive 1% of the time. You test positive. What is the chance you have it?

Most people, including many clinicians in published studies, say 99%. Work it through with 100,000 people:

| | Have the disease | Do not | Total |
| --- | --- | --- | --- |
| Test positive | 99 | 999 | 1,098 |
| Test negative | 1 | 98,901 | 98,902 |
| **Total** | **100** | **99,900** | **100,000** |

Of 1,098 positive results, 99 are real. That is about **9%**, not 99%.

Nothing changed about the test's accuracy. What dominates is the base rate: the 1% error applied to 99,900 healthy people produces ten times more false positives than there are true cases. This is why population screening for rare conditions is genuinely difficult, and why a positive result usually means "have another test", not "you have it".

::: example The same shape, elsewhere
A fraud detection system that is "99% accurate" flagging rare fraud. A security screening system looking for rare threats. A recruitment algorithm predicting a rare outcome. A drug test for a rare drug. In every case, most positives are false, and the people affected are real.
:::

## Spot the trick


| What you see | What is missing | Ask |
| --- | --- | --- |
| "Risk doubles" | The absolute numbers | "From what to what?" |
| "87% of users improved" | A control group | "Compared to what?" |
| "Average salary £68,000" | The distribution | "What's the median?" |
| "Cases up 200%" | The starting number | "From how many?" |
| A chart that looks dramatic | A zero baseline | "Where does the axis start?" |
| "Study of 47 people found…" | Statistical power | "How big was the effect, and the interval?" |
| "The most successful people all…" | The failures | "What about those who did the same and failed?" |
| "Since we introduced X, Y improved" | Everything else that changed | "What else happened that year?" |
| "9 out of 10 dentists" | The denominator and the question asked | "Out of how many asked, and what exactly?" |

## Practise this week


- [ ] Convert one risk you read about into "out of 1,000 people"
- [ ] Find a chart with a truncated axis and redraw it mentally from zero
- [ ] Ask "out of what?" of every percentage you meet for one day
- [ ] Estimate something unfamiliar, then look it up and see how close you were
- [ ] Work out the doubling time of your own debt or savings with the rule of 70
- [ ] Find the median as well as the mean for one figure that matters to you

## Go deeper

- *The Art of Statistics*, David Spiegelhalter — the best general-audience book on this, by a statistician who cares about public understanding.
- *How to Lie with Statistics*, Darrell Huff — short, old, still devastating.
- [Khan Academy — statistics and probability](https://www.khanacademy.org/math/statistics-probability) — free, from zero.
- [Our World in Data](https://ourworldindata.org/) — well-sourced global data with the methodology shown.
