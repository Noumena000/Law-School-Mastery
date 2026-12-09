# Visual and instructional design audit

Initial structural review of all 30 inline chapters on the instructional-writing-revision branch. Each contains one existing interactive demonstration; chapters 2–30 also contain existing concept cards. This audit is based on source markup, not rendered screenshots or physical-device testing. Concept cards may be summaries rather than explanatory visual models.

| Chapter | Visual development priority | Initial addition |
|---|---|---|
| 1 | Linked/convergent/serial argument maps; distinguish explicit and implicit support | Added or improved |
| 2 | Validity–soundness matrix; add countermodel comparison | Added or improved |
| 3 | Entailment versus derivability; visualize models and proof steps | Existing visual aid retained; expansion pending |
| 4 | Opposition matrix; clarify existential assumptions | Added or improved |
| 5 | Scope trees and side-by-side translations | Existing visual aid retained; expansion pending |
| 6 | Truth tables with operand-by-operand evaluation | Added or improved |
| 7 | Set inclusion and conditional direction; counterexamples | Added or improved |
| 8 | Annotated proof steps and subproof boundaries | Added or improved |
| 9 | Side-by-side equivalence tables and substitutions | Existing visual aid retained; expansion pending |
| 10 | Quantifier order matrix, domain/witness diagrams | Added or improved |
| 11 | Venn shading and existential witnesses | Existing visual aid retained; expansion pending |
| 12 | Proof-versus-countermodel workflow | Existing visual aid retained; expansion pending |
| 13 | Countervaluation comparison for invalid forms | Existing visual aid retained; expansion pending |
| 14 | Argument maps locating relevance and equivocation defects | Existing visual aid retained; expansion pending |
| 15 | Sampling frame versus population diagram | Existing visual aid retained; expansion pending |
| 16 | Causal graphs distinguishing confounding and intervention | Added or improved |
| 17 | Frequency table and conditional probability trees | Added or improved |
| 18 | Source–target comparison with disanalogies | Existing visual aid retained; expansion pending |
| 19 | Competing hypothesis/evidence matrix | Existing visual aid retained; expansion pending |
| 20 | Argument method comparison: reductio and counterexample | Existing visual aid retained; expansion pending |
| 21 | Must/could/likely comparison with admissible models | Existing visual aid retained; expansion pending |
| 22 | Assumption gap and negation-test diagrams | Existing visual aid retained; expansion pending |
| 23 | Sufficient bridge and alternative routes | Existing visual aid retained; expansion pending |
| 24 | Evidence-strength and undercutting/rebutting comparison | Existing visual aid retained; expansion pending |
| 25 | Flaw diagnosis across different reasoning types | Existing visual aid retained; expansion pending |
| 26 | Parallel form comparison with matched roles | Existing visual aid retained; expansion pending |
| 27 | Principle application and competing considerations | Existing visual aid retained; expansion pending |
| 28 | Weighted-average table and case-mix chart | Added or improved |
| 29 | Speaker commitment matrix and shared terms | Existing visual aid retained; expansion pending |
| 30 | Layered capstone map and evaluation rubric | Existing visual aid retained; expansion pending |

## Design standards
- Every figure must answer a specific instructional question; avoid decorative visuals and redundant prose cards.
- Label relations accurately: distinguish material implication, inferential support, set inclusion, causal influence, and evidential support. Never rely on arrow shape or color alone.
- Provide meaningful captions or equivalent prose, semantic tables with row/column headers, and accessible names for interactive controls. Use static SVG plus text alternatives for explanatory diagrams.
- Place visuals adjacent to the relevant explanation; include worked interpretation and an opportunity to apply the concept.
- Use existing theme variables, responsive layouts, and locally scrollable wide tables rather than page-wide overflow. Test at 320, 390, and 430 CSS pixels, zoomed text, light/dark mode, keyboard navigation, and physical iOS Safari.
- Review chapter navigation, practice feedback, progress preservation, offline updates, and printable output. No timed activity is required for academic mastery.

## Remaining work
Inspect rendered pages and interactive demonstrations individually, expand the remaining chapter-specific visual aids, validate mathematical and philosophical content, review additional dynamically loaded LSAT and JD-Next lessons, and complete regression/accessibility tests before claiming comprehensive mobile usability.
