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
    { k: ['agent cost', 'ai costs', 'agents add ai', 'ai charges', 'per run', 'per-run', 'token bill', 'token bills', 'llm bill', 'are agents free', 'does ai cost', 'ai usage cost', 'extra cost', 'hidden cost', 'agents cost', 'ai cost', 'token cost', 'tokens', 'llm cost', 'per run cost', 'byok', 'own key', 'api key cost', 'openai', 'anthropic', 'ai bill', 'do agents cost'],
      a: 'Most agents use fixed rules, not an AI model, so they add no AI cost: Failure Triage, Self-Healing, Autofix, Flaky detection, Environment Doctor, Bug Reporter and Release Readiness. Running tests costs no tokens either. Test Author, Ask Your Tests and generating tests from a URL or user story use your own OpenAI or Anthropic key, so your provider bills that usage, not Testovex. Anything an AI drafts waits for a person to approve it, and AI can be switched off for the organisation.', links: [['Agents and cost', '/agents#cost']] },
    { k: ['test author', 'testauthor', 'author agent', 'draft tests', 'tests from jira', 'tests from stories', 'jira stories', 'coverage keeps up'],
      a: 'Test Author is an agent that drafts test cases for you from your Jira stories and from API specs (OpenAPI, Postman, curl), and keeps coverage in step with what is in production. Each test is linked to its story and release, a changed story drafts only the new tests, tests are flagged for review when a story leaves a version, and duplicates are caught. Drafts use your own AI key and land in your Agent Inbox. Nothing counts until a person approves it. It is an optional add-on on Team (+$59/mo) and included from Business.',
      links: [['Agents', '/agents'], ['Pricing', '/pricing']] },
    { k: ['autofix', 'auto fix', 'auto-fix', 'automatic fix'],
      a: 'Autofix goes one step beyond Self-Healing. Switch a project from Suggestion to Autofix mode and Testovex applies the fix for a broken locator, re-runs the test, and keeps the fix only if it passes. If it still fails, the change is undone automatically. You set the mode at org level and can override it per project. Autofix is available on Business and Enterprise.', links: [['Agents', '/agents']] },
    { k: ['self healing', 'self-healing', 'self heal', 'self-heal', 'healing', 'heal a locator', 'broken locator', 'locator fix'],
      a: 'When a locator breaks, Self-Healing looks at the live page, finds the element that best matches, and proposes a replacement with a confidence score. You apply it in one click or undo it just as fast. Nothing changes until you say so. Self-Healing is available on Team and above.', links: [['Agents', '/agents']] },
    { k: ['failure triage', 'triage', 'why did my test fail', 'root cause', 'failure cause', 'failure analysis'],
      a: 'Failure Triage sorts every failed run automatically: a real product bug, a changed element, a timing problem, or an environment issue. You see the likely cause and the next step on the run itself. It is included on every plan.', links: [['Agents', '/agents']] },
    { k: ['bug reporter', 'jira bug', 'jira ticket', 'create jira', 'raise a bug', 'file a bug', 'failed test to jira'],
      a: 'When a failure looks like a real product bug, Bug Reporter drafts the Jira ticket for you: the failing step, the error, and a link to the run with its video and trace. You review and approve before anything is sent. Jira credentials are stored encrypted, per project. Bug Reporter is available on Team and above.', links: [['Agents', '/agents']] },
    { k: ['environment doctor', 'env doctor', 'app is down', 'false failures', 'run anyway', 'pre run check', 'is my app up'],
      a: 'Before a run starts, Environment Doctor checks that your app URL is actually reachable. If the environment is down, you are warned, or the run is blocked, your choice per org or project, instead of getting a wall of false failures. A blocked run is recorded as Cancelled, not Failed, so pass rates stay clean, and you can always choose Run anyway. It is on every plan.', links: [['Agents', '/agents']] },
    { k: ['agent inbox', 'inbox'],
      a: 'The Agent Inbox is one place for everything the agents need a person to look at: locator fixes to approve, tests drafted for review, bug drafts to send, release warnings and coverage flags. A badge in the sidebar shows when something is waiting. It is available on Team and above.', links: [['Agents', '/agents']] },
    { k: ['agents live', 'agent live', 'live pipeline', 'pipeline view', 'no black box'],
      a: 'Agents Live is a pipeline view for every run that shows each agent\'s stage as it happens: triage, healing, autofix, flaky detection and environment check, with a clear status and reason for each step, including when an agent skips. It updates live while agents are working, so there is no black box. Available on Team and above.', links: [['Agents', '/agents']] },
    { k: ['ask your tests', 'ask tests', 'plain english question', 'natural language', 'chat with my tests', 'query my tests'],
      a: 'Ask Your Tests lets you ask questions about your tests in plain English: which tests failed most this week, what has not run in 30 days, what is slow. Answers come only from your own organisation\'s data, across all your projects, using your own AI key, with daily limits per user and org. It is available on Business and Enterprise.', links: [['Agents', '/agents']] },
    { k: ['time saved agent', 'time saved', 'hours saved', 'engineering time', 'measured not guessed'],
      a: 'The Time Saved agent shows the engineering time the agents gave back: every kept Autofix and every applied heal is counted once, so you can show what the automation is worth. It is measured, not guessed, and it is on every plan.', links: [['Agents', '/agents']] },
    { k: ['switch off agents', 'turn off agents', 'disable agents', 'agents off', 'stay in control', 'control the agents', 'agent control', 'opt out of ai', 'optional', 'mandatory', 'can i disable'],
      a: 'You stay in control. Agents can be switched off for the whole organisation with one setting. When off, nothing runs and the agent screens disappear. AI features use your own AI key, your data stays yours, and organisations are strictly separated.', links: [['Agents', '/agents']] },
    { k: ['flaky test', 'flaky test agent', 'flaky test detection', 'quarantine', 'unreliable test'],
      a: 'Flaky Test Detection scores tests that pass and fail on the same code and flags them, so one unreliable test stops blocking every release. You can quarantine them while you fix the cause and keep your pass rate honest. It is on every plan.', links: [['Agents', '/agents']] },
    { k: ['release readiness agent', 'release readiness', 'go no go', 'go/no-go', 'ready to release'],
      a: 'Release Readiness gives a go or no-go for every project: ready, at risk or not ready, based on recent pass rates and whether the latest run passed. The rule is shown on the page, leaders see every project on one list, and at-risk projects land in the Agent Inbox. Available on Team and above.', links: [['Agents', '/agents'], ['For leaders', '/leaders']] },
    // ---- Added after the question sweep: answers taken from the site, or an honest "not published, email us" ----
    { k: ['cancel', 'cancel anytime', 'cancellation', 'refund', 'refunds', 'payment method', 'payment methods', 'credit card', 'pay by card', 'how do i pay', 'how to pay'],
      a: 'Testovex is in beta and free for all beta users with no credit card required, so there is nothing to pay, cancel or refund yet. Planned pricing is on the pricing page. The billing terms (cancellation, refunds, payment methods) are not published yet, so email the team if you need them before you decide.', links: [['Pricing', '/pricing']], human: true },
    { k: ['2fa', 'mfa', 'two factor', 'two-factor', 'captcha', 'otp', 'one time password', 'authenticator', 'verification code'],
      a: 'I do not have information on how tests handle two-factor prompts or CAPTCHAs, and I would rather not guess. Email the team with your login flow and they will tell you honestly whether it fits.', human: true },
    { k: ['schedule', 'scheduled', 'scheduling', 'cron', 'nightly', 'every night', 'every day', 'run automatically', 'automatic runs', 'on a schedule', 'recurring'],
      a: 'You can start runs from any pipeline or terminal with the CLI and API, so a nightly or scheduled job in your CI tool can run Testovex for you. The website does not describe a built-in scheduler, so if that matters to you, email the team.', links: [['Platform', '/platform']], human: true },
    { k: ['pdf', 'download', 'downloads', 'file download', 'download a file', 'download file', 'downloaded file', 'excel file', 'read a file'],
      a: 'I do not have information on testing file downloads such as PDFs, and I would rather not guess. The site does list file uploads among the supported interactions. Email the team with what you need to check and they will confirm.', human: true },
    { k: ['status page', 'uptime', 'downtime', 'outage', 'availability', 'is it down'],
      a: 'The website does not list a public status page or uptime figures. Enterprise includes an SLA, and Business has priority support. For anything specific, email the team.', human: true },
    { k: ['how many users do you have', 'how many users have you got', 'how many people use it', 'are users using', 'are people using', 'anyone using', 'anybody using', 'is anyone using', 'is it used', 'being used', 'used by', 'active users', 'how many users use', 'how many people use', 'user base', 'adoption', 'traction', 'real users', 'in production', 'live customers', 'is it live', 'customers', 'customer list', 'case study', 'case studies', 'testimonial', 'testimonials', 'references', 'who uses', 'who uses it', 'your clients', 'your customers', 'who are your clients', 'logos', 'how many customers'],
      a: 'Testovex is in its first-phase beta. The home page shows how many people have joined the waitlist and how many beta spots are left. The website does not list customer names or case studies, and I would rather not guess beyond that. If you want to know how others use it, or to talk about a pilot, email the team.', links: [['Home page', '/']], waitlist: true, human: true },
    { k: ['docker', 'kubernetes', 'k8s', 'container', 'containers', 'helm', 'docker image'],
      a: 'To run tests inside your own network, Private Runners make outbound HTTPS connections only, with no inbound ports and no VPN. The website does not go into how runners are packaged or deployed, so if you need container or Kubernetes details, email the team.', links: [['Private Runners', '/platform']], human: true },
    { k: ['open source', 'open-source', 'opensource', 'source code', 'license', 'licence', 'licensing', 'licensed'],
      a: 'Testovex is a managed cloud product with paid plans planned (free during the beta). The website does not describe it as open source. For licensing questions, email the team.', links: [['Pricing', '/pricing']], human: true },
    { k: ['language', 'languages', 'which language', 'what language', 'programming language', 'typescript', 'javascript', 'python', 'java', 'c#'],
      a: 'You do not need a programming language. Tests are built with the Chrome recorder or the visual builder as readable keyword steps, and they run on Playwright underneath. Quick Scan needs no code either.', links: [['Platform', '/platform']] },
    { k: ['generated code', 'generate code', 'see the code', 'export code', 'export to playwright', 'playwright script', 'export tests', 'export test', 'download tests', 'code export', 'view source'],
      a: 'Tests in Testovex are keyword steps that run on Playwright. The website does not describe exporting them as code, so I would rather not promise it. If you need that, email the team. Reports and audit logs can be exported.', human: true },
    { k: ['import from selenium', 'import selenium', 'import tests from selenium', 'import from cypress', 'import from playwright', 'existing tests', 'existing scripts', 'existing test suite', 'convert tests', 'convert my tests', 'migrate my tests', 'migrate tests', 'move my tests'],
      a: 'I do not have a migration or import path from Selenium, Cypress or other tools to share. Testovex runs on Playwright under the hood and you build tests with the recorder or builder. Email the team about your existing suite and they will tell you honestly how it fits.', human: true },
    { k: ['terms', 'terms of use', 'terms of service', 'tos', 'legal', 'ownership', 'who owns', 'own the tests', 'intellectual property'],
      a: 'The terms of use and the privacy policy are on the site. The website does not spell out anything beyond those, so for questions on ownership or legal terms, read them or email the team.', links: [['Terms of use', '/terms-of-use'], ['Privacy policy', '/privacy-policy']], human: true },
    { k: ['cookie', 'cookies', 'cookie policy', 'cookie banner', 'cookie settings', 'google analytics', 'tracking'],
      a: 'Google Analytics on the website is switched off until you accept it in the cookie banner. If you reject it, no analytics cookie is set. Your choice is stored in a first-party cookie for 180 days, and you can change it any time with the Cookie settings link. Details are in the privacy policy.', links: [['Privacy policy', '/privacy-policy']] },
    { k: ['delete my account', 'delete account', 'close my account', 'close account', 'remove my account', 'remove my data', 'erase my data'],
      a: 'For account or data deletion, please email the team so they can handle it properly. The privacy policy explains how your data is handled.', links: [['Privacy policy', '/privacy-policy']], human: true },
    { k: ['create account', 'create an account', 'make an account', 'register', 'open an account', 'log in', 'sign in', 'signin', 'forgot password', 'reset password', 'my account', 'cant log in', 'cannot log in', 'login problem'],
      a: 'If you already have access, you can sign in from the Log in button at the top of the site. If you do not have an account yet, join the beta waitlist and we will send your invite. For sign-in trouble, email the team.', links: [['Log in', 'https://app.testovex.com/login']], waitlist: true, human: true },
    { k: ['contact support', 'reach support', 'support email', 'support team', 'get support', 'help desk', 'need help', 'support response', 'response time', 'reply time', 'how fast do you reply', 'how quickly'],
      a: 'Support is community on Starter, email on Team, priority on Business, and a dedicated success manager with an SLA on Enterprise. The website does not publish exact response times. During the beta you can email ' + MAIL + ' and a person will reply.', human: true },
    { k: ['react', 'angular', 'vue', 'svelte', 'next js', 'nextjs', 'single page', 'single page application', 'spa', 'framework', 'frameworks', 'web components', 'javascript framework'],
      a: 'Testovex tests your app through a real browser, the way a user would use it, so it does not matter which framework the app is built with. Single-page apps, iframes and shadow DOM are supported.', links: [['Coverage', '/coverage']] },
    { k: ['how does it work', 'how it works', 'how does testovex work', 'how does this work', 'what is testovex', 'what does testovex do', 'what is this', 'about testovex', 'overview', 'what do you do', 'platform', 'product'],
      a: 'Testovex is an enterprise test automation platform that puts UI, API, accessibility, performance and visual checks in one no-code test. You record, generate or build tests, run them on real browsers (Playwright under the hood), and get video, screenshots and traces on every failure. A team of agents helps across the loop, from drafting tests to explaining failures, suggesting fixes and the release go/no-go.',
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
    { k: ['private runner', 'internal app', 'internal', 'internally', 'private network', 'our network', 'inside our network', 'intranet', 'vpn', 'firewall', 'localhost', 'staging', 'behind', 'reachable', 'public internet', 'on premise', 'on-prem', 'own network'],
      a: 'By default runs execute on Testovex cloud servers, which reach your app over the public internet, so a public staging URL works out of the box. The Chrome recorder runs in your browser, so you can record on internal, VPN-only or localhost apps. For apps the internet cannot reach, Private Runners are a small container you run inside your own network. It connects out to Testovex over HTTPS only: no inbound ports and no VPN. Private Runners are in beta, by invitation, for Team, Business and Enterprise.',
      links: [['Platform', '/platform'], ['FAQ', '/roadmap#faq']] },
    { k: ['security', 'secure', 'safe', 'data', 'privacy', 'encrypt', 'credentials', 'secrets', 'tls', 'isolation', 'isolated', 'tenant'],
      a: 'Every organisation is fully isolated, with role-based access control. Sensitive values live in locked org-level variables that never appear in test steps or logs, run artifacts (video, screenshots, traces) are scoped to your org, and traffic is encrypted in transit over TLS. Enterprise adds a security review and a self-hosted option.',
      links: [['Privacy policy', '/privacy-policy'], ['FAQ', '/roadmap#faq']] },
    { k: ['pen test report', 'pentest report', 'penetration test report', 'security report', 'soc 2', 'soc2', 'iso', 'certification', 'certified', 'compliance', 'gdpr', 'hipaa', 'questionnaire', 'audit report'],
      a: 'Testovex is built to enterprise security practices: tenant isolation, role-based access, audit logging and encryption in transit. We do not hold formal certifications yet. SOC 2 is on the roadmap as we graduate from beta. We will share our current security documentation and complete your vendor questionnaire on request.', human: true },
    { k: ['sso', 'saml', 'single sign', 'okta', 'azure ad', 'identity provider', 'scim'],
      a: 'SSO / SAML is on the roadmap for the Enterprise plan, so access can be governed by your identity provider. Today every plan has role-based access control (owner, admin, editor, viewer).', human: true },
    { k: ['self host', 'self-host', 'selfhosted', 'own environment', 'own server', 'region', 'residency', 'vpc', 'on premises'],
      a: 'Enterprise includes a self-hosted deployment option for teams with data-residency, network-isolation or VPC needs. Everyone else uses the fully managed cloud service, and your data stays isolated to your organisation either way.', human: true },
    { k: ['code', 'coding', 'programming', 'no code', 'no-code', 'script', 'scripting', 'developer', 'non technical', 'manual tester'],
      a: 'No coding is needed. Analysts build tests by clicking through the app with the Chrome recorder, or step by step in the visual builder (80+ step types). Loops, if/else, reusable components, variables and hover or iframe handling are all no-code. Playwright runs it under the hood.', links: [['Platform', '/platform']] },
    { k: ['how long', 'first test', 'get started', 'getting started', 'onboarding', 'set up', 'how do i start'],
      a: 'Minutes. Install the Chrome recorder, click through a flow, and run it. Most teams have a real regression suite running on day one, and beta founders get a free founder-led onboarding session.', links: [['How it works', '/#how-it-works']], waitlist: true },
    { k: ['record', 'recorder', 'extension', 'chrome extension', 'recording'],
      a: 'The Chrome recorder captures your clicks, form fills and navigation as a readable, runnable test. For every element it saves 9 locator strategies (test ID, ARIA role, label, placeholder, alt text, title, visible text, CSS, XPath), so tests are stable from the first run.', links: [['Platform', '/platform']] },
    { k: ['ui change', 'ui changes', 'locator', 'locators', 'flaky', 'brittle', 'maintenance', 'self heal', 'self-heal', 'healing', 'break', 'breaks', 'autofix', 'auto fix'],
      a: 'The smart locator engine tries up to 9 strategies per element, so most tests survive UI changes. When a locator does break, Self-Healing looks at the live page and proposes a replacement with a confidence score, and you apply or undo it in one click. In Autofix mode, Testovex applies the fix, re-runs the test, and keeps it only if it passes. Fix a reusable component once and every test inherits it.',
      links: [['Agents', '/agents']] },
    { k: ['azure devops', 'azure pipelines', 'circleci', 'teamcity', 'travis', 'argo', 'cli tool', 'command line', 'terminal', 'testovex run', 'github action', 'ci', 'cd', 'ci/cd', 'pipeline', 'jenkins', 'github actions', 'gitlab', 'bitbucket', 'cli', 'junit', 'api token'],
      a: 'Yes. Trigger runs from any pipeline or terminal with the CLI and API. testovex run --wait exits with code 1 on failure, so it works as a quality gate. The CLI writes JUnit XML so results appear in your CI tool, and organisation CI tokens let pipelines run without a personal login. It works with GitHub Actions, Jenkins, GitLab CI and Bitbucket Pipelines.',
      links: [['Platform', '/platform']] },
    { k: ['browser', 'browsers', 'chrome', 'firefox', 'safari', 'webkit', 'chromium', 'edge', 'cross browser', 'mobile', 'ios', 'android'],
      a: 'Tests run on real Chromium (Chrome), Firefox and WebKit (Safari). Mobile automation for iOS and Android is on the roadmap.', links: [['Roadmap', '/roadmap']] },
    { k: ['api', 'api testing', 'rest', 'postman', 'openapi', 'swagger', 'curl', 'graphql', 'api test', 'api tests'],
      a: 'API Testing lets you paste a curl command, import a Postman collection, or upload an OpenAPI / Swagger file (3.x or 2.0, JSON or YAML). Testovex drafts the tests and assertions, including negative cases from your schema, and you review them before saving. API and web steps can sit in the same test. REST is live in beta, and GraphQL is next on the roadmap.',
      links: [['Coverage', '/coverage']] },
    { k: ['defect', 'bug', 'found a bug', 'report a bug', 'jira ticket', 'ticket'],
      a: 'When a test fails, Failure Triage sorts the failure (a real product bug, a changed element, a timing problem, or an environment issue) and shows the likely cause and next step on the run. On Team and above, the Bug Reporter agent drafts the Jira ticket from the failed run and you approve it before it is sent.', links: [['Agents', '/agents']] },
    { k: ['in one test', 'single test', 'one test case', 'same test', 'combine', 'combined', 'mix ui and api', 'together', 'type of testing', 'testing type', 'kind of testing', 'kind of test', 'type of test', 'what can you test', 'what do you test', 'what testing', 'which test', 'what tests', 'testing support', 'what can i test', 'five in one', '5-in-1', '5 in 1', 'types supported', 'functional testing', 'non functional', 'end to end', 'e2e', 'regression', 'smoke test', 'sanity'],
      a: 'One test case can cover 5 kinds of checks in a single run and a single report: UI (browser journeys), API (REST requests with status, body and JSON-path assertions), accessibility (automated axe-core checks), performance (page load, paint, size and request budgets) and visual regression (screenshots against an approved baseline). That replaces what usually takes five separate tools. You can use them for end-to-end, regression and smoke suites, all with no code.',
      links: [['Coverage', '/coverage'], ['Platform', '/platform']] },
    { k: ['how do i create test', 'how to create test', 'create test', 'build test', 'write test', 'author test', 'make test', 'ways to create', 'generate test', 'test creation', 'create a test', 'get tests', 'import test', 'start from'],
      a: 'You can create tests five ways, with no code: record them in Chrome, build them step by step in the visual builder (80+ step types), generate them from a live page URL (Quick Scan is instant and rule-based; AI Generate uses your own AI key), generate them from a requirement or user story before the app exists (Blueprint), or import from a curl command, a Postman collection or an OpenAPI / Swagger file. Every generated test is a draft you review and approve.',
      links: [['Coverage', '/coverage'], ['Platform', '/platform']] },
    { k: ['blueprint', 'shift left', 'shift-left', 'user story', 'acceptance criteria', 'requirement', 'before the app', 'test before build', 'before build'],
      a: 'Blueprint lets you generate test cases from a requirement (a user story or acceptance criteria) before the app is built. When the feature ships, one click binds every test to the live app and flags anything the build is missing. It uses your own AI key.', links: [['Coverage', '/coverage']] },
    { k: ['quick scan', 'from url', 'from a url', 'generate from page', 'generate from url', 'scan a page', 'paste a url'],
      a: 'Paste a live page URL and get a working test suite in minutes. Quick Scan reads the page and drafts tests instantly and is rule-based, with no AI key needed. AI Generate uses your own AI provider key for happy-path, negative and validation tests with wider coverage. You review every draft before saving.', links: [['Coverage', '/coverage']] },
    { k: ['selenium', 'cypress', 'playwright', 'puppeteer', 'testcafe', 'katalon', 'tricentis', 'compare', 'competitor', 'alternative', 'migrate', 'migration', 'switch from', 'versus', 'vs'],
      a: 'Testovex runs on Playwright under the hood, so you get its speed and browser coverage without writing scripts. The smart locator engine (9 strategies per element) helps tests survive UI changes that break hand-written scripts. I do not have a migration or feature-by-feature comparison to share here. Email the team if you are moving from another tool and we will tell you honestly how it fits.', links: [['Platform', '/platform']], human: true },
    { k: ['integration', 'integrate with', 'works with', 'compatible', 'tools you support', 'connectors'],
      a: 'Testovex works with the tools in your delivery flow: GitHub Actions, Jenkins, GitLab CI and Bitbucket Pipelines through the CLI and API (with JUnit reports), Jira (Bug Reporter drafts tickets, Test Author drafts tests from stories), and Slack, Microsoft Teams or any signed JSON webhook for run alerts. Grafana and Splunk export are on the roadmap.', links: [['Platform', '/platform'], ['Roadmap', '/roadmap']] },
    { k: ['variable', 'environment', 'environments', 'profile', 'execution profile', 'staging and production', 'dev and prod', 'credentials', 'password', 'locked variable', 'api key storage', 'secret'],
      a: 'Variables resolve in 4 layers: organisation, project, suite or test, and runtime. Owners can lock org-level credentials so no test author can read or override them, and locked values never appear in test steps or logs. Execution profiles switch environments (for example staging and production) at run time.', links: [['Platform', '/platform']] },
    { k: ['parallel', 'speed', 'fast', 'faster', 'how many runs', 'run at once', 'queue', 'scale', 'scalable', 'large suite', 'performance of tests'],
      a: 'Tests run in parallel on real browsers. Concurrent runs are 2 on Starter, 5 on Team, 15 on Business, and 30 or more on Enterprise, and you can add 5 extra concurrent runs for +$79/mo. Runs go through an async queue, so the API never blocks.', links: [['Pricing', '/pricing']] },
    { k: ['flaky', 'flakiness', 'unreliable', 'quarantine', 'intermittent', 'random failure'],
      a: 'The Flaky Test agent flags unreliable tests and can quarantine them so they stop blocking releases. It is available on every plan. Failure Triage also tells you whether a failure is a real bug, a changed element, a timing problem or an environment issue.', links: [['Agents', '/agents']] },
    { k: ['release readiness', 'go no go', 'go/no-go', 'ready to release', 'ship', 'release decision', 'quality gate'],
      a: 'The Release Readiness agent gives a go or no-go for every project: green when ready, amber when the pass rate is 50 to 79% or the latest finished run failed, and red when there is no finished run or the pass rate is under 50%. You can also use runs as quality gates in CI, so defects are caught before production. Release Readiness is on Team and above.', links: [['For leaders', '/leaders'], ['Agents', '/agents']] },
    { k: ['time saved', 'save time', 'saves time', 'hours', 'productivity', 'effort', 'efficiency', 'reclaim', 'cost saving', 'save money', 'benefit', 'benefits', 'why testovex', 'why use'],
      a: 'The biggest cost for QA teams is maintaining brittle tests, debugging failures and manual regression. Testovex targets that: no-code authoring (tests built 3 to 5 times faster), tests that survive UI changes, failures explained automatically, and a Time Saved agent that measures the hours the agents give back. The ROI estimator on the pricing page lets you plug in your own team size and cost. Its figures are illustrative, not a guarantee.', links: [['ROI estimator', '/pricing'], ['For leaders', '/leaders']] },
    { k: ['who is it for', 'who should use', 'target', 'acoe', 'qa team', 'qa engineer', 'small team', 'startup', 'use case', 'use cases', 'industries'],
      a: 'Testovex is built for QA teams and ACOE (automation centre of excellence) teams that want one governed platform: QA analysts who build tests without code, engineers who plug runs into CI, and leaders who want visibility. Starter suits one app and a small team (up to 5 people), Team suits daily QA (up to 20), Business suits many teams on one platform (up to 75), and Enterprise suits security and compliance needs.', links: [['Pricing', '/pricing']] },
    { k: ['install', 'install anything', 'need to install', 'download', 'installation', 'cloud or', 'hosted', 'saas', 'managed', 'database', 'infrastructure', 'servers'],
      a: 'Testovex is a fully managed cloud service, so there is no infrastructure to set up. The only install is the Chrome recorder extension for recording tests. Enterprise can also use a self-hosted option. If you do self-host, an embedded database is included, so you do not need Postgres or MySQL.', links: [['Platform', '/platform']] },
    { k: ['limit', 'limits', 'how many tests', 'how many projects', 'how many users', 'max', 'maximum', 'capacity', 'quota'],
      a: 'Limits grow by plan. Tests per project: 50 (Starter), 350 (Team), 1,000 (Business), unlimited (Enterprise). Projects: 3, 10, 30, unlimited. Users: 5, 20, 75, unlimited. Runs per day: 50, 250, 1,000, custom. Visual baselines per project: 25, 150, 500, unlimited.', links: [['Compare every limit', '/pricing']] },
    { k: ['startup discount', 'student discount', 'nonprofit', 'non profit', 'non-profit', 'education', 'academic', 'volume discount', 'discount for startups', 'discount', 'founder', 'founders', 'early bird', 'offer', 'promotion', 'annual', 'yearly', 'monthly', 'six month', '6 month'],
      a: 'Beta founders who join during the beta lock in 40% off any paid plan for their first year, plus free founder-led onboarding. Separately, 6-month billing is 10% off and annual billing is 17% off the planned prices.', links: [['Pricing', '/pricing']], waitlist: true },
    { k: ['reusable step', 'shared step', 'login flow', 'common steps', 'dry', 'repeat steps'],
      a: 'Reusable components let you package shared logic once (a login flow, navigation, common assertions) and call it from any test. Change it once and every test using it updates. An org component library adds admin review and approval, with a diff and a count of the tests each new version affects.', links: [['Platform', '/platform']] },
    { k: ['control flow', 'loop', 'loops', 'if else', 'conditional', 'condition', 'foreach', 'repeat'],
      a: 'The control flow engine supports while loops, forEach, repeat and if/else with break and continue, all built visually with no code in the test builder.', links: [['Platform', '/platform']] },
    { k: ['canvas', 'iframe', 'shadow dom', 'hover', 'drag', 'drop', 'file upload', 'alert', 'dialog', 'popup', 'tab', 'new window'],
      a: 'The recorder and builder handle hover, iframes, shadow DOM, alerts and dialogs, canvas actions and more, as readable keyword steps. There are 80+ step types across 15 categories. If you have a specific scenario in mind, email the team and we will confirm.', links: [['Platform', '/platform']], human: true },
    { k: ['where is my data', 'where is my data stored', 'where is the data', 'where do you store', 'data stored', 'store my data', 'data retention', 'retain', 'how long keep', 'delete my data', 'backup', 'gdpr request', 'where is data stored', 'data location'],
      a: 'Run artifacts (video, screenshots, traces) are scoped to your organisation, and analytics and audit history are kept for 7 days on Starter, 30 on Team, 90 on Business and 1 year or more on Enterprise. For specifics on retention, deletion or where data is stored, please check the privacy policy or email the team.', links: [['Privacy policy', '/privacy-policy']], human: true },
    { k: ['test run', 'run', 'running', 'execute', 'execution', 'how do i run', 'run test', 'run history', 'run result', 'result', 'run a test', 'start a run', 'trigger'],
      a: 'A test run executes your tests on real browsers (Chromium, Firefox or WebKit) in the Testovex cloud, or inside your own network with Private Runners. You can start a run from the platform, or from your pipeline or terminal with the CLI and API (testovex run --wait). Every run records a video, a screenshot at the failing step, step timings and a full Playwright trace, and the results page shows each step as pass or fail. Failure Triage then explains any failure, and you can re-run with exactly the same data. Daily run limits are 50 (Starter), 250 (Team), 1,000 (Business) and custom (Enterprise).',
      links: [['Platform', '/platform'], ['Pricing', '/pricing']] },
    { k: ['load test', 'load testing', 'stress test', 'stress testing', 'jmeter', 'k6', 'gatling', 'concurrent users', 'virtual users', 'scalability test'],
      a: 'Testovex does not do load or stress testing with virtual users. Its performance checks are page-level budgets inside a normal test: page load time, first and largest paint, transfer size and request count, with the measured value shown next to each budget. If you need load testing, a dedicated tool is the right fit, and you can run Testovex alongside it.', links: [['Platform', '/platform']], human: true },
    { k: ['pen test', 'pen testing', 'security testing', 'penetration', 'pentest', 'vulnerability', 'vulnerabilities', 'owasp', 'security scan', 'sast', 'dast'],
      a: 'Testovex is a functional test automation platform. It does not offer security scanning or penetration testing. For data protection and how we handle security, ask about security or email the team.', human: true },
    { k: ['manual test', 'manual testing', 'test management', 'test plan', 'test plans', 'testrail', 'zephyr', 'test case management'],
      a: 'Testovex focuses on automated tests: you record or build tests with no code and run them on real browsers. Suites group tests, version history and milestones track every change, and the dashboards show results. It is not a manual test-case management tool, but it replaces the manual regression effort with automation.', links: [['Platform', '/platform']] },
    { k: ['best feature', 'top feature', 'key feature', 'main feature', 'feature', 'highlight', 'standout', 'stand out', 'unique', 'different', 'difference', 'usp', 'strength', 'why choose', 'what makes', 'special', 'advantage', 'capability', 'what do i get', 'what is included', 'whats included', 'whats in it', 'what else'],
      a: 'The features people value most:\n\n1. 5-in-1 test cases: UI, API, accessibility, performance and visual checks in one test, one run and one report.\n2. No-code recorder and smart locators: record in Chrome, with 9 locator strategies per element so tests survive UI changes.\n3. 12 agents: Failure Triage explains each failure, Self-Healing and Autofix repair broken locators, and Release Readiness gives a go or no-go.\n4. Run diagnostics: video, failure screenshots and a full Playwright trace on every run.\n5. Private Runners: test apps inside your own network with outbound HTTPS only.\n6. CI/CD ready: CLI and API with JUnit reports and organisation CI tokens.\n7. Governance and dashboards for leaders: roles, audit log, shared component library and release readiness.\n\nTell me which one you want to hear more about.',
      links: [['Platform', '/platform'], ['Agents', '/agents'], ['Coverage', '/coverage']] },
    { k: ['agent', 'what are the agents', 'list of agents', 'which agents', 'all agents', '12 agents', 'ai agents', 'automation agents', 'ai'],
      a: 'There are 12 agents covering the loop from drafting tests to the release go/no-go, including Test Author, Environment Doctor, Failure Triage, Self-Healing, Autofix, Flaky Test detection, Bug Reporter (Jira), Release Readiness, Agent Inbox and Ask Your Tests. Most are rule-based and predictable. Test Author, Ask Your Tests and the plain-English failure summaries use your own AI key, and nothing counts until a person approves it.',
      links: [['Agents', '/agents']] },
    { k: ['ai model', 'ai models', 'which model', 'what model', 'which ai', 'what ai', 'model do you use', 'ai key', 'api key', 'openai', 'anthropic', 'claude', 'llm', 'ai cost', 'generate from url', 'ai generate'],
      a: 'AI features use your own AI provider key, so usage is billed by your provider, not Testovex. Generating tests from a URL with Quick Scan is rule-based and needs no AI key. Nothing is created as a real test until a person approves it.', links: [['Coverage', '/coverage']] },
    { k: ['test data', 'dataset', 'csv', 'excel', 'data driven', 'data-driven', 'generate data', 'random data'],
      a: 'Run one test against many data sets: upload a CSV, Excel or JSON file, or let Testovex generate fresh emails, names, passwords and dates on every run. Results are grouped per row, secret columns are masked, and you can re-run with exactly the same data to reproduce a failure.', links: [['Platform', '/platform']] },
    { k: ['lighthouse', 'core web vitals', 'web vitals', 'page speed', 'page load', 'accessibility', 'a11y', 'wcag', 'performance', 'visual', 'visual regression', 'screenshot comparison', 'quality checks', 'axe'],
      a: 'Quality checks are built into the same builder and run report: accessibility (automated axe-core checks), performance budgets (load, paint, size, requests) and visual regression against approved baselines. They are free during the beta. Automated accessibility checks find many common issues but not all, so they complement a manual review and are not a compliance certificate.', links: [['Platform', '/platform']] },
    { k: ['leader', 'for leader', 'leadership', 'project manager', 'qa manager', 'engineering manager', 'visibility', 'executive scorecard', 'release readiness dashboard', 'org dashboard'],
      a: 'For leaders and project managers, Testovex gives answers without the spreadsheet. The org dashboards show an executive scorecard (pass rate, activity and top risks compared with the previous period), release readiness for every project (ready, at risk or not ready), the most common causes behind failures, how fast failures get fixed, and the estimated manual hours automation avoids. Governance features include role-based access, an audit log, a shared component library with admin approval, and locked organisation standards. Dashboards are available to org owners and admins.',
      links: [['For leaders', '/leaders'], ['Try the dashboards', '/leaders#org-demo'], ['Pricing and ROI', '/pricing']] },
    { k: ['report', 'reports', 'analytics', 'dashboard', 'dashboards', 'leaders', 'managers', 'scorecard', 'roi', 'return on investment', 'audit log', 'audit'],
      a: 'Built-in analytics cover 7, 14, 30 and 90-day windows: pass rate trends, failure analysis, run volume and per-project health. Org dashboards give leaders a scorecard, release readiness, failure causes and estimated manual hours avoided. Audit log history is 7 days on Starter, 30 on Team, 90 on Business and 1 year or more on Enterprise.',
      links: [['For leaders', '/leaders'], ['Pricing and ROI', '/pricing']] },
    { k: ['video', 'trace', 'diagnostic', 'diagnostics', 'debug', 'why did it fail', 'failure', 'failures', 'screenshots'],
      a: 'Every run is recorded automatically: video, a screenshot at the exact step that failed, step timings and a full Playwright trace you can open in the Trace Viewer. Failure Triage then sorts each failure (product bug, changed element, timing, or environment) and suggests the next step.', links: [['Platform', '/platform']] },
    { k: ['multiple people', 'edit a test', 'edit together', 'co edit', 'same time', 'simultaneous', 'concurrent editing', 'component', 'components', 'reusable', 'version history', 'rollback', 'milestone', 'milestones', 'conflict', 'team collaboration', 'roles', 'permissions', 'rbac'],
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

  // Different words people use for the same idea. Both the question and the keywords are mapped through this list.
  var SYN = {
    u: 'you', ur: 'your', r: 'are', y: 'why', wat: 'what', wht: 'what', hw: 'how', abt: 'about', plz: 'please', pls: 'please', cn: 'can', dis: 'this', wanna: 'want', gonna: 'going', ok: 'okay', k: 'okay',
    management: 'leader', manager: 'leader', executive: 'leader', exec: 'leader', director: 'leader', cto: 'leader', cio: 'leader', ceo: 'leader', vp: 'leader',
    head: 'leader', stakeholder: 'leader', boss: 'leader', lead: 'leader', leadership: 'leader',
    pricing: 'price', prices: 'price', fee: 'price', charge: 'price', rate: 'price', expensive: 'price', cheap: 'price', budget: 'price', quote: 'price', costs: 'cost', afford: 'price',
    package: 'plan', tier: 'plan', licence: 'plan', license: 'plan', subscription: 'plan',
    safety: 'security', secure: 'security', safe: 'security', protected: 'security', protect: 'security', confidential: 'security', privacy: 'security',
    begin: 'start', onboard: 'start', onboarding: 'start', setup: 'start', kickoff: 'start',
    automate: 'automation', automated: 'automation', automating: 'automation',
    tool: 'platform', software: 'platform', product: 'platform', app: 'application',
    developer: 'engineer', programmer: 'engineer', coder: 'engineer', tester: 'qa', testers: 'qa',
    integrate: 'integration', integrates: 'integration', connect: 'integration', plugin: 'integration', plug: 'integration',
    bug: 'defect', bugs: 'defect', issue: 'defect', issues: 'defect', error: 'defect', errors: 'defect',
    gratis: 'free', complimentary: 'free', trial: 'free', walkthrough: 'demo',
    report: 'dashboard', reporting: 'dashboard', metric: 'dashboard', kpi: 'dashboard', insight: 'dashboard', visibility: 'dashboard', governance: 'dashboard',
    email: 'contact', mail: 'contact', phone: 'contact', talk: 'contact', speak: 'contact', reach: 'contact',
    oncall: 'support', helpdesk: 'support', assist: 'support', assistance: 'support'
  };
  function stem(w) { return (w.length > 3 && /s$/.test(w) && !/(ss|us)$/.test(w)) ? w.slice(0, -1) : w; }
  function canon(w) { w = stem(w); return Object.prototype.hasOwnProperty.call(SYN, w) ? SYN[w] : w; }
  function norm(s) { return ' ' + String(s).toLowerCase().replace(/[^a-z0-9/+. -]+/g, ' ').replace(/\s+/g, ' ').trim().split(' ').map(canon).join(' ') + ' '; }
  // Edit distance, used to forgive small typos in longer words (e.g. "securty", "pricng").
  function near(a, b) {
    if (a === b) return true;
    var la = a.length, lb = b.length; if (la < 5 || lb < 5 || Math.abs(la - lb) > 1) return false;
    var max = la >= 9 ? 2 : 1, prev = [], cur, i, j;
    for (j = 0; j <= lb; j++) prev[j] = j;
    for (i = 1; i <= la; i++) {
      cur = [i];
      for (j = 1; j <= lb; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
      prev = cur;
    }
    return prev[lb] <= max;
  }
  function score(q, e) {
    var nq = norm(q), s = 0, words = nq.trim().split(' '), raw = String(q).toLowerCase().replace(/[^a-z0-9/+. -]+/g, ' ').split(/\s+/).map(stem);
    var seen = {};
    for (var i = 0; i < e.k.length; i++) {
      var kw = e.k[i], nk = norm(kw);
      if (seen[nk]) continue; seen[nk] = 1;
      if (nq.indexOf(nk) !== -1) { s += 2 + nk.trim().split(' ').length; continue; }
      var kws = nk.trim().split(' ');
      if (kws.length === 1 && kws[0].length >= 5) {
        for (var w = 0; w < words.length; w++) { if (!STOP[words[w]] && near(words[w], kws[0])) { s += 2; break; } }
      }
      if (kw.indexOf(' ') === -1 && kw.length >= 5) {
        for (var r = 0; r < raw.length; r++) { if (!STOP[raw[r]] && near(raw[r], stem(kw))) { s += 2; break; } }
      }
    }
    return s;
  }
  function find(q) {
    var best = null, bs = 0;
    for (var i = 0; i < KB.length; i++) { var sc = score(q, KB[i]); if (sc > bs) { bs = sc; best = KB[i]; } }
    return bs >= 2 ? best : null;
  }


  // Topic shortcuts shown as buttons. [label, question the button asks]
  var TOPICS = [['Pricing', 'How much does it cost?'], ['Types of testing', 'What types of testing do you support?'], ['Create tests', 'How do I create tests?'], ['Security', 'Is my data secure?'],
    ['Internal apps', 'Can you test internal apps?'], ['CI/CD', 'Does it work with CI/CD?'], ['Agents', 'What are the agents?'], ['For leaders', 'What is for leaders?'],
    ['Test runs', 'How do test runs work?'], ['Join the beta', 'How do I join the beta?'], ['Integrations', 'What do you integrate with?'], ['Roadmap', 'What is on the roadmap?'], ['Find my plan', 'Which plan is right for me?']];

  // Questions about the bot itself and small talk. Each: regex tested on the normalised question, reply, and whether to show the topic menu.
  var META = [
    { re: / (what|how) (you|can you|could you|do you) (help|do|offer|assist)| what (can|could) i ask| (can|could) you help| help me| what (do|can) you (know|answer)| your (capabilit|feature|abilit)| how (can|do) you (help|work)| what are you (for|able)| you can (help|do)| what (is|are) (the )?(topic|option)/,
      a: 'I am the Testovex website assistant. I can answer questions about the product: what kinds of testing it supports, how to create and run tests, pricing and plans, security, internal apps and Private Runners, CI/CD and integrations, the agents, dashboards for leaders, and how to join the beta. Pick a topic below or just type your question.', menu: true },
    { re: /^ (login|log in|signin|sign in) $/, a: 'If you already have access, use the Log in button at the top of the site. If you do not have an account yet, join the beta waitlist and we will send your invite. For sign-in trouble, email the team.', human: true },
    { re: /^ (help|menu|topic|option|start|hint|hint me|guide|guide me|assist) $/,
      a: 'Sure! Here is what I can help with. Pick a topic or type your own question.', menu: true },
    { re: / who are you | what are you | are you (a )?(bot|human|person|real|ai|robot|chatgpt|claude|gpt)| are you (an )?ai | your name| (a )?real person| talking to (a )?(bot|human|person)/,
      a: 'I am an automated assistant on the Testovex website, not a person and not a general AI. I answer from the fixed information on this site, so I may not know everything. If you would like a human, the team reads every email at ' + MAIL + '.', human: true },
    { re: / how are you| how (is|was) your day| what s up| whats up| sup /,
      a: 'Doing well, thanks for asking! What would you like to know about Testovex?', menu: true },
    { re: / (bye|goodbye|see you|good night|take care|cya) /, a: 'Good bye, and thanks for stopping by. If you have more questions later, I am here. You can also email ' + MAIL + '.' },
    { re: /^ (okay|cool|great|nice|good|awesome|perfect|got it|alright|fine|sure|yes|yeah|yep|no|nope|nothing|nah) $/, a: 'Okay! Is there anything else you would like to know?', menu: true },
    { re: / (tell me more|more detail|more info|more information|elaborate|explain more|go on|can you explain|explain that|say more) /, more: true },
    { re: /^ (more|details|why|and) $/, more: true },
    { re: / (sorry|my bad|oops) /, a: 'No problem at all. What would you like to know?' },
    { re: / (you are|youre|you re) (useless|stupid|bad|dumb|wrong|terrible|not helpful)| not helpful| that s wrong| wrong answer| (this|that) (is )?(useless|wrong)/,
      a: 'Sorry about that. I am a simple assistant that only knows what is on this website. If I missed what you meant, try rephrasing, or email the team and a person will help.', human: true }
  ];

  // Words from an answer that signal its topic, used to make a careful best guess when no keyword matches.
  var SOFTSTOP = { that: 1, this: 1, your: 1, have: 1, from: 1, they: 1, them: 1, then: 1, will: 1, also: 1, into: 1, more: 1, some: 1, what: 1, when: 1, where: 1, which: 1, there: 1, tell: 1, please: 1, want: 1, would: 1, could: 1, should: 1, about: 1, know: 1, like: 1, need: 1, much: 1, many: 1, good: 1, okay: 1 };
  function contentWords(text) {
    var out = {}, ws = norm(text).trim().split(' ');
    for (var i = 0; i < ws.length; i++) { var w = ws[i]; if (w.length > 3 && !STOP[w] && !SOFTSTOP[w]) out[w] = 1; }
    return out;
  }
  var ENTRY_WORDS = null;
  function softFind(q) {
    if (!ENTRY_WORDS) { ENTRY_WORDS = KB.map(function (e) { return contentWords(e.a + ' ' + e.k.join(' ')); }); }
    var qw = Object.keys(contentWords(q)); if (qw.length < 2) return null;
    var best = null, bs = 0;
    for (var i = 0; i < KB.length; i++) { var c = 0; for (var j = 0; j < qw.length; j++) { if (ENTRY_WORDS[i][qw[j]]) c++; } if (c > bs) { bs = c; best = KB[i]; } }
    return bs >= 2 ? best : null;
  }


  // Turns numbers in a question (people, tests, runs per day) into a plan recommendation, using the limits published on the pricing page.
  var PLANS = [
    { n: 'Starter', price: '$49/mo', users: 5, tests: 50, runs: 50 },
    { n: 'Team', price: '$199/mo', users: 20, tests: 350, runs: 250 },
    { n: 'Business', price: '$599/mo', users: 75, tests: 1000, runs: 1000 },
    { n: 'Enterprise', price: 'custom pricing', users: 1e9, tests: 1e9, runs: 1e9 }
  ];
  function num(x) { return parseInt(String(x).replace(/,/g, ''), 10); }
  function sizing(q) {
    var t = String(q).toLowerCase(), people = null, tests = null, runs = null, m;
    if ((m = t.match(/(\d[\d,]*)\s*\+?\s*(people|persons?|users?|members?|engineers?|testers?|qas?|developers?|devs?|employees|seats?|folks|staff|colleagues)/))) people = num(m[1]);
    else if ((m = t.match(/(?:team|group|org|company|organi[sz]ation|department) of (?:about |around |approximately |roughly )?(\d[\d,]*)/))) people = num(m[1]);
    else if ((m = t.match(/(?:for|with|have|having|we are|we re|we have|around|about) (?:about |around |approximately |roughly )?(\d[\d,]*)\s*(?:of us|folks|guys|ppl|pax)/))) people = num(m[1]);
    if ((m = t.match(/(\d[\d,]*)\s*\+?\s*(test cases?|tests|scripts|scenarios)/))) tests = num(m[1]);
    if ((m = t.match(/(\d[\d,]*)\s*(?:runs?|executions?|builds?)\s*(?:per|a|each|\/|every)?\s*(?:day|daily)/))) runs = num(m[1]);
    if (people == null && tests == null && runs == null) return null;
    var idx = 0, why = [];
    PLANS.forEach(function (pl, i) {
      if (people != null && people > pl.users && i >= idx) idx = i + 1;
      if (tests != null && tests > pl.tests && i >= idx) idx = i + 1;
      if (runs != null && runs > pl.runs && i >= idx) idx = i + 1;
    });
    if (idx > 3) idx = 3;
    var pl = PLANS[idx];
    if (people != null) why.push(people + ' people' + (pl.users < 1e9 ? ' (up to ' + pl.users + ' users on ' + pl.n + ')' : ' (more than the 75 users Business covers, and Enterprise has no user cap)'));
    if (tests != null) why.push(tests + ' tests' + (pl.tests < 1e9 ? ' (up to ' + pl.tests.toLocaleString('en-US') + ' per project on ' + pl.n + ')' : ' (more than the 1,000 per project Business covers, and Enterprise has no cap)'));
    if (runs != null) why.push(runs + ' runs a day' + (pl.runs < 1e9 ? ' (up to ' + pl.runs.toLocaleString('en-US') + ' a day on ' + pl.n + ')' : ' (more than the 1,000 a day Business covers, so Enterprise is sized to your load)'));
    return { plan: pl, why: why, people: people };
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
    + '#tvx-chat .t{display:inline-flex;gap:4px;padding:12px 14px}#tvx-chat .dot{width:7px;height:7px;border-radius:50%;background:#9CA3AF;animation:tvxb 1s infinite ease-in-out}#tvx-chat .dot:nth-child(2){animation-delay:.15s}#tvx-chat .dot:nth-child(3){animation-delay:.3s}@keyframes tvxb{0%,80%,100%{opacity:.3;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}@media (prefers-reduced-motion:reduce){#tvx-chat .dot{animation:none}}'
    + '#tvx-chat .n2{margin:0 0 4px;color:#6B7280;font-size:12px}'
    + '#tvx-chat .n{padding:6px 12px 0;background:#fff;color:#6B7280;font-size:11.5px}'
    + '#tvx-chat .n{display:flex;justify-content:space-between;align-items:flex-start;gap:8px}#tvx-chat .tp{flex:none;font:inherit;font-size:11.5px;font-weight:600;color:#3730A3;background:transparent;border:0;padding:0;cursor:pointer;text-decoration:underline}'
    + '#tvx-chat .cmp{margin:-4px 0 10px;overflow-x:auto;border:1px solid #E5E7EB;border-radius:12px;background:#fff}#tvx-chat .cmp table{border-collapse:collapse;width:100%;font-size:11.5px;line-height:1.35}#tvx-chat .cmp th,#tvx-chat .cmp td{padding:5px 6px;border-bottom:1px solid #F3F4F6;text-align:left;vertical-align:top}#tvx-chat .cmp thead th{background:#EEF2FF;color:#3730A3}#tvx-chat .cmp tbody th{color:#6B7280;font-weight:600;white-space:nowrap}'
    + '#tvx-chat .fb{margin:-4px 0 10px;font-size:11.5px;color:#6B7280}#tvx-chat .fb button{font:inherit;font-size:11.5px;border:1px solid #D1D5DB;background:#fff;color:#374151;border-radius:999px;padding:1px 9px;margin-left:4px;cursor:pointer}#tvx-chat .fb button:hover{background:#F3F4F6}'
    + '#tvx-chat .hb{display:flex;align-items:center}'
    + '#tvx-nudge{position:fixed;right:20px;bottom:86px;z-index:9997;display:flex;align-items:center;gap:2px;background:#fff;color:#111827;border-radius:14px;box-shadow:0 8px 28px rgba(15,23,42,.3);padding:4px 4px 4px 4px;font:13.5px/1.4 Inter,-apple-system,BlinkMacSystemFont,sans-serif}#tvx-nudge button{font:inherit;border:0;background:transparent;cursor:pointer;border-radius:10px;padding:8px 10px;color:#3730A3;font-weight:600}#tvx-nudge .cl{color:#6B7280;font-weight:400;padding:8px 10px;font-size:18px;line-height:1}#tvx-nudge button:focus-visible{outline:3px solid #A5B4FC;outline-offset:1px}'
    + '@media (max-width:520px){#tvx-chat{right:8px;left:8px;width:auto;bottom:80px;height:calc(100vh - 100px);max-width:none}#tvx-chat-btn{right:14px;bottom:14px}}';

  // Page-aware intro: the first suggestions match the page the visitor is on.
  var PAGES = {
    '': ['You are on the home page.', [['What is Testovex?', 'What is Testovex?'], ['Do I need to code?', 'Do I need to code?'], ['Pricing', 'How much does it cost?']]],
    index: ['You are on the home page.', [['What is Testovex?', 'What is Testovex?'], ['Do I need to code?', 'Do I need to code?'], ['Pricing', 'How much does it cost?']]],
    pricing: ['You are on the pricing page, so I can compare plans or help you pick one.', [['Compare plans', 'Compare all plans'], ['Find my plan', 'Which plan is right for me?'], ['Internal apps', 'Can you test internal apps?']]],
    platform: ['You are on the platform page.', [['Create tests', 'How do I create tests?'], ['Types of testing', 'What types of testing do you support?'], ['CI/CD', 'Does it work with CI/CD?']]],
    coverage: ['You are on the coverage page.', [['Types of testing', 'What types of testing do you support?'], ['Browsers', 'Which browsers do you support?'], ['API testing', 'Can I test APIs?']]],
    agents: ['You are on the agents page.', [['Test Author', 'What is Test Author?'], ['Autofix', 'What is Autofix?'], ['Are agents optional?', 'Are the agents optional?']]],
    leaders: ['You are on the page for engineering leaders.', [['For management', 'What is it for management?'], ['Time saved', 'What is Time Saved?'], ['Security', 'Is my data secure?']]],
    other: ['', [['What is Testovex?', 'What is Testovex?'], ['Do I need to code?', 'Do I need to code?'], ['Pricing', 'How much does it cost?']]],
    roadmap: ['You are on the roadmap page.', [['Roadmap', 'What is on the roadmap?'], ['SOC 2', 'Do you have SOC 2?'], ['SSO', 'Do you support SSO?']]]
  };
  function pageKey() { var p = (location.pathname || '/').replace(/^\/+|\/+$/g, '').replace(/\.html$/, ''); return Object.prototype.hasOwnProperty.call(PAGES, p) ? p : (p === '' ? '' : 'other'); }
  function pageUrl() { return location.origin + location.pathname; }
  var DEMO_URL = ''; // set to a calendar link later; when empty, "book a demo" opens a prefilled email instead

  // Plan comparison card: every value is taken from the pricing page.
  var CMP = {
    Starter: ['$49/mo', '5', '50', '50', '2', '4', 'Not included', '7 days'],
    Team: ['$199/mo', '20', '350', '250', '5', '9 (+ optional Test Author $59/mo)', 'Add-on, +$99/mo', '30 days'],
    Business: ['$599/mo', '75', '1,000', '1,000', '15', '12', '2 included', '90 days'],
    Enterprise: ['Custom', 'Unlimited', 'Unlimited', 'Custom', '30+ (custom)', '12', 'Included', '1 year+']
  };
  var CMP_ROWS = ['Price', 'Users', 'Tests per project', 'Runs per day', 'Concurrent runs', 'Agents', 'Private Runners', 'Audit history'];
  function comparePlans(q) {
    var t = String(q).toLowerCase(), names = Object.keys(CMP);
    var hit = names.filter(function (n) { return t.indexOf(n.toLowerCase()) !== -1; });
    var cmpWord = /\b(vs|versus|compare|comparison|difference|differences|differ|between|or)\b/.test(t);
    if (hit.length >= 2 && cmpWord) return hit;
    if (/compar|differen/.test(t) && /\bplans?\b|\bpricing\b|\btiers?\b/.test(t)) return hit.length >= 2 ? hit : names;
    if (/\b(all|every|each)\b.*\bplans?\b|\bplans? (side by side|table|breakdown)\b/.test(t) && /show|list|see|what|compare|all/.test(t)) return names;
    return null;
  }

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function build() {
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    var btn = el('button'); btn.id = 'tvx-chat-btn'; btn.type = 'button';
    btn.setAttribute('aria-label', 'Open chat assistant'); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', 'tvx-chat');
    btn.innerHTML = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>';
    var box = el('div'); box.id = 'tvx-chat'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'Testovex assistant');
    var h = el('div', 'h'), ht = el('div');
    ht.appendChild(el('b', null, 'Testovex assistant')); ht.appendChild(el('span', null, 'Quick answers about the product'));
    var x = el('button', 'x', '\u00d7'); x.type = 'button'; x.setAttribute('aria-label', 'Close chat'); var nb = el('button', 'x', '\u21bb'); nb.type = 'button'; nb.setAttribute('aria-label', 'Start a new chat'); nb.title = 'Start a new chat'; var hb = el('div', 'hb'); hb.appendChild(nb); hb.appendChild(x); h.appendChild(ht); h.appendChild(hb);
    var log = el('div', 'log'); log.setAttribute('role', 'log'); log.setAttribute('aria-live', 'polite');
    var note = el('div', 'n'), noteText = el('span', null, 'Automated answers from this website. Your messages stay in your browser. Please do not share passwords or secrets.'), tp = el('button', 'tp', 'Talk to a person'); tp.type = 'button'; note.appendChild(noteText); note.appendChild(tp);
    var form = el('form', 'f'), inp = el('input');
    inp.type = 'text'; inp.id = 'tvx-chat-q'; inp.name = 'question'; inp.placeholder = 'Ask a question'; inp.setAttribute('aria-label', 'Your question'); inp.maxLength = 300; inp.autocomplete = 'off';
    var send = el('button', null, 'Send'); send.type = 'submit'; form.appendChild(inp); form.appendChild(send);
    box.appendChild(h); box.appendChild(log); box.appendChild(note); box.appendChild(form);
    document.body.appendChild(box); document.body.appendChild(btn);

    var lastQ = '', started = false, restoring = false, hist = [], gen = 0, KEY = 'tvx_chat_v1';
    function save() { try { sessionStorage.setItem(KEY, JSON.stringify({ h: hist.slice(-30), open: box.classList.contains('open'), name: myName })); } catch (e) {} }
    function scroll() { log.scrollTop = log.scrollHeight; }
    function msg(text, who) { var m = el('div', 'm ' + (who === 'u' ? 'u' : 'b'), text); log.appendChild(m); scroll(); if (!restoring) { hist.push([who === 'u' ? 'u' : 'b', String(text).slice(0, 1500)]); save(); } return m; }
    function links(list) { var d = el('div', 'l'); list.forEach(function (p) { var a = el('a', null, p[0]); a.href = p[1]; d.appendChild(a); }); log.appendChild(d); scroll(); }
    function chips(list) { var d = el('div', 'l'); list.forEach(function (t) { var b = el('button', 'c', t); b.type = 'button'; b.addEventListener('click', function () { ask(t); }); d.appendChild(b); }); log.appendChild(d); scroll(); }
    function handoff(extra, o) {
      o = o || {};
      var d = el('div', 'l'), a = el('a', null, o.label || 'Email the team');
      var body = 'Hi Testovex team,\n\n' + (o.intro ? o.intro + '\n\n' : '') + (lastQ ? 'My question: ' + lastQ + '\n\n' : '') + 'Page I was on: ' + pageUrl() + '\n\nAbout me / my team:\n';
      a.href = 'mailto:' + MAIL + '?subject=' + encodeURIComponent(o.subject || 'Question from testovex.com') + '&body=' + encodeURIComponent(body);
      d.appendChild(a);
      (extra || []).forEach(function (p) { var l = el('a', null, p[0]); l.href = p[1]; d.appendChild(l); });
      log.appendChild(d); scroll();
    }
    function talkToPerson(demo) {
      msg(demo ? 'Happy to set that up. The team replies by email, usually with a time that suits you.' : 'Of course. A person on the team can take it from here. Your question and the page you were on are filled into the email, so you do not need to repeat yourself.');
      var extra = [];
      if (DEMO_URL) extra.push(['Book a time', DEMO_URL]);
      handoff(extra, demo ? { label: 'Request a demo by email', subject: 'Demo request from testovex.com', intro: 'I would like to see a demo of Testovex.' } : { label: 'Email the team' });
    }
    function compareCard(names) {
      var w = el('div', 'cmp'), tb = el('table'), cap = el('caption', null, 'Plan comparison'); cap.style.cssText = 'position:absolute;left:-9999px';
      tb.appendChild(cap);
      var th = el('thead'), hr = el('tr'); hr.appendChild(el('th', null, '')); names.forEach(function (n) { var c = el('th', null, n); c.setAttribute('scope', 'col'); hr.appendChild(c); }); th.appendChild(hr); tb.appendChild(th);
      var tbd = el('tbody');
      CMP_ROWS.forEach(function (r, i) { var tr = el('tr'), h = el('th', null, r); h.setAttribute('scope', 'row'); tr.appendChild(h); names.forEach(function (n) { tr.appendChild(el('td', null, CMP[n][i])); }); tbd.appendChild(tr); });
      tb.appendChild(tbd); w.appendChild(tb); log.appendChild(w); scroll();
    }
    function waitlist() {
      var w = el('div', 'wl'), lab = el('label', null, 'Join the beta waitlist');
      lab.setAttribute('for', 'tvx-wl-email'); lab.style.fontWeight = '600';
      var i = el('input'); i.type = 'email'; i.id = 'tvx-wl-email'; i.name = 'email'; i.placeholder = 'you@company.com'; i.autocomplete = 'email';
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
    var greetPrefix = '', turns = 0, myName = '', queue = [], busy = false, typingEl = null;
    var OPENERS = ['', 'Sure! ', 'Good question. ', 'Happy to explain. ', 'Of course. '];
    function who() { return myName ? myName + ', ' : ''; }
    function showTyping() {
      typingEl = el('div', 'm b t'); typingEl.setAttribute('aria-label', 'Assistant is typing');
      typingEl.innerHTML = '<span class="dot"></span><span class="dot"></span><span class="dot"></span>'; log.appendChild(typingEl); scroll();
    }
    function hideTyping() { if (typingEl && typingEl.parentNode) typingEl.parentNode.removeChild(typingEl); typingEl = null; }
    function pump() {
      if (busy || !queue.length) return; busy = true;
      var job = queue.shift(), g = gen; showTyping();
      var delay = window.__tvxFast ? 0 : Math.min(1100, 450 + (job.len || 60) * 4);
      setTimeout(function () { if (g !== gen) return; hideTyping(); try { job.fn(); } catch (err) { msg('Sorry, something went wrong on my side. Please try again, or email ' + MAIL + '.'); } busy = false; pump(); }, delay);
    }
    function botTurn(fn, len) { queue.push({ fn: fn, len: len }); pump(); }
    function ask(q) {
      q = String(q || '').trim(); if (!q) return;
      lastQ = q.slice(0, 300); msg(q, 'u');
      botTurn(function () { respond(q); }, 80);
    }
    // ---- Guided plan finder: a short conversation that ends in a recommendation taken from the pricing page ----
    var plan = null;
    function choices(list, handler) {
      var d = el('div', 'l'); list.forEach(function (t) { var b = el('button', 'c', t); b.type = 'button'; b.addEventListener('click', function () { if (d.getAttribute('data-used')) return; d.setAttribute('data-used', '1'); [].forEach.call(d.querySelectorAll('button'), function (x) { x.disabled = true; x.style.opacity = '.55'; x.style.cursor = 'default'; }); msg(t, 'u'); botTurn(function () { handler(t); }, 40); }); d.appendChild(b); });
      log.appendChild(d); scroll();
    }
    function planStart() {
      plan = {}; msg(who() + 'happy to help you pick a plan. A few quick questions. First, how many people will use Testovex?');
      choices(['Up to 5', '6 to 20', '21 to 75', 'More than 75'], planSize);
    }
    function planSize(t) {
      if (!plan) plan = {};
      plan.size = t === 'Up to 5' ? 5 : t === '6 to 20' ? 20 : t === '21 to 75' ? 75 : 100;
      msg('Got it. Do you need to test apps that are inside your own network (staging behind a firewall, intranet, VPN-only)?');
      choices(['Yes', 'No', 'Not sure'], planNet);
    }
    function planNet(t) {
      if (!plan || plan.size == null) { planStart(); return; }
      plan.net = t === 'Yes';
      msg('And does your security team need to sign off, for example SSO, a self-hosted option or a vendor security review?');
      choices(['Yes', 'No', 'Not sure'], planSec);
    }
    function planSec(t) {
      if (!plan || plan.size == null) { planStart(); return; }
      plan.sec = t === 'Yes'; var r, why = [];
      if (plan.sec || plan.size > 75) { r = 'Enterprise'; why.push(plan.sec ? 'SSO / SAML (on the roadmap), the self-hosted option and a security review are Enterprise features' : 'it is the plan with no caps on people'); }
      else if (plan.size > 20) { r = 'Business'; why.push('it covers up to 75 people, 15 concurrent runs and all 12 agents'); }
      else if (plan.size > 5 || plan.net) { r = 'Team'; why.push(plan.size > 5 ? 'it covers up to 20 people with 5 concurrent runs and 9 agents' : 'Starter does not include Private Runners, so Team is the smallest plan that can add them'); }
      else { r = 'Starter'; why.push('it is built for proving automation on one app with a small team of up to 5'); }
      var price = { Starter: '$49/mo', Team: '$199/mo', Business: '$599/mo', Enterprise: 'custom pricing' }[r];
      var extra = plan.net ? (r === 'Team' ? ' Private Runners would be an add-on (+$99/mo).' : r === 'Business' ? ' Business includes 2 Private Runners.' : r === 'Enterprise' ? ' Private Runners are included.' : '') : '';
      msg(who() + 'based on that, I would look at ' + r + ' (' + price + '), because ' + why[0] + '.' + extra + ' Pricing is planned and everything is free during the beta, and beta founders lock in 40% off their first year.');
      links([['Compare plans', '/pricing']]); waitlist(); handoff(); plan = null;
    }
    var lastEntry = null, shown = 0;
    function related(skip) {
      var pool = TOPICS.filter(function (t) { return t[1] !== skip; }), out = [];
      for (var i = 0; i < 3 && pool.length; i++) { out.push(pool[(shown + i * 3) % pool.length]); }
      shown++; return out;
    }
    function topicChips(skipQ, intro) {
      if (intro) { var h = el('div', 'n2', intro); log.appendChild(h); }
      var d = el('div', 'l');
      related(skipQ).forEach(function (t) { var b = el('button', 'c', t[0]); b.type = 'button'; b.addEventListener('click', function () { ask(t[1]); }); d.appendChild(b); });
      log.appendChild(d); scroll();
    }
    function menu() {
      var d = el('div', 'l');
      TOPICS.forEach(function (t) { var b = el('button', 'c', t[0]); b.type = 'button'; b.addEventListener('click', function () { ask(t[1]); }); d.appendChild(b); });
      log.appendChild(d); scroll();
    }
    function feedback() {
      var d = el('div', 'fb'); d.appendChild(el('span', null, 'Was this helpful?'));
      var y = el('button', null, 'Yes'), n = el('button', null, 'No');
      y.type = 'button'; n.type = 'button'; y.setAttribute('aria-label', 'This answer was helpful'); n.setAttribute('aria-label', 'This answer was not helpful');
      y.addEventListener('click', function () { d.textContent = 'Thanks for the feedback.'; });
      n.addEventListener('click', function () { d.textContent = 'Sorry about that.'; botTurn(function () { msg('Sorry that did not help. You can rephrase your question, or send it to the team and a person will reply.'); handoff(null, { label: 'Send this to the team', intro: 'The answer your assistant gave me did not help.' }); }, 60); });
      d.appendChild(y); d.appendChild(n); log.appendChild(d); scroll();
    }
    function pageChips() {
      var pg = PAGES[pageKey()], pd = el('div', 'l');
      pg[1].forEach(function (c) { var b = el('button', 'c', c[0]); b.type = 'button'; b.addEventListener('click', function () { ask(c[1]); }); pd.appendChild(b); });
      var mb = el('button', 'c', 'More topics'); mb.type = 'button';
      mb.addEventListener('click', function () { msg('More topics', 'u'); botTurn(function () { msg('Pick a topic, or type your own question.'); menu(); }, 30); });
      pd.appendChild(mb); log.appendChild(pd); scroll();
    }
    function intro() {
      var hr = new Date().getHours(), gr = hr < 12 ? 'Good morning' : hr < 18 ? 'Good afternoon' : 'Good evening';
      msg(gr + '! I am the Testovex assistant.' + (PAGES[pageKey()][0] ? ' ' + PAGES[pageKey()][0] : '') + ' Ask me anything about the product, pricing or security. I can also help you choose a plan.'); pageChips();
    }
    function newChat() {
      gen++; queue.length = 0; busy = false; typingEl = null; log.innerHTML = ''; hist = []; plan = null; lastEntry = null; greetPrefix = ''; turns = 0; lastQ = ''; shown = 0; myName = '';
      try { sessionStorage.removeItem(KEY); } catch (e) {}
      started = true; intro(); inp.focus();
    }
    function answer(e, soft) {
      lastEntry = e;
      turns++;
      var open_ = greetPrefix && !soft ? '' : soft ? 'I am not completely sure, but I think this is what you are asking about:\n\n' : OPENERS[turns % OPENERS.length];
      msg(greetPrefix + open_ + e.a + (!soft && turns % 3 === 0 ? '\n\nDoes that answer it, or would you like more detail?' : ''));
      if (e.links) links(e.links); if (e.waitlist) waitlist(); if (e.human) handoff();
      if (soft) handoff(null, { label: 'Not what you meant? Send it to the team' }); else feedback();
      topicChips(null, 'You might also ask:');
    }
    function respond(q) {
      greetPrefix = '';
      var nq = norm(q), n = nq.trim().split(' ').length;
      var gm = nq.match(/^ (good morning|good afternoon|good evening|morning|afternoon|evening|gm|ga|ge|hi there|hello there|hey there|hi|hello|hey|hola|howdy|namaste|namaskar|greetings|yo|sup) /);
      if (gm) {
        var g = gm[1], word = /morning|^gm$/.test(g) ? 'Good morning' : /afternoon|^ga$/.test(g) ? 'Good afternoon' : /evening|^ge$/.test(g) ? 'Good evening' : /namaste|namaskar/.test(g) ? 'Namaste' : /hola/.test(g) ? 'Hola' : 'Hi there';
        var rest = nq.slice(gm[0].length).replace(/^[ ,]+/, '').trim();
        var greet = word + (myName ? ', ' + myName : '') + '! ';
        var restWords = rest ? rest.split(' ').length : 0;
        if (restWords === 0 || /^(how are you|how r you|how are u|hows it going|how is it going|how do you do)$/.test(rest)) {
          msg(greet + (rest ? 'I am doing well, thank you. ' : '') + 'I am the Testovex assistant. I can answer questions about the product, pricing, security and getting started. What would you like to know?'); menu(); return;
        }
        greetPrefix = greet;
      }
      if (n <= 4 && / (thank|thank you|thx|ty) /.test(nq)) { msg('You are welcome! Anything else I can help with?'); topicChips(null, 'You might also ask:'); return; }
      var fu = nq.match(/^ (and |what about |how about )(for )?(the )?(starter|team|business|enterprise)( plan| one)? $/);
      if (fu) { var fe = find(fu[4] === 'team' ? 'team plan' : fu[4]); if (fe) { answer(fe, false); return; } }
      var cp = comparePlans(q);
      if (cp) {
        msg(who() + 'here is how ' + (cp.length === 4 ? 'the plans' : cp.join(' and ')) + ' compare, taken from the pricing page. Pricing is planned, and everything is free during the beta.');
        compareCard(cp); links([['Full comparison', '/pricing']]); msg('Want me to ask a few quick questions and suggest the best fit?'); choices(['Yes, find my plan', 'No thanks'], function (c) { if (/^Yes/.test(c)) planStart(); else { msg('No problem. Anything else I can help with?'); topicChips(null, 'You might also ask:'); } }); return;
      }
      if (/ (book|schedule|request|arrange|set up|get|want|need|like|see) (a |an |the )?(product )?(demo|demonstration|walkthrough|call|meeting) | demo (call|request|session) /.test(' ' + q.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ') + ' ') && !/ live | public | try | online | playground /.test(' ' + q.toLowerCase() + ' ')) { talkToPerson(true); return; }
      if (/ (talk|speak|chat|connect|get in touch|contact) (to|with|me to)( a| an| the)? (person|human|someone|somebody|sales|salesperson|team|representative|rep|agent|support|founder) | real (person|human) | human (being|agent|support) | sales (team|person|rep) | (contact|call) (sales|you) /.test(' ' + q.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ') + ' ')) { talkToPerson(false); return; }
      var sz = sizing(q);
      if (sz && /plan|best|suit|fit|right|recommend|need|which|should|cost|price|pay|afford|good for|enough|cover|handle|support|team|use|for /.test(nq)) {
        var pl = sz.plan, next = PLANS[Math.min(3, PLANS.indexOf(pl) + 1)];
        msg(who() + 'for ' + sz.why.join(', ') + ', I would look at ' + pl.n + ' (' + pl.price + '). ' + (pl.n === 'Enterprise' ? 'It has no caps on people, tests or visual baselines, and adds a self-hosted option, a security review and an SLA.' : 'It covers ' + pl.users + ' users, ' + pl.tests.toLocaleString('en-US') + ' tests per project and ' + pl.runs.toLocaleString('en-US') + ' runs a day' + (pl.n === 'Business' ? ', with all 12 agents and 2 Private Runners included.' : '.') + (next !== pl ? ' If you grow past that, ' + next.n + ' is the next step.' : '')) + ' Pricing is planned, and everything is free during the beta with 40% off the first year for beta founders.');
        links([['Compare plans', '/pricing']]); msg('Want me to ask a few quick questions to check the fit (internal apps, security needs)?'); choices(['Yes, find my plan', 'No thanks'], function (c) { if (/^Yes/.test(c)) planStart(); else { msg('No problem. Anything else I can help with?'); topicChips(null, 'You might also ask:'); } }); return;
      }
      var nm = q.match(/(?:my name is|i am|i m|im|this is|call me)\s+([A-Za-z][A-Za-z'-]{1,20})\b/i);
      if (nm && !/^(a|an|the|looking|interested|from|in|new|not|just|here|trying|testing|wondering|curious|using|working|building|the)$/i.test(nm[1])) {
        myName = nm[1].charAt(0).toUpperCase() + nm[1].slice(1).toLowerCase();
        msg('Nice to meet you, ' + myName + '! What would you like to know about Testovex?'); menu(); return;
      }
      if (/ (which|what|best|right|recommend|suggest|choose|pick|suit|fit)[a-z ]* plan | plan (for|should|do) | (recommend|suggest) (me )?(a )?plan | which one (should|do) i /.test(nq) && !/ cost| price | much /.test(nq + ' ')) { planStart(); return; }
      for (var m = 0; m < META.length; m++) {
        if (META[m].re.test(nq)) {
          var mt = META[m];
          if (mt.more) {
            if (lastEntry) { msg('Here is where to read more on that. If you would like to talk it through with a person, you can email the team.'); if (lastEntry.links) links(lastEntry.links); handoff(); }
            else { msg('Happy to help. What would you like to know more about?'); menu(); }
            return;
          }
          msg(mt.a); if (mt.human) handoff(); if (mt.menu) menu(); return;
        }
      }
      var e = find(q);
      if (e) { answer(e, false); return; }
      var soft = softFind(q);
      if (soft) { answer(soft, true); return; }
      msg(who() + 'I am not sure I understood that, and I would rather not guess. Could you say it another way? Or pick a topic below. If you would like a person to take it from here, email the team with your question and they will reply.');
      handoff([['Pricing', '/pricing'], ['FAQ', '/roadmap#faq']], { label: 'Send this question to the team', intro: 'Your assistant could not answer this one, so I am sending it to you.' }); menu();
    }
    function open(quiet) {
      box.classList.add('open'); btn.setAttribute('aria-expanded', 'true'); btn.setAttribute('aria-label', 'Close chat assistant');
      if (!started) { started = true; intro(); }
      removeNudge(); save();
      if (!quiet) setTimeout(function () { inp.focus(); }, 50);
    }
    function close() { box.classList.remove('open'); save(); btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', 'Open chat assistant'); btn.focus(); }
    btn.addEventListener('click', function () { if (box.classList.contains('open')) close(); else open(); });
    x.addEventListener('click', close);
    tp.addEventListener('click', function () { msg('I would like to talk to a person', 'u'); botTurn(function () { talkToPerson(false); }, 40); });
    box.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') { close(); return; }
      if (ev.key === 'Tab') {
        var f = [].slice.call(box.querySelectorAll('button:not([disabled]),a[href],input:not([disabled])')).filter(function (n) { return n.offsetParent !== null; });
        if (!f.length) return; var first = f[0], last = f[f.length - 1];
        if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
        else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
      }
    });
    nb.addEventListener('click', newChat);
    // Proactive offer of help: shown once per session a few seconds after arriving, never if the chat was already used.
    var nudgeEl = null;
    function removeNudge() { if (nudgeEl && nudgeEl.parentNode) nudgeEl.parentNode.removeChild(nudgeEl); nudgeEl = null; }
    function showNudge() {
      if (started || box.classList.contains('open')) return;
      try { sessionStorage.setItem('tvx_nudge', '1'); } catch (e) {}
      nudgeEl = el('div'); nudgeEl.id = 'tvx-nudge'; nudgeEl.setAttribute('role', 'status');
      var onPricing = pageKey() === 'pricing', go = el('button', null, onPricing ? 'Need help choosing a plan?' : 'Hi! Can I help you with anything?'), cl = el('button', 'cl', '\u00d7'); go.type = 'button'; cl.type = 'button'; cl.setAttribute('aria-label', 'Dismiss');
      go.addEventListener('click', function () { open(); if (onPricing) ask('Which plan is right for me?'); });
      cl.addEventListener('click', removeNudge);
      nudgeEl.appendChild(go); nudgeEl.appendChild(cl); document.body.appendChild(nudgeEl);
    }
    // Restore this tab's conversation after the visitor moves to another page (kept in sessionStorage only).
    try {
      var sv = JSON.parse(sessionStorage.getItem(KEY) || 'null');
      if (sv && sv.h && sv.h.length) {
        var stale = Object.keys(PAGES).map(function (k) { return PAGES[k][0]; }).filter(Boolean);
        restoring = true; sv.h.forEach(function (x) { var t = x[1]; stale.forEach(function (p) { t = t.split(' ' + p).join(''); }); msg(t, x[0]); }); restoring = false;
        hist = sv.h.slice(-30); started = true; myName = sv.name || '';
        var cur = PAGES[pageKey()][0]; log.appendChild(el('div', 'n2', 'Earlier in this chat.' + (cur ? ' ' + cur.replace('You are on', 'You are now on') : '') + ' You can keep going, or pick a topic for this page:')); pageChips();
        if (sv.open) open(true);
      }
    } catch (e) { restoring = false; }
    try { if (!started && !sessionStorage.getItem('tvx_nudge')) setTimeout(showNudge, window.__tvxNudgeMs || (pageKey() === 'pricing' ? 20000 : 8000)); } catch (e) {}
    form.addEventListener('submit', function (ev) { ev.preventDefault(); var v = inp.value; inp.value = ''; ask(v); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
