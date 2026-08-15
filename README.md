# Browser Storage Preload

Projeto React simples para validar um fluxo de preload de storage antes de ligar o WireMock.

## Rodando a aplicacao React

```bash
npm install
npm start
```

Por padrao a aplicacao sobe em:

```text
http://localhost:3000/
```

## Abrindo o navegador com storage preparado

Com a aplicacao ja rodando, execute em outro terminal:

```bash
npm run scenario -- ABC123
```

O script `tools/open-scenario.cjs` abre um Chromium via Playwright, acessa a aplicacao ja em execucao, injeta valores fixos no `localStorage` e no `sessionStorage`, e imprime no terminal os dados injetados.

Exemplo do que aparece no terminal:

```text
[browser:info] [storage-preload] Valores injetados no storage
Injected values:
{
  "localStorage": {
    "app:scenario": {
      "id": "ABC123",
      "name": "Cenario fixo de desenvolvimento"
    }
  }
}
```

Enquanto o WireMock nao existir, os dados ficam fixos no proprio script. Depois, a troca natural e substituir o objeto `fixedPreload` por uma chamada como:

```js
const response = await fetch(`http://localhost:8080/preload/${scenarioId}`);
const fixedPreload = await response.json();
```

## Variaveis suportadas

O launcher aceita:

```bash
APP_URL=http://localhost:3000/ npm run scenario -- ABC123
```

No PowerShell:

```powershell
$env:APP_URL = "http://localhost:3000/"
npm run scenario -- ABC123
```
