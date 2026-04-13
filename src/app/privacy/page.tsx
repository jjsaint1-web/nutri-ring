import React from 'react'

export const metadata = {
  title: 'Privacy Center | Nutri-Ring',
  description: 'Manage your health data privacy and settings.',
}

export default function PrivacyCenterPage() {
  return (
    <div className="container mx-auto py-10 px-4 md:px-6">
      <div className="max-w-3xl mx-auto space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">프라이버시 센터 (Privacy Center)</h1>
        
        <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-6 space-y-4">
          <h2 className="text-xl font-semibold">당신의 건강 데이터는 오직 당신의 것입니다.</h2>
          <p className="text-muted-foreground whitespace-pre-wrap">
            Nutri-Ring은 민감한 생체 데이터를 안전하게 보호하기 위해 최선을 다하고 있습니다.{'\n'}
            클라우드(Supabase)에 동기화된 건강 데이터를 언제든지 로컬로 백업하거나 완전히 삭제할 수 있습니다.
          </p>
          
          <div className="pt-4 flex gap-4">
            <button className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground h-9 px-4 py-2">
              데이터 로컬 백업
            </button>
            <button className="inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 bg-destructive text-destructive-foreground shadow-sm hover:bg-destructive/90 h-9 px-4 py-2">
              클라우드 데이터 영구 삭제
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
