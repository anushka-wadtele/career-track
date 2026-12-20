## Frontend (`frontend/`)
1. `api.js` must be used for ALL API calls. Never use raw `fetch` or `axios` directly — `api.js` handles loading, notifications, auth headers, and error handling. Always pass loaders to allow it to handle loading. Let the backend return messages so `api.js` handles alerts. Use `setData` to directly set states
3. Common toast should be used for alerts
4. `MapComponent` should be used to render multiple items
6. All designs should be responsive
7. Buttons and action visibility should be as per permissions
8. All styling should come from theme files ONLY.Don't Hard code it
10. Only one `useEffect` per page with dependencies as `[]`. If doing otherwise, ask first
11. Only use `loading`/`setLoading` for loading states — do not create new loading states