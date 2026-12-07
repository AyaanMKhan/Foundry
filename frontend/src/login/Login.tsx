import "./Login.css";

export default function Login() {
    const googleLogin = () => {
        window.location.assign("/api/google_auth/login");
    };

    return (
        <div className="login-page">
            <button onClick={googleLogin}>Login with Google</button>
        </div>
    );
}