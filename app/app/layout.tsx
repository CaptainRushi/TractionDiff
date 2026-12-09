export default function AppLayout({ children }: { children: React.ReactNode }) {
 return (
 <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
 <main className="mx-auto max-w-[1120px] px-6 py-16">
 <div className="text-center">
 <h1 className="mb-4 text-3xl font-bold text-zinc-900 dark:text-zinc-50">
 App
 </h1>
 <p className="mb-8 text-zinc-600 dark:text-zinc-400">
 Sign in to access your scans and reports.
 </p>
 <p className="text-sm text-zinc-500">
 Phase 1: GitHub OAuth login coming soon.
 </p>
 </div>
 {children}
 </main>
 </div>
 );
}
