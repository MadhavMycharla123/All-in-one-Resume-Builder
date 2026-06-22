/* ============================================================
   ResumeForge — client-side resume/CV/cover-letter/portfolio
   builder. Everything runs in the browser; data is kept in
   localStorage (key: "resumeforge-data") so nothing is lost
   on refresh, and nothing is sent to any server.
   ============================================================ */

const STORAGE_KEY = "resumeforge-data";

function emptyState() {
  return {
    person: { name:"", title:"", email:"", phone:"", location:"", website:"", linkedin:"", github:"", summary:"", bio:"" },
    experience: [],
    education: [],
    certifications: [],
    skills: [],
    projects: [],
    coverLetter: { company:"", jobtitle:"", manager:"Hiring Team", date:"", body:"" }
  };
}

let state = loadState();
let currentStep = 0;
let currentView = "resume";

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { console.warn("Could not load saved data", e); }
  return emptyState();
}

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  const ind = document.getElementById('saveIndicator');
  ind.textContent = "Saved " + new Date().toLocaleTimeString();
}

/* ---------------- generic helpers ---------------- */
function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html !== undefined) e.innerHTML = html; return e; }
function splitLines(text) { return (text || "").split("\n").map(s => s.trim()).filter(Boolean); }
function splitCommas(text) { return (text || "").split(",").map(s => s.trim()).filter(Boolean); }
function esc(str) { return (str || "").replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c])); }

/* ============================================================
   PERSONAL FIELDS — direct binding
   ============================================================ */
const personFieldMap = {
  p_name:"name", p_title:"title", p_email:"email", p_phone:"phone",
  p_location:"location", p_website:"website", p_linkedin:"linkedin",
  p_github:"github", p_summary:"summary", p_bio:"bio"
};
function bindPersonFields() {
  Object.entries(personFieldMap).forEach(([id, key]) => {
    const input = document.getElementById(id);
    input.value = state.person[key] || "";
    input.addEventListener("input", () => {
      state.person[key] = input.value;
      persist();
      renderPreview();
    });
  });
}

/* ============================================================
   EXPERIENCE
   ============================================================ */
function addExperience(data) {
  state.experience.push(data || { title:"", company:"", location:"", start:"", end:"", bullets:"" });
  renderExperience();
  persist(); renderPreview();
}
function renderExperience() {
  const list = document.getElementById('experienceList');
  list.innerHTML = "";
  state.experience.forEach((item, i) => {
    const card = el('div', 'repeat-card');
    card.innerHTML = `
      <div class="card-top"><span>Job ${i+1}</span><button class="remove-btn" data-i="${i}" data-type="experience">Remove</button></div>
      <div class="field"><label>Job Title</label><input data-f="title" placeholder="e.g. Software Engineer" value="${esc(item.title)}"></div>
      <div class="row2">
        <div class="field"><label>Company</label><input data-f="company" placeholder="Company name" value="${esc(item.company)}"></div>
        <div class="field"><label>Location</label><input data-f="location" placeholder="City, Country / Remote" value="${esc(item.location)}"></div>
      </div>
      <div class="row2">
        <div class="field"><label>Start</label><input data-f="start" placeholder="e.g. Jul 2022" value="${esc(item.start)}"></div>
        <div class="field"><label>End</label><input data-f="end" placeholder="e.g. Present" value="${esc(item.end)}"></div>
      </div>
      <div class="field"><label>Achievements (one per line)</label><textarea data-f="bullets" rows="4" placeholder="Led X, resulting in Y...">${esc(item.bullets)}</textarea></div>
    `;
    card.querySelectorAll('[data-f]').forEach(inp => inp.addEventListener('input', () => {
      state.experience[i][inp.dataset.f] = inp.value; persist(); renderPreview();
    }));
    list.appendChild(card);
  });
}

/* ============================================================
   EDUCATION
   ============================================================ */
