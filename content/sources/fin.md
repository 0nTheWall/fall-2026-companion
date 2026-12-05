---
id: st-fin
week: 12
order: 10.5
mark: "Fin"
title: Final exam review
subtitle: "Thursday 12/10, 2:30–4:20, B204. Cumulative with an emphasis on Weeks 8–10, two handwritten sheets (both sides), no calculator"
dates: "Built 12/4 from the Final Exam Information page (last updated 11/29), lessons 8.1–10.3 and the 11/30 announcement"
book: "Instructor's Final Exam Information page (7 Week 8 and 5 Week 9 practice problems with solutions; Week 10 still 'To Be Added'); MIT 18.05 practice exam 2a problems 10–13(a, b), 14, 15; the Exam 1 and Exam 2 information pages"
exams: ["Final (Thu 12/10)"]
status: "Checked 12/4 against the Final Exam page and every posted Week 8–10 solution. The Week 10 set and the mock final on this page are written here, since the instructor hasn't posted Week 10 problems"
---

:::overview
The final is **cumulative with an emphasis on Weeks 8–10**: hypothesis tests, Bayesian inference and Markov chains. Same rules as the midterms (in person, **no calculator**, about **6–8 questions** in 110 minutes), with one change that matters: you get **two handwritten sheets, both sides**. That's four sides instead of one.

What to do with the six days, in order of payoff:

