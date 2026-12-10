# adoptr-front

Interfaz web de Adoptr con Next.js App Router. Leer [AGENT.md](AGENT.md), [arquitectura y prioridades técnicas](docs/arquitectura/lineamientos.md) e [integración con la API](docs/arquitectura/integracion.md) antes de agregar funcionalidades.

## Desarrollo local

Requisitos: Node.js 22 o más (el chat en tiempo real usa el `WebSocket` global de Node), npm y backend accesible con PostgreSQL y claves Google disponibles. La URL de la API se configura mediante `API_URL`, solo del lado servidor. Para el botón Google se necesita un Client ID de Google Identity Services autorizado para `http://localhost:3000`:

```bash
# Crear .env.local (ignorado por git) y completar:
API_URL=http://localhost:8081
NEXT_PUBLIC_GOOGLE_CLIENT_ID=<tu-client-id-de-Google>
```

El Client ID es público; **no** colocar secretos de cliente ni JWT allí. Usá el mismo valor que `GOOGLE_CLIENT_ID` en el backend del entorno: la API valida que el ID token haya sido emitido para ese cliente. Este frontend usa `POST /auth/google`; requiere el backend actualizado. Ver [integración](docs/arquitectura/integracion.md).

```bash
npm ci
npm run dev
# abrir http://localhost:3000
npm run lint
npx tsc --noEmit
npm run build
npm test   # lógica pura con Vitest; no necesita la API ni variables de entorno
```

Verificar la política de cookie `secure` en HTTP de desarrollo y HTTPS de despliegue; no asumir persistencia ni autorización por la sola presencia de la cookie. Para ejecutar la API ver también `../adoptr-back/README.md`.

- Arquitectura y prioridades: [lineamientos](docs/arquitectura/lineamientos.md) · [integración](docs/arquitectura/integracion.md)
- Producto: [flujos y decisiones abiertas](docs/producto/flujos-producto.md)
