import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import UserMenu from "./components/UserMenu";
import { API_URL, logoutRequest, type User } from "./api";
import "./HomePage.css";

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

    return (
        <div className="home-page">
            {loading ? null : user ? (
                <UserMenu user={user} onLogout={logout} startTo="/projects" />
            ) : (
                <Link className="login-btn" to="/login">
                    Login
                </Link>
            )}
        </div>
    );
}
