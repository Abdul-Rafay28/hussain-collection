import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { apiFetch } from "../config/api";

function ProtectedRoute({ children }) {
    const [authStatus, setAuthStatus] = useState("checking");
    const [authError, setAuthError] = useState("");
    const [checkedPath, setCheckedPath] = useState("");
    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        let isActive = true;

        const checkAuth = async () => {
            try {
                const result = await apiFetch(
                    "/check-auth",
                    {
                        method: "GET",
                    }
                );

                const res = await result.json();

                if (!isActive) return;

                if (result.ok && res.success) {
                    setAuthError("");
                    setAuthStatus("authenticated");
                } else {
                    setAuthError(res.message || "Your session has expired. Please log in again.");
                    setAuthStatus("unauthenticated");
                }
            } catch (error) {
                if (!isActive) return;

                console.error("Authentication error:", error);
                setAuthError("Unable to verify your session. Please log in again.");
                setAuthStatus("unauthenticated");
            } finally {
                if (isActive) {
                    setCheckedPath(location.pathname);
                }
            }
        };

        setAuthStatus("checking");
        checkAuth();

        return () => {
            isActive = false;
        };
    }, [location.pathname]);

    if (authStatus === "checking" || checkedPath !== location.pathname) {
        return <p>Loading...</p>;
    }

    if (authStatus === "unauthenticated") {
        return (
            <div className="delete-order-modal" role="presentation">
                <section
                    className="delete-order-modal__panel"
                    role="alertdialog"
                    aria-modal="true"
                    aria-labelledby="session-expired-title"
                    aria-describedby="session-expired-description"
                >
                    <span className="delete-order-modal__mark" aria-hidden="true">!</span>
                    <div className="delete-order-modal__content">
                        <span className="delete-order-modal__eyebrow">Session Expired</span>
                        <h2 id="session-expired-title">Authentication required</h2>
                        <p id="session-expired-description">{authError}</p>
                    </div>
                    <footer className="delete-order-modal__actions">
                        <button
                            className="delete-order-modal__confirm"
                            type="button"
                            onClick={() => navigate('/login', { replace: true })}
                        >
                            Go to Login
                        </button>
                    </footer>
                </section>
            </div>
        );
    }

    return children;
}

export default ProtectedRoute;
