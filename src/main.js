import './style.css'

/**
 * CaseFrame — Converged Investigations Case Manager
 * Frame / shell only. Core modules (intake, correlation, timeline, export)
 * will be added in subsequent iterations.
 */

const app = document.querySelector('#app')

app.innerHTML = `
  <div class="min-h-screen flex flex-col bg-ink bg-grid">
    <!-- Top bar -->
    <header class="border-b border-border bg-panel/80 backdrop-blur-sm sticky top-0 z-50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="w-7 h-7 rounded border border-border-strong flex items-center justify-center">
            <span class="text-brick text-xs font-mono font-bold tracking-tight">CF</span>
          </div>
          <div class="flex flex-col leading-none">
            <span class="text-steel font-semibold text-sm tracking-wide">CaseFrame</span>
            <span class="text-mist text-[10px] uppercase tracking-widest">Converged Investigations</span>
          </div>
        </div>
        <nav class="hidden sm:flex items-center gap-6 text-sm">
          <a href="#cases" class="text-mist hover:text-steel transition-colors">Cases</a>
          <a href="#intake" class="text-mist hover:text-steel transition-colors">Intake</a>
          <a href="#timeline" class="text-mist hover:text-steel transition-colors">Timeline</a>
          <span class="text-mist/40 text-xs font-mono">v0.1 · frame</span>
        </nav>
      </div>
    </header>

    <!-- Main -->
    <main class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
      <!-- Hero / status strip -->
      <section class="mb-8">
        <div class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 class="text-2xl sm:text-3xl font-semibold text-steel tracking-tight">
              Investigations Workbench
            </h1>
            <p class="mt-2 text-mist text-sm max-w-xl">
              Multi-source incident intake · correlation · case timelines · evidence export.
              Built for investigators who work badge, POS, camera, and log data together.
            </p>
          </div>
          <div class="flex items-center gap-2">
            <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-border bg-panel text-xs font-mono text-mist">
              <span class="w-1.5 h-1.5 rounded-full bg-brick"></span>
              Frame only
            </span>
          </div>
        </div>
      </section>

      <!-- Module placeholders -->
      <section class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" id="modules">
        <!-- Intake -->
        <article id="intake" class="rounded-lg border border-border bg-panel p-5 hover:border-border-strong transition-colors">
          <div class="flex items-center justify-between mb-3">
            <h2 class="text-sm font-semibold text-steel tracking-wide uppercase">Intake</h2>
            <span class="text-[10px] font-mono text-mist/60">MODULE</span>
          </div>
          <p class="text-mist text-sm leading-relaxed">
            Accept multi-source signals: badge access events, POS/transaction logs, camera flags, and free-form investigator notes.
          </p>
          <div class="mt-4 pt-3 border-t border-border">
            <span class="text-xs font-mono text-mist/50">Status: scaffold</span>
          </div>
        </article>

        <!-- Correlation -->
        <article class="rounded-lg border border-border bg-panel p-5 hover:border-border-strong transition-colors">
          <div class="flex items-center justify-between mb-3">
            <h2 class="text-sm font-semibold text-steel tracking-wide uppercase">Correlation</h2>
            <span class="text-[10px] font-mono text-mist/60">MODULE</span>
          </div>
          <p class="text-mist text-sm leading-relaxed">
            Link events across sources by time window, identity, location, and amount into a single case narrative.
          </p>
          <div class="mt-4 pt-3 border-t border-border">
            <span class="text-xs font-mono text-mist/50">Status: scaffold</span>
          </div>
        </article>

        <!-- Timeline -->
        <article id="timeline" class="rounded-lg border border-border bg-panel p-5 hover:border-border-strong transition-colors">
          <div class="flex items-center justify-between mb-3">
            <h2 class="text-sm font-semibold text-steel tracking-wide uppercase">Timeline</h2>
            <span class="text-[10px] font-mono text-mist/60">MODULE</span>
          </div>
          <p class="text-mist text-sm leading-relaxed">
            Ordered, investigator-readable case timeline with source tags and confidence cues for briefing and evidence packages.
          </p>
          <div class="mt-4 pt-3 border-t border-border">
            <span class="text-xs font-mono text-mist/50">Status: scaffold</span>
          </div>
        </article>

        <!-- Cases -->
        <article id="cases" class="rounded-lg border border-border bg-panel p-5 hover:border-border-strong transition-colors">
          <div class="flex items-center justify-between mb-3">
            <h2 class="text-sm font-semibold text-steel tracking-wide uppercase">Cases</h2>
            <span class="text-[10px] font-mono text-mist/60">MODULE</span>
          </div>
          <p class="text-mist text-sm leading-relaxed">
            Case list and detail views with status, severity, assigned investigator, and linked source events.
          </p>
          <div class="mt-4 pt-3 border-t border-border">
            <span class="text-xs font-mono text-mist/50">Status: scaffold</span>
          </div>
        </article>

        <!-- Evidence export -->
        <article class="rounded-lg border border-border bg-panel p-5 hover:border-border-strong transition-colors">
          <div class="flex items-center justify-between mb-3">
            <h2 class="text-sm font-semibold text-steel tracking-wide uppercase">Evidence Export</h2>
            <span class="text-[10px] font-mono text-mist/60">MODULE</span>
          </div>
          <p class="text-mist text-sm leading-relaxed">
            Structured export of case timeline, source artifacts, and investigator notes suitable for Legal / HR / LE handoff.
          </p>
          <div class="mt-4 pt-3 border-t border-border">
            <span class="text-xs font-mono text-mist/50">Status: scaffold</span>
          </div>
        </article>

        <!-- Auth / RBAC placeholder -->
        <article class="rounded-lg border border-border bg-panel p-5 hover:border-border-strong transition-colors">
          <div class="flex items-center justify-between mb-3">
            <h2 class="text-sm font-semibold text-steel tracking-wide uppercase">Access Control</h2>
            <span class="text-[10px] font-mono text-mist/60">MODULE</span>
          </div>
          <p class="text-mist text-sm leading-relaxed">
            Role-based access for investigators and reviewers. Auth and RBAC patterns drawn from production software work.
          </p>
          <div class="mt-4 pt-3 border-t border-border">
            <span class="text-xs font-mono text-mist/50">Status: scaffold</span>
          </div>
        </article>
      </section>

      <!-- Design notes -->
      <section class="mt-10 rounded-lg border border-border bg-panel/50 p-5">
        <h2 class="text-xs font-semibold text-mist uppercase tracking-widest mb-3">Frame notes</h2>
        <ul class="text-sm text-mist space-y-1.5 list-disc list-inside">
          <li>Vite + vanilla JavaScript + Tailwind CSS v4</li>
          <li>Dark SOC palette: ink / panel / steel / mist / brick</li>
          <li>Modules above are placeholders — intake and timeline come next</li>
          <li>Designed to mirror real multi-source investigation workflow (badge · POS · camera · notes)</li>
        </ul>
      </section>
    </main>

    <!-- Footer -->
    <footer class="border-t border-border py-4">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-mist/60 font-mono">
        <span>CaseFrame · converged investigations workbench</span>
        <span>Portfolio project · not for production use</span>
      </div>
    </footer>
  </div>
`
