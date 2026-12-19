import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import UserMenu from "./components/UserMenu";
import HeroDiagram from "./landing/HeroDiagram";
import ServiceIcon from "./blueprints/ServiceIcon";
import { CATALOG, CATEGORY_LABELS, type Category } from "./blueprints/catalog";
import { API_URL, logoutRequest, type User } from "./api";
import "./HomePage.css";

// What the catalog section shows: a few familiar names from each kind of component
const SHOWCASE: { category: Category; ids: string[] }[] = [
    { category: "frontend", ids: ["react", "nextjs", "vue", "svelte", "angular"] },
    { category: "backend", ids: ["nodejs", "fastapi", "django", "spring-boot", "rails"] },
    { category: "database", ids: ["postgresql", "mysql", "mongodb", "aws.dynamodb", "supabase"] },
    { category: "cache", ids: ["redis", "memcached", "aws.elasticache", "upstash"] },
    { category: "messaging", ids: ["kafka", "rabbitmq", "aws.sqs", "gcp.pubsub"] },
    { category: "hosting", ids: ["vercel", "render", "flyio", "heroku"] },
    { category: "security", ids: ["auth0", "clerk", "aws.cognito", "keycloak"] },
    { category: "ai", ids: ["claude-api", "openai-api", "huggingface", "ollama"] },
];

const SERVICE_COUNT = Object.keys(CATALOG).length;

export default function HomePage() {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`${API_URL}/google_auth/me`, { credentials: "include" })
            .then((res) => (res.ok ? res.json() : null))
            .then(setUser)
            .catch(() => setUser(null))
            .finally(() => setLoading(false));
    }, []);

    const logout = async () => {
        await logoutRequest();
        setUser(null);
    };

    const startTo = user ? "/projects" : "/login";

    return (
        <div className="home">
            <header className="home-nav">
                <Link to="/" className="wordmark">
                    Foundry
                </Link>
                <div className="home-nav__actions">
                    {loading ? null : user ? (
                        <UserMenu user={user} onLogout={logout} startTo="/projects" />
                    ) : (
                        <>
                            <Link className="home-nav__login" to="/login">
                                Log in
                            </Link>
                            <Link className="btn" to="/login">
                                Start a design
                            </Link>
                        </>
                    )}
                </div>
            </header>

            <main>
                <section className="hero">
                    <h1 className="hero__title">Plan the system before you build&nbsp;it.</h1>
                    <div className="hero__body">
                        <p>
                            Foundry is a canvas for system design. Drag in the services, databases and queues
                            you plan to use, connect them, and every change saves to your account.
                        </p>
                        <div className="hero__actions">
                            <Link className="btn btn--large" to={startTo}>
                                {user ? "Open your designs" : "Start a design"}
                            </Link>
                            {!user && <span className="hero__note">Free. Sign in with Google.</span>}
                        </div>
                    </div>
                </section>

                <figure className="drawing">
                    <div className="drawing__sheet">
                        <HeroDiagram />
                        <div className="title-block drawing__block">
                            <div className="title-block__row">
                                <div className="title-block__field">
                                    <span className="title-block__label">Project</span>
                                    <span className="title-block__value title-block__value--name">
                                        Online store checkout
                                    </span>
                                </div>
                            </div>
                            <div className="title-block__row">
                                <div className="title-block__field">
                                    <span className="title-block__label">Components</span>
                                    <span className="title-block__value">7</span>
                                </div>
                                <div className="title-block__field">
                                    <span className="title-block__label">Connections</span>
                                    <span className="title-block__value">6</span>
                                </div>
                                <div className="title-block__field">
                                    <span className="title-block__label">Status</span>
                                    <span className="title-block__value">Saved</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <figcaption>This diagram is live. Drag a component to move it.</figcaption>
                </figure>

                <section className="catalog">
                    <div className="catalog__intro">
                        <h2>Draw with the tools you actually use</h2>
                        <p>
                            {SERVICE_COUNT} components, each with its real logo: from PostgreSQL and Redis to AWS
                            Lambda, Stripe and the Claude API. Searching for “queue” finds Kafka, RabbitMQ and SQS.
                        </p>
                    </div>
                    <dl className="catalog__list">
                        {SHOWCASE.map(({ category, ids }) => (
                            <div className="catalog__row" key={category}>
                                <dt>{CATEGORY_LABELS[category]}</dt>
                                <dd>
                                    <ul>
                                        {ids
                                            .map((id) => CATALOG[id])
                                            .filter(Boolean)
                                            .map((def) => (
                                                <li key={def.id}>
                                                    <ServiceIcon def={def} size={22} />
                                                    {def.label}
                                                </li>
                                            ))}
                                    </ul>
                                </dd>
                            </div>
                        ))}
                    </dl>
                </section>
            </main>

            <footer className="home-footer">
                <span className="wordmark">Foundry</span>
                <span>A planner for software systems.</span>
            </footer>
        </div>
    );
}
