export interface MetricConfig {
    metricName: string;
    label: string;
    tags: Record<string, string>;
}

export const WidgetType = {
    TABLE: "TABLE",
    VALUE: "VALUE",
    LINE: "LINE",
    BAR: "BAR"
} as const;

export type WidgetType =
    typeof WidgetType[keyof typeof WidgetType];

export interface WidgetConfig {
    id: string;
    title: string;
    type: WidgetType;
    metrics: MetricConfig[];
    refreshInterval: number;
    groupByTag?: string;
}