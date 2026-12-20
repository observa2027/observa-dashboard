
import {
    BarChart as RechartsBarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    LabelList
} from "recharts";

import "./MetricBarChart.scss";

export interface BarMetricPoint {
    category: string;
    value: number;
}

export type BarChartCalculation = "NONE" | "PERCENTAGE";

interface BarChartProps {
    data: BarMetricPoint[];
    title: string;
    valueLabel: string;
    unit?: string;
    calculation?: BarChartCalculation;
}

const MetricBarChart = ({
                            data,
                            title,
                            valueLabel,
                            unit = "",
                            calculation = "NONE"
                        }: BarChartProps) => {

    // Calculate total of all category values.
    const total = data.reduce(
        (sum, item) => sum + item.value,
        0
    );

    // Transform raw data based on selected calculation.
    const chartData = data.map(item => {
        const value =
            calculation === "PERCENTAGE" && total > 0
                ? (item.value / total) * 100
                : item.value;

        return {
            category: item.category,
            value,
            originalValue: item.value
        };
    });

    const isPercentage = calculation === "PERCENTAGE";

    const formatValue = (value: number) =>
        `${Number(value.toFixed(2))}${isPercentage ? "%" : unit}`;

    return (
        <div className="bar-chart">

            <div className="bar-chart__header">
                <h3 className="bar-chart__title">
                    {title}
                </h3>
            </div>

            <div className="bar-chart__content">

                <ResponsiveContainer width="100%" height="100%">

                    <RechartsBarChart
                        data={chartData}
                        margin={{
                            top: 20,
                            right: 20,
                            left: 0,
                            bottom: 5
                        }}
                    >

                        <CartesianGrid
                            strokeDasharray="3 3"
                            stroke="#334155"
                        />

                        <XAxis
                            dataKey="category"
                            stroke="#94a3b8"
                        />

                        <YAxis
                            domain={
                                isPercentage
                                    ? [0, 100]
                                    : ["auto", "auto"]
                            }
                            unit={isPercentage ? "%" : unit}
                            stroke="#94a3b8"
                        />

                        <Tooltip
                            formatter={(value) => [
                                formatValue(Number(value)),
                                isPercentage ? "Percentage" : valueLabel
                            ]}
                        />

                        <Bar
                            dataKey="value"
                            name={valueLabel}
                            fill="#3b82f6"
                            radius={[5, 5, 0, 0]}
                        >
                            <LabelList
                                dataKey="value"
                                position="top"
                                formatter={(value) =>
                                    formatValue(Number(value))
                                }
                            />
                        </Bar>

                    </RechartsBarChart>

                </ResponsiveContainer>

            </div>
        </div>
    );
};

export default MetricBarChart;
