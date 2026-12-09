# Core textbook writing review

Initial screening of the 30 inline textbook chapters on the instructional-writing-revision branch. Word counts are approximate visible-text counts including navigation and exercises; they are diagnostic, not targets. Review sampled instructional sections and structural features, not independent fact-checking or line-by-line peer review. Additional dynamically loaded LSAT/JD-Next chapters are outside this register and require separate review. Preserve all IDs, links and saved state. Use the scholarly voice standard in LOGIC-CURRICULUM.md.

| Chapter | Approx. words | Revision category | Editorial priority |
|---|---:|---|---|
| 01 The Anatomy of an Argument | 4640 | Benchmark draft | Benchmark: retain scholarly opening and verify references; add cumulative assessment. |
| 02 Truth, Validity and Soundness | 1917 | Tone refinement | Elevate opening from train anecdote to epistemic significance; distinguish semantic validity, truth and soundness with false-premise examples. |
| 03 Inference and Entailment | 1704 | Tone refinement | Frame inference as act/pattern versus entailment as relation; expand semantic/syntactic distinction and defeasible reasoning. |
| 04 Logical Relationships | 1668 | Tone refinement | Introduce contradiction, contrariety and compatibility in scholarly context; clarify existential assumptions. |
| 05 Logical Translation | 684 | Substantive rewrite | Develop symbolization keys, scope, ambiguity and abstraction through graded translations. |
| 06 Logical Connectives | 696 | Substantive rewrite | Explain all connective truth tables row by row; distinguish material implication from causal and conversational conditionals. |
| 07 Necessary and Sufficient Conditions | 746 | Substantive rewrite | Develop necessary/sufficient conditions with countermodels, only-if translations and epistemological examples. |
| 08 Rules of Inference | 1944 | Expanded draft | New expanded draft: elevate opening to scholarly voice; verify subproof conventions and mobile proof lab. |
| 09 Logical Equivalences | 653 | Substantive rewrite | Derive De Morgan and other equivalences using tables; distinguish equivalence from entailment and substitution contexts. |
| 10 Quantifiers | 728 | Substantive rewrite | Explain domains, assignments, scope, quantifier order, empty predicates and natural-language translation. |
| 11 Categorical Syllogisms | 720 | Substantive rewrite | Explain A/E/I/O, distribution, existential import, diagrams and valid/invalid syllogisms. |
| 12 Demonstrating Validity and Invalidity | 725 | Substantive rewrite | Teach complementary proof and countermodel methods with explicit search steps and first-order limitations. |
| 13 Formal Fallacies | 738 | Substantive rewrite | Diagnose invalid forms using valuations; contrast genuinely valid superficially similar arguments. |
| 14 Informal Fallacies | 752 | Substantive rewrite | Distinguish relevance, ambiguity and epistemic defects; develop context-sensitive cases and avoid fallacy-label guessing. |
| 15 Inductive Reasoning | 744 | Substantive rewrite | Explain sample selection, generalization, statistical syllogisms and Hume's problem of induction. |
| 16 Causal Reasoning | 811 | Substantive rewrite | Introduce causal graphs, confounding, reverse causation, intervention and measurement using competing models. |
| 17 Probability and Statistical Reasoning | 622 | Substantive rewrite | Build probability from natural frequencies; derive conditional probability and Bayes; distinguish risk changes and independence. |
| 18 Analogical Reasoning | 811 | Substantive rewrite | Develop source/target analogies, relevant similarities, disanalogies and counteranalogies in ethics and law. |
| 19 Abductive Reasoning | 768 | Substantive rewrite | Compare rival explanations with evidence, predictions and explanatory virtues; distinguish abduction from deduction. |
| 20 Argument Structure and Method | 794 | Substantive rewrite | Connect structural reconstruction to methods of argument including counterexample and reductio. |
| 21 Drawing Inferences | 755 | Substantive rewrite | Explain must/could/most-supported tasks and systematically test alternatives with countermodels. |
| 22 Necessary Assumptions | 872 | Substantive rewrite | Distinguish assumptions required by an inferential route from truth of conclusion; qualify negation test. |
| 23 Sufficient Assumptions | 779 | Substantive rewrite | Show sufficient bridge construction, overly strong assumptions and vacuous entailment pitfalls. |
| 24 Strengthening and Weakening | 787 | Substantive rewrite | Explain evidential relevance and undercutting/rebutting through controlled contrasts. |
| 25 Identifying Flawed Reasoning | 866 | Substantive rewrite | Develop diagnosis of inferential gaps across deductive, inductive and normative cases. |
| 26 Parallel Reasoning | 890 | Substantive rewrite | Teach abstraction and structural matching with quantifier, modality and conditional examples. |
| 27 Principles and Their Application | 823 | Substantive rewrite | Explore strict versus defeasible principles and competing duties; develop case application. |
| 28 Resolving Apparent Paradoxes | 816 | Substantive rewrite | Distinguish contradiction from apparent tension; demonstrate mixture effects with worked numbers. |
| 29 Disagreement and Argument Evaluation | 806 | Substantive rewrite | Distinguish disagreement from silence and differing support; compare interpretation and scope. |
| 30 Advanced Critical Reasoning | 997 | Substantive rewrite | Develop a substantial capstone with multiple independent arguments, reconstruction, critique and rubric. |

