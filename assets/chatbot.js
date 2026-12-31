/*
 * Testovex website assistant. A scripted FAQ bot: it runs entirely in the browser, answers only from the fixed
 * answers below (taken from the pages of this site), and never sends what a visitor types anywhere.
 * The only network call is the optional "join the beta waitlist" form, which posts the email to the same
 * endpoint the site's own waitlist forms use, and only after the visitor submits it.
 * To change an answer, edit the KB array. Each entry: k (keywords matched against the question), a (answer),
 * optional links, waitlist (show the waitlist form) and human (offer an email hand-off).
 */
(function () {
  'use strict';
  if (window.__tvxChat) return; window.__tvxChat = true;

  var MAIL = 'hello@testovex.com';
  var KB = [
    { k: ['what is testovex', 'what does testovex do', 'what is this', 'about testovex', 'overview', 'what do you do', 'platform', 'product'],
      a: 'Testovex is an enterprise test automation platform. You record or build tests with no code, run them on real browsers (Playwright under the hood), and get video, screenshots and traces on every failure. It also includes API testing, accessibility, performance and visual checks, and a team of agents that triage failures and suggest fixes.',
      links: [['Platform', '/platform'], ['Coverage', '/coverage']] },
    { k: ['beta', 'free', 'early access', 'waitlist', 'sign up', 'signup', 'join', 'access', 'try'],
      a: 'Testovex is in beta and free for all beta users, with no credit card required. Beta founders also lock in 40% off any paid plan for their first year, plus free founder-led onboarding. You will get clear advance notice before any plan begins billing.',
      links: [['Pricing', '/pricing']], waitlist: true },
    { k: ['price', 'pricing', 'plans', 'plan', 'cost', 'how much', 'subscription', 'per month', 'billing', 'paid'],
      a: 'Planned pricing (free during the beta): Starter $49/mo, Team $199/mo, Business $599/mo, and Enterprise is custom. It is one price per organisation, with no per-seat charges. Six-month billing is 10% off and annual is 17% off. Starter covers 3 projects and 5 users, Team 10 projects and 20 users, Business 30 projects and 75 users.',
      links: [['See all plans', '/pricing']] },
    { k: ['starter'], a: 'Starter is $49/mo: 3 projects, 5 users, 50 tests per project, 50 runs per day, 2 concurrent runs, 4 of the 12 agents, and 7 days of analytics and audit history. API Testing is an optional +$29/mo add-on.', links: [['Pricing', '/pricing']] },
    { k: ['team plan', 'team'], a: 'Team is $199/mo: 10 projects, 20 users, 350 tests per project, 250 runs per day, 5 concurrent runs, 9 of the 12 agents, API Testing included, and 30 days of analytics and audit history. Private Runners (+$99/mo) and Test Author (+$59/mo) are optional add-ons.', links: [['Pricing', '/pricing']] },
    { k: ['business'], a: 'Business is $599/mo: 30 projects, 75 users, 1,000 tests per project, 1,000 runs per day, 15 concurrent runs, all 12 agents, 2 Private Runners and API Testing included, 90 days of analytics and audit history, and priority support.', links: [['Pricing', '/pricing']] },
    { k: ['enterprise', 'custom plan', 'sales', 'contact sales', 'procurement', 'msa', 'dpa', 'contract', 'invoice', 'invoicing'],
      a: 'Enterprise is custom-priced: unlimited projects, users and tests, a self-hosted option, a security review, custom integrations, an SLA and a dedicated success manager, 1 year or more of audit history, and Private Runners included. Enterprise supports a custom MSA, a Data Processing Agreement and annual invoicing. Email us and we will start the process.',
      links: [['Pricing', '/pricing']], human: true },
    { k: ['add-on', 'addon', 'add on', 'extra', 'concurrent runs', 'extra runs'],
      a: 'Add-ons: API Testing (+$29/mo on Starter, included from Team), Private Runners (+$99/mo on Team, 2 included in Business, extra runners +$79/mo), Test Author (+$59/mo on Team, included from Business), and 5 extra concurrent runs (+$79/mo).', links: [['Pricing', '/pricing']] },
    { k: ['private runner', 'internal app', 'intranet', 'vpn', 'firewall', 'localhost', 'staging', 'behind', 'reachable', 'public internet', 'on premise', 'on-prem', 'own network'],
      a: 'By default runs execute on Testovex cloud servers, which reach your app over the public internet, so a public staging URL works out of the box. The Chrome recorder runs in your browser, so you can record on internal, VPN-only or localhost apps. For apps the internet cannot reach, Private Runners are a small container you run inside your own network. It connects out to Testovex over HTTPS only: no inbound ports and no VPN. Private Runners are in beta, by invitation, for Team, Business and Enterprise.',
      links: [['Platform', '/platform'], ['FAQ', '/roadmap#faq']] },
    { k: ['security', 'secure', 'safe', 'data', 'privacy', 'encrypt', 'credentials', 'secrets', 'tls', 'isolation', 'isolated', 'tenant'],
      a: 'Every organisation is fully isolated, with role-based access control. Sensitive values live in locked org-level variables that never appear in test steps or logs, run artifacts (video, screenshots, traces) are scoped to your org, and traffic is encrypted in transit over TLS. Enterprise adds a security review and a self-hosted option.',
      links: [['Privacy policy', '/privacy-policy'], ['FAQ', '/roadmap#faq']] },
    { k: ['soc 2', 'soc2', 'iso', 'certification', 'certified', 'compliance', 'gdpr', 'hipaa', 'questionnaire', 'audit report'],
      a: 'Testovex is built to enterprise security practices: tenant isolation, role-based access, audit logging and encryption in transit. We do not hold formal certifications yet. SOC 2 is on the roadmap as we graduate from beta. We will share our current security documentation and complete your vendor questionnaire on request.', human: true },
    { k: ['sso', 'saml', 'single sign', 'okta', 'azure ad', 'identity provider', 'scim'],
      a: 'SSO / SAML is on the roadmap for the Enterprise plan, so access can be governed by your identity provider. Today every plan has role-based access control (owner, admin, editor, viewer).', human: true },
    { k: ['self host', 'self-host', 'selfhosted', 'own environment', 'own server', 'region', 'residency', 'vpc', 'on premises'],
      a: 'Enterprise includes a self-hosted deployment option for teams with data-residency, network-isolation or VPC needs. Everyone else uses the fully managed cloud service, and your data stays isolated to your organisation either way.', human: true },
    { k: ['code', 'coding', 'programming', 'no code', 'no-code', 'script', 'scripting', 'developer', 'non technical', 'manual tester'],
      a: 'No coding is needed. Analysts build tests by clicking through the app with the Chrome recorder, or step by step in the visual builder (80+ step types). Loops, if/else, reusable components, variables and hover or iframe handling are all no-code. Playwright runs it under the hood.', links: [['Platform', '/platform']] },
    { k: ['how long', 'first test', 'get started', 'getting started', 'onboarding', 'setup', 'set up', 'install', 'how do i start'],
      a: 'Minutes. Install the Chrome recorder, click through a flow, and run it. Most teams have a real regression suite running on day one, and beta founders get a free founder-led onboarding session.', links: [['How it works', '/#how-it-works']], waitlist: true },
    { k: ['record', 'recorder', 'extension', 'chrome extension', 'recording'],
      a: 'The Chrome recorder captures your clicks, form fills and navigation as a readable, runnable test. For every element it saves 9 locator strategies (test ID, ARIA role, label, placeholder, alt text, title, visible text, CSS, XPath), so tests are stable from the first run.', links: [['Platform', '/platform']] },
    { k: ['ui change', 'ui changes', 'locator', 'locators', 'flaky', 'brittle', 'maintenance', 'self heal', 'self-heal', 'healing', 'break', 'breaks', 'autofix', 'auto fix'],
      a: 'The smart locator engine tries up to 9 strategies per element, so most tests survive UI changes. When a locator does break, Self-Healing looks at the live page and proposes a replacement with a confidence score, and you apply or undo it in one click. In Autofix mode, Testovex applies the fix, re-runs the test, and keeps it only if it passes. Fix a reusable component once and every test inherits it.',
      links: [['Agents', '/agents']] },
    { k: ['ci', 'cd', 'ci/cd', 'pipeline', 'jenkins', 'github actions', 'gitlab', 'bitbucket', 'cli', 'junit', 'api token'],
      a: 'Yes. Trigger runs from any pipeline or terminal with the CLI and API. testovex run --wait exits with code 1 on failure, so it works as a quality gate. The CLI writes JUnit XML so results appear in your CI tool, and organisation CI tokens let pipelines run without a personal login. It works with GitHub Actions, Jenkins, GitLab CI and Bitbucket Pipelines.',
      links: [['Platform', '/platform']] },
    { k: ['browser', 'browsers', 'chrome', 'firefox', 'safari', 'webkit', 'chromium', 'edge', 'cross browser', 'mobile', 'ios', 'android'],
      a: 'Tests run on real Chromium (Chrome), Firefox and WebKit (Safari). Mobile automation for iOS and Android is on the roadmap.', links: [['Roadmap', '/roadmap']] },
    { k: ['api testing', 'rest', 'postman', 'openapi', 'swagger', 'curl', 'graphql', 'api test', 'api tests'],
      a: 'API Testing lets you paste a curl command, import a Postman collection, or upload an OpenAPI / Swagger file (3.x or 2.0, JSON or YAML). Testovex drafts the tests and assertions, including negative cases from your schema, and you review them before saving. API and web steps can sit in the same test. REST is live in beta, and GraphQL is next on the roadmap.',
      links: [['Coverage', '/coverage']] },
    { k: ['agent', 'agents', 'triage', 'doctor', 'environment doctor', 'bug reporter', 'jira', 'release readiness', 'test author', 'ask your tests', 'ai', 'inbox'],
      a: 'There are 12 agents covering the loop from drafting tests to the release go/no-go, including Test Author, Environment Doctor, Failure Triage, Self-Healing, Autofix, Flaky Test detection, Bug Reporter (Jira), Release Readiness, Agent Inbox and Ask Your Tests. Most are rule-based and predictable. Test Author, Ask Your Tests and the plain-English failure summaries use your own AI key, and nothing counts until a person approves it.',
      links: [['Agents', '/agents']] },
    { k: ['ai key', 'api key', 'openai', 'anthropic', 'claude', 'llm', 'ai cost', 'generate from url', 'ai generate'],
      a: 'AI features use your own AI provider key, so usage is billed by your provider, not Testovex. Generating tests from a URL with Quick Scan is rule-based and needs no AI key. Nothing is created as a real test until a person approves it.', links: [['Coverage', '/coverage']] },
    { k: ['test data', 'dataset', 'csv', 'excel', 'data driven', 'data-driven', 'generate data', 'random data'],
      a: 'Run one test against many data sets: upload a CSV, Excel or JSON file, or let Testovex generate fresh emails, names, passwords and dates on every run. Results are grouped per row, secret columns are masked, and you can re-run with exactly the same data to reproduce a failure.', links: [['Platform', '/platform']] },
    { k: ['accessibility', 'a11y', 'wcag', 'performance', 'visual', 'visual regression', 'screenshot comparison', 'quality checks', 'axe'],
      a: 'Quality checks are built into the same builder and run report: accessibility (automated axe-core checks), performance budgets (load, paint, size, requests) and visual regression against approved baselines. They are free during the beta. Automated accessibility checks find many common issues but not all, so they complement a manual review and are not a compliance certificate.', links: [['Platform', '/platform']] },
    { k: ['report', 'reports', 'analytics', 'dashboard', 'dashboards', 'leaders', 'managers', 'scorecard', 'roi', 'return on investment', 'audit log', 'audit'],
      a: 'Built-in analytics cover 7, 14, 30 and 90-day windows: pass rate trends, failure analysis, run volume and per-project health. Org dashboards give leaders a scorecard, release readiness, failure causes and estimated manual hours avoided. Audit log history is 7 days on Starter, 30 on Team, 90 on Business and 1 year or more on Enterprise.',
      links: [['For leaders', '/leaders'], ['Pricing and ROI', '/pricing']] },
    { k: ['video', 'trace', 'diagnostic', 'diagnostics', 'debug', 'why did it fail', 'failure', 'failures', 'screenshots'],
      a: 'Every run is recorded automatically: video, a screenshot at the exact step that failed, step timings and a full Playwright trace you can open in the Trace Viewer. Failure Triage then sorts each failure (product bug, changed element, timing, or environment) and suggests the next step.', links: [['Platform', '/platform']] },
    { k: ['component', 'components', 'reusable', 'version history', 'rollback', 'milestone', 'milestones', 'conflict', 'team collaboration', 'roles', 'permissions', 'rbac'],
      a: 'Reusable components let you write shared steps (like login) once and use them in every test. An org component library adds admin review and approval. Every save is versioned (50-version history per item), project milestones snapshot a whole project, and edit conflicts are detected so nobody overwrites anyone. Roles are owner, admin, editor and viewer.', links: [['Platform', '/platform']] },
    { k: ['alert', 'alerts', 'slack', 'teams', 'webhook', 'notification', 'notifications', 'email alert'],
      a: 'Run alerts go to Slack, Microsoft Teams or any signed JSON webhook when a run fails, with the failed tests and likely cause, and again when it turns green. Starter includes 1 alert channel, Team 3, Business 10, and Enterprise unlimited.', links: [['Platform', '/platform']] },
    { k: ['customer support', 'support plan', 'support level', 'priority support', 'sla', 'success manager', 'training', 'who do i contact for help'],
      a: 'Support is community on Starter, email on Team, priority on Business, and a dedicated success manager with an SLA on Enterprise. Every plan includes run diagnostics so issues are quick to resolve.', human: true },
    { k: ['roadmap', 'coming soon', 'future', 'planned', 'upcoming', 'when will', 'grafana', 'splunk'],
      a: 'On the roadmap after beta: proactive test maintenance (fixing affected tests right after a deploy), GraphQL testing, mobile automation (iOS and Android), deeper native CI/CD connectors, and Grafana and Splunk export.', links: [['Roadmap', '/roadmap']] },
    { k: ['demo', 'see it', 'walkthrough', 'preview', 'show me', 'video demo'],
      a: 'The home page has a product walkthrough showing a real test run, and the For Leaders page has clickable org dashboards with demo data. If you want a guided look at the product, email us and we will arrange one.', links: [['Home walkthrough', '/#demo'], ['Org dashboards', '/leaders#org-demo']], human: true },
    { k: ['contact', 'email', 'talk to', 'human', 'person', 'speak', 'call', 'meeting', 'reach'],
      a: 'You can reach the team at ' + MAIL + '. Tell us a little about your team and what you want to test, and we will get back to you.', human: true },
    { k: ['who built', 'who made', 'company', 'founder', 'team behind', 'where are you', 'location'],
      a: 'Testovex is built by Puneet Kamboj. For anything about the company, email ' + MAIL + '.', human: true }
  ];

  var CHIPS = ['What is Testovex?', 'How much does it cost?', 'Is my data secure?', 'Do I need to code?', 'Can you test internal apps?', 'Does it work with CI/CD?'];
  var STOP = { a: 1, an: 1, the: 1, is: 1, are: 1, do: 1, does: 1, i: 1, you: 1, we: 1, can: 1, to: 1, of: 1, for: 1, it: 1, my: 1, me: 1, and: 1, or: 1, in: 1, on: 1, with: 1, how: 1, what: 1, about: 1, there: 1 };

  function norm(s) { return ' ' + String(s).toLowerCase().replace(/[^a-z0-9/+. -]+/g, ' ').replace(/\s+/g, ' ').trim() + ' '; }
  function score(q, e) {
    var nq = norm(q), s = 0, words = nq.trim().split(' ');
    for (var i = 0; i < e.k.length; i++) {
      var kw = e.k[i], nk = norm(kw);
      if (nq.indexOf(nk) !== -1) { s += 2 + kw.split(' ').length; continue; }
      if (kw.indexOf(' ') === -1 && kw.length > 3) {
        for (var w = 0; w < words.length; w++) {
          if (!STOP[words[w]] && words[w].length > 3 && (words[w] === kw + 's' || words[w] + 's' === kw)) { s += 2; break; }
        }
      }
    }
    return s;
  }
  function find(q) {
    var best = null, bs = 0;
    for (var i = 0; i < KB.length; i++) { var sc = score(q, KB[i]); if (sc > bs) { bs = sc; best = KB[i]; } }
    return bs >= 2 ? best : null;
  }

  var CSS = '#tvx-chat-btn{position:fixed;right:20px;bottom:20px;z-index:9998;width:56px;height:56px;border-radius:50%;border:0;cursor:pointer;color:#fff;background:linear-gradient(135deg,#4F46E5 0%,#4338CA 100%);box-shadow:0 6px 20px rgba(67,56,202,.45);display:flex;align-items:center;justify-content:center;font-family:inherit}'
    + '#tvx-chat-btn:hover{transform:translateY(-1px)}#tvx-chat-btn:focus-visible,#tvx-chat button:focus-visible,#tvx-chat a:focus-visible,#tvx-chat input:focus-visible{outline:3px solid #A5B4FC;outline-offset:2px}'
    + '#tvx-chat{position:fixed;right:20px;bottom:88px;z-index:9999;width:380px;max-width:calc(100vw - 24px);height:560px;max-height:calc(100vh - 110px);background:#fff;color:#111827;border-radius:16px;box-shadow:0 16px 48px rgba(15,23,42,.35);display:none;flex-direction:column;overflow:hidden;font:14px/1.5 Inter,-apple-system,BlinkMacSystemFont,sans-serif}'
    + '#tvx-chat.open{display:flex}#tvx-chat *{box-sizing:border-box}'
    + '#tvx-chat .h{background:linear-gradient(135deg,#4F46E5 0%,#4338CA 100%);color:#fff;padding:14px 16px;display:flex;align-items:center;justify-content:space-between}'
    + '#tvx-chat .h b{display:block;font-size:15px}#tvx-chat .h span{font-size:12px;opacity:.85}'
    + '#tvx-chat .x{background:transparent;border:0;color:#fff;font-size:22px;line-height:1;cursor:pointer;padding:4px 8px;border-radius:6px}'
    + '#tvx-chat .log{flex:1;overflow-y:auto;padding:14px;background:#F9FAFB}'
    + '#tvx-chat .m{max-width:88%;padding:9px 12px;border-radius:12px;margin:0 0 10px;white-space:pre-wrap;word-wrap:break-word}'
    + '#tvx-chat .b{background:#fff;border:1px solid #E5E7EB;border-top-left-radius:4px}#tvx-chat .u{background:#4F46E5;color:#fff;margin-left:auto;border-top-right-radius:4px}'
    + '#tvx-chat .l{display:flex;flex-wrap:wrap;gap:6px;margin:-4px 0 10px}'
    + '#tvx-chat .l a,#tvx-chat .c{font:inherit;font-size:12.5px;padding:5px 10px;border-radius:999px;border:1px solid #C7D2FE;background:#EEF2FF;color:#3730A3;text-decoration:none;cursor:pointer}'
    + '#tvx-chat .l a:hover,#tvx-chat .c:hover{background:#E0E7FF}'
    + '#tvx-chat .wl{margin:-4px 0 10px;padding:10px;border:1px solid #E5E7EB;border-radius:12px;background:#fff}#tvx-chat .wl input{width:100%;padding:8px 10px;border:1px solid #D1D5DB;border-radius:8px;font:inherit;margin:6px 0}'
    + '#tvx-chat .wl button{font:inherit;font-weight:600;background:#4F46E5;color:#fff;border:0;border-radius:8px;padding:8px 12px;cursor:pointer}#tvx-chat .wl small{display:block;color:#6B7280;font-size:11.5px;margin-top:6px}'
    + '#tvx-chat form.f{display:flex;gap:8px;padding:10px;border-top:1px solid #E5E7EB;background:#fff}#tvx-chat form.f input{flex:1;padding:9px 12px;border:1px solid #D1D5DB;border-radius:10px;font:inherit}'
    + '#tvx-chat form.f button{font:inherit;font-weight:600;background:#4F46E5;color:#fff;border:0;border-radius:10px;padding:0 14px;cursor:pointer}'
    + '#tvx-chat .n{padding:6px 12px 0;background:#fff;color:#6B7280;font-size:11.5px}'
    + '@media (max-width:520px){#tvx-chat{right:8px;left:8px;width:auto;bottom:80px;height:calc(100vh - 100px);max-width:none}#tvx-chat-btn{right:14px;bottom:14px}}';

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function build() {
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var btn = el('button'); btn.id = 'tvx-chat-btn'; btn.type = 'button';
    btn.setAttribute('aria-label', 'Open chat assistant'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'tvx-chat');
    btn.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
    var box = el('div'); box.id = 'tvx-chat'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Testovex assistant');
    var h = el('div', 'h'), ht = el('div');
    ht.appendChild(el('b', null, 'Testovex assistant')); ht.appendChild(el('span', null, 'Quick answers about the product'));
    var x = el('button', 'x', '\u00d7'); x.type = 'button'; x.setAttribute('aria-label', 'Close chat'); h.appendChild(ht); h.appendChild(x);
    var log = el('div', 'log'); log.setAttribute('role', 'log'); log.setAttribute('aria-live', 'polite');
    var note = el('div', 'n', 'Automated answers from this website. Your messages stay in your browser. Please do not share passwords or secrets.');
    var form = el('form', 'f'), inp = el('input');
    inp.type = 'text'; inp.placeholder = 'Ask a question'; inp.setAttribute('aria-label', 'Your question'); inp.maxLength = 300; inp.autocomplete = 'off';
    var send = el('button', null, 'Send'); send.type = 'submit'; form.appendChild(inp); form.appendChild(send);
    box.appendChild(h); box.appendChild(log); box.appendChild(note); box.appendChild(form);
    document.body.appendChild(box); document.body.appendChild(btn);

    var lastQ = '', started = false;
    function scroll() { log.scrollTop = log.scrollHeight; }
    function msg(text, who) { var m = el('div', 'm ' + (who === 'u' ? 'u' : 'b'), text); log.appendChild(m); scroll(); return m; }
    function links(list) { var d = el('div', 'l'); list.forEach(function (p) { var a = el('a', null, p[0]); a.href = p[1]; d.appendChild(a); }); log.appendChild(d); scroll(); }
    function chips(list) { var d = el('div', 'l'); list.forEach(function (t) { var b = el('button', 'c', t); b.type = 'button'; b.addEventListener('click', function () { ask(t); }); d.appendChild(b); }); log.appendChild(d); scroll(); }
    function handoff(extra) {
      var d = el('div', 'l'), a = el('a', null, 'Email the team');
      var body = 'Hi Testovex team,\n\n' + (lastQ ? 'My question: ' + lastQ + '\n\n' : '') + 'About me / my team:\n';
      a.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent('Question from testovex.com') + '&body=' + encodeURIComponent(body);
      d.appendChild(a);
      (extra || []).forEach(function (p) { var l = el('a', null, p[0]); l.href = p[1]; d.appendChild(l); });
      log.appendChild(d); scroll();
    }
    function waitlist() {
      var w = el('div', 'wl'), lab = el('label', null, 'Join the beta waitlist');
      lab.setAttribute('for', 'tvx-wl-email'); lab.style.fontWeight = '600';
      var i = el('input'); i.type = 'email'; i.id = 'tvx-wl-email'; i.placeholder = 'you@company.com'; i.autocomplete = 'email';
      var b = el('button', null, 'Join waitlist'); b.type = 'button';
      var s = el('small', null, 'We will use your email only to send your beta invite and product updates. You can unsubscribe at any time.');
      var status = el('div'); status.setAttribute('role', 'status');
      b.addEventListener('click', function () {
        var v = i.value.trim().toLowerCase();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { status.textContent = 'Please enter a valid email address.'; return; }
        b.disabled = true; status.textContent = 'Sending...';
        fetch('https://app.testovex.com/api/waitlist', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: v }) })
          .then(function (r) {
            if (r.status === 409) { status.textContent = 'You are already on the list. Thank you!'; return; }
            if (!r.ok) throw new Error('bad');
            status.textContent = 'You are on the list! We will review it and send your invite soon.'; i.disabled = true;
          })
          .catch(function () { b.disabled = false; status.textContent = 'Sorry, that did not go through. Please try again, or email ' + MAIL + '.'; });
      });
      w.appendChild(lab); w.appendChild(i); w.appendChild(b); w.appendChild(status); w.appendChild(s); log.appendChild(w); scroll();
    }
    function ask(q) {
      q = String(q || '').trim(); if (!q) return;
      lastQ = q.slice(0, 300); msg(q, 'u');
      var nq = norm(q), n = nq.trim().split(' ').length;
      if (n <= 3 && /^ (hi|hello|hey|hola|good morning|good evening) /.test(nq)) { msg('Hello! I can answer questions about what Testovex does, pricing, security and how to get started. What would you like to know?'); chips(CHIPS); return; }
      if (n <= 4 && / (thanks|thank you|thx|ty) /.test(nq)) { msg('You are welcome! Anything else I can help with?'); return; }
      var e = find(q);
      if (!e) {
        msg('I do not have a good answer to that one. I only answer from what is on this website, so I would rather not guess. You can email the team and a person will reply, or try one of these.');
        handoff([['Pricing', '/pricing'], ['FAQ', '/roadmap#faq']]); chips(CHIPS.slice(0, 4)); return;
      }
      msg(e.a); if (e.links) links(e.links); if (e.waitlist) waitlist(); if (e.human) handoff();
    }
    function open() {
      box.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); btn.setAttribute('aria-label', 'Close chat assistant');
      if (!started) { started = true; msg('Hi! I am the Testovex assistant. Ask me about the product, pricing, security or getting started.'); chips(CHIPS); }
      setTimeout(function () { inp.focus(); }, 50);
    }
    function close() { box.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Open chat assistant'); btn.focus(); }
    btn.addEventListener('click', function () { if (box.classList.contains('open')) close(); else open(); });
    x.addEventListener('click', close);
    box.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') close(); });
    form.addEventListener('submit', function (ev) { ev.preventDefault(); var v = inp.value; inp.value = ''; ask(v); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
