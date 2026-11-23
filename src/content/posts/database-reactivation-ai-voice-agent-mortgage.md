---
title: Database Reactivation with AI Voice Agents — Lessons from a Mortgage Rollout
description: How one voice-agent platform handles three calling scenarios for a mortgage company, and the design choices that pushed lead qualification accuracy past 90%.
date: 2026-11-10
category: Voice AI
tags: database reactivation, mortgage, retell ai, crm automation
---

Every mortgage company has a CRM full of people who were interested once. Calling them all by hand is never anyone's priority, so the list just sits there. For RateCut, I built an AI voice agent platform that works that list — and handles new leads and inbound support at the same time.

## One platform, three scenarios

Instead of three separate bots, the system routes every call into one of three scenarios:

- **Database reactivation** — outbound calls to old contacts to see whether their situation has changed.
- **New lead engagement** — fast follow-up on fresh inquiries.
- **Inbound support** — answering callers and capturing their details.

Each scenario has its own prompt and goals, but they share the same voice engine, data extraction and CRM sync. That keeps maintenance sane: a fix to how we capture income or loan type applies everywhere.

## Getting qualification above 90%

The accuracy came from structure, not a cleverer model:

1. **Explicit fields.** The agent's goal is to fill a short list of fields, not to "have a conversation."
2. **Post-call analysis.** After every call, a separate step reviews the transcript and fills or corrects fields before anything is written to the CRM.
3. **Two-way CRM sync.** The agent knows what's already on file (GoHighLevel and BNTouch), so it doesn't re-ask — and the result is written straight back.

## Orchestration

n8n ties it together: pulling contacts, triggering calls from Retell, receiving post-call webhooks and updating both CRMs. The workflows handle 1000+ calls a month without anyone babysitting them.

See the architecture diagrams in the [RateCut case study](/work/ratecut-ai-voice-agent), or [contact me](/contact) if your CRM has a list that deserves a second look.
