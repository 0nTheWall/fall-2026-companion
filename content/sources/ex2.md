---
id: st-ex2
week: 8
order: 7.5
mark: "Ex2"
title: Exam 2 review
subtitle: "Thursday 11/12, 2:30–4:20, B204. Weeks 5–7, one handwritten one-sided note sheet, no calculator"
dates: "Built 11/9 from the Exam 2 information page (last updated 11/6) and the 11/9 reminder"
book: "Instructor's Exam 2 information page (19 practice problems with solutions); MIT 18.05 practice exam 1 problems 47, 52, 53, 57, 62, 63, 70, 73, 74"
exams: ["Exam 2 (Thu 11/12)"]
status: "Checked 11/9 against the Exam 2 page, lessons 5.1–7.5, Homework 5–7 and every posted solution"
---

:::overview
Exam 2 covers **Weeks 5–7**: joint distributions, independence and covariance (Week 5), sampling distributions and the Central Limit Theorem (Week 6), and confidence intervals and the bootstrap (Week 7). It "may draw from ideas from previous weeks," which in practice means expected value, variance and the normal distribution. Expect **about 6–8 questions**. **Week 8 (hypothesis testing) is not on it**: the instructor is posting it early this week but says he doesn't expect anyone to look at it until after the exam.

The rules are the same as Exam 1: **no calculator** and **one handwritten, one-sided sheet** (8.5 × 11 in). Where a step would need a calculator, the question will tell you to **leave it unsimplified**. You don't need to memorize Python formatting.

How to spend the three days left, in order of payoff:

1. **The 19 practice problems on the Exam 2 page, closed-book**, then check against his solutions. They are the closest thing to the exam, and every solution on that page checks out (see "Posted solutions" below).
2. **Homework 5 and 6 and the lesson practice problems.** Solutions for both homeworks are posted. Homework 7's are coming soon.
3. **Your graded Exam 1 on Gradescope** (through the Canvas menu). The 11/9 announcement says many people haven't opened it; his comments are on the individual problem numbers.
4. **MIT 18.05 practice problems 47, 52, 53, 57, 62, 63, 70, 73, 74** (he stars 73 and 74 without saying why).
5. **This page's Practice tab as a timed mock**, with only your note sheet.
6. **Write your sheet last.** This page's study sheet (on the Reference tab) is a draft sized for one side.
:::

## Logistics

| | Exam 2 |
|---|---|
| **When** | **Thursday Nov 12, 2:30–4:20** (110 minutes) |
| **Where** | **B204**, the same room as Exam 1 |
| **Covers** | Weeks 5–7, possibly using ideas from Weeks 1–4. Not Week 8 |
| **Allowed** | **One sheet of notes, one side, handwritten**, 8.5 × 11 in. No calculator |
| **Format** | About 6–8 questions. Calculator steps are left unsimplified |

Links (Canvas needs you signed in):

