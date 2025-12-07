-- ============================================
-- Lottie Studio AI - Supabase Database Schema
-- ============================================
-- Run this script in Supabase SQL Editor to set up the database

-- 1. Create the lottie_files table
CREATE TABLE IF NOT EXISTS public.lottie_files (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    content JSONB NOT NULL,
    category TEXT NOT NULL DEFAULT 'mylibrary',
    size TEXT NOT NULL DEFAULT 'Unknown',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_lottie_files_user_id ON public.lottie_files(user_id);
CREATE INDEX IF NOT EXISTS idx_lottie_files_category ON public.lottie_files(category);
CREATE INDEX IF NOT EXISTS idx_lottie_files_updated_at ON public.lottie_files(updated_at DESC);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE public.lottie_files ENABLE ROW LEVEL SECURITY;

-- 4. Create RLS Policies
-- Policy: Users can only see their own files
CREATE POLICY "Users can view own files"
    ON public.lottie_files
    FOR SELECT
    USING (auth.uid() = user_id);

-- Policy: Users can insert their own files
CREATE POLICY "Users can insert own files"
    ON public.lottie_files
    FOR INSERT
    WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own files
CREATE POLICY "Users can update own files"
    ON public.lottie_files
    FOR UPDATE
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Policy: Users can delete their own files
CREATE POLICY "Users can delete own files"
    ON public.lottie_files
    FOR DELETE
    USING (auth.uid() = user_id);

-- 5. Create trigger to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_updated_at
    BEFORE UPDATE ON public.lottie_files
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- 6. Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON public.lottie_files TO anon, authenticated;
