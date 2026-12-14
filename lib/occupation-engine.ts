/**
 * Client-safe Occupation-Level Demand, Salary & AI Exposure Forecasting Engine.
 *
 * Ported from Wits-merSETA-DarkroomProject/redesigned-goggles (`lib/occupation_engine.js`)
 * to run in-memory against `data/occupation-bundle.json` for static Next.js exports.
 *
 * Uses 43 quarters of Stats SA QLFS microdata aggregates (2016Q1–2026Q3):
 *   - 10 SASCO Major Groups
 *   - Top 40 Specific SASCO-4 Roles
 */

import rawOccupationBundle from "@/data/occupation-bundle.json";
import type { CovidRegime, MacroInputs, PathMode } from "@/lib/forecast-engine";

export type OccupationMajorRow = {
  period: string;
  year: number;
  qtr: number;
  occup_code: string;
  occup_slug: string;
  occup_name: string;
  occup_short: string;
  employed_k: number;
  emp_share_pct: number;
  unemp_prev_k: number;
  occ_unemp_pressure_pct: number;
  formal_share_pct: number;
  tertiary_share_pct: number;
  bargaining_share_pct: number;
  paye_tax_share_pct: number;
  mean_hours: number;
  n_obs_emp: number;
};

export type OccupationSubRow = {
  period: string;
  year: number;
  qtr: number;
  sub_slug: string;
  sasco4_code: string;
  sub_title: string;
  major_code: string;
  major_short: string;
  employed_k: number;
  formal_share_pct: number;
  tertiary_share_pct: number;
  n_obs_emp: number;
};

export type OccupationMacroRow = {
  period: string;
  gdp: number;
  bci: number;
  pmi: number;
  ls: number;
  cpi: number;
};

export type OccupationBundle = {
  generated_at: string;
  source_repo: string;
  majorRows: OccupationMajorRow[];
  subRows: OccupationSubRow[];
  macroRows: OccupationMacroRow[];
};

export type OccupationForecastPoint = {
  horizon_q: number;
  period: string;
  year: number;
  qtr: number;
  pred_dy_sa_pct: number;
  pred_sa_k: number;
  pred_nsa_k: number;
  pi80?: [number, number];
  pi95?: [number, number];
};

export type SalaryProjection = {
  current_zar: number;
  end_nominal_zar: number;
  end_real_zar: number;
  nominal_growth_pct: number;
  real_growth_pct: number;
  series: { period: string; nominal_zar: number; real_zar: number }[];
};

export type MajorOccupationForecast = {
  occup_code: string;
  occup_slug: string;
  occup_name: string;
  occup_short: string;
  base_period: string;
  current_employed_k: number;
  emp_share_pct: number;
  unemp_prev_k: number;
  occ_unemp_pressure_pct: number;
  formal_share_pct: number;
  tertiary_share_pct: number;
  bargaining_share_pct: number;
  paye_tax_share_pct: number;
  mean_hours: number;
  hist_growth_2016_2026_pct: number;
  q4_2027_employed_k: number;
  end_period: string;
  end_employed_k: number;
  end_pi80: [number, number];
  fcst_growth_pct: number;
  net_jobs_k: number;
  oos_rmse_pct: number;
  salary: SalaryProjection;
  ai: {
    ilo_exposure_pct: number;
    sa_effective_pct: number;
    tier: string;
    mode: string;
    note: string;
    exposed_workers_k: number;
  };
  history: { period: string; employed_k: number }[];
  forecast: OccupationForecastPoint[];
};

export type SpecificOccupationForecast = {
  sasco4_code: string;
  sub_slug: string;
  title: string;
  major_code: string;
  major_short: string;
  base_period: string;
  current_employed_k: number;
  formal_share_pct: number;
  tertiary_share_pct: number;
  hist_growth_2016_2026_pct: number;
  end_period: string;
  end_employed_k: number;
  fcst_growth_pct: number;
  net_jobs_k: number;
  salary: SalaryProjection;
  ai: {
    ilo_exposure_pct: number;
    tier: string;
    mode: string;
  };
  history: { period: string; employed_k: number }[];
  forecast: OccupationForecastPoint[];
};

export type OccupationSimulationResult = {
  base_period: string;
  end_period: string;
  covid_regime: CovidRegime;
  total_employed_q3_k: number;
  salary_note: string;
  ai_methodology: string;
  ai_summary: {
    high_automation_risk_k: number;
    high_automation_share_pct: number;
    augmentation_k: number;
    augmentation_share_pct: number;
    selective_k: number;
    selective_share_pct: number;
    insulated_k: number;
    insulated_share_pct: number;
  };
  major_occupations: MajorOccupationForecast[];
  specific_occupations: SpecificOccupationForecast[];
};

export type OccupationSimulateOptions = {
  exclude2020?: boolean;
  horizonQuarters?: number;
  pathMode?: PathMode;
  macroInputs?: Partial<MacroInputs> | null;
};

const PULSE_PERIODS = ["2016Q1", "2020Q2", "2020Q3", "2021Q3", "2022Q1", "2025Q1"];
const CLEAN_CAPI_CHECK = (r: { year: number; period: string }) =>
  r.year !== 2020 &&
  r.year !== 2021 &&
  r.period !== "2022Q1" &&
  r.period !== "2025Q1";
const EMP_HORIZON_RATIOS = [1.0, 1.857, 2.781, 3.358];

