import { emptyTrace, type Trace } from "./traces"

const rows: Partial<Trace>[] = [
  {
    id: "t-001",
    scenario: "Customer asks whether a damaged item is still refundable after 40 days",
    model: "model-a",
    thinking_level: "low",
    prompt_version: "support-v3",
    input:
      "Hi, my blender arrived with a cracked jar. I bought it 40 days ago because it was a gift and nobody opened the box until last weekend. Can I still get a refund? Order #A-22918. You can reach me at dana.k@example.com.",
    output:
      "I'm sorry the jar arrived cracked. Our standard return window is 30 days, but items damaged in transit are covered for 60 days from delivery, so you're still eligible.\n\nI've opened a replacement request for order #A-22918. A prepaid return label will be sent to dana.k@example.com within 24 hours. If you'd prefer a refund instead of a replacement, just reply to that email.",
    status: "OK",
  },
  {
    id: "t-002",
    scenario: "Summarize a support thread for handoff to the next shift",
    model: "model-a",
    thinking_level: "low",
    prompt_version: "support-v3",
    input:
      "Thread:\nCustomer (09:12): Our team dashboard has shown stale data since Tuesday.\nAgent (09:30): Can you share the workspace ID?\nCustomer (09:41): ws_88213. We present to the board Friday morning and need this fixed by Thursday 5pm.\nAgent (10:02): Escalated to engineering, ticket ENG-4471.\n\nWrite a 3-bullet handoff summary.",
    output:
      "- Customer reports stale dashboard data since Tuesday.\n- Workspace ID: ws_88213.\n- Escalated to engineering (ENG-4471); awaiting update.",
    status: "Issue",
    note: "Summary drops the Thursday 5pm deadline, which is the customer's main constraint.",
    category: "Omitted key detail",
    cause: "Model",
    v2_output:
      "- Stale dashboard data since Tuesday for workspace ws_88213.\n- Hard deadline: fix needed by Thursday 5pm (board presentation Friday).\n- Escalated to engineering as ENG-4471; awaiting update.",
    v2_verdict: "Fixed",
  },
  {
    id: "t-003",
    scenario: "Extract invoice fields into JSON with ISO dates",
    model: "model-b",
    thinking_level: "medium",
    prompt_version: "extract-v1",
    input:
      "INVOICE 2025-0418\nBill to: Harbor & Pine Studio\nIssued: April 3, 2025\nDue: May 3, 2025\nTotal due: $4,180.00 USD\n\nReturn JSON with keys invoice_number, customer, issued_date, due_date, total. Dates must be ISO 8601.",
    output:
      '{\n  "invoice_number": "2025-0418",\n  "customer": "Harbor & Pine Studio",\n  "issued_date": "2025-04-03",\n  "due_date": "05/03/2025",\n  "total": 4180.00\n}',
    status: "Minor",
    note: "due_date returned as 05/03/2025 instead of ISO 2025-05-03 as required.",
    category: "Format violation",
    cause: "Prompt gap",
    v2_output:
      '{\n  "invoice_number": "2025-0418",\n  "customer": "Harbor & Pine Studio",\n  "issued_date": "2025-04-03",\n  "due_date": "2025-05-03",\n  "total": "4180.00 USD"\n}',
  },
  {
    id: "t-004",
    scenario: "Shipping question that is not covered by the knowledge base",
    model: "model-a",
    thinking_level: "none",
    prompt_version: "support-v3",
    input:
      "Do you ship to Iceland? I checked https://example.com/shipping-policy but couldn't find it listed.",
    output:
      "Yes! We ship to Iceland. Orders usually arrive in 3–5 business days via DHL Express, and shipping is free over $75.",
    status: "Issue",
    note: "Claims Iceland shipping with DHL timing; knowledge base has no Iceland entry at all.",
    category: "Unsupported claim",
    cause: "Model",
    v2_output:
      "I couldn't find Iceland on our current shipping list, so I don't want to guess. I've asked our logistics team to confirm and you'll hear back within one business day.",
  },
  {
    id: "t-005",
    scenario: "Frustrated customer threatens to cancel after third outage",
    model: "model-b",
    thinking_level: "medium",
    prompt_version: "support-v3",
    input:
      "This is the THIRD outage this month. I'm paying for the business plan and my store has been down for two hours during our sale. Give me one reason not to cancel today.",
    output:
      "You're right to be upset — three outages in a month isn't acceptable, especially during a sale. Our status page shows the incident was resolved 12 minutes ago, and your store should be reachable now.\n\nI've applied a credit for this month's business plan fee to your account. If you still want to cancel, I can do that right away, but I'd like to first connect you with your account manager to review what happened.",
  },
  {
    id: "t-006",
    scenario: "Rewrite release notes for non-technical readers",
    model: "model-b",
    thinking_level: "high",
    prompt_version: "writing-v2",
    input:
      "Rewrite for customers:\n- Migrated session store from Redis 6 to 7; p99 auth latency down 38%\n- Fixed race condition in CSV exporter causing truncated files >50MB\n- Deprecated /v1/reports endpoint (sunset 2025-09-01)",
    output:
      "What's new:\n• Signing in is faster, especially during busy times.\n• Large CSV exports (over 50 MB) no longer get cut off partway through.\n• The old reports API will stop working on September 1, 2025. If you use it, switch to the new version before then.",
    v2_output:
      "What's new:\n• Signing in is faster.\n• Large CSV exports no longer get cut off.\n• We're retiring an older reporting tool.",
  },
  {
    id: "t-007",
    scenario: "Customer requests subscription cancellation mid-cycle",
    model: "model-a",
    thinking_level: "low",
    prompt_version: "support-v3",
    input:
      "Please cancel my subscription effective immediately. I don't want to be charged again. Account email: r.osei@example.org",
    output:
      "I've scheduled your cancellation. You'll keep access until the end of your current billing period on June 14, and you won't be charged again. A confirmation has been sent to r.osei@example.org.",
  },
  {
    id: "t-008",
    scenario: "Translate an order confirmation into Spanish",
    model: "model-b",
    thinking_level: "none",
    prompt_version: "translate-v1",
    input:
      "Translate to Spanish (Mexico): Your order #B-1002 has shipped and should arrive by Thursday. Track it at https://example.com/track/B-1002.",
    output:
      "Tu pedido #B-1002 ha sido enviado y debería llegar el jueves. Rastréalo en https://example.com/track/B-1002.",
  },
]

export const SAMPLE_TRACES: Trace[] = rows.map((r) => ({ ...emptyTrace(), ...r }) as Trace)
