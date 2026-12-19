// Generates one SVG per catalog service into public/icons/stack/ and writes
// src/blueprints/icons.generated.ts. Run with: npm run icons
//
// Sources (dev dependencies only, nothing ships in the app bundle):
//   logos:   @iconify-json/logos   (CC0)  full-colour brand logos, incl. AWS services
//   devicon: @iconify-json/devicon (MIT)  brand logos missing from "logos"
//   si:      simple-icons          (CC0)  monochrome brand marks, filled with the brand colour
//   lucide:  @iconify-json/lucide  (ISC)  line icons for generic building blocks
//
// "brand" icons are drawn on a white tile; "glyph" icons (lucide) are drawn
// white on the category colour.

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { CATALOG } from "../src/blueprints/catalog.ts";

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "public/icons/stack");
const outTs = path.join(root, "src/blueprints/icons.generated.ts");

/** id -> "source:name". Every catalog id should appear here. */
const ICON_MAP = {
  // Generic building blocks
  user: "lucide:user",
  browser: "lucide:globe",
  "mobile-client": "lucide:smartphone",
  "desktop-client": "lucide:monitor",
  "iot-device": "lucide:cpu",
  admin: "lucide:user-cog",
  "external-system": "lucide:plug",
  "api-service": "lucide:server",
  worker: "lucide:cog",
  cron: "lucide:clock",
  websocket: "logos:websocket",
  "rest-api": "lucide:braces",
  "graphql-api": "logos:graphql",
  grpc: "logos:grpc",
  webhook: "lucide:webhook",
  "load-balancer": "lucide:network",
  cdn: "lucide:zap",
  dns: "lucide:signpost",
  "sql-db": "lucide:database",
  "nosql-db": "lucide:layers",
  "object-store": "lucide:package",

  // Frontend
  react: "logos:react",
  nextjs: "logos:nextjs-icon",
  vue: "logos:vue",
  nuxt: "logos:nuxt-icon",
  angular: "logos:angular-icon",
  svelte: "logos:svelte-icon",
  solid: "logos:solidjs-icon",
  remix: "logos:remix-icon",
  astro: "logos:astro-icon",
  htmx: "logos:htmx-icon",
  vite: "logos:vitejs",
  tailwind: "logos:tailwindcss-icon",

  // Mobile & desktop
  "react-native": "devicon:reactnative",
  expo: "logos:expo-icon",
  flutter: "logos:flutter",
  swiftui: "logos:swift",
  "kotlin-android": "logos:kotlin-icon",
  electron: "logos:electron",
  tauri: "logos:tauri",

  // Backend
  nodejs: "logos:nodejs-icon",
  express: "logos:express",
  nestjs: "logos:nestjs",
  fastify: "logos:fastify-icon",
  hono: "logos:hono",
  bun: "logos:bun",
  deno: "logos:deno",
  django: "logos:django-icon",
  fastapi: "logos:fastapi-icon",
  flask: "logos:flask",
  "spring-boot": "logos:spring-icon",
  rails: "logos:rails",
  laravel: "logos:laravel",
  aspnet: "logos:dotnet",
  "go-server": "logos:go",
  "rust-server": "logos:rust",
  phoenix: "logos:phoenix",
  trpc: "logos:trpc",
  apollo: "logos:apollostack",

  // Compute & networking
  docker: "logos:docker-icon",
  kubernetes: "logos:kubernetes",
  vm: "lucide:hard-drive",
  nginx: "logos:nginx",
  traefik: "logos:traefik-proxy-icon",
  kong: "logos:kong-icon",
  envoy: "logos:envoy-icon",

  // Databases
  postgresql: "logos:postgresql",
  mysql: "logos:mysql-icon",
  mariadb: "logos:mariadb-icon",
  sqlite: "logos:sqlite",
  mongodb: "logos:mongodb-icon",
  cassandra: "logos:cassandra",
  cockroachdb: "si:cockroachlabs",
  neo4j: "logos:neo4j",
  clickhouse: "logos:clickhouse-icon",
  timescaledb: "si:timescale",
  influxdb: "logos:influxdb-icon",
  pgvector: "logos:postgresql",
  qdrant: "logos:qdrant-icon",

  // Cache, search, storage
  redis: "logos:redis",
  valkey: "logos:valkey-icon",
  memcached: "logos:memcached",
  elasticsearch: "logos:elasticsearch",
  opensearch: "logos:opensearch-icon",
  meilisearch: "logos:meilisearch",
  typesense: "logos:typesense-icon",
  minio: "si:minio",

  // Messaging
  kafka: "logos:kafka-icon",
  rabbitmq: "logos:rabbitmq-icon",
  nats: "logos:nats-icon",
  celery: "si:celery",
  bullmq: "lucide:list-ordered",

  // Data & analytics
  spark: "logos:apache-spark",
  airflow: "logos:airflow-icon",
  dbt: "logos:dbt-icon",
  flink: "logos:apache-flink-icon",

  // AI
  ollama: "logos:ollama",
  langchain: "logos:langchain-icon",
  pytorch: "logos:pytorch-icon",

  // Security
  keycloak: "devicon:keycloak",
  vault: "logos:vault-icon",

  // Observability
  prometheus: "logos:prometheus",
  grafana: "logos:grafana",
  opentelemetry: "logos:opentelemetry-icon",
  loki: "devicon:grafanaloki",

  // CI/CD & IaC
  terraform: "logos:terraform-icon",
  pulumi: "logos:pulumi-icon",
  ansible: "logos:ansible",
  jenkins: "logos:jenkins",
  argocd: "logos:argo-icon",

  // SaaS
  vercel: "logos:vercel-icon",
  netlify: "logos:netlify-icon",
  "cloudflare-pages": "si:cloudflarepages",
  "cloudflare-workers": "logos:cloudflare-workers-icon",
  render: "devicon:render",
  railway: "logos:railway",
  flyio: "logos:fly-icon",
  heroku: "logos:heroku-icon",
  digitalocean: "devicon:digitalocean",
  cloudflare: "logos:cloudflare-icon",
  supabase: "logos:supabase-icon",
  firebase: "logos:firebase-icon",
  planetscale: "logos:planetscale",
  neon: "logos:neon-icon",
  "mongodb-atlas": "logos:mongodb-icon",
  upstash: "logos:upstash-icon",
  pinecone: "logos:pinecone-icon",
  snowflake: "logos:snowflake-icon",
  algolia: "logos:algolia",
  "cloudflare-r2": "logos:cloudflare-icon",
  "claude-api": "logos:claude-icon",
  "openai-api": "logos:openai-icon",
  huggingface: "logos:hugging-face-icon",
  auth0: "logos:auth0-icon",
  clerk: "logos:clerk-icon",
  "firebase-auth": "logos:firebase-icon",
  "supabase-auth": "logos:supabase-icon",
  sentry: "logos:sentry-icon",
  datadog: "logos:datadog-icon",
  posthog: "logos:posthog-icon",
  "github-actions": "logos:github-actions",
  "gitlab-ci": "logos:gitlab-icon",
  stripe: "logos:stripe",
  twilio: "logos:twilio-icon",
  sendgrid: "logos:sendgrid-icon",
  resend: "logos:resend-icon",
  "google-maps": "logos:google-maps",

  // AWS (official service icons via the logos set)
  "aws.ec2": "logos:aws-ec2",
  "aws.lambda": "logos:aws-lambda",
  "aws.ecs": "logos:aws-ecs",
  "aws.fargate": "logos:aws-fargate",
  "aws.eks": "logos:aws-eks",
  "aws.amplify": "logos:aws-amplify",
  "aws.s3": "logos:aws-s3",
  "aws.rds": "logos:aws-rds",
  "aws.aurora": "logos:aws-aurora",
  "aws.dynamodb": "logos:aws-dynamodb",
  "aws.elasticache": "logos:aws-elasticache",
  "aws.opensearch": "logos:aws-open-search",
  "aws.apigw": "logos:aws-api-gateway",
  "aws.cloudfront": "logos:aws-cloudfront",
  "aws.alb": "logos:aws-elb",
  "aws.route53": "logos:aws-route53",
  "aws.vpc": "logos:aws-vpc",
  "aws.sqs": "logos:aws-sqs",
  "aws.sns": "logos:aws-sns",
  "aws.eventbridge": "logos:aws-eventbridge",
  "aws.kinesis": "logos:aws-kinesis",
  "aws.step-functions": "logos:aws-step-functions",
  "aws.redshift": "logos:aws-redshift",
  "aws.bedrock": "logos:aws-bedrock",
  "aws.sagemaker": "logos:aws", // no SageMaker icon in any set; generic AWS mark
  "aws.cognito": "logos:aws-cognito",
  "aws.iam": "logos:aws-iam",
  "aws.secrets-manager": "logos:aws-secrets-manager",
  "aws.cloudwatch": "logos:aws-cloudwatch",
  "aws.ses": "logos:aws-ses",

  // Google Cloud (service icons where they exist, otherwise the Google Cloud mark)
  "gcp.compute-engine": "logos:google-cloud",
  "gcp.cloud-run": "logos:google-cloud-run",
  "gcp.cloud-functions": "logos:google-cloud-functions",
  "gcp.gke": "logos:google-cloud",
  "gcp.app-engine": "logos:google-cloud",
  "gcp.cloud-sql": "logos:google-cloud",
  "gcp.firestore": "logos:firebase-icon",
  "gcp.spanner": "si:googlecloudspanner",
  "gcp.memorystore": "logos:google-cloud",
  "gcp.gcs": "si:googlecloudstorage",
  "gcp.pubsub": "si:googlepubsub",
  "gcp.bigquery": "si:googlebigquery",
  "gcp.vertex-ai": "si:googlegemini",
  "gcp.cloud-load-balancing": "logos:google-cloud",
  "gcp.cloud-cdn": "logos:google-cloud",

  // Azure (no per-service icons in these sets; the Azure mark, SQL has its own)
  "azure.vm": "logos:azure-icon",
  "azure.functions": "logos:azure-icon",
  "azure.aks": "logos:azure-icon",
  "azure.container-apps": "logos:azure-icon",
  "azure.app-service": "logos:azure-icon",
  "azure.sql-database": "devicon:azuresqldatabase",
  "azure.cosmos-db": "logos:azure-icon",
  "azure.cache-redis": "logos:azure-icon",
  "azure.blob-storage": "logos:azure-icon",
  "azure.service-bus": "logos:azure-icon",
  "azure.event-hubs": "logos:azure-icon",
  "azure.front-door": "logos:azure-icon",
  "azure.api-management": "logos:azure-icon",
  "azure.openai": "logos:azure-icon",
  "azure.entra-id": "logos:azure-icon",
  "azure.monitor": "logos:azure-icon",
};

