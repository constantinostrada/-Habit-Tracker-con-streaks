/**
 * DOMAIN LAYER — Custom Exception
 *
 * Base class for all exceptions that originate inside the domain layer.
 * Upper layers catch this type to distinguish domain violations from
 * unexpected technical errors.
 *
 * Imports: nothing (primitive only).
 */

export class DomainException extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DomainException';

    // Maintain proper prototype chain in transpiled ES5 output.
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
