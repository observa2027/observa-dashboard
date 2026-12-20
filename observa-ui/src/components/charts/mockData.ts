export interface CpuMetricPoint {
    time: string;
    cpuUsage: number;
    totalCpu: number;
}

export const cpuMockData: CpuMetricPoint[] = [
    {time: "10:00", totalCpu: 100, cpuUsage: 18},
    {time: "10:01", totalCpu: 100, cpuUsage: 24},
    {time: "10:02", totalCpu: 100, cpuUsage: 21},
    {time: "10:03", totalCpu: 100, cpuUsage: 35},
    {time: "10:04", totalCpu: 100, cpuUsage: 42},
    {time: "10:05", totalCpu: 100, cpuUsage: 38},
    {time: "10:06", totalCpu: 100, cpuUsage: 51},
    {time: "10:07", totalCpu: 100, cpuUsage: 46},
    {time: "10:08", totalCpu: 100, cpuUsage: 58},
    {time: "10:09", totalCpu: 100, cpuUsage: 49}
];
