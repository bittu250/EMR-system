import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://oceeminzkegbxvblgolm.supabase.co';

const supabaseKey =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9jZWVtaW56a2VnYnh2Ymxnb2xtIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU1NTUxNjUsImV4cCI6MjA5MTEzMTE2NX0.-SL-knCWoD87MfQVSVY5zQeCH8TPN-zdfV8V1WwBWfg';

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
);