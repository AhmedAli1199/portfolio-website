---
title: How I Built a Multilingual AI Voice Intake Agent with Retell AI and n8n
description: The architecture behind "Maria" — an AI agent that calls every new lead for an immigration law firm, switches between 11 languages and books attorney consultations on its own.
date: 2026-11-20
category: Voice AI
tags: retell ai, n8n, gohighlevel, voice agents, law firms
---

Most law firms lose leads in the gap between "form submitted" and "someone calls back." For an immigration firm that gap is worse: many prospects are more comfortable in Spanish, Arabic, Urdu or Mandarin than in English, and the first call is often the only chance to earn their trust.

This post walks through the system I built to close that gap: an AI voice agent named **Maria** that calls every new lead within minutes, qualifies them, and books a consultation directly into an attorney's calendar.

## The flow, end to end

1. A prospect fills in the intake form in **GoHighLevel**.
2. A GHL webhook fires an **n8n** workflow.
3. n8n enriches the contact and triggers an outbound call through **Retell AI**.
4. Maria greets the lead, detects their preferred language and continues the call in it.
5. She qualifies the lead by visa pathway — family, employment-based or asylum.
6. Before offering a time, she calls a `check_availability` tool that reads the attorney calendar live.
7. Once the lead picks a slot, `book_consultation` writes the appointment back to GHL.
8. Maria reads the date, time and details back to confirm.

No intake staff touch any of it.

## Why the language switch matters

Retell lets the agent respond in the language the caller speaks. The design work was in the *prompt*, not the plumbing: Maria is instructed to confirm the switch politely, keep legal terms consistent across languages, and never guess at eligibility — her job is to qualify and book, not to give legal advice.

## Tools, not promises

The most important rule I gave the agent: **never confirm a time slot you haven't checked.** Early prototypes would happily agree to "Tuesday at 3" and create double bookings. Wrapping the calendar in two explicit tools (`check_availability` → `book_consultation`) and making the prompt require them in that order removed the problem entirely.

## What I'd tell anyone building this

- Start with the confirmation loop. Reading details back catches most transcription errors.
- Keep the persona warm but short. Long greetings increase hang-ups.
- Log every call outcome to the CRM so the firm can see *why* leads didn't book.

If you run intake for a firm or clinic and want something similar, [get in touch](/contact) — or see the full [Immigration Finder case study](/work/immigration-finder-multilingual-voice-agent).
