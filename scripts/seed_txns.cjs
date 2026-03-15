/**
 * seed_txns.cjs
 * ─────────────────────────────────────────────────────────────────────────────
 * Sends real on-chain transactions to ALL four TrustLaunch contracts so that
 * each contract shows ≥ 2 successful transactions on BscScan Testnet.
 *
 * Run:  npx hardhat run scripts/seed_txns.cjs --network bscTestnet
 *
 * Required wallet balance: ~0.5 tBNB (use faucet at https://testnet.bnbchain.org/faucet-smart)
 * ─────────────────────────────────────────────────────────────────────────────
 
 */

const hre = require('hardhat');

// ── Contract addresses from your last deployment ──────────────────────────────
const ADDRESSES = {
  TrustLaunch:     '0xd66d3180d28426370A77ca8EEED8667B07707FAf',
  CollateralVault: '0xBBA1f50d10226Ef0d55D4ac8C7AeA480079eFDB8',
  PredictionMarket:'0x2fA21aa53Fc0Bfc124bbc5D2728E0c46336548A8',
  MilestoneOracle: '0xa6148B0e16adaB92824600e3a009Af329A156b83',
};

// ── Minimal ABIs (only the functions we call) ─────────────────────────────────
const TRUSTLAUNCH_ABI = [
  'function createProject(string name, string category, uint256 targetRaise, uint256 duration, string[] milestoneDescriptions, uint256[] unlockPercentages, uint256[] targetDates) external payable',
  'function invest(uint256 projectId) external payable',
  'function projectCounter() external view returns (uint256)',
];

const PREDICTION_ABI = [
  'function castVote(uint256 projectId, uint8 option) external payable',
  'function votes(uint256 projectId) external view returns (uint256,uint256,uint256,uint256,uint256,uint256,bool,bool,uint8)',
];

const ORACLE_ABI = [
  'function addOracle(address oracle) external',
  'function removeOracle(address oracle) external',
  'function oracles(address) external view returns (address,bool,uint256,uint256)',
];

const VAULT_ABI = [
  'function setTrustLaunchContract(address _trustLaunchContract) external',
  'function trustLaunchContract() external view returns (address)',
];

// ── Helpers ───────────────────────────────────────────────────────────────────
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitTx(txPromise, label) {
  process.stdout.write(`  ⏳ ${label} ...`);
  const tx = await txPromise;
  const receipt = await tx.wait();
  console.log(` ✅  hash: ${receipt.hash}`);
  return receipt;
}

