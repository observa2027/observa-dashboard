
import MetricTable from "./MetricTable";
import "./MetricPanel.scss";

import { type WidgetConfig, WidgetType } from "../AddWidget/widget.types";
import TimeSeriesLineChart from "../charts/line/TimeSeriesLineChart";
import { cpuBarMockData } from "../charts/bar/mockData";
import MetricBarChart from "../charts/bar/MetricBarChart";

interface MetricPanelProps {
    panel: WidgetConfig;
    refreshKey: number;
}

const MetricPanel = ({ panel, refreshKey }: MetricPanelProps) => {

    const renderContent = () => {
        switch (panel.type) {

            case WidgetType.TABLE:
            case WidgetType.VALUE:
                return (
                    <MetricTable
                        metrics={panel.metrics}
                        refreshInterval={panel.refreshInterval}
                        refreshKey={refreshKey}
                    />
                );

            case WidgetType.LINE:
                return (
                    <TimeSeriesLineChart
                        metrics={panel.metrics}
                        refreshInterval={panel.refreshInterval}
                        refreshKey={refreshKey}
                    />
                );

            case WidgetType.BAR:
                return (
                    <MetricBarChart
                        data={cpuBarMockData}
                        title="CPU Utilization by Server"
                        valueLabel="CPU Usage"
                        unit="%"
                        calculation="NONE"
                    />
                );

            default:
                return null;
        }
    };

    return (
        <div className="metric-panel">
            <div className="metric-panel-body">
                {renderContent()}
            </div>
        </div>
    );
};

export default MetricPanel;
