import { CAUSES, isFlagged } from "../lib/traces";
import type { TraceStore } from "../lib/useTraceStore";

function pct(n: number, d: number): string {
  if (d === 0) return "0.0%";
  return `${(n / d * 100).toFixed(1)}%`;
}

export function SummaryTab({ store }: {store: TraceStore;}) {
  const { traces, categories } = store.data;
  const ok = traces.filter((t) => t.status === "OK").length;
  const minor = traces.filter((t) => t.status === "Minor").length;
  const issue = traces.filter((t) => t.status === "Issue").length;
  const annotated = ok + minor + issue;

  const rerun = traces.filter((t) => t.v2_output.trim());
  const fixed = rerun.filter((t) => t.v2_verdict === "Fixed").length;
  const same = rerun.filter((t) => t.v2_verdict === "Same").length;
  const newProblem = rerun.filter((t) => t.v2_verdict === "New problem").length;
  const held = rerun.filter((t) => t.v2_verdict === "Control held").length;
  const notRated = rerun.length - fixed - same - newProblem - held;

  const flagged = traces.filter(isFlagged);
  const byCategory = [...categories, ""].map((c) => ({
    name: c || "No category",
    n: flagged.filter((t) => c ? t.category === c : !categories.includes(t.category)).length
  }));
  const byCause = [...CAUSES, ""].map((c) => ({
    name: c || "No cause",
    n: flagged.filter((t) => c ? t.cause === c : !(CAUSES as readonly string[]).includes(t.cause)).length
  }));
  const maxBar = Math.max(1, ...byCategory.map((r) => r.n), ...byCause.map((r) => r.n));

  return (
    <section className="flex flex-col gap-ds-lg" aria-label="Summary" data-oid="11ab782b08" data-oid-component-root="true" data-oid-callsite-deletable="true" data-oid-callsite-single="true">
      <div className="flex flex-col gap-ds-md rounded-md border border-foreground bg-card p-ds-lg" data-oid="6dbcd400ca" style={{ width: "1355px", height: "264px", flexBasis: "264px" }}>
        <div className="flex flex-wrap items-baseline justify-between gap-ds-sm" data-oid="5e2acc09f4">
          <h2 className="type-heading text-foreground" data-oid="14f9dba8fa">Review Summary</h2>
          <p className="type-label text-muted-foreground" data-oid="515eb731e4" data-oid-text-editable="false" data-oid-text-source="expression:bf40af4bf8a8|text|expression:5c0c111fc286|text">
            {annotated} of {traces.length} traces annotated
          </p>
        </div>
        <div className="grid gap-ds-md md:grid-cols-3" data-oid="73d9507308">
          <div className="flex flex-col gap-ds-xs rounded-md border border-foreground border-t-4 border-t-success bg-background p-ds-md" data-oid="0010409f81">
            <h3 className="type-label text-muted-foreground" data-oid="0b8e694191">OK</h3>
            <p className="type-display text-foreground" data-oid="4fa805a909">{ok}</p>
            <p className="type-caption text-muted-foreground" data-oid="dcad00b3ae" data-oid-text-editable="false" data-oid-text-source="expression:693f351d5994|text">{pct(ok, annotated)} of annotated</p>
          </div>
          <div className="flex flex-col gap-ds-xs rounded-md border border-foreground border-t-4 border-t-warning bg-background p-ds-md" data-oid="e4a685d684">
            <h3 className="type-label text-muted-foreground" data-oid="4789809b5a">Minor</h3>
            <p className="type-display text-foreground" data-oid="fd3c28e008">{minor}</p>
            <p className="type-caption text-muted-foreground" data-oid="9d2bb810f8" data-oid-text-editable="false" data-oid-text-source="expression:3f3df1c98b7f|text">{pct(minor, annotated)} of annotated</p>
          </div>
          <div className="flex flex-col gap-ds-xs rounded-md border border-foreground border-t-4 border-t-destructive bg-background p-ds-md" data-oid="2fe65f3d68">
            <h3 className="type-label text-muted-foreground" data-oid="62f5b7a991">Issue</h3>
            <p className="type-display text-foreground" data-oid="cbe0974d6e">{issue}</p>
            <p className="type-caption text-muted-foreground" data-oid="f925911a4c" data-oid-text-editable="false" data-oid-text-source="expression:570d1c9e188b|text">{pct(issue, annotated)} of annotated</p>
          </div>
        </div>
        <p className="type-caption text-muted-foreground" data-oid="66b63dce9c">Counts come from a hand-written sample.</p>
      </div>

      <div className="flex flex-col gap-ds-md rounded-md border border-foreground bg-card p-ds-lg" data-oid="4b6bbd162f">
        <div className="flex flex-wrap items-baseline justify-between gap-ds-sm" data-oid="b24dadcd24">
          <h2 className="type-heading text-foreground" data-oid="b8bb10cae6">v1 vs v2</h2>
          <p className="type-label text-muted-foreground" data-oid="6c0d82492e" data-oid-text-editable="false" data-oid-text-source="expression:f07bd0d3c979|text">{rerun.length} traces re-run in v2</p>
        </div>
        <dl className="grid grid-cols-2 gap-ds-md md:grid-cols-5" data-oid="be581ace0f">
          <div className="flex flex-col gap-ds-xs rounded-md border border-foreground bg-background p-ds-md" data-oid="3d1a5507cc">
            <dt className="type-label text-muted-foreground" data-oid="317595ea1a">Fixed</dt>
            <dd className="type-display text-foreground" data-oid="8721712a33">{fixed}</dd>
          </div>
          <div className="flex flex-col gap-ds-xs rounded-md border border-foreground bg-background p-ds-md" data-oid="5e3587c34f">
            <dt className="type-label text-muted-foreground" data-oid="979cbe3125">Same</dt>
            <dd className="type-display text-foreground" data-oid="6c0db37161">{same}</dd>
          </div>
          <div className="flex flex-col gap-ds-xs rounded-md border border-foreground bg-background p-ds-md" data-oid="45ac4ecaa7">
            <dt className="type-label text-muted-foreground" data-oid="ab3cfd4624">New problem</dt>
            <dd className="type-display text-foreground" data-oid="3dd97f83de">{newProblem}</dd>
          </div>
          <div className="flex flex-col gap-ds-xs rounded-md border border-foreground bg-background p-ds-md" data-oid="8ea20587e8">
            <dt className="type-label text-muted-foreground" data-oid="e826adc711">Control held</dt>
            <dd className="type-display text-foreground" data-oid="e3232e32be">{held}</dd>
          </div>
          <div className="flex flex-col gap-ds-xs rounded-md border border-foreground bg-background p-ds-md" data-oid="a98ba86124">
            <dt className="type-label text-muted-foreground" data-oid="336cf8ba2a">Not rated</dt>
            <dd className="type-display text-foreground" data-oid="ddbb5dca8e">{notRated}</dd>
          </div>
        </dl>
        <p className="type-caption text-muted-foreground" data-oid="d545de7cb8">
          Hand-written sample, one run per thread. v2 was written after seeing these threads, so fixes are not evidence it works on new ones.
        </p>
      </div>

      <div className="grid gap-ds-lg md:grid-cols-2" data-oid="1a506906b1">
        <div className="flex flex-col gap-ds-md rounded-md border border-foreground bg-card p-ds-lg" data-oid="34d2b80a2d">
          <h2 className="type-heading text-foreground" data-oid="4364a58156">Minor + Issue by category</h2>
          <ul className="flex flex-col gap-ds-sm" data-oid="06dc9e7bcc">
            {byCategory.map((r, index) =>
            <li key={index} className="flex flex-col gap-ds-xs" data-oid="4c1148b39b" data-oid-shared="true" data-oid-instance-targetable="true">
                <div className="flex items-baseline justify-between gap-ds-sm" data-oid="1a1fb28f01" data-oid-shared="true" data-oid-instance-targetable="true">
                  <span className="type-label break-words text-foreground" data-oid="fb58407bed" data-oid-shared="true" data-oid-instance-targetable="true">{r.name}</span>
                  <span className="type-caption text-muted-foreground" data-oid="1099fd3853" data-oid-shared="true" data-oid-instance-targetable="true">{r.n}</span>
                </div>
                <div className="h-1.5 rounded-sm bg-muted" aria-hidden data-oid="5f087ea12e" data-oid-shared="true" data-oid-instance-targetable="true">
                  <div className="h-full rounded-sm bg-primary" style={{ width: `${r.n / maxBar * 100}%` }} data-oid="071d525ae3" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="width" />
                </div>
              </li>
            )}
          </ul>
        </div>
        <div className="flex flex-col gap-ds-md rounded-md border border-foreground bg-card p-ds-lg" data-oid="898a531e03">
          <h2 className="type-heading text-foreground" data-oid="dbd3257080">Minor + Issue by cause</h2>
          <ul className="flex flex-col gap-ds-sm" data-oid="d74571eddc">
            {byCause.map((r, index) =>
            <li key={index} className="flex flex-col gap-ds-xs" data-oid="8161415d4d" data-oid-shared="true" data-oid-instance-targetable="true">
                <div className="flex items-baseline justify-between gap-ds-sm" data-oid="2049c7f978" data-oid-shared="true" data-oid-instance-targetable="true">
                  <span className="type-label text-foreground" data-oid="ab075c6843" data-oid-shared="true" data-oid-instance-targetable="true">{r.name}</span>
                  <span className="type-caption text-muted-foreground" data-oid="4790a79397" data-oid-shared="true" data-oid-instance-targetable="true">{r.n}</span>
                </div>
                <div className="h-1.5 rounded-sm bg-muted" aria-hidden data-oid="f7348d0d72" data-oid-shared="true" data-oid-instance-targetable="true">
                  <div className="h-full rounded-sm bg-primary" style={{ width: `${r.n / maxBar * 100}%` }} data-oid="d86534ce5d" data-oid-shared="true" data-oid-instance-targetable="true" data-oid-style-dynamic="width" />
                </div>
              </li>
            )}
          </ul>
        </div>
      </div>
    </section>);

}