export class AppError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

export function notFound(req, res) {
  res.status(404).json({ error: { message: 'Route not found' } });
}

export function errorHandler(err, req, res, _next) {
  let status = err.status || err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let fields = err.fields;

  if (err.name === 'ZodError') {
    status = 400;
    message = 'Validation failed';
    fields = Object.fromEntries(
      err.issues.map((issue) => [issue.path.join('.') || '_', issue.message])
    );
  } else if (err.name === 'CastError') {
    status = 404;
    message = 'Record not found';
  } else if (err.code === 11000) {
    status = 409;
    message = 'Duplicate value';
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Invalid JSON body';
  }

  if (status >= 500) {
    console.error(err);
    message = 'Internal server error';
    fields = undefined;
  }

  const error = fields ? { message, fields } : { message };
  res.status(status).json({ error });
}
