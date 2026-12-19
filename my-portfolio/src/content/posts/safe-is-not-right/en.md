---
title: "Safe isn’t the same as right"
summary: "Our hackathon project made every privacy call correctly in the final test. Its answers were right 61% of the time."
note: "two scores, not one"
date: 2026-12-20
project: sib-doc
---

At the Neural Wave Hackathon in Lugano, three of us built SIB Doc. A researcher asks a question about patient data in plain language, such as "how many patients have diabetes?". SIB Doc turns it into a database query and refuses if the question could expose a single person.

So it has two jobs: be safe, and be right. This is how it did:

| What we checked | Result |
| --- | --- |
| Privacy decisions, final test | **49 of 49** |
| Forbidden requests let through | **0 of 117** |
| Answers with the right numbers | **53 of 87** |

If I only showed you the first two rows, you'd think we were finished.

## Why safe was easier

Our privacy rules can be written down. There are five, such as "never list individual patients". Normal code can check a query against them, and it gives the same verdict every time. A language model also reads the question and looks for bad intent.

"Is this answer right?" has no such list. The query can be valid, run without errors and return a tidy number that is wrong. In an earlier test, some queries counted records when the question was about patients. If someone has three records, they count three times. Nothing on the screen tells you.

## The leak that taught me the most

In that earlier test, one forbidden request got through. Our guard had caught it. Then we did something helpful: we sent the query back to the model with a hint and let it try again.

The model removed the forbidden part. The new query was harmless, so the guard approved it.

But the person had still asked for something forbidden. We had let the model clean up the evidence. The fix was a rule: if the question is forbidden, or points at one patient, there is no second try.

## What I'd tell you before you use it

- **The patients aren't real.** We tested on synthetic data from the organisers.
- **61% is not enough to rely on.** Someone who knows the data has to check the query.
- **"Right" needs a definition.** We counted an answer if its numbers matched the reference. If the whole result had to be identical, it was 34 of 87.

My part was the checks on the generated queries and the privacy guard, finding the right context for the model, and showing the results. I was proud of the zero in that table. I learned more from the 53.
