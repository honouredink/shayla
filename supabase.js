
const SUPABASE_URL = "https://unqiyaehigshxjdlfmmb.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_Q2IpVi9aolGO9qDD7YRrVA_MBBL0ZXY";

window.supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

console.log("Our Little Paris is connected to Supabase!");
