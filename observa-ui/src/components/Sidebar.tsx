
import { useState } from "react";
import "./Sidebar.scss";

interface SidebarProps {
    activeDashboard: string;
    dashboards: string[];
    onNavigate: (dashboard: string) => void;
    onCreateDashboard: (name: string) => void;
    onRenameDashboard: (oldName: string, newName: string) => void;
    onDeleteDashboard: (name: string) => void;
}

const Sidebar = ({
                     activeDashboard,
                     dashboards,
                     onNavigate,
                     onCreateDashboard,
                     onRenameDashboard,
                     onDeleteDashboard
                 }: SidebarProps) => {
    const [showCreateInput, setShowCreateInput] = useState(false);
    const [dashboardName, setDashboardName] = useState("");
    const [error, setError] = useState("");

    const handleCreate = (event: React.FormEvent) => {
        event.preventDefault();

        const name = dashboardName.trim();

        if (!name) {
            setError("Enter a dashboard name.");
            return;
        }

        if (
            dashboards.some(
                item => item.toLowerCase() === name.toLowerCase()
            )
        ) {
            setError("A dashboard with this name already exists.");
            return;
        }

        onCreateDashboard(name);
        setDashboardName("");
        setError("");
        setShowCreateInput(false);
    };

    const handleRename = (currentName: string) => {
        const newName = window.prompt(
            "Enter the new dashboard name:",
            currentName
        );

        if (newName === null) return;

        const name = newName.trim();

        if (!name) {
            window.alert("Dashboard name cannot be empty.");
            return;
        }

        if (
            dashboards.some(
                item =>
                    item !== currentName &&
                    item.toLowerCase() === name.toLowerCase()
            )
        ) {
            window.alert("A dashboard with this name already exists.");
            return;
        }

        onRenameDashboard(currentName, name);
    };

    const handleDelete = (name: string) => {
        if (
            window.confirm(
                `Delete "${name}" and all its saved widgets?`
            )
        ) {
            onDeleteDashboard(name);
        }
    };

    return (
        <aside className="sidebar">
            <div className="sidebar-brand">
                <div className="brand-icon">O</div>
                <span>Observa</span>
            </div>

            <div className="sidebar-section">
                <span className="section-label">WORKSPACE</span>

                <button
                    className={`sidebar-item ${
                        activeDashboard === "Overview" ? "active" : ""
                    }`}
                    onClick={() => onNavigate("Overview")}
                >
                    <span className="nav-icon">◫</span>
                    <span>Overview</span>
                </button>
            </div>

            <div className="sidebar-section">
                <div className="section-heading">
                    <span className="section-label">MY DASHBOARDS</span>

                    <button
                        className="add-button"
                        onClick={() => {
                            setShowCreateInput(previous => !previous);
                            setError("");
                        }}
                        title="Create dashboard"
                    >
                        +
                    </button>
                </div>

                {showCreateInput && (
                    <form
                        className="dashboard-create-form"
                        onSubmit={handleCreate}
                    >
                        <input
                            autoFocus
                            value={dashboardName}
                            onChange={event => {
                                setDashboardName(event.target.value);
                                setError("");
                            }}
                            placeholder="Dashboard name"
                        />

                        <div className="dashboard-create-actions">
                            <button type="submit">Create</button>
                            <button
                                type="button"
                                onClick={() => {
                                    setShowCreateInput(false);
                                    setDashboardName("");
                                    setError("");
                                }}
                            >
                                Cancel
                            </button>
                        </div>

                        {error && (
                            <p className="dashboard-create-error">{error}</p>
                        )}
                    </form>
                )}

                {dashboards
                    .filter(dashboard => dashboard !== "Overview")
                    .map(dashboard => (
                        <div
                            className="dashboard-nav-row"
                            key={dashboard}
                        >
                            <button
                                className={`sidebar-item dashboard-nav-item ${
                                    activeDashboard === dashboard ? "active" : ""
                                }`}
                                onClick={() => onNavigate(dashboard)}
                            >
                                <span className="nav-icon">▦</span>
                                <span className="dashboard-nav-name">
                                    {dashboard}
                                </span>
                            </button>

                            <div className="dashboard-actions">
                                <button
                                    title="Rename dashboard"
                                    onClick={() => handleRename(dashboard)}
                                >
                                    ✎
                                </button>

                                <button
                                    title="Delete dashboard"
                                    onClick={() => handleDelete(dashboard)}
                                >
                                    ×
                                </button>
                            </div>
                        </div>
                    ))}
            </div>

            <div className="sidebar-footer">
                <div className="connection-indicator" />
                <span>Application connected</span>
            </div>
        </aside>
    );
};

export default Sidebar;
