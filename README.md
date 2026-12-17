# Student Misconceptions

**How do children's explanations change when a question is asked again, years later?**

[Explore the project](https://devanwaltonai-blip.github.io/student-misconceptions/) · [Download the dataset](https://devanwaltonai-blip.github.io/student-misconceptions/downloads/student-misconceptions-v1.0.0.zip) · [Codebook](CODEBOOK.md) · [Methods](METHODS.md) · [Citation](CITATION.cff)

<a href="https://devanwaltonai-blip.github.io/student-misconceptions/"><img src="assets/tree.webp" width="235" align="right" alt="A small child looks up at a bird in a tree."></a>

In 1977 researchers asked Japanese children whether a garden tree was alive. In 2000 they asked again. In grades 1–3 the share saying yes rose from **82.8% to 91.0%**. In grades 4–6 the share stayed close to 94%. The later survey added an “unsure” option. [Try changing how it counts.](https://devanwaltonai-blip.github.io/student-misconceptions/#findings)

A child in 1961 rejected a tree because it stood still. A child in 2024 gave a similar reason. The two observations establish that the idea recurred. They cannot tell us how common it was in the intervening years.

The collection grew from Maria and Richard Lovell Edgeworth's [Practical Education, Volume II](https://www.gutenberg.org/ebooks/28709) and James Sully's [Studies of Childhood](https://www.gutenberg.org/ebooks/62175). It combines historical accounts, interviews, classroom research and repeated assessments.

<br clear="right">

## Where to start

| Research question | Starting table | Unit |
|---|---|---|
| What was recorded across subjects? | [Historical catalogue](data/evidence.csv) | 1,384 observations, summaries and categories in 16 domains |
| What did children think about trees? | [Tree records](data/plant_tree_history.csv) | 155 groups and illustrations, including 71 baseline groups |
| What did Japanese pupils say? | [Explanation records](data/plant_japan_reasons.csv) | 41 coded observations, examples and explicit gaps |
| Were children the same age? | [Japan at age ten](data/plant_japan_age10.csv) | Five TIMSS cycles, 2003–2019, with distinct columns per task |
| Which incorrect choice stayed most popular? | [Repeated test items](data/timss_leaders.csv) | 793 system–item series spanning 2003, 2007 and 2011 |
| How much did each choice attract? | [Response estimates](data/timss_responses.csv) | 9,584 aggregate option estimates |

See the [full inventory](inventory.csv) for all 42 CSV tables. The files overlap. Summing their row counts would double-count observations.

## Three distinctions that matter

- **Year.** The 1781–2025 range describes the catalogue's year labels. Only 78 different labels occur. Some come from publication dates, and the first is inferred. Consult [year coverage](data/year_coverage.csv) before graphing a trend.
- **Judgment and explanation.** A child can recognize a plant as living without giving an accepted reason. A prompted answer about breathing differs from an explanation volunteered by the child.
- **Evidence and interpretation.** Correct answers, uncertain answers, questions and zero-count categories are retained for context. A wrong choice does not identify a child's underlying belief. The estimates reflect selected samples and tasks.

## Use the files

The CSVs are UTF-8 with headers. A blank is unavailable or inapplicable. Read IDs as strings, preserve zeroes and check each denominator. The dataset ZIP includes documentation, a file inventory and SHA-256 checksums. It excludes original books, assessment microdata, transcripts, student-level linkage tables and source scans.

For a quick check with Python 3.10 or later, run the following in a clone of this repository.

```sh
python verify.py
python scripts/build.py
python -m http.server 8000 --bind 127.0.0.1
```

Visit [the local page](http://127.0.0.1:8000/) or open `index.html` directly. The build reads the frozen release CSVs and regenerates the browser data and ZIP using the standard library. It makes no external requests and does not repeat archival transcription. The [methods](METHODS.md) describe the calculations and remaining uncertainties.

## Cite and reuse

Walton, Devan (2026). *Student Misconceptions: Children's Ideas Over Time, 1781–2025*. Version 1.0.0. [GitHub](https://github.com/devanwaltonai-blip/student-misconceptions/releases/tag/v1.0.0).

Cite the underlying study for any finding you use. See [rights and attribution](RIGHTS.md) for the different source terms. For corrections, please include the table, row ID and original page or table number. Do not submit identifying information about children.
