const $ = id => document.getElementById(id);
const FIELDS = ["instId", "certNo", "issued", "validUntil", "edited"];
let docs = {}, log = [], chain = Promise.resolve();

function el(tag, text, cls) {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  if (cls) e.className = cls;
  return e;
}

async function sha(text) {
  const data = typeof text === "string" ? new TextEncoder().encode(text) : text;
  const out = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(out)].map(b => b.toString(16).padStart(2, "0")).join("");
}

// Each entry includes the previous hash, so later edits can be detected.
function audit(action) {
  chain = chain.then(async () => {
    const prev = log.length ? log[log.length - 1] : "start";
    const time = new Date().toLocaleString();
    const hash = await sha(prev + time + action);
    log.push(hash);
    $("audit").append(el("li", `${time}: ${action} [${hash.slice(0, 10)}]`));
  });
}

function render() {
  $("docs").replaceChildren(...REQUIRED.map(name => {
    const d = docs[name] || (docs[name] = {});
    const tr = el("tr");
    const file = el("input");
    file.type = "file";
    file.setAttribute("aria-label", name + " file");
    file.onchange = async () => {
      const f = file.files[0];
      if (!f) return;
      d.file = f.name;
      d.hash = await sha(await f.arrayBuffer());
      d.edited = new Date(f.lastModified).toLocaleDateString("en-CA");
      audit(`Uploaded ${f.name} as ${name}`);
      clearResults();
      render();
    };
    const fileCell = el("td");
    fileCell.append(file, el("div", d.file || "No file"));
    tr.append(el("td", name), fileCell);
    FIELDS.forEach((key, i) => {
      const input = el("input");
      input.type = i < 2 ? "text" : "date";
      input.value = d[key] || "";
      input.setAttribute("aria-label", `${name} ${key}`);
      input.oninput = () => { d[key] = input.value.trim(); clearResults(); };
      const td = el("td");
      td.append(input);
      tr.append(td);
    });
    return tr;
  }));
}

function clearResults() {
  $("findings").replaceChildren();
  $("verify").replaceChildren();
  $("stamp").textContent = "";
  $("summary").textContent = "Run checks to see current findings.";
}

function check() {
  const found = [], seen = {};
  const add = (severity, doc, reason) => found.push({ severity, doc, reason });
  const id = $("instId").value.trim(), date = $("appDate").value;
  REQUIRED.forEach(name => {
    const d = docs[name];
    if (!d.file) return add("high", name, "Document is missing.");
    if (d.validUntil && d.validUntil < date) add("high", name, `Expired on ${d.validUntil}.`);
    if (d.instId && d.instId !== id) add("high", name, `Institution ID ${d.instId} does not match ${id}.`);
    if (d.edited && d.issued && d.edited > d.issued) add("medium", name, `File edited on ${d.edited}, after the issue date ${d.issued}. Needs human review.`);
    if (seen[d.hash]) add("medium", name, `Identical file already used for ${seen[d.hash]}.`);
    seen[d.hash] = name;
  });
  return found;
}

function verify() {
  $("verify").replaceChildren(...REQUIRED.filter(n => docs[n].certNo).map(name => {
    const d = docs[name], record = ISSUER[d.certNo];
    let status = "Manual review required: number not in the mock register.", cls = "medium";
    if (record) {
      const bad = Object.keys(record).filter(k => d[k] !== record[k]);
      if (bad.length) { status = `Mismatch detected: ${bad.join(", ")} differs from issuer record.`; cls = "high"; }
      else if (d.validUntil && d.validUntil < $("appDate").value) { status = "Expired (confirmed by mock issuer)."; cls = "high"; }
      else { status = "Verified against mock issuer."; cls = "ok"; }
    }
    audit(`Verification ${d.certNo}: ${status}`);
    return el("li", `${name} (${d.certNo}). ${status}`, cls);
  }));
}

$("run").onclick = () => {
  if (!$("instId").value.trim() || !$("appDate").value) {
    $("summary").textContent = "Enter the institution ID and application date first.";
    return;
  }
  const found = check();
  $("findings").replaceChildren(...found.map(f => {
    const li = el("li", `${f.doc}: ${f.reason}`, f.severity);
    const state = el("div", "Awaiting officer review");
    li.append(state);
    ["Confirm", "Dismiss"].forEach(action => {
      const b = el("button", action);
      b.onclick = () => {
        state.textContent = `Officer chose: ${action}`;
        audit(`${action}: ${f.doc}, ${f.reason}`);
      };
      li.append(b);
    });
    return li;
  }));
  $("summary").textContent = `${found.length} item(s) need attention.`;
  $("stamp").textContent = found.length ? "Review needed" : "Checks passed";
  $("stamp").className = found.length ? "stamp" : "stamp ok";
  audit(`Checks run, ${found.length} finding(s)`);
  verify();
};

$("sample").onclick = () => {
  $("instId").value = SAMPLE.instId;
  $("appDate").value = "2026-12-13";
  docs = structuredClone(SAMPLE.docs);
  clearResults();
  render();
  audit("Sample case loaded");
};

render();
