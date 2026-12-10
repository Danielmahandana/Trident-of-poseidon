"use client";

import React, { useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import {
  supabase,
  type LabDataset,
  type LabEnvironment,
} from "@/lib/supabase";
import { LabAuthControl } from "./LabAuthControl";

export function EnvironmentsDatasetsSection() {
  const [user, setUser] = useState<User | null>(null);
  const [environments, setEnvironments] = useState<LabEnvironment[]>([]);
  const [datasets, setDatasets] = useState<LabDataset[]>([]);
  const [selectedEnvId, setSelectedEnvId] = useState<string>("all");
  const [loading, setLoading] = useState(true);

  // Upload dataset form state
  const [showUpload, setShowUpload] = useState(false);
  const [dsName, setDsName] = useState("");
  const [dsSource, setDsSource] = useState("Stats SA QLFS / LMDSA");
  const [dsCoverage, setDsCoverage] = useState("2015Q1–2024Q4");
  const [dsEnvId, setDsEnvId] = useState("");
  const [dsNotes, setDsNotes] = useState("");
  const [dsFile, setDsFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const [envRes, dsRes] = await Promise.all([
      supabase
        .from("lab_environments")
        .select("*")
        .order("created_at", { ascending: true }),
      supabase
        .from("lab_datasets")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);

    if (envRes.data) {
      setEnvironments(envRes.data);
      if (envRes.data.length > 0 && !dsEnvId) {
        setDsEnvId(envRes.data[0].id);
      }
    }
    if (dsRes.data) {
      setDatasets(dsRes.data);
    }
    setLoading(false);
  }, [dsEnvId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleUploadDataset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !dsFile) return;

    setUploading(true);
    setFeedback(null);

    try {
      const ext = dsFile.name.split(".").pop()?.toLowerCase() ?? "dat";
      const safeName = dsFile.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const storagePath = `${user.id}/${Date.now()}-${safeName}`;

      const { error: uploadErr } = await supabase.storage
        .from("lab-datasets")
        .upload(storagePath, dsFile, { upsert: false });

      if (uploadErr) throw uploadErr;

      const { error: insertErr } = await supabase.from("lab_datasets").insert({
        environment_id: dsEnvId || null,
        name: dsName.trim(),
        source: dsSource.trim(),
        coverage: dsCoverage.trim(),
        format: ext.toUpperCase(),
        file_path: storagePath,
        file_size_bytes: dsFile.size,
        notes: dsNotes.trim() || null,
        uploaded_by: user.id,
      });

      if (insertErr) throw insertErr;

      setDsName("");
      setDsNotes("");
      setDsFile(null);
      setShowUpload(false);
      setFeedback("Dataset uploaded and registered in Supabase.");
      await fetchData();
    } catch (err) {
      setFeedback(
        err instanceof Error ? err.message : "Failed to upload dataset."
      );
    } finally {
      setUploading(false);
    }
  };

  const visibleDatasets =
    selectedEnvId === "all"
      ? datasets
      : datasets.filter((d) => d.environment_id === selectedEnvId);

  const getPublicUrl = (path: string) =>
    supabase.storage.from("lab-datasets").getPublicUrl(path).data.publicUrl;

  return (
    <section
      id="environments"
      className="bg-[#F5F2EA] text-[#171717] py-20 sm:py-24 border-t border-[#171717]/10"
    >
      <div className="max-w-6xl mx-auto px-6 sm:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <p className="font-mono text-xs tracking-[0.18em] uppercase text-[#5E7361] mb-3">
              RESEARCH ENVIRONMENTS &amp; DATASETS
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl tracking-tight text-[#171717]">
              Environments &amp; Supabase Dataset Registry
            </h2>
          </div>
          <p className="text-sm text-[#6E6D66] max-w-md leading-relaxed">
            Reproducible compute environments and the microdata files used to
            train, calibrate, and evaluate our models.
          </p>
        </div>

        <LabAuthControl onUserChange={setUser} />

        {/* Environments Filter Strip */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-10 pb-10 border-b border-[#171717]/12">
          {environments.map((env) => {
            const active = selectedEnvId === env.id;
            return (
              <div
                key={env.id}
                onClick={() =>
                  setSelectedEnvId((prev) => (prev === env.id ? "all" : env.id))
                }
                className={`pt-4 border-t-2 transition-colors cursor-pointer ${
                  active
                    ? "border-[#5E7361]"
                    : "border-[#171717]/15 hover:border-[#171717]/40"
                }`}
              >
                <div className="flex items-baseline justify-between gap-3 mb-2">
                  <h3 className="font-serif text-2xl text-[#171717]">
                    {env.name}
                  </h3>
                  <span className="font-mono text-[11px] text-[#5E7361]">
                    {env.runtime}
                  </span>
                </div>
                <p className="text-sm text-[#6E6D66] leading-relaxed">
                  {env.description}
                </p>
              </div>
            );
          })}
        </div>

        {/* Datasets Header + Upload Trigger */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap items-center gap-6">
            <h3 className="font-serif text-2xl text-[#171717]">
              Uploaded Datasets ({visibleDatasets.length})
            </h3>
            {selectedEnvId !== "all" && (
              <button
                type="button"
                onClick={() => setSelectedEnvId("all")}
                className="font-mono text-xs text-[#5E7361] hover:underline cursor-pointer"
              >
                Show all environments
              </button>
            )}
          </div>

          {user && (
            <button
              type="button"
              onClick={() => setShowUpload((v) => !v)}
              className="font-mono text-xs uppercase tracking-wider text-[#171717] pb-1 border-b border-[#5E7361] hover:text-[#5E7361] cursor-pointer"
            >
              {showUpload ? "Cancel upload" : "+ Upload dataset to Supabase"}
            </button>
          )}
        </div>

        {feedback && (
          <p className="font-mono text-xs text-[#5E7361] mb-6">{feedback}</p>
        )}

        {/* Unboxed Upload Form */}
        {showUpload && user && (
          <form
            onSubmit={handleUploadDataset}
            className="mb-10 py-6 border-y border-[#171717]/15 grid grid-cols-1 sm:grid-cols-12 gap-5 items-end"
          >
            <div className="sm:col-span-4">
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#6E6D66] mb-1">
                Dataset Name
              </label>
              <input
                type="text"
                required
                value={dsName}
                onChange={(e) => setDsName(e.target.value)}
                placeholder="QLFS 2015Q1–2024Q4 Microdata"
                className="w-full bg-transparent border-b border-[#171717]/25 py-1.5 text-sm focus:outline-none focus:border-[#5E7361]"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#6E6D66] mb-1">
                Environment
              </label>
              <select
                value={dsEnvId}
                onChange={(e) => setDsEnvId(e.target.value)}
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
                Source
              </label>
              <input
                type="text"
                required
                value={dsSource}
                onChange={(e) => setDsSource(e.target.value)}
                className="w-full bg-transparent border-b border-[#171717]/25 py-1.5 text-sm focus:outline-none focus:border-[#5E7361]"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#6E6D66] mb-1">
                Coverage
              </label>
              <input
                type="text"
                required
                value={dsCoverage}
                onChange={(e) => setDsCoverage(e.target.value)}
                className="w-full bg-transparent border-b border-[#171717]/25 py-1.5 text-sm focus:outline-none focus:border-[#5E7361]"
              />
            </div>
            <div className="sm:col-span-5">
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#6E6D66] mb-1">
                Provenance / Notes
              </label>
              <input
                type="text"
                value={dsNotes}
                onChange={(e) => setDsNotes(e.target.value)}
                placeholder="Weighted quarterly panel, Taylor-linearised SEs"
                className="w-full bg-transparent border-b border-[#171717]/25 py-1.5 text-sm focus:outline-none focus:border-[#5E7361]"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="block font-mono text-[10px] uppercase tracking-wider text-[#6E6D66] mb-1">
                Dataset File (.csv, .json, .parquet, .xlsx)
              </label>
              <input
                type="file"
                required
                accept=".csv,.json,.parquet,.xlsx,.zip"
                onChange={(e) => setDsFile(e.target.files?.[0] ?? null)}
                className="w-full text-xs font-mono text-[#6E6D66] file:mr-3 file:border-0 file:bg-transparent file:font-mono file:text-xs file:text-[#5E7361] file:cursor-pointer"
              />
            </div>
            <div className="sm:col-span-3 flex justify-end">
              <button
                type="submit"
                disabled={uploading || !dsFile}
                className="font-mono text-xs uppercase tracking-wider text-[#171717] pb-1 border-b border-[#5E7361] hover:text-[#5E7361] cursor-pointer disabled:opacity-50"
              >
                {uploading ? "Uploading..." : "Save dataset →"}
              </button>
            </div>
          </form>
        )}

        {/* Datasets List */}
        {loading ? (
          <p className="font-mono text-xs text-[#6E6D66] py-6">
            Loading dataset registry from Supabase...
          </p>
        ) : visibleDatasets.length === 0 ? (
          <p className="text-sm text-[#6E6D66] py-6 border-y border-[#171717]/10">
            No custom datasets uploaded to Supabase yet. Sign in above to upload
            a dataset file, or inspect the built-in{" "}
            <code className="font-mono text-xs text-[#171717]">web_data/</code>{" "}
            corpus on the Data page.
          </p>
        ) : (
          <div className="divide-y divide-[#171717]/12 border-y border-[#171717]/12">
            {visibleDatasets.map((ds) => {
              const env = environments.find((e) => e.id === ds.environment_id);
              const sizeKb = Math.max(1, Math.round(ds.file_size_bytes / 1024));
              return (
                <div
                  key={ds.id}
                  className="py-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-baseline"
                >
                  <div className="md:col-span-5">
                    <h4 className="font-serif text-xl text-[#171717]">
                      {ds.name}
                    </h4>
                    <p className="text-xs text-[#6E6D66] mt-0.5">
                      {ds.source}
                      {ds.notes ? ` · ${ds.notes}` : ""}
                    </p>
                  </div>
                  <div className="md:col-span-3 font-mono text-xs text-[#6E6D66]">
                    {env ? env.name : "General"} · {ds.coverage}
                  </div>
                  <div className="md:col-span-2 font-mono text-xs text-[#6E6D66]">
                    {ds.format} · {sizeKb} KB
                  </div>
                  <div className="md:col-span-2 md:text-right">
                    <a
                      href={getPublicUrl(ds.file_path)}
                      target="_blank"
                      rel="noreferrer"
                      className="font-mono text-xs text-[#5E7361] hover:underline"
                    >
                      Download →
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
