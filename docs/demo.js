const $ = id => document.getElementById(id);
const yen = amount => amount === null ? "Unreadable" : "¥" + amount.toLocaleString("en-US");
const notes = {
  sameTotal: ["Keep both records", "The vendor and total match. The invoice numbers differ by one digit. Matching amounts alone cannot establish a duplicate.", "Compare both originals before deciding whether these are separate charges."],
  possibleRepeat: ["Possible repeat scan", "The vendor, invoice number and total all match. A second scan may refer to the same invoice.", "Check the original documents and prior entry. Leave both records intact until a person decides."],
  mismatch: ["Two different totals", "The invoice reads ¥45,000. The request says ¥54,000. Neither amount should silently replace the other.", "Check the original and ask the submitter to resolve the discrepancy."],
  unreadable: ["Leave the total blank", "The scan does not establish an invoice total. Copying ¥38,500 from the request would make the comparison meaningless.", "Request a clearer scan or verify the amount on paper."],
};

function draw(id, record, flag) {
  const card = $(id);
  const incoming = id === "current";
  const fields = [
    ["Vendor ID", record.vendor, false],
    ["Invoice no.", record.invoice, flag === "sameTotal" || flag === "possibleRepeat"],
    ["Invoice total", yen(record.total), flag !== "sameTotal" || !incoming],
  ];
  if (incoming) fields.push(["Requested", yen(record.request), flag === "mismatch"]);
  card.replaceChildren();
  const tag = document.createElement("div");
  tag.className = "tag";
  tag.textContent = incoming ? "New request" : "Prior entry";
  const number = document.createElement("span");
  number.textContent = incoming ? "02" : "01";
  tag.append(number);
  card.append(tag);
  const list = document.createElement("dl");
  for (const [label, value, highlight] of fields) {
    const term = document.createElement("dt");
    term.textContent = label;
    const detail = document.createElement("dd");
    const highlighted = incoming && highlight;
    if (highlighted) detail.className = "highlight";
    detail.textContent = value;
    list.append(term, detail);
  }
  card.append(list);
}

let selected = 0;
function show(index) {
  selected = index;
  const entry = examples[index];
  const [flag] = inspect(comparison, entry);
  for (const [n, button] of [...$("cases").children].entries()) {
    button.setAttribute("aria-pressed", n === index);
  }
  draw("previous", comparison, flag);
  draw("current", entry, flag);
  [$("result").textContent, $("reason").textContent, $("action").textContent] = notes[flag];
}
examples.forEach(({label}, index) => {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.onclick = () => show(index);
  $("cases").append(button);
});
$("next").onclick = () => show((selected + 1) % examples.length);
show(0);
