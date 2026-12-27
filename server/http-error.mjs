export class AccountError extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
  }
}
