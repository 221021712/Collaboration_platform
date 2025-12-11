import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";

dotenv.config();
const { SUPABASE_URL, SUPABASE_ANON_KEY: SUPABASE_KEY } = process.env;

// Check for missing Supabase credentials
if (!SUPABASE_URL || !SUPABASE_KEY) {
  throw new Error("Missing Supabase URL or Supabase Anon Key in .env file.");
}

// Create Supabase client connection
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

export { supabase };