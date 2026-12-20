
import { useMetricData } from "./useMetricData";
import MetricValue from "./MetricValue";
import type {WidgetConfig} from "../AddWidget/widget.types.ts";

interface MetricWidgetProps {
    widget: WidgetConfig;
}

const MetricWidget = ({ widget }: MetricWidgetProps) => {

    const { data, loading, error } = useMetricData(
        widget.metrics[0].metricName,
        widget.refreshInterval,
        0
    );

    return (
        <div className="metric-widget-content">

            {loading && <p>Loading metric...</p>}

            {error && <p className="metric-widget-error">{error}</p>}

            {!loading && !error && data && (
                <MetricValue data={data} />
            )}

        </div>
    );
};

export default MetricWidget;
