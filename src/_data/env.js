// Netlify sets URL to the site's primary address (the *.netlify.app preview
// until the real domain is added on launch day).
export default {
  url: (process.env.URL || "").replace(/\/$/, ""),
  context: process.env.CONTEXT || "local",
  buildDate: new Date().toISOString(),
};
