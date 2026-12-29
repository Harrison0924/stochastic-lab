# Curriculum architecture

Stochastic Lab 4.0 development preview. The twelve chapters describe the learning sequence. The nine project checkpoints retain the existing station/v1 snapshot format. A learner can visit chapters in any order and demonstrate prior knowledge through transfer. A later dispatch still requires the model inputs from earlier dispatches.

## Navigation and data flow

- Learn at #/ restores the owner cursor. #/learn?chapter=inference selects a chapter directly. The selector and concept map use the same typed graph. Numbered incoming edges identify prerequisites, and the review panel links back to each one.
- Investigate at #/investigate opens the first outstanding station decision. A chapter link selects its checkpoint and provides a return to the chapter sequence. References to completed checkpoints open debriefs. Earlier decisions can be replayed on a temporary branch.
- Notebook at #/notebook combines the chapter record with the saved project history. Each chapter exposes its latest checked result where available, its model and its connection forward. A replay does not write to the primary project unless explicitly promoted.
- Reference at #/reference retains the original lesson dashboard and sidebar. #/sandbox retains free simulation. Single-segment lesson IDs and lab routes still resolve, including the archived space lesson and the separate station Bayesian lesson.

## Typed graph

frontend/curriculum.ts exports Concept, Chapter and the chapter list. Each record has prerequisites, objective, problem, intuition, investigation title, worked example, mathematical explanation, alternative, misconception, transfer prompt with two answers, correct index and reasoning, forward connection, reference IDs, model source and project stage. frontend/Learn.tsx composes this data with interactive components by concept ID. Browser-only exercises use Discovery.tsx, PracticePath.tsx and Computing.tsx. The application layer remains Station.tsx and Extensions.tsx. The capstone uses the existing independent project challenge directly.

| Order | ID | Model contribution | Project checkpoint |
|---|---|---|---|
| 1 | foundations | Load and quote | 1 |
| 2 | distributions | Deadline and service probability | 2 |
| 3 | conditioning | Define the reference population | 3 |
| 4 | inference | Convert the observed warning into risk | 3 |
| 5 | processes | Forecast weather on dispatch day | 4 |
| 6 | simulation | Test shipment coverage and equipment | 5 |
| 7 | chains | Infer latent rates | 6 |
| 8 | energy | Explain dependence and mixing with a separate pair | 6 |
| 9 | compute | Choose a measured implementation | 7 |
| 10 | circuits | Compare a symmetric kernel with gate execution | 7 |
| 11 | decisions | Compare feasible contracts | 8 |
| 12 | capstone | Transfer the workflow to the clinic | 9 |

The pair model and circuit are deliberately separate from the recorded station data. The single-flip channel is symmetric. Station onset and recovery probabilities differ. A hypothetical second report, a modified transition row or a dependent failure example does not change observed history. To vary the actual shipment, use the protected project replay.

## Storage and compatibility

GET /api/v1/learning returns events, notes and the most recent chapter. POST accepts a known id and one of visited, applied or transfer. A checked investigation can include a bounded note. Event records use learn4/{id}/{event} and the latest chapter uses learn4-cursor. Concurrent achievements on different devices accumulate. The latest note and cursor use last writer wins. The UI refreshes on focus. These are self-study records validated for structure, not exam credentials. The existing owner boundary and database table are unchanged. No production migration or user-account change is required.

Station decisions retain revision checks, primary and alternate snapshots, fixed observations and deterministic seeds. The chapter notebook records a summary rather than replayable intermediate control positions. A refresh can discard unsaved manipulations. Legacy bookmarks, comparison pairs, activity flags, lesson bit masks and the legacy resume key are independent. The project has no offline server queue.

## Extending the material

Keep the graph topologically ordered. Update the backend allowlist, chapter keys, exercise mapping, references and assessment tests together. Establish units and model assumptions before writing the UI. Include a plausible mistake and test that correcting it changes the explanation and record. Use an exact small reference before introducing approximation. Preserve original input conventions when linking a legacy instrument. Use a transpose where the reference stores probability vectors as columns.
