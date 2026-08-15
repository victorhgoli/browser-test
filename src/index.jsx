import React, { useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

const STORAGE_KEYS = [
  'app:scenario',
  'app:user',
  'app:featureFlags',
  'app:api',
  'app:lastPreloadAt'
];

function readStorageValue(storage, key) {
  const rawValue = storage.getItem(key);

  if (rawValue === null) {
    return null;
  }

  try {
    return JSON.parse(rawValue);
  } catch {
    return rawValue;
  }
}

function readPreloadState() {
  return {
    localStorage: Object.fromEntries(
      STORAGE_KEYS.map((key) => [key, readStorageValue(localStorage, key)])
    ),
    sessionStorage: {
      'app:activeScenarioId': readStorageValue(sessionStorage, 'app:activeScenarioId')
    }
  };
}

function App() {
  const [storageState, setStorageState] = useState(readPreloadState);
  const loadedScenario = storageState.localStorage['app:scenario'];

  const hasPreload = useMemo(
    () => Object.values(storageState.localStorage).some((value) => value !== null),
    [storageState]
  );

  function refreshStorage() {
    setStorageState(readPreloadState());
  }

  function clearStorage() {
    STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
    sessionStorage.removeItem('app:activeScenarioId');
    refreshStorage();
  }

  return (
    <main className="app-shell">
      <section className="topbar">
        <div>
          <p className="eyebrow">React + preload launcher</p>
          <h1>{loadedScenario?.name ?? 'Sem cenario carregado'}</h1>
        </div>

        <div className={`status ${hasPreload ? 'status-ready' : 'status-empty'}`}>
          {hasPreload ? 'Storage preparado' : 'Aguardando preload'}
        </div>
      </section>

      <section className="actions">
        <button type="button" onClick={refreshStorage}>
          Recarregar storage
        </button>
        <button type="button" className="secondary" onClick={clearStorage}>
          Limpar demo
        </button>
      </section>

      <section className="summary-grid" aria-label="Resumo do cenario">
        <article>
          <span>ID do cenario</span>
          <strong>{loadedScenario?.id ?? '-'}</strong>
        </article>
        <article>
          <span>Usuario</span>
          <strong>{storageState.localStorage['app:user']?.name ?? '-'}</strong>
        </article>
        <article>
          <span>Perfil</span>
          <strong>{storageState.localStorage['app:user']?.role ?? '-'}</strong>
        </article>
      </section>

      <section className="storage-panel">
        <header>
          <h2>Valores encontrados</h2>
        </header>

        <div className="storage-grid">
          <StorageBlock title="localStorage" values={storageState.localStorage} />
          <StorageBlock title="sessionStorage" values={storageState.sessionStorage} />
        </div>
      </section>
    </main>
  );
}

function StorageBlock({ title, values }) {
  return (
    <article className="storage-block">
      <h3>{title}</h3>
      <pre>{JSON.stringify(values, null, 2)}</pre>
    </article>
  );
}

createRoot(document.getElementById('root')).render(<App />);
