-- Insert mock user into auth.users (this requires you to have user ID to link to profiles)
-- For seed data without auth complications, we can manually create a profile ignoring the foreign key for a second
-- OR we can just instruct them how to seed after they sign up.
-- But standard way is to insert a dummy user into auth.users then public.profiles

DO $$
DECLARE
  demo_user_id UUID := '00000000-0000-0000-0000-000000000001';
BEGIN
  -- Insert into auth.users if not exists
  INSERT INTO auth.users (id, instance_id, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at, role, is_super_admin)
  VALUES (
    demo_user_id,
    '00000000-0000-0000-0000-000000000000',
    'demo@example.com',
    '$2a$10$wT5g/7Y2x8Cg/Z5aW18xAeA/s0J.zH./b3O4T2jG/.sW...',
    now(),
    '{"provider":"email","providers":["email"]}',
    '{}',
    now(),
    now(),
    'authenticated',
    false
  ) ON CONFLICT (id) DO NOTHING;

  -- The trigger will automatically create the profile, or we can upsert
  INSERT INTO public.profiles (id, email, username)
  VALUES (demo_user_id, 'demo@example.com', 'Demouser')
  ON CONFLICT (id) DO UPDATE SET email = 'demo@example.com';

  -- Insert dummy posts
  INSERT INTO public.posts (id, author_id, title, content, category)
  VALUES 
    (gen_random_uuid(), demo_user_id, 'Supabase와 Next.js 시작하기', 'Supabase는 멋진 Backend-as-a-Service입니다. Next.js의 App Router와 결합하면 무적입니다...', 'Development'),
    (gen_random_uuid(), demo_user_id, '다크 모드 디자인 가이드', '다크 모드를 효과적으로 디자인하려면, 명암비와 텍스트 색상을 주의 깊게 골라야 합니다...', 'Design'),
    (gen_random_uuid(), demo_user_id, 'TypeScript 5.0 무엇이 바뀌었나', '이번 TypeScript 5.0 릴리스에서는 성능 최적화와 데코레이터 표준이 들어왔네요...', 'Tech'),
    (gen_random_uuid(), demo_user_id, '개발자의 일상: 커피와 버그', '가끔은 코딩을 멈추고 커피 한 잔을 마시는 여유가 필요합니다. 버그도 잠시 잊고요.', 'Life')
  ON CONFLICT DO NOTHING;
END $$;
