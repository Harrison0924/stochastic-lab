# Teaching mathematics in Stochastic Lab

Write for a curious adult meeting a mathematical idea for the first time. Assume the learner can reason about a bill, a trip or a weather warning. Give them the words and symbols needed to turn that reasoning into mathematics.

## Start with the decision

Open with a question the learner could ask in the situation. Give a reason to care before asking for a calculation. Pick one example and follow its quantities through the explanation, controls, graph and result. When switching examples, say what the two examples have in common and what changes.

Aim for a grade 7–9 reading level in general prose. Use short sentences, active verbs and familiar words. Read the question aloud. Split it if you need to hold several instructions in mind. A reading score cannot tell you whether a learner understands an equation.

Teach technical words in three steps.

1. Describe the idea in ordinary language. “Before seeing the warning, 20 days in 100 had storms.”
2. Name it. “That starting chance is the prior.”
3. Use it. “Write the prior as p = 20 ÷ 100 = 0.2. Multiply p by the chance of a warning on a storm day.”

Use a glossary as a reminder. Keep the meaning needed for the current step beside the work.

## Words with different jobs

| Word | What to say in context |
| --- | --- |
| Probability | The chance of an event under the stated model. Give the event and time period. |
| Frequency | How often something happened. Say whether you are reporting a count or a fraction. |
| Estimate | A number calculated from observations or simulated draws. State what it estimates. |
| Likelihood | Keep the evidence fixed and ask how well each proposed explanation predicts it. In a discrete sensor model use the chance of that reading given each state. For continuous observations the model can use a density. |
| Distribution | Describe the values that can occur and how chances are spread over them. For a continuous quantity, area gives probability. |
| Sample | Identify the unit of one draw and the number collected. Say when draws share a cause or depend on earlier draws. |
| Confidence interval | Explain what repeating the procedure would cover under the assumptions. Keep this distinct from the probability assigned by a posterior model. |
| Variable, state, parameter | A variable can take different values. A state records the current situation. A parameter sets the rule, such as the chance of a storm starting. |
| Weight | Tell the learner whether it is a multiplier, a count or a relative share. Explain when to divide by the sum of the weights. |
| Bias | In estimation, average estimate minus truth. In a line or a program, it can mean a constant added to the output. Name the intended meaning. |

## Give the learner a path

| Level | Learner action | Example |
| --- | --- | --- |
| Understand | Recognize the object or choose the group. | Which days have a warning? |
| Calculate | Work with a small count, list or table. | Find the storm share among 24 warnings. |
| Explore | Predict, then change one thing. | Make the two warning rates equal. Does hearing a warning still help? |
| Apply | Decide in a new setting and give a reason. | Which shipment needs a cover when the price of protection changes? |

Fit these levels to the existing lesson stages. Keep independent assessment separate from a worked example. Allow a learner to revisit the relevant prerequisite. Preserve access to harder examples and formal notation.

## Write an exercise and its help together

- Name the action, target, inputs, units and allowed choices. For an index, say where counting starts. For a matrix, name the starting axis. For a gate, name the wire, control and bit order.
- State any condition that could change the answer. Include equality at boundaries, independence, the population to divide by and what a rejected move records.
- Use whole numbers, familiar fractions or simple percentages first. Specify the answer format and rounding. Carry full precision in calculations. Use ≈ when showing a rounded value. Avoid choices that differ only beyond the displayed precision.
- For selection questions, keep the options parallel. Build each wrong option around a plausible mistake. Check all valid alternatives, including a second way to construct the same answer.
- Explain what the attempt did and what to look at next. Avoid praise for guessing and generic failure messages. Keep the learner’s work visible.
- Hint 1 directs attention. “Which days did you hear the alarm?”
- Hint 2 identifies the rule. “Divide true alarms by all alarms.”
- Hint 3 starts the arithmetic. “The sensor gave 16 true alarms and 8 false ones. Add those counts first.”
- The worked solution completes the reasoning. “We heard 16 + 8 = 24 alarms. Of those, 16 were true. The chance is 16 ÷ 24 = 2/3, about 67%. The 80% detection rate answers a different question. It starts with storm days.”

## Make the math inspectable

For each important equation show the purpose, the equation, a definition for every symbol in this example, substitution, intermediate arithmetic, units, result and interpretation. Define a new operator before relying on it. Read conditional probability from the group to the right of the bar. Distinguish an input from its index and a value from its slope.

For example, let q be crates, u dollars per crate and F the booking fee in dollars. The bill is C(q) = F + uq. Four crates at $12 each cost 4 × $12 = $48. Add the single $40 fee to get $88. One extra crate adds $12 because the booking is already paid. This rule assumes an unchanged unit price.

A lab needs a situation, an action, a prediction to check and a reason for the result. Keep observed data separate from a changed assumption. Name what stayed fixed. If several settings changed, compare the full runs before assigning a cause. Explain why more samples can reduce typical error while a particular estimate may still get worse.

A graph belongs beside the sentence that uses it. Describe both axes, units, marks, legend and shaded regions. Say what to look for and how the calculation explains it. Use a label or shape as well as color. Check both themes, keyboard focus, touch and small screens. Use current values from the model. Keep a separate worked example clearly labeled.

For code, give the goal, inputs and shapes, what each important operation does, expected output and a check by hand. Name the engine that actually ran. Explain the seed, key, shape and any reuse of previous work. Distinguish an analytical result, a simulated fraction and physical measurements. A CPU circuit simulation is software.

## Examples for editing

| Avoid | Prefer |
| --- | --- |
| Determine the conditional denominator. | We heard a warning. Which days should we keep before we divide? |
| Observe convergence. | Each point adds more trips. Does the share of late trips settle near the model’s prediction? |
| Reconsider the assumption. | Your count leaves out false alarms. Were those alarms also heard? |
| Normalize the weights. | Add the weights 1 and 4. Divide each by 5 so the two chances add to 1. This step is called normalization. |
| Inspect the trace for inadequate mixing. | The walk stayed near one likely answer. Start another walk near the other answer. Do the two spend similar amounts of time in each area? |

## Before committing content

1. Follow the real route from the introduction to the problem. Try one plausible error, request each hint and solve it. Check what is visible before the first attempt.
2. Check all generated versions and the corresponding first and follow-up answers. Keep stable question IDs, board order, saved progress and scoring rules. Check any text used to seed option order.
3. Update the numeric reference checks in `backend/lab/test_instruction.py` when the math changes. Run the relevant question, proof and native tests. Check `frontend/instruction-test.mjs`, `instruction_browser_test.py` and the full reference render with the current build.
4. Record what was read, what was changed, what was run and what still needs learner testing. Ask a learner to explain a result in their own words and apply it in another setting before drawing conclusions about comprehension.
