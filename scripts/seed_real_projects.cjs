/**
 * seed_real_projects.cjs
 * Creates 4 real on-chain projects for ChainHealth, NovaDeFi, MetaEdu, AgriToken
 * Run: npx hardhat run scripts/seed_real_projects.cjs --network bscTestnet
 *
 * Cost: ~0.10 tBNB total (4 × 0.02 collateral + gas)
 */
const hre = require('hardhat');


const TRUSTLAUNCH = '0xd66d3180d28426370A77ca8EEED8667B07707FAf';

const TRUSTLAUNCH_ABI = [
  `function createProject(
    string calldata name,
    string calldata category,
    uint256 targetRaise,
    uint256 duration,
    string[] calldata milestoneDescriptions,
    uint256[] calldata unlockPercentages,
    uint256[] calldata targetDates
  ) external payable`,
  'function projectCounter() external view returns (uint256)',
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitTx(txPromise, label) {
  process.stdout.write(`  ⏳ ${label} ...`);
  const tx = await txPromise;
  const receipt = await tx.wait();
  console.log(` ✅  hash: ${receipt.hash}`);
  return receipt;
}

async function main() {
  const { ethers } = hre;
  const [deployer] = await ethers.getSigners();
  const balance = await ethers.provider.getBalance(deployer.address);
  console.log('\n🔑 Wallet:', deployer.address);
  console.log('💰 Balance:', ethers.formatEther(balance), 'tBNB');

  if (balance < ethers.parseEther('0.12')) {
    console.error('❌ Need at least 0.12 tBNB. Get from: https://testnet.bnbchain.org/faucet-smart');
    process.exit(1);
  }

  const tl = new ethers.Contract(TRUSTLAUNCH, TRUSTLAUNCH_ABI, deployer);

  const now = Math.floor(Date.now() / 1000);
  const d30 = now + 30 * 24 * 3600;
  const d60 = now + 60 * 24 * 3600;
  const d90 = now + 90 * 24 * 3600;

  const TARGET = ethers.parseEther('0.1');   // 0.1 tBNB target (keep cost low)
  const COLLATERAL = ethers.parseEther('0.02'); // 20% collateral

  const counterBefore = await tl.projectCounter();
  console.log('\n📊 Current projectCounter:', String(counterBefore));
  console.log('   New projects will be IDs:', String(counterBefore), String(counterBefore + 1n), String(counterBefore + 2n), String(counterBefore + 3n));

  // ── Project 1: ChainHealth ───────────────────────────────────────────────
  console.log('\n── Creating ChainHealth (Healthcare)...');
  await waitTx(
    tl.createProject(
      'ChainHealth',
      'Healthcare',
      TARGET,
      60,
      ['Hospital Partnerships', 'Patient Onboarding', 'Data Marketplace'],
      [33, 33, 34],
      [d30, d60, d90],
      { value: COLLATERAL }
    ),
    'createProject → ChainHealth'
  );
  await sleep(4000);

  // ── Project 2: NovaDeFi ──────────────────────────────────────────────────
  console.log('\n── Creating NovaDeFi (DeFi)...');
  await waitTx(
    tl.createProject(
      'NovaDeFi',
      'DeFi',
      TARGET,
      60,
      ['Smart Contract Audit', 'AI Model Training', 'Mainnet Launch'],
      [25, 35, 40],
      [d30, d60, d90],
      { value: COLLATERAL }
    ),
    'createProject → NovaDeFi'
  );
  await sleep(4000);

  // ── Project 3: MetaEdu ───────────────────────────────────────────────────
  console.log('\n── Creating MetaEdu (Education)...');
  await waitTx(
    tl.createProject(
      'MetaEdu',
      'Education',
      TARGET,
      60,
      ['Platform Launch', '1000 Certified Students', 'Corporate Partnerships'],
      [40, 35, 25],
      [d30, d60, d90],
      { value: COLLATERAL }
    ),
    'createProject → MetaEdu'
  );
  await sleep(4000);

  // ── Project 4: AgriToken ─────────────────────────────────────────────────
  console.log('\n── Creating AgriToken (RealFi)...');
  await waitTx(
    tl.createProject(
      'AgriToken',
      'RealFi',
      TARGET,
      60,
      ['Farmer Onboarding', 'First Harvest Token', 'Credit Line'],
      [35, 35, 30],
      [d30, d60, d90],
      { value: COLLATERAL }
    ),
    'createProject → AgriToken'
  );
  await sleep(2000);

  const counterAfter = await tl.projectCounter();
  const firstNew = Number(counterBefore);

  console.log('\n═══════════════════════════════════════════════════════════');
  console.log('✅  ALL PROJECTS CREATED ON BSC TESTNET');
  console.log('═══════════════════════════════════════════════════════════');
  console.log(`\n   ChainHealth → onChainId: ${firstNew}`);
  console.log(`   NovaDeFi    → onChainId: ${firstNew + 1}`);
  console.log(`   MetaEdu     → onChainId: ${firstNew + 2}`);
  console.log(`   AgriToken   → onChainId: ${firstNew + 3}`);
  console.log('\n   View on BSCScan:');
  console.log(`   https://testnet.bscscan.com/address/${TRUSTLAUNCH}#transactions`);

  const finalBalance = await ethers.provider.getBalance(deployer.address);
  console.log('\n💰 Remaining balance:', ethers.formatEther(finalBalance), 'tBNB');
}

main().catch((err) => {
  console.error('\n❌ Error:', err.message || err);
  process.exit(1);
});
