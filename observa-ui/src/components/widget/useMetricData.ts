
import { useEffect, useState } from "react";

export interface Measurement {
    statistic: string;
    value: number;
}

export interface MetricData {
    name: string;
    description?: string;
    baseUnit?: string;
    measurements: Measurement[];
}

export interface MetricTags {
    [tags: string]: string;
}

export const useMetricData = (
    metricName: string,
    refreshInterval: number,
    refreshKey: number,
    tags: MetricTags = {}
) => {
    const [data, setData] = useState<MetricData | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
console.log("MetricTags", JSON.stringify(tags));
    useEffect(() => {
        let cancelled = false;

        const loadMetric = async () => {
            try {
                setLoading(true);
                setError("");

                // Build Actuator tag filters
                const params = new URLSearchParams();

                Object.entries(tags).forEach(([tag, value]) => {
                    if (value) {
                        params.append("tag", `${tag}:${value}`);
                    }
                });

                const query = params.toString();

                const url =
                    `/actuator/metrics/${encodeURIComponent(metricName)}` +
                    (query ? `?${query}` : "");

                const response = await fetch(url);

                if (!response.ok) {
                    throw new Error(`HTTP ${response.status}`);
                }

                const result: MetricData = await response.json();

                if (!cancelled) {
                    setData(result);
                }
            } catch {
                if (!cancelled) {
                    setError("Unable to load metric data.");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        void loadMetric();

        const intervalId = refreshInterval > 0
            ? window.setInterval(loadMetric, refreshInterval)
            : undefined;

        return () => {
            cancelled = true;

            if (intervalId !== undefined) {
                window.clearInterval(intervalId);
            }
        };
    }, [metricName, refreshInterval, refreshKey, tags]);

    return { data, loading, error };
};