const MAJOR_META: Record<
  string,
  {
    lmdsa_median_zar: number;
    ai_score: number;
    ai_tier: string;
    ai_mode: string;
    ai_note: string;
  }
> = {
  "1": {
    lmdsa_median_zar: 24000,
    ai_score: 0.36,
    ai_tier: "Moderate-High",
    ai_mode: "Augmentation",
    ai_note:
      "High cognitive task overlap (reporting, budgeting, memos), buffered by leadership & accountability.",
  },
  "2": {
    lmdsa_median_zar: 25000,
    ai_score: 0.42,
    ai_tier: "High",
    ai_mode: "Augmentation",
    ai_note:
      "Strong GenAI exposure in drafting, coding, financial & legal analysis; licensing & judgment buffer displacement.",
  },
  "3": {
    lmdsa_median_zar: 19500,
    ai_score: 0.38,
    ai_tier: "Moderate-High",
    ai_mode: "Augmentation",
    ai_note:
      "Associate finance, IT & teaching tasks exposed; hands-on medical & technical inspection roles buffered.",
  },
  "4": {
    lmdsa_median_zar: 7000,
    ai_score: 0.54,
    ai_tier: "Very High",
    ai_mode: "Automation Risk",
    ai_note:
      "Highest ILO exposure (0.54; ~96.6% in active tiers). Routine data entry, cashiers, filing & admin most exposed.",
  },
  "5": {
    lmdsa_median_zar: 4000,
    ai_score: 0.22,
    ai_tier: "Low-Moderate",
    ai_mode: "Selective / Mixed",
    ai_note:
      "Digital customer/sales roles exposed; in-person security, hospitality & care insulated by physical presence.",
  },
  "6": {
    lmdsa_median_zar: 3000,
    ai_score: 0.08,
    ai_tier: "Minimal",
    ai_mode: "Physically Insulated",
    ai_note:
      "Outdoor agricultural & manual work has minimal direct generative AI exposure.",
  },
  "7": {
    lmdsa_median_zar: 7400,
    ai_score: 0.1,
    ai_tier: "Low",
    ai_mode: "Physically Insulated",
    ai_note:
      "On-site skilled trades (electricians, plumbers, mechanics, builders) require physical dexterity.",
  },
  "8": {
    lmdsa_median_zar: 7000,
    ai_score: 0.11,
    ai_tier: "Low",
    ai_mode: "Physically Insulated",
    ai_note:
      "Driving & plant machine operation are insulated from text/cognitive GenAI.",
  },
  "9": {
    lmdsa_median_zar: 3500,
    ai_score: 0.06,
    ai_tier: "Minimal",
    ai_mode: "Physically Insulated",
    ai_note:
      "Manual cleaning, labouring, farming & street vending rely on physical presence.",
  },
  "10": {
    lmdsa_median_zar: 2350,
    ai_score: 0.05,
    ai_tier: "Minimal",
    ai_mode: "Physically Insulated",
    ai_note: "Household domestic & care work is insulated from AI automation.",
  },
};

const SUB_META_OVERRIDES: Record<
  string,
  {
    title: string;
    ai_score: number;
    ai_tier: string;
    ai_mode: string;
    sal_mult: number;
  }
