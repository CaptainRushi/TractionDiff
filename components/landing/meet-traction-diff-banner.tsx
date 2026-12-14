import { TractionDiffMark } from '@/components/brand/traction-diff-mark';

export function MeetTractionDiffBanner() {
  return (
    <section className="mx-auto max-w-[1080px] px-4 py-20 sm:py-28">
      <div className="relative grid items-center gap-10 rounded-[32px] border border-border bg-muted p-7 sm:p-12 md:grid-cols-12">
        <div className="md:col-span-7">
          <p className="flex items-center gap-2.5 text-[20px] font-medium tracking-[-0.02em]">Meet <TractionDiffMark size={24} />TractionDiff</p>
          <h2 className="mt-3 text-[30px] font-bold leading-[1.14] tracking-[-0.035em] sm:text-[38px]">Your GTM engine for<br />shipped code</h2>
          <p className="mt-5 max-w-[440px] text-[14px] leading-[1.75] text-muted-foreground sm:text-[15px]">Distribution fails when you build in the dark. TractionDiff scans your repo and site, scores 100 audit points, maps competitor gaps, and drafts replies to real buyers.</p>
        </div>
        <div aria-hidden="true" className="mx-auto grid w-full max-w-[280px] grid-cols-2 gap-3.5 md:col-span-5 md:-my-20 md:-mr-14 md:ml-auto lg:max-w-[320px]">
          <div className="aspect-square rounded-l-full bg-info [filter:url(#tactile-paper-grain)]" />
          <div className="aspect-square rounded-full bg-success [filter:url(#tactile-paper-grain)]" />
          <div className="aspect-square rounded-full bg-warning [filter:url(#tactile-paper-grain)]" />
          <div className="aspect-square rounded-[28%] bg-danger [filter:url(#tactile-paper-grain)]" />
        </div>
      </div>
    </section>
  );
}
