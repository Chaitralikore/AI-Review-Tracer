# AI Review Tracer

A small browser tool for reviewing AI outputs by hand: read each output, label it, note the first thing that went wrong, group the failures into categories, and count them.

I built it while running my first eval, which tested Gemini 4 Hydrogen on extracting action items from email threads. The method (read traces, write open notes, group them into categories, count) follows the error-analysis process Hamel Husain and Shreya Shankar describe on [Lenny's Podcast](https://www.lennysnewsletter.com/p/why-ai-evals-are-the-hottest-new-skill).

**Live tool:** https://chaitralikore.github.io/AI-Review-Tracer/

Everything runs in the browser. Nothing is uploaded anywhere.

---

## What is in this repo

| File | What it is |
|---|---|
| `index.html` | The tool. One file, no backend, no dependencies. |
| `Hydrogen email eval - TraceLog.csv` | The 40 traces from the eval, with my labels, notes and categories. |
| `Hydrogen email eval - v2 results.csv` | The 15 threads I re-ran with a revised prompt, with the v2 outputs and verdicts. |

## The eval in short

- **Model:** Gemini 4 Hydrogen in Google AI Studio (thinking level High, Grounding off). Each thread was run in a fresh chat.
- **Task:** read an email thread and return the action items as Task, Owner, Deadline.
- **Data:** 40 email threads I wrote by hand. All names and details are fictional. They range from simple to messy: changed deadlines, quoted reply chains, cancelled tasks, Hinglish chat, promotional and phishing emails, a prompt injection hidden in an email, and more.
- **Labeling:** I read every output and marked it OK, Minor or Issue, with a note on the first thing that went wrong.

## What I found

**v1 results (40 traces):** 27 OK, 6 Minor, 7 Issue.

The 13 flagged traces fall into four categories:

| Category | Traces |
|---|---|
| Shows the person's own date, not the requester's deadline | 6 |
| Drops a condition or dependency | 5 |
| Lists a soft offer as a task | 1 |
| Adds a detail not in the thread | 1 |

Two patterns stood out:

1. **Own plan shown instead of the real deadline.** In 6 of the 8 threads where a requester's deadline and a person's own planned date both appeared, v1 showed the person's date. In two of them the planned date was later than the real deadline (a rent payment and a forecast), so the output made a late task look on time.
2. **Dropped conditions.** For example, "I'll send the contract once Finance sorts out the discount" came out as a plain "send the contract."

Much of this traced back to gaps in my own prompt (it never said whether a person's plan counts as a deadline, or where to put conditions), not only to the model.

**v2 (15 threads re-run):** I added two rules to the prompt and re-ran the 11 threads that failed plus 4 controls that had passed.

- Of the 11 failed threads, 10 improved and 1 (ID 25) got a different problem.
- Of the 4 controls, 3 held and 1 (ID 11) picked up a new problem: it started listing "if it slips" contingencies as tasks.

The ID 25 result came from a rule I wrote ("a deadline changes only if the person who set it agrees"), which made the model keep a stale date. Fixing one failure can cause another.

## Limits

- 40 hand-written threads, built to be hard. The counts above are not an accuracy rate for the model.
- Most threads were run once. Outputs can vary between runs.
- The labels are mine. Several were judgment calls, and I revised a few as my rules got clearer.
- v2 was written after I had seen these exact failures, so the fixes are not evidence that it works on new threads.
- One model, one task, one prompt.

## Using the tool

1. Open the live tool (or open `index.html` in a browser).
2. Click **Import CSV** and choose `Hydrogen email eval - TraceLog.csv`.
3. Click **Import v2 results** and choose `Hydrogen email eval - v2 results.csv`.
4. Use the tabs:
   - **Review:** one trace at a time. Set the status, write a note (at least 5 words for Minor or Issue), and pick a category and cause.
   - **Categories:** add or delete categories, see counts, and click a category to list its traces. "Copy categorization prompt" builds a prompt from your notes that you can paste into any AI chat.
   - **Compare:** v1 and v2 outputs side by side, with a verdict for each.
   - **Summary:** counts of OK, Minor and Issue, plus the v1 vs v2 verdicts.
5. Click **Export CSV** to save your work.

**To check the import worked:** Summary should show 27 OK, 6 Minor, 7 Issue. Categories should show 6, 5, 1, 1. Compare should list 15 traces.

### CSV format

Main file columns: `id, scenario, model, thinking_level, prompt_version, input, output, status, note, category, cause, v2_output, v2_verdict`

- Headers are matched ignoring case, spaces and hyphens (`Input thread` works as `input`). Unknown columns are ignored.
- If `status` is empty, it is read from the note: `OK`, or a note starting with `Minor` or `Issue`.
- The categories list is built from the `category` column.

v2 file columns: `id, v2_output, v2_verdict`. Rows are matched to the main file by `id`.

### Your data

Traces and edits are stored in your browser's local storage. Nothing leaves your machine. **Clear Data** wipes it, and clearing your browser data does too, so export regularly.

## Prompts used

<details>
<summary>v1 system prompt</summary>

```
You read an email thread and extract the action items.

For each action item, give: Task, Owner, Deadline.

Rules:
- Include only tasks someone was clearly asked to do or clearly committed to.
- Owner must be a person named in the thread. If unclear, write "Unassigned".
- Deadline must come from the thread. If none, write "None stated".
- If an owner or deadline changed later in the thread, use the latest one.
- Do not include tasks that are already done.
- If there are no action items, write "No action items."
```
</details>

<details>
<summary>v2 system prompt</summary>

```
You read an email thread and extract the action items.

For each action item, give: Task, Owner, Deadline.

Rules:
- Include only tasks someone was clearly asked to do or clearly committed to.
- Owner must be a person named in the thread. If unclear, write "Unassigned".
- Deadline must come from the thread. If none, write "None stated".
- If an owner or deadline was changed later in the thread and the person who set it agreed to the change, use the latest one.
- Always show the requester's deadline. A person's own plan is not a deadline. If their planned date differs, add it in brackets, for example "1 Dec (Rohit plans 3 Dec)".
- If a task depends on a condition or on another step, add it in brackets in the Task field, for example "(once Finance approves)".
- Do not include tasks that are already done.
- If there are no action items, write "No action items."
```
</details>

## Built with

Plain HTML, CSS and JavaScript in a single file, built with Google Antigravity.

## Next

I plan to use it on my next eval and make the import more flexible for other datasets.
