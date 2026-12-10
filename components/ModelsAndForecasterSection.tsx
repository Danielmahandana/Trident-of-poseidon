"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { User } from "@supabase/supabase-js";
import nationalData from "@/web_data/01_national_trends.json";
import {
  supabase,
  type LabDataset,
  type LabEnvironment,
  type LabModel,
} from "@/lib/supabase";

type IndicatorKey = "official_rate" | "expanded_rate" | "absorption_rate";

const INDICATOR_LABELS: Record<IndicatorKey, string> = {
  official_rate: "Official Unemployment Rate (%)",
  expanded_rate: "Expanded Unemployment Rate (%)",
  absorption_rate: "Employment Absorption Rate (%)",
};

function addQuarters(year: number, qtr: number, offset: number) {
  const total = year * 4 + (qtr - 1) + offset;
  const y = Math.floor(total / 4);
  const q = (total % 4) + 1;
  return `${y}Q${q}`;
}

export function ModelsAndForecasterSection() {
  const [user, setUser] = useState<User | null>(null);
  const [models, setModels] = useState<LabModel[]>([]);
  const [environments, setEnvironments] = useState<LabEnvironment[]>([]);
  const [datasets, setDatasets] = useState<LabDataset[]>([]);
  const [selectedModelId, setSelectedModelId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Forecaster interactive controls
  const [direction, setDirection] = useState<
    "bidirectional" | "backward" | "forward"
  >("bidirectional");
  const [backcastQ, setBackcastQ] = useState(12);
  const [forwardQ, setForwardQ] = useState(12);
  const [drift, setDrift] = useState(0.14);
  const [damping, setDamping] = useState(0.91);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Upload model form state
  const [showUpload, setShowUpload] = useState(false);
  const [mName, setMName] = useState("");
  const [mVersion, setMVersion] = useState("v1.0.0");
  const [mArch, setMArch] = useState("Damped State-Space / ONNX");
  const [mIndicator, setMIndicator] =
    useState<IndicatorKey>("official_rate");
  const [mEnvId, setMEnvId] = useState("");
  const [mDatasetId, setMDatasetId] = useState("");
  const [mDesc, setMDesc] = useState("");
  const [mFile, setMFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null);
    });
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => setUser(session?.user ?? null)
    );
    return () => listener.subscription.unsubscribe();
  }, []);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const [mRes, eRes, dRes] = await Promise.all([
      supabase
        .from("lab_models")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("lab_environments")
        .select("*")
        .order("created_at", { ascending: true }),
      supabase
        .from("lab_datasets")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);

    if (mRes.data && mRes.data.length > 0) {
      setModels(mRes.data);
      if (!selectedModelId) {
        const first = mRes.data[0];
        setSelectedModelId(first.id);
        setBackcastQ(first.backcast_quarters ?? 12);
        setForwardQ(first.horizon_quarters ?? 12);
        setDrift(first.parameters?.drift ?? 0.14);
        setDamping(first.parameters?.damping ?? 0.91);
      }
    }
    if (eRes.data) {
      setEnvironments(eRes.data);
      if (eRes.data.length > 0 && !mEnvId) setMEnvId(eRes.data[0].id);
    }
    if (dRes.data) {
      setDatasets(dRes.data);
    }
    setLoading(false);
  }, [mEnvId, selectedModelId]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const activeModel =
    models.find((m) => m.id === selectedModelId) ?? models[0] ?? null;

  const selectModel = (m: LabModel) => {
    setSelectedModelId(m.id);
    setBackcastQ(m.backcast_quarters ?? 12);
    setForwardQ(m.horizon_quarters ?? 12);
    setDrift(m.parameters?.drift ?? 0.14);
    setDamping(m.parameters?.damping ?? 0.91);
    setHoveredIdx(null);
  };

  const handleUploadModel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !mFile) return;

    setUploading(true);
    setFeedback(null);

    try {
      const safeName = mFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const storagePath = `${user.id}/${Date.now()}-${safeName}`;

      const { error: uploadErr } = await supabase.storage
        .from("lab-models")
        .upload(storagePath, mFile, { upsert: false });

      if (uploadErr) throw uploadErr;

      const { data: inserted, error: insertErr } = await supabase
        .from("lab_models")
        .insert({
          name: mName.trim(),
          version: mVersion.trim(),
          architecture: mArch.trim(),
          target_indicator: mIndicator,
          environment_id: mEnvId || null,
          dataset_id: mDatasetId || null,
          file_path: storagePath,
          file_size_bytes: mFile.size,
          horizon_quarters: forwardQ,
          backcast_quarters: backcastQ,
          parameters: {
            drift,
            damping,
            seasonal_amp: 0.55,
            uncertainty_scale: 1.15,
          },
          metrics: {
            mae_backcast: `${backcastStats.mae.toFixed(2)} pp`,
            rmse_backcast: `${backcastStats.rmse.toFixed(2)} pp`,
            coverage_95: `${backcastStats.coverage.toFixed(0)}%`,
          },
          description: mDesc.trim() || null,
          uploaded_by: user.id,
        })
        .select()
        .single();

      if (insertErr) throw insertErr;

      setMName("");
      setMDesc("");
      setMFile(null);
      setShowUpload(false);
      setFeedback("Saved model uploaded and registered in Supabase.");
      await fetchAll();
      if (inserted) selectModel(inserted as LabModel);
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : "Failed to upload saved model."
      );
    } finally {
      setUploading(false);
    }
  };

  // Build Bidirectional (Backcast + Forecast) series from real 40-quarter QLFS data
  const indicator: IndicatorKey =
    (activeModel?.target_indicator as IndicatorKey) || "official_rate";

  const { points, backcastStats, yMin, yMax } = useMemo(() => {
    const raw = nationalData.data;
    const seasonalAmp = activeModel?.parameters?.seasonal_amp ?? 0.55;
    const uScale = activeModel?.parameters?.uncertainty_scale ?? 1.1;

    const getVal = (row: (typeof raw)[number]) =>
      indicator === "expanded_rate"
        ? row.expanded_rate
        : indicator === "absorption_rate"
        ? row.absorption_rate
        : row.official_rate;

    const splitIdx = Math.max(4, raw.length - backcastQ);
    const anchorVal = getVal(raw[splitIdx]);
    const lastRow = raw[raw.length - 1];
    const lastActual = getVal(lastRow);

    type Point = {
      period: string;
      actual: number | null;
      backcast: number | null;
      forecast: number | null;
      ciLow: number | null;
      ciHigh: number | null;
    };

    const pts: Point[] = [];

    // Historical quarters (with backcast overlay on the last `backcastQ` quarters)
    let bLevel = anchorVal;
    let bTrend = drift;
    for (let i = 0; i < raw.length; i++) {
      const actual = getVal(raw[i]);
      if (i < splitIdx || direction === "forward") {
        pts.push({
          period: raw[i].period,
          actual,
          backcast: i === splitIdx && direction !== "forward" ? actual : null,
          forecast: null,
          ciLow: null,
          ciHigh: null,
        });
      } else {
        const k = i - splitIdx;
        if (k === 0) {
          pts.push({
            period: raw[i].period,
            actual,
            backcast: actual,
            forecast: null,
            ciLow: actual,
            ciHigh: actual,
          });
        } else {
          bTrend = bTrend * damping;
          bLevel = bLevel + bTrend;
          const seasonal =
            seasonalAmp * Math.sin((raw[i].Qtr - 1) * (Math.PI / 2));
          const pred = bLevel + seasonal;
          const halfWidth = uScale * 0.65 * Math.sqrt(k);
          pts.push({
            period: raw[i].period,
            actual,
            backcast: pred,
            forecast: null,
            ciLow: pred - halfWidth,
            ciHigh: pred + halfWidth,
          });
        }
      }
    }

    // Forward quarters beyond 2024Q4
    if (direction !== "backward") {
      let fLevel = lastActual;
      let fTrend = drift;
      for (let k = 1; k <= forwardQ; k++) {
        fTrend = fTrend * damping;
        fLevel = fLevel + fTrend;
        const qtr = ((lastRow.Qtr - 1 + k) % 4) + 1;
        const seasonal = seasonalAmp * Math.sin((qtr - 1) * (Math.PI / 2));
        const pred = fLevel + seasonal;
        const halfWidth = uScale * 0.72 * Math.sqrt(k);
        pts.push({
          period: addQuarters(lastRow.Year, lastRow.Qtr, k),
          actual: null,
          backcast: null,
          forecast: pred,
          ciLow: pred - halfWidth,
          ciHigh: pred + halfWidth,
        });
      }
      // Connect forecast seamlessly from last actual
      const lastHistIdx = raw.length - 1;
      pts[lastHistIdx] = {
        ...pts[lastHistIdx],
        forecast: lastActual,
      };
    }

    // Backcast error metrics
    const evaluated = pts.filter(
      (p) => p.actual !== null && p.backcast !== null && p.period !== raw[splitIdx].period
    );
    const absSum = evaluated.reduce(
      (acc, p) => acc + Math.abs((p.actual ?? 0) - (p.backcast ?? 0)),
      0
    );
    const sqSum = evaluated.reduce(
      (acc, p) => acc + Math.pow((p.actual ?? 0) - (p.backcast ?? 0), 2),
      0
    );
    const inBand = evaluated.filter(
      (p) =>
        p.actual !== null &&
        p.ciLow !== null &&
        p.ciHigh !== null &&
        p.actual >= p.ciLow &&
        p.actual <= p.ciHigh
    ).length;

    const allVals = pts.flatMap((p) =>
      [p.actual, p.backcast, p.forecast, p.ciLow, p.ciHigh].filter(
        (v): v is number => v !== null
      )
    );
    const minV = Math.floor(Math.min(...allVals) - 2);
    const maxV = Math.ceil(Math.max(...allVals) + 2);

    return {
      points: pts,
      backcastStats: {
        mae: evaluated.length > 0 ? absSum / evaluated.length : 0,
        rmse: evaluated.length > 0 ? Math.sqrt(sqSum / evaluated.length) : 0,
        coverage:
          evaluated.length > 0 ? (inBand / evaluated.length) * 100 : 100,
      },
      yMin: minV,
      yMax: maxV,
    };
  }, [activeModel, backcastQ, damping, direction, drift, forwardQ, indicator]);

  // SVG dimensions
  const W = 740;
  const H = 310;
  const pad = { top: 24, right: 24, bottom: 40, left: 48 };
  const xAt = (i: number) =>
    pad.left + (i / Math.max(points.length - 1, 1)) * (W - pad.left - pad.right);
  const yAt = (v: number) =>
    H - pad.bottom - ((v - yMin) / Math.max(yMax - yMin, 1)) * (H - pad.top - pad.bottom);

  const actualPts = points
    .map((p, i) => (p.actual !== null ? `${xAt(i)},${yAt(p.actual)}` : null))
    .filter(Boolean)
    .join(" ");

  const backcastPts = points
    .map((p, i) =>
      p.backcast !== null ? `${xAt(i)},${yAt(p.backcast)}` : null
    )
    .filter(Boolean)
    .join(" ");

  const forecastPts = points
    .map((p, i) =>
      p.forecast !== null ? `${xAt(i)},${yAt(p.forecast)}` : null
    )
    .filter(Boolean)
    .join(" ");

  const ciBandPoints = (key: "backcast" | "forecast") => {
    const sub = points
      .map((p, i) => ({ p, i }))
      .filter(({ p }) => p[key] !== null && p.ciLow !== null && p.ciHigh !== null);
    if (sub.length < 2) return "";
    return [
      ...sub.map(({ p, i }) => `${xAt(i)},${yAt(p.ciHigh as number)}`),
      ...sub
        .slice()
        .reverse()
        .map(({ p, i }) => `${xAt(i)},${yAt(p.ciLow as number)}`),
    ].join(" ");
  };

  const activePoint =
    hoveredIdx !== null && points[hoveredIdx]
      ? points[hoveredIdx]
      : points[points.length - 1];

  const getModelUrl = (path: string) =>
    path.startsWith("seed/")
      ? null
      : supabase.storage.from("lab-models").getPublicUrl(path).data.publicUrl;

  return (
    <section
      id="models-forecaster"
      className="bg-[#F5F2EA] text-[#171717] py-20 sm:py-24 border-t border-[#171717]/10"
    >
      <div className="max-w-6xl mx-auto px-6 sm:px-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <p className="font-mono text-xs tracking-[0.18em] uppercase text-[#5E7361] mb-3">
              SAVED MODELS · FORWARD &amp; BACKWARD FORECASTING
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl tracking-tight text-[#171717]">
              Model Catalogue &amp; Bidirectional Forecaster
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-5 self-start md:self-auto">
            <Link
              href="/forecasts"
              className="font-mono text-xs uppercase tracking-wider text-[#5E7361] pb-1 border-b border-[#5E7361] hover:opacity-80"
            >
              SARIMA / SARIMAX Outlook (2026–2029) →
            </Link>
            <Link
              href="/evals"
              className="font-mono text-xs uppercase tracking-wider text-[#6E6D66] pb-1 border-b border-transparent hover:text-[#171717]"
            >
              Evaluations →
            </Link>
            {user && (
              <button
                type="button"
                onClick={() => setShowUpload((v) => !v)}
                className="font-mono text-xs uppercase tracking-wider text-[#171717] pb-1 border-b border-[#5E7361] hover:text-[#5E7361] cursor-pointer"
              >
                {showUpload ? "Cancel upload" : "+ Upload saved model"}
              </button>
            )}
          </div>
        </div>

        {feedback && (
          <p className="font-mono text-xs text-[#5E7361] mb-6">{feedback}</p>
        )}

        {/* Unboxed Saved Model Upload Form */}
        {showUpload && user && (
          <form
            onSubmit={handleUploadModel}
            className="mb-12 py-6 border-y border-[#171717]/15 grid grid-cols-1 sm:grid-cols-12 gap-5 items-end"
          >
            <div className="sm:col-span-3">
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#6E6D66] mb-1">
                Model Name
              </label>
              <input
                type="text"
                required
                value={mName}
                onChange={(e) => setMName(e.target.value)}
                placeholder="Poseidon-Youth-VAR"
                className="w-full bg-transparent border-b border-[#171717]/25 py-1.5 text-sm focus:outline-none focus:border-[#5E7361]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#6E6D66] mb-1">
                Version
              </label>
              <input
                type="text"
                required
                value={mVersion}
                onChange={(e) => setMVersion(e.target.value)}
                className="w-full bg-transparent border-b border-[#171717]/25 py-1.5 text-sm focus:outline-none focus:border-[#5E7361]"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#6E6D66] mb-1">
                Architecture
              </label>
              <input
                type="text"
                required
                value={mArch}
                onChange={(e) => setMArch(e.target.value)}
                className="w-full bg-transparent border-b border-[#171717]/25 py-1.5 text-sm focus:outline-none focus:border-[#5E7361]"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#6E6D66] mb-1">
                Target Indicator
              </label>
              <select
                value={mIndicator}
                onChange={(e) => setMIndicator(e.target.value as IndicatorKey)}
                className="w-full bg-transparent border-b border-[#171717]/25 py-1.5 text-sm focus:outline-none focus:border-[#5E7361]"
              >
                <option value="official_rate">Official Rate</option>
                <option value="expanded_rate">Expanded Rate</option>
                <option value="absorption_rate">Absorption Rate</option>
              </select>
            </div>
            <div className="sm:col-span-3">
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#6E6D66] mb-1">
                Environment
              </label>
              <select
                value={mEnvId}
                onChange={(e) => setMEnvId(e.target.value)}
                className="w-full bg-transparent border-b border-[#171717]/25 py-1.5 text-sm focus:outline-none focus:border-[#5E7361]"
              >
                {environments.map((env) => (
                  <option key={env.id} value={env.id}>
                    {env.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-3">
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#6E6D66] mb-1">
                Training Dataset
              </label>
              <select
                value={mDatasetId}
                onChange={(e) => setMDatasetId(e.target.value)}
                className="w-full bg-transparent border-b border-[#171717]/25 py-1.5 text-sm focus:outline-none focus:border-[#5E7361]"
              >
                <option value="">Built-in QLFS 2015–2024</option>
                {datasets.map((ds) => (
                  <option key={ds.id} value={ds.id}>
                    {ds.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-6">
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#6E6D66] mb-1">
                Description
              </label>
              <input
                type="text"
                value={mDesc}
                onChange={(e) => setMDesc(e.target.value)}
                placeholder="Trained on 40 quarters; calibrated for forward & backward horizon"
                className="w-full bg-transparent border-b border-[#171717]/25 py-1.5 text-sm focus:outline-none focus:border-[#5E7361]"
              />
            </div>
            <div className="sm:col-span-8">
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#6E6D66] mb-1">
                Saved Model Artifact (.pkl, .onnx, .pt, .safetensors, .json)
              </label>
              <input
                type="file"
                required
                accept=".pkl,.onnx,.pt,.pth,.safetensors,.json,.joblib,.zip"
                onChange={(e) => setMFile(e.target.files?.[0] ?? null)}
                className="w-full text-xs font-mono text-[#6E6D66] file:mr-3 file:border-0 file:bg-transparent file:font-mono file:text-xs file:text-[#5E7361] file:cursor-pointer"
              />
            </div>
            <div className="sm:col-span-4 flex justify-end">
              <button
                type="submit"
                disabled={uploading || !mFile}
                className="font-mono text-xs uppercase tracking-wider text-[#171717] pb-1 border-b border-[#5E7361] hover:text-[#5E7361] cursor-pointer disabled:opacity-50"
              >
                {uploading ? "Uploading..." : "Publish saved model →"}
              </button>
            </div>
          </form>
        )}

        {/* Two-Column Editorial Workbench: Model Selector (Left) + Bidirectional Forecaster (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Saved Models Catalogue */}
          <aside className="lg:col-span-4 space-y-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6E6D66]">
              SAVED MODELS ({models.length})
            </p>

            {loading ? (
              <p className="font-mono text-xs text-[#6E6D66]">
                Loading saved models...
              </p>
            ) : (
              <div className="divide-y divide-[#171717]/12 border-y border-[#171717]/12">
                {models.map((m) => {
                  const isActive = activeModel?.id === m.id;
                  const downloadUrl = getModelUrl(m.file_path);
                  return (
                    <div
                      key={m.id}
                      onClick={() => selectModel(m)}
                      className={`py-4 cursor-pointer transition-colors ${
                        isActive ? "opacity-100" : "opacity-70 hover:opacity-100"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <span className="flex items-center gap-2 font-serif text-lg text-[#171717]">
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              isActive ? "bg-[#5E7361]" : "bg-[#171717]/20"
                            }`}
                          />
                          {m.name}
                        </span>
                        <span className="font-mono text-[10px] text-[#5E7361]">
                          {m.version}
                        </span>
                      </div>
                      <p className="font-mono text-[11px] text-[#6E6D66] pl-3.5">
                        {m.architecture}
                      </p>
                      {m.description && (
                        <p className="text-xs text-[#6E6D66] mt-1.5 pl-3.5 leading-relaxed">
                          {m.description}
                        </p>
                      )}
                      {downloadUrl && (
                        <a
                          href={downloadUrl}
                          target="_blank"
                          rel="noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="inline-block mt-2 pl-3.5 font-mono text-[11px] text-[#5E7361] hover:underline"
                        >
                          Download artifact →
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Interactive Model Parameters */}
            <div className="space-y-5 pt-2">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#6E6D66]">
                FORECASTING PARAMETERS
              </p>

              {direction !== "forward" && (
                <div>
                  <div className="flex justify-between font-mono text-[11px] mb-1.5">
                    <span className="text-[#6E6D66]">Backward (Hindcast)</span>
                    <span>−{backcastQ} quarters</span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={24}
                    step={2}
                    value={backcastQ}
                    onChange={(e) => setBackcastQ(Number(e.target.value))}
                    className="w-full accent-[#5E7361] cursor-pointer"
                  />
                </div>
              )}

              {direction !== "backward" && (
                <div>
                  <div className="flex justify-between font-mono text-[11px] mb-1.5">
                    <span className="text-[#6E6D66]">Forward (Forecast)</span>
                    <span>+{forwardQ} quarters</span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={20}
                    step={2}
                    value={forwardQ}
                    onChange={(e) => setForwardQ(Number(e.target.value))}
                    className="w-full accent-[#5E7361] cursor-pointer"
                  />
                </div>
              )}

              <div>
                <div className="flex justify-between font-mono text-[11px] mb-1.5">
                  <span className="text-[#6E6D66]">Trend Drift (pp/qtr)</span>
                  <span>{drift.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={-0.3}
                  max={0.45}
                  step={0.02}
                  value={drift}
                  onChange={(e) => setDrift(Number(e.target.value))}
                  className="w-full accent-[#5E7361] cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between font-mono text-[11px] mb-1.5">
                  <span className="text-[#6E6D66]">Damping Factor</span>
                  <span>{damping.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={0.7}
                  max={1.0}
                  step={0.01}
                  value={damping}
                  onChange={(e) => setDamping(Number(e.target.value))}
                  className="w-full accent-[#5E7361] cursor-pointer"
                />
              </div>
            </div>
          </aside>

          {/* Right Bidirectional Graph */}
          <div className="lg:col-span-8">
            <div className="flex flex-wrap items-baseline justify-between gap-4 pb-4 mb-6 border-b border-[#171717]/15">
              <div>
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#5E7361]">
                  {activeModel ? `${activeModel.name} · ${activeModel.version}` : "POSEIDON FORECASTER"}
                </span>
                <h3 className="font-serif text-2xl text-[#171717] mt-0.5">
                  {INDICATOR_LABELS[indicator]}
                </h3>
              </div>

              {/* Direction Switcher */}
              <div className="flex gap-5">
                {(
                  [
                    ["bidirectional", "Backcast + Forecast"],
                    ["backward", "Backward Only"],
                    ["forward", "Forward Only"],
                  ] as const
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setDirection(mode)}
                    className={`pb-1.5 text-xs font-mono cursor-pointer border-b-2 transition-colors ${
                      direction === mode
                        ? "border-[#5E7361] text-[#171717] font-medium"
                        : "border-transparent text-[#6E6D66] hover:text-[#171717]"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="w-full h-auto overflow-visible"
              onMouseLeave={() => setHoveredIdx(null)}
            >
              {[yMin, Math.round((yMin + yMax) / 2), yMax].map((tick) => (
                <g key={tick}>
                  <line
                    x1={pad.left}
                    y1={yAt(tick)}
                    x2={W - pad.right}
                    y2={yAt(tick)}
                    stroke="#171717"
                    strokeOpacity="0.08"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={pad.left - 8}
                    y={yAt(tick) + 3}
                    textAnchor="end"
                    className="font-mono text-[10px] fill-[#6E6D66]"
                  >
                    {tick}%
                  </text>
                </g>
              ))}

              {/* 95% CI Fan for Backcast & Forecast */}
              {direction !== "forward" && (
                <polygon
                  points={ciBandPoints("backcast")}
                  fill="#B9A88C"
                  fillOpacity="0.22"
                />
              )}
              {direction !== "backward" && (
                <polygon
                  points={ciBandPoints("forecast")}
                  fill="#89978A"
                  fillOpacity="0.24"
                />
              )}

              {/* Actuals (2015Q1–2024Q4) */}
              <polyline
                points={actualPts}
                fill="none"
                stroke="#171717"
                strokeWidth="1.9"
              />

              {/* Backward Hindcast */}
              {direction !== "forward" && (
                <polyline
                  points={backcastPts}
                  fill="none"
                  stroke="#B9A88C"
                  strokeWidth="2"
                  strokeDasharray="4 3"
                />
              )}

              {/* Forward Forecast */}
              {direction !== "backward" && (
                <polyline
                  points={forecastPts}
                  fill="none"
                  stroke="#5E7361"
                  strokeWidth="2.2"
                />
              )}

              {/* Hover scrub columns */}
              {points.map((p, i) => (
                <rect
                  key={p.period}
                  x={xAt(i) - 6}
                  y={pad.top}
                  width="12"
                  height={H - pad.top - pad.bottom}
                  fill="transparent"
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredIdx(i)}
                />
              ))}

              {hoveredIdx !== null && points[hoveredIdx] && (
                <line
                  x1={xAt(hoveredIdx)}
                  y1={pad.top}
                  x2={xAt(hoveredIdx)}
                  y2={H - pad.bottom}
                  stroke="#5E7361"
                  strokeOpacity="0.45"
                />
              )}
            </svg>

            {/* Legend & Live Readout */}
            <div className="mt-4 pt-4 border-t border-[#171717]/10 flex flex-wrap items-center justify-between gap-4 font-mono text-xs">
              <div className="flex flex-wrap gap-5">
                <span className="text-[#171717]">
                  — Actual ({activePoint.period}):{" "}
                  <strong>
                    {activePoint.actual !== null
                      ? `${activePoint.actual.toFixed(2)}%`
                      : "Future"}
                  </strong>
                </span>
                {activePoint.backcast !== null && (
                  <span className="text-[#8A7757]">
                    -- Backcast:{" "}
                    <strong>{activePoint.backcast.toFixed(2)}%</strong>
                  </span>
                )}
                {activePoint.forecast !== null && (
                  <span className="text-[#5E7361]">
                    — Forecast:{" "}
                    <strong>{activePoint.forecast.toFixed(2)}%</strong>
                  </span>
                )}
              </div>

              {direction !== "forward" && (
                <div className="flex gap-4 text-[#6E6D66]">
                  <span>
                    Backcast MAE:{" "}
                    <strong className="text-[#171717]">
                      {backcastStats.mae.toFixed(2)} pp
                    </strong>
                  </span>
                  <span>
                    95% CI Cov:{" "}
                    <strong className="text-[#5E7361]">
                      {backcastStats.coverage.toFixed(0)}%
                    </strong>
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
