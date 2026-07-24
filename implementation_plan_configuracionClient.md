# Refactorización de configuracionClient.tsx — Plan de Implementación

## Resumen

El archivo `configuracionClient.tsx` actualmente tiene casi 1400 líneas. Contiene la lógica de inicialización de 7 formularios, esquemas de validación de Zod, componentes visuales helpers (como `SectionImageUpload`, `SectionCard`, etc.) y el marcado JSX de cada uno de los formularios.

Para hacerlo limpio, modular y fácil de mantener, proponemos:
1. **Extraer los componentes helper compartidos** a un archivo común `components/admin/configuracion/shared.tsx`.
2. **Extraer cada pestaña de formulario** a su propio componente en la carpeta `components/admin/configuracion/tabs/`.
3. **Mantener el estado global, la lógica de inicialización y las vistas previas** en `configuracionClient.tsx`, delegando la renderización de los formularios a los nuevos componentes. Esto conserva la reactividad y la vista previa en tiempo real de forma directa y limpia, sin sincronizaciones de estado complejas.

---

## Estructura de Archivos Propuesta

```
components/admin/configuracion/
├── shared.tsx               # Componentes comunes (FormLabelWithCounter, SectionCard, FormActions, SectionImageUpload)
├── tabs/
│   ├── GeneralTab.tsx       # Formulario de datos generales y colores
│   ├── HeroTab.tsx          # Formulario de sección Hero
│   ├── QuienesSomosTab.tsx  # Formulario de Quiénes Somos
│   ├── ComoPostularseTab.tsx# Pasos de postulación
│   ├── ServiciosTab.tsx     # Servicios con cards dinámicas
│   ├── ContactoTab.tsx      # Contacto y pie de página
│   └── EmailsTab.tsx        # Correos automáticos
```

---

## Cambios Propuestos

### 1. [NEW] `components/admin/configuracion/shared.tsx`
Moveremos los siguientes helpers allí:
- `FormLabelWithCounter`
- `SectionCard`
- `FormActions`
- `SectionImageUpload` (con su función `uploadSectionImage`)

### 2. [NEW] Componentes en `components/admin/configuracion/tabs/`
Cada uno de estos archivos exportará un componente funcional fuertemente tipado:

- **`GeneralTab.tsx`**: Renderiza el formulario General. Recibe `form`, `onSubmit`, `logoUrl`, `uploadingLogo` y `handleLogoUpload`.
- **`HeroTab.tsx`**: Renderiza el formulario de Hero. Recibe `form` y `onSubmit`.
- **`QuienesSomosTab.tsx`**: Renderiza el formulario Quiénes Somos. Recibe `form`, `onSubmit`, `fields`, `append` y `remove`.
- **`ComoPostularseTab.tsx`**: Renderiza los pasos de postulación. Recibe `form` y `onSubmit`.
- **`ServiciosTab.tsx`**: Renderiza los servicios. Recibe `form`, `onSubmit`, `fields`, `append` y `remove`.
- **`ContactoTab.tsx`**: Renderiza contacto y footer. Recibe `form` y `onSubmit`.
- **`EmailsTab.tsx`**: Renderiza los correos electrónicos. Recibe `form` y `onSubmit`.

### 3. [MODIFY] `components/admin/configuracionClient.tsx`
- Importar los nuevos componentes desde `./configuracion/tabs/...` y `./configuracion/shared`.
- Remover todas las definiciones de JSX de formularios (líneas 649 a 1395 aprox.).
- Conservar los esquemas Zod, las definiciones de tipos e inicializaciones de `useForm`.
- Reemplazar las secciones condicionales de renderizado de pestañas por los nuevos componentes.
  Ejemplo:
  ```tsx
  {activeTab === 'hero' && !isTabRestricted('hero') && (
      <HeroTab form={heroForm} onSubmit={onSaveHero} />
  )}
  ```

---

## Beneficios del Plan
1. **Reducción drástica del tamaño de archivo**: `configuracionClient.tsx` bajará de 1399 líneas a ~350 líneas.
2. **Facilidad de mantenimiento**: Si hay un bug en el formulario de Correos o en el de Servicios, sabremos exactamente en qué archivo pequeño y enfocado buscar.
3. **Sin pérdida de funcionalidad**: Al pasar las instancias de `form` como props desde el padre, la vista previa en tiempo real (`watch()`) y el estado de error de los campos seguirán funcionando exactamente igual, sin necesidad de re-montajes.

---

## Plan de Verificación
1. **Compilación de TypeScript**: Ejecutar `npx tsc --noEmit` para asegurar que las props y tipos estén perfectamente alineados.
2. **Pruebas en UI**:
   - Abrir el panel de configuración.
   - Navegar por todas las pestañas.
   - Editar campos en tiempo real y verificar que la vista previa a la derecha siga actualizándose instantáneamente.
   - Guardar cambios en diferentes pestañas para validar que las peticiones a la API/Supabase funcionen.
