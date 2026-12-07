const app = require('./app.json').expo;
const productionBuild = process.env.APP_ENV === 'production' || process.env.EAS_BUILD_PROFILE === 'production';

module.exports = {
  ...app,
  extra: {
    ...app.extra,
    eas: {
      ...app.extra?.eas,
      projectId: '2be686c5-9fb3-46ab-a038-d57118841ac0',
    },
  },
  android: {
    ...app.android,
    package: 'com.teyatowers.app',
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
