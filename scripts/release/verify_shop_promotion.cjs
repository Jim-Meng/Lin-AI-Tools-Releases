const assert = require('node:assert/strict');

function verifyShopPromotion(promotion) {
  assert.equal(promotion?.shopUrl, 'https://wzyp.cn/shop/linxi', 'Shop URL differs from the approved value.');
  assert.equal(promotion?.shopGroupNumber, '547602750', 'QQ group number differs from the approved value.');
}

if (require.main === module) {
  try {
    verifyShopPromotion(require('../../src/components/shopPromotion.json'));
    console.log('Verified the official shop URL and QQ group number.');
  } catch (error) {
    console.error(`::error::Release blocked by shop promotion check. ${error.message}`);
    process.exitCode = 1;
  }
}

module.exports = { verifyShopPromotion };
