-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- USERS TABLE
CREATE TABLE public."AIVideoUsers" (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    hashed_password TEXT NOT NULL,
    name TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- AVATARS TABLE
CREATE TABLE public."Avatars" (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public."AIVideoUsers"(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    avatar_data JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- VIDEOS TABLE
CREATE TABLE public."Videos" (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES public."AIVideoUsers"(id) ON DELETE CASCADE,
    avatar_id UUID NOT NULL REFERENCES public."Avatars"(id) ON DELETE CASCADE,
    script TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'processing',
    video_url TEXT,
    job_id TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Create a storage bucket
-- You will need to manually create 'avatars' and 'videos' buckets in Supabase dashboard 
-- and make them public so their URLs can be accessed if needed.
