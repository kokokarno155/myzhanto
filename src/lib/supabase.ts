import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://nyioggosusmtxewluunk.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im55aW9nZ29zdXNtdHhld2x1dW5rIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTczODc3MDIyMCwiZXhwIjoyMDU0MzQ2MjIwfQ.jfyNcK8GWZYWalmB8wbzQXVbuOIfLMu3fjZ6tML5hTg';

export const supabase = createClient(supabaseUrl, supabaseKey);


