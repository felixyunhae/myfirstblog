'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { ImageIcon, Loader2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const MarkdownEditor = dynamic(() => import('@uiw/react-md-editor').then((mod) => mod.default), {
  ssr: false,
  loading: () => <div className="h-[600px] w-full flex flex-col items-center justify-center bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl space-y-4 shadow-sm"><Loader2 className="w-8 h-8 text-blue-500 animate-spin" /><span className="text-gray-400 font-medium tracking-wide">에디터 불러오는 중...</span></div>
});

const CATEGORIES = ['Development', 'Design', 'Life', 'Tech'];

export default function WritePage() {
  const router = useRouter();
  const supabase = createClient();

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [isPublishing, setIsPublishing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        alert('로그인이 필요합니다.');
        router.push('/login'); 
      } else {
        setUserId(session.user.id);
      }
    };
    checkUser();
  }, [supabase, router]);

  const handleThumbnailUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    if (!userId) {
      alert('로그인이 필요합니다.');
      return;
    }
    
    const file = e.target.files[0];
    setIsUploading(true);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${userId}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('thumbnails')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from('thumbnails')
        .getPublicUrl(filePath);

      setThumbnailUrl(data.publicUrl);
    } catch (error: any) {
      alert(`이미지 업로드 실패: ${error.message}`);
    } finally {
      setIsUploading(false);
    }
  };

  const handlePublish = async () => {
    if (!title.trim() || !content.trim()) {
      alert('제목과 내용을 모두 입력해주세요.');
      return;
    }

    if (!userId) {
      alert('로그인 세션이 만료되었습니다.');
      router.push('/login');
      return;
    }

    setIsPublishing(true);
    try {
      console.log("[DEBUG] 1. Starting profile check for user:", userId);
      
      const profileCheck = await supabase
        .from('profiles')
        .select('id')
        .eq('id', userId)

      console.log("[DEBUG] 2. Profile Check response:", profileCheck);

      if (profileCheck.error) {
        console.error("Profile check returned error:", profileCheck.error);
        alert(`프로필 확인 중 에러가 발생했습니다: ${JSON.stringify(profileCheck.error)}`);
        setIsPublishing(false);
        return;
      }

      if (!profileCheck.data || profileCheck.data.length === 0) {
        console.log("[DEBUG] Profile missing. Creating default profile for user on the fly...");
        const { data: userSession } = await supabase.auth.getSession();
        const user = userSession?.session?.user;
        
        if (user) {
          const { error: profileCreateErr } = await supabase.from('profiles').insert({
            id: user.id,
            email: user.email || 'unknown@example.com',
            username: user.email?.split('@')[0] || '익명 사용자',
          });
          
          if (profileCreateErr) {
            console.error("Auto profile creation failed:", profileCreateErr);
            alert("시스템 오류: 프로필 정보 자동 생성에 실패했습니다. 관리자에게 문의하세요.");
            setIsPublishing(false);
            return;
          }
          console.log("[DEBUG] Profile automatically created successfully!");
        } else {
          alert("유저 세션 정보를 찾을 수 없습니다.");
          setIsPublishing(false);
          return;
        }
      }

      console.log("[DEBUG] 3. Starting post insert with data:", { title, thumbnail_url: thumbnailUrl || null, category, author_id: userId });
      
      const insertResponse = await supabase
        .from('posts')
        .insert([
          {
            title,
            content,
            thumbnail_url: thumbnailUrl || null,
            category,
            author_id: userId,
          }
        ])

      console.log("[DEBUG] 4. Supabase Insert Response:", insertResponse);

      if (insertResponse.error) {
        console.error("Insert returned error:", insertResponse.error);
        alert(`출간 쿼리 실패: 코드 ${insertResponse.error.code}, 메시지: ${insertResponse.error.message}`);
        setIsPublishing(false);
        return;
      }

      console.log("[DEBUG] 5. Insert successful, redirecting.");
      alert('성공적으로 출간되었습니다.');
      window.location.href = '/';
    } catch (unknownError: any) {
      console.error("[DEBUG] CATCH BLOCK TRIGGERED. Raw error:", unknownError);
      
      // Error serialization
      const errorMsg = unknownError instanceof Error ? unknownError.message : JSON.stringify(unknownError);
      const errorName = unknownError instanceof Error ? unknownError.name : 'Unknown';
      const errorStack = unknownError instanceof Error ? unknownError.stack : '';
      
      console.error("Error Name:", errorName);
      console.error("Error Message:", errorMsg);
      console.error("Error Stack:", errorStack);

      alert(`예상치 못한 클라이언트 에러: ${errorMsg}\n\nF12(콘솔) 화면을 확인해주세요.`);
    } finally {
      setIsPublishing(false);
    }
  };

  // 렌더링 전 깜빡임 방지용 가드
  if (userId === null) return null;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-blue-50/50 via-gray-50 to-gray-50 dark:from-gray-900/50 dark:via-gray-950 dark:to-gray-950">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        
        {/* Header / Actions */}
        <div className="flex items-center justify-between">
          <Link href="/" className="inline-flex items-center text-sm font-semibold text-gray-500 hover:text-blue-600 transition-colors group bg-white/50 backdrop-blur-md px-5 py-2.5 rounded-full border border-gray-100 dark:bg-gray-900/50 dark:text-gray-400 dark:border-gray-800 dark:hover:text-blue-400 shadow-sm hover:shadow-md">
            <ArrowLeft className="w-4 h-4 mr-2 transition-transform group-hover:-translate-x-1" />
            나가기
          </Link>
          
          <div className="flex items-center space-x-3">
            <div className="relative">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="appearance-none pl-4 pr-10 py-2.5 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-sm font-semibold text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer shadow-sm hover:border-gray-300 dark:hover:border-gray-700 transition-colors"
                aria-label="카테고리 선택"
              >
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 dark:text-gray-400">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"/></svg>
              </div>
            </div>

            <button
              onClick={handlePublish}
              disabled={isPublishing}
              className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 disabled:opacity-50 flex items-center space-x-2 shadow-lg shadow-blue-200 dark:shadow-none transition-all active:scale-95"
            >
              {isPublishing && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>출간하기</span>
            </button>
          </div>
        </div>

        {/* Editor Area */}
        <div className="space-y-6">
          <input
            type="text"
            placeholder="제목을 입력하세요"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full text-2xl md:text-3xl lg:text-4xl font-extrabold placeholder-gray-300 dark:placeholder-gray-700 border-none focus:ring-0 px-0 bg-transparent py-4 text-gray-900 dark:text-white outline-none"
          />
          <div className="border-b-2 border-gray-200 dark:border-gray-800 w-16 mb-8"></div>

          <div className="flex flex-col lg:flex-row gap-6 lg:gap-8 items-start">
            {/* Thumbnail Upload Widget */}
            <div className="w-full lg:w-72 flex-shrink-0 order-2 lg:order-1 pt-6 lg:pt-0 lg:border-t-0 border-t border-gray-200 dark:border-gray-800 lg:sticky lg:top-8">
              <label className="block text-sm font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-widest mb-3">대표 썸네일</label>
              {thumbnailUrl ? (
                <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-800 group shadow-sm border border-gray-200 dark:border-gray-800">
                  <img src={thumbnailUrl} alt="Thumbnail preview" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
                    <button onClick={() => setThumbnailUrl('')} className="text-white text-sm font-bold px-5 py-2.5 border-2 border-white/50 rounded-full hover:bg-white/20 transition-colors">
                      업로드 취소
                    </button>
                  </div>
                </div>
              ) : (
                <label className="flex flex-col items-center justify-center w-full aspect-video border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-2xl cursor-pointer bg-white/50 dark:bg-gray-900/50 hover:bg-white dark:hover:bg-gray-900 transition-all hover:border-blue-400 dark:hover:border-blue-500 group shadow-sm">
                  <div className="flex flex-col items-center justify-center text-center p-4">
                    {isUploading ? (
                      <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-2" />
                    ) : (
                      <ImageIcon className="w-8 h-8 text-gray-400 group-hover:text-blue-500 mb-2 transition-colors" />
                    )}
                    <span className="text-sm text-gray-500 dark:text-gray-400 font-medium">
                      {isUploading ? '업로드 중...' : '클릭하여 이미지 추가'}
                    </span>
                  </div>
                  <input type="file" accept="image/*" onChange={handleThumbnailUpload} className="hidden" disabled={isUploading} />
                </label>
              )}
            </div>

            {/* Markdown Editor */}
            <div className="flex-1 w-full order-1 lg:order-2 rounded-2xl overflow-hidden shadow-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900" data-color-mode="auto">
              <MarkdownEditor 
                value={content} 
                onChange={(val) => setContent(val || '')} 
                height={600} 
                className="w-full h-full border-none"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
