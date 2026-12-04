# LifeOS

Personal AI health, nutrition, fitness, lifestyle and career companion.

## Source package

The initial application source is being added as `lifeos-source.zip`. Extract the archive to access the Next.js application, Supabase schema, and setup instructions.

## Stack

- Next.js App Router + TypeScript
- Supabase Auth + PostgreSQL + RLS
- OpenAI Responses API for the LifeOS Coach and food image estimation
- Installable PWA for Android and iPhone

## Security

Never commit `.env.local`, Supabase service-role keys, database passwords, or OpenAI API keys. The repository is currently public at the owner's request; use fake/test data only until visibility is changed to Private.
