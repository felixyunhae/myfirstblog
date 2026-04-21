'use client'

import { useState } from 'react'
import { formatDistanceToNow } from 'date-fns'
import { ko } from 'date-fns/locale'
import { Share2, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import MDEditor from '@uiw/react-md-editor'

interface PostDetailClientProps {
  post: any
}

export default function PostDetailClient({ post }: PostDetailClientProps) {
  const [showToast, setShowToast] = useState(false)

  const authorEmail = post.author?.email || post.author?.username || post.email || '익명'
  const authorInitial = authorEmail[0]?.toUpperCase() || 'U'
  const avatarUrl = post.author?.avatar_url
  
  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setShowToast(true)
      setTimeout(() => setShowToast(false), 2000)
    } catch (err) {
      console.error('Failed to copy info', err)
    }
  }

  return (
    <div className="relative">
      {showToast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 bg-gray-900 text-white px-4 py-2 rounded-xl shadow-lg shadow-gray-200/50 dark:shadow-none z-50 animate-in fade-in slide-in-from-top-4">
          URL이 정상적으로 클립보드에 복사되었습니다.
        </div>
      )}

      {/* Back button */}
      <Link href="/" className="inline-flex items-center text-sm font-semibold text-gray-500 hover:text-blue-600 transition-colors mb-6 group bg-white/50 backdrop-blur-md px-4 py-2 rounded-full border border-gray-100 dark:bg-gray-900/50 dark:text-gray-400 dark:border-gray-800 dark:hover:text-blue-400">
        <ArrowLeft className="w-4 h-4 mr-2 transition-transform group-hover:-translate-x-1" />
        게시글 목록으로 돌아가기
      </Link>

      <article className="bg-white/70 backdrop-blur-xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 rounded-3xl overflow-hidden dark:bg-gray-900/70 dark:border-gray-800">
        {/* Thumbnail */}
        {post.thumbnail_url && (
          <div className="w-full aspect-video md:aspect-[21/9] relative overflow-hidden bg-gray-100 dark:bg-gray-800">
            <img 
              src={post.thumbnail_url} 
              alt={post.title} 
              className="w-full h-full object-cover" 
            />
          </div>
        )}

        <div className="p-6 md:p-10 lg:p-12">
          {/* Category */}
          <div className="flex items-center justify-between mb-6">
            <span className="px-3 py-1 bg-blue-50 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 font-bold text-xs rounded-full uppercase tracking-widest">
              {post.category || 'Blog'}
            </span>
            <button 
              onClick={handleShare}
              className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-full transition-colors dark:hover:bg-gray-800 dark:hover:text-blue-400"
              aria-label="공유하기"
            >
              <Share2 className="w-5 h-5" />
            </button>
          </div>

          <h1 className="text-3xl md:text-4xl lg:text-5xl font-extrabold text-gray-900 dark:text-white leading-tight mb-8" style={{ wordBreak: 'keep-all' }}>
            {post.title}
          </h1>

          {/* Author Info */}
          <div className="flex items-center space-x-4 mb-10 pb-10 border-b border-gray-100 dark:border-gray-800">
            {avatarUrl ? (
              <img src={avatarUrl} alt={authorEmail} className="w-12 h-12 rounded-full object-cover ring-2 ring-white dark:ring-gray-800 shadow-sm" />
            ) : (
              <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-300 flex items-center justify-center font-bold text-lg ring-2 ring-white dark:ring-gray-800 shadow-sm">
                {authorInitial}
              </div>
            )}
            <div>
              <div className="font-bold text-gray-900 dark:text-white">
                {authorEmail.split('@')[0]}
              </div>
              <div className="text-sm text-gray-500 dark:text-gray-400">
                {formatDistanceToNow(new Date(post.created_at), { addSuffix: true, locale: ko })}
              </div>
            </div>
          </div>

          {/* Markdown Content */}
          <div className="prose prose-lg max-w-none dark:prose-invert prose-headings:font-bold prose-a:text-blue-600 dark:prose-a:text-blue-400 prose-img:rounded-2xl" data-color-mode="auto">
            <MDEditor.Markdown 
              source={post.content || ''} 
              style={{ whiteSpace: 'pre-wrap', backgroundColor: 'transparent', color: 'inherit' }}
            />
          </div>
        </div>
      </article>
    </div>
  )
}
