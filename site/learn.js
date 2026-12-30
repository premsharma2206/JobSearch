// Learn track: beginner-first lessons for Product Analyst interviews.
// Every video link below was found on YouTube on 2026-12-29. Lengths are approximate.
window.TRACKS = [
  {
    id: "sql", code: "SQL", name: "SQL: talking to data",
    blurb: "SQL is the language analysts use to ask a database questions. Almost every product analyst interview has a live SQL round.",
    topics: [
      {
        id: "sql-basics", title: "What a database is, and your first query", mins: 90,
        plain: "A database is a set of tables, like spreadsheet tabs. Each table has columns (what is stored, such as user_id or amount) and rows (one record each, like one payment). SQL is how you ask for exactly the rows and columns you want. The three words you'll use most: <b>SELECT</b> picks the columns, <b>FROM</b> names the table, and <b>WHERE</b> filters the rows. <b>ORDER BY</b> sorts and <b>LIMIT</b> keeps only the first few rows.",
        analogy: "It works like ordering at a café. SELECT is what you want (a latte), FROM is which counter you order at, and WHERE is the conditions (oat milk, under $6).",
        example: "-- Every declined payment over $100, newest first\nSELECT payment_id, user_id, amount, status\nFROM payments\nWHERE status = 'declined'\n  AND amount > 100\nORDER BY created_at DESC\nLIMIT 10;",
        why: "Every SQL round starts here. Interviewers check that she can turn a plain-English question into a query without hesitating.",
        videos: [
          { t: "SQL Full Course for free", ch: "Bro Code", len: "3h (watch the first 45 min)", url: "https://www.youtube.com/watch?v=5OdVJbNCSso" },
          { t: "SQL Tutorial for Beginners (and Technical Interview Questions Solved)", ch: "freeCodeCamp", len: "5h 25m (use chapters)", url: "https://www.youtube.com/watch?v=-fW2X7fh7Yg" }
        ],
        links: [
          { t: "SQLBolt: interactive lessons 1–5", url: "https://sqlbolt.com", note: "You type real queries in the browser. Best first stop." }
        ],
        quiz: { q: "Which part of a query removes rows you don't want?", o: ["SELECT", "WHERE", "ORDER BY", "LIMIT"], a: 1, e: "WHERE filters rows. SELECT only chooses which columns appear." }
      },
      {
        id: "sql-groupby", title: "Summarizing: COUNT, SUM, AVG and GROUP BY", mins: 90,
        plain: "Usually you don't want 4 million rows. You want an answer like 'how many payments per country?'. <b>Aggregate functions</b> squash many rows into one number: COUNT counts, SUM adds, AVG averages, MIN and MAX find the extremes. <b>GROUP BY</b> says 'do that once for each value of this column'. <b>HAVING</b> works like WHERE, but it filters the groups after they are summarized.",
        analogy: "Pour a jar of coins onto a table, sort them into piles by type (GROUP BY coin), then count each pile (COUNT).",
        example: "-- Approval rate per payment method, only methods with 1,000+ attempts\nSELECT payment_method,\n       COUNT(*) AS attempts,\n       AVG(CASE WHEN status = 'approved' THEN 1.0 ELSE 0 END) AS approval_rate\nFROM payments\nGROUP BY payment_method\nHAVING COUNT(*) >= 1000\nORDER BY approval_rate;",
        why: "Most business questions are 'X per Y'. The CASE WHEN trick inside AVG, which turns yes/no into a rate, comes up all the time.",
        videos: [
          { t: "SQL Tutorial for Beginners: aggregation and grouping chapters", ch: "freeCodeCamp", len: "use chapter list", url: "https://www.youtube.com/watch?v=-fW2X7fh7Yg" },
          { t: "SQL Tutorial: SQL for data analysis section", ch: "Simplilearn", len: "starts at 30:03", url: "https://www.youtube.com/watch?v=s5T-yfGsF7o&t=1803s" }
        ],
        links: [
          { t: "SQLBolt: lessons 10–12 (aggregates)", url: "https://sqlbolt.com", note: "Practice GROUP BY and HAVING interactively." }
        ],
        quiz: { q: "You want only the countries with more than 500 orders. Where does 'COUNT(*) > 500' go?", o: ["WHERE", "HAVING", "SELECT", "ORDER BY"], a: 1, e: "Conditions on an aggregate go in HAVING, because WHERE runs before the groups exist." }
      },
      {
        id: "sql-joins", title: "JOINs: combining two tables", mins: 75, widget: "joins",
        plain: "Data is split across tables. Users live in one table and payments in another. A <b>JOIN</b> glues them together using a shared column, usually an id. <b>INNER JOIN</b> keeps only rows that match on both sides. <b>LEFT JOIN</b> keeps every row from the left table and fills in blanks (NULL) where there's no match. RIGHT JOIN is the mirror image, and FULL JOIN keeps everything from both.",
        analogy: "Picture a guest list and a gift list. INNER is the guests who brought gifts. LEFT is every guest, with a blank next to anyone who didn't bring one.",
        example: "-- Every user, with their total spend (0 if they never paid)\nSELECT u.user_id, u.name,\n       COALESCE(SUM(p.amount), 0) AS total_spend\nFROM users u\nLEFT JOIN payments p ON p.user_id = u.user_id\nGROUP BY u.user_id, u.name;",
        why: "Picking the wrong join silently drops rows, which is the most common mistake interviewers look for. Saying 'I'll LEFT JOIN so users with zero payments still show up' earns points.",
        videos: [
          { t: "SQL Joins Explained", ch: "Socratica", len: "10m", url: "https://www.youtube.com/watch?v=9yeOJ0ZMUYw" },
          { t: "SQL Joins Basics (Visually Explained)", ch: "Data with Baraa", len: "40m", url: "https://www.youtube.com/watch?v=aY7z4HcHm5M" }
        ],
        links: [
          { t: "SQLBolt: lessons 6–7 (joins)", url: "https://sqlbolt.com", note: "Try each join type yourself." }
        ],
        quiz: { q: "You need every merchant, including ones with no transactions yet. Which join, with merchants on the left?", o: ["INNER JOIN", "LEFT JOIN", "CROSS JOIN", "Any join works"], a: 1, e: "LEFT JOIN keeps every merchant and shows NULL where there are no transactions. INNER would drop them." }
      },
      {
        id: "sql-window", title: "Window functions: ranking, running totals, previous row", mins: 120, widget: "window",
        plain: "GROUP BY squashes rows together. A <b>window function</b> adds a calculated column while keeping every row. The OVER(...) part defines the 'window': <b>PARTITION BY</b> splits rows into groups (say, per user) and <b>ORDER BY</b> sets the order inside each group. Common ones: <b>ROW_NUMBER</b> (1, 2, 3…), <b>RANK</b>, running <b>SUM</b>, and <b>LAG</b>/<b>LEAD</b> (the value from the previous or next row).",
        analogy: "A class report card. GROUP BY gives one average for the whole class. A window function writes each student's rank next to their name, and nobody disappears from the list.",
        example: "-- Each user's first payment, and days since their previous one\nSELECT user_id, created_at, amount,\n       ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at) AS nth_payment,\n       created_at - LAG(created_at) OVER (PARTITION BY user_id ORDER BY created_at) AS gap\nFROM payments;",
        why: "This is the topic that separates analyst candidates. Expect at least one question like 'first purchase per user', 'top 3 per category' or 'week-over-week change'.",
        videos: [
          { t: "SQL Window Functions | Clearly Explained", ch: "YouTube", len: "about 10m", url: "https://www.youtube.com/watch?v=rIcB4zMYMas" },
          { t: "SQL Window Functions: The Key to Succeeding in Data Science Interviews", ch: "Emma Ding", len: "13m", url: "https://www.youtube.com/watch?v=e-EL-6Vnkbg" },
          { t: "SQL Window Functions Basics (Visually Explained)", ch: "Data with Baraa", len: "57m", url: "https://www.youtube.com/watch?v=o666k19mZwE" }
        ],
        links: [
          { t: "DataLemur: free SQL interview questions", url: "https://datalemur.com", note: "Filter by 'window functions'. These are real company questions." }
        ],
        quiz: { q: "Two rows tie for 2nd place. What does RANK() give the next row?", o: ["3", "4", "2", "NULL"], a: 1, e: "RANK skips numbers after a tie (1, 2, 2, 4). DENSE_RANK doesn't skip (1, 2, 2, 3). Interviewers often ask about this difference." }
      },
      {
        id: "sql-patterns", title: "Interview patterns: CTEs, funnels and retention in SQL", mins: 150,
        plain: "A <b>CTE</b> (WITH name AS (...)) is a named mini-query you build first and then use, like doing a math problem in steps. Most interview questions are one of about a dozen patterns: funnel conversion, retention cohorts, top N per group, running totals, sessionizing events, and week-over-week change. Learn the patterns and new questions start to look familiar.",
        analogy: "A CTE is like prepping ingredients in separate bowls before you cook, so the final recipe reads cleanly.",
        example: "WITH first_pay AS (\n  SELECT user_id, MIN(DATE_TRUNC('month', created_at)) AS cohort\n  FROM payments GROUP BY user_id\n)\nSELECT f.cohort,\n       DATE_TRUNC('month', p.created_at) AS active_month,\n       COUNT(DISTINCT p.user_id) AS active_users\nFROM first_pay f JOIN payments p USING (user_id)\nGROUP BY 1, 2 ORDER BY 1, 2;",
        why: "Funnels and retention are the core of product analytics, and she has done both at PayPal and Capgemini. Writing the SQL live proves it.",
        videos: [
          { t: "SQL was HARD until I Learned these 12 Patterns", ch: "YouTube", len: "about 55m", url: "https://www.youtube.com/watch?v=cGtPup-EwrM" },
          { t: "SQL Full Course: CTE chapter", ch: "Simplilearn", len: "starts at 9:52:14", url: "https://www.youtube.com/watch?v=s5T-yfGsF7o&t=35534s" }
        ],
        links: [
          { t: "DataLemur", url: "https://datalemur.com", note: "Practice 3 questions a day, timed." },
          { t: "StrataScratch", url: "https://www.stratascratch.com", note: "Large bank of questions tagged by company." }
        ],
        quiz: { q: "What does a CTE (WITH … AS) mainly help with?", o: ["Making queries run faster", "Breaking a query into readable, named steps", "Creating a permanent table", "Deleting duplicates"], a: 1, e: "A CTE is a temporary, named step. It mostly helps readability, which interviewers value a lot." }
      }
    ]
  },
  {
    id: "stats", code: "STA", name: "Statistics: knowing when a difference is real",
    blurb: "Statistics answers one question: is this difference real, or did it happen by luck? A/B testing is built on it.",
    topics: [
      {
        id: "stats-basics", title: "Averages, spread and the bell curve", mins: 60,
        plain: "The <b>mean</b> is the average. The <b>median</b> is the middle value, which outliers don't move. A billionaire walking into a room raises the mean, not the median. <b>Standard deviation</b> measures how spread out values are. A <b>distribution</b> is the shape you get when you plot how often each value happens. The bell-shaped <b>normal distribution</b> shows up everywhere. A <b>sample</b> is the slice of data you have, and the <b>population</b> is everything you're trying to learn about.",
        analogy: "Measure the heights of 50 people at a mall (the sample) to guess the average height of the whole city (the population).",
        example: "Order values: $10, $12, $11, $13, $500\nMean = $109.20 (pulled up by the $500 order)\nMedian = $12 (a better 'typical' value here)",
        why: "Interviewers ask 'mean or median for order value?' and want to hear 'median, because order values have outliers'.",
        videos: [
          { t: "Population and Estimated Parameters, Clearly Explained", ch: "StatQuest", len: "15m", url: "https://www.youtube.com/watch?v=vikkiwjQqfU" },
          { t: "The standard error, Clearly Explained", ch: "StatQuest", len: "about 11m", url: "https://www.youtube.com/watch?v=XNgt7F6FqDU" }
        ],
        links: [
          { t: "Seeing Theory (Brown University)", url: "https://seeing-theory.brown.edu", note: "Interactive visual statistics. Start with chapter 1." },
          { t: "Khan Academy: Statistics & Probability", url: "https://www.khanacademy.org/math/statistics-probability", note: "Short lessons with practice questions." }
        ],
        quiz: { q: "Most payments are $20–$40, but a few are $10,000. Which best describes a 'typical' payment?", o: ["Mean", "Median", "Max", "Sum"], a: 1, e: "Outliers drag the mean. The median stays at the typical value." }
      },
      {
        id: "stats-clt", title: "The Central Limit Theorem", mins: 45,
        plain: "Take many samples and average each one. Those <b>averages</b> form a bell curve, even when the original data isn't bell-shaped (order values are very lopsided, for example). That's the <b>Central Limit Theorem</b>. It's the reason the usual A/B test math works on messy real-world data, as long as the sample is reasonably large.",
        analogy: "One die roll is random, 1 to 6. Average 30 rolls, repeat that many times, and the averages pile up around 3.5 in a bell shape.",
        example: "Daily revenue per user is very skewed.\nAverage it over 10,000 users per group → the average behaves like a bell curve\n→ a t-test or z-test is valid for comparing groups.",
        why: "It's the standard follow-up question: 'Your metric isn't normally distributed. Can you still use a t-test?' The answer is yes, thanks to the CLT, when samples are large.",
        videos: [
          { t: "But what is the Central Limit Theorem?", ch: "3Blue1Brown", len: "31m", url: "https://www.youtube.com/watch?v=zeJD6dqJ5lo" },
          { t: "The Central Limit Theorem, Clearly Explained", ch: "StatQuest", len: "7m", url: "https://www.youtube.com/watch?v=YAlJCEDH2uY" }
        ],
        links: [
          { t: "Seeing Theory: Probability Distributions", url: "https://seeing-theory.brown.edu", note: "Watch sample means form a bell curve." }
        ],
        quiz: { q: "The Central Limit Theorem says what becomes roughly normal?", o: ["The raw data itself", "The averages of many samples", "Only data from people", "The median"], a: 1, e: "It's about sample means. The raw data can keep any shape." }
      },
      {
        id: "stats-pvalue", title: "Hypothesis tests and p-values", mins: 60,
        plain: "Start by assuming there's <b>no difference</b> (the 'null hypothesis'). The <b>p-value</b> answers: if there really were no difference, how often would we see a gap at least this big just by luck? A small p-value, conventionally below 0.05, means 'this would be unusual by luck alone', so we call the result <b>statistically significant</b>. A p-value is <i>not</i> the probability the result is true, and it doesn't tell you how big the effect is.",
        analogy: "A friend flips a coin and gets 9 heads out of 10. If the coin were fair, that would happen about 1% of the time. That's suspicious enough to doubt the coin.",
        example: "Control conversion: 10.0%   New checkout: 10.6%\np-value = 0.03\n→ If there were no real difference, a gap this big would show up only 3% of the time.\n→ Below 0.05, so call it significant (and still check that 0.6pp is worth shipping).",
        why: "She'll be asked to explain a p-value in plain words. This is the most common statistics question in product analyst interviews.",
        videos: [
          { t: "p-values: What they are and how to interpret them", ch: "StatQuest", len: "11m", url: "https://www.youtube.com/watch?v=vemZtEM63GY" },
          { t: "How to calculate p-values", ch: "StatQuest", len: "25m", url: "https://www.youtube.com/watch?v=JQc3yx0-Q9E" }
        ],
        links: [
          { t: "Seeing Theory: Frequentist Inference", url: "https://seeing-theory.brown.edu", note: "Visual hypothesis testing." }
        ],
        quiz: { q: "p = 0.02 means…", o: ["There's a 2% chance the new feature is worse", "If there were no real difference, a result this extreme would happen about 2% of the time", "The effect is 2% big", "98% of users liked it"], a: 1, e: "That's the textbook definition. The other answers are the classic misreadings interviewers listen for." }
      },
      {
        id: "stats-ci", title: "Confidence intervals", mins: 30,
        plain: "A single number like '+0.6pp' hides uncertainty. A <b>95% confidence interval</b> gives a range, for example '+0.1pp to +1.1pp'. Strictly, it means that if we repeated the experiment many times, 95% of the intervals built this way would contain the true effect. <b>If the interval doesn't include 0, the result is significant</b> at the 5% level. More data gives a narrower interval.",
        analogy: "A weather forecast that says '70–76°F' is more honest than '73°F'.",
        example: "Lift in conversion: +0.6pp, 95% CI [+0.1pp, +1.1pp]\n→ Doesn't cross 0 → significant\n→ Worst plausible case is still positive → safer to ship",
        why: "Reporting a range shows maturity. Interviewers like 'I'd share the confidence interval, not just the p-value'.",
        videos: [
          { t: "Confidence Intervals, Clearly Explained", ch: "StatQuest", len: "7m", url: "https://www.youtube.com/watch?v=TqOeMYtOc1w" }
        ],
        links: [
          { t: "Seeing Theory: Confidence intervals", url: "https://seeing-theory.brown.edu", note: "Watch intervals catch, or miss, the true value." }
        ],
        quiz: { q: "The 95% CI for a lift is [−0.2pp, +0.9pp]. Is it significant at 5%?", o: ["Yes", "No, because the interval includes 0", "Only if p < 0.01", "Can't tell"], a: 1, e: "The interval includes 0, so 'no effect' is still plausible. Not significant." }
      },
      {
        id: "stats-power", title: "Statistical power and sample size", mins: 60, widget: "samplesize",
        plain: "<b>Power</b> is the chance the test detects an effect when one really exists. The usual target is 80%. Power goes up with more users, bigger effects and less noisy metrics. The <b>Minimum Detectable Effect (MDE)</b> is the smallest lift you care about catching. Before running a test, you calculate <b>sample size</b>: how many users each group needs to reach 80% power for your MDE.",
        analogy: "Trying to hear a whisper in a loud room. Power is how likely you are to hear it. A louder whisper (bigger effect) or listening longer (more users) both help.",
        example: "Baseline conversion 10%, want to detect +5% relative (to 10.5%)\nα = 0.05, power = 80%\n→ about 58,000 users per group",
        why: "'How long would you run this test?' is a standard question. The answer goes through MDE, power and sample size.",
        videos: [
          { t: "Statistical Power, Clearly Explained", ch: "StatQuest", len: "8m", url: "https://www.youtube.com/watch?v=Rsc5znwR5FA" },
          { t: "Power Analysis, Clearly Explained", ch: "StatQuest", len: "17m", url: "https://www.youtube.com/watch?v=VX_M3tIyiYk" }
        ],
        links: [
          { t: "Evan Miller's sample size calculator", url: "https://www.evanmiller.org/ab-testing/sample-size.html", note: "The calculator many analysts use." }
        ],
        quiz: { q: "You want to detect a smaller effect. What happens to the required sample size?", o: ["It goes down", "It goes up", "No change", "It depends on the p-value"], a: 1, e: "Smaller effects are harder to see, so you need more users. Halving the MDE needs about 4× the users." }
      }
    ]
  },
  {
    id: "ab", code: "A/B", name: "A/B testing: experiments",
    blurb: "An A/B test randomly splits users. One group sees the current product and the other sees the change. Then you compare. This is a core skill for the role.",
    topics: [
      {
        id: "ab-basics", title: "Designing an A/B test, step by step", mins: 90, widget: "absim",
        plain: "1) <b>Hypothesis</b>: 'Showing saved cards first will raise checkout conversion.' 2) <b>Randomization unit</b>: usually the user. 3) <b>Primary metric</b>: the one number that decides, such as conversion. 4) <b>Guardrail metrics</b>: things that must not get worse, such as fraud rate, refunds or page load time. 5) <b>Sample size and duration</b>, from a power calculation; run full weeks to cover weekday and weekend patterns. 6) <b>Sanity checks</b>, then 7) <b>decide</b>: ship, don't ship, or iterate.",
        analogy: "It's a fair taste test. Customers get cookie A or B at random, nobody knows which, and you count which one gets finished.",
        example: "Hypothesis: one-click retry after a soft decline lifts payment success\nUnit: user   Primary: payment success rate   Guardrails: fraud rate, chargebacks\nMDE: +1pp   Duration: 2 full weeks",
        why: "She has designed six checkout experiments at PayPal. Walking through these steps clearly, with that experience, is her strongest interview story.",
        videos: [
          { t: "A/B Testing Fundamentals: What Every Data Scientist Needs to Know", ch: "Emma Ding", len: "12m", url: "https://www.youtube.com/watch?v=VpTlNRUcIDo" },
          { t: "A/B Testing in Data Science Interviews by a Google Data Scientist", ch: "DataInterview", len: "20m", url: "https://www.youtube.com/watch?v=DUNk4GPZ9bw" }
        ],
        links: [
          { t: "Udacity: A/B Testing by Google (free course)", url: "https://www.udacity.com/course/ab-testing--ud257", note: "The classic free course." },
          { t: "Book: Trustworthy Online Controlled Experiments", url: "https://www.amazon.com/Trustworthy-Online-Controlled-Experiments-Practical/dp/1108724264", note: "The industry reference. Chapters 1–3 are enough." }
        ],
        quiz: { q: "Which is a guardrail metric for a faster-checkout test?", o: ["Checkout conversion", "Fraud / chargeback rate", "Number of experiments run", "Button color"], a: 1, e: "Conversion is the primary metric. Fraud rate is a guardrail: faster checkout must not let in more fraud." }
      },
      {
        id: "ab-pitfalls", title: "Ways experiments go wrong", mins: 75,
        plain: "<b>Peeking</b>: checking results daily and stopping the moment p < 0.05 inflates false positives, so decide the duration in advance. <b>Sample Ratio Mismatch (SRM)</b>: you planned 50/50 but got 52/48 on large traffic, which means something is broken in the setup, so don't trust the results. <b>Novelty effect</b>: users click a new thing because it's new, and the lift fades. <b>Multiple testing</b>: test 20 metrics and about 1 will look 'significant' by luck. <b>Interference</b>: users affect each other, as in marketplaces or social apps. <b>Simpson's paradox</b>: a trend in every subgroup can reverse when the groups are combined.",
        analogy: "Peeking is like flipping a coin until you get 3 heads in a row and then declaring the coin unfair.",
        example: "Test planned 50/50. Actual: control 101,200 users, treatment 98,100.\n→ Chi-square test for SRM: p < 0.001 → assignment is broken\n→ Investigate (bot filtering? redirect bug?) before reading any metric.",
        why: "Spotting these problems is what makes an analyst trustworthy. Expect questions like 'the test won, but revenue dropped after launch. Why?'",
        videos: [
          { t: "Crack A/B Testing Problems for Data Science Interviews", ch: "Emma Ding", len: "17m", url: "https://www.youtube.com/watch?v=X8u6kr4fxXc" },
          { t: "p-hacking and power calculations", ch: "StatQuest", len: "19m", url: "https://www.youtube.com/watch?v=UFhJefdVCjE" },
          { t: "Simpson's Paradox", ch: "YouTube", len: "short", url: "https://www.youtube.com/watch?v=ebEkn-BiW5k" }
        ],
        links: [
          { t: "Book: Trustworthy Online Controlled Experiments, ch. 3 (Twyman's Law) and ch. 21 (SRM)", url: "https://www.amazon.com/Trustworthy-Online-Controlled-Experiments-Practical/dp/1108724264", note: "Where these pitfalls are defined." }
        ],
        quiz: { q: "A test shows a big lift in week 1 that shrinks to nothing by week 4. Most likely cause?", o: ["Simpson's paradox", "Novelty effect", "SRM", "Low power"], a: 1, e: "Users tried the new thing because it was new, and the effect wore off. Run longer, or look at new users only." }
      }
    ]
  },
  {
    id: "prod", code: "PRD", name: "Product sense: thinking like a product person",
    blurb: "These rounds have no code. Interviewers give an open question about a product and want to see structured thinking.",
    topics: [
      {
        id: "prod-metrics", title: "Choosing metrics: North Star, inputs, guardrails", mins: 60,
        plain: "A <b>North Star metric</b> is the one number that best captures the value users get, such as 'nights booked' for Airbnb or 'successful payments' for a checkout product. <b>Input metrics</b> are the levers that drive it: more visitors, a higher approval rate, more saved cards. <b>Guardrails or counter-metrics</b> stop you from gaming it: fraud rate, refunds, complaints. Revenue alone is usually a weak North Star because it lags behind user value.",
        analogy: "The North Star is your final grade. Inputs are attendance, homework and study hours. The guardrail is 'without cheating'.",
        example: "Product: PayPal Checkout for merchants\nNorth Star: successful checkout payments per week\nInputs: checkout starts × completion rate × approval rate\nGuardrails: fraud loss rate, chargeback rate, p95 latency",
        why: "'How would you measure success for X?' is the most common product question. She built a 30-metric framework at PayPal, so she can use it as her example.",
        videos: [
          { t: "Product Manager Interviews: Success Metrics", ch: "YouTube", len: "about 12m", url: "https://www.youtube.com/watch?v=yHJYtNLh4Vo" },
          { t: "North Star Metrics Explained", ch: "Uplatz", len: "about 7m", url: "https://www.youtube.com/watch?v=01mFTOXvJH0" }
        ],
        links: [],
        quiz: { q: "Why is revenue often a poor North Star?", o: ["It's hard to measure", "It lags user value and can be gamed short-term", "Investors dislike it", "It's always flat"], a: 1, e: "Revenue can rise while users get less value, for example through price hikes. A North Star should reflect value delivered." }
      },
      {
        id: "prod-funnel", title: "Funnels and retention", mins: 60, widget: "funnel",
        plain: "A <b>funnel</b> follows users through steps (visit, add payment, submit, approved) and shows the share that survives each one. The biggest drop is usually the biggest opportunity. <b>Retention</b> asks: of the people who started in January (a <b>cohort</b>), how many are still active in month 1, 2, 3? A healthy product's retention curve <b>flattens out</b> instead of falling to zero.",
        analogy: "A funnel is a leaky pipe: find the biggest leak first. Retention is a gym: how many January sign-ups still come in March?",
        example: "Checkout funnel: 10,000 start → 6,200 enter card (62%) → 4,100 submit (66%) → 3,700 approved (90%)\nBiggest leak: start → enter card. Hypothesis: too many form fields.",
        why: "She has built funnels in Mixpanel and Amplitude across 8M+ sessions, so she can talk about this from real experience.",
        videos: [
          { t: "How To Keep Your Users (cohort retention)", ch: "Y Combinator Startup School", len: "about 25m", url: "https://www.youtube.com/watch?v=VNxBZ7ka5J0" },
          { t: "Why Your Customers Leave (Cohort Analysis Explained)", ch: "Jotform", len: "6m", url: "https://www.youtube.com/watch?v=spXPj0-E5Lk" }
        ],
        links: [],
        quiz: { q: "A good long-term retention curve…", o: ["Drops steadily to 0%", "Flattens out at some level", "Goes up every month", "Is always above 90%"], a: 1, e: "A flat curve means a core group keeps getting value. Steady decline to zero means the product leaks every user." }
      },
      {
        id: "prod-rca", title: "'The metric dropped': root-cause analysis", mins: 75, widget: "rca",
        plain: "The classic question: 'Checkout conversion fell 5% yesterday. What do you do?' Don't jump to a cause. Use the same steps every time: 1) <b>Clarify</b>: which metric exactly, compared to what, how sudden? 2) <b>Check the data</b>: is tracking broken? 3) <b>Internal changes</b>: releases, experiments, pricing, outages? 4) <b>External factors</b>: holidays, competitors, a bank outage? 5) <b>Segment</b> by platform, country, payment method and new vs. returning users to find where the drop is. 6) Form a hypothesis and confirm it.",
        analogy: "A doctor checks whether the thermometer works, then asks about recent changes, then narrows down symptoms, before giving a diagnosis.",
        example: "Approval rate down 3pp → segment → only Visa debit, only one issuer bank\n→ issuer had an outage at 2pm → external, temporary, monitor and notify merchants.",
        why: "This shows up in almost every product analyst loop. Calm, structured answers stand out.",
        videos: [
          { t: "Crack Metric/Business Case/Product Sense Problems", ch: "Emma Ding", len: "about 20m", url: "https://www.youtube.com/watch?v=nPJKFWMiIC8" },
          { t: "Meta Product Sense Mock Interview: Friend Requests Down", ch: "YouTube", len: "mock interview", url: "https://www.youtube.com/watch?v=JjWxUeakfFI" },
          { t: "YouTube Watch Time Root Cause Analysis (mock)", ch: "Exponent", len: "24m", url: "https://www.youtube.com/watch?v=l8s9_ScogCk" }
        ],
        links: [],
        quiz: { q: "Conversion dropped sharply at exactly midnight. What do you check first?", o: ["Competitor pricing", "Whether tracking or logging broke (data issue)", "Long-term user trends", "Run an A/B test"], a: 1, e: "A sudden, exact-time drop often points to a data or logging change. Rule that out before chasing business causes." }
      }
    ]
  },
  {
    id: "pay", code: "PAY", name: "Payments: how money moves",
    blurb: "Most of the target roles are in fintech. Explaining the payment flow clearly makes her PayPal experience stand out.",
    topics: [
      {
        id: "pay-flow", title: "How a card payment works", mins: 45, widget: "payflow",
        plain: "Five parties: the <b>cardholder</b> (the customer), the <b>merchant</b> (the store), the <b>acquirer/processor</b> (the merchant's bank or provider, like PayPal or Stripe), the <b>card network</b> (Visa, Mastercard) and the <b>issuer</b> (the customer's bank). <b>Authorization</b> happens in seconds: can this card pay this amount? <b>Capture and clearing</b> confirm the final amount, usually in batches. <b>Settlement</b> moves the money, minus fees. The biggest fee is <b>interchange</b>, which goes to the issuer.",
        analogy: "Authorization is like a restaurant checking your reservation exists. Settlement is paying the bill after the meal.",
        example: "Authorization rate = approved ÷ attempted\nSoft decline (e.g. insufficient funds, 'do not honor') → can retry later\nHard decline (e.g. stolen card, closed account) → never retry",
        why: "Authorization rates, declines and retries are the main metrics at payments companies, and she has worked on all of them.",
        videos: [
          { t: "How Card Payments Actually Work", ch: "Jay Get It", len: "8m", url: "https://www.youtube.com/watch?v=CiX8tK7Hg_k" },
          { t: "Payment Processing: Authorization, Clearing and Settlement Basics", ch: "NurtureLearning", len: "9m", url: "https://www.youtube.com/watch?v=gzTYbl2Kwuk" }
        ],
        links: [],
        quiz: { q: "Who makes the final approve/decline decision on a card payment?", o: ["The merchant", "The card network", "The issuing bank", "The acquirer"], a: 2, e: "The issuer (the customer's bank) decides. The network routes the message and the acquirer represents the merchant." }
      },
      {
        id: "pay-risk", title: "Chargebacks, fraud and 3-D Secure", mins: 30,
        plain: "A <b>chargeback</b> is when a customer disputes a charge with their bank and the money is pulled back from the merchant, plus a fee. A merchant with too many chargebacks gets fined. <b>3-D Secure (3DS)</b> adds an identity check, such as a code from the bank app. It reduces fraud and usually shifts fraud liability to the issuer, but it can add friction and lower conversion. That trade-off between conversion and fraud comes up constantly in payments analytics.",
        analogy: "3DS is like a bouncer checking ID. Fewer troublemakers get in, but the line moves slower.",
        example: "Test: require 3DS on orders over $250\nPrimary: fraud loss rate ↓   Guardrail: checkout conversion (must not drop over 0.5pp)",
        why: "It's a good test of whether she can reason about a trade-off between two metrics.",
        videos: [
          { t: "Chargebacks explained", ch: "emerchantpay", len: "4m", url: "https://www.youtube.com/watch?v=lL3QP23K07M" },
          { t: "What Is 3DSecure?", ch: "MerchantAccounts.ca", len: "about 8m", url: "https://www.youtube.com/watch?v=QtOOOvYuxx8" }
        ],
        links: [],
        quiz: { q: "Turning on 3DS for all orders will most likely…", o: ["Raise fraud and raise conversion", "Lower fraud but may lower conversion", "Have no effect", "Remove interchange fees"], a: 1, e: "That's the core trade-off. Extra security catches fraud but adds a step where some honest customers give up." }
      }
    ]
  },
  {
    id: "beh", code: "BEH", name: "Behavioral: telling her story",
    blurb: "Every loop has 'Tell me about a time…' questions. The answer structure matters as much as the content.",
    topics: [
      {
        id: "star", title: "The STAR method", mins: 45, widget: "star",
        plain: "<b>S</b>ituation (1–2 sentences of context), <b>T</b>ask (what she owned), <b>A</b>ction (what <i>she</i> did, step by step; this should be the longest part, and use 'I', not 'we'), <b>R</b>esult (a number, plus what she learned). Aim for 90 seconds to 2 minutes. Prepare about 7 stories that together cover impact, conflict, failure, influence, ambiguity, a deadline and data quality. Each story can answer several questions.",
        analogy: "A movie trailer: set the scene fast, show the hero acting, end on the payoff.",
        example: "S: Payment failures were rising across merchant segments.\nT: I had to find where and why.\nA: I queried 4.6M transactions, split by method, segment and decline code, and found a retryable soft-decline cluster…\nR: About $420K a year in recovery opportunity, now on the roadmap.",
        why: "Behavioral rounds often decide offers between technically equal candidates.",
        videos: [
          { t: "How to Ace Interviews Using the STAR Technique", ch: "Indeed", len: "5m", url: "https://www.youtube.com/watch?v=PuZw3PEECIU" },
          { t: "STAR Method: How to Ace Your Amazon Interview", ch: "Inside Amazon", len: "6m", url: "https://www.youtube.com/watch?v=UQrTMxouDUY" }
        ],
        links: [],
        quiz: { q: "Which STAR part should take the most time?", o: ["Situation", "Task", "Action", "Result"], a: 2, e: "Action is where interviewers see what she did. Keep Situation and Task short." }
      }
    ]
  },
  {
    id: "py", code: "PY", name: "Python (pandas): when SQL isn't enough",
    blurb: "Some loops use Python for take-homes. pandas is like SQL inside Python.",
    topics: [
      {
        id: "pandas", title: "pandas basics: load, filter, group, merge", mins: 120,
        plain: "A <b>DataFrame</b> is a table in Python. Load a CSV with <code>pd.read_csv</code>. Filter with <code>df[df.status == 'declined']</code>. Summarize with <code>groupby(...).agg(...)</code>, which is SQL's GROUP BY. Combine tables with <code>merge</code>, which is SQL's JOIN. Reshape with <code>pivot_table</code>, which is how you build a cohort table.",
        analogy: "If SQL is ordering at a counter, pandas is having the kitchen to yourself. Same ingredients, more freedom.",
        example: "import pandas as pd\ndf = pd.read_csv('payments.csv')\n(df[df.amount > 0]\n   .groupby('payment_method')\n   .agg(attempts=('id','count'), approval=('approved','mean'))\n   .sort_values('approval'))",
        why: "Take-homes often say 'use SQL or Python'. Knowing pandas basics keeps both options open.",
        videos: [
          { t: "Python Pandas Tutorial (Part 1): Getting Started", ch: "Corey Schafer", len: "23m", url: "https://www.youtube.com/watch?v=ZyhVh-qRZPA" },
          { t: "Python Pandas Tutorial (Part 8): Grouping and Aggregating", ch: "Corey Schafer", len: "49m", url: "https://www.youtube.com/watch?v=txMdrV1Ut64" },
          { t: "Complete Python Pandas Data Science Tutorial", ch: "Keith Galli", len: "1h 34m", url: "https://www.youtube.com/watch?v=2uvysYbKdjM" }
        ],
        links: [
          { t: "Kaggle Learn: Pandas (free, in-browser)", url: "https://www.kaggle.com/learn/pandas", note: "Short lessons with exercises. No setup needed." }
        ],
        quiz: { q: "What is pandas' equivalent of SQL's JOIN?", o: ["concat", "merge", "groupby", "pivot"], a: 1, e: "merge joins on keys (with how='left', 'inner' and so on). concat just stacks tables." }
      }
    ]
  }
];