> = {
  "4211": { title: "Cashiers & Ticket Clerks", ai_score: 0.58, ai_tier: "Very High", ai_mode: "Automation Risk", sal_mult: 0.85 },
  "4222": { title: "Receptionists & Information Clerks", ai_score: 0.62, ai_tier: "Very High", ai_mode: "Automation Risk", sal_mult: 0.92 },
  "4131": { title: "Stock & Inventory Clerks", ai_score: 0.5, ai_tier: "High", ai_mode: "Automation Risk", sal_mult: 1.05 },
  "2419": { title: "Business & Finance Professionals", ai_score: 0.52, ai_tier: "High", ai_mode: "Augmentation", sal_mult: 1.12 },
  "2320": { title: "Secondary School Teachers", ai_score: 0.36, ai_tier: "Moderate-High", ai_mode: "Augmentation", sal_mult: 0.96 },
  "2331": { title: "Primary School Teachers", ai_score: 0.32, ai_tier: "Moderate", ai_mode: "Augmentation", sal_mult: 0.88 },
  "3310": { title: "Primary Teaching Associates", ai_score: 0.3, ai_tier: "Moderate", ai_mode: "Augmentation", sal_mult: 0.78 },
  "3231": { title: "Nursing Associate Professionals", ai_score: 0.2, ai_tier: "Low-Moderate", ai_mode: "Clinical / Care Buffer", sal_mult: 0.85 },
  "3152": { title: "Safety, Health & Quality Inspectors", ai_score: 0.31, ai_tier: "Moderate", ai_mode: "Augmentation", sal_mult: 1.08 },
  "1231": { title: "Finance & Admin Managers", ai_score: 0.44, ai_tier: "High", ai_mode: "Augmentation", sal_mult: 1.25 },
  "1210": { title: "Directors & Chief Executives", ai_score: 0.38, ai_tier: "Moderate-High", ai_mode: "Augmentation", sal_mult: 1.45 },
  "1227": { title: "Business Services Dept Managers", ai_score: 0.4, ai_tier: "High", ai_mode: "Augmentation", sal_mult: 1.15 },
  "1317": { title: "General Managers (Business Services)", ai_score: 0.34, ai_tier: "Moderate", ai_mode: "Augmentation", sal_mult: 0.85 },
  "5169": { title: "Protective & Security Workers", ai_score: 0.12, ai_tier: "Low", ai_mode: "Physically Insulated", sal_mult: 1.1 },
  "5162": { title: "Police Officers", ai_score: 0.14, ai_tier: "Low", ai_mode: "Physically Insulated", sal_mult: 2.4 },
  "5220": { title: "Shop Salespersons & Demonstrators", ai_score: 0.28, ai_tier: "Moderate", ai_mode: "Selective / Mixed", sal_mult: 1.05 },
  "5122": { title: "Cooks", ai_score: 0.1, ai_tier: "Low", ai_mode: "Physically Insulated", sal_mult: 0.95 },
  "5123": { title: "Waiters & Bartenders", ai_score: 0.12, ai_tier: "Low", ai_mode: "Physically Insulated", sal_mult: 0.85 },
  "5131": { title: "Child-Care Workers", ai_score: 0.09, ai_tier: "Minimal", ai_mode: "Physically Insulated", sal_mult: 0.8 },
  "5133": { title: "Home-Based Personal Care Workers", ai_score: 0.08, ai_tier: "Minimal", ai_mode: "Physically Insulated", sal_mult: 0.85 },
  "5121": { title: "Housekeepers & Related Workers", ai_score: 0.08, ai_tier: "Minimal", ai_mode: "Physically Insulated", sal_mult: 0.88 },
  "5141": { title: "Hairdressers & Beauticians", ai_score: 0.07, ai_tier: "Minimal", ai_mode: "Physically Insulated", sal_mult: 0.82 },
  "7231": { title: "Motor Vehicle Mechanics & Fitters", ai_score: 0.1, ai_tier: "Low", ai_mode: "Physically Insulated", sal_mult: 1.05 },
  "7137": { title: "Building & Related Electricians", ai_score: 0.11, ai_tier: "Low", ai_mode: "Physically Insulated", sal_mult: 1.18 },
  "7136": { title: "Plumbers & Pipe Fitters", ai_score: 0.09, ai_tier: "Minimal", ai_mode: "Physically Insulated", sal_mult: 1.02 },
  "7212": { title: "Welders & Flamecutters", ai_score: 0.08, ai_tier: "Minimal", ai_mode: "Physically Insulated", sal_mult: 1.04 },
  "7122": { title: "Bricklayers & Stonemasons", ai_score: 0.06, ai_tier: "Minimal", ai_mode: "Physically Insulated", sal_mult: 0.78 },
  "7124": { title: "Carpenters & Joiners", ai_score: 0.08, ai_tier: "Minimal", ai_mode: "Physically Insulated", sal_mult: 0.85 },
  "8324": { title: "Heavy Truck & Lorry Drivers", ai_score: 0.11, ai_tier: "Low", ai_mode: "Physically Insulated", sal_mult: 1.15 },
  "8320": { title: "Taxi Drivers", ai_score: 0.1, ai_tier: "Low", ai_mode: "Physically Insulated", sal_mult: 0.78 },
  "8322": { title: "Car, Taxi & Van Drivers", ai_score: 0.11, ai_tier: "Low", ai_mode: "Physically Insulated", sal_mult: 0.9 },
  "9211": { title: "Farmhands & Labourers", ai_score: 0.05, ai_tier: "Minimal", ai_mode: "Physically Insulated", sal_mult: 0.88 },
  "9132": { title: "Office & Hotel Cleaners", ai_score: 0.06, ai_tier: "Minimal", ai_mode: "Physically Insulated", sal_mult: 1.05 },
  "9322": { title: "Hand-Packers & Factory Labourers", ai_score: 0.08, ai_tier: "Minimal", ai_mode: "Physically Insulated", sal_mult: 1.08 },
  "9111": { title: "Street Food Vendors", ai_score: 0.06, ai_tier: "Minimal", ai_mode: "Physically Insulated", sal_mult: 0.72 },
  "9112": { title: "Street Vendors (Non-Food)", ai_score: 0.06, ai_tier: "Minimal", ai_mode: "Physically Insulated", sal_mult: 0.72 },
  "9162": { title: "Sweepers & Related Labourers", ai_score: 0.05, ai_tier: "Minimal", ai_mode: "Physically Insulated", sal_mult: 0.98 },
  "9312": { title: "Road & Construction Labourers", ai_score: 0.06, ai_tier: "Minimal", ai_mode: "Physically Insulated", sal_mult: 0.95 },
  "9313": { title: "Building Construction Labourers", ai_score: 0.06, ai_tier: "Minimal", ai_mode: "Physically Insulated", sal_mult: 0.85 },
  "9131": { title: "Domestic Helpers & Cleaners", ai_score: 0.05, ai_tier: "Minimal", ai_mode: "Physically Insulated", sal_mult: 1.0 },
};

function mean(arr: number[]): number {
  return arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0;
}

function rms(arr: number[]): number {
  return arr.length
    ? Math.sqrt(arr.reduce((s, x) => s + x * x, 0) / arr.length)
    : 0;
}

function quantile(arr: number[], q: number): number {
  if (!arr.length) return 0;
  const s = arr.slice().sort((a, b) => a - b);
  const pos = (s.length - 1) * q;
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  if (lo === hi) return s[lo];
  return s[lo] + (s[hi] - s[lo]) * (pos - lo);
}

function addQuarters(basePeriod: string, offsetQ: number) {
  const yr = Number(basePeriod.slice(0, 4));
  const q = Number(basePeriod.slice(5, 6));
  const totalQ = yr * 4 + (q - 1) + offsetQ;
  return {
    period: `${Math.floor(totalQ / 4)}Q${(totalQ % 4) + 1}`,
    year: Math.floor(totalQ / 4),
    qtr: (totalQ % 4) + 1,
  };
}