function addEducation(data) {
  state.education.push(data || { degree:"", institution:"", location:"", start:"", end:"", note:"" });
  renderEducation(); persist(); renderPreview();
}
function renderEducation() {
  const list = document.getElementById('educationList');
  list.innerHTML = "";
  state.education.forEach((item, i) => {
    const card = el('div', 'repeat-card');
    card.innerHTML = `
      <div class="card-top"><span>Education ${i+1}</span><button class="remove-btn" data-i="${i}" data-type="education">Remove</button></div>
      <div class="field"><label>Degree</label><input data-f="degree" placeholder="e.g. B.Tech in Computer Science" value="${esc(item.degree)}"></div>
      <div class="field"><label>Institution</label><input data-f="institution" placeholder="University name" value="${esc(item.institution)}"></div>
      <div class="row2">
        <div class="field"><label>Start</label><input data-f="start" placeholder="e.g. 2017" value="${esc(item.start)}"></div>
        <div class="field"><label>End</label><input data-f="end" placeholder="e.g. 2021" value="${esc(item.end)}"></div>
      </div>
      <div class="field"><label>Note (GPA / Honors, optional)</label><input data-f="note" value="${esc(item.note)}"></div>
    `;
    card.querySelectorAll('[data-f]').forEach(inp => inp.addEventListener('input', () => {
      state.education[i][inp.dataset.f] = inp.value; persist(); renderPreview();
    }));
    list.appendChild(card);
  });
}

/* ============================================================
   CERTIFICATIONS
   ============================================================ */
function addCertification(data) {
  state.certifications.push(data || { name:"", issuer:"", year:"" });
  renderCertifications(); persist(); renderPreview();
}
function renderCertifications() {
  const list = document.getElementById('certificationList');
  list.innerHTML = "";
  state.certifications.forEach((item, i) => {
    const card = el('div', 'repeat-card');
    card.innerHTML = `
      <div class="card-top"><span>Certification ${i+1}</span><button class="remove-btn" data-i="${i}" data-type="certifications">Remove</button></div>
      <div class="field"><label>Name</label><input data-f="name" value="${esc(item.name)}"></div>
      <div class="row2">
        <div class="field"><label>Issuer</label><input data-f="issuer" value="${esc(item.issuer)}"></div>
        <div class="field"><label>Year</label><input data-f="year" value="${esc(item.year)}"></div>
      </div>
    `;
    card.querySelectorAll('[data-f]').forEach(inp => inp.addEventListener('input', () => {
      state.certifications[i][inp.dataset.f] = inp.value; persist(); renderPreview();
    }));
    list.appendChild(card);
  });
}

/* ============================================================
   SKILLS
   ============================================================ */
function addSkillGroup(data) {
  state.skills.push(data || { label:"", items:"" });
  renderSkills(); persist(); renderPreview();
}
function renderSkills() {
  const list = document.getElementById('skillsList');
  list.innerHTML = "";
  state.skills.forEach((item, i) => {
    const card = el('div', 'repeat-card');
    card.innerHTML = `
      <div class="card-top"><span>Category ${i+1}</span><button class="remove-btn" data-i="${i}" data-type="skills">Remove</button></div>
      <div class="field"><label>Category name</label><input data-f="label" placeholder="e.g. Languages" value="${esc(item.label)}"></div>
      <div class="field"><label>Skills (comma-separated)</label><input data-f="items" placeholder="e.g. JavaScript, Python, SQL" value="${esc(item.items)}"></div>
    `;
    card.querySelectorAll('[data-f]').forEach(inp => inp.addEventListener('input', () => {
      state.skills[i][inp.dataset.f] = inp.value; persist(); renderPreview();
    }));
    list.appendChild(card);
  });
}

/* ============================================================
   PROJECTS
   ============================================================ */
