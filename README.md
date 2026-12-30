# JobSearch

Anannya Chamat's Product Analyst job search: resume-to-role matching, an interactive tracker, and a 60-day interview-prep plan (Dec 30, 2026 – Feb 27, 2027).

## Layout
- `resume/` — source resume
- `site/index.html` — the interactive site (Roles · 60-day plan · Interview prep · Outreach kit)
- `site/roles.js` — scored role data (edit this to add or re-score roles)
- `site/learn.js` — beginner lessons, video links and quizzes for each interview topic
- `site/learn-ui.js` — Learn tab rendering and interactive demos (joins, window functions, A/B simulator, sample size, funnel, payment flow, STAR builder)

## Scoring
Each role is scored out of 100: role/title 30, domain 25, skills 25, seniority 10, location 10.
80+ = apply now, 70–79 = strong, below 70 = backup. Roles were pulled 2026-12-29; re-run the search weekly.

Application status and plan checkmarks are saved in the browser's localStorage only.
