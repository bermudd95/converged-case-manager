import './style.css'
import { mountIntake } from './intake.js'
import { mountTimeline } from './timeline.js'
import { mountCorrelation } from './correlation.js'

/**
 * CaseFrame — Converged Investigations Case Manager
 * v0.4 — Intake + Timeline + Correlation
 */

const app = document.querySelector('#app')

function shell(activeView = 'intake') {
  const nav = (id, label) => {
    const isActive = activeView === id
    const cls = isActive
      ? 'text-steel border-b-2 border-brick pb-0.5'
      : 'text-mist hover:text-steel transition-colors'
    return `<button type="button" data-nav="${id}" class="${cls} text-sm">${label}</button>`
  }

  app.innerHTML = `
    <div class="min-h-screen flex flex-col bg-ink bg-grid">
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
          <nav class="flex items-center gap-5 sm:gap-6">
            ${nav('cases', 'Cases')}
            ${nav('intake', 'Intake')}
            ${nav('timeline', 'Timeline')}
            ${nav('correlation', 'Correlation')}
            <span class="text-mist/40 text-xs font-mono hidden sm:inline">v0.4</span>
          </nav>
        </div>
      </header>

      <main id="view" class="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8"></main>

      <footer class="border-t border-border py-4">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-mist/60 font-mono">
          <span>CaseFrame · converged investigations workbench</span>
          <span>Portfolio project · not for production use</span>
        </div>
      </footer>
    </div>
  `

  const view = app.querySelector('#view')

  function show(name) {
    app.querySelectorAll('[data-nav]').forEach((btn) => {
      const on = btn.getAttribute('data-nav') === name
      btn.className = on
        ? 'text-steel border-b-2 border-brick pb-0.5 text-sm'
        : 'text-mist hover:text-steel transition-colors text-sm'
    })

    if (name === 'intake') {
      mountIntake(view)
      return
    }
    if (name === 'timeline') {
      mountTimeline(view)
      return
    }
    if (name === 'correlation') {
      mountCorrelation(view)
      return
    }
    if (name === 'cases') {
      view.innerHTML = `
        <h1 class="text-2xl font-semibold text-steel tracking-tight">Cases</h1>
        <p class="mt-2 text-sm text-mist">
          Case list and detail views — next iteration. Use
          <strong class="text-steel">Intake</strong>,
          <strong class="text-steel">Timeline</strong>, and
          <strong class="text-steel">Correlation</strong> on the active case.
        </p>
      `
    }
  }

  app.querySelectorAll('[data-nav]').forEach((btn) => {
    btn.addEventListener('click', () => show(btn.getAttribute('data-nav')))
  })

  show(activeView)
}

shell('intake')
