export const notFound = (req, res) => res.status(404).json({ message: 'Not found' });

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  // Our own errors, and body-parser's 4xx errors such as malformed JSON, are safe to show.
  const status = error.status >= 400 && error.status < 500 ? error.status : 500;
  if (status === 500) console.error(error);
  const message =
    status === 500 ? 'Something went wrong. Please try again.' : error.type ? 'The request could not be read' : error.message;
  res.status(status).json({ message, fields: error.fields });
}
