
import {
    CartesianGrid,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis
} from "recharts";

import { cpuMockData } from "./mockData";
import "./CpuChart.scss";

const CpuChart = () => {
    return (
        <section className="cpu-chart">
            <h3>CPU Usage</h3>

            <div className="cpu-chart-container">
                <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                        data={cpuMockData}
                        margin={{
                            top: 10,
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
                            dataKey="time"
                            stroke="#94a3b8"
                        />

                        <YAxis
                            domain={[0, 100]}
                            unit="%"
                            stroke="#94a3b8"
                        />
                        <Line dataKey="currentCpu" stroke="green" />

                        <Tooltip
                            contentStyle={{
                                backgroundColor: "#1e293b",
                                border: "1px solid #475569",
                                borderRadius: "6px",
                                color: "#f8fafc"
                            }}
                        />

                        <Line
                            type="monotone"
                            dataKey="cpuUsage"
                            name="CPU Usage"
                            stroke="#3b82f6"
                            strokeWidth={2}
                            dot={true}
                            activeDot={{ r: 5 }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </section>
    );
};

export default CpuChart;