function addProject(data) {
  state.projects.push(data || { title:"", category:"web", description:"", stack:"", liveUrl:"", codeUrl:"" });
  renderProjects(); persist(); renderPreview();
}
function renderProjects() {
  const list = document.getElementById('projectList');
  list.innerHTML = "";
  state.projects.forEach((item, i) => {
    const card = el('div', 'repeat-card');
    card.innerHTML = `
      <div class="card-top"><span>Project ${i+1}</span><button class="remove-btn" data-i="${i}" data-type="projects">Remove</button></div>
      <div class="field"><label>Title</label><input data-f="title" value="${esc(item.title)}"></div>
      <div class="row2">
        <div class="field"><label>Category</label>
          <select data-f="category">
            <option value="web" ${item.category==='web'?'selected':''}>Web</option>
            <option value="mobile" ${item.category==='mobile'?'selected':''}>Mobile</option>
            <option value="data" ${item.category==='data'?'selected':''}>Data</option>
            <option value="other" ${item.category==='other'?'selected':''}>Other</option>
          </select>
        </div>
        <div class="field"><label>Tech stack (comma-separated)</label><input data-f="stack" value="${esc(item.stack)}"></div>
      </div>
      <div class="field"><label>Description</label><textarea data-f="description" rows="3">${esc(item.description)}</textarea></div>
      <div class="row2">
        <div class="field"><label>Live URL</label><input data-f="liveUrl" value="${esc(item.liveUrl)}"></div>
        <div class="field"><label>Code URL</label><input data-f="codeUrl" value="${esc(item.codeUrl)}"></div>
      </div>
    `;
    card.querySelectorAll('[data-f]').forEach(inp => inp.addEventListener('input', () => {
      state.projects[i][inp.dataset.f] = inp.value; persist(); renderPreview();
    }));
    list.appendChild(card);
  });
}

/* ---------------- remove handler (delegated) ---------------- */
document.addEventListener('click', (e) => {
  if (e.target.matches('.remove-btn')) {
    const type = e.target.dataset.type, i = parseInt(e.target.dataset.i, 10);
    state[type].splice(i, 1);
    ({ experience: renderExperience, education: renderEducation, certifications: renderCertifications,
       skills: renderSkills, projects: renderProjects })[type]();
    persist(); renderPreview();
  }
});

/* ============================================================
   COVER LETTER
   ============================================================ */
const clFieldMap = { cl_company:"company", cl_jobtitle:"jobtitle", cl_manager:"manager", cl_date:"date", cl_body:"body" };
function bindCoverLetterFields() {
  Object.entries(clFieldMap).forEach(([id, key]) => {
    const input = document.getElementById(id);
    input.value = state.coverLetter[key] || "";
    input.addEventListener("input", () => { state.coverLetter[key] = input.value; persist(); renderPreview(); });
  });
}
function generateCoverLetterDraft() {
  const p = state.person, cl = state.coverLetter;
  const job = state.experience[0];
  const company = cl.company || "[Company Name]";
  const jobtitle = cl.jobtitle || "[Job Title]";
  const para1 = `I am writing to apply for the ${jobtitle} position at ${company}. ${p.summary ? p.summary : "With relevant experience in this field, I believe I would be a strong fit for this role."}`;
  const para2 = job
    ? `In my role as ${job.title || "[Job Title]"} at ${job.company || "[Company]"}, I ${splitLines(job.bullets)[0] ? splitLines(job.bullets)[0].replace(/\.$/, '').toLowerCase() : "took on responsibilities directly relevant to this position"}. This experience has prepared me to contribute meaningfully from day one.`
    : `Throughout my career so far, I have focused on building practical, reliable skills directly relevant to roles like this one.`;
  const para3 = `What draws me to ${company} specifically is the opportunity to apply my skills toward work I find genuinely interesting, and to grow alongside a team I can learn from. I'd welcome the chance to bring my full effort to this role.`;
  const para4 = `Thank you for considering my application. I have attached my résumé and would be glad to discuss how I can contribute to your team.`;
  state.coverLetter.body = [para1, para2, para3, para4].join("\n\n");
  document.getElementById('cl_body').value = state.coverLetter.body;
  persist(); renderPreview();
}

/* ============================================================
   STEP NAVIGATION
   ============================================================ */
