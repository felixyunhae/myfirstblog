-- 초기 카테고리 데이터
INSERT INTO public.categories (name) VALUES
    ('React'),
    ('Next.js'),
    ('Supabase'),
    ('Life')
ON CONFLICT (name) DO NOTHING;

-- 테스트용 프로필을 위한 더미 테이블 (auth.users 가입 과정을 생략하기 위해 로컬에서는 auth.users에 더미 유저를 넣어야 하지만, 간단한 테스트를 위해 프로필만)
-- (주의: 로컬 개발 시에는 auth.users에도 같은 id를 생성해주거나 dashboard를 통해 유저를 수동 생성 후 해당 uid를 매핑해야 합니다.)
-- 여기서는 제약조건 무시를 방지하기 위해, 먼저 익명 사용자나 테스트 사용자를 생성하는 것을 권장합니다.

-- 로컬 auth.users 에 임의 유저 강제 삽입 (로컬 환경 전용 편법)
INSERT INTO auth.users (id, instance_id, role, aud, email_confirmed_at, encrypted_password, created_at, updated_at) 
VALUES ('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', now(), 'asdf', now(), now())
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.profiles (id, username, avatar_url)
VALUES ('00000000-0000-0000-0000-000000000000', 'Antigravity User', 'https://api.dicebear.com/7.x/avataaars/svg?seed=antigravity')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.posts (author_id, category_id, title, content, thumbnail_url, created_at)
VALUES 
    ('00000000-0000-0000-0000-000000000000', (SELECT id FROM public.categories WHERE name = 'React' LIMIT 1), 'React 19 새로운 기능', 'React 19에서 새롭게 추가된 기능과 훅에 대해 알아봅시다.', 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?q=80&w=600&auto=format&fit=crop', now() - interval '1 day'),
    ('00000000-0000-0000-0000-000000000000', (SELECT id FROM public.categories WHERE name = 'Next.js' LIMIT 1), 'Next.js App Router 도입기', 'Next.js App Router를 프로젝트에 성공적으로 도입한 경험을 공유합니다.', 'https://images.unsplash.com/photo-1555099962-4199c345e5dd?q=80&w=600&auto=format&fit=crop', now() - interval '3 days'),
    ('00000000-0000-0000-0000-000000000000', (SELECT id FROM public.categories WHERE name = 'Supabase' LIMIT 1), 'Supabase로 백엔드 10분만에 구축하기', 'BaaS인 Supabase를 활용하여 빠르게 서버리스 백엔드를 구축하는 방법을 배웁니다.', 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?q=80&w=600&auto=format&fit=crop', now() - interval '5 days'),
    ('00000000-0000-0000-0000-000000000000', (SELECT id FROM public.categories WHERE name = 'Next.js' LIMIT 1), '서버 컴포넌트 데이터 패칭 완벽 가이드', 'Server Component 내에서의 데이터 패칭 전략과 모범 사례를 살펴봅니다.', 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=80&w=600&auto=format&fit=crop', now() - interval '7 days')
ON CONFLICT (id) DO NOTHING;
