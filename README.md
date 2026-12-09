# Gym wTracker

Web app (PWA) para registrar treinos na academia. Os dados ficam no próprio aparelho (localStorage), com backup por export/import em JSON.

## Rodar localmente

```bash
npm install
npm run dev
```

O `--host` já vem configurado: abra no celular o endereço de rede que o Vite mostrar (mesma Wi-Fi).

## Deploy (GitHub Pages)

1. Crie um repositório no GitHub e faça push na branch `main`.
2. Em **Settings → Pages → Build and deployment**, escolha **Source: GitHub Actions**.
3. Cada push na `main` publica em `https://<usuario>.github.io/<repo>/`.

No celular, abra o link e use **Adicionar à tela de início** para instalar.
