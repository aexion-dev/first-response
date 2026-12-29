# First Response

**If AI is democratizing the ability to ship software, how do we democratize the ability to support it?**

[**Try the demo**](https://first-response.aexion.dev/). It runs in your browser, with no sign-in.

[![First Response beside a practice scenario, where a store dashboard says: We couldn’t load your analytics.](apps/demo/public/preview.png)](https://first-response.aexion.dev/)

As AI makes code easier to produce, the challenge shifts toward reviewing, testing, and maintaining code that engineers may not have written themselves.

First Response is an operational readiness platform that helps engineers understand the code they ship, establish responsibility for it, and prepare to support it when things go wrong.

This is an independent project, not an official Datadog product.

## Friction Points
**Understanding:** Help contributors understand how their code works, its dependencies, and potential failure points.

**Accountability:** Establish explicit human responsibility for production changes, including AI-generated code.

**Ownership:** Identify who should respond to specific failures and when they should escalate.

## How it works

1. **Build.** A new feature is built using AI-assisted development and submitted as a pull request.
2. **Understand.** First Response analyzes the code changes and outlines potential failure points. 
3. **Establish Ownership.** The pull request changes are divided by the team that owns them, with the contributor's coverage confirmed.
4. **Practice.** First Response generates realistic failure scenarios based on the changes within the pull request.
5. **Assess Readiness.** The contributor demonstrates their ability to investigate, resolve or escalate failures.
6. **Review.** The pull request is marked as on-call ready if the contributor has met the required scoring criteria.

## What's in the repo

| Folder | What it is |
|---|---|
| [`apps/datadog-app`](apps/datadog-app) | First Response, running inside Datadog. It loads the pull request from GitHub and the owners from Datadog, and can find any error the store reported. |
| [`apps/demo`](apps/demo) | The public demo. It uses saved data and never connects to Datadog or GitHub. |
| [`apps/sample-app`](apps/sample-app) | The online store's analytics dashboard, with an outage you can switch on. It reports errors to Datadog. |

All three use React and TypeScript.

```mermaid
flowchart LR
    store[Sample app] -- errors --> datadog[(Datadog)]
    datadog -- errors and owners --> app[Datadog app]
    github[(GitHub)] -- pull request --> app
    shared[Shared steps] --> app
    shared --> demo[Public demo]
    saved[Saved data] --> demo
```

## Things to know

- **One flow, two apps.** Both apps use the same steps from [`src/shared`](apps/datadog-app/src/shared). Each brings its own data and its own buttons, text and colors. Datadog's design system is licensed only for use with Datadog, so a lint rule keeps it out of the demo and only in the Datadog app.
- **Claims are checked against the code.** The analysis quotes the lines it relies on. If a quote is no longer in the pull request, that scenario is marked "Code not found".
- **Pull requests are untrusted.** Anyone can write a description, so it's shown without raw HTML or images.

## Run it

You need Node.js 20.19 or later in version 20, or 22.13 or later.

**The demo**

```bash
cd apps/demo
npm install
npm run dev
```

**The sample app** works without a Datadog account. To send its errors to Datadog, copy `.env.example` to `.env.local` and fill it in.

```bash
cd apps/sample-app
npm install
npm run dev
```

**The Datadog app** needs a Datadog organization with a GitHub connection, so it won't run as it is. The demo shows the same steps.

## Tests

The demo and sample app use Playwright and need Google Chrome. The Datadog app uses Vitest. Run `npm install` first, then `npm test`, in any of the three folders.

The demo's tests go through every step in light, dark and at phone width. They check accessibility, and that nothing connects to another site.
