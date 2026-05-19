# User Stories — frost-bo

---

## AUTENTICACIÓN

**US-01** — Como usuario, quiero que al ingresar credenciales incorrectas vea un mensaje de error claro, para saber qué falló sin que la pantalla quede en estado de carga.
> Bug: `setIsLoading(true)` se llama en el `.then()` en lugar de `false`. El spinner no desaparece correctamente.

**US-02** — Como desarrollador, quiero un servicio centralizado de autenticación (`authService.ts`) que encapsule el acceso a `localStorage`, para que el token y el usuario no se lean/escriban directamente en 15+ archivos.

**US-03** — Como usuario, quiero que al cerrar sesión se limpien todos los datos del `localStorage` y sea redirigido al login, para evitar acceso no autorizado.

---

## TIPADO Y CALIDAD DE CÓDIGO

**US-04** — Como desarrollador, quiero eliminar todos los usos de `as never` en el código y reemplazarlos con narrowing de tipos correcto, para tener seguridad de tipos real en tiempo de compilación.
> Afecta: `EditClient.tsx`, `AddMaintenance.tsx`, `CreateTech.tsx` y más de 15 archivos.

**US-05** — Como desarrollador, quiero que el hook `useFetcher` retorne un estado de error además de `data` y `loading`, para que los componentes puedan reaccionar a fallos de red.

**US-06** — Como desarrollador, quiero corregir el array de dependencias del `useEffect` en `useFetcher.ts` (línea 91) de `[method === "GET"]` a `[method]`, para que el efecto se ejecute correctamente cuando cambia el método.

**US-07** — Como desarrollador, quiero tipar el objeto `data` del componente `Modal` como `Record<string, string | number | null | undefined>` en lugar de `Record<string, any>`, para eliminar el uso de `any` en componentes compartidos.

**US-08** — Como desarrollador, quiero eliminar los tipos comentados duplicados en `types.d.ts` (líneas 84–130) y limpiar el archivo, para que sea la única fuente de verdad del dominio.

**US-09** — Como desarrollador, quiero tipar correctamente los parámetros de la función `showError` en `helpers.tsx`, eliminando el uso de `any`, para que la función tenga type-safety.

---

## ARQUITECTURA Y DATA FETCHING

**US-10** — Como desarrollador, quiero crear una instancia centralizada de axios (`src/api/axiosInstance.ts`) con interceptores de autenticación, para no repetir `"x-token": localStorage.getItem('key')` en cada llamada.

**US-11** — Como desarrollador, quiero eliminar el patrón de doble fetch (paginado + sin paginar) que existe en `Clients.tsx`, `Equipments.tsx`, `Users.tsx` y `Locations.tsx`, para reducir llamadas innecesarias a la API.

**US-12** — Como desarrollador, quiero crear un hook genérico `usePaginatedFetch<T>` que maneje paginación, loading y error, para reemplazar el código duplicado en cada pantalla de listado.

**US-13** — Como desarrollador, quiero agregar un Error Boundary en la raíz de la aplicación, para que errores de render no colapsen toda la app sin mostrar información al usuario.

**US-14** — Como desarrollador, quiero centralizar el manejo de errores de API con un interceptor de respuesta en axios que muestre un toast genérico, para no tener `.catch(() => console.log('error'))` silencioso en cada componente.

---

## BUGS CRÍTICOS

**US-15** — Como desarrollador, quiero remover los side effects del `useMemo` en `Equipments.tsx` (líneas 95 y 123 llaman `setImageUrl()` dentro de `useMemo`), para evitar comportamiento inconsistente y posibles loops.

**US-16** — Como desarrollador, quiero agregar la función de cleanup en el `useEffect` de `Bo.tsx` que registra event listeners en el DOM, para evitar memory leaks al desmontar el componente.

**US-17** — Como desarrollador, quiero reemplazar el acceso directo al DOM con `document.querySelectorAll` en `Bo.tsx` por un patrón React con refs o estado, para que el menú lateral sea controlado por React.

---

## COMPONENTES Y UX

**US-18** — Como usuario, quiero ver una confirmación antes de eliminar un cliente, sede, ubicación, equipo o mantenimiento, para evitar borrados accidentales.

**US-19** — Como usuario, quiero que los formularios de creación/edición validen los campos requeridos en el cliente antes de enviar al servidor, para recibir feedback inmediato sin esperar respuesta de la API.

**US-20** — Como usuario, quiero que la tabla (`Table.tsx`) use el identificador único de cada fila como `key` en lugar del índice del array, para evitar problemas de render al filtrar o reordenar.

**US-21** — Como usuario, quiero que las pantallas de listado (`Clients`, `Equipments`, `Maintenances`) muestren un mensaje de error visible cuando la llamada a la API falla, en lugar de quedarse en estado de carga o vacío silencioso.

**US-22** — Como usuario, quiero que el componente `Pagination` simplifique su lógica de renderizado de botones, para que sea más legible y fácil de mantener.

**US-23** — Como usuario, quiero que las pantallas de edición (`EditClient`, `EditMaintenance`, `EditSquare`) prevengan el envío si `error.response` es `undefined`, para evitar que la app se rompa con un error no controlado.

---

## LIMPIEZA DE CÓDIGO

**US-24** — Como desarrollador, quiero remover todos los `console.log` de producción (49 instancias identificadas) y reemplazarlos por un logger condicional o eliminarlos, para no exponer información sensible en el navegador.

**US-25** — Como desarrollador, quiero eliminar todo el código comentado (`// setLogin(...)`, estilos comentados en `EditClient.tsx`, lógica comentada en `AddClient.tsx`) para reducir el ruido en el codebase.

**US-26** — Como desarrollador, quiero corregir el typo `setCleint` → `setClient` en `AddClient.tsx` y estandarizar la nomenclatura de variables en toda la app, para mejorar la legibilidad.

**US-27** — Como desarrollador, quiero extraer los valores mágicos de `pageSize` (hardcodeado como `8` o `9` en múltiples archivos) a una constante compartida en `src/config.ts`, para facilitar cambios futuros.

---

## FUNCIONALIDADES FALTANTES

**US-28** — Como usuario técnico, quiero poder buscar un mantenimiento por número de orden desde la pantalla de listado con un solo campo, sin necesidad de entrar a la pantalla de edición, para agilizar la consulta.

**US-29** — Como administrador, quiero ver en el listado de usuarios un indicador visual del estado (activo/inactivo) con la posibilidad de cambiarlo directamente desde la tabla, para gestionar accesos sin entrar al formulario de edición.

**US-30** — Como usuario, quiero que el PDF de mantenimiento pueda descargarse directamente desde la pantalla de listado haciendo clic en un botón por fila, sin necesidad de navegar a una ruta separada (`/bo/pdf-maintenance`), para reducir pasos en el flujo.

---

## Resumen por categoría

| Categoría | Historias | Prioridad sugerida |
|---|---|---|
| Bugs críticos | US-01, US-15, US-16, US-17 | Alta |
| Tipado / clean code | US-04, US-05, US-06, US-07, US-08, US-09, US-24, US-25, US-26, US-27 | Media |
| Arquitectura | US-02, US-10, US-11, US-12, US-13, US-14 | Media |
| UX / funcionalidad | US-18, US-19, US-20, US-21, US-22, US-23, US-28, US-29, US-30 | Media-Baja |
| Auth | US-03 | Alta |
