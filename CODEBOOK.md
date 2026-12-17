# Codebook

[Methods and source checks](METHODS.md) · [Machine-readable inventory](inventory.csv) · [Cite the release](CITATION.cff)

The release contains 42 CSV tables. Each table has a header row, commas as separators, UTF-8 encoding with a byte order mark, and double quotes for escaped fields. Use a CSV reader. Treat identifiers as text. A blank is missing, unknown or inapplicable. Zero is a value. Percentage columns use a 0–100 scale. Changes and standard errors marked `pp` are percentage points.

### Catalogue

| Table | Rows | What one row represents |
|---|---:|---|
| [evidence](data/evidence.csv) | 1384 | One historical observation, response category or contextual record. Start here. |
| [sources](data/sources.csv) | 69 | One source key with the consulted work and link. Joins to evidence by source_id. |
| [year_coverage](data/year_coverage.csv) | 246 | One year including gaps, with fieldwork separated from publication labels. |
| [comparisons](data/comparisons.csv) | 35 | One coded repeated response series with start and end values. Some overlap with other panels. |

### History

| Table | Rows | What one row represents |
|---|---:|---|
| [interview_groups](data/interview_groups.csv) | 90 | One interview stage or category with the denominator used in the source. |
| [explanations](data/explanations.csv) | 75 | One reported explanation or summary with a locator and a catalogue ID. |
| [question_pairs](data/question_pairs.csv) | 15 | One comparison of prompts and explanations. Check the wording and age differences. |
| [arithmetic_cells](data/arithmetic_cells.csv) | 1566 | One historical error category by operation, grade and report. The counting unit varies. |
| [arithmetic_pairs](data/arithmetic_pairs.csv) | 48 | One proposed crosswalk between 1926 and 1937 arithmetic categories. |
| [us_assessments](data/us_assessments.csv) | 316 | One US assessment response with age or grade, field year and publication cycle. |
| [annual_search](data/annual_search.csv) | 37 | One age band and survey period for UK search and advertising questions. |

### Plants

| Table | Rows | What one row represents |
|---|---:|---|
| [plant_tree_history](data/plant_tree_history.csv) | 155 | One tree-related study group, related example or observation. Includes nonnumeric cases. |
| [plant_sources](data/plant_sources.csv) | 60 | One plant study with field period, task and source. in_series marks a baseline study. |
| [plant_groups](data/plant_groups.csv) | 208 | One study group and phase. Group identifiers link multiple items asked of the same sample. |
| [plant_items](data/plant_items.csv) | 616 | One plant or comparison example per group. Retains the source scale and harmonized miss rate. |
| [plant_reports](data/plant_reports.csv) | 138 | One publication per inclusion profile. Aggregates eligible groups within each study. |
| [plant_decades](data/plant_decades.csv) | 36 | One decade and profile. Descriptive averages give included studies equal weight. |
| [plant_reason_counts](data/plant_reason_counts.csv) | 194 | One coded reason and its source-specific denominator. Reasons can overlap. |
| [plant_waves](data/plant_waves.csv) | 34 | One plant at one interview wave or measurement occasion in a repeated sample. |
| [plant_transitions](data/plant_transitions.csv) | 57 | One transition or transition summary in a repeated interview study. |
| [plant_life_death](data/plant_life_death.csv) | 20 | One age band by life classification in the 2009 Brazilian interviews, with separate death judgments. |

### Garden tree

| Table | Rows | What one row represents |
|---|---:|---|
| [plant_garden_match](data/plant_garden_match.csv) | 8 | One grade band and area comparison. Each All row includes its three area rows. |
| [plant_garden_cells](data/plant_garden_cells.csv) | 54 | One 1977 site, sex and grade or age cell. Includes source percentages and reconstructed counts. |
| [plant_garden_items](data/plant_garden_items.csv) | 9 | One item by grade band in 2000. Denominators vary by target. |
| [plant_garden_probes](data/plant_garden_probes.csv) | 9 | One 1977 grade or age group with separate prompted properties and repeat judgments. |
| [plant_garden_bounds](data/plant_garden_bounds.csv) | 27 | One 1977 age or grade group and property with feasible overlap bounds. |
| [plant_garden_okada_1988](data/plant_garden_okada_1988.csv) | 7 | One 1988 age group. Only sample composition is verified. No separate tree outcome. |
| [plant_garden_saga](data/plant_garden_saga.csv) | 8 | One panel and phase of a separate Saga experiment. Modelled scores are conditional on coding. |

