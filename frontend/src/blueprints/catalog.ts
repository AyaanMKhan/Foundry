/** Who makes or hosts it. "oss" = open source / self-hostable, "saas" = a hosted third-party product. */
export type Provider = "aws" | "gcp" | "azure" | "oss" | "saas" | "generic";

export type Category =
  | "client"
  | "frontend"
  | "mobile"
  | "backend"
  | "compute"
  | "hosting"
  | "network"
  | "database"
  | "cache"
  | "search"
  | "storage"
  | "messaging"
  | "analytics"
  | "ai"
  | "security"
  | "observability"
  | "devops"
  | "thirdparty";

export type ServiceDef = {
  /** Stable id stored in blueprint JSON. Never change one once it has been saved. */
  id: string;
  provider: Provider;
  label: string;
  /** Shown in the badge when there is no icon. */
  short: string;
  category: Category;
  /** Extra search words, e.g. "postgres sql relational". */
  tags?: string;
  /** Optional path to an SVG, e.g. "/icons/aws/lambda.svg" (served from public/). */
  icon?: string;
};

/** Sidebar order and display names. */
export const CATEGORIES: { id: Category; label: string; color: string }[] = [
  { id: "client", label: "Clients & users", color: "#64748B" },
  { id: "frontend", label: "Frontend", color: "#0284C7" },
  { id: "mobile", label: "Mobile & desktop", color: "#0891B2" },
  { id: "backend", label: "Backend frameworks", color: "#16A34A" },
  { id: "compute", label: "Compute & containers", color: "#ED7100" },
  { id: "hosting", label: "Hosting & PaaS", color: "#475569" },
  { id: "network", label: "Networking & APIs", color: "#8C4FFF" },
  { id: "database", label: "Databases", color: "#C925D1" },
  { id: "cache", label: "Caching", color: "#DC2626" },
  { id: "search", label: "Search", color: "#A16207" },
  { id: "storage", label: "File & object storage", color: "#65A30D" },
  { id: "messaging", label: "Queues & streaming", color: "#E7157B" },
  { id: "analytics", label: "Data & analytics", color: "#4F46E5" },
  { id: "ai", label: "AI & ML", color: "#C2410C" },
  { id: "security", label: "Auth & security", color: "#BE123C" },
  { id: "observability", label: "Monitoring & logging", color: "#0D9488" },
  { id: "devops", label: "CI/CD & infra as code", color: "#1D4ED8" },
  { id: "thirdparty", label: "Third-party APIs", color: "#7C3AED" },
];

export const CATEGORY_COLORS = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c.color]),
) as Record<Category, string>;

export const CATEGORY_LABELS = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c.label]),
) as Record<Category, string>;

export const PROVIDER_LABELS: Record<Provider, string> = {
  aws: "AWS",
  gcp: "Google Cloud",
  azure: "Azure",
  oss: "Open source",
  saas: "SaaS",
  generic: "Generic",
};

type Row = [key: string, label: string, short: string, category: Category, tags?: string];

/** Cloud services get "<provider>.<key>" ids; everything else uses the bare key. */
function group(provider: Provider, rows: Row[]): ServiceDef[] {
  const cloud = provider === "aws" || provider === "gcp" || provider === "azure";
  return rows.map(([key, label, short, category, tags]) => ({
    id: cloud ? `${provider}.${key}` : key,
    provider,
    label,
    short,
    category,
    tags,
  }));
}

