import xss from "xss";

const xssOptions = {
  whiteList: {},          // ⛔ منع كل الـ HTML tags
  stripIgnoreTag: true,   // 🗑️ حذف الـ tags بدل escape
  stripIgnoreTagBody: ["script"], // ← إضافة دي
};

const sanitizeValue = (value) => {
  if (typeof value === "string") {
    return xss(value.trim(), xssOptions);
  }
  
  if (typeof value === "object" && value !== null) {
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, sanitizeValue(v)])
    );
  }
  
  return value;
};

const sanitize = (req, res, next) => {
  if (req.body) req.body = sanitizeValue(req.body);
  if (req.query) req.query = sanitizeValue(req.query);
  if (req.params) req.params = sanitizeValue(req.params);
  next();
};

export default sanitize;