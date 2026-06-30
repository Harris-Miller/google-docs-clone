# AGENTS.md

## Project Overview

* This monorepo holds frontend, backend, and shared library code that ultimately can be deployed to Prod via Docker Compose.
* The project is meant to serve as a Demo project, cloning the basic behaviors of Google Docs
* pnpm is the package manager for this project. Always use `pnpm` over `npm` when running node package manager related commands
* turborepo is used to manage monorepo building, caching, and quality gates. Use the /turborepo skill as needed

### apps/client

* The client project is a React SPA. No metaframework is being used.
* It is built with rsbuild (ref: https://rsbuild.rs/llms.txt)
* Routing is done with @tanstack/router. Use the /tanstack-router and /tanstrack-router-best-practices skills as needed
  * `apps/client/src/routerTree.gen.ts` should _never_ be manually updated. It is a generated file
  * If any files in `apps/client/src/routes` get updated, run `pnpm run generate-routes` to update `routerTree.gen.ts`
* The client library used is mui. Use the in-repo mui skills as needed
  * When importing components, group them in a single `import {} from '@mui/material';`
  * imports from `@mui/icons-material` should be individual
* The text editor is powered by TipTap. Use the /tiptap skill as needed
* `socket.io-client` is used for realtime communication. Ref: https://socket.io/docs/v4/client-api/

#### Rules to apply only to apps/client

* Type all react function components with `FC`
* Use React's `PropsWithChildren` utility type for components that accept child components

### apps/server

* The Serve project is a NodeJS application that serves a HonoJS driven RESTful API
* DrizzleORM is used to manage the database schema and connect and query a PostgresSQL DB
  * `apps/server/drizzle` contains generated code. This folder should never have manual updates.
    * `pnpm run db:generate` is used to update/add to this directory, and should be run after any principle edits are made in the `apps/server/src/db` directory
    * `pnpm run db:migrate` will be needed after generation. You are allowed to run that, but always ask first
* `socket.io` is used for realtime communication. Ref: https://socket.io/docs/v4/server-api/
* OTEL is integrated into this project.
  * Make sure all new endpoints are configured to send tracing info
  * Logging is captured using LogLayer. Ref: https://loglayer.dev/llms.txt

### libs/shared

* A project to share types and code used by both apps/client and apps/server

## General Rules

## Code

* Before considering any code change complete, ensure it would pass `pnpm run typecheck` and `pnpm run lint` with zero errors and zero warnings. Fix any type or lint issues before finishing.

### Git

* Whenever a `git commit` or `git rebase` is performed, ALWAYS include `--author="harris-ai-agent <harrismillerconsulting+ai_agent@gmail.com>`
