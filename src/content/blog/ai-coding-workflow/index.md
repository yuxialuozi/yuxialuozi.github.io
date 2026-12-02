---
title: An AI Coding Workflow That Actually Helps
description: A restrained workflow for using coding assistants without giving away judgment, context, or verification.
date: 2026-11-12
category: AI
tags:
  - AI Coding
  - LLM
  - Workflow
draft: false
---

## The useful part is not autocomplete

AI coding tools are most useful when they shorten the distance between a clear intention and a testable implementation. They are least useful when they encourage me to skip understanding.

我的使用原则很简单：让模型参与执行，不把判断交出去。Keep the problem framing, architecture, and final verification in human hands.

## A four-step loop

### 1. Define the observable outcome

Before prompting, write down what must be true when the task is done. A useful definition includes:

- The input and output.
- The failure behavior.
- The files or systems that may change.
- The command that proves it works.

This is the same information a good issue should contain. If I cannot state it, the model cannot reliably implement it either.

### 2. Give the model the smallest sufficient context

Large context windows are not an invitation to dump an entire repository. I provide the relevant files, the constraints, and one or two examples of the existing style.

```text
Implement the pagination route in src/pages/blog.
Follow the existing data-loading approach in the blog index.
Do not add a client framework.
Verify with: npm run build && npm run check.
```

The last line matters. It turns "looks plausible" into a concrete acceptance test.

### 3. Review the diff as a reviewer

The generated code is a proposal. I read it for:

- Unnecessary dependencies.
- Hidden global state.
- Error handling that silently changes behavior.
- Tests that assert implementation details instead of outcomes.
- Accessibility regressions.

If a change is hard to explain, it is not ready, even if it compiles.

### 4. Run the verification loop

The model can run the tests, but I decide whether the tests are meaningful. For a static site, that means checking the build, type checking, generated routes, and a real browser pass.

```bash
npm run build
npm run check
npm run preview
```

## Where AI is genuinely strong

In my experience, coding assistants are especially effective at:

| Task | Why it works well |
| --- | --- |
| Mechanical refactors | The acceptance criteria are local and visible |
| Test scaffolds | Boilerplate is easy to review |
| Documentation drafts | Structure can be verified against source |
| Glue code | The API contract is explicit |

They are weaker when the task depends on unstated product judgment, subtle user experience, or a long history of past decisions.

## Keep a human review boundary

My current boundary is simple: AI may draft, refactor, and execute routine checks. I own architecture, security-sensitive changes, and anything that affects user-visible behavior in a subtle way.

The goal is not to maximize the amount of generated code. The goal is to spend more attention on the parts that deserve it.

## A smaller, better workflow

The best workflow I have found is intentionally unglamorous:

1. Write the outcome.
2. Give focused context.
3. Generate a small diff.
4. Review carefully.
5. Verify independently.
6. Record the decision.

That loop keeps the assistant useful without turning the codebase into a pile of suggestions nobody fully understands.
