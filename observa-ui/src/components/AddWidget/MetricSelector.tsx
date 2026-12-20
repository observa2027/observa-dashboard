
import { useEffect, useRef, useState } from "react";
import "./MetricSelector.scss";
import type { MetricConfig } from "./widget.types.ts";

interface MetricsResponse {
    names: string[];
}

interface AvailableTag {
    tag: string;
    values: string[];
}

interface MetricDetailsResponse {
    name: string;
    availableTags: AvailableTag[];
}

interface MetricSelectorProps {
    metrics: MetricConfig[];
    onChange: (metrics: MetricConfig[]) => void;
    onError: (message: string) => void;
}

const formatLabel = (metric: string) =>
    metric
        .split(".")
        .map(part => part.replace(/([a-z])([A-Z])/g, "$1 $2"))
        .join(" ")
        .replace(/\b\w/g, char => char.toUpperCase());

const MetricSelector = ({
                            metrics: selectedMetrics,
                            onChange,
                            onError
                        }: MetricSelectorProps) => {

    const [availableMetrics, setAvailableMetrics] = useState<string[]>([]);
    const [search, setSearch] = useState("");

    const [availableTags, setAvailableTags] = useState<
        Record<string, AvailableTag[]>
    >({});

    const [loading, setLoading] = useState(true);
    const [loadingTags, setLoadingTags] = useState<string[]>([]);
    const [expandedMetrics, setExpandedMetrics] = useState<string[]>([]);

    // Prevent duplicate requests for the same metric.
    const loadingRequests = useRef(new Set<string>());

    // Track selected tag names independently from selected tag values.
    const [selectedTagNames, setSelectedTagNames] = useState<
        Record<string, string[]>
    >(() =>
        Object.fromEntries(
            selectedMetrics.map(metric => [
                metric.metricName,
                Object.keys(metric.tags ?? {})
            ])
        )
    );

    // Load available metric names.
    useEffect(() => {
        const loadMetrics = async () => {
            try {
                setLoading(true);

                const response = await fetch("/actuator/metrics");

                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}`);
                }

                const data: MetricsResponse = await response.json();
                setAvailableMetrics(data.names ?? []);
            } catch {
                onError("Unable to load available metrics.");
            } finally {
                setLoading(false);
            }
        };

        void loadMetrics();
    }, [onError]);

    // Keep selected tag names in sync with selected metrics.
    useEffect(() => {
        setSelectedTagNames(previous => {
            const updated: Record<string, string[]> = {};

            selectedMetrics.forEach(metric => {
                updated[metric.metricName] =
                    previous[metric.metricName] ??
                    Object.keys(metric.tags ?? {});
            });

            return updated;
        });
    }, [selectedMetrics]);

    // Load tag details for a metric when expanded.
    const loadTags = async (metric: string) => {
        if (
            availableTags[metric] !== undefined ||
            loadingRequests.current.has(metric)
        ) {
            return;
        }

        loadingRequests.current.add(metric);
        setLoadingTags(previous => [...previous, metric]);

        try {
            const response = await fetch(
                `/actuator/metrics/${encodeURIComponent(metric)}`
            );

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const data: MetricDetailsResponse = await response.json();

            setAvailableTags(previous => ({
                ...previous,
                [metric]: data.availableTags ?? []
            }));
        } catch {
            onError(`Unable to load tags for ${metric}.`);
        } finally {
            loadingRequests.current.delete(metric);

            setLoadingTags(previous =>
                previous.filter(item => item !== metric)
            );
        }
    };

    const addMetric = (metric: string) => {
        if (selectedMetrics.some(item => item.metricName === metric)) {
            return;
        }

        onChange([
            ...selectedMetrics,
            {
                metricName: metric,
                label: formatLabel(metric),
                tags: {}
            }
        ]);

        setExpandedMetrics(previous => [...previous, metric]);
        void loadTags(metric);
    };

    const removeMetric = (metric: string) => {
        onChange(
            selectedMetrics.filter(item => item.metricName !== metric)
        );

        setExpandedMetrics(previous =>
            previous.filter(item => item !== metric)
        );

        setSelectedTagNames(previous => {
            const updated = { ...previous };
            delete updated[metric];
            return updated;
        });
    };

    const toggleExpanded = (metric: string) => {
        const isExpanded = expandedMetrics.includes(metric);

        setExpandedMetrics(previous =>
            isExpanded
                ? previous.filter(item => item !== metric)
                : [...previous, metric]
        );

        if (!isExpanded) {
            void loadTags(metric);
        }
    };

    const toggleTag = (metricName: string, tag: string) => {
        const currentNames = selectedTagNames[metricName] ?? [];
        const isSelected = currentNames.includes(tag);

        setSelectedTagNames(previous => ({
            ...previous,
            [metricName]: isSelected
                ? currentNames.filter(item => item !== tag)
                : [...currentNames, tag]
        }));

        if (isSelected) {
            updateMetricTags(metricName, tag, []);
        }
    };

    // Update multiple selected values for a tag.
    const updateMetricTags = (
        metricName: string,
        tag: string,
        values: string[]
    ) => {
        onChange(
            selectedMetrics.map(metric => {
                if (metric.metricName !== metricName) {
                    return metric;
                }

                const tags = { ...metric.tags };

                if (values.length === 0) {
                    delete tags[tag];
                } else {
                    tags[tag] = values;
                }

                return {
                    ...metric,
                    tags
                };
            })
        );
    };

    const toggleTagValue = (
        metricName: string,
        tag: string,
        value: string,
        checked: boolean
    ) => {
        const metric = selectedMetrics.find(
            item => item.metricName === metricName
        );

        if (!metric) {
            return;
        }

        const currentValues = metric.tags[tag] ?? [];

        const updatedValues = checked
            ? [...currentValues, value]
            : currentValues.filter(item => item !== value);

        updateMetricTags(metricName, tag, updatedValues);
    };

    const filteredMetrics = availableMetrics.filter(metric =>
        metric.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="metric-selector">

            <div className="metric-selector-heading">
                <label className="field-label">
                    Selected Metrics ({selectedMetrics.length})
                </label>
            </div>

            {selectedMetrics.length === 0 ? (
                <p className="metric-selector-empty">
                    No metrics selected. Add metrics below.
                </p>
            ) : (
                <div className="selected-metrics">
                    {selectedMetrics.map(metric => {
                        const metricName = metric.metricName;

                        const isExpanded =
                            expandedMetrics.includes(metricName);

                        const tags = availableTags[metricName] ?? [];

                        const selectedNames =
                            selectedTagNames[metricName] ?? [];

                        return (
                            <div
                                key={metricName}
                                className="selected-metric-card"
                            >
                                <div className="selected-metric-header">

                                    <button
                                        type="button"
                                        className="metric-expand-button"
                                        onClick={() =>
                                            toggleExpanded(metricName)
                                        }
                                    >
                                        <span className="metric-expand-icon">
                                            {isExpanded ? "−" : "+"}
                                        </span>

                                        <strong>{metricName}</strong>
                                    </button>

                                    <button
                                        type="button"
                                        className="remove-metric"
                                        onClick={() =>
                                            removeMetric(metricName)
                                        }
                                        title="Remove metric"
                                    >
                                        ×
                                    </button>

                                </div>

                                {isExpanded && (
                                    <div className="metric-tag-settings">

                                        {loadingTags.includes(metricName) ? (
                                            <p className="tag-loading">
                                                Loading tags...
                                            </p>
                                        ) : tags.length === 0 ? (
                                            <p className="tag-empty">
                                                No available tags for this metric.
                                            </p>
                                        ) : (
                                            <>
                                                <p className="tag-instruction">
                                                    Select tags to filter this metric:
                                                </p>

                                                <div className="tag-chips">
                                                    {tags.map(tag => {
                                                        const isSelected =
                                                            selectedNames.includes(
                                                                tag.tag
                                                            );

                                                        return (
                                                            <button
                                                                key={tag.tag}
                                                                type="button"
                                                                className={`tag-chip ${
                                                                    isSelected
                                                                        ? "active"
                                                                        : ""
                                                                }`}
                                                                onClick={() =>
                                                                    toggleTag(
                                                                        metricName,
                                                                        tag.tag
                                                                    )
                                                                }
                                                            >
                                                                {tag.tag}
                                                                {isSelected && " ✓"}
                                                            </button>
                                                        );
                                                    })}
                                                </div>

                                                {tags
                                                    .filter(tag =>
                                                        selectedNames.includes(
                                                            tag.tag
                                                        )
                                                    )
                                                    .map(tag => {
                                                        const selectedValues =
                                                            metric.tags[tag.tag] ?? [];

                                                        return (
                                                            <div
                                                                key={tag.tag}
                                                                className="tag-value-row"
                                                            >
                                                                <label>
                                                                    {tag.tag} values
                                                                </label>

                                                                <div className="tag-values">
                                                                    {tag.values.map(value => (
                                                                        <label
                                                                            key={value}
                                                                            className="tag-value-option"
                                                                        >
                                                                            <input
                                                                                type="checkbox"
                                                                                checked={selectedValues.includes(value)}
                                                                                onChange={event =>
                                                                                    toggleTagValue(
                                                                                        metricName,
                                                                                        tag.tag,
                                                                                        value,
                                                                                        event.target.checked
                                                                                    )
                                                                                }
                                                                            />

                                                                            <span>{value}</span>
                                                                        </label>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                            </>
                                        )}

                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            <div className="available-metrics-section">

                <label className="field-label">
                    Available Metrics
                </label>

                <input
                    value={search}
                    onChange={event => setSearch(event.target.value)}
                    placeholder="Search available metrics..."
                />

                <div className="available-metrics-list">
                    {loading ? (
                        <p>Loading metrics...</p>
                    ) : filteredMetrics.length === 0 ? (
                        <p>No metrics found.</p>
                    ) : (
                        filteredMetrics.map(metric => {
                            const isSelected = selectedMetrics.some(
                                item => item.metricName === metric
                            );

                            return (
                                <div
                                    key={metric}
                                    className="available-metric-row"
                                >
                                    <span>{metric}</span>

                                    <button
                                        type="button"
                                        disabled={isSelected}
                                        onClick={() => addMetric(metric)}
                                    >
                                        {isSelected ? "Added ✓" : "+ Add"}
                                    </button>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

        </div>
    );
};

export default MetricSelector;
