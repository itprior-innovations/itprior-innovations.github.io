export default {
  fetch(request) {
    const u = new URL(request.url);
    const target = "https://itprior-smoky-scroll.itprior-innovations.workers.dev/menu" + (u.pathname === "/" ? "" : u.pathname) + u.search;
    return Response.redirect(target, 301);
  }
};
