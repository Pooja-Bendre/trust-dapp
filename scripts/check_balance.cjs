const hre = require('hardhat');
async function main() {
  
  const { ethers } = hre;
  const [d] = await ethers.getSigners();
  const b = await ethers.provider.getBalance(d.address);
  console.log('Wallet:', d.address);
  console.log('Balance:', ethers.formatEther(b), 'tBNB');
  const tl = new ethers.Contract(
    '0xd66d3180d28426370A77ca8EEED8667B07707FAf',
    ['function projectCounter() view returns(uint256)'],
    d
  );
  console.log('Current projectCounter:', String(await tl.projectCounter()));
}
main().catch(console.error);
