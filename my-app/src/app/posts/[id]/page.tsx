import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import PostDetailClient from './PostDetailClient'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: post } = await supabase.from('posts').select('title').eq('id', id).single()
  return {
    title: post ? `${post.title} | 블로그` : '게시글 찾을 수 없음',
  }
}

export default async function PostDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()

  // Using the same join approach as PostList
  let { data: post, error } = await supabase
    .from('posts')
    .select(`
      *,
      author:profiles(id, username, avatar_url, email)
    `)
    .eq('id', id)
    .single()

  // Fallback if profiles join fails as handled in PostList.tsx
  if (error && error.code === 'PGRST200') {
    const { data: fallbackPost } = await supabase
      .from('posts')
      .select('*')
      .eq('id', id)
      .single()
      
    post = fallbackPost
  } else if (!post || error) {
    notFound()
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center pt-8 md:pt-16 pb-20 relative overflow-hidden dark:bg-gray-950">
      {/* Background decorations matching the auth page */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-blue-400/20 mix-blend-multiply filter blur-3xl opacity-70 animate-blob pointer-events-none"></div>
      <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-purple-400/20 mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-2000 pointer-events-none"></div>
      <div className="absolute bottom-[-10%] left-[20%] w-[40%] h-[40%] rounded-full bg-pink-400/20 mix-blend-multiply filter blur-3xl opacity-70 animate-blob animation-delay-4000 pointer-events-none"></div>

      <div className="relative z-10 w-full px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <PostDetailClient post={post} />
      </div>
    </div>
  )
}
