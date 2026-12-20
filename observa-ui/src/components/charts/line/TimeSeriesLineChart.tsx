
import { useEffect, useState } from "react";

import {
    CartesianGrid,
    Line,
    LineChart as RechartsLineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis
} from "recharts";

import "./TimeSeriesLineChart.scss";
import type { MetricConfig } from "../../AddWidget/widget.types";

interface LineMetricPoint {
    time: string;
    [metricName: string]: string | number;
}

interface LineChartProps {
    metrics: MetricConfig[];
    refreshInterval: number;
    refreshKey: number;
}

interface ActuatorMetricResponse {
    name: string;
    measurements: {
        statistic: string;
        value: number;
    }[];
}

interface MetricValue {
    metricName: string;
    value: number | undefined;
}

const LINE_COLORS = [
    "#3b82f6",
    "#22c55e",
    "#f59e0b",
    "#a855f7",
    "#ef4444",
    "#06b6d4",
    "#ec4899"
];

const TimeSeriesLineChart = ({
                                 metrics,
                                 refreshInterval,
                                 refreshKey
                             }: LineChartProps) => {

    const [data, setData] = useState<LineMetricPoint[]>([]);
    const [latestValues, setLatestValues] = useState<Record<string, number>>({});
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;
        let isFetching = false;

        const fetchMetrics = async () => {
            if (isFetching) return;

            isFetching = true;

            try {
                const results: MetricValue[] = await Promise.all(
                    metrics.map(async metric => {

                        const params = new URLSearchParams();

                        Object.entries(metric.tags).forEach(([key, value]) => {
                            params.append("tag", `${key}:${value}`);
                        });

                        const query = params.toString();

                        const url =
                            `/actuator/metrics/${encodeURIComponent(metric.metricName)}` +
                            (query ? `?${query}` : "");

                        const response = await fetch(url);

                        if (!response.ok) {
                            throw new Error(
                                `Failed to fetch ${metric.metricName}: ${response.status}`
                            );
                        }

                        const result: ActuatorMetricResponse =
                            await response.json();

                        const measurement = result.measurements.find(
                            item => item.statistic === "VALUE"
                        );

                        return {
                            metricName: metric.metricName,
                            value: measurement?.value
                        };
                    })
                );

                if (!isMounted) return;

                const point: LineMetricPoint = {
                    time: new Date().toLocaleTimeString()
                };

                const currentValues: Record<string, number> = {};

                results.forEach(result => {
                    if (result.value !== undefined) {
                        currentValues[result.metricName] = result.value;
                    }
                });

                setLatestValues(currentValues);

                // Keep original values in history.
                // Normalization is calculated separately for chart display.
                results.forEach(result => {
                    if (result.value !== undefined) {
                        point[result.metricName] = result.value;
                    }
                });

                setData(previous => [
                    ...previous.slice(-29),
                    point
                ]);

                setError("");

            } catch (err) {
                if (isMounted) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Unable to fetch metrics"
                    );
                }
            } finally {
                isFetching = false;
            }
        };

        setData([]);
        setLatestValues({});
        fetchMetrics();

        const intervalId = window.setInterval(
            fetchMetrics,
            refreshInterval
        );

        return () => {
            isMounted = false;
            window.clearInterval(intervalId);
        };

    }, [
        metrics,
        refreshInterval,
        refreshKey
    ]);

    // Find the maximum observed value for each metric.
    const maxValues: Record<string, number> = {};

    metrics.forEach(metric => {
        maxValues[metric.metricName] = Math.max(
            0,
            ...data
                .map(point => point[metric.metricName])
                .filter((value): value is number => typeof value === "number")
        );
    });

    // Convert original values to a 0-100 scale for chart display.
    const normalizedData = data.map(point => {
        const normalizedPoint: LineMetricPoint = {
            time: point.time
        };

        metrics.forEach(metric => {
            const value = point[metric.metricName];
            const maxValue = maxValues[metric.metricName];

            if (typeof value === "number") {
                normalizedPoint[metric.metricName] =
                    maxValue > 0 ? (value / maxValue) * 100 : 0;
            }
        });

        return normalizedPoint;
    });

    return (
        <div className="time-series-chart">

            <div className="time-series-chart__header">
                {metrics.map((metric, index) => {

                    const latestValue = latestValues[metric.metricName];

                    return (
                        <div key={metric.metricName}>
                            <p className="time-series-chart__title">
                                <span
                                    style={{
                                        color: LINE_COLORS[index % LINE_COLORS.length]
                                    }}
                                >
                                    ●
                                </span>
                                {" "}{metric.label}
                            </p>

                            <h2 className="time-series-chart__value">
                                {typeof latestValue === "number"
                                    ? latestValue.toFixed(2)
                                    : "--"}
                            </h2>
                        </div>
                    );
                })}
            </div>

            {error ? (
                <p>{error}</p>
            ) : (
                <div className="time-series-chart__chart">
                    <ResponsiveContainer width="100%" height="100%">
                        <RechartsLineChart data={normalizedData}>
                            <CartesianGrid
                                strokeDasharray="3 3"
                                stroke="#334155"
                            />

                            <XAxis
                                dataKey="time"
                                stroke="#94a3b8"
                            />

                            <YAxis
                                stroke="#94a3b8"
                                domain={[0, 100]}
                                ticks={[0, 20, 40, 60, 80, 100]}
                            />

                            <Tooltip
                                formatter={(value) =>
                                    `${Number(value).toFixed(2)}%`
                                }
                            />

                            {metrics.map((metric, index) => (
                                <Line
                                    key={metric.metricName}
                                    type="monotone"
                                    dataKey={metric.metricName}
                                    name={metric.label}
                                    stroke={LINE_COLORS[index % LINE_COLORS.length]}
                                    strokeWidth={2}
                                    dot={false}
                                    activeDot={{ r: 5 }}
                                    connectNulls={false}
                                />
                            ))}

                        </RechartsLineChart>
                    </ResponsiveContainer>
                </div>
            )}

        </div>
    );
};

export default TimeSeriesLineChart;
