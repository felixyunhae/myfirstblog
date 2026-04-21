'use client'

import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { formatDistanceToNow } from 'date-fns'
import { ko } from 'date-fns/locale'
import { Loader2, ChevronLeft, ChevronRight } from 'lucide-react'
import Link from 'next/link'

const ITEMS_PER_PAGE = 10
const CATEGORIES = ['All', 'Development', 'Design', 'Life', 'Tech']

export default function PostList() {
  const supabase = createClient()
  const [page, setPage] = useState(1)
  const [activeCategory, setActiveCategory] = useState('All')

  const { data, isLoading, error } = useQuery({
    queryKey: ['posts', page, activeCategory],
    queryFn: async () => {
      const from = (page - 1) * ITEMS_PER_PAGE
      const to = from + ITEMS_PER_PAGE - 1

      let query = supabase
        .from('posts')
        .select(`
          *,
          author:profiles(id, username, avatar_url, email)
        `, { count: 'exact' })
        
      if (activeCategory !== 'All') {
        query = query.eq('category', activeCategory)
      }

      const { data: posts, error: postsError, count } = await query
        .order('created_at', { ascending: false })
        .range(from, to)

      if (postsError) {
        // Fallback or retry if profiles join fails, sometimes relationship is not set up correctly yet in user's DB
        if (postsError.code === 'PGRST200') {
            const { data: fallbackPosts, error: fallbackError, count: fallbackCount } = await supabase
              .from('posts')
              .select('*', { count: 'exact' })
              .order('created_at', { ascending: false })
              .range(from, to)
            if (fallbackError) throw fallbackError
            return { posts: fallbackPosts, count: fallbackCount }
        }
        throw postsError
      }
      return { posts, count }
    },
  })

  // Handle empty state
  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
        <p className="text-gray-500 dark:text-gray-400 font-medium animate-pulse">게시글을 불러오고 있습니다...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-20 bg-red-50 dark:bg-red-900/20 rounded-3xl border border-red-100 dark:border-red-900/50 mx-4">
        <p className="text-red-500 dark:text-red-400 font-semibold mb-2">데이터 로드 실패</p>
        <p className="text-red-400 dark:text-red-300 text-sm">{(error as Error).message}</p>
      </div>
    )
  }

  const posts = data?.posts || []
  const totalCount = data?.count || 0
  const totalPages = Math.ceil(totalCount / ITEMS_PER_PAGE)

  return (
    <div className="w-full flex flex-col items-center">
      {/* Category Filter */}
      <div className="w-full max-w-7xl mx-auto px-4 mb-10 flex items-center space-x-3 overflow-x-auto pb-2 scrollbar-hide">
        {CATEGORIES.map(category => (
          <button
            key={category}
            onClick={() => {
              setActiveCategory(category);
              setPage(1);
            }}
            className={`whitespace-nowrap px-5 py-2 rounded-full text-sm font-bold transition-all shadow-sm ${
              activeCategory === category
                ? 'bg-gray-900 text-white dark:bg-white dark:text-gray-900 shadow-gray-200 dark:shadow-none'
                : 'bg-white text-gray-500 hover:bg-gray-50 dark:bg-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 border-transparent dark:border-gray-800 border hover:border-gray-200'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {posts.length === 0 ? (
        <div className="text-center py-32 rounded-3xl border-2 border-dashed border-gray-100 dark:border-gray-800 flex flex-col items-center w-full max-w-7xl mx-auto">
          <p className="text-gray-400 dark:text-gray-500 font-medium mb-6">해당 카테고리에 작성된 게시글이 없습니다.</p>
          <Link 
            href="/write" 
            className="px-8 py-3 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 dark:shadow-none active:scale-95"
          >
            첫 글 작성하기
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 px-4 w-full max-w-7xl mx-auto">
          {posts.map((post: any) => {
          // Resolve author info gracefully
          const authorEmail = post.author?.email || post.author?.username || post.email || '익명'
          const authorInitial = authorEmail[0]?.toUpperCase() || 'U'
          const avatarUrl = post.author?.avatar_url
          
          return (
            <Link 
              key={post.id} 
              href={`/posts/${post.id}`}
              className="group flex flex-col bg-white dark:bg-gray-900 rounded-3xl overflow-hidden border border-gray-100 dark:border-gray-800 transition-all hover:-translate-y-2 hover:shadow-2xl hover:shadow-gray-200 dark:hover:shadow-blue-500/10"
            >
              <div className="relative aspect-video overflow-hidden bg-gray-50 dark:bg-gray-800">
                {post.thumbnail_url ? (
                  <img 
                    src={post.thumbnail_url} 
                    alt={post.title} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300 dark:text-gray-600 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900">
                    <span className="font-bold text-lg opacity-50 uppercase tracking-tighter">No Image</span>
                  </div>
                )}
                <div className="absolute top-4 right-4 bg-white/90 dark:bg-gray-950/90 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold text-gray-600 dark:text-gray-300 uppercase tracking-widest shadow-sm">
                  Blog
                </div>
              </div>
              
              <div className="p-6 flex-1 flex flex-col space-y-3">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white line-clamp-2 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {post.title}
                </h2>
                <p className="text-gray-500 dark:text-gray-400 text-sm line-clamp-3 leading-relaxed flex-1">
                  {post.content ? post.content.replace(/[#*`]/g, '').slice(0, 150) : ''}
                </p>
                
                <div className="pt-6 mt-4 border-t border-gray-50 dark:border-gray-800 flex items-center justify-between text-xs text-gray-400 dark:text-gray-500 font-medium">
                  <div className="flex items-center space-x-2">
                    {avatarUrl ? (
                      <img src={avatarUrl} alt="author" className="w-6 h-6 rounded-full object-cover" />
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-blue-50 dark:bg-blue-900/50 text-blue-500 dark:text-blue-400 flex items-center justify-center font-bold text-[10px]">
                        {authorInitial}
                      </div>
                    )}
                    <span>{authorEmail.split('@')[0]}</span>
                  </div>
                  <span>{formatDistanceToNow(new Date(post.created_at), { addSuffix: true, locale: ko })}</span>
                </div>
              </div>
            </Link>
          )
        })}
      </div>
      )}

      {/* Pagination Controls */}
      {totalPages > 1 && (
        <div className="flex items-center space-x-2 mt-12 mb-8">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="p-2 rounded-full border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          
          <div className="flex items-center space-x-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
              <button
                key={p}
                onClick={() => setPage(p)}
                className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition-colors ${
                  page === p 
                    ? 'bg-blue-600 text-white' 
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="p-2 rounded-full border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  )
}
