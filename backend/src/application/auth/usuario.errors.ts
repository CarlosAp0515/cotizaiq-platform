/**
 * Errores de aplicación del flujo de autenticación.
 *
 * Son errores de negocio puros (sin dependencia de NestJS). La capa de
 * presentación los traduce a los códigos HTTP del contrato (409, 401).
 */

export class EmailYaRegistradoError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'EmailYaRegistradoError';
  }
}

export class CredencialesInvalidasError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CredencialesInvalidasError';
  }
}
