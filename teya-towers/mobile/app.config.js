const app = require('./app.json').expo;
const productionBuild = process.env.APP_ENV === 'production' || process.env.EAS_BUILD_PROFILE === 'production';

module.exports = {
  ...app,
  android: {
    ...app.android,
    // Local development may use the LAN HTTP backend; production must use HTTPS.
    usesCleartextTraffic: !productionBuild,
  },
  ios: {
    ...app.ios,
    infoPlist: {
      ...app.ios?.infoPlist,
      ...(productionBuild ? {} : { NSAppTransportSecurity: { NSAllowsArbitraryLoads: true } }),
    },
  },
};
