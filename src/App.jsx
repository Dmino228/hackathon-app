import { useState } from 'react'
import { supabase } from './lib/supabase'
import './App.css'

const apiUrl = 'https://jsonplaceholder.typicode.com/posts?_limit=3'

const databaseCode = `const { data, error } = await supabase
  .from('demo_tasks')
  .select('id, title, status, created_at')
  .order('created_at', { ascending: false })
  .limit(5)`

const apiCode = `const response = await fetch('${apiUrl}')
if (!response.ok) throw new Error(response.statusText)
const posts = await response.json()`

const setupSql = `create table public.demo_tasks (
  id bigint generated always as identity primary key,
  title text not null,
  status text not null default 'todo',
  created_at timestamptz not null default now()
);

alter table public.demo_tasks enable row level security;
grant select on public.demo_tasks to anon;
create policy "Public read demo tasks"
  on public.demo_tasks for select to anon using (true);

insert into public.demo_tasks (title, status) values
  ('Przygotuj pomysł na projekt', 'done'),
  ('Zbuduj pierwszy widok', 'in progress'),
  ('Podłącz źródło danych', 'todo');`

function ResultPanel({ result, noun }) {
  const status = result?.status ?? 'idle'
  const message =
    status === 'idle'
      ? 'Uruchom przykład, aby zobaczyć odpowiedź.'
      : status === 'loading'
        ? 'Wysyłanie zapytania…'
        : status === 'success'
          ? `Odpowiedź odebrana · ${result.elapsed} ms`
          : 'Nie udało się wykonać zapytania'
  const output =
    status === 'success'
      ? JSON.stringify(result.data, null, 2)
      : status === 'error'
        ? result.error
        : status === 'loading'
          ? 'Oczekiwanie na odpowiedź…'
          : '// Odpowiedź pojawi się tutaj'

  return (
    <div className={`result result--${status}`} aria-live="polite">
      <div className="result__heading">
        <span className="result__label">
          <span className={`status-dot status-dot--${status}`} />
          {message}
        </span>
        {status === 'success' && (
          <span className="result__count">
            {result.data.length} {noun}
          </span>
        )}
      </div>
      <pre>{output}</pre>
    </div>
  )
}

