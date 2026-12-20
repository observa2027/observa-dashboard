import { useCallback, useState } from "react";
import "./AddWidget.scss";
import {type MetricConfig, type WidgetConfig, WidgetType} from "./widget.types.ts";
import MetricSelector from "./MetricSelector.tsx";


interface AddWidgetProps {
    onAdd: (widget: WidgetConfig) => void;
    onClose: () => void;
    initialWidget?: WidgetConfig;
}

const AddWidget = ({
                       onAdd,
                       onClose,
                       initialWidget
                   }: AddWidgetProps) => {

    const isEditing = Boolean(initialWidget);

    const [title, setTitle] = useState(initialWidget?.title ?? "");

    const [type, setType] = useState<WidgetConfig["type"]>(
        initialWidget?.type ?? WidgetType.TABLE
    );

    const [refreshInterval, setRefreshInterval] = useState(
        initialWidget?.refreshInterval ?? 30000
    );

    const [selectedMetrics, setSelectedMetrics] = useState<MetricConfig[]>(
        initialWidget?.metrics ?? []
    );

    const [error, setError] = useState("");

    const handleSelectorError = useCallback((message: string) => {
        setError(message);
    }, []);

    const handleSave = () => {
        if (selectedMetrics.length === 0) {
            setError("Please select at least one metric.");
            return;
        }

        const widget: WidgetConfig = {
            id: initialWidget?.id ?? crypto.randomUUID(),
            title: title.trim() || "New Panel",
            type,
            metrics: selectedMetrics,
            refreshInterval
        };

        onAdd(widget);
        onClose();
    };

    return (
        <div className="add-widget-overlay">
            <div className="add-widget">

                <div className="add-widget-header">
                    <div>
                        <h2>{isEditing ? "Edit Panel" : "Add Panel"}</h2>
                        <p>
                            {isEditing
                                ? "Update your panel configuration."
                                : "Group related application metrics."}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="close-button"
                    >
                        ×
                    </button>
                </div>

                {error && (
                    <div className="add-widget-error">
                        {error}
                    </div>
                )}

                <div className="add-widget-body">

                    <label className="field-label">
                        Panel Title
                    </label>

                    <input
                        value={title}
                        onChange={event => setTitle(event.target.value)}
                        placeholder="e.g. Database Connections"
                    />

                    <label className="field-label">
                        Display Type
                    </label>

                    <select
                        value={type}
                        onChange={event =>
                            setType(
                                event.target.value as WidgetConfig["type"]
                            )
                        }
                    >
                        <option value={WidgetType.TABLE}>{WidgetType.TABLE.valueOf()}</option>
                        <option value={WidgetType.VALUE}>{WidgetType.VALUE.valueOf()}</option>
                        <option value={WidgetType.LINE}>{WidgetType.LINE.valueOf()}</option>
                        <option value={WidgetType.BAR}>{WidgetType.BAR.valueOf()}</option>
                    </select>

                    <label className="field-label">
                        Auto Refresh Interval
                    </label>

                    <select
                        value={refreshInterval}
                        onChange={event =>
                            setRefreshInterval(Number(event.target.value))
                        }
                    >
                        <option value={0}>Off</option>
                        <option value={5000}>5 seconds</option>
                        <option value={10000}>10 seconds</option>
                        <option value={30000}>30 seconds</option>
                        <option value={60000}>1 minute</option>
                        <option value={300000}>5 minutes</option>
                    </select>

                    <MetricSelector
                        metrics={selectedMetrics}
                        onChange={setSelectedMetrics}
                        onError={handleSelectorError}
                    />

                </div>

                <div className="add-widget-footer">
                    <button
                        type="button"
                        onClick={onClose}
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={handleSave}
                        disabled={selectedMetrics.length === 0}
                    >
                        {isEditing ? "Save Changes" : "Create Panel"}
                    </button>
                </div>

            </div>
        </div>
    );
};

export default AddWidget;