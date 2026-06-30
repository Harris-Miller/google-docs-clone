FROM node:24-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME/bin:$PATH"
RUN corepack enable

FROM base AS build
ARG PUBLIC_SERVER_URL=http://localhost:3000
ENV PUBLIC_SERVER_URL=$PUBLIC_SERVER_URL
COPY . /usr/src/app
WORKDIR /usr/src/app
RUN --mount=type=cache,id=pnpm,target=/pnpm/store pnpm install --frozen-lockfile
RUN pnpm run -r build
RUN pnpm deploy --filter=server --prod /prod/server

FROM nginx:alpine AS client
COPY apps/client/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /usr/src/app/apps/client/dist /usr/share/nginx/html
EXPOSE 5173

FROM base AS server
ENV NODE_ENV=production
COPY --from=build /prod/server /prod/server
WORKDIR /prod/server
EXPOSE 3000
CMD ["node", "src/main.ts"]