window.GLOSSARY = [
  ["Conversion rate", "Share of users who complete a goal, e.g. paid ÷ started checkout."],
  ["Authorization rate", "Approved payments ÷ attempted payments. A key payments health metric."],
  ["Cohort", "A group of users who share a start point, e.g. everyone who signed up in January."],
  ["Retention", "Share of a cohort still active after N days, weeks or months."],
  ["Null hypothesis", "The default assumption that there is no difference between A and B."],
  ["p-value", "If there were no real difference, how often you'd see a result this extreme by luck."],
  ["Confidence interval", "A range of plausible values for the true effect."],
  ["Statistical power", "Chance of detecting a real effect. Usually set at 80%."],
  ["MDE", "Minimum Detectable Effect: the smallest change worth detecting."],
  ["Guardrail metric", "A metric that must not get worse, e.g. fraud rate."],
  ["SRM", "Sample Ratio Mismatch: the traffic split isn't what you planned, which signals a broken test."],
  ["Novelty effect", "A temporary lift because something is new."],
  ["North Star metric", "The one metric that best reflects the value users get."],
  ["Interchange", "Fee the merchant's side pays the card issuer on each card sale."],
  ["Chargeback", "A customer disputes a charge and the bank reverses it from the merchant."],
  ["Window function", "SQL calculation across related rows that keeps every row (RANK, LAG, running SUM)."]
];
