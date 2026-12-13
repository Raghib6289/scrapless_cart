const AppConfig = require('../models/AppConfig');

async function getAppConfig() {
  let config = await AppConfig.findOne({ key: 'default' });
  if (!config) {
    const defaultThreshold = Number(process.env.NEAR_EXPIRY_THRESHOLD_DAYS) || 3;
    config = await AppConfig.create({
      key: 'default',
      nearExpiryThresholdDays: defaultThreshold
    });
  }
  return config;
}

module.exports = { getAppConfig };
