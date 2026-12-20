
import type { MetricData } from "./useMetricData";
import "./MetricWidget.scss";

interface MetricValueProps {
    data: MetricData;
}

const formatValue = (value: number): string => {
    if (!Number.isFinite(value)) {
        return "N/A";
    }

    return new Intl.NumberFormat("en-US", {
        maximumFractionDigits: 3
    }).format(value);
};

const MetricValue = ({ data }: MetricValueProps) => {

    return (
        <div className="metric-values">
            {data.measurements.map((measurement) => (
                <div
                    className="metric-value-item"
                    key={measurement.statistic}
                >
                    <span className="metric-value-label">
                        {measurement.statistic.replaceAll("_", " ")}
                    </span>

                    <div className="metric-value-number">
                        <strong>{formatValue(measurement.value)}</strong>

                        {data.baseUnit && (
                            <span>{data.baseUnit}</span>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default MetricValue;