- [Exam 2 information page](https://bc.instructure.com/courses/2737084/pages/exam-2-information), with the 19 practice problems and solutions
- [Homework 5 solutions](https://bc.instructure.com/courses/2737084/pages/homework-5-solutions) and [Homework 6 solutions](https://bc.instructure.com/courses/2737084/pages/homework-6-solutions)
- [MIT 18.05 practice exam problems](https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/resources/mit18_05_s22_prac_exam01_all_pdf) and [their solutions](https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/resources/mit18_05_s22_prac_exam01_all_sol_pdf). The file is called "Exam 1" at MIT, but problems 46–74 are its sections on named distributions, joint distributions and the Central Limit Theorem.

:::conv What "unsimplified" means on this exam
His solution to the Central Limit Theorem practice problem ends by saying `norm.cdf()` is also valid on an exam. So `1 - norm.cdf(62, 60, 2)` is a complete final answer, and so is $1 - \Phi(1)$. Either way, the points are in the setup: say what's random, its mean and its SD, then standardize. His note covers `norm.cdf`; writing `t.ppf(0.975, 15)` in place of a $t^*$ value is the same idea, but if the exam prints $t^*$, use the printed number.
:::

## What the practice problems say the exam looks like

The 19 problems on the Exam 2 page, grouped by type, with where each idea is taught on this site:

| Type of question | His practice problems | Where |
|---|---|---|
| Joint PMF table: marginals, independence, a conditional probability, covariance | Joint discrete distribution; "if X and Y are independent" | [Week 5](#st.sec.st-w5.notes) and "Joint tables in five moves" below |
| Uniform on a region: sketch it, then $P(A)$, $P(B)$, $P(A \mid B)$, independence of the events | The 4 × 4 square | "Uniform on a region" below |
| Central Limit Theorem probability for an average | Mean 60, SD 12, $n = 36$ | [Week 6](#st.sec.st-w6.notes) |
| Spread and normal approximation of a sample proportion $\hat p$ | $p = 0.6$, $n = 100$ (starred) | "The sample proportion" below |
| Describe or sketch the population vs averages of $n = 4$ and $n = 100$; what the Law of Large Numbers and the Central Limit Theorem each say | Wait times, twice; the Central Limit Theorem multiple choice | "Three distributions, two theorems" below |
| Confidence interval for a proportion and what "95%" means | 120 of 500 customers; the interpretation multiple choice | [Week 7](#st.sec.st-w7.notes) |
| What makes a confidence interval wider | The width multiple choice | "What moves the width" below |
| Bootstrap: what's resampled, valid resamples, percentile intervals, comparing to a claimed value, effect of $n$, pros and cons | **Seven problems** | "The bootstrap" below |
| Sampling methods: simple random, stratified, cluster, convenience | Three scenarios | "Sampling methods" below (not in any lesson) |

Two things stand out. **The bootstrap gets seven of the 19 problems**, more than any other topic, and most of them ask you to explain rather than compute. And **almost every problem has an "explain" or "interpret" part**, so practice writing one or two complete sentences, not just numbers.

## Answering without a calculator

Write the setup, plug in, and stop when the arithmetic stops being easy:

| Situation | Leave it as |
|---|---|
| Covariance from a table | Fractions stay easy: $\frac{27}{8} - \left(\frac{15}{8}\right)^2 = -\frac{9}{64}$ |
| Average above a cutoff | $P\!\left(Z > \frac{62 - 60}{12/\sqrt{36}}\right) = 1 - \Phi(1)$, or `1 - norm.cdf(62, 60, 2)` |
| Average between two cutoffs | $\Phi(0.5) - \Phi(-1)$ |
| SD of $\hat p$ | $\sqrt{\frac{0.6 \cdot 0.4}{100}}$ (that's $\sqrt{0.0024}$, not a nice number) |
| Confidence interval for a proportion | $0.24 \pm 1.96\sqrt{\frac{0.24 \cdot 0.76}{500}}$ |
| Confidence interval for a mean, $\sigma$ unknown | $8.2 \pm t^*\,\frac{1.4}{\sqrt{16}}$ with $t^*$ for 15 degrees of freedom |
| Probability on a uniform region | An area ratio: $\frac{\frac12 \cdot 4 \cdot 4}{16}$ |
| Bootstrap percentile interval | No arithmetic: read off two percentiles |

The normal values worth knowing cold, because when $z$ comes out as a round number you can finish:

| $z$ | 0.5 | 1 | 1.5 | 1.645 | 1.96 | 2 | 2.576 | 3 |
|---|---|---|---|---|---|---|---|---|
| $\Phi(z)$ | 0.6915 | 0.8413 | 0.9332 | 0.95 | 0.975 | 0.9772 | 0.995 | 0.9987 |

Use $\Phi(-z) = 1 - \Phi(z)$ for negatives. Critical values: 90% → 1.645, 95% → 1.96, 99% → 2.576.

## Joint tables in five moves

The joint table question (his joint-PMF practice problem, lesson 5.1, Homework 5 #3) always runs the same way:

1. **Marginals.** Add across each row for $p_X$ and down each column for $p_Y$. Each set should total 1; if not, you've misread the table.
2. **Independence.** Compare each cell $p(x,y)$ with $p_X(x)\,p_Y(y)$. **One mismatch proves dependence**, and a cell with probability 0 whose row and column both have positive totals is the fastest mismatch to find. To prove independence you'd have to check **every** cell.
3. **Conditional probability.** $P(X = x \mid Y = y) = \frac{p(x,y)}{p_Y(y)}$: divide by the marginal of the variable you're **given**.
4. **Covariance.** $\text{Cov}(X,Y) = E[XY] - E[X]E[Y]$, where $E[XY] = \sum x\,y\,p(x,y)$ over the cells (zero cells drop out).
5. **Sanity check.** If the heavy cells pair big $x$ with big $y$, the covariance should be positive.

:::example A table where the first row fools you
| | $Y = 0$ | $Y = 1$ |
|---|---|---|
| $X = 0$ | $\frac18$ | $\frac18$ |
| $X = 1$ | $\frac14$ | $\frac18$ |
| $X = 2$ | $\frac18$ | $\frac14$ |

Find the marginals, decide whether $X$ and $Y$ are independent, find $P(X = 2 \mid Y = 1)$ and $\text{Cov}(X, Y)$.
+++
**Marginals.** $p_X(0) = \frac14$, $p_X(1) = \frac38$, $p_X(2) = \frac38$. $p_Y(0) = p_Y(1) = \frac12$. Both sets total 1.

**Independence.** The first row matches: $p(0,0) = \frac18 = \frac14 \cdot \frac12$, and the same for $p(0,1)$. But $p(1,0) = \frac14$ while $p_X(1)\,p_Y(0) = \frac38 \cdot \frac12 = \frac{3}{16}$. One mismatch, so **not independent**. If you'd only checked the first cell, you'd have gotten this wrong.

**Conditional.** $P(X = 2 \mid Y = 1) = \frac{p(2,1)}{p_Y(1)} = \frac{1/4}{1/2} = \frac12$.

**Covariance.** $E[X] = 0 + \frac38 + 2 \cdot \frac38 = \frac98$, $E[Y] = \frac12$. $E[XY]$ only gets contributions from cells with $x, y \ne 0$: $1 \cdot 1 \cdot \frac18 + 2 \cdot 1 \cdot \frac14 = \frac58$. So $\text{Cov} = \frac58 - \frac98 \cdot \frac12 = \frac{10}{16} - \frac{9}{16} = \frac{1}{16}$. Positive, as the heavy $(2,1)$ cell suggests.

If the question then asks for the correlation: $\text{Var}(X) = E[X^2] - E[X]^2 = \frac{15}{8} - \frac{81}{64} = \frac{39}{64}$, $\text{Var}(Y) = \frac14$, so $\rho = \frac{1/16}{\sqrt{39/64}\cdot\frac12} = \frac{1}{\sqrt{39}}$. Leave it there.
:::

:::check Covariance zero, so independent?
You compute $\text{Cov}(X,Y) = 0$ from a table. Can you conclude $X$ and $Y$ are independent?
+++
No. Independence implies covariance 0, not the other way around. Covariance only measures a **linear** relationship; $Y = X^2$ with $X$ symmetric around 0 has covariance 0 and is completely determined by $X$. To show independence from a table, check every cell. This is also why "Cov(X, Y) = 1" is a wrong answer to his "if X and Y are independent" multiple choice: independence gives 0.
:::

Check your table answers with the calculator below: type the cells as fractions and it gives marginals, $E[X]$, $E[Y]$, the covariance, the correlation and an independence check.

:::tool joint
:::

## Uniform on a region: probability is area

When $(X, Y)$ is **uniform** on a region, the density is a constant, $\frac{1}{\text{area of the region}}$, so every probability is a ratio of areas. No integrals: triangles and trapezoids are enough. A conditional probability is a ratio inside the smaller region:

$$P(A \mid B) = \frac{\text{area}(A \cap B)}{\text{area}(B)}$$

because the total area cancels. His 4 × 4 square practice problem and Homework 5 #5 (Alicia and Bernardo) are both this.

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 268" role="img" aria-label="A 4 by 2 rectangle. Event A, X plus Y less than 2, is the triangle in the lower left corner with area 2. Event B, Y less than 1, is the bottom half with area 4. They overlap in a trapezoid of area 1.5." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><path d="M44.0,226.0 L444.0,226.0 L444.0,126.0 L44.0,126.0 Z" style="fill:var(--muted);fill-opacity:.16"/><path d="M44.0,226.0 L244.0,226.0 L44.0,26.0 Z" style="fill:var(--st);fill-opacity:.22"/><path d="M44.0,226.0 L244.0,226.0 L144.0,126.0 L44.0,126.0 Z" style="fill:var(--st);fill-opacity:.38"/><path d="M44.0,226.0 L444.0,226.0 L444.0,26.0 L44.0,26.0 Z" style="stroke:var(--body);stroke-width:1.5"/><line x1="44.0" y1="26.0" x2="244.0" y2="226.0" style="stroke:var(--st);stroke-width:2"/><line x1="44.0" y1="126.0" x2="444.0" y2="126.0" style="stroke:var(--muted);stroke-width:1.5;stroke-dasharray:5 4"/><text x="44.0" y="246" text-anchor="middle" style="fill:var(--muted);font-size:13px">0</text><text x="144.0" y="246" text-anchor="middle" style="fill:var(--muted);font-size:13px">1</text><text x="244.0" y="246" text-anchor="middle" style="fill:var(--muted);font-size:13px">2</text><text x="344.0" y="246" text-anchor="middle" style="fill:var(--muted);font-size:13px">3</text><text x="444.0" y="246" text-anchor="middle" style="fill:var(--muted);font-size:13px">4</text><text x="34" y="230.0" text-anchor="end" style="fill:var(--muted);font-size:13px">0</text><text x="34" y="130.0" text-anchor="end" style="fill:var(--muted);font-size:13px">1</text><text x="34" y="30.0" text-anchor="end" style="fill:var(--muted);font-size:13px">2</text><text x="444.0" y="264" text-anchor="end" style="fill:var(--muted);font-size:13px">x</text><text x="22" y="30.0" text-anchor="end" style="fill:var(--muted);font-size:13px">y</text><text x="62.0" y="184.0" style="fill:var(--body);font-size:13px">A ∩ B</text><text x="62.0" y="201.0" style="fill:var(--muted);font-size:13px">area 3/2</text><text x="54.0" y="88.0" style="fill:var(--body);font-size:13px">A only</text><text x="304.0" y="184.0" style="fill:var(--body);font-size:13px">B only</text><text x="169.0" y="101.0" style="fill:var(--muted);font-size:13px">x + y = 2</text><text x="452.0" y="130.0" style="fill:var(--muted);font-size:13px">y = 1</text><text x="274.0" y="64.0" style="fill:var(--body);font-size:13px">Rectangle: area 8, density 1/8</text><text x="274.0" y="82.0" style="fill:var(--muted);font-size:13px">A (triangle): area 2</text><text x="274.0" y="100.0" style="fill:var(--muted);font-size:13px">B (bottom half): area 4</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">Uniform on a region means every probability is an area divided by the total area. The darkest piece, where A and B overlap, is a trapezoid: parallel sides 2 and 1, height 1, so area (2 + 1)/2 = 3/2.</figcaption></figure>

:::example Uniform on a 4 × 2 rectangle
$(X, Y)$ is uniform on $0 \le x \le 4$, $0 \le y \le 2$. Let $A$ be $X + Y < 2$ and $B$ be $Y < 1$. Find $P(A)$, $P(B)$, $P(A \mid B)$, and decide whether $A$ and $B$ are independent.
+++
The rectangle has area $8$, so $f(x,y) = \frac18$ on it.

- $A$ is the triangle under $x + y = 2$, with legs 2 and 2: area $2$, so $P(A) = \frac28 = \frac14$.
- $B$ is the bottom half: area $4$, so $P(B) = \frac12$.
- $A \cap B$ is the trapezoid with parallel sides 2 (along $y = 0$) and 1 (along $y = 1$), height 1: area $\frac{2 + 1}{2} = \frac32$. So $P(A \cap B) = \frac{3/2}{8} = \frac{3}{16}$ and $P(A \mid B) = \frac{3/2}{4} = \frac38$.

**Not independent:** $P(A \mid B) = \frac38 \ne \frac14 = P(A)$. Equivalently, $\frac{3}{16} \ne \frac14 \cdot \frac12$.

Notice that $X$ and $Y$ **are** independent here: a constant density on a rectangle factors as $\frac14 \cdot \frac12$. But $A$ depends on both $X$ and $Y$, so it can still be dependent on $B$. Independence of the variables only guarantees independence for events where one is about $X$ alone and the other about $Y$ alone.
:::

:::check Reverse the condition
Same rectangle. What's $P(B \mid A)$, and why isn't it $\frac38$?
+++
$P(B \mid A) = \frac{\text{area}(A \cap B)}{\text{area}(A)} = \frac{3/2}{2} = \frac34$. You divide by the area of the event you're given, and $A$ is smaller than $B$. Three quarters of the triangle lies below $y = 1$, which matches the picture.
:::

## Earlier rules that will show up

The exam can "draw from ideas from previous weeks." These are the ones Weeks 5–7 lean on:

- $E[aX + b] = aE[X] + b$ and $\text{Var}(aX + b) = a^2\,\text{Var}(X)$: the $+b$ disappears, the $a$ is squared.
- $\text{Var}(X \pm Y) = \text{Var}(X) + \text{Var}(Y) \pm 2\,\text{Cov}(X,Y)$. Independent: the covariance term is 0, and variances **add** even for $X - Y$.
- $\rho = \frac{\text{Cov}(X,Y)}{\sigma_X\sigma_Y}$, always between $-1$ and $1$. $\text{Cov}(aX + b, cY + d) = ac\,\text{Cov}(X,Y)$.
- A Bernoulli($p$) variable has variance $p(1-p)$. A binomial count is a sum of $n$ of them, and $\hat p$ is their average, which is where $\sqrt{p(1-p)/n}$ comes from.
- Standardize with the **SD**, not the variance: $z = \frac{x - \mu}{\sigma}$.
- Overlapping counts (lesson 5.4, Homework 5 #6): if $X$ and $Y$ share some independent trials, $\text{Cov}(X,Y)$ is the variance of the shared part. Flip a coin 7 times, $X$ = heads in the first 4, $Y$ = heads in the last 4: they share flip 4, so $\text{Cov} = \frac14$, $\text{Var}(X) = \text{Var}(Y) = 4 \cdot \frac14 = 1$, and $\rho = \frac14$.

:::check Variance of a difference
$\text{Var}(X) = 4$, $\text{Var}(Y) = 9$, $\text{Cov}(X,Y) = -2$. Find $\text{Var}(X - Y)$.
+++
$4 + 9 - 2(-2) = 17$. Both minus signs matter: the difference flips the sign of the covariance term, and the covariance itself is negative.
:::

## Three distributions, two theorems

Two of his practice problems use the same setup: wait times that are **strongly right-skewed**, with mean 20 minutes and SD 12, and samples of size 4 and 100. One asks you to **sketch** the three distributions on one scale; the other asks you to describe them and say what each theorem contributes. Here is the sketch, drawn exactly:

<figure class="fig" style="margin:22px 0"><svg viewBox="0 0 600 340" role="img" aria-label="Three curves on the same 0 to 60 minute axis, all centered at 20. One wait time is right-skewed and spreads from 0 past 50. The average of 4 is narrower and slightly skewed. The average of 100 is a narrow symmetric bell between about 16 and 24." style="width:100%;height:auto;display:block;fill:none;stroke:none;stroke-width:0;font-family:inherit"><line x1="154" y1="94" x2="584" y2="94" style="stroke:var(--rule);stroke-width:1"/><path d="M155.3,94.0 L155.3,93.8 L156.5,93.3 L157.7,92.6 L158.8,91.8 L160.0,90.8 L161.2,89.7 L162.4,88.5 L163.6,87.2 L164.8,85.8 L166.0,84.4 L167.2,82.9 L168.4,81.3 L169.6,79.8 L170.8,78.1 L172.0,76.5 L173.2,74.8 L174.4,73.1 L175.6,71.4 L176.8,69.7 L178.0,68.0 L179.2,66.3 L180.3,64.6 L181.5,62.9 L182.7,61.3 L183.9,59.6 L185.1,58.0 L186.3,56.4 L187.5,54.8 L188.7,53.2 L189.9,51.7 L191.1,50.2 L192.3,48.7 L193.5,47.3 L194.7,45.8 L195.9,44.5 L197.1,43.1 L198.3,41.8 L199.5,40.5 L200.6,39.3 L201.8,38.1 L203.0,36.9 L204.2,35.8 L205.4,34.7 L206.6,33.6 L207.8,32.6 L209.0,31.6 L210.2,30.7 L211.4,29.8 L212.6,28.9 L213.8,28.1 L215.0,27.3 L216.2,26.5 L217.4,25.8 L218.6,25.1 L219.8,24.4 L220.9,23.8 L222.1,23.2 L223.3,22.7 L224.5,22.2 L225.7,21.7 L226.9,21.2 L228.1,20.8 L229.3,20.4 L230.5,20.1 L231.7,19.7 L232.9,19.4 L234.1,19.2 L235.3,18.9 L236.5,18.7 L237.7,18.6 L238.9,18.4 L240.1,18.3 L241.3,18.2 L242.4,18.1 L243.6,18.0 L244.8,18.0 L246.0,18.0 L247.2,18.0 L248.4,18.1 L249.6,18.1 L250.8,18.2 L252.0,18.3 L253.2,18.4 L254.4,18.6 L255.6,18.7 L256.8,18.9 L258.0,19.1 L259.2,19.3 L260.4,19.5 L261.6,19.8 L262.7,20.0 L263.9,20.3 L265.1,20.6 L266.3,20.9 L267.5,21.2 L268.7,21.6 L269.9,21.9 L271.1,22.3 L272.3,22.6 L273.5,23.0 L274.7,23.4 L275.9,23.8 L277.1,24.2 L278.3,24.6 L279.5,25.0 L280.7,25.5 L281.9,25.9 L283.1,26.4 L284.2,26.8 L285.4,27.3 L286.6,27.7 L287.8,28.2 L289.0,28.7 L290.2,29.2 L291.4,29.7 L292.6,30.2 L293.8,30.7 L295.0,31.2 L296.2,31.7 L297.4,32.2 L298.6,32.7 L299.8,33.2 L301.0,33.8 L302.2,34.3 L303.4,34.8 L304.5,35.3 L305.7,35.9 L306.9,36.4 L308.1,36.9 L309.3,37.5 L310.5,38.0 L311.7,38.6 L312.9,39.1 L314.1,39.6 L315.3,40.2 L316.5,40.7 L317.7,41.2 L318.9,41.8 L320.1,42.3 L321.3,42.8 L322.5,43.4 L323.7,43.9 L324.8,44.4 L326.0,45.0 L327.2,45.5 L328.4,46.0 L329.6,46.6 L330.8,47.1 L332.0,47.6 L333.2,48.1 L334.4,48.6 L335.6,49.2 L336.8,49.7 L338.0,50.2 L339.2,50.7 L340.4,51.2 L341.6,51.7 L342.8,52.2 L344.0,52.7 L345.2,53.2 L346.3,53.7 L347.5,54.2 L348.7,54.6 L349.9,55.1 L351.1,55.6 L352.3,56.1 L353.5,56.5 L354.7,57.0 L355.9,57.5 L357.1,57.9 L358.3,58.4 L359.5,58.8 L360.7,59.3 L361.9,59.7 L363.1,60.2 L364.3,60.6 L365.5,61.0 L366.6,61.5 L367.8,61.9 L369.0,62.3 L370.2,62.7 L371.4,63.2 L372.6,63.6 L373.8,64.0 L375.0,64.4 L376.2,64.8 L377.4,65.2 L378.6,65.6 L379.8,65.9 L381.0,66.3 L382.2,66.7 L383.4,67.1 L384.6,67.5 L385.8,67.8 L386.9,68.2 L388.1,68.5 L389.3,68.9 L390.5,69.3 L391.7,69.6 L392.9,70.0 L394.1,70.3 L395.3,70.6 L396.5,71.0 L397.7,71.3 L398.9,71.6 L400.1,71.9 L401.3,72.3 L402.5,72.6 L403.7,72.9 L404.9,73.2 L406.1,73.5 L407.3,73.8 L408.4,74.1 L409.6,74.4 L410.8,74.7 L412.0,75.0 L413.2,75.2 L414.4,75.5 L415.6,75.8 L416.8,76.1 L418.0,76.3 L419.2,76.6 L420.4,76.9 L421.6,77.1 L422.8,77.4 L424.0,77.6 L425.2,77.9 L426.4,78.1 L427.6,78.4 L428.7,78.6 L429.9,78.8 L431.1,79.1 L432.3,79.3 L433.5,79.5 L434.7,79.8 L435.9,80.0 L437.1,80.2 L438.3,80.4 L439.5,80.6 L440.7,80.8 L441.9,81.0 L443.1,81.2 L444.3,81.4 L445.5,81.6 L446.7,81.8 L447.9,82.0 L449.1,82.2 L450.2,82.4 L451.4,82.6 L452.6,82.8 L453.8,82.9 L455.0,83.1 L456.2,83.3 L457.4,83.5 L458.6,83.6 L459.8,83.8 L461.0,84.0 L462.2,84.1 L463.4,84.3 L464.6,84.4 L465.8,84.6 L467.0,84.7 L468.2,84.9 L469.4,85.0 L470.5,85.2 L471.7,85.3 L472.9,85.5 L474.1,85.6 L475.3,85.8 L476.5,85.9 L477.7,86.0 L478.9,86.2 L480.1,86.3 L481.3,86.4 L482.5,86.5 L483.7,86.7 L484.9,86.8 L486.1,86.9 L487.3,87.0 L488.5,87.1 L489.7,87.2 L490.8,87.4 L492.0,87.5 L493.2,87.6 L494.4,87.7 L495.6,87.8 L496.8,87.9 L498.0,88.0 L499.2,88.1 L500.4,88.2 L501.6,88.3 L502.8,88.4 L504.0,88.5 L505.2,88.6 L506.4,88.7 L507.6,88.8 L508.8,88.9 L510.0,88.9 L511.2,89.0 L512.3,89.1 L513.5,89.2 L514.7,89.3 L515.9,89.4 L517.1,89.4 L518.3,89.5 L519.5,89.6 L520.7,89.7 L521.9,89.7 L523.1,89.8 L524.3,89.9 L525.5,90.0 L526.7,90.0 L527.9,90.1 L529.1,90.2 L530.3,90.2 L531.5,90.3 L532.6,90.4 L533.8,90.4 L535.0,90.5 L536.2,90.6 L537.4,90.6 L538.6,90.7 L539.8,90.7 L541.0,90.8 L542.2,90.8 L543.4,90.9 L544.6,91.0 L545.8,91.0 L547.0,91.1 L548.2,91.1 L549.4,91.2 L550.6,91.2 L551.8,91.3 L552.9,91.3 L554.1,91.4 L555.3,91.4 L556.5,91.4 L557.7,91.5 L558.9,91.5 L560.1,91.6 L561.3,91.6 L562.5,91.7 L563.7,91.7 L564.9,91.7 L566.1,91.8 L567.3,91.8 L568.5,91.9 L569.7,91.9 L570.9,91.9 L572.1,92.0 L573.3,92.0 L574.4,92.1 L575.6,92.1 L576.8,92.1 L578.0,92.2 L579.2,92.2 L580.4,92.2 L581.6,92.3 L582.8,92.3 L584.0,92.3 L584.0,94.0 Z" style="fill:var(--st);fill-opacity:.16"/><path d="M155.3,93.8 L156.5,93.3 L157.7,92.6 L158.8,91.8 L160.0,90.8 L161.2,89.7 L162.4,88.5 L163.6,87.2 L164.8,85.8 L166.0,84.4 L167.2,82.9 L168.4,81.3 L169.6,79.8 L170.8,78.1 L172.0,76.5 L173.2,74.8 L174.4,73.1 L175.6,71.4 L176.8,69.7 L178.0,68.0 L179.2,66.3 L180.3,64.6 L181.5,62.9 L182.7,61.3 L183.9,59.6 L185.1,58.0 L186.3,56.4 L187.5,54.8 L188.7,53.2 L189.9,51.7 L191.1,50.2 L192.3,48.7 L193.5,47.3 L194.7,45.8 L195.9,44.5 L197.1,43.1 L198.3,41.8 L199.5,40.5 L200.6,39.3 L201.8,38.1 L203.0,36.9 L204.2,35.8 L205.4,34.7 L206.6,33.6 L207.8,32.6 L209.0,31.6 L210.2,30.7 L211.4,29.8 L212.6,28.9 L213.8,28.1 L215.0,27.3 L216.2,26.5 L217.4,25.8 L218.6,25.1 L219.8,24.4 L220.9,23.8 L222.1,23.2 L223.3,22.7 L224.5,22.2 L225.7,21.7 L226.9,21.2 L228.1,20.8 L229.3,20.4 L230.5,20.1 L231.7,19.7 L232.9,19.4 L234.1,19.2 L235.3,18.9 L236.5,18.7 L237.7,18.6 L238.9,18.4 L240.1,18.3 L241.3,18.2 L242.4,18.1 L243.6,18.0 L244.8,18.0 L246.0,18.0 L247.2,18.0 L248.4,18.1 L249.6,18.1 L250.8,18.2 L252.0,18.3 L253.2,18.4 L254.4,18.6 L255.6,18.7 L256.8,18.9 L258.0,19.1 L259.2,19.3 L260.4,19.5 L261.6,19.8 L262.7,20.0 L263.9,20.3 L265.1,20.6 L266.3,20.9 L267.5,21.2 L268.7,21.6 L269.9,21.9 L271.1,22.3 L272.3,22.6 L273.5,23.0 L274.7,23.4 L275.9,23.8 L277.1,24.2 L278.3,24.6 L279.5,25.0 L280.7,25.5 L281.9,25.9 L283.1,26.4 L284.2,26.8 L285.4,27.3 L286.6,27.7 L287.8,28.2 L289.0,28.7 L290.2,29.2 L291.4,29.7 L292.6,30.2 L293.8,30.7 L295.0,31.2 L296.2,31.7 L297.4,32.2 L298.6,32.7 L299.8,33.2 L301.0,33.8 L302.2,34.3 L303.4,34.8 L304.5,35.3 L305.7,35.9 L306.9,36.4 L308.1,36.9 L309.3,37.5 L310.5,38.0 L311.7,38.6 L312.9,39.1 L314.1,39.6 L315.3,40.2 L316.5,40.7 L317.7,41.2 L318.9,41.8 L320.1,42.3 L321.3,42.8 L322.5,43.4 L323.7,43.9 L324.8,44.4 L326.0,45.0 L327.2,45.5 L328.4,46.0 L329.6,46.6 L330.8,47.1 L332.0,47.6 L333.2,48.1 L334.4,48.6 L335.6,49.2 L336.8,49.7 L338.0,50.2 L339.2,50.7 L340.4,51.2 L341.6,51.7 L342.8,52.2 L344.0,52.7 L345.2,53.2 L346.3,53.7 L347.5,54.2 L348.7,54.6 L349.9,55.1 L351.1,55.6 L352.3,56.1 L353.5,56.5 L354.7,57.0 L355.9,57.5 L357.1,57.9 L358.3,58.4 L359.5,58.8 L360.7,59.3 L361.9,59.7 L363.1,60.2 L364.3,60.6 L365.5,61.0 L366.6,61.5 L367.8,61.9 L369.0,62.3 L370.2,62.7 L371.4,63.2 L372.6,63.6 L373.8,64.0 L375.0,64.4 L376.2,64.8 L377.4,65.2 L378.6,65.6 L379.8,65.9 L381.0,66.3 L382.2,66.7 L383.4,67.1 L384.6,67.5 L385.8,67.8 L386.9,68.2 L388.1,68.5 L389.3,68.9 L390.5,69.3 L391.7,69.6 L392.9,70.0 L394.1,70.3 L395.3,70.6 L396.5,71.0 L397.7,71.3 L398.9,71.6 L400.1,71.9 L401.3,72.3 L402.5,72.6 L403.7,72.9 L404.9,73.2 L406.1,73.5 L407.3,73.8 L408.4,74.1 L409.6,74.4 L410.8,74.7 L412.0,75.0 L413.2,75.2 L414.4,75.5 L415.6,75.8 L416.8,76.1 L418.0,76.3 L419.2,76.6 L420.4,76.9 L421.6,77.1 L422.8,77.4 L424.0,77.6 L425.2,77.9 L426.4,78.1 L427.6,78.4 L428.7,78.6 L429.9,78.8 L431.1,79.1 L432.3,79.3 L433.5,79.5 L434.7,79.8 L435.9,80.0 L437.1,80.2 L438.3,80.4 L439.5,80.6 L440.7,80.8 L441.9,81.0 L443.1,81.2 L444.3,81.4 L445.5,81.6 L446.7,81.8 L447.9,82.0 L449.1,82.2 L450.2,82.4 L451.4,82.6 L452.6,82.8 L453.8,82.9 L455.0,83.1 L456.2,83.3 L457.4,83.5 L458.6,83.6 L459.8,83.8 L461.0,84.0 L462.2,84.1 L463.4,84.3 L464.6,84.4 L465.8,84.6 L467.0,84.7 L468.2,84.9 L469.4,85.0 L470.5,85.2 L471.7,85.3 L472.9,85.5 L474.1,85.6 L475.3,85.8 L476.5,85.9 L477.7,86.0 L478.9,86.2 L480.1,86.3 L481.3,86.4 L482.5,86.5 L483.7,86.7 L484.9,86.8 L486.1,86.9 L487.3,87.0 L488.5,87.1 L489.7,87.2 L490.8,87.4 L492.0,87.5 L493.2,87.6 L494.4,87.7 L495.6,87.8 L496.8,87.9 L498.0,88.0 L499.2,88.1 L500.4,88.2 L501.6,88.3 L502.8,88.4 L504.0,88.5 L505.2,88.6 L506.4,88.7 L507.6,88.8 L508.8,88.9 L510.0,88.9 L511.2,89.0 L512.3,89.1 L513.5,89.2 L514.7,89.3 L515.9,89.4 L517.1,89.4 L518.3,89.5 L519.5,89.6 L520.7,89.7 L521.9,89.7 L523.1,89.8 L524.3,89.9 L525.5,90.0 L526.7,90.0 L527.9,90.1 L529.1,90.2 L530.3,90.2 L531.5,90.3 L532.6,90.4 L533.8,90.4 L535.0,90.5 L536.2,90.6 L537.4,90.6 L538.6,90.7 L539.8,90.7 L541.0,90.8 L542.2,90.8 L543.4,90.9 L544.6,91.0 L545.8,91.0 L547.0,91.1 L548.2,91.1 L549.4,91.2 L550.6,91.2 L551.8,91.3 L552.9,91.3 L554.1,91.4 L555.3,91.4 L556.5,91.4 L557.7,91.5 L558.9,91.5 L560.1,91.6 L561.3,91.6 L562.5,91.7 L563.7,91.7 L564.9,91.7 L566.1,91.8 L567.3,91.8 L568.5,91.9 L569.7,91.9 L570.9,91.9 L572.1,92.0 L573.3,92.0 L574.4,92.1 L575.6,92.1 L576.8,92.1 L578.0,92.2 L579.2,92.2 L580.4,92.2 L581.6,92.3 L582.8,92.3 L584.0,92.3" style="stroke:var(--st);stroke-width:2"/><line x1="211.3" y1="88" x2="383.3" y2="88" style="stroke:var(--body);stroke-width:1.5"/><line x1="211.3" y1="84" x2="211.3" y2="92" style="stroke:var(--body);stroke-width:1.5"/><line x1="383.3" y1="84" x2="383.3" y2="92" style="stroke:var(--body);stroke-width:1.5"/><text x="4" y="40" style="fill:var(--body);font-size:13px">A: one wait time</text><text x="4" y="58" style="fill:var(--muted);font-size:13px">mean 20, SD 12</text><text x="4" y="76" style="fill:var(--muted);font-size:13px">right-skewed</text><line x1="154" y1="196" x2="584" y2="196" style="stroke:var(--rule);stroke-width:1"/><path d="M188.1,196.0 L188.1,195.8 L189.3,195.8 L190.5,195.7 L191.7,195.6 L192.9,195.6 L194.1,195.4 L195.3,195.3 L196.5,195.2 L197.7,195.0 L198.9,194.8 L200.1,194.6 L201.2,194.3 L202.4,194.0 L203.6,193.7 L204.8,193.4 L206.0,193.0 L207.2,192.5 L208.4,192.0 L209.6,191.5 L210.8,190.9 L212.0,190.2 L213.2,189.5 L214.4,188.8 L215.6,188.0 L216.8,187.1 L218.0,186.2 L219.2,185.3 L220.4,184.2 L221.5,183.2 L222.7,182.0 L223.9,180.8 L225.1,179.6 L226.3,178.3 L227.5,177.0 L228.7,175.6 L229.9,174.2 L231.1,172.7 L232.3,171.2 L233.5,169.6 L234.7,168.0 L235.9,166.4 L237.1,164.8 L238.3,163.1 L239.5,161.5 L240.7,159.8 L241.8,158.1 L243.0,156.4 L244.2,154.7 L245.4,153.0 L246.6,151.3 L247.8,149.6 L249.0,147.9 L250.2,146.3 L251.4,144.6 L252.6,143.0 L253.8,141.5 L255.0,140.0 L256.2,138.5 L257.4,137.0 L258.6,135.6 L259.8,134.2 L261.0,132.9 L262.2,131.7 L263.3,130.5 L264.5,129.3 L265.7,128.3 L266.9,127.2 L268.1,126.3 L269.3,125.4 L270.5,124.6 L271.7,123.8 L272.9,123.1 L274.1,122.5 L275.3,122.0 L276.5,121.5 L277.7,121.1 L278.9,120.7 L280.1,120.4 L281.3,120.2 L282.5,120.1 L283.6,120.0 L284.8,120.0 L286.0,120.1 L287.2,120.2 L288.4,120.4 L289.6,120.6 L290.8,120.9 L292.0,121.2 L293.2,121.6 L294.4,122.1 L295.6,122.6 L296.8,123.2 L298.0,123.8 L299.2,124.4 L300.4,125.1 L301.6,125.9 L302.8,126.6 L303.9,127.4 L305.1,128.3 L306.3,129.2 L307.5,130.1 L308.7,131.0 L309.9,132.0 L311.1,132.9 L312.3,133.9 L313.5,135.0 L314.7,136.0 L315.9,137.0 L317.1,138.1 L318.3,139.2 L319.5,140.3 L320.7,141.4 L321.9,142.5 L323.1,143.6 L324.3,144.7 L325.4,145.8 L326.6,146.9 L327.8,148.0 L329.0,149.1 L330.2,150.2 L331.4,151.3 L332.6,152.4 L333.8,153.5 L335.0,154.6 L336.2,155.7 L337.4,156.7 L338.6,157.8 L339.8,158.8 L341.0,159.8 L342.2,160.8 L343.4,161.8 L344.6,162.8 L345.7,163.7 L346.9,164.7 L348.1,165.6 L349.3,166.5 L350.5,167.4 L351.7,168.3 L352.9,169.2 L354.1,170.0 L355.3,170.9 L356.5,171.7 L357.7,172.5 L358.9,173.2 L360.1,174.0 L361.3,174.7 L362.5,175.4 L363.7,176.2 L364.9,176.8 L366.1,177.5 L367.2,178.2 L368.4,178.8 L369.6,179.4 L370.8,180.0 L372.0,180.6 L373.2,181.1 L374.4,181.7 L375.6,182.2 L376.8,182.7 L378.0,183.2 L379.2,183.7 L380.4,184.2 L381.6,184.7 L382.8,185.1 L384.0,185.5 L385.2,185.9 L386.4,186.3 L387.5,186.7 L388.7,187.1 L389.9,187.5 L391.1,187.8 L392.3,188.1 L393.5,188.5 L394.7,188.8 L395.9,189.1 L397.1,189.4 L398.3,189.6 L399.5,189.9 L400.7,190.2 L401.9,190.4 L403.1,190.7 L404.3,190.9 L405.5,191.1 L406.7,191.3 L407.8,191.5 L409.0,191.7 L410.2,191.9 L411.4,192.1 L412.6,192.3 L413.8,192.4 L415.0,192.6 L416.2,192.8 L417.4,192.9 L418.6,193.0 L419.8,193.2 L421.0,193.3 L422.2,193.4 L423.4,193.6 L424.6,193.7 L425.8,193.8 L427.0,193.9 L428.2,194.0 L429.3,194.1 L430.5,194.2 L431.7,194.3 L432.9,194.3 L434.1,194.4 L435.3,194.5 L436.5,194.6 L437.7,194.6 L438.9,194.7 L440.1,194.8 L441.3,194.8 L442.5,194.9 L443.7,194.9 L444.9,195.0 L446.1,195.0 L447.3,195.1 L448.5,195.1 L449.6,195.2 L450.8,195.2 L452.0,195.3 L453.2,195.3 L454.4,195.3 L455.6,195.4 L456.8,195.4 L458.0,195.4 L459.2,195.5 L460.4,195.5 L461.6,195.5 L462.8,195.5 L464.0,195.6 L465.2,195.6 L466.4,195.6 L467.6,195.6 L468.8,195.7 L469.9,195.7 L471.1,195.7 L472.3,195.7 L473.5,195.7 L474.7,195.7 L475.9,195.7 L477.1,195.8 L478.3,195.8 L479.5,195.8 L480.7,195.8 L481.9,195.8 L483.1,195.8 L484.3,195.8 L485.5,195.8 L486.7,195.8 L486.7,196.0 Z" style="fill:var(--st);fill-opacity:.16"/><path d="M188.1,195.8 L189.3,195.8 L190.5,195.7 L191.7,195.6 L192.9,195.6 L194.1,195.4 L195.3,195.3 L196.5,195.2 L197.7,195.0 L198.9,194.8 L200.1,194.6 L201.2,194.3 L202.4,194.0 L203.6,193.7 L204.8,193.4 L206.0,193.0 L207.2,192.5 L208.4,192.0 L209.6,191.5 L210.8,190.9 L212.0,190.2 L213.2,189.5 L214.4,188.8 L215.6,188.0 L216.8,187.1 L218.0,186.2 L219.2,185.3 L220.4,184.2 L221.5,183.2 L222.7,182.0 L223.9,180.8 L225.1,179.6 L226.3,178.3 L227.5,177.0 L228.7,175.6 L229.9,174.2 L231.1,172.7 L232.3,171.2 L233.5,169.6 L234.7,168.0 L235.9,166.4 L237.1,164.8 L238.3,163.1 L239.5,161.5 L240.7,159.8 L241.8,158.1 L243.0,156.4 L244.2,154.7 L245.4,153.0 L246.6,151.3 L247.8,149.6 L249.0,147.9 L250.2,146.3 L251.4,144.6 L252.6,143.0 L253.8,141.5 L255.0,140.0 L256.2,138.5 L257.4,137.0 L258.6,135.6 L259.8,134.2 L261.0,132.9 L262.2,131.7 L263.3,130.5 L264.5,129.3 L265.7,128.3 L266.9,127.2 L268.1,126.3 L269.3,125.4 L270.5,124.6 L271.7,123.8 L272.9,123.1 L274.1,122.5 L275.3,122.0 L276.5,121.5 L277.7,121.1 L278.9,120.7 L280.1,120.4 L281.3,120.2 L282.5,120.1 L283.6,120.0 L284.8,120.0 L286.0,120.1 L287.2,120.2 L288.4,120.4 L289.6,120.6 L290.8,120.9 L292.0,121.2 L293.2,121.6 L294.4,122.1 L295.6,122.6 L296.8,123.2 L298.0,123.8 L299.2,124.4 L300.4,125.1 L301.6,125.9 L302.8,126.6 L303.9,127.4 L305.1,128.3 L306.3,129.2 L307.5,130.1 L308.7,131.0 L309.9,132.0 L311.1,132.9 L312.3,133.9 L313.5,135.0 L314.7,136.0 L315.9,137.0 L317.1,138.1 L318.3,139.2 L319.5,140.3 L320.7,141.4 L321.9,142.5 L323.1,143.6 L324.3,144.7 L325.4,145.8 L326.6,146.9 L327.8,148.0 L329.0,149.1 L330.2,150.2 L331.4,151.3 L332.6,152.4 L333.8,153.5 L335.0,154.6 L336.2,155.7 L337.4,156.7 L338.6,157.8 L339.8,158.8 L341.0,159.8 L342.2,160.8 L343.4,161.8 L344.6,162.8 L345.7,163.7 L346.9,164.7 L348.1,165.6 L349.3,166.5 L350.5,167.4 L351.7,168.3 L352.9,169.2 L354.1,170.0 L355.3,170.9 L356.5,171.7 L357.7,172.5 L358.9,173.2 L360.1,174.0 L361.3,174.7 L362.5,175.4 L363.7,176.2 L364.9,176.8 L366.1,177.5 L367.2,178.2 L368.4,178.8 L369.6,179.4 L370.8,180.0 L372.0,180.6 L373.2,181.1 L374.4,181.7 L375.6,182.2 L376.8,182.7 L378.0,183.2 L379.2,183.7 L380.4,184.2 L381.6,184.7 L382.8,185.1 L384.0,185.5 L385.2,185.9 L386.4,186.3 L387.5,186.7 L388.7,187.1 L389.9,187.5 L391.1,187.8 L392.3,188.1 L393.5,188.5 L394.7,188.8 L395.9,189.1 L397.1,189.4 L398.3,189.6 L399.5,189.9 L400.7,190.2 L401.9,190.4 L403.1,190.7 L404.3,190.9 L405.5,191.1 L406.7,191.3 L407.8,191.5 L409.0,191.7 L410.2,191.9 L411.4,192.1 L412.6,192.3 L413.8,192.4 L415.0,192.6 L416.2,192.8 L417.4,192.9 L418.6,193.0 L419.8,193.2 L421.0,193.3 L422.2,193.4 L423.4,193.6 L424.6,193.7 L425.8,193.8 L427.0,193.9 L428.2,194.0 L429.3,194.1 L430.5,194.2 L431.7,194.3 L432.9,194.3 L434.1,194.4 L435.3,194.5 L436.5,194.6 L437.7,194.6 L438.9,194.7 L440.1,194.8 L441.3,194.8 L442.5,194.9 L443.7,194.9 L444.9,195.0 L446.1,195.0 L447.3,195.1 L448.5,195.1 L449.6,195.2 L450.8,195.2 L452.0,195.3 L453.2,195.3 L454.4,195.3 L455.6,195.4 L456.8,195.4 L458.0,195.4 L459.2,195.5 L460.4,195.5 L461.6,195.5 L462.8,195.5 L464.0,195.6 L465.2,195.6 L466.4,195.6 L467.6,195.6 L468.8,195.7 L469.9,195.7 L471.1,195.7 L472.3,195.7 L473.5,195.7 L474.7,195.7 L475.9,195.7 L477.1,195.8 L478.3,195.8 L479.5,195.8 L480.7,195.8 L481.9,195.8 L483.1,195.8 L484.3,195.8 L485.5,195.8 L486.7,195.8" style="stroke:var(--st);stroke-width:2"/><line x1="254.3" y1="190" x2="340.3" y2="190" style="stroke:var(--body);stroke-width:1.5"/><line x1="254.3" y1="186" x2="254.3" y2="194" style="stroke:var(--body);stroke-width:1.5"/><line x1="340.3" y1="186" x2="340.3" y2="194" style="stroke:var(--body);stroke-width:1.5"/><text x="4" y="142" style="fill:var(--body);font-size:13px">B: average of n = 4</text><text x="4" y="160" style="fill:var(--muted);font-size:13px">mean 20, SD 6</text><text x="4" y="178" style="fill:var(--muted);font-size:13px">still a bit skewed</text><line x1="154" y1="298" x2="584" y2="298" style="stroke:var(--rule);stroke-width:1"/><path d="M268.7,298.0 L268.7,297.8 L269.3,297.8 L269.9,297.7 L270.5,297.6 L271.1,297.5 L271.7,297.4 L272.3,297.2 L272.9,297.0 L273.5,296.8 L274.1,296.5 L274.7,296.1 L275.3,295.7 L275.9,295.2 L276.5,294.6 L277.1,293.9 L277.7,293.1 L278.3,292.1 L278.9,291.0 L279.5,289.8 L280.1,288.4 L280.7,286.8 L281.3,285.1 L281.9,283.2 L282.5,281.1 L283.1,278.8 L283.6,276.3 L284.2,273.7 L284.8,270.9 L285.4,268.0 L286.0,264.9 L286.6,261.7 L287.2,258.4 L287.8,255.1 L288.4,251.8 L289.0,248.5 L289.6,245.2 L290.2,242.0 L290.8,238.9 L291.4,236.0 L292.0,233.3 L292.6,230.8 L293.2,228.6 L293.8,226.6 L294.4,225.0 L295.0,223.7 L295.6,222.8 L296.2,222.2 L296.8,222.0 L297.4,222.2 L298.0,222.7 L298.6,223.6 L299.2,224.8 L299.8,226.3 L300.4,228.1 L301.0,230.2 L301.6,232.5 L302.2,235.1 L302.8,237.8 L303.4,240.6 L303.9,243.6 L304.5,246.6 L305.1,249.7 L305.7,252.8 L306.3,255.8 L306.9,258.9 L307.5,261.8 L308.1,264.7 L308.7,267.5 L309.3,270.1 L309.9,272.7 L310.5,275.1 L311.1,277.3 L311.7,279.4 L312.3,281.4 L312.9,283.2 L313.5,284.8 L314.1,286.4 L314.7,287.8 L315.3,289.0 L315.9,290.1 L316.5,291.2 L317.1,292.1 L317.7,292.9 L318.3,293.6 L318.9,294.2 L319.5,294.8 L320.1,295.2 L320.7,295.7 L321.3,296.0 L321.9,296.3 L322.5,296.6 L323.1,296.8 L323.7,297.0 L324.3,297.2 L324.8,297.3 L325.4,297.4 L326.0,297.5 L326.6,297.6 L327.2,297.7 L327.8,297.7 L328.4,297.8 L329.0,297.8 L329.0,298.0 Z" style="fill:var(--st);fill-opacity:.16"/><path d="M268.7,297.8 L269.3,297.8 L269.9,297.7 L270.5,297.6 L271.1,297.5 L271.7,297.4 L272.3,297.2 L272.9,297.0 L273.5,296.8 L274.1,296.5 L274.7,296.1 L275.3,295.7 L275.9,295.2 L276.5,294.6 L277.1,293.9 L277.7,293.1 L278.3,292.1 L278.9,291.0 L279.5,289.8 L280.1,288.4 L280.7,286.8 L281.3,285.1 L281.9,283.2 L282.5,281.1 L283.1,278.8 L283.6,276.3 L284.2,273.7 L284.8,270.9 L285.4,268.0 L286.0,264.9 L286.6,261.7 L287.2,258.4 L287.8,255.1 L288.4,251.8 L289.0,248.5 L289.6,245.2 L290.2,242.0 L290.8,238.9 L291.4,236.0 L292.0,233.3 L292.6,230.8 L293.2,228.6 L293.8,226.6 L294.4,225.0 L295.0,223.7 L295.6,222.8 L296.2,222.2 L296.8,222.0 L297.4,222.2 L298.0,222.7 L298.6,223.6 L299.2,224.8 L299.8,226.3 L300.4,228.1 L301.0,230.2 L301.6,232.5 L302.2,235.1 L302.8,237.8 L303.4,240.6 L303.9,243.6 L304.5,246.6 L305.1,249.7 L305.7,252.8 L306.3,255.8 L306.9,258.9 L307.5,261.8 L308.1,264.7 L308.7,267.5 L309.3,270.1 L309.9,272.7 L310.5,275.1 L311.1,277.3 L311.7,279.4 L312.3,281.4 L312.9,283.2 L313.5,284.8 L314.1,286.4 L314.7,287.8 L315.3,289.0 L315.9,290.1 L316.5,291.2 L317.1,292.1 L317.7,292.9 L318.3,293.6 L318.9,294.2 L319.5,294.8 L320.1,295.2 L320.7,295.7 L321.3,296.0 L321.9,296.3 L322.5,296.6 L323.1,296.8 L323.7,297.0 L324.3,297.2 L324.8,297.3 L325.4,297.4 L326.0,297.5 L326.6,297.6 L327.2,297.7 L327.8,297.7 L328.4,297.8 L329.0,297.8" style="stroke:var(--st);stroke-width:2"/><line x1="288.7" y1="292" x2="305.9" y2="292" style="stroke:var(--body);stroke-width:1.5"/><line x1="288.7" y1="288" x2="288.7" y2="296" style="stroke:var(--body);stroke-width:1.5"/><line x1="305.9" y1="288" x2="305.9" y2="296" style="stroke:var(--body);stroke-width:1.5"/><text x="4" y="244" style="fill:var(--body);font-size:13px">C: average of n = 100</text><text x="4" y="262" style="fill:var(--muted);font-size:13px">mean 20, SD 1.2</text><text x="4" y="280" style="fill:var(--muted);font-size:13px">close to normal</text><line x1="297.3" y1="6" x2="297.3" y2="298" style="stroke:var(--body);stroke-width:1;stroke-dasharray:4 4"/><text x="154.0" y="318" text-anchor="middle" style="fill:var(--muted);font-size:13px">0</text><text x="225.7" y="318" text-anchor="middle" style="fill:var(--muted);font-size:13px">10</text><text x="297.3" y="318" text-anchor="middle" style="fill:var(--muted);font-size:13px">20</text><text x="369.0" y="318" text-anchor="middle" style="fill:var(--muted);font-size:13px">30</text><text x="440.7" y="318" text-anchor="middle" style="fill:var(--muted);font-size:13px">40</text><text x="512.3" y="318" text-anchor="middle" style="fill:var(--muted);font-size:13px">50</text><text x="584.0" y="318" text-anchor="middle" style="fill:var(--muted);font-size:13px">60</text><text x="584" y="336" text-anchor="end" style="fill:var(--muted);font-size:13px">minutes</text></svg><figcaption style="font-size:13px;color:var(--muted);margin-top:6px">The sketch the instructor's practice problem asks for, drawn exactly (a gamma population with mean 20 and SD 12, whose averages are also gamma). Same horizontal scale, each panel scaled to its own height. The black bar under each curve spans ±1 SD. The center never moves; the spread shrinks by √n; only C is close to normal.</figcaption></figure>

| | What one value is | Center | Spread | Shape |
|---|---|---|---|---|
| **A: population** | one caller's wait | 20 | $\sigma = 12$ | right-skewed |
| **B: averages of $n = 4$** | one sample's average | 20 | $\frac{12}{\sqrt4} = 6$ | less skewed, but **not** reliably normal |
| **C: averages of $n = 100$** | one sample's average | 20 | $\frac{12}{\sqrt{100}} = 1.2$ | approximately normal |

How to say what each theorem does, in one sentence each:

- **Law of Large Numbers:** as $n$ grows, the sample average is more and more likely to be close to the population mean $\mu = 20$. It's about *where* $\bar X$ ends up, and says nothing about shape.
- **Central Limit Theorem:** for large $n$, the *distribution* of $\bar X$ is approximately normal with mean $\mu$ and SD $\sigma/\sqrt n$, even though the population is skewed. It's what lets you compute a probability.

And the mistake his problem asks you to explain, "with a large enough sample, the individual wait times will be approximately normal": the **data** keep the population's shape no matter how many you collect. A histogram of 10,000 wait times still looks like curve A. Only the distribution of **averages** becomes normal.

Homework 6 #1's key classifies "increasing the sample size reduces the variability of sample averages" as **both** theorems, and the Week 6 page agrees. Strictly, $\sigma/\sqrt n$ holds for every $n$ (it comes from Week 5's "variances of independent variables add"), but on this exam, match his key.

**The recipe for a probability question** (full version in [Week 6](#st.sec.st-w6.notes)):

| Quantity | Center | SD | Standardize |
|---|---|---|---|
| Average $\bar X$ of $n$ | $\mu$ | $\frac{\sigma}{\sqrt n}$ | $z = \frac{\bar x - \mu}{\sigma/\sqrt n}$ |
| Sum of $n$ | $n\mu$ | $\sigma\sqrt n$ | $z = \frac{s - n\mu}{\sigma\sqrt n}$ |
| Proportion $\hat p$ | $p$ | $\sqrt{\frac{p(1-p)}{n}}$ | $z = \frac{\hat p - p}{\sqrt{p(1-p)/n}}$ |

His posted solutions for these problems (the Exam 2 page, Homework 6 #6 and #7) don't use a continuity correction, so you don't need one unless the question asks. If you do use one, say so in a line.

:::check An average, by hand
Test scores have mean 80 and SD 15. Approximate the probability that the average of 25 scores is above 86.
+++
Average of $n = 25$: center 80, SD $\frac{15}{\sqrt{25}} = 3$. $z = \frac{86 - 80}{3} = 2$, so $P \approx 1 - \Phi(2) = 1 - 0.9772 = 0.0228$. Unsimplified, `1 - norm.cdf(86, 80, 3)` is also complete.
:::

## The sample proportion

A proportion is an average of 0/1 values, so everything above applies with $\mu = p$ and $\sigma = \sqrt{p(1-p)}$:

$$\hat p \approx N\!\left(p,\ \frac{p(1-p)}{n}\right) \qquad \text{when } np \ge 10 \text{ and } n(1-p) \ge 10$$

The one thing to keep straight is **which $p$ goes in the square root**:

- **Probability question** ("the population proportion is 0.6; how likely is the sample proportion to exceed 0.65?"): you know $p$, so use $p$. His solution: $\sqrt{0.6 \cdot 0.4/100} \approx 0.049$, $z \approx 1.02$, $P \approx 0.154$.
- **Confidence interval** ("120 of 500 customers..."): you don't know $p$; that's the point. Use $\hat p$: $\sqrt{0.24 \cdot 0.76/500}$.

:::check Below a cutoff
The true proportion is $p = 0.2$ and you sample $n = 400$. What's the SD of $\hat p$, and approximately how likely is $\hat p < 0.17$?
+++
SD $= \sqrt{\frac{0.2 \cdot 0.8}{400}} = \frac{0.4}{20} = 0.02$. $z = \frac{0.17 - 0.2}{0.02} = -1.5$, so $P \approx \Phi(-1.5) = 1 - 0.9332 = 0.0668$.
:::

## Confidence intervals

Every interval this course builds has the same shape, **estimate ± critical value × standard error**:

| Estimating | Interval | Use when |
|---|---|---|
| Proportion $p$ | $\hat p \pm z^*\sqrt{\frac{\hat p(1 - \hat p)}{n}}$ | at least 10 successes and 10 failures |
| Mean, $\sigma$ known | $\bar x \pm z^*\frac{\sigma}{\sqrt n}$ | rare in practice |
| Mean, $\sigma$ unknown | $\bar x \pm t^*\frac{s}{\sqrt n}$, with $n - 1$ degrees of freedom | the usual case |

$t^*$ is bigger than $z^*$ for small samples (15 degrees of freedom, 95%: $t^* = 2.131$ vs $z^* = 1.96$) because $s$ is itself an estimate. Lesson 7.2's point about the $t$ table: as $n$ grows, $t^*$ shrinks toward $z^*$.

### Saying what it means

A complete interpretation names the **confidence level**, the **parameter** and the **population**: "We are 95% confident that the proportion of **all customers** who prefer the new product is between 0.203 and 0.277."

What the 95% refers to is the **method**: if you repeated the sampling many times and built an interval each time, about 95% of those intervals would contain the true value. His multiple-choice question lists the classic wrong readings:

- "There's a 95% chance the **sample** proportion is correct." The sample proportion is known; it's the center of the interval.
- "95% of **individuals** fall in the interval." The interval is about a parameter, not about individual values.
- "The true value is **guaranteed** to be in the interval." About 5% of intervals built this way miss.

### What moves the width

| Wider | Narrower | No effect on width |
|---|---|---|
| Higher confidence level | Larger $n$ (width shrinks like $1/\sqrt n$) | The value of $\bar x$ or $\hat p$ for a mean interval (it only moves the center) |
| Larger $\sigma$ or $s$ (more spread-out data) | Lower confidence level | The number of bootstrap resamples |
| Smaller $n$ | | |

To cut the width in half, you need **four times** the sample size.

### Comparing to a claimed value

His sleep-time problem previews Week 8: if a 95% interval is (6.8, 7.9) hours, a claimed mean of 8 hours is **outside** it, so the data are evidence that the mean is different from 8 (and, since the whole interval is below 8, that it's less). A claimed value **inside** the interval is consistent with the data, which is not the same as proving it.

:::check Build and read one
In a sample of 150, 90 say yes. Give the 95% interval for the population proportion, unsimplified and then as numbers. Does it show a majority says yes?
+++
$\hat p = \frac{90}{150} = 0.6$, and $\sqrt{\frac{0.6 \cdot 0.4}{150}} = \sqrt{0.0016} = 0.04$. So $0.6 \pm 1.96(0.04) = 0.6 \pm 0.0784$, about $(0.522, 0.678)$. The whole interval is above 0.5, so yes: we're 95% confident that a majority of the population says yes.
:::

## The bootstrap

The bootstrap estimates how much a statistic varies from sample to sample **without a formula**, by treating your one sample as a stand-in for the population.

**The procedure:**

1. Take a **resample**: draw $n$ values **from your original sample, with replacement** (the same size as the original).
2. Compute the statistic (mean, median, anything) on the resample.
3. Repeat thousands of times. The resulting collection of statistics is the **bootstrap distribution**.
4. **Percentile method** (the one this course uses): the middle 95% of the bootstrap distribution, from the 2.5th to the 97.5th percentile, is the 95% interval. For 90%, use the 5th and 95th.

**Why it works:** you can't take more samples from the population, but if the sample is random and big enough, it looks like the population. Resampling from it imitates sampling from the population, so the spread of the bootstrap statistics approximates the spread of the real sampling distribution. This is exactly what his "a student says bootstrapping takes samples from the population" problem wants: it resamples **the original sample**, and the original sample stands in for the population.

**What a resample can and can't be** (lesson 7.3), from the sample 1, 2, 3, 3, 4, 8:

- Same size as the original: 1, 2, 3 is **not** a valid resample.
- Only values from the sample: 1, 2, 3, 4, 5, 8 is **not** valid (there's no 5).
- Repeats are fine, even all the same value: 1, 1, 1, 1, 1, 1 is valid, and so is the original sample itself.
- Each draw picks one of the $n$ positions with probability $\frac1n$, so values that appear twice are twice as likely: all 3s has probability $\left(\frac26\right)^6$, all 2s only $\left(\frac16\right)^6$.
- A resample's mean is usually **not** equal to the original mean; it can be higher or lower. The size never changes.

**What changes the interval:**

- **Smaller original sample → wider interval.** His researchers A ($n = 10$) and B ($n = 100$) have the same mean and SD; B's interval is narrower because averages of 100 vary less.
- **More resamples → not narrower.** Going from 1,000 to 100,000 resamples makes the endpoints more **stable**, but the width is set by the data's spread and $n$.
- **Higher confidence → wider**, because you're cutting off less of each tail.

**Pros and cons** (his practice problem asks for one of each):

| Advantage | Disadvantage |
|---|---|
| Works for statistics with no simple formula (a median, a ratio, a phylogenetic tree) | Needs a computer and many resamples |
| Doesn't assume the population is normal | Can only see values that are in the sample, so it does poorly when the sample is small or unrepresentative |

Lesson 7.5's phylogenetic tree project is good to look at, but the lesson itself says it won't be on the exam.

:::check Read a percentile table
10,000 bootstrap means from a sample of 30 have these percentiles: 2.5th: 41, 5th: 43, 50th: 48, 95th: 53, 97.5th: 55. Give the 95% and 90% intervals. Which is wider, and why?
+++
95%: from the 2.5th to the 97.5th percentile, **(41, 55)**. 90%: from the 5th to the 95th, **(43, 53)**. The 95% interval is wider because it keeps more of the bootstrap distribution, so its ends reach further into the tails. (The 50th percentile is the center, not part of either interval.)
:::

## Sampling methods

This isn't in any lesson, but it's one of his practice problems. The definitions below follow the course's LibreTexts textbook (Kozak, section 1.2), which lists five methods:

| Method | How it's done | How to recognize it |
|---|---|---|
| **Simple random sample** | Every possible sample of size $n$ is equally likely (number everyone, pick at random) | One random draw from the whole list |
| **Stratified** | Split into groups (strata), then take a random sample **from every group** | "Randomly selects 10 students **from each** grade" |
| **Cluster** | Split into groups (clusters), pick **some groups** at random, and take **everyone** in them | "Selects 3 blocks at random and surveys **every** resident" |
| **Systematic** | Random starting point, then every $k$th one | "Every 20th name on the list" |
| **Convenience** | Whoever is easy to reach | "The first 50 people who walk by." Likely biased: avoid it |

The pair to keep apart: **stratified = some from every group; cluster = all from some groups.**

## Posted solutions: what checks out and what doesn't

Every answer on the **Exam 2 page** checks out (all 19 were reworked on 11/9). Elsewhere:

| Where | What it says | What's right |
|---|---|---|
| Lesson 5.2, triangle problem | Labels the last part's answer $P(X \le 0.5, Y \le 0.5)$ | It's $P(X + Y \le 0.5)$; the value $\frac14$ is right |
| Lesson 5.4, joint PMF | $\text{Cov} = -\frac{1}{18}$ | $+\frac{1}{18}$: $\frac12 - \frac49 = \frac{9}{18} - \frac{8}{18}$ |
| Homework 5 #5(d) | Rewords the question to "less than five minutes after Bernardo" and answers $P(A < B + 5) \approx 0.580$ | The homework asks for "after Bernardo, but less than five minutes after": $P(B < A < B + 5)$, the thin strip between $a = b$ and $a = b + 5$. Its area is $1800 - 1512.5 = 287.5$, so the answer is $\frac{287.5}{3600} = \frac{23}{288} \approx 0.080$ |
| Homework 6 #2 | Writes $\text{Var}(\bar X) = \sigma_{\bar X} = \frac{12}{\sqrt n}$ and says either notation is fine | $\frac{12}{\sqrt n}$ is the **standard deviation**; the variance is $\frac{144}{n}$. The numbers he computes (12, 6, 2.4, 1.2) are SDs |
| Homework 6 #7 | $P(X > 125) \approx 0.0042$ with no continuity correction | Fine. With a correction you'd get 0.0036, which is actually further from the exact 0.0045, because the binomial is skewed this far out |
| Lesson 7.1 | $(0.4916, 0.6284)$ | $(0.4912, 0.6288)$; rounding only |
| Lesson 7.2 | Corrected on 11/9 | Now $t^* = 2.131$ and $(7.45, 8.95)$ for 95%. The earlier version showed the 90% interval |

His sleep-time solution "interprets" the interval by restating it. On the exam, give the full sentence: confidence level, parameter, population ("the mean sleep time of **all college students**").

## A plan for the three days

- **Monday night:** the joint-table and region problems on his page, closed-book, then this page's "Joint tables" and "Uniform on a region" sections for anything you missed.
- **Tuesday:** his Central Limit Theorem, sample proportion and confidence interval problems, then Homework 6 #4–#7. Open Exam 1 on Gradescope. (Homework 7 comments are due Tuesday too.)
- **Wednesday:** all seven bootstrap problems and the sampling-methods one, the MIT problems, then the Practice tab as a timed mock. Write your sheet last.
- **Thursday morning:** flashcards only. Bring the sheet.

:::pitfalls
- Checking **one** matching cell and calling $X$ and $Y$ independent. Independence needs every cell; dependence needs only one mismatch.
- Dividing by the wrong marginal in $P(X = x \mid Y = y)$: divide by $p_Y(y)$, the variable you're given.
- Concluding independence from $\text{Cov} = 0$.
- $\text{Var}(X - Y) = \text{Var}(X) - \text{Var}(Y)$. Variances add; only the covariance term changes sign.
- In a region problem, dividing by the whole area for a **conditional** probability. Divide by the area of the given event.
- Using $\sigma$ instead of $\sigma/\sqrt n$ for an average, or $\sigma/\sqrt n$ for a sum ($\sigma\sqrt n$).
- "With a large sample, the **data** become normal." Only the distribution of averages does.
- Calling a standard deviation a variance (Homework 6's slip): $\sigma/\sqrt n$ is an SD.
- Using $\hat p$ in a probability question where $p$ is given, or $p$ in a confidence interval where it's unknown.
- "95% probability that $\mu$ is in **this** interval," or "95% of the data are in it."
- Thinking more bootstrap resamples make the interval narrower.
- Saying a bootstrap resample comes from the population, or that it can contain values not in the sample, or that it has a different size.
- Using the 5th and 95th percentiles for a **95%** interval (that's 90%).
- Mixing up stratified (some from every group) and cluster (all from some groups).
:::

:::connect
- The teaching material behind each section: [Week 5](#st.sec.st-w5.notes) (joint distributions, covariance), [Week 6](#st.sec.st-w6.notes) (sampling distributions, the two theorems), [Week 7](#st.sec.st-w7.notes) (confidence intervals, bootstrap). Each has its own practice tab; the [Weeks 5–7 quiz](#st.quiz) mixes them.
- [Week 8](#st.sec.st-w8.notes) (hypothesis testing, after the exam) is the sleep-time problem made formal: "is the claimed value inside the interval?" becomes "how many standard errors away is it?"
- The **Reference** tab's "Exam 2 sheet only" preset prints just this page's one-side sheet; "Exam 2 (Weeks 5–7)" prints the long version with all three weeks.
:::

:::sheet
**One handwritten side.** Copy what you'd look up; skip what you know cold.

**Joint (W5):** marginals: sum rows/cols · $P(X{=}x \mid Y{=}y) = \frac{p(x,y)}{p_Y(y)}$ · independent ⇔ $p(x,y) = p_X p_Y$ in **every** cell (one mismatch ⇒ dependent; a 0 cell is fastest) · $\text{Cov} = E[XY] - E[X]E[Y]$ · independent ⇒ Cov 0, **not** conversely · $\rho = \frac{\text{Cov}}{\sigma_X\sigma_Y} \in [-1, 1]$ · $\text{Var}(X \pm Y) = \text{Var}X + \text{Var}Y \pm 2\text{Cov}$ · $\text{Cov}(aX{+}b, cY{+}d) = ac\,\text{Cov}$ · shared trials: Cov = Var(shared part).

**Uniform region:** $f = \frac{1}{\text{area}}$ · $P(A) = \frac{\text{area}(A)}{\text{total}}$ · $P(A \mid B) = \frac{\text{area}(A\cap B)}{\text{area}(B)}$ · trapezoid $\frac{(a+b)}{2}h$ · constant density on a rectangle ⇒ $X, Y$ independent (events using both can still be dependent).

**Sampling (W6):** average: $\mu$, $\frac{\sigma}{\sqrt n}$ · sum: $n\mu$, $\sigma\sqrt n$ · $\hat p$: $p$, $\sqrt{\frac{p(1-p)}{n}}$ (need $np, n(1-p) \ge 10$) · $z = \frac{\text{value} - \text{center}}{\text{SD}}$ · **LLN**: $\bar X \to \mu$ as $n$ grows (where it lands) · **CLT**: $\bar X \approx$ normal for large $n$, any population (shape) · data never become normal · $n = 4$ from skewed: still skewed · `norm.cdf(x, mu, sd)` is a valid answer.

**CI (W7):** est ± crit × SE · $\hat p \pm z^*\sqrt{\hat p(1-\hat p)/n}$ · $\bar x \pm z^*\sigma/\sqrt n$ · $\bar x \pm t^*_{n-1}\,s/\sqrt n$ ($t^* > z^*$, → $z^*$ as $n$ grows) · $z^*$: 90% 1.645, 95% 1.96, 99% 2.576 · "95% confident that the [parameter] of all [population] is between __ and __" · 95% = of intervals from repeated samples, ~95% contain the truth · wider: ↑ confidence, ↑ $s$, ↓ $n$ · half the width needs 4× $n$ · claimed value outside ⇒ evidence against it.

**Bootstrap:** resample the **sample**, with replacement, same $n$, only its values · percentile: 95% = 2.5th to 97.5th, 90% = 5th to 95th · more resamples ≠ narrower · smaller $n$ ⇒ wider · + no formula needed, no normality · − computing, small or unrepresentative samples.

**Sampling methods:** simple random · stratified (some from **every** group) · cluster (**all** from some groups) · systematic (every $k$th) · convenience (biased).

**Φ:** 0.5 → .6915 · 1 → .8413 · 1.5 → .9332 · 2 → .9772 · 3 → .9987 · $\Phi(-z) = 1 - \Phi(z)$ · 68–95–99.7.
:::

```cards
- id: ex2c-dep
  q: How do you show from a joint table that X and Y are NOT independent? That they ARE?
  a: |-
    Not independent: find **one** cell with $p(x,y) \ne p_X(x)\,p_Y(y)$. A 0 cell whose row and column totals are positive is the fastest. Independent: every cell must match.
  tag: algorithm
- id: ex2c-cond
  q: |-
    $P(X = x \mid Y = y)$ from a joint table?
  a: |-
    $\frac{p(x,y)}{p_Y(y)}$: the cell divided by the marginal of the variable you're given.
  tag: formula
- id: ex2c-cov0
  q: Independent ⇒ Cov = 0. Does Cov = 0 ⇒ independent?
  a: |-
    No. Covariance only detects linear relationships; $Y = X^2$ with $X$ symmetric about 0 has Cov 0.
  tag: trap
- id: ex2c-varsum
  q: |-
    $\text{Var}(X - Y)$ in general, and when independent?
  a: |-
    $\text{Var}X + \text{Var}Y - 2\,\text{Cov}(X,Y)$. Independent: $\text{Var}X + \text{Var}Y$. Variances never subtract.
  tag: formula
- id: ex2c-region
  q: (X, Y) uniform on a region. How do you get P(A) and P(A | B)?
  a: |-
    Areas. $P(A) = \frac{\text{area}(A)}{\text{total area}}$ and $P(A \mid B) = \frac{\text{area}(A \cap B)}{\text{area}(B)}$. No integrals needed for triangles and trapezoids.
  tag: algorithm
- id: ex2c-se
  q: Center and SD of an average, a sum, and a sample proportion?
  a: |-
    Average: $\mu$, $\sigma/\sqrt n$. Sum: $n\mu$, $\sigma\sqrt n$. Proportion: $p$, $\sqrt{p(1-p)/n}$.
  tag: formula
- id: ex2c-lln-clt
  q: Law of Large Numbers vs Central Limit Theorem, one line each?
  a: |-
    Law of Large Numbers: $\bar X$ gets close to $\mu$ as $n$ grows (where it lands). Central Limit Theorem: for large $n$, $\bar X$ is approximately normal with SD $\sigma/\sqrt n$ (its shape), from almost any population.
  tag: compare
- id: ex2c-data
  q: With a large sample, do the individual observations become normal?
  a: No. The data keep the population's shape. Only the distribution of sample averages (or sums) becomes approximately normal.
  tag: trap
- id: ex2c-ci
  q: The three confidence intervals of Week 7?
  a: |-
    Proportion: $\hat p \pm z^*\sqrt{\hat p(1-\hat p)/n}$. Mean, σ known: $\bar x \pm z^*\sigma/\sqrt n$. Mean, σ unknown: $\bar x \pm t^*_{n-1}\,s/\sqrt n$.
  tag: formula
- id: ex2c-ci95
  q: What does "95% confidence" mean?
  a: If you repeated the sampling many times and built an interval each time, about 95% of the intervals would contain the true parameter. It's not a 95% chance for this one interval, and not "95% of individuals."
  tag: concept
- id: ex2c-width
  q: What makes a confidence interval wider?
  a: |-
    Higher confidence, more spread in the data ($\sigma$ or $s$), smaller $n$. Halving the width takes 4 times the sample size. More bootstrap resamples don't change it.
  tag: concept
- id: ex2c-boot
  q: What exactly is a bootstrap resample?
  a: n draws from the original sample, with replacement. Same size, only values from the sample, repeats allowed. It imitates sampling from the population because the sample stands in for the population.
  tag: definition
- id: ex2c-pct
  q: Percentile method, which percentiles for 95% and 90%?
  a: 95%, the 2.5th and 97.5th percentiles of the bootstrap statistics. 90%, the 5th and 95th.
  tag: formula
- id: ex2c-strat
  q: Stratified vs cluster sample?
  a: Stratified, a random sample from every group. Cluster, a few groups chosen at random, and everyone in them.
  tag: compare
- id: ex2c-nocalc
  q: Exam 2 with no calculator, what counts as a finished probability?
  a: |-
    An expression like $1 - \Phi(1)$ or `1 - norm.cdf(62, 60, 2)`; his posted solution says `norm.cdf` is valid on an exam. Know $\Phi(1) = .8413$, $\Phi(1.5) = .9332$, $\Phi(2) = .9772$.
  tag: exam
```

```practice
- type: num
  id: ex2-tab-px
  level: 1
  q: |-
    $X$ and $Y$ have this joint PMF:

    | | $Y = 1$ | $Y = 2$ |
    |---|---|---|
    | $X = 1$ | 0.1 | 0.2 |
    | $X = 2$ | 0.3 | 0 |
    | $X = 3$ | 0.1 | 0.3 |

    Find $P(X = 3)$.
  answer: 0.4
  solution: |-
    Add the $X = 3$ row: $0.1 + 0.3 = 0.4$. (The other marginals: $P(X=1) = 0.3$, $P(X=2) = 0.3$, $P(Y=1) = P(Y=2) = 0.5$.)
- type: mc
  id: ex2-tab-indep
  level: 1
  q: |-
    Same table: $p(1,1) = 0.1$, $p(1,2) = 0.2$, $p(2,1) = 0.3$, $p(2,2) = 0$, $p(3,1) = 0.1$, $p(3,2) = 0.3$. Are $X$ and $Y$ independent?
  choices:
    - Yes, because both values of Y have probability 0.5
    - "No: $P(X=2, Y=2) = 0$ but $P(X=2)\\,P(Y=2) = 0.15$"
    - Yes, because every probability is between 0 and 1
    - You can't tell without computing the covariance
  answer: 1
  solution: |-
    One mismatched cell proves dependence, and the 0 cell is the quickest: $P(X=2) = 0.3$ and $P(Y=2) = 0.5$, so independence would need $p(2,2) = 0.15$.
- type: num
  id: ex2-tab-cond
  level: 1
  q: |-
    Same table. Find $P(Y = 2 \mid X = 3)$.
  answer: 0.75
  solution: |-
    $\frac{p(3,2)}{P(X=3)} = \frac{0.3}{0.4} = 0.75$. Divide by the marginal of the variable you're given, here $X$.
- type: num
  id: ex2-tab-cov
  level: 2
  q: |-
    Same table. Find $\text{Cov}(X, Y)$.
  answer: 0.05
  answerText: "0.05 (that is, 1/20)"
  solution: |-
    $E[X] = 1(0.3) + 2(0.3) + 3(0.4) = 2.1$, $E[Y] = 1(0.5) + 2(0.5) = 1.5$.
    $E[XY] = 1(0.1) + 2(0.2) + 2(0.3) + 4(0) + 3(0.1) + 6(0.3) = 0.1 + 0.4 + 0.6 + 0 + 0.3 + 1.8 = 3.2$.
    $\text{Cov} = 3.2 - 2.1 \times 1.5 = 3.2 - 3.15 = 0.05$.
- type: num
  id: ex2-tri-c
  level: 1
  q: |-
    $(X, Y)$ has joint density $f(x,y) = c$ on the triangle with corners $(0,0)$, $(3,0)$ and $(0,3)$, and 0 elsewhere. Find $c$.
  answer: 2/9
  value: 0.2222222222
  answerText: "2/9"
  solution: |-
    The total volume must be 1: $c \times \text{area} = 1$. The triangle's area is $\frac12 \cdot 3 \cdot 3 = \frac92$, so $c = \frac29$.
- type: num
  id: ex2-sq-cond
  level: 2
  q: |-
    $(X, Y)$ is uniform on the square $0 \le x \le 2$, $0 \le y \le 2$. Let $A$ be $Y < X$ and $B$ be $X < 1$. Find $P(A \mid B)$.
  answer: 1/4
  value: 0.25
  answerText: "1/4"
  solution: |-
    $B$ is the strip $0 \le x < 1$, area 2. $A \cap B$ is the triangle under $y = x$ for $0 \le x < 1$: area $\frac12 \cdot 1 \cdot 1 = \frac12$. So $P(A \mid B) = \frac{1/2}{2} = \frac14$.
- type: mc
  id: ex2-sq-indep
  level: 2
  q: |-
    Same square and events ($A$: $Y < X$, $B$: $X < 1$). Are $A$ and $B$ independent?
  choices:
    - "Yes, because $X$ and $Y$ are independent on a square"
    - "No, because $P(A \\mid B) = \\frac14$ but $P(A) = \\frac12$"
    - "Yes, because $P(A) = P(B) = \\frac12$"
    - "No, because $A$ and $B$ overlap"
  answer: 1
  solution: |-
    $P(A) = \frac12$ (half the square lies below the diagonal), but given $B$ the chance drops to $\frac14$. $X$ and $Y$ are independent, but $A$ uses both of them, so that doesn't carry over. Overlapping isn't the reason either: independent events can overlap.
- type: mc
  id: ex2-cov0
  level: 1
  q: |-
    You compute $\text{Cov}(X, Y) = 0$. Which of these must be true?
  choices:
    - X and Y are independent
    - "$E[XY] = E[X]\\,E[Y]$"
    - "$\\text{Var}(X+Y) = \\text{Var}(X)\\cdot\\text{Var}(Y)$"
    - "The correlation is 1"
  answer: 1
  solution: |-
    $\text{Cov} = E[XY] - E[X]E[Y]$, so Cov = 0 means exactly that. It does **not** imply independence (covariance only sees linear relationships). And for variances of sums, the rule is $\text{Var}(X+Y) = \text{Var}X + \text{Var}Y$ when Cov = 0, a sum, not a product.
- type: num
  id: ex2-varminus
  level: 1
  q: |-
    $\text{Var}(X) = 4$, $\text{Var}(Y) = 9$, $\text{Cov}(X, Y) = -2$. Find $\text{Var}(X - Y)$.
  answer: 17
  solution: |-
    $\text{Var}(X) + \text{Var}(Y) - 2\,\text{Cov}(X,Y) = 4 + 9 - 2(-2) = 17$.
- type: num
  id: ex2-overlap
  level: 2
  q: |-
    Flip a fair coin 7 times. $X$ is the number of heads in the first 4 flips and $Y$ the number in the last 4. Find the correlation of $X$ and $Y$.
  answer: 0.25
  answerText: "1/4"
  solution: |-
    They share only flip 4. Write $X = A + Z$ and $Y = B + Z$ with $Z$ the shared flip and $A$, $B$, $Z$ independent; every covariance term but $\text{Cov}(Z,Z)$ is 0, so $\text{Cov}(X,Y) = \text{Var}(Z) = \frac14$. Each of $X$, $Y$ is Binomial(4, 1/2) with variance $4 \cdot \frac14 = 1$. So $\rho = \frac{1/4}{\sqrt{1 \cdot 1}} = \frac14$.
- type: num
  id: ex2-clt-avg
  level: 1
  q: |-
    Test scores have mean 80 and SD 15. Approximate the probability that the average of 25 scores is above 86. Use $\Phi(2) = 0.9772$.
  answer: 0.0228
  solution: |-
    SD of the average $= \frac{15}{\sqrt{25}} = 3$. $z = \frac{86 - 80}{3} = 2$, so $P \approx 1 - 0.9772 = 0.0228$. Unsimplified: `1 - norm.cdf(86, 80, 3)`.
- type: num
  id: ex2-clt-between
  level: 1
  q: |-
    Same scores (mean 80, SD 15, samples of 25). Approximate $P(77 < \bar X < 83)$. Use $\Phi(1) = 0.8413$.
  answer: 0.6826
  solution: |-
    $z = \pm\frac{3}{3} = \pm 1$, so $\Phi(1) - \Phi(-1) = 2(0.8413) - 1 = 0.6826$.
- type: num
  id: ex2-clt-sum
  level: 2
  q: |-
    A help desk gets a Poisson number of tickets with mean 2 per day, independently from day to day. Using the Central Limit Theorem without a continuity correction, approximate the probability of more than 120 tickets in 50 days. Use $\Phi(2) = 0.9772$.
  answer: 0.0228
  solution: |-
    The total of 50 days has mean $50 \times 2 = 100$ and variance $50 \times 2 = 100$ (a Poisson's variance equals its mean), so SD 10. $z = \frac{120 - 100}{10} = 2$, so $P \approx 1 - 0.9772 = 0.0228$. (The exact Poisson answer is 0.0227.)
- type: num
  id: ex2-phat
  level: 2
  q: |-
    The true proportion is $p = 0.2$. For a random sample of $n = 400$, approximate $P(\hat p < 0.17)$. Use $\Phi(1.5) = 0.9332$.
  answer: 0.0668
  solution: |-
    SD of $\hat p = \sqrt{\frac{0.2 \cdot 0.8}{400}} = \frac{0.4}{20} = 0.02$. $z = \frac{0.17 - 0.2}{0.02} = -1.5$, so $P \approx \Phi(-1.5) = 1 - 0.9332 = 0.0668$. Use $p$, not $\hat p$: the true proportion is given.
- type: free
  id: ex2-skew
  level: 2
  q: |-
    Download sizes are strongly right-skewed with mean 40 MB and SD 18 MB. Describe the shape, center and SD of the sampling distribution of the sample mean for $n = 9$ and for $n = 81$.
  answer: |-
    $n = 9$: center 40 MB, SD $\frac{18}{\sqrt9} = 6$ MB, still somewhat right-skewed (9 isn't enough to count on normality from a strongly skewed population).

    $n = 81$: center 40 MB, SD $\frac{18}{\sqrt{81}} = 2$ MB, approximately normal by the Central Limit Theorem.
  solution: |-
    The center never moves. The SD divides by $\sqrt n$, so 9 times the sample size gives a third of the SD. Only the shape claim needs the Central Limit Theorem.
- type: mc
  id: ex2-datanormal
  level: 1
  q: |-
    A student says: "If I collect 10,000 download sizes, their histogram will look normal, by the Central Limit Theorem." What's wrong?
  choices:
    - Nothing; 10,000 is far above the n ≥ 30 rule of thumb
    - The Central Limit Theorem is about averages (or sums), not individual values; the histogram of sizes keeps the population's skewed shape
    - The histogram would be normal only if the SD were known
    - It would look normal only with replacement
  answer: 1
  solution: |-
    More data makes the histogram a better picture of the **population**, which is skewed. It's the distribution of sample averages that becomes approximately normal.
- type: mc
  id: ex2-lln
  level: 1
  q: |-
    "If you roll a die many times, the average of the rolls will usually be close to 3.5." Which theorem is this?
  choices:
    - The Law of Large Numbers
    - The Central Limit Theorem
    - Neither
    - Bayes' theorem
  answer: 0
  solution: |-
    It's about where the average ends up, not about the shape of its distribution. That's the Law of Large Numbers.
- type: num
  id: ex2-ci-prop
  level: 2
  q: |-
    In a random sample of 150 students, 90 say they use the library weekly. Find the margin of error of the 95% confidence interval for the population proportion. (Use $z^* = 1.96$.)
  answer: 0.0784
  solution: |-
    $\hat p = 0.6$ and $\sqrt{\frac{0.6 \cdot 0.4}{150}} = \sqrt{0.0016} = 0.04$. Margin of error $= 1.96 \times 0.04 = 0.0784$, so the interval is about $(0.522, 0.678)$.
- type: mc
  id: ex2-ci-interp
  level: 1
  q: |-
    A 95% confidence interval for the proportion of all students who use the library weekly is (0.522, 0.678). Which statement is correct?
  choices:
    - There is a 95% probability that the sample proportion is between 0.522 and 0.678
    - 95% of students use the library between 52.2% and 67.8% of weeks
    - If we repeated the sampling many times, about 95% of the intervals built this way would contain the true proportion
    - The true proportion is certainly between 0.522 and 0.678
  answer: 2
  solution: |-
    The 95% describes the method across repeated samples. The sample proportion (0.6) is known, and the true proportion is either in this particular interval or not.
- type: mc
  id: ex2-ci-width
  level: 1
  q: |-
    Which change makes a confidence interval for a mean **narrower**?
  choices:
    - Raising the confidence level from 90% to 99%
    - Increasing the sample size
    - A larger sample standard deviation
    - Taking more bootstrap resamples
  answer: 1
  solution: |-
    The width shrinks like $1/\sqrt n$. Higher confidence and more spread make it wider. More bootstrap resamples only make the endpoints more stable.
- type: free
  id: ex2-ci-t
  level: 2
  q: |-
    A random sample of 16 phone batteries lasts $\bar x = 50$ hours on average, with $s = 8$ hours. Write the 95% confidence interval for the mean, first unsimplified and then as numbers, using $t^* = 2.131$ (15 degrees of freedom). What assumption does it need?
  answer: |-
    $50 \pm 2.131 \cdot \frac{8}{\sqrt{16}} = 50 \pm 2.131 \cdot 2 = 50 \pm 4.262$, about $(45.74, 54.26)$ hours.

    It assumes a random sample of independent batteries from a population that's roughly normal (no strong skew or outliers), because $n = 16$ is small.
  solution: |-
    $\sigma$ is unknown, so it's a $t$-interval with $n - 1 = 15$ degrees of freedom. With $z^* = 1.96$ the interval would be too narrow.
- type: mc
  id: ex2-boot-valid
  level: 1
  q: |-
    The original sample is 2, 5, 5, 9. Which is a valid bootstrap resample?
  choices:
    - 2, 5, 9
    - 2, 5, 5, 10
    - 9, 9, 9, 9
    - 5, 2, 9, 5, 5
  answer: 2
  solution: |-
    A resample has the same size as the original (4) and uses only values from it, with repeats allowed. All 9s is unlikely but valid.
- type: num
  id: ex2-boot-prob
  level: 2
  q: |-
    Same sample, 2, 5, 5, 9. What's the probability that a bootstrap resample is 5, 5, 5, 5?
  answer: 1/16
  value: 0.0625
  answerText: "1/16"
  solution: |-
    Each of the 4 draws picks one of the 4 positions with probability $\frac14$, and two of them hold a 5. So each draw is a 5 with probability $\frac24 = \frac12$, and all four: $\left(\frac12\right)^4 = \frac{1}{16}$.
- type: free
  id: ex2-boot-pct
  level: 1
  q: |-
    10,000 bootstrap means from a sample of 30 have these percentiles: 2.5th: 41, 5th: 43, 50th: 48, 95th: 53, 97.5th: 55. Give the 95% and the 90% percentile intervals, and say why one is wider.
  answer: |-
    95%: (41, 55). 90%: (43, 53). The 95% interval keeps more of the bootstrap distribution (it cuts off 2.5% per tail instead of 5%), so it reaches further into the tails.
  solution: |-
    The 50th percentile is the center of the bootstrap distribution, not an endpoint.
- type: mc
  id: ex2-boot-more
  level: 2
  q: |-
    You redo a bootstrap with 100,000 resamples instead of 1,000, from the same original sample. What happens to the 95% percentile interval?
  choices:
    - It gets about 10 times narrower
    - It stays about the same width, but its endpoints are more stable from run to run
    - It gets wider, because more extreme resamples appear
    - It becomes exactly the classical t-interval
  answer: 1
  solution: |-
    The width is set by the spread of the data and the original sample size. More resamples only reduce the simulation noise in the percentiles.
- type: free
  id: ex2-boot-wrong
  level: 2
  q: |-
    A student says: "Bootstrapping creates thousands of new data points, so it's like having a much bigger sample, and that's why the interval is accurate." What's wrong, and what does the bootstrap actually do?
  answer: |-
    No new information is created. Each resample has the same size $n$ and only reuses the original values, so the bootstrap can't make the sample bigger or more representative than it is. What it does: it treats the original sample as a stand-in for the population and resamples from it with replacement, so the spread of the recomputed statistic approximates how much the statistic would vary from sample to sample.
  solution: |-
    That's also why a small or unrepresentative original sample gives a poor bootstrap interval.
- type: free
  id: ex2-boot-claim
  level: 2
  q: |-
    A 95% bootstrap interval for the mean commute time of a college's students is (22.4, 27.9) minutes. (a) Interpret it. (b) Is a claimed mean of 30 minutes plausible? (c) A claimed mean of 25?
  answer: |-
    (a) We're 95% confident that the mean commute time of all the college's students is between 22.4 and 27.9 minutes.

    (b) 30 is outside the interval (above it), so the data are evidence that the mean is less than 30.

    (c) 25 is inside, so it's consistent with the data. That doesn't prove the mean is 25; many other values are also plausible.
- type: mc
  id: ex2-samp-cluster
  level: 1
  q: |-
    An airline randomly picks 8 of its flights on one day and surveys every passenger on those flights. What kind of sample is this?
  choices:
    - Simple random
    - Stratified
    - Cluster
    - Convenience
  answer: 2
  solution: |-
    The flights are the groups. A few groups are chosen at random and **everyone** in them is surveyed: cluster.
- type: mc
  id: ex2-samp-strat
  level: 1
  q: |-
    A college randomly picks 30 students from each of its four class years. What kind of sample is this?
  choices:
    - Simple random
    - Stratified
    - Cluster
    - Systematic
  answer: 1
  solution: |-
    A random sample from **every** group (class year): stratified. Cluster would be picking a few groups and surveying all of them.
```

```vocab
- term: Bootstrap distribution
  def: The collection of a statistic's values computed on many bootstrap resamples. Its spread estimates how much the statistic varies from sample to sample.
- term: Bootstrap resample
  def: A sample of the same size as the original, drawn from the original sample with replacement. It can repeat values but can't contain values the original doesn't have.
  eg: From 2, 5, 5, 9 one resample is 5, 2, 5, 5.
- term: Cluster sample
  def: Split the population into groups, pick some groups at random, and include everyone in the chosen groups.
  eg: Pick 3 city blocks at random and survey every resident.
- term: Confidence level
  def: The long-run fraction of intervals, built the same way from repeated samples, that contain the true parameter.
- term: Convenience sample
  def: A sample made of whoever is easiest to reach. It's usually not representative of the population.
  eg: Asking the first 50 people who walk by.
- term: Margin of error
  def: The "±" part of a confidence interval, the critical value times the standard error.
- term: Percentile method
  def: The bootstrap confidence interval this course uses, the middle part of the bootstrap distribution. For 95%, from its 2.5th to its 97.5th percentile.
- term: Simple random sample
  def: A sample chosen so that every possible group of n individuals is equally likely to be the sample.
- term: Stratified sample
  def: Split the population into groups (strata) and take a random sample from every group.
  eg: Randomly select 10 students from each grade.
- term: Systematic sample
  def: Pick a random starting point in a list, then take every kth individual.
  eg: Every 20th name after a random start.
- term: Uniform joint distribution
  def: A joint distribution whose density is constant on a region, equal to 1 divided by the region's area, so every probability is a ratio of areas.
```