const SERVICES: ServiceDef[] = [
  // ---------- Generic building blocks ----------
  ...group("generic", [
    ["user", "User", "USR", "client", "person customer actor"],
    ["browser", "Web browser", "WEB", "client", "client spa"],
    ["mobile-client", "Mobile app", "APP", "client", "ios android phone"],
    ["desktop-client", "Desktop app", "DSK", "client"],
    ["iot-device", "IoT device", "IoT", "client", "sensor embedded"],
    ["admin", "Admin / internal tool", "ADM", "client", "backoffice dashboard"],
    ["external-system", "External system", "EXT", "client", "partner integration webhook"],
    ["api-service", "API service", "API", "backend", "rest microservice server"],
    ["worker", "Background worker", "WRK", "backend", "job consumer cron"],
    ["cron", "Scheduled job", "CRN", "backend", "cron scheduler batch"],
    ["websocket", "WebSocket server", "WS", "network", "realtime socket"],
    ["rest-api", "REST API", "REST", "network", "http json"],
    ["graphql-api", "GraphQL API", "GQL", "network", "apollo"],
    ["grpc", "gRPC service", "gRPC", "network", "protobuf rpc"],
    ["webhook", "Webhook", "HOOK", "network", "callback"],
    ["load-balancer", "Load balancer", "LB", "network"],
    ["cdn", "CDN", "CDN", "network", "edge cache static"],
    ["dns", "DNS", "DNS", "network", "domain"],
    ["sql-db", "SQL database", "SQL", "database", "relational rdbms"],
    ["nosql-db", "NoSQL database", "NoSQL", "database", "document key value"],
    ["object-store", "Object storage", "OBJ", "storage", "blob files bucket"],
  ]),

  // ---------- Frontend ----------
  ...group("oss", [
    ["react", "React", "Re", "frontend", "jsx spa"],
    ["nextjs", "Next.js", "NX", "frontend", "react ssr vercel"],
    ["vue", "Vue", "Vue", "frontend", "vuejs"],
    ["nuxt", "Nuxt", "Nux", "frontend", "vue ssr"],
    ["angular", "Angular", "Ng", "frontend"],
    ["svelte", "Svelte / SvelteKit", "Sv", "frontend", "sveltekit"],
    ["solid", "SolidJS", "So", "frontend"],
    ["remix", "Remix / React Router", "RR", "frontend", "react router"],
    ["astro", "Astro", "Ast", "frontend", "static site"],
    ["htmx", "htmx", "hx", "frontend", "hypermedia"],
    ["vite", "Vite", "Vi", "frontend", "bundler build"],
    ["tailwind", "Tailwind CSS", "TW", "frontend", "css styling"],

    // ---------- Mobile & desktop ----------
    ["react-native", "React Native", "RN", "mobile", "expo ios android"],
    ["expo", "Expo", "EXP", "mobile", "react native"],
    ["flutter", "Flutter", "Flu", "mobile", "dart ios android"],
    ["swiftui", "Swift / SwiftUI", "SW", "mobile", "ios apple"],
    ["kotlin-android", "Kotlin / Jetpack Compose", "KT", "mobile", "android"],
    ["electron", "Electron", "Ele", "mobile", "desktop"],
    ["tauri", "Tauri", "Tau", "mobile", "desktop rust"],

    // ---------- Backend frameworks ----------
    ["nodejs", "Node.js", "Node", "backend", "javascript runtime"],
    ["express", "Express", "Ex", "backend", "node javascript"],
    ["nestjs", "NestJS", "Nest", "backend", "node typescript"],
    ["fastify", "Fastify", "Fy", "backend", "node"],
    ["hono", "Hono", "Ho", "backend", "edge bun node"],
    ["bun", "Bun", "Bun", "backend", "javascript runtime"],
    ["deno", "Deno", "Deno", "backend", "javascript runtime"],
    ["django", "Django", "Dj", "backend", "python"],
    ["fastapi", "FastAPI", "FA", "backend", "python"],
    ["flask", "Flask", "Fl", "backend", "python"],
    ["spring-boot", "Spring Boot", "Spr", "backend", "java kotlin"],
    ["rails", "Ruby on Rails", "RoR", "backend", "ruby"],
    ["laravel", "Laravel", "Lv", "backend", "php"],
    ["aspnet", "ASP.NET Core", ".NET", "backend", "c# dotnet csharp"],
    ["go-server", "Go (Gin / Echo / net/http)", "Go", "backend", "golang gin echo fiber"],
    ["rust-server", "Rust (Axum / Actix)", "Rs", "backend", "axum actix"],
    ["phoenix", "Elixir / Phoenix", "Phx", "backend", "elixir erlang"],
    ["trpc", "tRPC", "tRPC", "network", "typescript rpc"],
    ["apollo", "Apollo Server", "Apo", "network", "graphql"],

    // ---------- Compute & containers ----------
    ["docker", "Docker", "Dkr", "compute", "container"],
    ["kubernetes", "Kubernetes", "K8s", "compute", "k8s container orchestration"],
    ["vm", "Virtual machine", "VM", "compute", "server linux"],

    // ---------- Networking ----------
    ["nginx", "Nginx", "Ngx", "network", "reverse proxy web server"],
    ["traefik", "Traefik", "Trf", "network", "reverse proxy ingress"],
    ["kong", "Kong", "Kng", "network", "api gateway"],
    ["envoy", "Envoy", "Env", "network", "proxy service mesh"],

    // ---------- Databases ----------
    ["postgresql", "PostgreSQL", "PG", "database", "postgres sql relational"],
    ["mysql", "MySQL", "My", "database", "sql relational"],
    ["mariadb", "MariaDB", "Mar", "database", "sql mysql relational"],
    ["sqlite", "SQLite", "SQL", "database", "sql embedded"],
    ["mongodb", "MongoDB", "Mon", "database", "nosql document"],
    ["cassandra", "Cassandra", "Cas", "database", "nosql wide column"],
    ["cockroachdb", "CockroachDB", "CRDB", "database", "sql distributed"],
    ["neo4j", "Neo4j", "Neo", "database", "graph"],
    ["clickhouse", "ClickHouse", "CH", "database", "olap analytics columnar"],
    ["timescaledb", "TimescaleDB", "TS", "database", "time series postgres"],
    ["influxdb", "InfluxDB", "Inf", "database", "time series"],
    ["pgvector", "pgvector", "pgv", "database", "vector embeddings postgres"],
    ["qdrant", "Qdrant", "Qd", "database", "vector embeddings"],

    // ---------- Cache ----------
    ["redis", "Redis", "Rds", "cache", "cache key value pubsub"],
    ["valkey", "Valkey", "Vk", "cache", "redis"],
    ["memcached", "Memcached", "Mem", "cache"],

    // ---------- Search ----------
    ["elasticsearch", "Elasticsearch", "ES", "search", "elk full text"],
    ["opensearch", "OpenSearch", "OS", "search", "full text"],
    ["meilisearch", "Meilisearch", "Mei", "search", "full text"],
    ["typesense", "Typesense", "Ty", "search", "full text"],

    // ---------- Storage ----------
    ["minio", "MinIO", "MIO", "storage", "s3 object"],

    // ---------- Messaging ----------
    ["kafka", "Apache Kafka", "Kfk", "messaging", "stream event log"],
    ["rabbitmq", "RabbitMQ", "RMQ", "messaging", "queue amqp"],
    ["nats", "NATS", "NATS", "messaging", "pubsub"],
    ["celery", "Celery", "Cel", "messaging", "python task queue"],
    ["bullmq", "BullMQ", "Bull", "messaging", "node job queue redis"],

    // ---------- Data & analytics ----------
    ["spark", "Apache Spark", "Spk", "analytics", "big data batch"],
    ["airflow", "Apache Airflow", "Air", "analytics", "etl pipeline orchestration"],
    ["dbt", "dbt", "dbt", "analytics", "transform sql"],
    ["flink", "Apache Flink", "Flk", "analytics", "stream processing"],

    // ---------- AI & ML ----------
    ["ollama", "Ollama", "Oll", "ai", "local llm"],
    ["langchain", "LangChain", "LC", "ai", "llm agents"],
    ["pytorch", "PyTorch", "PT", "ai", "ml model training"],

    // ---------- Security ----------
    ["keycloak", "Keycloak", "KC", "security", "auth sso oidc"],
    ["vault", "HashiCorp Vault", "Vlt", "security", "secrets"],

    // ---------- Observability ----------
    ["prometheus", "Prometheus", "Prm", "observability", "metrics"],
    ["grafana", "Grafana", "Gfn", "observability", "dashboards metrics"],
    ["opentelemetry", "OpenTelemetry", "OTel", "observability", "tracing"],
    ["loki", "Loki", "Lki", "observability", "logs"],

    // ---------- CI/CD & IaC ----------
    ["terraform", "Terraform", "TF", "devops", "iac infrastructure"],
    ["pulumi", "Pulumi", "Pul", "devops", "iac infrastructure"],
    ["ansible", "Ansible", "Ans", "devops", "config"],
    ["jenkins", "Jenkins", "Jnk", "devops", "ci"],
    ["argocd", "Argo CD", "Argo", "devops", "gitops kubernetes cd"],
  ]),

  // ---------- Hosted / SaaS ----------
  ...group("saas", [
    ["vercel", "Vercel", "Vcl", "hosting", "nextjs serverless"],
    ["netlify", "Netlify", "Ntl", "hosting", "static jamstack"],
    ["cloudflare-pages", "Cloudflare Pages", "CFP", "hosting", "static"],
    ["cloudflare-workers", "Cloudflare Workers", "CFW", "compute", "edge serverless"],
    ["render", "Render", "Rnd", "hosting", "paas"],
    ["railway", "Railway", "Rwy", "hosting", "paas"],
    ["flyio", "Fly.io", "Fly", "hosting", "paas edge"],
    ["heroku", "Heroku", "Hk", "hosting", "paas"],
    ["digitalocean", "DigitalOcean", "DO", "hosting", "droplet vps"],
    ["cloudflare", "Cloudflare", "CF", "network", "cdn dns waf"],

    ["supabase", "Supabase", "Supa", "database", "postgres auth storage"],
    ["firebase", "Firebase", "FB", "database", "firestore realtime google"],
    ["planetscale", "PlanetScale", "PS", "database", "mysql postgres serverless"],
    ["neon", "Neon", "Neon", "database", "postgres serverless"],
    ["mongodb-atlas", "MongoDB Atlas", "Atl", "database", "mongo nosql"],
    ["upstash", "Upstash", "Ups", "cache", "redis serverless"],
    ["pinecone", "Pinecone", "Pc", "database", "vector embeddings"],
    ["snowflake", "Snowflake", "Snow", "analytics", "data warehouse"],
    ["algolia", "Algolia", "Alg", "search", "full text"],
    ["cloudflare-r2", "Cloudflare R2", "R2", "storage", "object s3"],

    ["claude-api", "Claude API", "CL", "ai", "anthropic llm"],
    ["openai-api", "OpenAI API", "OAI", "ai", "llm gpt"],
    ["huggingface", "Hugging Face", "HF", "ai", "models inference"],

    ["auth0", "Auth0", "A0", "security", "auth sso oauth"],
    ["clerk", "Clerk", "Clk", "security", "auth"],
    ["firebase-auth", "Firebase Auth", "FBA", "security", "auth google"],
    ["supabase-auth", "Supabase Auth", "SBA", "security", "auth"],

    ["sentry", "Sentry", "Snt", "observability", "errors"],
    ["datadog", "Datadog", "DD", "observability", "apm metrics logs"],
    ["posthog", "PostHog", "PH", "analytics", "product analytics"],

    ["github-actions", "GitHub Actions", "GHA", "devops", "ci cd"],
    ["gitlab-ci", "GitLab CI", "GLC", "devops", "ci cd"],

    ["stripe", "Stripe", "Str", "thirdparty", "payments billing"],
    ["twilio", "Twilio", "Twl", "thirdparty", "sms voice"],
    ["sendgrid", "SendGrid", "SG", "thirdparty", "email"],
    ["resend", "Resend", "Rsn", "thirdparty", "email"],
    ["google-maps", "Google Maps API", "Map", "thirdparty", "maps geolocation"],
  ]),

  // ---------- AWS ----------
  ...group("aws", [
    ["ec2", "EC2", "EC2", "compute", "vm server"],
    ["lambda", "Lambda", "λ", "compute", "serverless function"],
    ["ecs", "ECS", "ECS", "compute", "container"],
    ["fargate", "Fargate", "Fgt", "compute", "container serverless"],
    ["eks", "EKS", "EKS", "compute", "kubernetes"],
    ["amplify", "Amplify", "Amp", "hosting", "frontend"],
    ["s3", "S3", "S3", "storage", "object bucket"],
    ["rds", "RDS", "RDS", "database", "sql postgres mysql"],
    ["aurora", "Aurora", "Aur", "database", "sql postgres mysql"],
    ["dynamodb", "DynamoDB", "DDB", "database", "nosql key value"],
    ["elasticache", "ElastiCache", "EC", "cache", "redis memcached"],
    ["opensearch", "OpenSearch Service", "AOS", "search", "elasticsearch"],
    ["apigw", "API Gateway", "API", "network", "rest http"],
    ["cloudfront", "CloudFront", "CF", "network", "cdn"],
    ["alb", "Load Balancer", "ALB", "network", "elb"],
    ["route53", "Route 53", "R53", "network", "dns"],
    ["vpc", "VPC", "VPC", "network", "subnet"],
    ["sqs", "SQS", "SQS", "messaging", "queue"],
    ["sns", "SNS", "SNS", "messaging", "pubsub notifications"],
    ["eventbridge", "EventBridge", "EB", "messaging", "events bus"],
    ["kinesis", "Kinesis", "Kin", "messaging", "stream"],
    ["step-functions", "Step Functions", "SF", "backend", "workflow orchestration"],
    ["redshift", "Redshift", "RS", "analytics", "data warehouse"],
    ["bedrock", "Bedrock", "Bed", "ai", "llm"],
    ["sagemaker", "SageMaker", "SM", "ai", "ml"],
    ["cognito", "Cognito", "COG", "security", "auth"],
    ["iam", "IAM", "IAM", "security", "permissions"],
    ["secrets-manager", "Secrets Manager", "SEC", "security", "secrets"],
    ["cloudwatch", "CloudWatch", "CW", "observability", "logs metrics"],
    ["ses", "SES", "SES", "thirdparty", "email"],
  ]),

  // ---------- Google Cloud ----------
  ...group("gcp", [
    ["compute-engine", "Compute Engine", "GCE", "compute", "vm"],
    ["cloud-run", "Cloud Run", "Run", "compute", "container serverless"],
    ["cloud-functions", "Cloud Functions", "Fn", "compute", "serverless"],
    ["gke", "GKE", "GKE", "compute", "kubernetes"],
    ["app-engine", "App Engine", "GAE", "hosting", "paas"],
    ["cloud-sql", "Cloud SQL", "CSQL", "database", "postgres mysql"],
    ["firestore", "Firestore", "FS", "database", "nosql document"],
    ["spanner", "Spanner", "Spn", "database", "sql distributed"],
    ["memorystore", "Memorystore", "MS", "cache", "redis"],
    ["gcs", "Cloud Storage", "GCS", "storage", "object bucket"],
    ["pubsub", "Pub/Sub", "P/S", "messaging", "queue events"],
    ["bigquery", "BigQuery", "BQ", "analytics", "data warehouse"],
    ["vertex-ai", "Vertex AI", "VAI", "ai", "ml llm gemini"],
    ["cloud-load-balancing", "Cloud Load Balancing", "GLB", "network"],
    ["cloud-cdn", "Cloud CDN", "CDN", "network"],
  ]),

  // ---------- Azure ----------
  ...group("azure", [
    ["vm", "Virtual Machines", "AVM", "compute"],
    ["functions", "Functions", "AzF", "compute", "serverless"],
    ["aks", "AKS", "AKS", "compute", "kubernetes"],
    ["container-apps", "Container Apps", "ACA", "compute", "container serverless"],
    ["app-service", "App Service", "APS", "hosting", "paas"],
    ["sql-database", "SQL Database", "ASQL", "database", "sql server"],
    ["cosmos-db", "Cosmos DB", "Cos", "database", "nosql"],
    ["cache-redis", "Cache for Redis", "ACR", "cache", "redis"],
    ["blob-storage", "Blob Storage", "Blob", "storage", "object"],
    ["service-bus", "Service Bus", "SB", "messaging", "queue"],
    ["event-hubs", "Event Hubs", "EH", "messaging", "stream kafka"],
    ["front-door", "Front Door", "AFD", "network", "cdn load balancer"],
    ["api-management", "API Management", "APIM", "network", "api gateway"],
    ["openai", "Azure OpenAI", "AOAI", "ai", "llm"],
    ["entra-id", "Entra ID", "Ent", "security", "auth active directory"],
    ["monitor", "Monitor", "Mon", "observability", "logs metrics"],
  ]),
];

export const CATALOG: Record<string, ServiceDef> = Object.fromEntries(
  SERVICES.map((def) => [def.id, def]),
);

const CLOUD: Provider[] = ["aws", "gcp", "azure"];

/**
 * Second line on a node. Named nodes show what they are ("Lambda on AWS");
 * unnamed ones already show the service as their name, so they show where
 * it runs (cloud) or what kind of thing it is.
 */
export function describe(def: ServiceDef, hasCustomName = false): string {
  const cloud = CLOUD.includes(def.provider);
  if (hasCustomName) return cloud ? `${def.label} on ${PROVIDER_LABELS[def.provider]}` : def.label;
  return cloud ? PROVIDER_LABELS[def.provider] : CATEGORY_LABELS[def.category];
}
