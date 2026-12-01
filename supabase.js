
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

// Replace these with your own Supabase details
const SUPABASE_URL = "https://glmtuzxqgjprobtejuoh.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_LBSF9B2xDtXkDt8uyZWi6A_S23PU9g3";

export const supabase = createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);
