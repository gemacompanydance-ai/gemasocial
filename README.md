# Gema Company — Sistema de Gestión y Contabilidad

Sistema web completo para la Academia de Danza **Gema Company**. Gestión de alumnos, pagos mensuales, generación de recibos PDF y envío por email.

## Stack Tecnológico

- **Frontend/Backend**: Next.js 16 (App Router) + TypeScript
- **Estilos**: Tailwind CSS v4
- **Base de Datos & Auth**: Supabase
- **Generación PDF**: @react-pdf/renderer
- **Envío de Emails**: Resend
- **Deploy**: Vercel

## Funcionalidades

- 🔐 **Autenticación** — Login seguro con Supabase Auth
- 📊 **Dashboard** — Resumen mensual con estadísticas de cobro
- 📋 **Vista Mensual tipo Excel** — Tabla editable con columnas: Nombre, Gmail, Tel, Tel Secundario, Disciplina(s), Monto, Abono, Estado
- 📅 **Navegación entre meses** — Flechas de navegación con selector
- 📁 **Copiar mes anterior** — Copia registros reseteando el abono a $0
- 👥 **CRUD de Alumnos** — Alta, edición y desactivación de alumnos
- 🎭 **17 Disciplinas predefinidas** — Ballet, Jazz, Hip Hop, Salsa, etc.
- 📄 **Recibos PDF personalizados** — Con logo, colores de marca y detalle de pago
- 📧 **Envío automático por email** — Con PDF adjunto via Resend
- 📱 **Diseño responsive** — Mobile-first, adaptado para todos los dispositivos

## Configuración

### 1. Clonar y instalar dependencias

```bash
npm install
```

### 2. Variables de entorno

Copiar `.env.example` a `.env.local` y completar con tus credenciales:

```bash
cp .env.example .env.local
```

Editar `.env.local`:
```env
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
SUPABASE_SERVICE_ROLE_KEY=tu-service-role-key
RESEND_API_KEY=re_tu_api_key
RESEND_FROM_EMAIL=noreply@tudominio.com
```

### 3. Configurar Supabase

1. Crear proyecto en [supabase.com](https://supabase.com)
2. Ejecutar las migraciones en el SQL Editor de Supabase:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_seed_disciplinas.sql`
3. Crear usuario admin en **Authentication > Users > Invite user**

### 4. Configurar Resend

1. Crear cuenta en [resend.com](https://resend.com)
2. Verificar tu dominio o usar el dominio de prueba
3. Copiar la API key a `.env.local`

### 5. Ejecutar en desarrollo

```bash
npm run dev
```

Abrir [http://localhost:3000](http://localhost:3000)

## Despliegue en Vercel

1. Conectar el repositorio a Vercel
2. Agregar las variables de entorno en el dashboard de Vercel
3. Desplegar

## Colores de Marca

| Color | Hex | Uso |
|-------|-----|-----|
| Violeta | `#8B5CF6` | Principal, botones, acentos |
| Rosa | `#EC4899` | Secundario, estados, badges |
| Azul | `#3B82F6` | Información, links |
| Negro/Gris Oscuro | `#1F2937` | Textos, sidebar |

## Disciplinas Predefinidas

Ballet Clásico, Danza Contemporánea, Jazz, Hip Hop, Salsa, Bachata, Tango, Flamenco, Danza Árabe, Acrobacia, Yoga, Pilates, Ritmos Latinos, Danza Folklórica, Tap, Lírica, Danza Urbana

## Estructura del Proyecto

```
src/
├── app/
│   ├── (dashboard)/          # Páginas protegidas
│   │   ├── page.tsx          # Dashboard principal
│   │   ├── mensual/          # Vista mensual con tabla
│   │   └── alumnos/          # Gestión de alumnos
│   ├── api/                  # API Routes
│   │   ├── alumnos/
│   │   ├── disciplinas/
│   │   ├── registros/
│   │   ├── recibos/
│   │   └── copy-month/
│   └── login/                # Página de login
├── components/
│   ├── layout/               # Sidebar, Header
│   ├── alumnos/              # Formulario de alumnos
│   └── registros/            # Tabla mensual, selector de mes
├── lib/
│   ├── supabase/             # Cliente Supabase (client/server)
│   ├── pdf/                  # Generador de recibos PDF
│   └── email/                # Integración Resend
├── types/                    # Tipos TypeScript
└── constants/                # Disciplinas y meses
supabase/
└── migrations/               # SQL de esquema y seeds
```
