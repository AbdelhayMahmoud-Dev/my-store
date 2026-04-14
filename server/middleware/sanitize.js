import xss from "xss";

// ─── Recursive Sanitization ────────────────────
const sanitizeValue = (value) => {
  if (typeof value === "string") {
    return xss(value.trim());
  }
  
  if (typeof value === "object" && value !== null) {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, sanitizeValue(v)])
    );
  }
  
  return value;
};

// ─── Sanitize Middleware ───────────────────────
const sanitize = (req, res, next) => {
  if (req.body) req.body = sanitizeValue(req.body);
  if (req.query) req.query = sanitizeValue(req.query);
  if (req.params) req.params = sanitizeValue(req.params);
  next();
};

export default sanitize;