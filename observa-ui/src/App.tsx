
import { useEffect, useState } from "react";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import Dashboard from "./pages/Dashboard";
import MetricExplorer from "./components/MetricExplorer";
import "./App.scss";

const STORAGE_KEY = "observa-dashboards";

const loadDashboards = (): string[] => {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        const parsed = saved ? JSON.parse(saved) : ["Overview"];

        if (Array.isArray(parsed) && parsed.includes("Overview")) {
            return parsed.filter(
                (name): name is string =>
                    typeof name === "string" && name.trim().length > 0
            );
        }
    } catch {
        // Use the default dashboard if saved data is invalid.
    }

    return ["Overview"];
};

const App = () => {
    const [dashboards, setDashboards] = useState<string[]>(loadDashboards);
    const [activeDashboard, setActiveDashboard] = useState("Overview");
    const [showMetricExplorer, setShowMetricExplorer] = useState(true);

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(dashboards));
    }, [dashboards]);

    const createDashboard = (name: string) => {
        const dashboardName = name.trim();

        if (
            !dashboardName ||
            dashboards.some(
                item => item.toLowerCase() === dashboardName.toLowerCase()
            )
        ) {
            return;
        }

        setDashboards(previous => [...previous, dashboardName]);
        setActiveDashboard(dashboardName);
    };

    const renameDashboard = (oldName: string, newName: string) => {
        const dashboardName = newName.trim();

        if (
            oldName === "Overview" ||
            !dashboardName ||
            dashboards.some(
                item =>
                    item !== oldName &&
                    item.toLowerCase() === dashboardName.toLowerCase()
            )
        ) {
            return;
        }

        // Migrate the existing widgets to the renamed dashboard.
        const oldKey = `observa-dashboard-${oldName}`;
        const newKey = `observa-dashboard-${dashboardName}`;
        const savedWidgets = localStorage.getItem(oldKey);

        if (savedWidgets !== null) {
            localStorage.setItem(newKey, savedWidgets);
            localStorage.removeItem(oldKey);
        }

        setDashboards(previous =>
            previous.map(item => item === oldName ? dashboardName : item)
        );

        if (activeDashboard === oldName) {
            setActiveDashboard(dashboardName);
        }
    };

    const deleteDashboard = (dashboardName: string) => {
        if (dashboardName === "Overview") {
            return;
        }

        localStorage.removeItem(`observa-dashboard-${dashboardName}`);

        setDashboards(previous =>
            previous.filter(item => item !== dashboardName)
        );

        if (activeDashboard === dashboardName) {
            setActiveDashboard("Overview");
        }
    };

    return (
        <div className="app-layout">
            <Sidebar
                dashboards={dashboards}
                activeDashboard={activeDashboard}
                onNavigate={setActiveDashboard}
                onCreateDashboard={createDashboard}
                onRenameDashboard={renameDashboard}
                onDeleteDashboard={deleteDashboard}
            />

            <div className="app-content">
                <Header applicationName="Connected application" />
                <Dashboard
                    key={activeDashboard}
                    dashboardName={activeDashboard}
                />
            </div>

            {showMetricExplorer ? (
                <div className="metric-explorer-panel">
                    <MetricExplorer
                        onClose={() => setShowMetricExplorer(false)}
                    />
                </div>
            ) : (
                <button
                    className="metrics-launcher"
                    onClick={() => setShowMetricExplorer(true)}
                >
                    Metrics
                </button>
            )}
        </div>
    );
};

export default App;