function empHorizonScale(h: number): number {
  if (h <= EMP_HORIZON_RATIOS.length) return EMP_HORIZON_RATIOS[h - 1];
  return (
    EMP_HORIZON_RATIOS[EMP_HORIZON_RATIOS.length - 1] *
    Math.sqrt(h / EMP_HORIZON_RATIOS.length)
  );
}

function invertMatrix(M: number[][]): number[][] {
  const n = M.length;
  const A = M.map((r, i) => [
    ...r,
    ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
  ]);
  for (let i = 0; i < n; i++) {
    let pivot = i;
    for (let r = i + 1; r < n; r++) {
      if (Math.abs(A[r][i]) > Math.abs(A[pivot][i])) pivot = r;
    }
    if (Math.abs(A[pivot][i]) < 1e-11) throw new Error("Singular matrix");
    [A[i], A[pivot]] = [A[pivot], A[i]];
    const div = A[i][i];
    for (let j = 0; j < 2 * n; j++) A[i][j] /= div;
    for (let r = 0; r < n; r++) {
      if (r === i) continue;
      const f = A[r][i];
      for (let j = 0; j < 2 * n; j++) A[r][j] -= f * A[i][j];
    }
  }
  return A.map((r) => r.slice(n));
}

function ridgeSolve(y: number[], X: number[][], penDiag: number[]): number[] {
  const n = y.length;
  const k = X[0].length;
  const XtX = Array.from({ length: k }, (_, i) =>
    Array.from({ length: k }, (_, j) => (i === j ? penDiag[i] : 0))
  );
  const Xty = Array<number>(k).fill(0);
  for (let i = 0; i < n; i++) {
    for (let a = 0; a < k; a++) {
      Xty[a] += X[i][a] * y[i];
      for (let b = 0; b < k; b++) XtX[a][b] += X[i][a] * X[i][b];
    }
  }
  const inv = invertMatrix(XtX);
  return inv.map((row) => row.reduce((s, v, j) => s + v * Xty[j], 0));
}

type BaseOccRow = {
  period: string;
  year: number;
  qtr: number;
  employed_k: number;
};

type MacroShockStep = {
  dGdp: number;
  dBci: number;
  dPmi: number;
  dLs: number;
};

function fitSeasonalClean(
  rows: BaseOccRow[],
  yAll: number[],
  exclude2020: boolean
): [number, number, number, number] {
  const dY: number[] = [];
  const dX: number[][] = [];
  const activePulses = PULSE_PERIODS.filter((pp) =>
    rows
      .slice(1)
      .some((r) => r.period === pp && (!exclude2020 || !pp.startsWith("2020")))
  );
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    const rp = rows[i - 1];
    if (exclude2020 && (r.year === 2020 || rp.year === 2020)) continue;
    const q = r.qtr;
    dY.push(yAll[i] - yAll[i - 1]);
    dX.push([
      q === 1 ? 1 : 0,
      q === 2 ? 1 : 0,
      q === 3 ? 1 : 0,
      q === 4 ? 1 : 0,
      ...activePulses.map((pp) => (r.period === pp ? 1 : 0)),
    ]);
  }
  const mu = ridgeSolve(dY, dX, Array<number>(dX[0].length).fill(1e-6)).slice(
    0,
    4
  );
  const muBar = mean(mu);
  const d = mu.map((m) => m - muBar);
  const s1 = -(3 * d[1] + 2 * d[2] + d[3]) / 4;
  return [s1, s1 + d[1], s1 + d[2], s1 + d[3]];
}

