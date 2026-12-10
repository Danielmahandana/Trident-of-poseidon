import { createClient } from "@supabase/supabase-js";

const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL ??
  "https://alvezqtqyqysrkjvulmm.supabase.co";

const supabasePublishableKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
  "sb_publishable_tv3S9hx_sW6YewFGCqs5XA_xp_eFyLZ";

export const supabase = createClient(supabaseUrl, supabasePublishableKey);

export type LabEnvironment = {
  id: string;
  slug: string;
  name: string;
  description: string;
  runtime: string;
  created_at: string;
};

export type LabDataset = {
  id: string;
  environment_id: string | null;
  name: string;
  source: string;
  coverage: string;
  format: string;
  file_path: string;
  file_size_bytes: number;
  notes: string | null;
  uploaded_by: string | null;
  created_at: string;
};

export type LabModel = {
  id: string;
  name: string;
  version: string;
  architecture: string;
  target_indicator: string;
  dataset_id: string | null;
  environment_id: string | null;
  file_path: string;
  file_size_bytes: number;
  horizon_quarters: number;
  backcast_quarters: number;
  parameters: {
    drift?: number;
    damping?: number;
    seasonal_amp?: number;
    uncertainty_scale?: number;
  };
  metrics: Record<string, string | number>;
  description: string | null;
  uploaded_by: string | null;
  created_at: string;
};
