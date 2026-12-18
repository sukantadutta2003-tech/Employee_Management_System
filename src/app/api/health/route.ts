import { NextResponse } from 'next/server';
import { getConfiguredAiProvider } from '@/lib/ai';
import { isSupabaseConfigured } from '@/lib/supabase';

export async function GET() {
  return NextResponse.json({
    supabaseConfigured: isSupabaseConfigured(),
    aiProvider: getConfiguredAiProvider(),
  });
}