// ── Main ──────────────────────────────────────────────────────────────────────
async function main() {
  const [deployer] = await hre.ethers.getSigners();
  const { ethers } = hre;

  const balance = await ethers.provider.getBalance(deployer.address);
  console.log('\n🔑 Wallet:', deployer.address);
  console.log('💰 Balance:', ethers.formatEther(balance), 'tBNB');

  if (balance < ethers.parseEther('0.12')) {
    console.error('\n❌ Balance too low!  Need at least 0.12 tBNB.');
    console.error('   Get free testnet BNB at: https://testnet.bnbchain.org/faucet-smart');
    process.exit(1);
  }

  // Attach to contracts
  const trustLaunch     = new ethers.Contract(ADDRESSES.TrustLaunch,     TRUSTLAUNCH_ABI, deployer);
  const predictionMarket= new ethers.Contract(ADDRESSES.PredictionMarket, PREDICTION_ABI,  deployer);
  const milestoneOracle = new ethers.Contract(ADDRESSES.MilestoneOracle,  ORACLE_ABI,      deployer);
  const collateralVault = new ethers.Contract(ADDRESSES.CollateralVault,  VAULT_ABI,       deployer);

  // ── Step 1: TrustLaunch — createProject × 2 ────────────────────────────────
  // Each call also internally calls CollateralVault.lockCollateral
  // and MilestoneOracle.createMilestone (visible as internal txns on BscScan).
  console.log('\n─────────────────────────────────────────────────────────');
  console.log('📋 STEP 1 — TrustLaunch: createProject (×2)');
  console.log('   (also generates internal txns on CollateralVault & MilestoneOracle)');
  console.log('─────────────────────────────────────────────────────────');

  const now           = Math.floor(Date.now() / 1000);
  const thirtyDays    = now + 30 * 24 * 3600;
  const sixtyDays     = now + 60 * 24 * 3600;
  const TARGET_RAISE  = ethers.parseEther('0.1');            // 0.1 tBNB (keep cost low)
  const COLLATERAL    = ethers.parseEther('0.02');           // 20% of 0.1

  // Project A
  await waitTx(
    trustLaunch.createProject(
      'TrustLaunch Demo Alpha',
      'DeFi',
      TARGET_RAISE,
      30,                                             // 30-day campaign
      ['MVP Build', 'Beta Launch'],
      [50, 50],
      [thirtyDays, sixtyDays],
      { value: COLLATERAL }
    ),
    'createProject → "TrustLaunch Demo Alpha"'
  );
  await sleep(3000); // wait for BSC to index

  // Project B
  await waitTx(
    trustLaunch.createProject(
      'TrustLaunch Demo Beta',
      'Web3',
      TARGET_RAISE,
      30,
      ['Smart Contract Audit', 'Mainnet Launch'],
      [40, 60],
      [thirtyDays, sixtyDays],
      { value: COLLATERAL }
    ),
    'createProject → "TrustLaunch Demo Beta"'
  );
  await sleep(3000);

  // ── Step 2: Determine project IDs just created ─────────────────────────────
  const projectCounter = await trustLaunch.projectCounter();
  const firstProjectId = BigInt(projectCounter) - 2n;
  const secondProjectId = firstProjectId + 1n;
  console.log(`\n   Project IDs created: #${firstProjectId} and #${secondProjectId}`);

  // ── Step 3: PredictionMarket — castVote on both projects ───────────────────
  console.log('\n─────────────────────────────────────────────────────────');
  console.log('📋 STEP 3 — PredictionMarket: castVote (×2, direct external txns)');
  console.log('─────────────────────────────────────────────────────────');

  const STAKE = ethers.parseEther('0.01'); // 0.01 tBNB minimum stake

  await waitTx(
    predictionMarket.castVote(firstProjectId, 0, { value: STAKE }),  // 0 = YES
    `castVote YES on project #${firstProjectId}`
  );
  await sleep(3000);

  await waitTx(
    predictionMarket.castVote(secondProjectId, 0, { value: STAKE }), // 0 = YES
    `castVote YES on project #${secondProjectId}`
  );
  await sleep(3000);

  // ── Step 4: MilestoneOracle — addOracle / removeOracle (direct owner txns) ─
  console.log('\n─────────────────────────────────────────────────────────');
  console.log('📋 STEP 4 — MilestoneOracle: addOracle / removeOracle (direct external txns)');
  console.log('─────────────────────────────────────────────────────────');

  // Remove deployer (may already be added from deploy script — this is a safe no-op if not)
  await waitTx(
    milestoneOracle.removeOracle(deployer.address),
    'removeOracle (deployer)'
  );
  await sleep(3000);

  // Re-add deployer as oracle
  await waitTx(
    milestoneOracle.addOracle(deployer.address),
    'addOracle (deployer)'
  );
  await sleep(3000);

  // ── Step 5: CollateralVault — setTrustLaunchContract (idempotent owner txn) ─
  console.log('\n─────────────────────────────────────────────────────────');
  console.log('📋 STEP 5 — CollateralVault: setTrustLaunchContract (direct owner txn)');
  console.log('─────────────────────────────────────────────────────────');

  await waitTx(
    collateralVault.setTrustLaunchContract(ADDRESSES.TrustLaunch),
    'setTrustLaunchContract (no-change, just generates a txn)'
  );
  await sleep(3000);

  // ── Summary ────────────────────────────────────────────────────────────────
  const finalBalance = await ethers.provider.getBalance(deployer.address);
  console.log('\n═══════════════════════════════════════════════════════════');
  console.log('✅  ALL TRANSACTIONS SENT SUCCESSFULLY');
  console.log('═══════════════════════════════════════════════════════════');
  console.log('\n📊 Verify on BscScan Testnet (check "Transactions" tab):');
  console.log(`   TrustLaunch     → https://testnet.bscscan.com/address/${ADDRESSES.TrustLaunch}#transactions`);
  console.log(`   CollateralVault → https://testnet.bscscan.com/address/${ADDRESSES.CollateralVault}#transactions`);
  console.log(`   PredictionMarket→ https://testnet.bscscan.com/address/${ADDRESSES.PredictionMarket}#transactions`);
  console.log(`   MilestoneOracle → https://testnet.bscscan.com/address/${ADDRESSES.MilestoneOracle}#transactions`);
  console.log('\n💰 Remaining balance:', ethers.formatEther(finalBalance), 'tBNB');
  console.log('\n📝 Paste these BscScan links in the hackathon form (Smart Contract URL field):');
  console.log(`   https://testnet.bscscan.com/address/${ADDRESSES.TrustLaunch},`);
  console.log(`   https://testnet.bscscan.com/address/${ADDRESSES.CollateralVault},`);
  console.log(`   https://testnet.bscscan.com/address/${ADDRESSES.PredictionMarket},`);
  console.log(`   https://testnet.bscscan.com/address/${ADDRESSES.MilestoneOracle}`);
}

main().catch((err) => {
  console.error('\n❌ Error:', err.message || err);
  process.exit(1);
});