function goToStep(stepIdx) {
  currentStep = stepIdx;
  document.querySelectorAll('.form-section').forEach(s => s.classList.toggle('active', +s.dataset.step === stepIdx));
  document.querySelectorAll('#stepNav button').forEach(b => b.classList.toggle('active', +b.dataset.step === stepIdx));
  document.getElementById('prevStep').disabled = stepIdx === 0;
  document.getElementById('nextStep').textContent = stepIdx === 5 ? "Done ✓" : "Next →";
}
document.querySelectorAll('#stepNav button').forEach(b => b.addEventListener('click', () => goToStep(+b.dataset.step)));
document.getElementById('prevStep').addEventListener('click', () => goToStep(Math.max(0, currentStep - 1)));
document.getElementById('nextStep').addEventListener('click', () => goToStep(Math.min(5, currentStep + 1)));

/* ============================================================
   PREVIEW RENDERING
   ============================================================ */
document.querySelectorAll('#previewTabs button').forEach(b => b.addEventListener('click', () => {
  currentView = b.dataset.view;
  document.querySelectorAll('#previewTabs button').forEach(x => x.classList.toggle('active', x === b));
  renderPreview();
}));

function contactLine() {
  const p = state.person;
  return [p.location, p.phone, p.email, p.linkedin, p.github, p.website].filter(Boolean).join(" &nbsp;|&nbsp; ");
}

function renderResumeView() {
  const p = state.person;
  if (!p.name) return `<div class="empty-note">Fill in your Personal Details to see your Résumé take shape.</div>`;
  let h = `<div class="doc-sheet"><h1>${esc(p.name)}</h1>`;
  if (p.title) h += `<p class="doc-role">${esc(p.title)}</p>`;
  h += `<p class="doc-contact">${contactLine()}</p>`;
  if (p.summary) h += `<h2>Professional Summary</h2><p>${esc(p.summary)}</p>`;
  if (state.skills.length) {
    h += `<h2>Skills</h2><div class="skills-row">${state.skills.flatMap(s => splitCommas(s.items)).map(s => `<span>${esc(s)}</span>`).join("")}</div>`;
  }
  if (state.experience.length) {
    h += `<h2>Work Experience</h2>`;
    state.experience.forEach(j => {
      h += `<div class="doc-entry"><div class="doc-entry-head"><span>${esc(j.title)}${j.company ? " — " + esc(j.company) : ""}</span><span>${esc(j.start)} – ${esc(j.end)}</span></div>`;
      if (j.location) h += `<p class="doc-entry-sub">${esc(j.location)}</p>`;
      const bullets = splitLines(j.bullets);
      if (bullets.length) h += `<ul>${bullets.map(b => `<li>${esc(b)}</li>`).join("")}</ul>`;
      h += `</div>`;
    });
  }
  if (state.projects.length) {
    h += `<h2>Projects</h2>`;
    state.projects.slice(0,3).forEach(pr => {
      h += `<div class="doc-entry"><div class="doc-entry-head"><span>${esc(pr.title)}</span></div><p>${esc(pr.description)}</p></div>`;
    });
  }
  if (state.education.length) {
    h += `<h2>Education</h2>`;
    state.education.forEach(ed => {
      h += `<div class="doc-entry"><div class="doc-entry-head"><span>${esc(ed.degree)}</span><span>${esc(ed.start)} – ${esc(ed.end)}</span></div><p class="doc-entry-sub">${esc(ed.institution)}${ed.note ? " | " + esc(ed.note) : ""}</p></div>`;
    });
  }
  if (state.certifications.length) {
    h += `<h2>Certifications</h2><ul>${state.certifications.map(c => `<li>${esc(c.name)} — ${esc(c.issuer)}${c.year ? ", " + esc(c.year) : ""}</li>`).join("")}</ul>`;
  }
  h += `</div>`;
  return h;
}

