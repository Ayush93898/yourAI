import proxy from "express-http-proxy";

export const proxyWithHeader = (serviceURL, options = {}) => {
  return proxy(serviceURL, {
    ...options,
    proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
      // srcReq = Gateway ki original request

      if (srcReq.user) {
        proxyReqOpts.headers["x-user-id"] =
          srcReq.user.userId;
      }

      return proxyReqOpts;
    },
  });
};