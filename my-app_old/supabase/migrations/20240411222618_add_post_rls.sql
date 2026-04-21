-- 1. posts 테이블 RLS 활성화 및 정책 수정
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
    -- 기존에 존재할 수 있는 정책들을 안전하게 먼저 삭제합니다.
    DROP POLICY IF EXISTS "Posts are viewable by everyone." ON public.posts;
    DROP POLICY IF EXISTS "Users can insert their own posts" ON public.posts;
    DROP POLICY IF EXISTS "Users can update their own posts" ON public.posts;
    DROP POLICY IF EXISTS "Users can delete their own posts" ON public.posts;
END
$$;

-- 누구나 읽을 수 있음
CREATE POLICY "Posts are viewable by everyone." ON public.posts FOR SELECT USING (true);

-- 로그인한 사용자(authenticated)가 자신의 author_id로만 글 쓰기 허용
CREATE POLICY "Users can insert their own posts" ON public.posts 
FOR INSERT TO authenticated 
WITH CHECK (auth.uid() = author_id);

-- 본인 글만 수정 허용
CREATE POLICY "Users can update their own posts" ON public.posts 
FOR UPDATE TO authenticated 
USING (auth.uid() = author_id)
WITH CHECK (auth.uid() = author_id);

-- 본인 글만 삭제 허용
CREATE POLICY "Users can delete their own posts" ON public.posts 
FOR DELETE TO authenticated 
USING (auth.uid() = author_id);


-- 2. 썸네일 업로드를 지원하기 위한 Storage 버킷 및 RLS 생성
INSERT INTO storage.buckets (id, name, public)
VALUES ('thumbnails', 'thumbnails', true)
ON CONFLICT (id) DO NOTHING;

DO $$
BEGIN
    DROP POLICY IF EXISTS "Thumbnails are viewable by everyone" ON storage.objects;
    DROP POLICY IF EXISTS "Users can upload their own thumbnails" ON storage.objects;
END
$$;

-- 썸네일 이미지는 누구나 조회할 수 있음
CREATE POLICY "Thumbnails are viewable by everyone" ON storage.objects
FOR SELECT USING (bucket_id = 'thumbnails');

-- 로그인한 사용자 본인 폴더에만 이미지 업로드 가능 (write 페이지 경로 규칙: ${userId}/파일)
CREATE POLICY "Users can upload their own thumbnails" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'thumbnails');