function renderCVView() {
  const p = state.person;
  if (!p.name) return `<div class="empty-note">Fill in your Personal Details to see your CV take shape.</div>`;
  let h = `<div class="doc-sheet"><h1>${esc(p.name)}</h1><p class="doc-role">Curriculum Vitae</p>`;
  h += `<p class="doc-contact">${contactLine()}</p>`;
  if (p.bio || p.summary) h += `<h2>Personal Profile</h2><p>${esc(p.bio || p.summary)}</p>`;
  if (state.education.length) {
    h += `<h2>Education</h2>`;
    state.education.forEach(ed => {
      h += `<div class="doc-entry"><div class="doc-entry-head"><span>${esc(ed.degree)}</span><span>${esc(ed.start)} – ${esc(ed.end)}</span></div><p class="doc-entry-sub">${esc(ed.institution)}${ed.note ? " | " + esc(ed.note) : ""}</p></div>`;
    });
  }
  if (state.experience.length) {
    h += `<h2>Professional Experience</h2>`;
    state.experience.forEach(j => {
      h += `<div class="doc-entry"><div class="doc-entry-head"><span>${esc(j.title)}${j.company ? " — " + esc(j.company) : ""}</span><span>${esc(j.start)} – ${esc(j.end)}</span></div>`;
      if (j.location) h += `<p class="doc-entry-sub">${esc(j.location)}</p>`;
      const bullets = splitLines(j.bullets);
      if (bullets.length) h += `<ul>${bullets.map(b => `<li>${esc(b)}</li>`).join("")}</ul>`;
      h += `</div>`;
    });
  }
  if (state.projects.length) {
    h += `<h2>Projects</h2>`;
    state.projects.forEach(pr => {
      h += `<div class="doc-entry"><div class="doc-entry-head"><span>${esc(pr.title)}</span></div><p>${esc(pr.description)}${pr.stack ? " Stack: " + esc(pr.stack) + "." : ""}</p></div>`;
    });
  }
  if (state.skills.length) {
    h += `<h2>Skills &amp; Technical Proficiencies</h2><p>${state.skills.map(s => `<b>${esc(s.label)}:</b> ${esc(s.items)}`).join(" &nbsp;|&nbsp; ")}</p>`;
  }
  if (state.certifications.length) {
    h += `<h2>Certifications</h2><ul>${state.certifications.map(c => `<li>${esc(c.name)} — ${esc(c.issuer)}${c.year ? ", " + esc(c.year) : ""}</li>`).join("")}</ul>`;
  }
  h += `<h2>References</h2><p>Available upon request.</p></div>`;
  return h;
}

function renderCoverLetterView() {
  const p = state.person, cl = state.coverLetter;
  if (!p.name) return `<div class="empty-note">Fill in your Personal Details and Cover Letter target to see it here.</div>`;
  if (!cl.body) return `<div class="empty-note">Go to the Cover Letter step and click "Generate Draft" to create one.</div>`;
  let h = `<div class="doc-sheet"><h1>${esc(p.name)}</h1><p class="doc-contact">${contactLine()}</p>`;
  h += `<p style="margin-top:20px;">${esc(cl.date || "[Date]")}</p>`;
  h += `<p>${esc(cl.manager || "Hiring Team")}<br>${esc(cl.company || "[Company Name]")}</p>`;
  h += `<p style="margin-top:20px;">Dear ${esc(cl.manager || "Hiring Team")},</p>`;
  cl.body.split("\n\n").forEach(para => { if (para.trim()) h += `<p>${esc(para.trim())}</p>`; });
  h += `<p style="margin-top:20px;">Sincerely,<br>${esc(p.name)}</p></div>`;
  return h;
}

