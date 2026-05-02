/**
 * APPLICATION LAYER — Custom Exception
 *
 * Thrown when a use case encounters a recoverable error that is not
 * a domain invariant violation (e.g. "resource not found").
 *
 * Imports: nothing.
 */

export class ApplicationException extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ApplicationException';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class NotFoundException extends ApplicationException {
  constructor(resource: string, id: string) {
    super(`${resource} with id "${id}" was not found.`);
    this.name = 'NotFoundException';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class ForbiddenException extends ApplicationException {
  constructor(message = 'You are not allowed to perform this action.') {
    super(message);
    this.name = 'ForbiddenException';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

export class ConflictException extends ApplicationException {
  constructor(message: string) {
    super(message);
    this.name = 'ConflictException';
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
