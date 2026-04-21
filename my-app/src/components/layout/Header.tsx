import Link from 'next/link'
import { Search, PenLine, User, LogOut } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'

export default async function Header() {
  const supabase = await createClient()
  const {
    data: { session },
  } = await supabase.auth.getSession()

  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-gray-950/80 backdrop-blur-xl border-b border-gray-100 dark:border-gray-800 transition-colors">
      <div className="max-w-7xl mx-auto px-6 h-16 md:h-20 flex items-center justify-between">
        <Link 
          href="/" 
          className="text-2xl font-black tracking-tight text-gray-900 dark:text-white font-outfit uppercase"
        >
          FELIX <span className="text-blue-600 dark:text-blue-500">Blog</span>
        </Link>
        
        <div className="flex-1 max-w-md mx-6 hidden md:block">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-gray-400">
              <Search className="h-4 w-4" />
            </div>
            <input
              type="text"
              placeholder="게시글 검색..."
              className="block w-full pl-10 pr-3 py-2 rounded-full border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all dark:text-white"
            />
          </div>
        </div>

        <div className="flex items-center space-x-4 md:space-x-6">
          {session ? (
            <div className="flex items-center space-x-3">
              <Link 
                href="/write" 
                className="hidden md:flex items-center space-x-2 bg-blue-600 text-white px-5 py-2.5 rounded-full text-sm font-bold hover:bg-blue-700 transition-all active:scale-95 shadow-md shadow-blue-500/20"
              >
                <PenLine className="w-4 h-4" />
                <span>글쓰기</span>
              </Link>
              <div className="w-9 h-9 rounded-full bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center justify-center cursor-pointer overflow-hidden group">
                <User className="w-5 h-5 text-gray-500 dark:text-gray-400 group-hover:text-blue-600 transition-colors" />
              </div>
              <form action={async () => {
                'use server'
                const supabaseServer = await createClient()
                await supabaseServer.auth.signOut()
              }}>
                <button type="submit" className="flex items-center justify-center w-9 h-9 rounded-full bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors" title="로그아웃">
                  <LogOut className="w-4 h-4" />
                </button>
              </form>
            </div>
          ) : (
            <>
              <Link 
                href="/login" 
                className="text-sm font-bold text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
              >
                로그인
              </Link>
              <Link 
                href="/signup" 
                className="bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-5 py-2.5 rounded-full text-sm font-bold hover:bg-gray-800 dark:hover:bg-gray-100 transition-all active:scale-95 shadow-md"
              >
                회원가입
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
