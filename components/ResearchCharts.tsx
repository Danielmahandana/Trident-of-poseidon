import React from "react";

type LineSeries = {
  label: string;
  color: string;
  values: number[];
};

type BarDatum = {
  label: string;
  value: number;
};

type GroupedDatum = {
  label: string;
  official: number;
  expanded: number;
};

const chartWidth = 920;
const chartHeight = 330;
const chartPadding = { top: 28, right: 30, bottom: 44, left: 58 };

function formatPercent(value: number) {
  return `${value.toFixed(1)}%`;
}

export function LineChart({
  title,
  periods,
  series,
  maxValue,
  annotation,
}: {
  title: string;
  periods: string[];
  series: LineSeries[];
  maxValue: number;
  annotation?: { period: string; label: string };
}) {
  const plotWidth = chartWidth - chartPadding.left - chartPadding.right;
  const plotHeight = chartHeight - chartPadding.top - chartPadding.bottom;
  const x = (index: number) =>
    chartPadding.left +
    (index / Math.max(periods.length - 1, 1)) * plotWidth;
  const y = (value: number) =>
    chartPadding.top + (1 - value / maxValue) * plotHeight;
  const annotationIndex = annotation ? periods.indexOf(annotation.period) : -1;

  return (
    <div>
      <div
        className="research-chart-scroll"
        tabIndex={0}
        aria-label={`Scrollable chart: ${title}`}
      >
        <svg
          role="img"
          aria-label={title}
          viewBox={`0 0 ${chartWidth} ${chartHeight}`}
          className="research-chart w-full"
        >
          <title>{title}</title>
        {[0, maxValue / 2, maxValue].map((tick) => (
          <g key={tick}>
            <line
              x1={chartPadding.left}
              y1={y(tick)}
              x2={chartWidth - chartPadding.right}
              y2={y(tick)}
              className="research-gridline"
            />
            <text
              x={chartPadding.left - 12}
              y={y(tick) + 4}
              textAnchor="end"
              className="research-axis-label"
            >
              {tick}%
            </text>
          </g>
        ))}
        {annotationIndex >= 0 && annotation && (
          <g>
            <line
              x1={x(annotationIndex)}
              y1={chartPadding.top}
              x2={x(annotationIndex)}
              y2={chartHeight - chartPadding.bottom}
              className="research-annotation-line"
            />
            <text
              x={Math.min(x(annotationIndex) + 8, chartWidth - 180)}
              y={chartPadding.top + 13}
              className="research-annotation-label"
            >
              {annotation.label}
            </text>
          </g>
        )}
        {series.map((item, seriesIndex) => {
          const path = item.values
            .map(
              (value, index) =>
                `${index === 0 ? "M" : "L"} ${x(index)} ${y(value)}`,
            )
            .join(" ");

          return (
            <path
              key={item.label}
              d={path}
              fill="none"
              stroke={item.color}
              strokeWidth="3"
              strokeLinejoin="round"
              strokeLinecap="round"
              className="research-line"
              style={{ animationDelay: `${seriesIndex * 180}ms` }}
            />
          );
        })}
        {[0, Math.floor((periods.length - 1) / 2), periods.length - 1].map(
          (index) => (
            <text
              key={periods[index]}
              x={x(index)}
              y={chartHeight - 14}
              textAnchor={
                index === 0
                  ? "start"
                  : index === periods.length - 1
                    ? "end"
                    : "middle"
              }
              className="research-axis-label"
            >
              {periods[index]}
            </text>
          ),
        )}
        </svg>
      </div>
      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
        {series.map((item) => (
          <span
            key={item.label}
            className="inline-flex items-center gap-2 font-mono text-[11px] text-[#6E6D66]"
          >
            <span
              aria-hidden="true"
              className="h-[3px] w-5"
              style={{ backgroundColor: item.color }}
            />
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export function HorizontalBarChart({
  title,
  data,
  maxValue,
}: {
  title: string;
  data: BarDatum[];
  maxValue: number;
}) {
  const labelWidth = 220;
  const valueWidth = 62;
  const barWidth = chartWidth - labelWidth - valueWidth - 20;
  const rowHeight = 36;
  const height = data.length * rowHeight + 20;

  return (
    <div
      className="research-chart-scroll"
      tabIndex={0}
      aria-label={`Scrollable chart: ${title}`}
    >
      <svg
        role="img"
        aria-label={title}
        viewBox={`0 0 ${chartWidth} ${height}`}
        className="research-chart w-full"
      >
        <title>{title}</title>
      {data.map((item, index) => {
        const rowY = index * rowHeight + 10;
        const width = (item.value / maxValue) * barWidth;

        return (
          <g key={item.label}>
            <text
              x="0"
              y={rowY + 16}
              className="research-bar-label"
              textLength={item.label.length > 27 ? labelWidth - 12 : undefined}
              lengthAdjust="spacingAndGlyphs"
            >
              {item.label}
            </text>
            <rect
              x={labelWidth}
              y={rowY + 3}
              width={barWidth}
              height="13"
              className="research-bar-track"
            />
            <rect
              x={labelWidth}
              y={rowY + 3}
              width={width}
              height="13"
              className="research-bar"
              style={{ animationDelay: `${index * 45}ms` }}
            />
            <text
              x={labelWidth + barWidth + 12}
              y={rowY + 15}
              className="research-bar-value"
            >
              {formatPercent(item.value)}
            </text>
          </g>
        );
      })}
      </svg>
    </div>
  );
}

export function GroupedBarChart({
  title,
  data,
  maxValue,
}: {
  title: string;
  data: GroupedDatum[];
  maxValue: number;
}) {
  const labelWidth = 160;
  const barWidth = chartWidth - labelWidth - 78;
  const rowHeight = 66;
  const height = data.length * rowHeight + 20;
  const bars = [
    { key: "official", label: "Official", color: "#5E7361" },
    { key: "expanded", label: "Expanded", color: "#B9A88C" },
  ] as const;

  return (
    <div>
      <div
        className="research-chart-scroll"
        tabIndex={0}
        aria-label={`Scrollable chart: ${title}`}
      >
        <svg
          role="img"
          aria-label={title}
          viewBox={`0 0 ${chartWidth} ${height}`}
          className="research-chart w-full"
        >
          <title>{title}</title>
        {data.map((item, index) => {
          const rowY = index * rowHeight + 8;

          return (
            <g key={item.label}>
              <text x="0" y={rowY + 31} className="research-bar-label">
                {item.label}
              </text>
              {bars.map((bar, barIndex) => {
                const value = item[bar.key];
                const y = rowY + barIndex * 21;

                return (
                  <g key={bar.key}>
                    <rect
                      x={labelWidth}
                      y={y}
                      width={barWidth}
                      height="12"
                      className="research-bar-track"
                    />
                    <rect
                      x={labelWidth}
                      y={y}
                      width={(value / maxValue) * barWidth}
                      height="12"
                      fill={bar.color}
                      className="research-bar"
                      style={{
                        animationDelay: `${index * 100 + barIndex * 80}ms`,
                      }}
                    />
                    <text
                      x={labelWidth + barWidth + 12}
                      y={y + 10}
                      className="research-bar-value"
                    >
                      {formatPercent(value)}
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })}
        </svg>
      </div>
      <div className="mt-4 flex gap-6">
        {bars.map((bar) => (
          <span
            key={bar.key}
            className="inline-flex items-center gap-2 font-mono text-[11px] text-[#6E6D66]"
          >
            <span
              aria-hidden="true"
              className="h-3 w-3"
              style={{ backgroundColor: bar.color }}
            />
            {bar.label} unemployment
          </span>
        ))}
      </div>
    </div>
  );
}
