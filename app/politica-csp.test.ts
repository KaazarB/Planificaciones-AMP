import { expect, test } from 'vitest';

import { hashDeScript, hashesDeScripts, insertarCsp, politicaPara } from './politica-csp';

test('el hash sha256 coincide con el valor de referencia', () => {
  expect(hashDeScript('abc')).toBe("'sha256-ungWv48Bz+pBQUDeXa4iI7ADYaOWF3qctBD/YfIAFa0='");
});

test('solo los <script> en línea con contenido entran en la lista de hashes', () => {
  const html = '<head><script src="/a.js"></script><script data-src="/x">abc</script><script>  </script></head>';
  expect(hashesDeScripts(html)).toEqual([hashDeScript('abc')]);
});

test('la política no permite scripts de terceros, eval ni objetos', () => {
  const politica = politicaPara('<head><script>abc</script></head>');
  expect(politica).toContain("default-src 'none'");
  expect(politica).toContain(`script-src 'self' data: ${hashDeScript('abc')}`);
  expect(politica).toContain("object-src 'none'");
  expect(politica).not.toContain('unsafe-eval');
  expect(politica).not.toContain('*');
});

test('la meta con la política queda justo al abrir <head>', () => {
  const salida = insertarCsp('<html><head><title>x</title></head><body></body></html>');
  expect(salida).toMatch(/<head>\n {4}<meta http-equiv="Content-Security-Policy" content="default-src 'none';/);
});