function renderPortfolioView() {
  const p = state.person;
  if (!p.name) return `<div class="empty-note">Fill in your Personal Details to see your Portfolio take shape.</div>`;
  let h = `<div class="pf-hero"><h1>${esc(p.name)}</h1>`;
  if (p.title) h += `<p class="role">${esc(p.title)}</p>`;
  if (p.bio || p.summary) h += `<p>${esc((p.bio || p.summary).split("\n")[0])}</p>`;
  h += `</div>`;
  if (p.bio) h += `<div class="pf-section"><h2>About</h2><p>${esc(p.bio).replace(/\n/g,'<br><br>')}</p></div>`;
  if (state.skills.length) {
    h += `<div class="pf-section"><h2>Skills</h2><div class="pf-grid">`;
    state.skills.forEach(s => h += `<div class="pf-card"><h3>${esc(s.label)}</h3><p>${esc(s.items)}</p></div>`);
    h += `</div></div>`;
  }
  if (state.projects.length) {
    h += `<div class="pf-section"><h2>Projects</h2><div class="pf-grid">`;
    state.projects.forEach(pr => h += `<div class="pf-card"><h3>${esc(pr.title)}</h3><p>${esc(pr.description)}</p><div class="stack">${splitCommas(pr.stack).map(s=>`<span>${esc(s)}</span>`).join("")}</div></div>`);
    h += `</div></div>`;
  }
  if (state.experience.length) {
    h += `<div class="pf-section"><h2>Experience</h2>`;
    state.experience.forEach(j => h += `<div class="doc-entry"><div class="doc-entry-head"><span>${esc(j.title)} — ${esc(j.company)}</span><span>${esc(j.start)} – ${esc(j.end)}</span></div></div>`);
    h += `</div>`;
  }
  h += `<div class="pf-section"><h2>Contact</h2><p>${contactLine()}</p></div>`;
  return h;
}

function renderPreview() {
  const area = document.getElementById('previewArea');
  const renderers = { resume: renderResumeView, cv: renderCVView, coverletter: renderCoverLetterView, portfolio: renderPortfolioView };
  area.innerHTML = renderers[currentView]();
}

/* ============================================================
   TOP BAR ACTIONS
   ============================================================ */
document.getElementById('printBtn').addEventListener('click', () => window.print());

document.getElementById('resetBtn').addEventListener('click', () => {
  if (!confirm("This clears everything you've entered. Continue?")) return;
  state = emptyState();
  localStorage.removeItem(STORAGE_KEY);
  renderAllForms(); renderPreview();
});

document.getElementById('saveJsonBtn').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = (state.person.name ? state.person.name.replace(/\s+/g,'_') : "resumeforge") + "_data.json";
  a.click();
});

document.getElementById('loadBtn').addEventListener('click', () => document.getElementById('loadInput').click());
document.getElementById('loadInput').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      state = JSON.parse(reader.result);
      persist(); renderAllForms(); renderPreview();
    } catch (err) { alert("Could not read that file — is it a ResumeForge JSON export?"); }
  };
  reader.readAsText(file);
});

document.getElementById('exportSiteBtn').addEventListener('click', () => {
  const html = buildStandalonePortfolioHTML(state);
  const blob = new Blob([html], { type: "text/html" });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = (state.person.name ? state.person.name.replace(/\s+/g,'_') : "portfolio") + "_portfolio.html";
  a.click();
});

function buildStandalonePortfolioHTML(s) {
  const p = s.person;
  const skillsHTML = s.skills.map(g => `<div class="cell"><h3>${esc(g.label)}</h3><ul>${splitCommas(g.items).map(i=>`<li>${esc(i)}</li>`).join("")}</ul></div>`).join("");
  const projectsHTML = s.projects.map(pr => `
      <article class="card">
        <div class="thumb">◧</div>
        <div class="body">
          <h3>${esc(pr.title)}</h3><p>${esc(pr.description)}</p>
          <div class="stack">${splitCommas(pr.stack).map(t=>`<span>${esc(t)}</span>`).join("")}</div>
          <div class="links">${pr.liveUrl ? `<a href="${esc(pr.liveUrl)}" target="_blank">Live ↗</a>`:""} ${pr.codeUrl ? `<a href="${esc(pr.codeUrl)}" target="_blank">Code ↗</a>`:""}</div>
        </div>
      </article>`).join("");
  const expHTML = s.experience.map(j => `
      <div class="doc-entry"><div class="doc-entry-head"><span>${esc(j.title)} — ${esc(j.company)}</span><span>${esc(j.start)} – ${esc(j.end)}</span></div>
      <ul>${splitLines(j.bullets).map(b=>`<li>${esc(b)}</li>`).join("")}</ul></div>`).join("");

  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(p.name)} — Portfolio</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
