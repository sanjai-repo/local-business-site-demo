// ====== CONFIG: edit this block for each client ======
const config = {
  businessName: "Bright Future Academy",
  whatsappNumber: "919999999999", // country code + number, no "+" or spaces
  // Paste the Google Apps Script Web App URL here (see README). Leave "" for demo mode.
  sheetEndpoint: "",
  faqs: [
    { q: "What are the fees?", keys: ["fee", "fees", "cost", "price", "charges", "amount", "kitna"],
      a: "NEET 2-Year: ₹65,000/yr · JEE Main+Advanced: ₹72,000/yr · Crash Course: ₹18,000 · Class 9–10 Foundation: ₹30,000/yr. EMI in 3 instalments is available." },
    { q: "What are the batch timings?", keys: ["timing", "timings", "time", "batch", "schedule", "hours", "when"],
      a: "Weekday batches: 5–8 pm (Mon–Fri). Weekend batches: 9 am–1 pm (Sat–Sun). The office is open Mon–Sat, 9 am–8 pm." },
    { q: "Where are you located?", keys: ["where", "location", "address", "located", "map", "directions", "reach"],
      a: "2nd Floor, Example Complex, Main Road, Your City 600001. There's a map at the bottom of this page." },
    { q: "Is there a free demo class?", keys: ["demo", "trial", "free class", "try"],
      a: "Yes! Book a free demo class using the enquiry form on this page and we'll call you within 2 working hours." },
    { q: "Do you offer scholarships?", keys: ["scholarship", "discount", "concession", "waiver", "offer"],
      a: "Yes. There's up to a 50% fee waiver based on our scholarship test, held on the first Sunday of every month." },
    { q: "How many students per batch?", keys: ["students", "batch size", "strength", "how many"],
      a: "A maximum of 25 students per batch, so every student gets attention." },
    { q: "Is study material included?", keys: ["material", "notes", "books", "dpp", "study"],
      a: "Yes. Printed notes, DPPs and the test series are all included in the fee." },
    { q: "Do you have online classes?", keys: ["online", "zoom", "live", "recorded", "remote"],
      a: "Classes are offline. Recordings of every class are available in our app for revision." },
  ],
};
// ======================================================

// WhatsApp link in the hero
document.getElementById("wa-link").href =
  `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent("Hi, I'd like details about your courses.")}`;

// ---------- Lead form ----------
const form = document.getElementById("lead-form");
const statusEl = document.getElementById("form-status");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  if (data.website) return; // honeypot was filled in, so this is a bot
  delete data.website;
  data.source = "website";
  data.submittedAt = new Date().toISOString();

  statusEl.textContent = "Sending…";
  try {
    if (config.sheetEndpoint) {
      // Apps Script web apps don't return CORS headers, so use no-cors and treat the request as fire-and-forget.
      await fetch(config.sheetEndpoint, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(data),
      });
    } else {
      // Demo mode: store locally so the flow can be shown without a backend.
      const leads = JSON.parse(localStorage.getItem("demoLeads") || "[]");
      leads.push(data);
      localStorage.setItem("demoLeads", JSON.stringify(leads));
      console.log("Demo mode: lead saved locally", data);
    }
    statusEl.textContent = "✅ Thank you! We'll call you within 2 working hours.";
    form.reset();
  } catch (err) {
    statusEl.textContent = "❌ Couldn't send. Please WhatsApp us instead.";
    console.error(err);
  }
});

// ---------- FAQ chat (keyword matching, runs in the browser, no API cost) ----------
const chat = document.getElementById("chat");
const body = document.getElementById("chat-body");
const chips = document.getElementById("chips");
const chatForm = document.getElementById("chat-form");
const chatInput = document.getElementById("chat-input");

function addMsg(text, who = "bot") {
  const div = document.createElement("div");
  div.className = `msg ${who}`;
  div.textContent = text;
  body.appendChild(div);
  body.scrollTop = body.scrollHeight;
}

function normalise(s) {
  return s.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}

function findAnswer(question) {
  const q = ` ${normalise(question)} `;
  let best = null, bestScore = 0;
  for (const f of config.faqs) {
    let score = 0;
    for (const k of f.keys) if (q.includes(` ${k} `) || q.includes(k)) score += k.length > 4 ? 2 : 1;
    if (score > bestScore) { bestScore = score; best = f; }
  }
  return bestScore > 0 ? best.a : null;
}

function answer(question) {
  addMsg(question, "user");
  const a = findAnswer(question);
  if (a) {
    addMsg(a);
  } else {
    addMsg("Good question! I don't have that answer yet. Please leave your number in the enquiry form, or tap WhatsApp, and our team will reply shortly.");
    // Log unanswered questions so the owner can add them to the FAQ.
    const un = JSON.parse(localStorage.getItem("unansweredQs") || "[]");
    un.push({ question, at: new Date().toISOString() });
    localStorage.setItem("unansweredQs", JSON.stringify(un));
  }
}

let greeted = false;
function openChat() {
  chat.classList.remove("hidden");
  if (!greeted) {
    addMsg(`Hi! 👋 I'm the ${config.businessName} assistant. Ask about fees, timings, location, demo classes or scholarships.`);
    config.faqs.slice(0, 4).forEach((f) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = f.q;
      b.onclick = () => answer(f.q);
      chips.appendChild(b);
    });
    greeted = true;
  }
  chatInput.focus();
}

document.getElementById("chat-toggle").onclick = () =>
  chat.classList.contains("hidden") ? openChat() : chat.classList.add("hidden");
document.getElementById("chat-close").onclick = () => chat.classList.add("hidden");

chatForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const v = chatInput.value.trim();
  if (!v) return;
  chatInput.value = "";
  answer(v);
});