## Completion gate
Each chapter needs an individual full-text editorial pass, reasoning and source verification, assessment review, phone-width checks and regression testing before being marked complete. No chapter is certified by this screening alone.

## First editorial development pass
All 30 inline chapters have now received revisions on this branch: Chapter 1 scholarly framing, Chapters 2–7 expanded foundations, Chapter 8 substantial rewrite, Chapters 9–30 scholarly framing and additional explanatory examples and exercises. This is a first pass, not completion of the full acceptance criteria. Original chapter, practice and demonstration identifiers were compared against main. Remaining work includes deeper chapter-specific development, source verification, additional exercise banks, testing, and separately loaded tracks. Updated approximate word counts:

- Chapter 1: 4640 words
- Chapter 2: 2226 words
- Chapter 3: 1958 words
- Chapter 4: 1902 words
- Chapter 5: 1208 words
- Chapter 6: 1135 words
- Chapter 7: 1229 words
- Chapter 8: 1944 words
- Chapter 9: 819 words
- Chapter 10: 922 words
- Chapter 11: 931 words
- Chapter 12: 906 words
- Chapter 13: 908 words
- Chapter 14: 925 words
- Chapter 15: 929 words
- Chapter 16: 993 words
- Chapter 17: 821 words
- Chapter 18: 994 words
- Chapter 19: 942 words
- Chapter 20: 989 words
- Chapter 21: 928 words
- Chapter 22: 1079 words
- Chapter 23: 980 words
- Chapter 24: 960 words
- Chapter 25: 1057 words
- Chapter 26: 1070 words
- Chapter 27: 1005 words
- Chapter 28: 999 words
- Chapter 29: 976 words
- Chapter 30: 1231 words

## Formal logic development increment
The previous core revision (PR #5, tested head 270dc1a77528a89d476e83f9530b494a48f46440) passed 15 Node tests and Chromium regression, including 17 routes at six widths, and merged at 29635749a8f20c5f2d7bc858a11c01533dba49a7. Native iOS testing and full academic review remain open.
Chapters 5–7 received a further scholarly development pass: learning objectives, worked translations and evaluations, advanced philosophical discussions, and twelve new original multiple-choice checks with explanations for all alternatives across sections 2, 3, 5 and 9. Existing identifiers retained. New changes require regression and academic review. Next: chapters 8–12 and cumulative formal logic assessment.

### Formal logic unit continuation
PR #6 earlier head 97eaa88b17370a50d4660f3510a03c6e221679a3 passed Course regression (run 48203546605). Chapters 8–12 have now received a further development pass covering scope and conditional proof, equivalence and substitution, first-order interpretations and assignments, categorical witness transfer, countermodels and limits of decision procedures. Added 20 original embedded section checks, each with three answer-choice explanations. The cumulative unit review in Chapter 12 adds 12 mixed objective questions (persistent individually) and four independent synthesis problems with model responses. No separate cumulative score or validated mastery threshold is claimed. Existing IDs preserved; new browser assertions cover cumulative review persistence, export and narrow layouts. Regression and independent academic review remain pending for the expanded head. Predicate proof checking remains manual.
