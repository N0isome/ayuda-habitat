# Política de seguridad

## Datos sensibles

No deben almacenarse en este repositorio:

- usuarios o contraseñas corporativas;
- tokens;
- llaves privadas;
- certificados de firma;
- keystores;
- archivos de configuración locales;
- información personal de colaboradores.

## Reporte de vulnerabilidades

Este es un proyecto corporativo privado.

Las vulnerabilidades deben reportarse por el canal interno autorizado y no mediante issues públicos.

## Consideraciones del WebView

- Solo se sirven assets locales mediante `WebViewAssetLoader`.
- La navegación externa se abre fuera del WebView.
- Los hosts externos se validan mediante una lista permitida.
- Los errores SSL se rechazan.
- El acceso a archivos y contenido está deshabilitado.
- No deben incorporarse credenciales dentro de HTML, JavaScript o JSON.