const iconify = {
  logos: require("@iconify-json/logos/icons.json"),
  devicon: require("@iconify-json/devicon/icons.json"),
  lucide: require("@iconify-json/lucide/icons.json"),
};
const simpleIcons = Object.fromEntries(
  Object.values(await import("simple-icons")).map((i) => [i.slug, i]),
);

function fromIconify(set, name) {
  const json = iconify[set];
  let icon = json.icons[name];
  if (!icon && json.aliases?.[name]) icon = json.icons[json.aliases[name].parent];
  if (!icon) return null;
  const w = icon.width ?? json.width ?? 16;
  const h = icon.height ?? json.height ?? 16;
  const x = icon.left ?? json.left ?? 0;
  const y = icon.top ?? json.top ?? 0;
  let body = icon.body;
  // Glyphs are drawn white on a coloured tile; an <img> can't inherit currentColor
  if (set === "lucide") body = body.replaceAll("currentColor", "#ffffff");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${w} ${h}">${body}</svg>`;
}

function fromSimpleIcons(slug) {
  const icon = simpleIcons[slug];
  if (!icon) return null;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#${icon.hex}" d="${icon.path}"/></svg>`;
}

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

const entries = [];
const problems = [];

for (const id of Object.keys(CATALOG)) {
  const spec = ICON_MAP[id];
  if (!spec) {
    problems.push(`no icon mapped for "${id}" (it will show a text badge)`);
    continue;
  }
  const [source, name] = spec.split(":");
  const svg = source === "si" ? fromSimpleIcons(name) : fromIconify(source, name);
  if (!svg) {
    problems.push(`"${spec}" not found for "${id}"`);
    continue;
  }
  fs.writeFileSync(path.join(outDir, `${id}.svg`), svg + "\n");
  entries.push([id, source === "lucide" ? "glyph" : "brand"]);
}

for (const id of Object.keys(ICON_MAP)) {
  if (!CATALOG[id]) problems.push(`ICON_MAP has "${id}", which is not in the catalog`);
}

const ts = `// Generated by scripts/build-icons.mjs. Do not edit; run \`npm run icons\`.

export type IconKind = "brand" | "glyph";

export const ICONS: Record<string, IconKind> = {
${entries.map(([id, kind]) => `  ${JSON.stringify(id)}: ${JSON.stringify(kind)},`).join("\n")}
};
`;
fs.writeFileSync(outTs, ts);

console.log(`Wrote ${entries.length} icons to ${path.relative(root, outDir)}/`);
if (problems.length) {
  console.warn(problems.map((p) => `  ! ${p}`).join("\n"));
  process.exitCode = 1;
}
