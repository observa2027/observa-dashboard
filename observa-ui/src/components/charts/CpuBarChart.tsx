
import {
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis
} from "recharts";

import { cpuMockData } from "./mockData";

const CpuBarChart = () => {
    return (
        <div style={{ width: "100%", height: 280 }}>
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cpuMockData}>
                    <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#334155"
                    />

                    <XAxis dataKey="time" stroke="#94a3b8" />

                    <YAxis
                        domain={[0, 100]}
                        unit="%"
                        stroke="#94a3b8"
                    />

                    <Tooltip />

                    <Bar
                        dataKey="cpuUsage"
                        name="CPU Usage"
                        fill="#3b82f6"
                        radius={[4, 4, 0, 0]}
                    />
                </BarChart>
            </ResponsiveContainer>
        </div>
    );
};

export default CpuBarChart;
