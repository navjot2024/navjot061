# Workspace guidance

- Keep each app release isolated in a numbered folder such as `version-1`, `version-2`, and `version-3`.
- Version 1 uses React + TypeScript + Vite in `version-1/frontend` and FastAPI in `version-1/backend`.
- Version 2 uses React + TypeScript + Vite in `version-2/frontend` and FastAPI in `version-2/backend`; keep its local ports separate from Version 1.
- Version 3 uses React + TypeScript + Vite in `version-3/frontend` and FastAPI in `version-3/backend`; keep its local ports separate from the earlier versions.
- Keep Groq credentials on the backend; never put API keys in frontend code or expose them through API responses.
- Validate frontend builds and Python syntax after relevant changes.
