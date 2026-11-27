"use client";

import React, { useState } from "react";

type Observation = {
  official: number | null;
  expanded: number | null;
  absorption?: number | null;
  neet?: number | null;
  neetCount?: number | null;
};

type Series = {
  label: string;
  values: Observation[];
};

type ExplorerData = {
  periods: string[];
  national: Observation[];
  provinces: Series[];
  youth: Series[];
  education: Series[];
  geotypes: Series[];
  ageGroups: Series[];
};

type ViewId = "national" | "provinces" | "youth" | "education" | "places" | "age";

const VIEWS: { id: ViewId; index: string; label: string; description: string }[] = [
  {
    id: "national",
    index: "01",
    label: "National trend",
    description:
      "The official rate rose over the decade. The expanded measure includes discouraged work-seekers and shows a wider level of exclusion.",
  },
  {
    id: "provinces",
    index: "02",
    label: "By province",
    description:
      "Provincial rates diverge considerably. Select a province to compare its quarterly trajectory with the national pattern.",
  },
  {
    id: "youth",
    index: "03",
    label: "Youth & NEET",
    description:
      "Unemployment is highest among younger people. NEET is a separate measure: the share not in employment, education or training.",
  },
  {
    id: "education",
    index: "04",
    label: "By education",
    description:
      "Unemployment varies by education status. These comparisons are descriptive and do not establish that education causes the differences.",
  },
  {
    id: "places",
    index: "05",
    label: "By settlement",
    description:
      "The gap between official and expanded unemployment varies by settlement type, and geography observations are incomplete in some years.",
  },
  {
    id: "age",
    index: "06",
    label: "By age group",
    description:
      "The chart follows official unemployment across age bands. The rate uses each group’s labour force as its denominator.",
  },
];

const COLORS = {
  official: "#5E7361",
  expanded: "#B9A88C",
  youth: "#667C9A",
  second: "#9E6C57",
};

function percentage(value: number | null | undefined) {
  return value == null ? "No observation" : `${value.toFixed(1)}%`;
}

function countInMillions(value: number | null | undefined) {
  return value == null ? "No observation" : `${(value / 1_000_000).toFixed(2)}m`;
}

function selectedValue(values: Observation[], key: keyof Observation, index: number) {
  return values[index]?.[key] ?? null;
}

function TrendGraph({
  title,
  periods,
  lines,
  maxValue,
  selectedIndex,
  onSelectIndex,
}: {
  title: string;
  periods: string[];
  lines: { label: string; color: string; values: (number | null)[] }[];
  maxValue: number;
  selectedIndex: number;
  onSelectIndex: (index: number) => void;
}) {
  const width = 900;
  const height = 340;
  const padding = { top: 28, right: 30, bottom: 42, left: 58 };
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;
  const x = (index: number) =>
    padding.left + (index / Math.max(periods.length - 1, 1)) * plotWidth;
  const y = (value: number) =>
    padding.top + (1 - value / maxValue) * plotHeight;
  const handlePointer = (event: React.PointerEvent<SVGSVGElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    const pointX = ((event.clientX - bounds.left) / bounds.width) * width;
    const position = (pointX - padding.left) / plotWidth;
    const index = Math.round(
      Math.max(0, Math.min(1, position)) * (periods.length - 1),
    );
    onSelectIndex(index);
  };

  return (
    <div className="explorer-graph-scroll">
      <svg
        role="img"
        aria-label={title}
        viewBox={`0 0 ${width} ${height}`}
        className="explorer-graph"
        onPointerMove={handlePointer}
      >
        <title>{title}</title>
        {[0, maxValue / 2, maxValue].map((tick) => (
          <g key={tick}>
            <line
              x1={padding.left}
              y1={y(tick)}
              x2={width - padding.right}
              y2={y(tick)}
              className="explorer-gridline"
            />
            <text
              x={padding.left - 10}
              y={y(tick) + 4}
              textAnchor="end"
              className="explorer-axis-text"
            >
              {tick}%
            </text>
          </g>
        ))}
        {lines.map((line) => {
          let hasPreviousPoint = false;
          const path = line.values
            .map((value, index) => {
              if (value == null) {
                hasPreviousPoint = false;
                return "";
              }
              const command = hasPreviousPoint ? "L" : "M";
              hasPreviousPoint = true;
              return `${command} ${x(index)} ${y(value)}`;
            })
            .filter(Boolean)
            .join(" ");

          return (
            <path
              key={line.label}
              d={path}
              className="explorer-line"
              stroke={line.color}
            />
          );
        })}
        <g
          className="explorer-crosshair"
          transform={`translate(${x(selectedIndex)} 0)`}
        >
          <line
            x1="0"
            y1={padding.top}
            x2="0"
            y2={height - padding.bottom}
            className="explorer-crosshair-line"
          />
          {lines.map((line) => {
            const value = line.values[selectedIndex];
            return value == null ? null : (
              <circle
                key={line.label}
                cx="0"
                cy={y(value)}
                r="5"
                fill={line.color}
                className="explorer-crosshair-dot"
              />
            );
          })}
        </g>
        {[0, Math.floor((periods.length - 1) / 2), periods.length - 1].map(
          (index) => (
            <text
              key={periods[index]}
              x={x(index)}
              y={height - 13}
              textAnchor={
                index === 0
                  ? "start"
                  : index === periods.length - 1
                    ? "end"
                    : "middle"
              }
              className="explorer-axis-text"
            >
              {periods[index]}
            </text>
          ),
        )}
      </svg>
    </div>
  );
}

