# Libro Mayor — app web conectada a Notion (sin depender de Claude)

## Estructura
- `index.html` — el frontend (lo que ves en pantalla).
- `api/data.js` — lee movimientos, metas y presupuestos desde Notion.
- `api/transaction.js` — crea/elimina movimientos.
- `api/goal.js` — crea/actualiza/elimina metas.
- `api/budget.js` — crea/actualiza presupuestos.
- `api/_notion.js` — funciones compartidas para hablar con la API de Notion.

## Antes de desplegar: verifica los nombres de las propiedades en tus 3 bases de Notion

El código asume estos nombres EXACTOS de columnas (si los tuyos son distintos, cámbialos en `api/_notion.js`, `api/data.js`, `api/transaction.js`, `api/goal.js` y `api/budget.js`):

- **Movimientos**: `Descripción` (título), `Tipo` (select: "Ingreso"/"Gasto"), `Categoría` (select), `Monto` (número), `Fecha` (fecha)
- **Metas**: `Nombre` (título), `Meta` (número), `Actual` (número)
- **Presupuestos**: `Categoría` (título), `Límite` (número)

## Pasos para desplegar en Vercel

1. **Sube esta carpeta a un repositorio de GitHub** (puede ser privado).
   ```bash
   cd libro-mayor
   git init
   git add .
   git commit -m "Libro Mayor"
   git branch -M main
   git remote add origin https://github.com/TU-USUARIO/libro-mayor.git
   git push -u origin main
   ```

2. **Entra a https://vercel.com**, inicia sesión con GitHub, y haz click en **"Add New" → "Project"**.

3. Selecciona el repositorio `libro-mayor` e importa el proyecto. Como es HTML + funciones serverless simples, Vercel lo detecta automáticamente — no necesitas configurar comando de build.

4. Antes de darle "Deploy", ve a **Environment Variables** y agrega:
   - `NOTION_TOKEN` → tu token que empieza con `ntn_...`
   - `NOTION_DB_MOVIMIENTOS` → el ID de tu base de Movimientos
   - `NOTION_DB_METAS` → el ID de tu base de Metas
   - `NOTION_DB_PRESUPUESTOS` → el ID de tu base de Presupuestos

   (El ID de una base de Notion es la parte de la URL entre el nombre y el `?v=`, un UUID de 32 caracteres.)

5. Click en **Deploy**. En menos de un minuto tendrás una URL tipo `https://libro-mayor.vercel.app` — esa es tu app, funcionando fuera de Claude, conectada a tu Notion real.

## Actualizaciones futuras
Cada vez que hagas `git push`, Vercel vuelve a desplegar automáticamente.

## Prueba local (opcional)
```bash
npm i -g vercel
vercel dev
```
Esto levanta el frontend y las funciones `/api/*` en tu máquina, usando las variables de `.env` (cópialas de `.env.example` con tus valores reales).
