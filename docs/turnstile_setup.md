# Configuración de Turnstile y contraseñas

## Cloudflare Turnstile

1. Crea un widget de Turnstile y permite los dominios donde se ejecutará la aplicación, como `origenvivo.vercel.app` y los dominios de desarrollo que uses.
2. Configura la clave pública del widget como `VITE_TURNSTILE_SITE_KEY` en `.env.local` para desarrollo y en las variables de entorno de Vercel para producción y preview.
3. En Supabase, abre la configuración de autenticación y activa CAPTCHA usando Cloudflare Turnstile. Guarda ahí la clave secreta de Turnstile.
4. Vuelve a desplegar la aplicación en Vercel después de agregar la variable pública.

La clave secreta solo se configura en Supabase. No la agregues a `VITE_*`, al código del cliente ni al repositorio. La clave pública del sitio sí es visible en el navegador.

## Política de contraseñas

El formulario exige al menos 10 caracteres, una mayúscula, una minúscula, un número y un símbolo. Configura los mismos requisitos en la política de contraseñas de Supabase Auth para que también se apliquen en el servidor y no solo en el formulario.
