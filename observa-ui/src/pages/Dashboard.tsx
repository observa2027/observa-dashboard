
import { useEffect, useState } from "react";

import MetricPanel from "../components/widget/MetricPanel";
import "./Dashboard.scss";
import type {WidgetConfig} from "../components/AddWidget/widget.types.ts";
import AddWidget from "../components/AddWidget/AddWidget.tsx";

interface DashboardProps {
    dashboardName: string;
}

const formatRefreshInterval = (interval: number): string => {
    if (interval === 0) {
        return "Auto-refresh off";
    }

    if (interval < 60000) {
        return `Auto-refresh every ${interval / 1000} seconds`;
    }

    return `Auto-refresh every ${interval / 60000} minute${interval === 60000 ? "" : "s"}`;
};

const Dashboard = ({ dashboardName }: DashboardProps) => {
    const storageKey = `observa-dashboard-${dashboardName}`;

    const [showAddWidget, setShowAddWidget] = useState(false);
    const [widgets, setWidgets] = useState<WidgetConfig[]>([]);
    const [loadedStorageKey, setLoadedStorageKey] = useState<string | null>(null);
    const [refreshKey, setRefreshKey] = useState(0);
    const [editingWidget, setEditingWidget] = useState<WidgetConfig | null>(null);

    // Load panels
    useEffect(() => {
        const savedWidgets = localStorage.getItem(storageKey);

        try {
            const parsed = savedWidgets ? JSON.parse(savedWidgets) : [];

            // Migrate previously saved dashboard configurations.
            const migrated = Array.isArray(parsed)
                ? parsed.map((widget: any) => ({
                    ...widget,

                    // Support previously saved single-metric widgets.
                    // Ensure every metric has its own tags configuration.
                    metrics: (
                        widget.metrics ??
                        (widget.metricName
                            ? [{
                                metricName: widget.metricName,
                                label: widget.title
                            }]
                            : [])
                    ).map((metric: any) => ({
                        ...metric,
                        tags: metric.tags ?? {}
                    })),

                    refreshInterval: widget.refreshInterval ?? 30000
                }))
                : [];

            setWidgets(migrated);
        } catch {
            setWidgets([]);
        }

        setLoadedStorageKey(storageKey);
    }, [storageKey]);

    // Save panels after loading
    useEffect(() => {
        if (loadedStorageKey !== storageKey) {
            return;
        }

        localStorage.setItem(storageKey, JSON.stringify(widgets));
    }, [storageKey, widgets, loadedStorageKey]);

    // Add or update panel
    const handleAddWidget = (widget: WidgetConfig) => {
        setWidgets(previous => {
            const existingIndex = previous.findIndex(
                item => item.id === widget.id
            );

            if (existingIndex === -1) {
                return [...previous, widget];
            }

            return previous.map(item =>
                item.id === widget.id ? widget : item
            );
        });

        setShowAddWidget(false);
        setEditingWidget(null);
    };

    // Open panel for editing
    const handleEditWidget = (widget: WidgetConfig) => {
        setEditingWidget(widget);
        setShowAddWidget(true);
    };

    // Open a new panel
    const handleOpenAddWidget = () => {
        setEditingWidget(null);
        setShowAddWidget(true);
    };

    // Close Add/Edit panel
    const handleCloseAddWidget = () => {
        setShowAddWidget(false);
        setEditingWidget(null);
    };

    // Delete panel
    const handleDeleteWidget = (widgetId: string) => {
        setWidgets(previous =>
            previous.filter(widget => widget.id !== widgetId)
        );
    };

    // Export dashboard configuration
    const handleExportDashboard = () => {
        const savedData = localStorage.getItem(storageKey);

        if (!savedData) {
            alert("No dashboard configuration found.");
            return;
        }

        const blob = new Blob([savedData], {
            type: "application/json"
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = `${dashboardName.replace(/\s+/g, "-").toLowerCase()}.json`;

        link.click();

        URL.revokeObjectURL(url);
    };

    // Refresh all panels
    const handleRefreshAll = () => {
        setRefreshKey(previous => previous + 1);
    };

    return (
        <main className="dashboard-page">

            <div className="dashboard-heading">
                <div>
                    <h1>{dashboardName}</h1>
                    <p>Monitor and organize your application metrics.</p>
                    <p>Current Panel: {widgets.length}</p>
                </div>

                {widgets.length > 0 && (
                    <div className="dashboard-heading-buttons">
                        <button
                            className="dashboard-refresh-button"
                            title="Refresh all panels"
                            aria-label="Refresh all panels"
                            onClick={handleRefreshAll}
                        >
                            ↻
                        </button>
                    </div>
                )}

                <button
                    className="dashboard-add-button"
                    onClick={handleOpenAddWidget}
                >
                    + Add Panel
                </button>

                <button
                    className="dashboard-export-button"
                    onClick={handleExportDashboard}
                >
                    Export JSON
                </button>
            </div>

            <section className="dashboard-canvas">

                {widgets.length === 0 ? (
                    <div className="empty-dashboard">
                        <div className="empty-icon">▦</div>

                        <h2>Your dashboard is empty</h2>

                        <p>
                            Add a panel and group related application metrics
                            to start building your dashboard.
                        </p>
                    </div>
                ) : (
                    <div className="dashboard-widgets">
                        {widgets.map(widget => (
                            <div
                                className="dashboard-widget"
                                key={widget.id}
                            >
                                <div className="dashboard-widget-header">
                                    <div className="dashboard-widget-title">
                                        <h3>{widget.title}</h3>

                                        <span className="dashboard-widget-refresh-info">
                                            {formatRefreshInterval(
                                                widget.refreshInterval
                                            )}
                                        </span>
                                    </div>

                                    <div className="dashboard-widget-actions">
                                        <button
                                            className="dashboard-widget-edit"
                                            title="Edit panel"
                                            aria-label="Edit panel"
                                            onClick={() => handleEditWidget(widget)}
                                        >
                                            <svg
                                                width="16"
                                                height="16"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.8"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            >
                                                <path d="M12 20h9" />
                                                <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L8 18l-4 1 1-4Z" />
                                            </svg>
                                        </button>

                                        <button
                                            className="dashboard-widget-delete"
                                            title="Delete panel"
                                            aria-label="Delete panel"
                                            onClick={() =>
                                                handleDeleteWidget(widget.id)
                                            }
                                        >
                                            ×
                                        </button>
                                    </div>
                                </div>

                                <MetricPanel
                                    panel={widget}
                                    refreshKey={refreshKey}
                                />
                            </div>
                        ))}
                    </div>
                )}

            </section>

            {showAddWidget && (
                <AddWidget
                    initialWidget={editingWidget ?? undefined}
                    onAdd={handleAddWidget}
                    onClose={handleCloseAddWidget}
                />
            )}

        </main>
    );
};

export default Dashboard;
