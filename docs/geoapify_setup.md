# Configuración de Geoapify para ubicaciones

1. En Geoapify MyProjects, habilita **Geocoding API** y **Maps API** para el proyecto.
2. Usa una clave distinta de la que compartiste. Revoca la clave expuesta y crea una nueva.
3. Restringe la clave nueva a los dominios/orígenes de desarrollo y producción, y limita los servicios y cuotas que puede utilizar.
4. Define `VITE_GEOAPIFY_API_KEY` en el entorno donde se ejecuta Vite (por ejemplo, en un archivo `.env.local` que no se suba al repositorio):

   ```env
   VITE_GEOAPIFY_API_KEY=tu_clave_restringida
   ```

5. Ejecuta `docs/vendor_locations_migration.sql` en el SQL Editor de Supabase de un proyecto existente. En instalaciones nuevas, `docs/database_schema.sql` ya incluye las columnas y el trigger.

La clave de navegador se incorpora al cliente, por lo que las restricciones de dominio, servicios y cuotas son importantes. La dirección del local físico se muestra públicamente en el mapa únicamente después de que el vendedor sea aprobado. Los puestos ambulantes muestran solo su comunidad.
