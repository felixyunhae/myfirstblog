import PostList from "@/components/posts/PostList";

export default function Home() {
  return (
    <div className="flex flex-col items-center w-full">
      <div className="w-full text-center py-20 mb-8 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950 transition-colors">
        <h1 className="text-4xl md:text-6xl font-black tracking-tight text-gray-900 dark:text-white mb-6 font-outfit uppercase">
          Welcome to <span className="text-blue-600 dark:text-blue-500">FELIX</span>
        </h1>
        <p className="text-base md:text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto font-medium leading-relaxed px-6">
          이곳은 기술적 통찰과 일상의 영감을 기록하는 공간입니다.<br />
          새로운 이야기들을 탐색하고 당신의 생각도 함께 나누어보세요.
        </p>
      </div>

      <div className="w-full max-w-7xl mx-auto px-6 mb-8 flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white font-outfit tracking-tight">최신 포스트</h2>
        <div className="flex items-center space-x-2 text-sm font-semibold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-4 py-2 rounded-full cursor-pointer hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors">
          <span>전체보기</span>
        </div>
      </div>

      <PostList />
    </div>
  );
}
