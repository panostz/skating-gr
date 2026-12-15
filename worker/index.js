// Tiny Worker in front of the static site: sends skating.gr (no www) to https://www.skating.gr.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.hostname === 'skating.gr') {
      url.hostname = 'www.skating.gr';
      return Response.redirect(url.toString(), 301);
    }
    return env.ASSETS.fetch(request);
  },
};