function RateBars({
  items,
  maxValue = 70,
  selected,
  onSelect,
  compare,
}: {
  items: { key: string; label: string; value: number | null; second?: number | null }[];
  maxValue?: number;
  selected: string;
  onSelect: (key: string) => void;
  compare?: { label: string; color: string };
}) {
  return (
    <div className="explorer-bars">
      {items.map((item, index) => (
        <button
          type="button"
          key={item.key}
          className={`explorer-bar-row ${selected === item.key ? "is-selected" : ""}`}
          onClick={() => onSelect(item.key)}
          aria-pressed={selected === item.key}
          style={{ animationDelay: `${index * 35}ms` }}
        >
          <span className="explorer-bar-name">{item.label}</span>
          <span className="explorer-bar-tracks">
            <span className="explorer-bar-measure">
              <span className="explorer-bar-track">
                <span
                  className="explorer-bar-fill"
                  style={{
                    width: `${item.value == null ? 0 : (item.value / maxValue) * 100}%`,
                  }}
                />
              </span>
              <span className="explorer-bar-value">{percentage(item.value)}</span>
            </span>
            {compare && (
              <span className="explorer-bar-measure">
                <span className="explorer-bar-track">
                  <span
                    className="explorer-bar-fill is-secondary"
                    style={{
                      width: `${item.second == null ? 0 : (item.second / maxValue) * 100}%`,
                      backgroundColor: compare.color,
                    }}
                  />
                </span>
                <span className="explorer-bar-value">{percentage(item.second)}</span>
              </span>
            )}
          </span>
        </button>
      ))}
    </div>
  );
}

function Metric({
  label,
  value,
  note,
}: {
  label: string;
  value: string;
  note?: string;
}) {
  return (
    <div className="explorer-metric">
      <span>{label}</span>
      <strong>{value}</strong>
      {note && <small>{note}</small>}
    </div>
  );
}

