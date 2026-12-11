# Change log

## Round 21, 2026-12-06 (local 6ad3e562d560, published as artifact version 1796601265-856d, AI on)
- Pats Peak prices rechecked by the student on the official 2026-27 pages (own browser, 12/6): $105 weekend, $76 weekday, $52 rental, $5 card all match. Source date for Pats Peak set to 2026-12-06. Holiday dates and the beginner-area price were not rechecked (still 11/30).
- Pats Peak card: "Helmet +$14, not included" after the price breakdown; "Reservation required" tag for weekend/holiday or mixed trips, "Weekends: reserve ahead" when no date is given; no tag on weekday-only trips. Details text mentions the $14 helmet.
- Regression (SYSTEM TEST, vs Round 20): s1 104/104 known flags in both builds, s2 0, s5 1 known flag, mine all SAME, no JS errors, no overflow at 375/1280.
- Evidence: evidence/price_check_2026-12-06/ (screenshots, after_round21/). Backup: backup/index_before_reserve_helmet_2026-12-06.html

## Round 20, 2026-12-06 (local b91967d79ed1, published, AI on)
- Named Pats Peak: the real-price card leads (first, wide, biggest number, group total, "No student price confirmed"). The sample resort becomes a smaller "Sample for comparison" card; its budget tag and student price name the sample resort.
- Found by the simulated walkthrough (evidence/simulated_user_walkthrough_2026-12-06/). Regression the same as Round 19.

## Round 19, 2026-12-05 (local ed8a6f553fc6, published, AI on)
- AI budget check: Claude's amount is kept when it is written in the sentence ("600", "2k", "three hundred", "300美元"), not only when the rules find it. Dates, ages and head counts are not taken as money. Limits ($20 to $100,000) unchanged.
- Retested: budget 1,325 cases, 100 phrasings, club, prices and dates, AI mock 232 checks (1 known flag), 375px layout. Same results as before.
- Claude test page republished.
- Run 2 (2026-12-06, SYSTEM TEST): Claude after checks 353/360, 0 wrong (run 1: 344). Rules + Claude 356/360, 27/30 sentences fully right (run 1: 349, 24/30). Evidence: evidence/2026-12-06_ai_eval_run2.json

## Round 18, 2026-12-02 (AI on, test page)
- Product page declares the sample capability: "Read with Claude (AI)" now shows for signed-in viewers. Code unchanged.
- New test page (eval/) runs 30 sentences through rules and Claude and saves results.
- Rules baseline: 314/360 fields right. Claude result: not run yet.

## Round 17, 2026-12-02 (local f72e8c943a45, published as Version 31, AI off)
- Round 16 is now live.
- A closed sale says "Sales ended", not "Not eligible" (Key dates and Compare table).
- Retested: budget 1,325 cases, 100 phrasings, club, prices and dates. Live check on Tickets and Key dates.

## Round 16, 2026-11-30 (local bb7cf7f781c5, published 2026-12-02 with Round 17)
- Fewer words on all 8 pages, one big number per block, details folded.
- Pats Peak real price card, separate from samples, hidden after 45 days.
- Official Epic, Ikon, College New England and rental prices. Epic ends Dec 6.
- Removed four unconfirmed deals, 'Every pass compared' and the $356 stat.

## Round 14, 2026-11-30 (local 3455bd4aedad, published as Version 30, AI off)
- Real passes at a sample resort say 'Sample resort, real pass' with the source and recorded date. Day tickets keep 'Sample price'.
- Savings say 'vs. sample day tickets'.

## Round 12, 2026-11-30 (local 14c0c952d35e, published as Version 29, AI off)
- Groups can say if everyone is in the ski club (question with Yes/No, and a field in Adjust Details). Club prices only after Yes.
- The question shows only when club prices would be cheaper, and not after the Dec 1 cutoff. A new group size clears the answer.
- Fixed: "only I'm in a ski club" no longer counts as everyone.

## Round 10, 2026-11-30 (local 8f9bfa397033, published as Version 28, AI off)
- Ended Ikon club deals show no price and no buy link.
- Mixed groups: reads who is a student only from plain sentences. Anything unclear asks, with non-student prices until answered.
- Club prices in groups only when everyone is said to be a member.
- Group budgets stay exact. Per-person share is rounded down to the cent. Unknown group size: budget not checked.
- Mixed groups: verdict, Trip Total and share text use the real group price.
- Reads $1k, cents, group of N, all N of us, numbers to twenty. More than 20 people asks.
- Long resort names and the Sources table no longer widen the phone layout.
- Optional AI reading step, coded and OFF. Proposal: docs/06_AI_AND_REAL_RESORT_PROPOSAL.md.