function App() {
  const [databaseResult, setDatabaseResult] = useState(null)
  const [apiResult, setApiResult] = useState(null)

  async function runDatabaseQuery() {
    setDatabaseResult({ status: 'loading' })
    const startedAt = performance.now()

    try {
      const { data, error } = await supabase
        .from('demo_tasks')
        .select('id, title, status, created_at')
        .order('created_at', { ascending: false })
        .limit(5)

      if (error) throw new Error(error.message)

      setDatabaseResult({
        status: 'success',
        data,
        elapsed: Math.round(performance.now() - startedAt),
      })
    } catch (error) {
      setDatabaseResult({
        status: 'error',
        error: error instanceof Error ? error.message : String(error),
      })
    }
  }

  async function runApiRequest() {
    setApiResult({ status: 'loading' })
    const startedAt = performance.now()

    try {
      const response = await fetch(apiUrl)
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      setApiResult({
        status: 'success',
        data,
        elapsed: Math.round(performance.now() - startedAt),
      })
    } catch (error) {
      setApiResult({
        status: 'error',
        error: error instanceof Error ? error.message : String(error),
      })
    }
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Data Playground — strona główna">
          <span className="brand__mark" aria-hidden="true">
            {'{ }'}
          </span>
          <span>data playground</span>
        </a>
        <div className="topbar__status">
          <span className="status-dot status-dot--ready" />
          <span>Środowisko demo</span>
        </div>
      </header>

      <section className="intro" id="top">
        <p className="eyebrow">
          <span className="eyebrow__line" />
          HACKATHON STARTER
        </p>
        <h1>
          Dane są bliżej,
          <br />
          niż <span>myślisz.</span>
        </h1>
        <p className="intro__copy">
          Dwa sposoby pobierania danych. Uruchom przykłady i zobacz prawdziwe
          odpowiedzi — z bazy Supabase i publicznego API.
        </p>
        <div className="intro__links">
          <a href="#database">Baza danych <span aria-hidden="true">↓</span></a>
          <a href="#api">API <span aria-hidden="true">↓</span></a>
        </div>
      </section>

      <section className="examples" aria-label="Przykłady pobierania danych">
        <article className="example-card" id="database">
          <div className="card-heading">
            <div className="card-heading__icon card-heading__icon--database">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <ellipse cx="12" cy="5" rx="8" ry="3" />
                <path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3" />
              </svg>
            </div>
            <span className="card-heading__type">01 / DATABASE</span>
          </div>
          <h2>Zapytanie do bazy</h2>
          <p className="card-description">
            Pobierz ostatnie zadania z tabeli <code>demo_tasks</code> w Supabase.
          </p>
          <div className="code-block">
            <div className="code-block__top">
              <span><i /> <i /> <i /></span>
              <span>supabase.js</span>
              <span className="code-block__tag">SELECT</span>
            </div>
            <pre><code>{databaseCode}</code></pre>
          </div>
          <button
            className="run-button run-button--database"
            type="button"
            onClick={runDatabaseQuery}
            disabled={databaseResult?.status === 'loading'}
          >
            {databaseResult?.status === 'loading' ? 'Pobieranie…' : 'Uruchom zapytanie'}
            <span aria-hidden="true">↗</span>
          </button>
          <ResultPanel result={databaseResult} noun="wiersze" />
        </article>

        <article className="example-card" id="api">
          <div className="card-heading">
            <div className="card-heading__icon card-heading__icon--api">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M8 8 4 12l4 4M16 8l4 4-4 4M14 5l-4 14" />
              </svg>
            </div>
            <span className="card-heading__type">02 / REST API</span>
          </div>
          <h2>Żądanie do API</h2>
          <p className="card-description">
            Pobierz trzy przykładowe posty z zewnętrznego API w formacie JSON.
          </p>
          <div className="endpoint">
            <span className="endpoint__method">GET</span>
            <span className="endpoint__url">{apiUrl}</span>
          </div>
          <div className="code-block">
            <div className="code-block__top">
              <span><i /> <i /> <i /></span>
              <span>fetch.js</span>
              <span className="code-block__tag code-block__tag--api">FETCH</span>
            </div>
            <pre><code>{apiCode}</code></pre>
          </div>
          <button
            className="run-button run-button--api"
            type="button"
            onClick={runApiRequest}
            disabled={apiResult?.status === 'loading'}
          >
            {apiResult?.status === 'loading' ? 'Wysyłanie…' : 'Wyślij żądanie'}
            <span aria-hidden="true">↗</span>
          </button>
          <ResultPanel result={apiResult} noun="posty" />
        </article>
      </section>

      <details className="setup">
        <summary>
          <span>
            <span className="setup__eyebrow">KONFIGURACJA</span>
            Przygotuj przykładową tabelę w Supabase
          </span>
          <span className="setup__toggle" aria-hidden="true">+</span>
        </summary>
        <div className="setup__content">
          <p>
            Uruchom ten SQL jednorazowo w <strong>Supabase → SQL Editor</strong>.
            Polityka pozwala na publiczny odczyt wyłącznie przykładowych zadań.
          </p>
          <pre><code>{setupSql}</code></pre>
          <p className="setup__note">
            Upewnij się, że plik <code>.env</code> zawiera
            {' '}<code>VITE_SUPABASE_URL</code> i
            {' '}<code>VITE_SUPABASE_PUBLISHABLE_KEY</code>, a następnie uruchom
            ponownie Vite.
          </p>
        </div>
      </details>

      <footer className="footer">
        <span>Prosty start. Prawdziwe dane.</span>
        <span>Supabase + JSONPlaceholder</span>
      </footer>
    </main>
  )
}

export default App