export function ResearchExplorer({ data }: { data: ExplorerData }) {
  const [view, setView] = useState<ViewId>("national");
  const [quarterIndex, setQuarterIndex] = useState(data.periods.length - 1);
  const [selectedProvince, setSelectedProvince] = useState("North West");
  const [selectedEducation, setSelectedEducation] = useState("Tertiary");
  const [selectedGeotype, setSelectedGeotype] = useState("Traditional");
  const [selectedAgeGroup, setSelectedAgeGroup] = useState("15-19");
  const [showExpanded, setShowExpanded] = useState(true);

  const activeView = VIEWS.find((item) => item.id === view) ?? VIEWS[0];
  const selectedPeriod = data.periods[quarterIndex];
  const currentNational = data.national[quarterIndex];
  const currentYouth = data.youth.find((item) => item.label === "15-24");
  const activeProvince =
    data.provinces.find((item) => item.label === selectedProvince) ??
    data.provinces[0];
  const activeEducation =
    data.education.find((item) => item.label === selectedEducation) ??
    data.education[0];
  const activeGeotype =
    data.geotypes.find((item) => item.label === selectedGeotype) ??
    data.geotypes[0];
  const activeAge =
    data.ageGroups.find((item) => item.label === selectedAgeGroup) ??
    data.ageGroups[0];
  const selectedGeoOfficial = selectedValue(
    activeGeotype.values,
    "official",
    quarterIndex,
  );
  const selectedGeoExpanded = selectedValue(
    activeGeotype.values,
    "expanded",
    quarterIndex,
  );

  const nationalLines = [
    {
      label: "Official unemployment",
      color: COLORS.official,
      values: data.national.map((point) => point.official),
    },
    ...(showExpanded
      ? [
          {
            label: "Expanded unemployment",
            color: COLORS.expanded,
            values: data.national.map((point) => point.expanded ?? null),
          },
        ]
      : []),
  ];

  const nationalProvinceRate =
    currentNational.official == null
      ? null
      : currentNational.official;
  const provinceItems = data.provinces
    .map((item) => ({
      key: item.label,
      label: item.label,
      value: selectedValue(item.values, "official", quarterIndex),
    }))
    .sort((a, b) => (b.value ?? -1) - (a.value ?? -1));
  const youthItems = data.youth.map((item) => ({
    key: item.label,
    label: `Ages ${item.label}`,
    value: selectedValue(item.values, "official", quarterIndex),
  }));
  const educationItems = data.education
    .map((item) => ({
      key: item.label,
      label: item.label,
      value: selectedValue(item.values, "official", quarterIndex),
    }))
    .sort((a, b) => (b.value ?? -1) - (a.value ?? -1));
  const placeItems = data.geotypes.map((item) => ({
    key: item.label,
    label: item.label,
    value: selectedValue(item.values, "official", quarterIndex),
    second: selectedValue(item.values, "expanded", quarterIndex),
  }));
  const ageItems = data.ageGroups.map((item) => ({
    key: item.label,
    label: `Age ${item.label}`,
    value: selectedValue(item.values, "official", quarterIndex),
  }));

  return (
    <section className="explorer-shell" aria-label="Interactive labour-market data explorer">
      <div className="explorer-topline">
        <div>
          <p className="explorer-eyebrow">INTERACTIVE DATA EXPLORER</p>
          <h2>Move through the evidence.</h2>
        </div>
        <p>Choose a lens, scrub across quarters, or move your pointer over a trend.</p>
      </div>

      <div className="explorer-layout">
        <aside className="explorer-sidebar" aria-label="Research topics">
          <p className="explorer-sidebar-label">EXPLORE BY</p>
          <nav className="explorer-nav">
            {VIEWS.map((item) => (
              <button
                type="button"
                key={item.id}
                className={`explorer-nav-item ${view === item.id ? "is-active" : ""}`}
                onClick={() => setView(item.id)}
                aria-pressed={view === item.id}
              >
                <span>{item.index}</span>
                <strong>{item.label}</strong>
                <span aria-hidden="true">↗</span>
              </button>
            ))}
          </nav>
          <div className="explorer-sidebar-note">
            <span>DATA WINDOW</span>
            <strong>2015Q1 — 2024Q4</strong>
            <small>40 quarterly observations</small>
          </div>
        </aside>

        <div className="explorer-panel" key={view}>
          <header className="explorer-panel-header">
            <div>
              <p>{activeView.index} / {activeView.label.toUpperCase()}</p>
              <h3>{view === "national" ? "The national trajectory" : activeView.label}</h3>
            </div>
            <div className="explorer-quarter-pill">
              <span>SELECTED QUARTER</span>
              <strong>{selectedPeriod}</strong>
            </div>
          </header>

          <p className="explorer-explanation">{activeView.description}</p>

          {view === "national" && (
            <>
              <div className="explorer-chart-legend">
                <span><i style={{ backgroundColor: COLORS.official }} /> Official rate</span>
                <button
                  type="button"
                  onClick={() => setShowExpanded((shown) => !shown)}
                  aria-pressed={showExpanded}
                  className={showExpanded ? "is-on" : ""}
                >
                  <i style={{ backgroundColor: COLORS.expanded }} />
                  Expanded rate {showExpanded ? "−" : "+"}
                </button>
              </div>
              <TrendGraph
                title="Official and expanded unemployment rates across 40 quarters"
                periods={data.periods}
                lines={nationalLines}
                maxValue={60}
                selectedIndex={quarterIndex}
                onSelectIndex={setQuarterIndex}
              />
              <div className="explorer-metrics">
                <Metric label="Official rate" value={percentage(currentNational.official)} />
                <Metric label="Expanded rate" value={percentage(currentNational.expanded)} note="Includes discouraged work-seekers" />
                <Metric label="Absorption rate" value={percentage(currentNational.absorption)} />
              </div>
            </>
          )}

          {view === "provinces" && (
            <>
              <div className="explorer-two-column">
                <div>
                  <div className="explorer-chart-label">
                    <span>OFFICIAL UNEMPLOYMENT</span>
                    <span>{selectedPeriod}</span>
                  </div>
                  <RateBars
                    items={provinceItems}
                    maxValue={60}
                    selected={selectedProvince}
                    onSelect={setSelectedProvince}
                  />
                </div>
                <div className="explorer-selection-card">
                  <span>SELECTED PROVINCE</span>
                  <h4>{activeProvince.label}</h4>
                  <strong>{percentage(selectedValue(activeProvince.values, "official", quarterIndex))}</strong>
                  <small>official unemployment · {selectedPeriod}</small>
                  <div className="explorer-mini-stat">
                    <span>National rate</span>
                    <b>{percentage(nationalProvinceRate)}</b>
                  </div>
                </div>
              </div>
              <TrendGraph
                title={`${activeProvince.label} official unemployment rate over time`}
                periods={data.periods}
                lines={[
                  { label: activeProvince.label, color: COLORS.official, values: activeProvince.values.map((point) => point.official) },
                  { label: "South Africa", color: COLORS.second, values: data.national.map((point) => point.official) },
                ]}
                maxValue={60}
                selectedIndex={quarterIndex}
                onSelectIndex={setQuarterIndex}
              />
            </>
          )}

          {view === "youth" && (
            <>
              <TrendGraph
                title="Official unemployment rate for age groups 15 to 24 and 15 to 34"
                periods={data.periods}
                lines={data.youth.map((item, index) => ({
                  label: `Ages ${item.label}`,
                  color: index === 0 ? COLORS.youth : COLORS.second,
                  values: item.values.map((point) => point.official),
                }))}
                maxValue={80}
                selectedIndex={quarterIndex}
                onSelectIndex={setQuarterIndex}
              />
              <div className="explorer-metrics">
                {data.youth.map((item) => (
                  <Metric
                    key={item.label}
                    label={`Official rate · ages ${item.label}`}
                    value={percentage(selectedValue(item.values, "official", quarterIndex))}
                    note={`NEET share: ${percentage(selectedValue(item.values, "neet", quarterIndex))}`}
                  />
                ))}
                <Metric
                  label="15–24 NEET count"
                  value={countInMillions(selectedValue(currentYouth?.values ?? [], "neetCount", quarterIndex))}
                  note="People not in employment, education or training"
                />
              </div>
            </>
          )}

          {view === "education" && (
            <>
              <div className="explorer-chart-label">
                <span>OFFICIAL UNEMPLOYMENT BY EDUCATION</span>
                <span>{selectedPeriod}</span>
              </div>
              <RateBars
                items={educationItems}
                maxValue={60}
                selected={selectedEducation}
                onSelect={setSelectedEducation}
              />
              <div className="explorer-selection-card explorer-selection-wide">
                <span>SELECTED EDUCATION GROUP</span>
                <h4>{activeEducation.label}</h4>
                <div className="explorer-metrics">
                  <Metric label="Official rate" value={percentage(selectedValue(activeEducation.values, "official", quarterIndex))} />
                  <Metric label="Expanded rate" value={percentage(selectedValue(activeEducation.values, "expanded", quarterIndex))} />
                  <Metric label="Absorption rate" value={percentage(selectedValue(activeEducation.values, "absorption", quarterIndex))} />
                </div>
              </div>
              <TrendGraph
                title={`${activeEducation.label} official unemployment rate over time`}
                periods={data.periods}
                lines={[{ label: activeEducation.label, color: COLORS.official, values: activeEducation.values.map((point) => point.official) }]}
                maxValue={60}
                selectedIndex={quarterIndex}
                onSelectIndex={setQuarterIndex}
              />
            </>
          )}

          {view === "places" && (
            <>
              <div className="explorer-chart-label explorer-chart-label-legend">
                <span>UNEMPLOYMENT RATE · {selectedPeriod}</span>
                <span><i style={{ backgroundColor: COLORS.official }} /> Official</span>
                <span><i style={{ backgroundColor: COLORS.expanded }} /> Expanded</span>
              </div>
              <RateBars
                items={placeItems}
                maxValue={70}
                selected={selectedGeotype}
                onSelect={setSelectedGeotype}
                compare={{ label: "Expanded", color: COLORS.expanded }}
              />
              <div className="explorer-selection-card explorer-selection-wide">
                <span>SELECTED SETTLEMENT TYPE</span>
                <h4>{activeGeotype.label}</h4>
                <div className="explorer-metrics">
                  <Metric label="Official rate" value={percentage(selectedValue(activeGeotype.values, "official", quarterIndex))} />
                  <Metric label="Expanded rate" value={percentage(selectedValue(activeGeotype.values, "expanded", quarterIndex))} />
                  <Metric
                    label="Expanded-rate gap"
                    value={
                      selectedGeoExpanded == null || selectedGeoOfficial == null
                        ? "No observation"
                        : `${(selectedGeoExpanded - selectedGeoOfficial).toFixed(1)} pp`
                    }
                    note="Percentage-point difference"
                  />
                </div>
              </div>
              <p className="explorer-inline-note">
                Geography data are incomplete: the source has no geography-type
                observations for 2016 and no Farm observations for 2020.
              </p>
            </>
          )}

          {view === "age" && (
            <>
              <div className="explorer-chart-label">
                <span>OFFICIAL UNEMPLOYMENT BY AGE</span>
                <span>{selectedPeriod}</span>
              </div>
              <RateBars
                items={ageItems}
                maxValue={80}
                selected={selectedAgeGroup}
                onSelect={setSelectedAgeGroup}
              />
              <div className="explorer-selection-card explorer-selection-wide">
                <span>SELECTED AGE GROUP</span>
                <h4>Age {activeAge.label}</h4>
                <div className="explorer-metrics">
                  <Metric label="Official rate" value={percentage(selectedValue(activeAge.values, "official", quarterIndex))} />
                  <Metric label="Expanded rate" value={percentage(selectedValue(activeAge.values, "expanded", quarterIndex))} />
                  <Metric label="Absorption rate" value={percentage(selectedValue(activeAge.values, "absorption", quarterIndex))} />
                </div>
              </div>
              <TrendGraph
                title={`Age ${activeAge.label} official unemployment rate over time`}
                periods={data.periods}
                lines={[{ label: `Age ${activeAge.label}`, color: COLORS.youth, values: activeAge.values.map((point) => point.official) }]}
                maxValue={80}
                selectedIndex={quarterIndex}
                onSelectIndex={setQuarterIndex}
              />
            </>
          )}

          <div className="explorer-scrubber">
            <div>
              <span>SCRUB THROUGH QUARTERS</span>
              <strong>{selectedPeriod}</strong>
            </div>
            <input
              type="range"
              min="0"
              max={data.periods.length - 1}
              step="1"
              value={quarterIndex}
              onChange={(event) => setQuarterIndex(Number(event.target.value))}
              aria-label="Select quarter in the research series"
            />
            <div className="explorer-scrubber-range">
              <span>{data.periods[0]}</span>
              <span>{data.periods[data.periods.length - 1]}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
