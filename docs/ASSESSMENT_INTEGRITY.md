# LSAT assessment integrity — first revision checkpoint

Base commit: 26f55ba80f64b8fae06486fb6a8d1e1ef74d3c4b. Scope: original unofficial LR and RC banks, not official LSAC material.

## Baseline and candidate
| Bank | Items | Baseline uniquely longest correct | Candidate |
| --- | ---: | ---: | ---: |
| logical | 140 | 110 | 104 |
| legacy-lr | 30 | 20 | 20 |
| reading | 152 | 121 | 116 |
| legacy-rc | 12 | 9 | 9 |
| Total | 334 | 260 | 249 |

Counts are whitespace-token screening; ties are excluded. This does not establish semantic quality or test calibration. Run `python3 scripts/audit_assessment_cues.py` from the repository root. No numerical target justifies padding choices or changing a valid key.

## Reviewed items
- lr-002
- lr-003
- lr-004
- lr-006
- lr-007
- lr-008
- lr-009
- lr-010
- rc-classification-1
- rc-classification-2
- rc-classification-3
- rc-heat-map-1
- rc-heat-map-2
- rc-heat-map-3

Revised choices and aligned rationales preserve IDs, stems, and answer positions. The stimulus for lr-004 was reconstructed to test a specific necessary condition rather than a restatement of the prediction. Fixed form membership is unchanged; prior encounters with revised items remain familiar, not fresh. Use official LawHub forms for scaled results. No claims of independent validation.

## Outstanding
Review all remaining items including those without a lexical cue; verify exactly one best answer, realistic competing options, difficulty and evidence. Review legacy, embedded and cumulative assessments. Chapters 52–60 now contain an additional worked example or practice routine; five new lesson applications supplement Chapters 52, 55–57 and 59. This is targeted expansion, not full textbook reconstruction. Further expand these chapters and writing, and add independent transfer exercises. Update assessment inventory from current data (164 RC items in 32 sets versus older 150/30 checkpoint). Run regression, browser and export tests before publication. Pilot with independent reviewers and learners. Do not present original scores as readiness evidence.

This checkpoint is an internal editorial pass only.