function fitOccSarima(
  rows: BaseOccRow[],
  exclude2020: boolean,
  macroByPeriod: Map<string, OccupationMacroRow> | null
) {
  const yAll = rows.map((r) => Math.log(Math.max(1, r.employed_k)) * 100);
  const sf = fitSeasonalClean(rows, yAll, exclude2020);
  const ySa = yAll.map((v, i) => v - sf[rows[i].qtr - 1]);
  const dySa = ySa.slice(1).map((v, i) => v - ySa[i]);

  const activePulses = PULSE_PERIODS.filter(
    (pp) => !pp.startsWith("2020") && rows.slice(1).some((r) => r.period === pp)
  );
  const Xinit: number[][] = [];
  const Yinit: number[] = [];
  for (let i = 0; i < dySa.length; i++) {
    const r = rows[i + 1];
    const rp = rows[i];
    if (exclude2020 && (r.year === 2020 || rp.year === 2020)) continue;
    Yinit.push(dySa[i]);
    Xinit.push([1, ...activePulses.map((pp) => (r.period === pp ? 1 : 0))]);
  }
  const bInit = ridgeSolve(Yinit, Xinit, [
    0,
    ...Array<number>(activePulses.length).fill(1e-4),
  ]);
  const wClean = dySa.map((v, i) => {
    const r = rows[i + 1];
    const rp = rows[i];
    if (exclude2020 && (r.year === 2020 || rp.year === 2020)) return 0;
    let adj = 0;
    for (let j = 0; j < activePulses.length; j++) {
      if (r.period === activePulses[j]) adj += bInit[1 + j];
    }
    return v - adj;
  });
  const validMask = dySa.map(
    (_, i) => !(exclude2020 && (rows[i + 1].year === 2020 || rows[i].year === 2020))
  );

  const s = 4;
  const maxLag = 5;
  function evalCss(c: number, phi1: number, Phi1: number): number {
    if (Math.abs(phi1) >= 0.9 || Math.abs(Phi1) >= 0.9) return 1e12;
    let sse = 0;
    for (let idx = maxLag; idx < wClean.length; idx++) {
      if (!validMask[idx]) continue;
      const ar =
        c +
        phi1 * wClean[idx - 1] +
        Phi1 * wClean[idx - s] -
        phi1 * Phi1 * wClean[idx - 1 - s];
      const e = wClean[idx] - ar;
      sse += e * e;
    }
    return sse + 0.5 * (phi1 * phi1 + Phi1 * Phi1);
  }

  let best: [number, number, number] = [
    Math.min(1.0, Math.max(-1.0, bInit[0])),
    0,
    0,
  ];
  let bestSse = evalCss(best[0], best[1], best[2]);
  for (const step of [0.2, 0.08, 0.02]) {
    let imp = true;
    let guard = 0;
    while (imp && guard++ < 20) {
      imp = false;
      for (let j = 0; j < 3; j++) {
        for (const dir of [-1, 1]) {
          const cand: [number, number, number] = [best[0], best[1], best[2]];
          cand[j] += dir * (j === 0 ? step * 0.4 : step);
          const sc = evalCss(cand[0], cand[1], cand[2]);
          if (sc < bestSse - 1e-8) {
            best = cand;
            bestSse = sc;
            imp = true;
          }
        }
      }
    }
  }

  let betaMacro: number[] = [0, 0, 0, 0];
  if (macroByPeriod) {
    const Xm: number[][] = [];
    const Ym: number[] = [];
    for (let i = 0; i < dySa.length; i++) {
      const r = rows[i + 1];
      const rp = rows[i];
      if (exclude2020 && (r.year === 2020 || rp.year === 2020)) continue;
      const m = macroByPeriod.get(r.period);
      if (!m) continue;
      Ym.push(wClean[i]);
      Xm.push([1, m.gdp, m.bci - 38.0, m.pmi - 47.1, -m.ls / 1000.0]);
    }
    if (Xm.length >= 16) {
      const b = ridgeSolve(Ym, Xm, [0, 80, 120, 120, 80]);
      betaMacro = b.slice(1);
    }
  }

  function forecast(
    H: number,
    lastPeriod: string,
    lastQtr: number,
    lastEmpK: number,
    macroShockSteps: MacroShockStep[] | null = null
  ) {
    const [c, phi1, Phi1] = best;
    const wExt = wClean.slice();
    let curSa = Math.log(Math.max(1, lastEmpK)) * 100 - sf[lastQtr - 1];
    const pts: OccupationForecastPoint[] = [];
    for (let h = 1; h <= H; h++) {
      const cal = addQuarters(lastPeriod, h);
      const idx = wExt.length;
      const gSarima =
        c +
        phi1 * wExt[idx - 1] +
        Phi1 * wExt[idx - s] -
        phi1 * Phi1 * wExt[idx - 1 - s];
      wExt.push(gSarima);
      let macroAdj = 0;
      if (macroShockSteps && macroShockSteps[h - 1]) {
        const ms = macroShockSteps[h - 1];
        macroAdj =
          betaMacro[0] * ms.dGdp +
          betaMacro[1] * ms.dBci +
          betaMacro[2] * ms.dPmi +
          betaMacro[3] * (-ms.dLs / 1000.0);
      }
      const gTotal = gSarima + macroAdj;
      curSa += gTotal;
      const nsaLog = curSa + sf[cal.qtr - 1];
      pts.push({
        horizon_q: h,
        period: cal.period,
        year: cal.year,
        qtr: cal.qtr,
        pred_dy_sa_pct: Number(gTotal.toFixed(3)),
        pred_sa_k: Number(Math.exp(curSa / 100).toFixed(1)),
        pred_nsa_k: Number(Math.exp(nsaLog / 100).toFixed(1)),
      });
    }
    return { sf, pts };
  }

  return {
    yAll,
    ySa,
    sf,
    lastSa: ySa[ySa.length - 1],
    params: best,
    betaMacro,
    forecast,
  };
}

function evalOccSarimaRocv(rows: BaseOccRow[], exclude2020: boolean) {
  const errs: number[] = [];
  for (let t = 16; t < rows.length; t++) {
    const sub = rows.slice(0, t);
    const fit = fitOccSarima(sub, exclude2020, null);
    const pred = fit.forecast(
      1,
      sub[sub.length - 1].period,
      sub[sub.length - 1].qtr,
      sub[sub.length - 1].employed_k
    );
    const yHat = Math.log(Math.max(1, pred.pts[0].pred_nsa_k)) * 100;
    const yTrue = Math.log(Math.max(1, rows[t].employed_k)) * 100;
    if (CLEAN_CAPI_CHECK(rows[t])) errs.push(Math.abs(yTrue - yHat));
  }
  const q80 = Math.min(
    1,
    Math.ceil((errs.length + 1) * 0.8) / Math.max(1, errs.length)
  );
  const q95 = Math.min(
    1,
    Math.ceil((errs.length + 1) * 0.95) / Math.max(1, errs.length)
  );
  return {
    hw80: quantile(errs, q80),
    hw95: quantile(errs, q95),
    oosRmsePct: rms(errs),
  };
}