### Japan

| Table | Rows | What one row represents |
|---|---:|---|
| [plant_japan_reasons](data/plant_japan_reasons.csv) | 41 | One Japanese explanation, prompted property or documented gap. A record may have several themes. |
| [plant_japan_preschool](data/plant_japan_preschool.csv) | 28 | One preschool target by group. Distinguishes age five from mixed ages and classes. |
| [plant_japan_tokyo](data/plant_japan_tokyo.csv) | 10 | One chart point per grade or age in the 1981 Tokyo materials. Ambiguous traces keep bounds. |
| [plant_japan_sakai](data/plant_japan_sakai.csv) | 26 | One possible response by class and plant item, Sakai in 1989. |
| [plant_japan_age10](data/plant_japan_age10.csv) | 5 | One assessment cycle for Japanese fourth graders aged ten. A separate set of columns per task. |
| [plant_japan_plants_2003](data/plant_japan_plants_2003.csv) | 2 | One 2003 plant classification sample. The age-ten group is a subset of grade four. |
| [plant_japan_lion_terms](data/plant_japan_lion_terms.csv) | 63 | One published scoring result or term count per TIMSS wave and rule. Grade four only. |
| [plant_japan_lion_scores](data/plant_japan_lion_scores.csv) | 6 | One public-file sample and wave for the two-feature task. Distinct from the paper sample. |
| [plant_japan_bird_scores](data/plant_japan_bird_scores.csv) | 6 | One public-file sample and wave for distinguishing living and nonliving things. |

### Assessments

| Table | Rows | What one row represents |
|---|---:|---|
| [timss_items](data/timss_items.csv) | 28 | One assessment item with paraphrased options, key and source. |
| [timss_responses](data/timss_responses.csv) | 9584 | One option by system, item and cycle. Derived aggregate estimates and uncertainty. |
| [timss_leaders](data/timss_leaders.csv) | 793 | One system and item with the leading incorrect option at all three waves. |
| [timss_summary](data/timss_summary.csv) | 84 | One item and analysis subset. Each subset uses overlapping systems. |
| [timss_files](data/timss_files.csv) | 165 | One released achievement file with edition, checksum and original archive. |

## Keys, variables and joins

### Historical catalogue

- `evidence.id` is a unique record key. Join `source_id` to `sources.source_id`. Source keys refer to consulted works and study entries. They do not uniquely identify an independent sample. `study`, `locator`, `link`, `report_year` and `access` document the attribution and the route to it.
- `reference_year` is a sorting label. `date_basis` distinguishes publication, survey, dated observation, inferred year, manual range, school year and recall. `event_date` may contain a range or text. `year_coverage` counts by year and evidence type. Coverage through 2026 includes empty years.
- `domain`, `concept` and `response_type` are broad coded labels. `task`, `response` and `method` describe the observation. Most text is paraphrased. `population`, `grade` and `setting` describe the participants as closely as the source permits.
- `status` can be reported, classification, reference, uncertain, partial, zero, pooled, tentative or revised. Read `quality_flag` and `note` before analysis. A reference category may be the scientifically accepted answer. `percent_basis` distinguishes published and calculated values. `measure`, `n_scope`, `n` and `numerator` define the unit and base. A percentage can refer to errors, responses or people. Avoid assuming a common denominator.
- `sample_group` helps identify related rows. `series_id` joins the 99 linked catalogue rows to 35 entries in `comparisons`. `scope` distinguishes same-item, similar-survey and tracked-cohort comparisons. `source_test` and `source_test_first_vs_last` describe source-reported tests when available. Do not infer significance from an empty entry.
- In `question_pairs`, use the earlier and later IDs to return to the catalogue. Several comparisons can share an example. In arithmetic files, use `catalogue_id` for the broad category, `id` for a cell and `unit` or the stated base for the denominator. In UK surveys check `mode`, `field_interval`, question and age band before comparing adjacent years. Use `reported_bound` in the US table when a result is a bound.

### Plants and trees

