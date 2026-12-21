# ML Dashboard

## Deployment

Every push to `main` runs `.github/workflows/deploy.yml`: it builds the app and uploads `dist/` to
the droplet, where nginx serves it at https://dashboard.206-189-128-120.sslip.io. It can also be
run by hand from the Actions tab.

It needs these repository settings:

| Kind | Name | Value |
|---|---|---|
| Variable | `VITE_AUTH_API_BASE_URL` | `https://auth.206-189-128-120.sslip.io` |
| Variable | `VITE_DASHBOARD_API_BASE_URL` | `https://api.206-189-128-120.sslip.io/ml-dashboard` |
| Variable | `DASHBOARD_URL` | `https://dashboard.206-189-128-120.sslip.io/` |
| Secret | `DROPLET_HOST`, `DROPLET_USER`, `DROPLET_SSH_KEY` | same as the backend and auth repos |

Releases live in `/var/www/ml-dashboard/releases/<commit>` and `current` points at the live one.
To roll back, point `current` at an earlier release:
`ln -sfn /var/www/ml-dashboard/releases/<commit> /var/www/ml-dashboard/current`.

The nginx and HTTPS setup is documented in ml-dashboard-backend's `deploy/README.md`.

# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend updating the configuration to enable type-aware lint rules:

```js
export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...

      // Remove tseslint.configs.recommended and replace with this
      tseslint.configs.recommendedTypeChecked,
      // Alternatively, use this for stricter rules
      tseslint.configs.strictTypeChecked,
      // Optionally, add this for stylistic rules
      tseslint.configs.stylisticTypeChecked,

      // Other configs...
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

You can also install [eslint-plugin-react-x](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-x) and [eslint-plugin-react-dom](https://github.com/Rel1cx/eslint-react/tree/main/packages/plugins/eslint-plugin-react-dom) for React-specific lint rules:

```js
// eslint.config.js
import reactX from 'eslint-plugin-react-x'
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```

https://mui.com/store/previews/minimal-dashboard/