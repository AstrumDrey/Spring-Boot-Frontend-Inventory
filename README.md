# 🏭 Inventario Frontend

Sistema de gestión de inventarios — Frontend construido con React, TypeScript y Ant Design. Consume una API REST hecha con Spring Boot.

## Stack Tecnológico

| Frontend | Herramientas | DevOps |
|---|---|---|
| React 18 | Vite 6 | Docker (multi-stage) |
| TypeScript | Axios | Vercel (frontend) |
| Ant Design 5 | react-router-dom v6 | Render (backend) |
| @ant-design/icons | | nginx:alpine |

## Arquitectura

```
Cliente → Vercel (frontend) → /api/* → Render (Spring Boot backend)
```

```
App
 └─ ThemeProvider (Context)
     └─ ConfigProvider (Ant Design)
         └─ BrowserRouter
             └─ AppLayout (Sidebar + Header + Content + Footer)
                 ├─ /            → DashboardPage
                 ├─ /products    → ProductsPage
                 │                 ├─ ProductFilters
                 │                 ├─ ProductList (columnas redimensionables)
                 │                 └─ ProductForm (modal)
                 ├─ /categories  → CategoriesPage
                 │                 └─ CategoryList (modal inline)
                 └─ /low-stock   → LowStockPage
```

## Características

- **Dashboard** con resumen de inventario (total productos, categorías, stock bajo)
- **CRUD de productos** con filtros por nombre, categoría, precio y stock, paginación y ordenación
- **CRUD de categorías**
- **Alertas de stock bajo** con polling cada 30 segundos y campana de notificación
- **Modo oscuro/claro** persistido en localStorage
- **Columnas redimensionables** en tabla de productos
- **Code splitting** con `React.lazy()` y `Suspense`
- **UI responsive** con Ant Design
- **Interfaz en español**

## API Endpoints

### Productos

| Método | Endpoint | Descripción |
|---|---|---|
| `GET` | `/api/v1/products` | Listar/filtrar productos (paginado, ordenable) |
| `GET` | `/api/v1/products/{id}` | Obtener producto por ID |
| `POST` | `/api/v1/products` | Crear producto |
| `PUT` | `/api/v1/products/{id}` | Actualizar producto |
| `DELETE` | `/api/v1/products/{id}` | Eliminar producto |
| `GET` | `/api/v1/products/low-stock` | Listar productos con stock bajo |
| `GET` | `/api/v1/products/low-stock/count` | Contar productos con stock bajo |

### Categorías

| Método | Endpoint | Descripción |
|---|---|---|
| `GET` | `/api/v1/categories` | Listar categorías |
| `GET` | `/api/v1/categories/{id}` | Obtener categoría por ID |
| `POST` | `/api/v1/categories` | Crear categoría |
| `PUT` | `/api/v1/categories/{id}` | Actualizar categoría |
| `DELETE` | `/api/v1/categories/{id}` | Eliminar categoría |

## Getting Started

### Prerrequisitos

- Node.js 24+
- Backend Spring Boot corriendo en `http://localhost:8080`

### Instalación y ejecución

```bash
git clone <repo-url>
cd inventario-frontend
npm install
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`. Las peticiones a `/api/*` hacen proxy automáticamente a `http://localhost:8080`.

### Build de producción

```bash
npm run build
```

El resultado se genera en el directorio `dist/`.

## Docker

```bash
docker build -t inventario-frontend .
docker run -p 80:80 inventario-frontend
```

En producción, nginx sirve los archivos estáticos y proxy reversa `/api/` hacia `https://spring-boot-backend-inventory.onrender.com`.

## Despliegue en Vercel

El proyecto incluye un `vercel.json` que reescribe las rutas `/api/*` hacia el backend en Render. Conectar el repositorio a Vercel es suficiente para desplegar.

## Variables de Entorno

No se requieren variables de entorno. La configuración de API se maneja mediante proxy:

| Entorno | Proxy |
|---|---|
| Desarrollo | `vite.config.ts` → `localhost:8080` |
| Docker | nginx → Render |
| Vercel | `vercel.json` → Render |

## Estructura del Proyecto

```
src/
├── api/              # Cliente Axios y funciones por recurso
│   ├── client.ts
│   ├── products.ts
│   └── categories.ts
├── components/       # Componentes reutilizables
│   ├── Layout/       # AppLayout, ThemeToggle, LowStockBell
│   ├── Products/     # ProductList, ProductForm, ProductFilters
│   └── Categories/   # CategoryList
├── contexts/         # ThemeContext (modo claro/oscuro)
├── pages/            # 4 páginas lazy-loaded
│   ├── DashboardPage.tsx
│   ├── ProductsPage.tsx
│   ├── CategoriesPage.tsx
│   └── LowStockPage.tsx
└── types/            # Interfaces TypeScript
    ├── product.ts
    └── category.ts
```

## Licencia

MIT