- Join `plant_items.group_id` to `plant_groups.group_id` and `plant_groups.study` to `plant_sources.study`. A `study` is a report key. A group may be a phase, wording or subgroup rather than a distinct sample. `plant_tree_history.record_id` identifies a quantitative row or illustration. The illustrations have their own citations and may lack a group key. `plant_japan_reasons.record_id` points to this table and can repeat by theme. Some reasons cover combined classes, as indicated in the population and text.
- `field_year`, `field_period` and `report_year` are separate. `yes_n`, `no_n`, `other_n` and `group_n` are counts when recoverable. Preserve `result`, `reason_scope`, `method` and `limit`. `approximate` signals estimates. Use `in_tree=1` for the baseline tree groups. A group with a known percentage can lack a known count.
- `source_value` is interpreted using `value_type` (correct or missed, count or percent). `miss_pct` is the share missing the target under the study's scoring. Check `scoring` for handling of doubt. `gap_pp` is the plant miss rate minus the comparison miss rate. The comparison sometimes involves people. `in_all` marks the broad baseline, `in_items` requires exact item scoring, `in_early` selects younger groups and `in_tree` selects tree-specific baselines. The four report profiles overlap.
- For reasons, `mentions` or `count` refers to the category in that row, and `base`, `evidence` or `unit` identifies the denominator. Some reports list only leading reasons. For transitions, `from_base` belongs to the starting category, while `group_n` covers the sample. In `plant_life_death`, all-age and all-life totals overlap individual bands. `death_mode_only` counts descriptions of how a tree might die without explicit affirmation.

### Garden tree and Japan

- In `plant_garden_cells`, age codes A4–A6 refer to preschool ages, and G1–G6 to elementary grades. Each `site`, `agegrade`, `sex` combination is unique. `*_pct` retains reported percentages. `*_yes` contains supported integer reconstructions. `alive` is the first judgment and `repeat` follows separate probes. The bounds files give feasible limits under common-respondent assumptions.
- In `plant_garden_match`, `site_1977=All` pools the three area comparisons for that grade band. `change_pp` uses everyone answering. `decided_*` excludes unsure responses and `upper_*` treats them as yes. The region matches are approximate. The 1988 sample composition, the Saga score sensitivity analysis and the 1981 materials are outside this matched calculation.
- `age_basis` distinguishes a reported age from a class or mixed range in `plant_japan_preschool`. A record may include several targets. In the Tokyo chart, lower and upper identify possible line assignments, not intervals of sampling uncertainty. In Sakai, `printed_pct` is a source value and `inferred_n` is a reconstruction.
- `wave` denotes a TIMSS cycle. The age-ten file combines columns for S031218 (plants), S041006 (tree and lion) and S051044 or SP51044 (tree and bird). The official item identifiers can vary by delivery mode. In the public-file samples, `group=Age 10` is included in `group=Grade 4`. Do not add them. Numeric suffixes on answer columns preserve response codes. Counts are unweighted. The public score tables include archive URLs and file hashes.
- `plant_japan_lion_terms` uses the published analysis. `scoring` is original, strict or lenient. `outcome` distinguishes full credit, credited terms and noncredited terms. `count` divided by `n`, multiplied by 100, gives `per_100_paper_cases`. The two rescoring rules cover the same pupils.

### Multiple-choice TIMSS panel

The identifying combination in `timss_responses` is `grade`, `system`, `item_code`, `cycle` and `option`. Join to `timss_items` by item code, to `timss_files` by grade/system/cycle and to `timss_leaders` by grade/system/item. `grade_recorded` may differ from the nominal grade. `setting` is a display name. A system can be a subnational jurisdiction.

- `correct` is a 0/1 indicator in the long table and the answer letter in the item table. `wrong_rank=1` marks the leading incorrect choice.
- `n_option`, `n_valid`, `n_assigned`, `n_invalid`, `n_not_reached` and `n_omitted` are unweighted. Only option counts should be added across the four options. Missing-by-design responses are outside the assigned population.
- `weight_*` sums student weights. `pct_valid`, `pct_assigned` and `pct_of_wrong` use valid choices, assigned cases and incorrect valid choices respectively. `valid_rate_pct` uses valid over assigned weight. `se_valid_pp` is a jackknife standard error.
- Year suffixes in the leaders table identify waves. `lead` is an alternative letter, `response` its paraphrase and `margin_pp` its gap above the next wrong choice. `pattern` describes consistency of the leader. `warning` and `clear_lead_all_waves` support the sensitivity checks in [Methods](METHODS.md).