1. **The Final page's 12 practice problems, closed-book**, then check against the posted solutions. All of them check out except one judgment call on the battery problem (see "Posted problems, checked" below).
2. **Week 10, which has no posted practice yet.** Homework 10 (due Sunday) is the best Week 10 practice that exists; this page's Week 10 set covers the same skills with different numbers.
3. **MIT 18.05 practice exam 2a, problems 10–15**, which the Final page assigns for Week 9. MIT posts its own solutions.
4. **Weeks 1–7, lightly:** the problems you missed on Exams 1 and 2 (graded on Gradescope through the Canvas menu), then the [Exam 1](#st.sec.st-ex1.notes) and [Exam 2](#st.sec.st-ex2.notes) review pages.
5. **The mock final at the bottom of this page, timed (110 minutes)**, with only your draft sheets.
6. **Write the sheets last.** Sides 1 and 2 can be your Exam 1 and Exam 2 sheets, recopied; sides 3 and 4 are new.

CS 450's final is the day before (Wed 12/9, 11:30–1:20, B262), so the plan below front-loads the math.
:::

## Logistics

| | Final exam |
|---|---|
| **When** | **Thursday Dec 10, 2:30–4:20** (110 minutes) |
| **Where** | **B204**, the same room as both midterms |
| **Covers** | Everything, **with an emphasis on Weeks 8–10** |
| **Allowed** | **Two sheets of notes, both sides, handwritten**, 8.5 × 11 in. No calculator |
| **Format** | About 6–8 questions. Anything that would need a calculator, he'll tell you to leave unsimplified. You don't need to memorize Python formatting |
| **Extra credit** | +2 on the final for posting your course-evaluation confirmation by **Mon 12/7, 11:59 pm** |
| **Grade weight** | 25% |

Links (Canvas needs you signed in):

- [Final Exam Information page](https://bc.instructure.com/courses/2737084/pages/final-exam-information)
- [Exam 1 information](https://bc.instructure.com/courses/2737084/pages/exam-1-information) (last year's exam and video solutions), [Exam 1 solutions](https://bc.instructure.com/courses/2737084/pages/exam-1-solutions) and [Exam 2 information](https://bc.instructure.com/courses/2737084/pages/exam-2-information) (19 practice problems)
- [MIT 18.05 practice exam 2a](https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/resources/mit18_05_s22_prac_exam02a_pdf) and [its solutions](https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/resources/mit18_05_s22_prac_exam02a_sol_pdf)
- [Extra credit: course evaluation](https://bc.instructure.com/courses/2737084/assignments/42090135)

:::conv What "leave unsimplified" looks like for Weeks 8–10
The Final page says that on the exam "you'll get to the point where you'd use technology and stop." Complete answers look like this:

- **A p-value:** $2\Phi(-2.31)$, or $2P(Z < -2.31)$, or `2*t.cdf(-2.00, 24)`. Add a sentence that brackets it ("$|z| > 1.96$, so $p < 0.05$") and you can still make the decision.
- **A binomial tail:** $\sum_{k=16}^{20}\binom{20}{k}/2^{20}$.
- **A posterior from a table:** a fraction of products, like $\dfrac{0.6^7 0.4^3}{0.3^7 0.7^3 + 0.6^7 0.4^3 + 0.9^7 0.1^3}$.
- **A normalizing constant:** an integral you can do by hand (expand the polynomial), or $T = \int_0^1 \ldots\,d\theta$ if the question says to leave it.
- **A Markov chain probability:** a sum of products, like $0.8(0.76) + 0.6(0.24)$, or an entry of $A^n$ for small $n$.
- **A Metropolis acceptance probability:** $\min(1, e^{-0.9375}) = e^{-0.9375}$.
:::

## What the final will probably look like

The instructor hasn't said how the 6–8 questions split across weeks. "Emphasis on Weeks 8–10" and the Final page's practice suggest **four or five questions on Weeks 8–10 and two or three on Weeks 1–7**. That's an estimate, not something he said. At 110 minutes, that's **14–18 minutes a question**.

From the Final page's practice and the lessons, the Weeks 8–10 questions come in these shapes:

| Week | Question shape | Where it's taught |
|---|---|---|
| 8 | A full test: hypotheses, statistic, p-value as an expression, conclusion in context (one proportion, one-sample t, or exact binomial) | <a href="#st.sec.st-w8.notes" data-focus="t-the-logic-of-a-test-lesson-8-1">Week 8, the logic of a test</a> |
| 8 | Explain: what a p-value means; fail to reject vs accept; statistical vs practical significance; Type I/II in context | <a href="#st.sec.st-w8.notes" data-focus="t-interpreting-and-critiquing-tests-lesson-8-4">Week 8, interpreting tests</a> |
| 9 | Beta prior + coin data: posterior, posterior mean, why it differs from $h/n$ | <a href="#st.sec.st-w9.notes" data-focus="t-the-beta-shortcut">Week 9, the beta shortcut</a> |
| 9 | Update table (discrete priors), including a diagnostic test | <a href="#st.sec.st-w9.notes" data-focus="t-discrete-priors-the-update-table-lesson-9-2">Week 9, the update table</a> |
| 9 | Continuous prior: likelihood, unnormalized posterior, normalize by integrating, a probability | <a href="#st.sec.st-w9.notes" data-focus="t-continuous-priors-lesson-9-3">Week 9, continuous priors</a> |
| 9 | Explain frequentist vs Bayesian; what a concentrated posterior means | <a href="#st.sec.st-w9.notes" data-focus="t-two-ways-to-think-about-a-parameter-lesson-9-1">Week 9, two ways to think</a> |
| 10 | From words to a transition matrix; $n$-step probabilities; stationary distribution by hand | <a href="#st.sec.st-w10.notes" data-focus="t-transition-matrices-lesson-10-2">Week 10, transition matrices</a> |
| 10 | Stationary vs limiting; time-$n$ distribution vs long-run proportion; Metropolis acceptance | <a href="#st.sec.st-w10.notes" data-focus="t-limiting-distributions">Week 10, limiting distributions</a> and <a href="#st.sec.st-w10.notes" data-focus="t-the-metropolis-algorithm">the Metropolis algorithm</a> |

Not on it: the tests in lesson 8.5's optional appendix (two-proportion z, two-sample t, ANOVA, chi-squared, regression). Lesson 8.5 says so directly.

## The plan, Friday to Thursday

Your CS 450 dates are in the right column so the two finals don't collide. Times are rough; the order matters more than the hours.

| Day | Math 270 | Also that day |
|---|---|---|
| **Fri 12/4** (tonight, ~1 h) | The Final page's **7 Week 8 problems**, closed-book, then check. Note what you missed | |
| **Sat 12/5** (~3 h) | **Week 10.** Skim the Week 10 page's sheet, do this page's **Week 10 set**, then work all six **Homework 10** problems and draft your post | |
| **Sun 12/6** (~3 h) | **Week 9:** the Final page's 5 problems, then **MIT 10–15**. **Post Homework 10** | Homework 10 initial post 11:59 pm · CS 450 Quiz 9 due 11:59 pm |
| **Mon 12/7** (~2–3 h) | **Weeks 1–7:** redo what you missed on Exams 1 and 2 (Gradescope), then the [Exam 2 page's](#st.sec.st-ex2.notes) practice tab. **Recopy sides 1–2** (your Exam 1 and Exam 2 sheets) | Course-evaluation extra credit 11:59 pm · CS 450 practice-exam review |
| **Tue 12/8** (~3 h) | **The mock final below, timed, 110 minutes**, with only your draft sheets. Grade it, then **write sides 3–4** around what you missed | Homework 10 comment 11:59 pm · CS 450 office hours |
| **Wed 12/9** | CS 450 final. In the evening, 30 minutes on this page's pitfalls and your sheets, nothing new | **CS 450 final 11:30–1:20, B262** |
| **Thu 12/10** | Morning: the cards on this page, once. Nothing new after lunch. Bring the sheets | **Math 270 final 2:30–4:20, B204** |

The trade-off: putting Weeks 1–7 on Monday means only one day on them. That fits "emphasis on Weeks 8–10," and those weeks already had their own exams and review pages. If Gradescope shows a weak area from Exam 1 or 2 (two-stage problems, joint tables, intervals), move part of Monday's time there.

## Your four sides of notes

The midterms each allowed **one side**, so you already have two finished sheets. A layout that reuses them:

| Side | Contents | Start from |
|---|---|---|
| **1** | Weeks 1–4: counting, probability rules, Bayes, discrete and continuous distributions, normal approximation | Your Exam 1 sheet, plus anything Gradescope shows you missed. Draft: the [Exam 1 review's](#st.sec.st-ex1.notes) sheet |
| **2** | Weeks 5–7: joint tables, covariance, the Central Limit Theorem, standard errors, intervals, the bootstrap | Your Exam 2 sheet. Draft: the [Exam 2 review's](#st.sec.st-ex2.notes) sheet |
| **3** | Week 8: the four steps, the two tests, the binomial test, errors, how to read p | This page's sheet, top half |
| **4** | Weeks 9–10: the update table, the beta rule, continuous priors; transition matrices, stationary distributions, Metropolis. Plus the values table below | This page's sheet, bottom half |

On the Reference tab, the **"Final sheets (4 sides)"** preset shows the Exam 1, Exam 2 and Final sheets together.

**What not to spend space on:** Python syntax (not required), the appendix tests (not on the exam), derivations you can redo in a minute, and the lesson examples' numbers. Write the **recipe**, not the example.

**Values worth writing down,** since there's no calculator:

| $z$ | 1.00 | 1.28 | 1.645 | 1.96 | 2.00 | 2.33 | 2.576 | 3.00 |
|---|---|---|---|---|---|---|---|---|
| $\Phi(z)$ | .8413 | .8997 | .9500 | .9750 | .9772 | .9901 | .9950 | .9987 |

| df | 4 | 7 | 9 | 14 | 15 | 19 | 24 | 29 |
|---|---|---|---|---|---|---|---|---|
| $t$ for 0.05 in one tail | 2.132 | 1.895 | 1.833 | 1.761 | 1.753 | 1.729 | 1.711 | 1.699 |
| $t$ for 0.025 in one tail | 2.776 | 2.365 | 2.262 | 2.145 | 2.131 | 2.093 | 2.064 | 2.045 |

The second table's degrees of freedom are the ones that showed up in this term's problems ($n = 5, 8, 10, 15, 16, 20, 25, 30$). The full tables are in the [Tables appendix](#st.app.st-tables).

## Posted problems, checked

Every practice problem on the Final page, and where it's worked in this companion:

| Problem | Worked in | Posted solution |
|---|---|---|
| W8 #1: 104 of 200 click vs a 60% claim | <a href="#st.sec.st-w8.notes" data-focus="t-the-one-proportion-z-test-lesson-8-1">Week 8, one-proportion z-test</a> | Checks out: $z \approx -2.31$, $p \approx 0.021$, reject |
| W8 #2: battery claim 40 h, $n = 25$, $\bar x = 37.8$, $s = 5.5$ | <a href="#st.sec.st-w8.notes" data-focus="t-the-one-sample-t-test-lesson-8-2">Week 8, one-sample t-test</a> | **Judgment call.** $t = -2.00$, df 24 is right. The solution picks $H_A: \mu < 40$, but the question gives no direction; two-sided, $p \approx 0.057$ and you fail to reject. On the final, take the side from the wording |
| W8 #3: 16 heads in 20, exact binomial | <a href="#st.sec.st-w8.notes" data-focus="t-the-exact-binomial-test">Week 8, exact binomial test</a> | Checks out: $6196/2^{20} \approx 0.0059$; with 18 heads, $211/2^{20} \approx 0.0002$ |
| W8 #4: what $p = 0.18$ means | <a href="#st.sec.st-w8.notes" data-focus="t-a-p-value-is-not-the-probability-that-h-is-true">Week 8, reading p</a> | Checks out |
| W8 #5: $H_0$ vs $H_A$; fail to reject vs accept; statistical vs practical | <a href="#st.sec.st-w8.notes" data-focus="t-step-4-decide-and-say-it-in-context">Week 8, step 4</a> and <a href="#st.sec.st-w8.notes" data-focus="t-statistically-significant-is-not-the-same-as-important">significance</a> | Checks out |
| W8 #6: Type I and II for a disease test | <a href="#st.sec.st-w8.notes" data-focus="t-which-error-is-worse-depends-on-the-situation">Week 8, errors in context</a> | Checks out |
| W8 #7: "$p = 0.03$, so a 97% chance $H_A$ is true" | <a href="#st.sec.st-w8.notes" data-focus="t-a-p-value-is-not-the-probability-that-h-is-true">Week 8, reading p</a> | Checks out |
| W9 #1: Beta(2, 2) prior, 8 heads in 10 | <a href="#st.sec.st-w9.notes" data-focus="t-the-update-rule-add-the-heads-and-the-tails">Week 9, the update rule</a> | Checks out: Beta(10, 4), mean $10/14 \approx 0.714$ |
| W9 #2: disease test, 2% prevalence | <a href="#st.sec.st-w9.notes" data-focus="t-the-final-page-s-bayes-problem-from-week-2">Week 9, the Bayes problem</a> | Checks out: $0.019/0.117 \approx 0.162$ |
| W9 #3: two statisticians, 60 of 100 | <a href="#st.sec.st-w9.notes" data-focus="t-the-prior-as-imaginary-data">Week 9, the prior as imaginary data</a> | Checks out: 0.598 and 0.571 |
| W9 #4: frequentist vs Bayesian | <a href="#st.sec.st-w9.notes" data-focus="t-two-ways-to-think-about-a-parameter-lesson-9-1">Week 9, two ways to think</a> | Checks out |
| W9 #5: a posterior concentrated near 0.8 | <a href="#st.sec.st-w9.notes" data-focus="t-the-prior-as-imaginary-data">Week 9, the prior as imaginary data</a> | Checks out |
| MIT 10–13(a, b), 14, 15 | <a href="#st.sec.st-w9.notes" data-focus="t-unequal-priors-and-the-denominator-trick">Week 9, unequal priors</a>, <a href="#st.sec.st-w9.notes" data-focus="t-prediction">prediction</a> and the MIT checks under continuous priors | MIT's own solutions, linked above |
| Week 10 | This page's Week 10 set and Homework 10 | **None posted yet** (the page still says "To Be Added") |

Two errors in the **lessons** are worth knowing before the final, because the same problems could come back:

- **Lesson 9.3's second problem** (prior $6\theta(1-\theta)$, data H, H, T): the posted posterior $35\theta^3(1-\theta)^2$ doesn't integrate to 1. The right answer is $60\theta^3(1-\theta)^2$, because $\int_0^1 6\theta^3(1-\theta)^2\,d\theta = \frac{1}{10}$. Unchanged on Canvas as of 12/4.
- **Lesson 10.1's first solution** has its answers shifted up a line (the numbers are right).

## Weeks 1–7 in one screen

What's most likely to come back, mainly as a step inside a Week 8–10 problem:

- **Week 2, Bayes' theorem and total probability.** It is the whole of Week 9's update table and Week 10's one-step formula. <a href="#st.sec.st-w2.notes" data-focus="t-bayes-theorem">Review it</a>.
- **Week 3, the binomial.** It's the exact test in Week 8 and the likelihood in Week 9.
- **Week 4, the normal table and standardizing.** Every z p-value is $\Phi$ of something.
- **Week 4, integrating a density.** Week 9's normalizing constants are polynomial integrals.
- **Week 6, standard errors and the Central Limit Theorem.** They're the denominators of every test statistic.
- **Week 7, confidence intervals.** A two-sided test at 0.05 rejects exactly when the 95% interval misses the claimed value.

For a question that's purely on Weeks 1–7, the two review pages are built from the midterms' own practice: [Exam 1 review](#st.sec.st-ex1.notes) (two-stage experiments, reading a CDF graph, normal approximation) and [Exam 2 review](#st.sec.st-ex2.notes) (joint tables, uniform regions, intervals, the bootstrap).

## Week 10 practice set

The Final page's Week 10 problems are "To Be Added," so these are written here in the same style. They use different numbers from Homework 10. Work them closed-book; the numeric parts are also on the Practice tab.

:::check 1. A machine that breaks
A coffee machine is Working (W) or Broken (B) each morning. A working machine breaks overnight with probability 0.1; a broken one is fixed overnight with probability 0.7. (a) Write the transition matrix with states (W, B). (b) It's broken today. Probability it's working two mornings from now? (c) The long-run fraction of mornings it works?
+++
(a) $A = \begin{pmatrix} 0.9 & 0.1 \\ 0.7 & 0.3 \end{pmatrix}$. Rows are "from" and each sums to 1.
(b) Row B of $A^2$, column W: $0.7(0.9) + 0.3(0.7) = 0.63 + 0.21 = 0.84$.
(c) Two-state shortcut with leave rates $a = 0.1$ and $b = 0.7$: $\pi_W = \frac{0.7}{0.8} = \frac78$. Or solve $0.1\pi_W = 0.7\pi_B$ with $\pi_W + \pi_B = 1$.
:::

:::check 2. Three states by hand
$A = \begin{pmatrix} 0.5 & 0.5 & 0 \\ 0.25 & 0.5 & 0.25 \\ 0 & 0.5 & 0.5 \end{pmatrix}$ for states (L, M, R). (a) Starting in L, what is $v_2$? (b) Find the stationary distribution.
+++
(a) $v_1 = (1, 0, 0)A = (0.5, 0.5, 0)$. $v_2 = v_1A = (0.5 \cdot 0.5 + 0.5 \cdot 0.25,\ 0.5 \cdot 0.5 + 0.5 \cdot 0.5,\ 0.5 \cdot 0.25) = (0.375, 0.5, 0.125)$.
(b) With $\pi = (l, m, r)$: column L gives $0.5l + 0.25m = l$, so $m = 2l$. Column R gives $0.25m + 0.5r = r$, so $r = 0.5m = l$. Then $l + 2l + l = 1$: $\pi = \left(\frac14, \frac12, \frac14\right)$.
:::

:::check 3. A recurrence
After a day she exercises, a student exercises again the next day with probability 0.7; after a day she doesn't, with probability 0.2. She exercises on day 0. (a) Write $p_{n+1}$ in terms of $p_n$. (b) $p_2$? (c) The long-run fraction of days she exercises?
+++
(a) $p_{n+1} = 0.7p_n + 0.2(1 - p_n) = 0.5p_n + 0.2$. (b) $p_1 = 0.7$, $p_2 = 0.5(0.7) + 0.2 = 0.55$. (c) $p = 0.5p + 0.2$ gives $p = 0.4$.
:::

:::check 4. Redefining the state
Tomorrow's weather (sunny, cloudy or rainy) depends on today's **and** yesterday's. (a) Why isn't "today's weather" a valid Markov state? (b) What states would work, and how many are there? (c) How many nonzero entries can each row of the new transition matrix have?
+++
(a) Knowing today isn't enough to give tomorrow's probabilities; yesterday matters too, so the Markov property fails. (b) Pairs (yesterday, today): $3^2 = 9$ states. (c) At most 3: from $(x, y)$ the next state must be $(y, z)$, and $z$ has 3 possible values.
:::

:::check 5. A chain that cycles
$A = \begin{pmatrix} 0 & 1 & 0 \\ 0 & 0 & 1 \\ 1 & 0 & 0 \end{pmatrix}$ sends 1 → 2 → 3 → 1. (a) Find a stationary distribution. (b) Is it a limiting distribution? (c) You run 1,000 simulations of 300 steps from state 1 and record each final state. What fraction are state 1? (d) One run of 300,000 steps, recording every state?
+++
(a) $\left(\frac13, \frac13, \frac13\right)$: each state passes all its probability to the next, so equal shares stay equal. (b) No. From state 1 the distribution cycles through $(1,0,0)$, $(0,1,0)$, $(0,0,1)$ forever. (c) 300 is a multiple of 3, so **100%** are back in state 1. (d) About **1/3** in each state: one long run's share of time matches the stationary distribution, even though there's no limit. This is lesson 10.3's activity with three states.
:::

:::check 6. Metropolis
You want samples from a density proportional to $e^{-x^2/2}$ (a normal curve without its constant), with symmetric proposals. (a) Current $x = 0.5$, proposed $y = 1.5$: acceptance probability? (b) The reverse move? (c) If the move in (a) is rejected, what's recorded? (d) Why don't you need the constant $\frac{1}{\sqrt{2\pi}}$?
+++
(a) $\dfrac{e^{-1.5^2/2}}{e^{-0.5^2/2}} = e^{-(2.25 - 0.25)/2} = e^{-1} \approx 0.368$, so accept with probability $e^{-1}$. (b) $e^{+1} > 1$, so always accept. (c) $0.5$ again. (d) It cancels in the ratio.
:::

:::check 7. PageRank on three pages
Page A links to B; page B links to A and C; page C links to A. A surfer follows a random link on each page. (a) Write the transition matrix. (b) Find each page's PageRank. (c) Which page ranks highest, and does that match counting incoming links?
+++
(a) States (A, B, C): $A = \begin{pmatrix} 0 & 1 & 0 \\ 0.5 & 0 & 0.5 \\ 1 & 0 & 0 \end{pmatrix}$.
(b) Columns give $\pi_B = \pi_A$, $\pi_C = 0.5\pi_B$, and $\pi_A = 0.5\pi_B + \pi_C$ (which then holds automatically). So $\pi = (0.4, 0.4, 0.2)$.
(c) A and B tie at 0.4. A has two incoming links and B has one, but B's single link comes from A, which sends all its traffic to B. Counting links alone would rank A above B.
:::

## Mock final

Eight questions in the final's style: three on Weeks 1–7 and five on Weeks 8–10. Set a timer for **110 minutes**, use only your draft sheets, and leave anything unsimplified that would need a calculator. Solutions are folded under each question; the numeric parts are also on the Practice tab.

:::example Q1. Guessing on a quiz (Weeks 3 and 8)
A student guesses on all 10 questions of a true/false quiz. (a) Probability of exactly 8 correct (leave unsimplified)? (b) Probability of 8 or more? (c) Another student scores 8. Test at $\alpha = 0.05$ whether she's doing better than guessing, using the exact binomial distribution.
+++
(a) $\binom{10}{8}(0.5)^{10} = \dfrac{45}{1024}$.
(b) $\dfrac{\binom{10}{8} + \binom{10}{9} + \binom{10}{10}}{1024} = \dfrac{45 + 10 + 1}{1024} = \dfrac{56}{1024} \approx 0.055$.
(c) $H_0: p = 0.5$, $H_A: p > 0.5$ ("better than guessing" is one direction). The p-value is (b), $\approx 0.055 > 0.05$: fail to reject. 8 of 10 isn't quite enough evidence she's not guessing; 9 of 10 would be ($11/1024 \approx 0.011$). Notice how close it is: this is why "fail to reject" doesn't mean "she's guessing."
:::

:::example Q2. Filling bottles (Weeks 6 and 8)
A machine fills bottles with mean 500 ml and SD 4 ml. (a) For a random sample of 16 bottles, what is $P(\bar X < 498)$? (b) An inspector's 16 bottles average 497.5 ml. Assuming the SD is still 4, is there evidence at $\alpha = 0.05$ that the mean has changed?
+++
(a) The Central Limit Theorem gives $\bar X \approx N(500, 4/\sqrt{16} = 1)$. $P(\bar X < 498) = \Phi\left(\frac{498 - 500}{1}\right) = \Phi(-2) \approx 0.0228$.
(b) $H_0: \mu = 500$, $H_A: \mu \ne 500$ ("changed"). With $\sigma$ known, $z = \frac{497.5 - 500}{1} = -2.5$. Two-sided $p = 2\Phi(-2.5) \approx 2(0.0062) = 0.0124 < 0.05$: reject. There's evidence the mean fill has changed. (With $\sigma$ unknown and $s = 4$, this would be a t-test with 15 df: $|t| = 2.5 > 2.131$, same decision.)
:::

:::example Q3. A joint table (Week 5)
$X$ and $Y$ are each 0 or 1, with $P(0,0) = 0.3$, $P(0,1) = 0.2$, $P(1,0) = 0.1$, $P(1,1) = 0.4$. (a) The marginals? (b) $\text{Cov}(X, Y)$? (c) Are $X$ and $Y$ independent? (d) $P(Y = 1 \mid X = 1)$?
+++
(a) $P(X = 1) = 0.1 + 0.4 = 0.5$; $P(Y = 1) = 0.2 + 0.4 = 0.6$.
(b) $E[XY] = P(1,1) = 0.4$, so $\text{Cov} = 0.4 - (0.5)(0.6) = 0.1$.
(c) No: $P(1,1) = 0.4 \ne P(X=1)P(Y=1) = 0.3$. (Nonzero covariance already proves it.)
(d) $0.4/0.5 = 0.8$.
:::

:::example Q4. A one-sample t-test and its interval (Weeks 7 and 8)
A company claims its app loads in 50 ms on average. You suspect it's **slower**. 16 measurements give $\bar x = 52.4$ ms and $s = 4$ ms. (a) Hypotheses? (b) Test statistic and degrees of freedom? (c) Bracket the p-value with the t table (15 df: 1.753 for 0.05 in one tail, 2.131 for 0.025, 2.602 for 0.01) and conclude at 0.05. (d) Give the 95% confidence interval and say whether it agrees with a two-sided test.
+++
(a) $H_0: \mu = 50$, $H_A: \mu > 50$ ("slower" means a longer load time).
(b) $t = \dfrac{52.4 - 50}{4/\sqrt{16}} = \dfrac{2.4}{1} = 2.4$, with 15 degrees of freedom.
(c) $2.131 < 2.4 < 2.602$, so the right-tail p-value is between 0.01 and 0.025 (it's about 0.015). Reject: evidence the mean load time is above 50 ms.
(d) $52.4 \pm 2.131 \times 1 = (50.27,\ 54.53)$. It excludes 50, so a two-sided test at 0.05 would also reject.
:::

:::example Q5. Reading a test (Week 8)
A spam filter tests $H_0$: "this message is legitimate." (a) Describe a Type I and a Type II error. Which is usually worse for email, and why? (b) A study of 2 million emails finds a new filter catches 0.1% more spam than the old one, with $p < 0.0001$. What does the p-value tell you, and should the company switch? (c) A classmate says "$p = 0.04$ means there's a 4% chance the null is true." Correct them in one sentence.
+++
(a) Type I: flagging a legitimate message as spam (a false positive; you might miss an important email). Type II: letting spam through (a false negative; an annoyance). Type I is usually worse for email, which is why filters are tuned to be cautious, but it depends on the user.
(b) If the filters were equally good, a difference this large would be very unlikely, so the improvement is almost certainly real. But 0.1% is tiny: with 2 million emails even a trivial effect is significant. Whether to switch is a practical question (cost, other features), not answered by the p-value.
(c) The p-value is the probability of data at least this extreme **assuming** the null is true, not the probability that the null is true.
:::

:::example Q6. A beta prior, then a continuous one (Week 9)
(a) Your prior for a coin's heads probability $\theta$ is Beta(3, 2). You flip 10 times and see 4 heads. Posterior? Posterior mean? (b) Why is the posterior mean not 0.4? (c) A different prior, $f(\theta) = 2\theta$ on $[0, 1]$. One flip lands tails. Find the normalized posterior and $P(\theta > \frac12 \mid \text{tails})$.
+++
(a) 4 heads, 6 tails: Beta(3 + 4, 2 + 6) = **Beta(7, 8)**, mean $\frac{7}{15} \approx 0.467$.
(b) The prior (mean $\frac35$, worth about 5 imaginary flips) pulls the estimate from the data's 0.4 toward 0.6. The posterior mean is a weighted average: $\frac{5}{15}(0.6) + \frac{10}{15}(0.4) = \frac{7}{15}$.
(c) Likelihood $1 - \theta$; unnormalized posterior $2\theta(1 - \theta)$; $\int_0^1 2\theta(1-\theta)\,d\theta = 2\left(\frac12 - \frac13\right) = \frac13$, so the posterior is $6\theta(1 - \theta)$, which is Beta(2, 2). It's symmetric about $\frac12$, so $P(\theta > \frac12) = \frac12$. (The prior gave $\frac34$; one tail pulled it down.)
:::

:::example Q7. Which coin? (Week 9)
A drawer has a fair coin and a coin that lands heads with probability $\frac34$. You pick one at random and flip it twice: H, H. (a) Make the update table and find $P(\text{fair} \mid \text{HH})$. (b) Probability the next flip is heads?
+++
(a)

| Coin | Prior | Likelihood of HH | Prior × likelihood | Posterior |
|---|---|---|---|---|
| fair | 1/2 | 1/4 | 1/8 = 4/32 | 4/13 |
| biased | 1/2 | 9/16 | 9/32 | 9/13 |
| total | 1 | | 13/32 | 1 |

$P(\text{fair} \mid \text{HH}) = \frac{4}{13} \approx 0.31$.
(b) Posterior predictive: $\frac{4}{13} \cdot \frac12 + \frac{9}{13} \cdot \frac34 = \frac{8}{52} + \frac{27}{52} = \frac{35}{52} \approx 0.67$.
:::

:::example Q8. Where a student studies (Week 10)
Each day a student studies at the Library (L) or Home (H). After a library day, she goes back to the library with probability 0.6; after a home day, she goes to the library with probability 0.2. (a) Transition matrix with states (L, H)? (b) She's at the library today. Probability she's there two days from now? (c) The stationary distribution? (d) Is it also the limiting distribution? Why? (e) Does "Markov" mean tomorrow is independent of today here?
+++
(a) $A = \begin{pmatrix} 0.6 & 0.4 \\ 0.2 & 0.8 \end{pmatrix}$.
(b) $0.6(0.6) + 0.4(0.2) = 0.36 + 0.08 = 0.44$.
(c) $0.4\pi_L = 0.2\pi_H$, so $\pi_H = 2\pi_L$: $\pi = \left(\frac13, \frac23\right)$.
(d) Yes. Every entry of $A$ is positive, so the chain can't get stuck or cycle; $v_0A^n \to \left(\frac13, \frac23\right)$ from any start.
(e) No. Tomorrow depends on today (0.6 vs 0.2); it just doesn't also depend on earlier days.
:::

**Scoring yourself:** count a part right only if the setup is right and the expression is complete. The final's partial credit likely rewards the setup (hypotheses, table, matrix) even when the arithmetic slips, so on the real thing, always write the setup first.

## The last 30 minutes before the exam

Not for learning, just loading the patterns:

- Week 8: "different from" is two-sided; one-proportion SE uses $p_0$; t has $n - 1$ df; finish with a sentence in context.
- Week 9: posterior ∝ likelihood × prior; check it integrates to 1; Beta($a, b$) + $h$, $t$ → Beta($a + h$, $b + t$).
- Week 10: rows are "from" and sum to 1; $\pi A = \pi$ plus $\sum \pi_i = 1$; Metropolis records the current state again on rejection.
- Every question: write the setup first, then the expression, then simplify only if it's easy.

:::pitfalls
- **Choosing one-sided or two-sided from the data** instead of the wording. The Final page's battery problem flips on this.
- **Using $\hat p$ in the one-proportion SE.** The test uses $p_0$.
- **"Accept $H_0$"** or "proved no effect." Write "fail to reject; not enough evidence that…".
- **Reading p as $P(H_0)$**, or $1 - p$ as $P(H_A)$.
- **A posterior that doesn't integrate to 1.** Check every one; lesson 9.3's posted answer fails this check.
- **Beta exponents off by one:** Beta($a, b$) is $\theta^{a-1}(1-\theta)^{b-1}$.
- **Adding $n$ instead of the tails** to the beta's second parameter.
- **Columns summing to 1** in a transition matrix, or reading $(A^n)_{ij}$ as "from $j$ to $i$."
- **Forgetting $\sum \pi_i = 1$** when solving $\pi A = \pi$.
- **Assuming stationary means limiting.** A cycling chain has a stationary distribution and no limit.
- **Leaving a conclusion without context.** End every test with a sentence about the batteries, clicks or coins.
- **Spending sheet space on Python** or on the optional tests. Neither is on the exam.
:::

:::connect
- **Weeks 1–4 → 8:** the binomial gives the exact test; the normal table gives every z p-value.
- **Weeks 5–7 → 8:** the Central Limit Theorem and standard errors make the test statistics; a confidence interval is a test that also shows the plausible values.
- **Week 2 → 9:** Bayes' theorem with a table instead of a tree; the denominator is the law of total probability.
- **Week 8 ↔ 9:** a p-value is $P(\text{data} \mid H_0)$; a posterior is $P(H_0 \mid \text{data})$.
- **Week 2 → 10:** each step of a Markov chain is the law of total probability; the matrix is the bookkeeping.
- **Week 9 → 10:** Metropolis samples a posterior without its normalizing constant, so the hardest step of Week 9 disappears.
- **Week 6 → 10:** a simulated chain's long-run share of time settles down by the law of large numbers.
:::

:::sheet
**Side 3 · Week 8.** Four steps: $H_0$ (=, parameter) vs $H_A$ → null model → p-value → decide and conclude in context. Side from the **wording**, chosen before data: "different" ≠, "more" >, "less/inflated" <.

**p-value** $= P(\text{at least as extreme} \mid H_0)$; reject if $p \le \alpha$. Fail to reject ≠ accept. Not $P(H_0)$.

**One proportion:** $z = \frac{\hat p - p_0}{\sqrt{p_0(1-p_0)/n}}$; $np_0, n(1-p_0) \ge 5$–10. **Exact:** $X \sim$ Bin$(n, p_0)$, sum the tail; two-sided with $p_0 = \frac12$: double.

**One mean, σ unknown:** $t = \frac{\bar x - \mu_0}{s/\sqrt n}$, df $n - 1$; bracket p with the t table. σ known: z with $\sigma/\sqrt n$.

**Critical z:** 1.645 (one-sided .05), 1.96 (two-sided .05), 2.576 (two-sided .01). Two-sided test at .05 rejects ⇔ $\mu_0$ outside the 95% CI.

**Errors:** Type I = reject a true $H_0$ (false positive, prob α). Type II = miss a false $H_0$ (β). Power $1 - \beta$ ↑ with $n$, effect, α. Worse one depends on context.

**Reading p:** significant ≠ important (huge $n$); smaller p ≠ bigger effect; $m$ tests at .05 → $1 - 0.95^m$ chance of a false positive.

**Side 4 · Week 9.** Posterior ∝ likelihood × prior. Table: prior · likelihood · product · ÷ total. Total = $P(D)$. Equal priors ⇒ posterior ∝ likelihood. Predictive: $\sum P(D_2 \mid H)P(H \mid D_1)$. Odds: posterior odds = prior odds × $\frac{P(D \mid H_1)}{P(D \mid H_2)}$.

**Continuous:** likelihood $\theta^h(1-\theta)^t$; normalize with $\int_0^1$ (expand; $\int\theta^k = \frac{1}{k+1}$); probabilities are areas. **Beta($a, b$)** $\propto \theta^{a-1}(1-\theta)^{b-1}$, constant $\frac{(a+b-1)!}{(a-1)!(b-1)!}$, mean $\frac{a}{a+b}$, mode $\frac{a-1}{a+b-2}$. **Update:** + $h$ heads, $t$ tails → Beta($a+h$, $b+t$). Prior ≈ $a + b$ imaginary flips. Credible interval = a probability about θ.

**Week 10.** Markov: next depends only on now (not independence). $A_{ij} = P(i \to j)$, rows sum to 1. $v_{n+1} = v_nA$, $v_n = v_0A^n$, $(A^n)_{ij}$ = $n$-step. Two-state recurrence $p_{n+1} = ap_n + b(1 - p_n)$, fixed point $\frac{b}{1 - a + b}$. **Stationary:** $\pi A = \pi$, $\sum\pi_i = 1$; two states with leave rates $a, b$: $\left(\frac{b}{a+b}, \frac{a}{a+b}\right)$. **Limiting** ⇒ stationary, not conversely (cycles; identity). All entries of some $A^k$ positive ⇒ limit. Memory of $k$ days → state = last $k$ days.

**Simulation:** final states of many runs ≈ $v_n$; one long run's share ≈ π; burn-in. PageRank = stationary probability of a random surfer. **Metropolis:** accept $\min\left(1, \frac{\pi(y)}{\pi(x)}\right)$; reject → record $x$ again; the constant cancels; samples are correlated.

**Values:** Φ(1) .8413, Φ(1.28) .8997, Φ(1.645) .95, Φ(1.96) .975, Φ(2) .9772, Φ(2.33) .9901, Φ(2.576) .995. t (.05 / .025 one tail): df 7 1.895/2.365; 9 1.833/2.262; 14 1.761/2.145; 15 1.753/2.131; 19 1.729/2.093; 24 1.711/2.064; 29 1.699/2.045.
:::

```cards
- id: fin-when
  q: When, where and what's allowed on the Math 270 final?
  a: "Thu 12/10, 2:30–4:20, B204. Two handwritten sheets, both sides; no calculator; about 6–8 questions; cumulative with an emphasis on Weeks 8–10."
  tag: fact
- id: fin-unsimp
  q: How do you finish a p-value question without a calculator?
  a: "Write it as an expression ($2\\Phi(-2.31)$, `2*t.cdf(t, df)`, a binomial sum), then bracket it against a critical value (1.96, a t-table entry) to make the decision."
  tag: concept
- id: fin-side
  q: How do you decide one-sided vs two-sided?
  a: "From the question's wording, before computing: \"different\" is two-sided; \"more/increased\" is >; \"less/inflated\" is <."
  tag: trap
- id: fin-which
  q: Proportion or mean, z or t?
  a: "A count of successes → one-proportion z (or exact binomial). Measurements with σ unknown → one-sample t with $n - 1$ df."
  tag: compare
- id: fin-check1
  q: What's the one check every posterior must pass?
  a: "It sums or integrates to 1. (Lesson 9.3's posted $35\\theta^3(1-\\theta)^2$ fails; the answer is $60\\theta^3(1-\\theta)^2$.)"
  tag: trap
- id: fin-beta
  q: Beta(a, b) prior, h heads and t tails. Posterior and its mean?
  a: "Beta($a + h$, $b + t$); mean $\\frac{a + h}{a + b + h + t}$."
  tag: formula
- id: fin-rows
  q: In a transition matrix, what sums to 1, and what does $(A^n)_{ij}$ mean?
  a: "Each row (from state $i$). $(A^n)_{ij}$ = probability of being in $j$ after $n$ steps starting from $i$."
  tag: formula
- id: fin-stat
  q: How do you find a stationary distribution by hand?
  a: "Write $\\pi A = \\pi$ one column at a time, use the easy ones to get ratios, then scale with $\\sum \\pi_i = 1$. Two states: $\\left(\\frac{b}{a+b}, \\frac{a}{a+b}\\right)$."
  tag: algorithm
- id: fin-metro
  q: Metropolis in two lines?
  a: "Accept a symmetric proposal $x \\to y$ with probability $\\min\\left(1, \\frac{\\pi(y)}{\\pi(x)}\\right)$; on rejection record $x$ again. The normalizing constant cancels."
  tag: algorithm
- id: fin-sheets
  q: A layout for the four sides of notes?
  a: Side 1 = your Exam 1 sheet (Weeks 1–4), side 2 = your Exam 2 sheet (Weeks 5–7), side 3 = Week 8, side 4 = Weeks 9–10 plus z and t values.
  tag: fact
- id: fin-ec
  q: What's the course-evaluation extra credit, and when is it due?
  a: +2 points on the final for posting your course-evaluation confirmation on Canvas by Mon 12/7, 11:59 pm.
  tag: fact
```

```practice
- type: num
  id: fin-w10a
  level: 1
  q: "Week 10 set #1: $A = \\begin{pmatrix}0.9 & 0.1\\\\0.7 & 0.3\\end{pmatrix}$ for (Working, Broken). Broken today: probability it's working two mornings from now?"
  answer: 0.84
  tol: 0.002
  solution: "Row B, column W of $A^2$: $0.7(0.9) + 0.3(0.7) = 0.63 + 0.21 = 0.84$."
- type: num
  id: fin-w10b
  level: 1
  q: "Same machine. Long-run fraction of mornings it's working? (Fraction allowed.)"
  answer: 7/8
  value: 0.875
  tol: 0.002
  solution: "Leave rates $a = 0.1$, $b = 0.7$: $\\pi_W = \\frac{0.7}{0.8} = \\frac78$."
- type: num
  id: fin-w10c
  level: 2
  q: "Week 10 set #2: $A = \\begin{pmatrix}0.5 & 0.5 & 0\\\\0.25 & 0.5 & 0.25\\\\0 & 0.5 & 0.5\\end{pmatrix}$, start in the first state. Probability of being in the third state after 2 steps?"
  answer: 0.125
  tol: 0.002
  solution: "$v_1 = (0.5, 0.5, 0)$; third entry of $v_2$: $0.5 \\cdot 0 + 0.5 \\cdot 0.25 + 0 \\cdot 0.5 = 0.125$."
- type: num
  id: fin-w10d
  level: 2
  q: "Same chain. Stationary probability of the middle state?"
  answer: 1/2
  value: 0.5
  tol: 0.002
  solution: "$m = 2l$ and $r = l$, so $\\pi = (\\frac14, \\frac12, \\frac14)$."
- type: num
  id: fin-w10e
  level: 2
  q: "Week 10 set #3: $p_{n+1} = 0.7p_n + 0.2(1 - p_n)$. Long-run value of $p_n$?"
  answer: 0.4
  tol: 0.002
  solution: "$p_{n+1} = 0.5p_n + 0.2$; the fixed point solves $p = 0.5p + 0.2$, so $p = 0.4$."
- type: num
  id: fin-w10f
  level: 2
  q: "Week 10 set #4: weather is sunny, cloudy or rainy, and tomorrow depends on today and yesterday. How many states does the Markov chain need?"
  answer: 9
  tol: 0.001
  solution: "States are (yesterday, today) pairs: $3^2 = 9$."
- type: num
  id: fin-w10g
  level: 2
  q: "Week 10 set #6: target $\\propto e^{-x^2/2}$, symmetric proposals, current $x = 0.5$, proposed $y = 1.5$. Acceptance probability? (Expression allowed.)"
  answer: e^-1
  value: 0.367879
  tol: 0.01
  answerText: "e^(−1) ≈ 0.368"
  solution: "$\\frac{e^{-2.25/2}}{e^{-0.25/2}} = e^{-1}$."
- type: num
  id: fin-w10h
  level: 3
  q: "Week 10 set #7: A → B; B → A and C; C → A. PageRank of page C?"
  answer: 0.2
  tol: 0.002
  solution: "$\\pi_B = \\pi_A$, $\\pi_C = 0.5\\pi_B$: $\\pi = (0.4, 0.4, 0.2)$."
- type: num
  id: fin-q1
  level: 2
  q: "Mock Q1: guessing on 10 true/false questions. $P(\\text{8 or more correct})$? (Fraction allowed.)"
  answer: 56/1024
  value: 0.0546875
  tol: 0.01
  solution: "$(45 + 10 + 1)/1024 = 56/1024 \\approx 0.055$, which is above 0.05, so 8 of 10 doesn't reject \"guessing\" at the 5% level."
- type: num
  id: fin-q2
  level: 1
  q: "Mock Q2: mean 500, SD 4, $n = 16$. $P(\\bar X < 498)$? (Use $\\Phi(-2) = 0.0228$.)"
  answer: 0.0228
  tol: 0.01
  solution: "Standard error $4/\\sqrt{16} = 1$; $z = -2$; $\\Phi(-2) \\approx 0.0228$."
- type: num
  id: fin-q3
  level: 1
  q: "Mock Q3: $P(0,0) = 0.3$, $P(0,1) = 0.2$, $P(1,0) = 0.1$, $P(1,1) = 0.4$. $\\text{Cov}(X, Y)$?"
  answer: 0.1
  tol: 0.002
  solution: "$E[XY] = 0.4$, $E[X] = 0.5$, $E[Y] = 0.6$: $0.4 - 0.3 = 0.1$."
- type: num
  id: fin-q4
  level: 1
  q: "Mock Q4: $n = 16$, $\\bar x = 52.4$, $s = 4$, claim $\\mu = 50$. Test statistic?"
  answer: 2.4
  tol: 0.002
  answerText: "2.4 (15 df)"
  solution: "$t = 2.4/(4/4) = 2.4$ with 15 degrees of freedom; one-sided p between 0.01 and 0.025."
- type: mc
  id: fin-q5
  level: 2
  q: "Mock Q5: 2 million emails, the new filter catches 0.1% more spam, $p < 0.0001$. Best reading?"
  choices: ["The new filter is much better", "The improvement is very likely real but may be too small to matter", "There's a 0.01% chance the filters are equal", "The test made a Type II error"]
  answer: 1
  solution: "A huge sample makes a tiny effect significant. Statistical significance ≠ practical importance, and the p-value isn't the probability that $H_0$ is true."
- type: num
  id: fin-q6
  level: 1
  q: "Mock Q6: Beta(3, 2) prior, 4 heads and 6 tails. Posterior mean? (Fraction allowed.)"
  answer: 7/15
  value: 0.466667
  tol: 0.005
  solution: "Beta(7, 8), mean $7/15 \\approx 0.467$."
- type: num
  id: fin-q6c
  level: 2
  q: "Mock Q6(c): prior $f(\\theta) = 2\\theta$, one tails. The posterior is $c\\,\\theta(1-\\theta)$. What is $c$?"
  answer: 6
  tol: 0.001
  solution: "$\\int_0^1 2\\theta(1-\\theta)\\,d\\theta = \\frac13$, so the posterior is $6\\theta(1-\\theta)$."
- type: num
  id: fin-q7
  level: 2
  q: "Mock Q7: fair coin or a $\\frac34$-heads coin, equally likely; H, H. $P(\\text{fair} \\mid \\text{HH})$? (Fraction allowed.)"
  answer: 4/13
  value: 0.307692
  tol: 0.005
  solution: "Numerators $\\frac12 \\cdot \\frac14 = \\frac{4}{32}$ and $\\frac12 \\cdot \\frac{9}{16} = \\frac{9}{32}$: $\\frac{4}{13}$."
- type: num
  id: fin-q7b
  level: 3
  q: "Same coins. Probability the next flip is heads? (Fraction allowed.)"
  answer: 35/52
  value: 0.673077
  tol: 0.005
  solution: "$\\frac{4}{13} \\cdot \\frac12 + \\frac{9}{13} \\cdot \\frac34 = \\frac{35}{52} \\approx 0.67$."
- type: num
  id: fin-q8
  level: 1
  q: "Mock Q8: $A = \\begin{pmatrix}0.6 & 0.4\\\\0.2 & 0.8\\end{pmatrix}$ for (Library, Home). Library today: probability she's at the library two days from now?"
  answer: 0.44
  tol: 0.002
  solution: "$0.6(0.6) + 0.4(0.2) = 0.44$."
- type: num
  id: fin-q8c
  level: 1
  q: "Same chain. Long-run fraction of library days? (Fraction allowed.)"
  answer: 1/3
  value: 0.333333
  tol: 0.005
  solution: "$0.4\\pi_L = 0.2\\pi_H$, so $\\pi = (\\frac13, \\frac23)$."
```