export function createOccupationEngine(
  bundle: OccupationBundle = rawOccupationBundle as OccupationBundle
) {
  const { majorRows, subRows, macroRows } = bundle;
  const macroByPeriod = new Map<string, OccupationMacroRow>();
  for (const m of macroRows) {
    macroByPeriod.set(m.period, m);
  }

  const majorGroups = new Map<string, OccupationMajorRow[]>();
  for (const r of majorRows) {
    if (!majorGroups.has(r.occup_code)) majorGroups.set(r.occup_code, []);
    majorGroups.get(r.occup_code)!.push(r);
  }
  for (const arr of majorGroups.values()) {
    arr.sort((a, b) => a.period.localeCompare(b.period));
  }

  const subGroups = new Map<string, OccupationSubRow[]>();
  for (const r of subRows) {
    const key = r.sasco4_code || r.sub_slug;
    if (!subGroups.has(key)) subGroups.set(key, []);
    subGroups.get(key)!.push(r);
  }
  for (const arr of subGroups.values()) {
    arr.sort((a, b) => a.period.localeCompare(b.period));
  }

  type MajorFitEntry = {
    rows: OccupationMajorRow[];
    model: ReturnType<typeof fitOccSarima>;
    rocv: { hw80: number; hw95: number; oosRmsePct: number };
  };
  type SubFitEntry = {
    rows: OccupationSubRow[];
    model: ReturnType<typeof fitOccSarima>;
    rocv: { hw80: number; hw95: number; oosRmsePct: number };
  };

  const majorFits: Record<CovidRegime, Map<string, MajorFitEntry>> = {
    ex_2020: new Map(),
    with_2020: new Map(),
  };
  for (const [code, rows] of majorGroups.entries()) {
    for (const ex20 of [true, false]) {
      const reg: CovidRegime = ex20 ? "ex_2020" : "with_2020";
      const model = fitOccSarima(rows, ex20, macroByPeriod);
      const rocv = evalOccSarimaRocv(rows, ex20);
      majorFits[reg].set(code, { rows, model, rocv });
    }
  }

  const subFits: Record<CovidRegime, Map<string, SubFitEntry>> = {
    ex_2020: new Map(),
    with_2020: new Map(),
  };
  for (const [key, rows] of subGroups.entries()) {
    for (const ex20 of [true, false]) {
      const reg: CovidRegime = ex20 ? "ex_2020" : "with_2020";
      const model = fitOccSarima(rows, ex20, macroByPeriod);
      const majorCode = rows[rows.length - 1].major_code;
      const majorR = majorFits[reg].get(majorCode)?.rocv || {
        hw80: 2.5,
        hw95: 4.5,
        oosRmsePct: 2.0,
      };
      const lastN = Math.max(40, rows[rows.length - 1].n_obs_emp);
      const subMult = Math.min(2.2, Math.max(1.0, Math.sqrt(800 / lastN)));
      subFits[reg].set(key, {
        rows,
        model,
        rocv: {
          hw80: majorR.hw80 * subMult,
          hw95: majorR.hw95 * subMult,
          oosRmsePct: majorR.oosRmsePct * subMult,
        },
      });
    }
  }

  function buildSalaryProjection(
    baseZar: number,
    rows: {
      employed_k: number;
      occ_unemp_pressure_pct?: number;
      bargaining_share_pct?: number;
      formal_share_pct?: number;
    }[],
    forecastPts: OccupationForecastPoint[],
    cpiAnnual: number
  ): SalaryProjection {
    const last = rows[rows.length - 1];
    const cpiQ = Math.pow(1 + cpiAnnual / 100, 0.25) - 1;
    const pressure = last.occ_unemp_pressure_pct || 10;
    const bargShare = (last.bargaining_share_pct || 25) / 100;
    const formalShare = (last.formal_share_pct || 70) / 100;

    const baseEmp = Math.max(1, last.employed_k);
    let curNominal = baseZar;
    let curReal = baseZar;
    const out: { period: string; nominal_zar: number; real_zar: number }[] = [];
    for (let i = 0; i < forecastPts.length; i++) {
      const pt = forecastPts[i];
      const prevEmp = i === 0 ? baseEmp : forecastPts[i - 1].pred_nsa_k;
      const empGrowthQ = (pt.pred_nsa_k - prevEmp) / Math.max(1, prevEmp);
      const passThrough = 0.72 + 0.28 * (0.6 * formalShare + 0.4 * bargShare);
      const demandEffect =
        0.25 * empGrowthQ - 0.0004 * Math.max(0, pressure - 10);
      const nomQ = Math.max(
        -0.02,
        Math.min(0.05, cpiQ * passThrough + demandEffect)
      );
      curNominal = curNominal * (1 + nomQ);
      curReal = curReal * ((1 + nomQ) / (1 + cpiQ));
      out.push({
        period: pt.period,
        nominal_zar: Math.round(curNominal / 50) * 50,
        real_zar: Math.round(curReal / 50) * 50,
      });
    }
    const endNom = out[out.length - 1]?.nominal_zar || baseZar;
    const endReal = out[out.length - 1]?.real_zar || baseZar;
    return {
      current_zar: Math.round(baseZar / 50) * 50,
      end_nominal_zar: endNom,
      end_real_zar: endReal,
      nominal_growth_pct: Number(((endNom / baseZar - 1) * 100).toFixed(1)),
      real_growth_pct: Number(((endReal / baseZar - 1) * 100).toFixed(1)),
      series: out,
    };
  }

  function simulateOccupations(
    options: OccupationSimulateOptions = {}
  ): OccupationSimulationResult {
    const exclude2020 =
      options.exclude2020 !== undefined ? Boolean(options.exclude2020) : true;
    const regime: CovidRegime = exclude2020 ? "ex_2020" : "with_2020";
    const hQ = options.horizonQuarters ?? 10;
    const targetEndYear =
      hQ >= 13 ? 2029 : hQ <= 3 ? 2026 : hQ <= 7 ? 2027 : 2028;
    const hSteps = (targetEndYear - 2026) * 4 + 1;

    const macroInputs = options.macroInputs || null;
    const liveMacro = { gdp: -0.9565, bci: 38.0, pmi: 47.1, ls: 0, cpi: 4.4 };
    let macroShockSteps: MacroShockStep[] | null = null;
    if (macroInputs) {
      const dGdp0 = (macroInputs.gdp_growth_saar ?? liveMacro.gdp) - liveMacro.gdp;
      const dBci0 = (macroInputs.bci ?? liveMacro.bci) - liveMacro.bci;
      const dPmi0 = (macroInputs.pmi_sa_avg ?? liveMacro.pmi) - liveMacro.pmi;
      const dLs0 = (macroInputs.ls_stage_hours ?? liveMacro.ls) - liveMacro.ls;
      const isSustained = options.pathMode === "sustained";
      macroShockSteps = [];
      for (let h = 1; h <= hSteps; h++) {
        const dec = isSustained ? 1.0 : Math.pow(0.65, Math.max(0, h - 1));
        macroShockSteps.push({
          dGdp: dGdp0 * dec,
          dBci: dBci0 * dec,
          dPmi: dPmi0 * dec,
          dLs: dLs0 * dec,
        });
      }
    }

    const cpiYoy = Number.isFinite(macroInputs?.cpi_yoy_avg)
      ? Number(macroInputs?.cpi_yoy_avg)
      : 4.5;

    const majorList: MajorOccupationForecast[] = [];
    for (const [code, fitObj] of majorFits[regime].entries()) {
      const { rows, model, rocv } = fitObj;
      const last = rows[rows.length - 1];
      const first2016 = rows[0];
      const meta = MAJOR_META[code];
      const fcst = model.forecast(
        hSteps,
        last.period,
        last.qtr,
        last.employed_k,
        macroShockSteps
      );

      const pts: OccupationForecastPoint[] = fcst.pts.map((pt) => {
        const sc = empHorizonScale(pt.horizon_q);
        const hw80 = rocv.hw80 * sc;
        const hw95 = rocv.hw95 * sc;
        return {
          ...pt,
          pi80: [
            Number((pt.pred_nsa_k * Math.exp(-hw80 / 100)).toFixed(1)),
            Number((pt.pred_nsa_k * Math.exp(hw80 / 100)).toFixed(1)),
          ],
          pi95: [
            Number((pt.pred_nsa_k * Math.exp(-hw95 / 100)).toFixed(1)),
            Number((pt.pred_nsa_k * Math.exp(hw95 / 100)).toFixed(1)),
          ],
        };
      });

      const endPt = pts[pts.length - 1];
      const q4_2027 = pts.find((p) => p.period === "2027Q4") || endPt;
      const histGrowthPct =
        (last.employed_k / Math.max(1, first2016.employed_k) - 1) * 100;
      const fcstGrowthPct =
        (endPt.pred_nsa_k / Math.max(1, last.employed_k) - 1) * 100;
      const netJobsK = endPt.pred_nsa_k - last.employed_k;

      const salary = buildSalaryProjection(
        meta.lmdsa_median_zar,
        rows,
        pts,
        cpiYoy
      );
      const readinessFactor =
        0.65 +
        0.35 *
          ((last.formal_share_pct / 100) * 0.6 +
            (last.tertiary_share_pct / 100) * 0.4);
      const saEffectiveAi = Number(
        (meta.ai_score * readinessFactor * 100).toFixed(1)
      );

      majorList.push({
        occup_code: code,
        occup_slug: last.occup_slug,
        occup_name: last.occup_name,
        occup_short: last.occup_short,
        base_period: last.period,
        current_employed_k: Number(last.employed_k.toFixed(1)),
        emp_share_pct: last.emp_share_pct,
        unemp_prev_k: Number(last.unemp_prev_k.toFixed(1)),
        occ_unemp_pressure_pct: last.occ_unemp_pressure_pct,
        formal_share_pct: last.formal_share_pct,
        tertiary_share_pct: last.tertiary_share_pct,
        bargaining_share_pct: last.bargaining_share_pct,
        paye_tax_share_pct: last.paye_tax_share_pct,
        mean_hours: last.mean_hours,
        hist_growth_2016_2026_pct: Number(histGrowthPct.toFixed(1)),
        q4_2027_employed_k: q4_2027.pred_nsa_k,
        end_period: endPt.period,
        end_employed_k: endPt.pred_nsa_k,
        end_pi80: endPt.pi80!,
        fcst_growth_pct: Number(fcstGrowthPct.toFixed(1)),
        net_jobs_k: Number(netJobsK.toFixed(1)),
        oos_rmse_pct: Number(rocv.oosRmsePct.toFixed(2)),
        salary,
        ai: {
          ilo_exposure_pct: Math.round(meta.ai_score * 100),
          sa_effective_pct: saEffectiveAi,
          tier: meta.ai_tier,
          mode: meta.ai_mode,
          note: meta.ai_note,
          exposed_workers_k: Number((last.employed_k * meta.ai_score).toFixed(1)),
        },
        history: rows
          .filter((r) => r.year >= 2019)
          .map((r) => ({
            period: r.period,
            employed_k: Number(r.employed_k.toFixed(1)),
          })),
        forecast: pts,
      });
    }

    const subList: SpecificOccupationForecast[] = [];
    for (const fitObj of subFits[regime].values()) {
      const { rows, model } = fitObj;
      const last = rows[rows.length - 1];
      const first = rows[0];
      const ov = SUB_META_OVERRIDES[last.sasco4_code];
      const mMeta = MAJOR_META[last.major_code] || MAJOR_META["9"];

      const fcst = model.forecast(
        hSteps,
        last.period,
        last.qtr,
        last.employed_k,
        macroShockSteps
      );
      const pts = fcst.pts;
      const endPt = pts[pts.length - 1];
      const histGrowthPct =
        (last.employed_k / Math.max(1, first.employed_k) - 1) * 100;
      const fcstGrowthPct =
        (endPt.pred_nsa_k / Math.max(1, last.employed_k) - 1) * 100;

      const baseZar =
        Math.round((mMeta.lmdsa_median_zar * (ov?.sal_mult || 1.0)) / 50) * 50;
      const parentFit = majorFits[regime].get(last.major_code);
      const salary = buildSalaryProjection(
        baseZar,
        parentFit ? parentFit.rows : rows,
        pts,
        cpiYoy
      );

      const aiScore = ov?.ai_score !== undefined ? ov.ai_score : mMeta.ai_score;
      const aiTier = ov?.ai_tier || mMeta.ai_tier;
      const aiMode = ov?.ai_mode || mMeta.ai_mode;

      subList.push({
        sasco4_code: last.sasco4_code,
        sub_slug: last.sub_slug,
        title: ov?.title || last.sub_title,
        major_code: last.major_code,
        major_short: last.major_short,
        base_period: last.period,
        current_employed_k: Number(last.employed_k.toFixed(1)),
        formal_share_pct: last.formal_share_pct,
        tertiary_share_pct: last.tertiary_share_pct,
        hist_growth_2016_2026_pct: Number(histGrowthPct.toFixed(1)),
        end_period: endPt.period,
        end_employed_k: endPt.pred_nsa_k,
        fcst_growth_pct: Number(fcstGrowthPct.toFixed(1)),
        net_jobs_k: Number((endPt.pred_nsa_k - last.employed_k).toFixed(1)),
        salary,
        ai: {
          ilo_exposure_pct: Math.round(aiScore * 100),
          tier: aiTier,
          mode: aiMode,
        },
        history: rows
          .filter((r) => r.year >= 2019)
          .map((r) => ({
            period: r.period,
            employed_k: Number(r.employed_k.toFixed(1)),
          })),
        forecast: pts,
      });
    }

    const totalEmpQ3 = majorList.reduce((s, m) => s + m.current_employed_k, 0);
    const highAutoK = majorList
      .filter((m) => m.ai.mode === "Automation Risk")
      .reduce((s, m) => s + m.current_employed_k, 0);
    const highAugK = majorList
      .filter((m) => m.ai.mode === "Augmentation")
      .reduce((s, m) => s + m.current_employed_k, 0);
    const selectiveK = majorList
      .filter((m) => m.ai.mode === "Selective / Mixed")
      .reduce((s, m) => s + m.current_employed_k, 0);
    const insulatedK = majorList
      .filter((m) => m.ai.mode === "Physically Insulated")
      .reduce((s, m) => s + m.current_employed_k, 0);

    return {
      base_period: "2026Q3",
      end_period: majorList[0]?.end_period || "2028Q4",
      covid_regime: regime,
      total_employed_q3_k: Number(totalEmpQ3.toFixed(1)),
      salary_note:
        "Quarterly QLFS public-use CSVs omit Rand earnings (Q54a); baseline salaries anchor to Stats SA LMDSA occupation medians and project using SARB CPI, QLFS formal/bargaining shares, and SARIMA demand.",
      ai_methodology:
        "ILO Working Paper 140 (2025) ISCO-08 task exposure mapped to Stats SA SASCO occupations and weighted by QLFS formal-sector & tertiary shares.",
      ai_summary: {
        high_automation_risk_k: Number(highAutoK.toFixed(1)),
        high_automation_share_pct: Number(
          ((highAutoK / totalEmpQ3) * 100).toFixed(1)
        ),
        augmentation_k: Number(highAugK.toFixed(1)),
        augmentation_share_pct: Number(
          ((highAugK / totalEmpQ3) * 100).toFixed(1)
        ),
        selective_k: Number(selectiveK.toFixed(1)),
        selective_share_pct: Number(((selectiveK / totalEmpQ3) * 100).toFixed(1)),
        insulated_k: Number(insulatedK.toFixed(1)),
        insulated_share_pct: Number(((insulatedK / totalEmpQ3) * 100).toFixed(1)),
      },
      major_occupations: majorList.sort(
        (a, b) => b.current_employed_k - a.current_employed_k
      ),
      specific_occupations: subList.sort(
        (a, b) => b.current_employed_k - a.current_employed_k
      ),
    };
  }

  return { simulateOccupations };
}

let cachedOccupationEngine: ReturnType<typeof createOccupationEngine> | null =
  null;

export function getOccupationEngine() {
  if (!cachedOccupationEngine) {
    cachedOccupationEngine = createOccupationEngine();
  }
  return cachedOccupationEngine;
}
