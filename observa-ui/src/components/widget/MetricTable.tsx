
import { useMetricData } from "./useMetricData";
import type {MetricConfig} from "../AddWidget/widget.types.ts";

interface MetricTableProps {
    metrics: MetricConfig[];
    refreshInterval: number;
    refreshKey: number;
}

interface MetricRowProps {
    metric: MetricConfig;
    refreshInterval: number;
    refreshKey: number;
}

const MetricRow = ({
                       metric,
                       refreshInterval,
                       refreshKey
                   }: MetricRowProps) => {

    const { data, loading, error } = useMetricData(
        metric.metricName,
        refreshInterval,
        refreshKey,
        metric.tags ?? {}
    );

    const measurement = data?.measurements.find(
        item => item.statistic === "VALUE"
    ) ?? data?.measurements.find(
        item => item.statistic === "COUNT"
    ) ?? data?.measurements[0];

    const value = measurement
        ? new Intl.NumberFormat("en-US", {
            maximumFractionDigits: 3
        }).format(measurement.value)
        : null;

    const unit = measurement?.statistic === "COUNT"
        ? ""
        : data?.baseUnit ?? "";

    return (
        <tr>
            <td>{metric.label}</td>
            <td>
                {loading ? (
                    "Loading..."
                ) : error ? (
                    <span className="metric-table-error">
                        Unavailable
                    </span>
                ) : measurement ? (
                    <>
                        {value} {unit}
                    </>
                ) : (
                    "N/A"
                )}
            </td>
        </tr>
    );
};

const MetricTable = ({
                         metrics,
                         refreshInterval,
                         refreshKey
                     }: MetricTableProps) => {

    return (
        <div className="metric-table-container">
            <table className="metric-table">
                <thead>
                <tr>
                    <th>Metric</th>
                    <th>Value</th>
                </tr>
                </thead>

                <tbody>
                {metrics.map(metric => (
                    <MetricRow
                        key={metric.metricName}
                        metric={metric}
                        refreshInterval={refreshInterval}
                        refreshKey={refreshKey}
                    />
                ))}
                </tbody>
            </table>
        </div>
    );
};

export default MetricTable;
