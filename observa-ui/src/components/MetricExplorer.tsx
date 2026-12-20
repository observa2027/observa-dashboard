
import { useEffect, useState } from "react";
import "./MetricExplorer.scss";

interface MetricsResponse {
    names: string[];
}

interface Measurement {
    statistic: string;
    value: number;
}

interface AvailableTag {
    tag: string;
    values: string[];
}

interface MetricDetails {
    name: string;
    description?: string;
    baseUnit?: string;
    measurements: Measurement[];
    availableTags: AvailableTag[];
}

interface MetricExplorerProps {
    onClose: () => void;
}

const MetricExplorer = ({ onClose }: MetricExplorerProps) => {
    const [metrics, setMetrics] = useState<string[]>([]);
    const [selectedMetric, setSelectedMetric] =
        useState<MetricDetails | null>(null);
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);
    const [detailsLoading, setDetailsLoading] = useState(false);
    const [error, setError] = useState("");
    const [selectedTags, setSelectedTags] =
        useState<Record<string, string[]>>({});
    const [metricUrl, setMetricUrl] = useState("");

    // Load all available metrics
    const loadMetrics = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch("/actuator/metrics");

            if (!response.ok) {
                throw new Error(
                    `Unable to load metrics. HTTP ${response.status}`
                );
            }

            const data: MetricsResponse = await response.json();
            setMetrics(data.names ?? []);

            if (
                selectedMetric &&
                !(data.names ?? []).includes(selectedMetric.name)
            ) {
                setSelectedMetric(null);
                setSelectedTags({});
                setMetricUrl("");
            }
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load metrics"
            );
        } finally {
            setLoading(false);
        }
    };

    // Build metric URL with selected tags
    const buildMetricUrl = (
        metricName: string,
        tags: Record<string, string[]>
    ) => {
        const params = new URLSearchParams();

        Object.entries(tags).forEach(([tagName, values]) => {
            values.forEach(value => {
                params.append("tag", `${tagName}:${value}`);
            });
        });

        const queryString = params.toString();

        return `/actuator/metrics/${encodeURIComponent(metricName)}${
            queryString ? `?${queryString}` : ""
        }`;
    };

    // Load metric details
    const loadMetricDetails = async (
        metricName: string,
        tags: Record<string, string[]> = {}
    ) => {
        try {
            setDetailsLoading(true);
            setError("");

            const url = buildMetricUrl(metricName, tags);
            setMetricUrl(url);

            const response = await fetch(url);

            if (!response.ok) {
                throw new Error(
                    `Unable to load metric. HTTP ${response.status}`
                );
            }

            const data: MetricDetails = await response.json();

            setSelectedMetric(data);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to load metric details"
            );
        } finally {
            setDetailsLoading(false);
        }
    };

    // Select a metric
    const selectMetric = (metricName: string) => {
        setSelectedTags({});
        setSelectedMetric(null);
        void loadMetricDetails(metricName);
    };

    // Toggle tag value
    const toggleTag = (tagName: string, value: string) => {
        setSelectedTags(previous => {
            const currentValues = previous[tagName] ?? [];

            const updatedValues = currentValues.includes(value)
                ? currentValues.filter(item => item !== value)
                : [...currentValues, value];

            const updatedTags = { ...previous };

            if (updatedValues.length === 0) {
                delete updatedTags[tagName];
            } else {
                updatedTags[tagName] = updatedValues;
            }

            return updatedTags;
        });
    };

    // Apply selected tag filters
    const applyFilters = () => {
        if (selectedMetric) {
            void loadMetricDetails(selectedMetric.name, selectedTags);
        }
    };

    // Clear selected filters
    const clearFilters = () => {
        setSelectedTags({});

        if (selectedMetric) {
            void loadMetricDetails(selectedMetric.name);
        }
    };

    // Copy generated URL
    const copyMetricUrl = async () => {
        try {
            await navigator.clipboard.writeText(
                `${window.location.origin}${metricUrl}`
            );
        } catch {
            setError("Unable to copy metric URL.");
        }
    };

    useEffect(() => {
        void loadMetrics();
    }, []);

    const filteredMetrics = metrics.filter(metric =>
        metric.toLowerCase().includes(search.toLowerCase())
    );

    const hasSelectedTags = Object.values(selectedTags).some(
        values => values.length > 0
    );

    return (
        <div className="metric-explorer">

            {/* Header */}
            <div className="metric-explorer-header">
                <div>
                    <h2>Metric Explorer</h2>
                    <p>Discover available application metrics.</p>
                </div>

                <div className="metric-explorer-actions">
                    <button onClick={loadMetrics} disabled={loading}>
                        {loading ? "Loading..." : "Refresh"}
                    </button>

                    <button
                        className="close-button"
                        onClick={onClose}
                        title="Close Metric Explorer"
                    >
                        ×
                    </button>
                </div>
            </div>

            {/* Error */}
            {error && (
                <div className="metric-error">
                    {error}
                </div>
            )}

            {/* Content */}
            <div className="metric-explorer-content">

                {/* Available metrics */}
                <section className="metric-list">

                    <div className="metric-list-header">
                        <h3>Available Metrics</h3>
                        <span>{metrics.length}</span>
                    </div>

                    <input
                        type="text"
                        placeholder="Search metrics..."
                        value={search}
                        onChange={event => setSearch(event.target.value)}
                    />

                    <div className="metric-list-items">
                        {filteredMetrics.map(metric => (
                            <button
                                key={metric}
                                className={`metric-item ${
                                    selectedMetric?.name === metric
                                        ? "active"
                                        : ""
                                }`}
                                onClick={() => selectMetric(metric)}
                            >
                                {metric}
                            </button>
                        ))}

                        {!loading && filteredMetrics.length === 0 && (
                            <p className="metric-empty">
                                No metrics found.
                            </p>
                        )}
                    </div>
                </section>

                {/* Metric details */}
                <section className="metric-details">

                    {!selectedMetric ? (
                        <div className="metric-placeholder">
                            {detailsLoading
                                ? "Loading metric details..."
                                : "Select a metric to inspect its details."}
                        </div>
                    ) : (
                        <>
                            <h3>{selectedMetric.name}</h3>

                            {selectedMetric.description && (
                                <p>{selectedMetric.description}</p>
                            )}

                            {/* Measurements */}
                            <div className="metric-measurements">
                                <h4>Measurements</h4>

                                {detailsLoading ? (
                                    <p>Loading measurements...</p>
                                ) : (
                                    selectedMetric.measurements.map(item => {
                                        const unit =
                                            item.statistic === "COUNT"
                                                ? ""
                                                : selectedMetric.baseUnit;

                                        return (
                                            <div
                                                className="measurement-item"
                                                key={item.statistic}
                                            >
                                                <span>{item.statistic}</span>
                                                <strong>
                                                    {item.value}
                                                    {unit ? ` ${unit}` : ""}
                                                </strong>
                                            </div>
                                        );
                                    })
                                )}
                            </div>

                            {/* Available tags */}
                            <div className="metric-tags">
                                <h4>Available Tags</h4>

                                {selectedMetric.availableTags.length === 0 ? (
                                    <p>No tags available.</p>
                                ) : (
                                    selectedMetric.availableTags.map(tag => (
                                        <div key={tag.tag}>
                                            <strong>{tag.tag}</strong>

                                            {tag.values.map(value => (
                                                <label
                                                    key={value}
                                                    style={{
                                                        display: "flex",
                                                        alignItems: "center",
                                                        gap: "8px",
                                                        marginTop: "6px"
                                                    }}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={(
                                                            selectedTags[tag.tag] ?? []
                                                        ).includes(value)}
                                                        onChange={() =>
                                                            toggleTag(
                                                                tag.tag,
                                                                value
                                                            )
                                                        }
                                                    />
                                                    <span>{value}</span>
                                                </label>
                                            ))}
                                        </div>
                                    ))
                                )}

                                {/* Filter actions */}
                                {selectedMetric.availableTags.length > 0 && (
                                    <div style={{
                                        display: "flex",
                                        gap: "10px",
                                        marginTop: "16px"
                                    }}>
                                        <button
                                            onClick={applyFilters}
                                            disabled={detailsLoading}
                                        >
                                            Apply Filters
                                        </button>

                                        <button
                                            onClick={clearFilters}
                                            disabled={
                                                detailsLoading || !hasSelectedTags
                                            }
                                        >
                                            Clear
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Generated URL */}
                            {metricUrl && (
                                <div className="metric-tags">
                                    <h4>Metric URL</h4>

                                    <div className="measurement-item">
                                        <span style={{
                                            overflowWrap: "anywhere"
                                        }}>
                                            {metricUrl}
                                        </span>

                                        <button onClick={copyMetricUrl}>
                                            Copy
                                        </button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </section>
            </div>
        </div>
    );
};

export default MetricExplorer;
