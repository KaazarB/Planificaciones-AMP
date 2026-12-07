// Protección anti-adware para el build de producción (GitHub Pages).
// Con esta política el navegador solo ejecuta: el código de la app (mismo sitio), los <script> en línea
// que figuran en la lista por hash, y el módulo data: del guard de compatibilidad del plugin legacy.
// Un anuncio o un script de otro dominio queda bloqueado. Va como <meta>, porque GitHub Pages
// no permite cabeceras HTTP propias.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Plugin } from 'vite';

const SUPABASE = 'https://wmvwvkiaabomaamsxlxv.supabase.co';
const YOUTUBE_SIN_COOKIES = 'https://www.youtube-nocookie.com';

// Lo único que la página puede cargar de fuera del mismo sitio. Agregar un servicio es una decisión: va aquí.
const FUENTES: [directiva: string, valor: string][] = [
  ['default-src', "'none'"],
  // «data:» lo necesita el guard de compatibilidad del plugin legacy. Un anuncio llega por https y queda
  // bloqueado; un script data: solo lo podría poner quien ya inyecta HTML en la página, y React escapa el texto.
  ['script-src', "'self' data:"],
  // Ionic y React escriben estilos en línea
  ['style-src', "'self' 'unsafe-inline'"],
  ['img-src', "'self' data: blob:"],
  ['font-src', "'self'"],
  ['connect-src', `'self' ${SUPABASE}`],
  ['frame-src', YOUTUBE_SIN_COOKIES],
  ['manifest-src', "'self'"],
  ['worker-src', "'none'"],
  ['base-uri', "'self'"],
  ['form-action', "'self'"],
  ['object-src', "'none'"],
];

// Hash de un <script> en línea, en el formato de CSP ('sha256-…')
export function hashDeScript(contenido: string): string {
  return `'sha256-${createHash('sha256').update(contenido, 'utf8').digest('base64')}'`;
}

// Hashes de los <script> en línea del HTML. Los que traen src se controlan por dominio, no por hash.
export function hashesDeScripts(html: string): string[] {
  const hashes = new Set<string>();
  for (const coincidencia of Array.from(html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi))) {
    const [, atributos, contenido] = coincidencia;
    if (/\ssrc\s*=/i.test(atributos) || !contenido.trim()) continue;
    hashes.add(hashDeScript(contenido));
  }
  return Array.from(hashes);
}

// Política completa para este HTML
export function politicaPara(html: string): string {
  const hashes = hashesDeScripts(html);
  return FUENTES.map(([directiva, valor]) =>
    directiva === 'script-src' ? `${directiva} ${valor} ${hashes.join(' ')}` : `${directiva} ${valor}`,
  ).join('; ');
}

// Inserta la <meta> con la política justo al abrir <head>
export function insertarCsp(html: string): string {
  if (!/<head>/i.test(html)) throw new Error('politica-csp: el index.html no tiene <head>.');
  const meta = `<meta http-equiv="Content-Security-Policy" content="${politicaPara(html)}" />`;
  return html.replace(/<head>/i, (cabeza) => `${cabeza}\n    ${meta}`);
}

export function protegerConCsp(): Plugin {
  return {
    name: 'proteger-con-csp',
    apply: 'build',
    // Al final del build el HTML ya está escrito con todos sus scripts (incluidos los del plugin legacy),
    // así los hashes salen del contenido final.
    writeBundle(opciones) {
      const carpeta = opciones.dir;
      if (!carpeta) throw new Error('politica-csp: el build no tiene carpeta de salida.');
      const archivo = join(carpeta, 'index.html');
      const html = readFileSync(archivo, 'utf8');
      if (html.includes('http-equiv="Content-Security-Policy"')) return;
      writeFileSync(archivo, insertarCsp(html), 'utf8');
    },
  };
}
