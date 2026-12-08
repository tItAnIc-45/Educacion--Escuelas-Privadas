// Dirección del sitio público del colegio.
// La intranet publicada vive en «/intranet-app/», un nivel dentro del sitio,
// así que basta con subir una carpeta. En desarrollo se puede fijar
// VITE_SITE_URL en un archivo .env; si no, se intenta usar la página desde la
// que se llegó y, como último recurso, la vista del sitio que expone el
// servidor de Vite en «/sitio/».
function resolveSiteHome(): string {
  const override = import.meta.env.VITE_SITE_URL;
  if (typeof override === 'string' && override.trim() !== '') return override.trim();

  if (import.meta.env.BASE_URL !== '/') {
    return new URL('..', `${window.location.origin}${import.meta.env.BASE_URL}`).href;
  }

  const referrer = document.referrer;
  if (referrer) {
    try {
      const url = new URL(referrer);
      // Solo se reutiliza un sitio HTTP(S) distinto; abrir file:// desde una
      // página web está bloqueado por el navegador.
      const isWeb = url.protocol === 'http:' || url.protocol === 'https:';
      if (isWeb && url.origin !== window.location.origin) return url.href;
    } catch {
      // Referencia inválida: se ignora.
    }
  }

  return '/sitio/';
}

export const SITE_HOME_URL = resolveSiteHome();
