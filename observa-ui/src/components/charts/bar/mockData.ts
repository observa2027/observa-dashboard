export interface BarMetricPoint {
    category: string;
    value: number;
}

export const cpuBarMockData: BarMetricPoint[] = [
    { category: "Server 1", value: 35 },
    { category: "Server 2", value: 65 },
    { category: "Server 3", value: 45 },
    { category: "Server 4", value: 80 },
    { category: "Server 5", value: 55 }
];