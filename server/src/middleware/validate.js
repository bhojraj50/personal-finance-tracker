import { HttpError } from '../utils/HttpError.js';

// validate({ body: schema }) checks the input and puts the clean values on req.valid.
export const validate = (schemas) => (req, res, next) => {
  req.valid = {};
  for (const [part, schema] of Object.entries(schemas)) {
    const result = schema.safeParse(req[part] ?? {});
    if (!result.success) {
      const fields = {};
      for (const issue of result.error.issues) fields[issue.path[0] ?? part] ??= issue.message;
      throw new HttpError(400, Object.values(fields)[0], fields);
    }
    req.valid[part] = result.data;
  }
  next();
};