:root{--paper:#F7F5F0;--ink:#1B1F23;--ink-soft:#595E64;--blueprint:#2659B0;--blueprint-tint:#DCE6F7;--rule:#D8D2C4;}
*{box-sizing:border-box;}body{margin:0;background:var(--paper);color:var(--ink);font-family:Inter,Arial,sans-serif;line-height:1.6;}
.wrap{max-width:880px;margin:0 auto;padding:0 24px;}
h1,h2,h3{font-family:"Space Grotesk",Arial,sans-serif;}
header{padding:60px 0 20px;border-bottom:1px solid var(--rule);text-align:center;}
header h1{font-size:48px;margin:6px 0;}
header .role{font-family:"JetBrains Mono",monospace;color:var(--blueprint);}
header p.lede{max-width:520px;margin:14px auto 0;color:var(--ink-soft);}
section{padding:50px 0;border-bottom:1px solid var(--rule);}
section h2{font-size:14px;text-transform:uppercase;letter-spacing:.05em;color:var(--blueprint);margin-bottom:20px;}
.legend{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:1px;background:var(--rule);border:1px solid var(--rule);}
.cell{background:var(--paper);padding:18px;} .cell h3{font-size:13px;color:var(--blueprint);margin:0 0 8px;}
.cell ul{margin:0;padding-left:18px;}
.project-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:20px;}
.card{border:1px solid var(--rule);} .card .thumb{aspect-ratio:16/10;background:var(--blueprint-tint);display:flex;align-items:center;justify-content:center;font-size:24px;color:var(--blueprint);}
.card .body{padding:16px;} .card h3{font-size:17px;margin:0 0 8px;}
.stack{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;}
.stack span{font-family:"JetBrains Mono",monospace;font-size:11px;padding:3px 8px;background:#fff;border:1px solid var(--rule);}
.links{display:flex;gap:14px;font-size:13px;font-weight:600;}
.doc-entry{margin-bottom:16px;} .doc-entry-head{display:flex;justify-content:space-between;font-weight:700;flex-wrap:wrap;gap:8px;}
footer{padding:30px 0;text-align:center;font-family:"JetBrains Mono",monospace;font-size:12px;color:var(--ink-soft);}
</style></head><body>
<header><div class="wrap">
  <h1>${esc(p.name)}</h1>
  <p class="role">${esc(p.title)}</p>
  <p class="lede">${esc((p.bio || p.summary || "").split("\n")[0])}</p>
</div></header>
${p.bio ? `<section><div class="wrap"><h2>About</h2><p>${esc(p.bio).replace(/\n/g,'<br><br>')}</p></div></section>` : ""}
${s.skills.length ? `<section><div class="wrap"><h2>Skills</h2><div class="legend">${skillsHTML}</div></div></section>` : ""}
${s.projects.length ? `<section><div class="wrap"><h2>Projects</h2><div class="project-grid">${projectsHTML}</div></div></section>` : ""}
${s.experience.length ? `<section><div class="wrap"><h2>Experience</h2>${expHTML}</div></section>` : ""}
<section><div class="wrap"><h2>Contact</h2><p>${contactLineFor(p)}</p></div></section>
<footer>&copy; ${new Date().getFullYear()} ${esc(p.name)} — built with ResumeForge</footer>
</body></html>`;
}
function contactLineFor(p){ return [p.location,p.phone,p.email,p.linkedin,p.github,p.website].filter(Boolean).map(esc).join(" &nbsp;|&nbsp; "); }

/* ============================================================
   INIT
   ============================================================ */
function renderAllForms() {
  bindPersonFields();
  renderExperience(); renderEducation(); renderCertifications(); renderSkills(); renderProjects();
  bindCoverLetterFields();
}
document.getElementById('addExperience').addEventListener('click', () => addExperience());
document.getElementById('addEducation').addEventListener('click', () => addEducation());
document.getElementById('addCertification').addEventListener('click', () => addCertification());
document.getElementById('addSkillGroup').addEventListener('click', () => addSkillGroup());
document.getElementById('addProject').addEventListener('click', () => addProject());
document.getElementById('generateLetterBtn').addEventListener('click', generateCoverLetterDraft);

renderAllForms();
renderPreview();
