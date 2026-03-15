const hre = require('hardhat');
const fs = require('fs');
const path = require('path');

async function main() {
  console.log('🚀 Starting TrustLaunch deployment to BNB Chain...\n');

  const [deployer] = await hre.ethers.getSigners();
  console.log('📝 Deploying contracts with account:', deployer.address);
  
  console.log('💰 Account balance:', hre.ethers.formatEther(await hre.ethers.provider.getBalance(deployer.address)), 'BNB\n');

  // Deploy CollateralVault (needs TrustLaunch address, will update later)
  console.log('📦 Deploying CollateralVault...');
  const tempAddress = deployer.address; // Temporary address
  const CollateralVault = await hre.ethers.getContractFactory('CollateralVault');
  const collateralVault = await CollateralVault.deploy(tempAddress);
  await collateralVault.waitForDeployment();
  const collateralVaultAddress = await collateralVault.getAddress();
  console.log('✅ CollateralVault deployed to:', collateralVaultAddress);

  // Deploy PredictionMarket (needs TrustLaunch address, will update later)
  console.log('\n📦 Deploying PredictionMarket...');
  const PredictionMarket = await hre.ethers.getContractFactory('PredictionMarket');
  const predictionMarket = await PredictionMarket.deploy(tempAddress);
  await predictionMarket.waitForDeployment();
  const predictionMarketAddress = await predictionMarket.getAddress();
  console.log('✅ PredictionMarket deployed to:', predictionMarketAddress);

  // Deploy MilestoneOracle (needs TrustLaunch address, will update later)
  console.log('\n📦 Deploying MilestoneOracle...');
  const MilestoneOracle = await hre.ethers.getContractFactory('MilestoneOracle');
  const milestoneOracle = await MilestoneOracle.deploy(tempAddress);
  await milestoneOracle.waitForDeployment();
  const milestoneOracleAddress = await milestoneOracle.getAddress();
  console.log('✅ MilestoneOracle deployed to:', milestoneOracleAddress);

  // Deploy TrustLaunch with all contract addresses
  console.log('\n📦 Deploying TrustLaunch (Main Contract)...');
  const TrustLaunch = await hre.ethers.getContractFactory('TrustLaunch');
  const trustLaunch = await TrustLaunch.deploy(
    collateralVaultAddress,
    predictionMarketAddress,
    milestoneOracleAddress
  );
  await trustLaunch.waitForDeployment();
  const trustLaunchAddress = await trustLaunch.getAddress();
  console.log('✅ TrustLaunch deployed to:', trustLaunchAddress);

  // Update TrustLaunch address in other contracts
  console.log('\n🔄 Updating contract references...');
  
  console.log('  - Updating CollateralVault...');
  await collateralVault.setTrustLaunchContract(trustLaunchAddress);
  
  console.log('  - Updating PredictionMarket...');
  await predictionMarket.setTrustLaunchContract(trustLaunchAddress);
  
  console.log('  - Updating MilestoneOracle...');
  await milestoneOracle.setTrustLaunchContract(trustLaunchAddress);
  
  console.log('✅ All contract references updated!\n');

  // Add initial oracles to MilestoneOracle
  console.log('👥 Adding initial oracles...');
  await milestoneOracle.addOracle(deployer.address);
  console.log('✅ Added deployer as oracle:', deployer.address);

  // Save deployment addresses
  const deploymentInfo = {
    network: hre.network.name,
    deployer: deployer.address,
    timestamp: new Date().toISOString(),
    contracts: {
      TrustLaunch: trustLaunchAddress,
      CollateralVault: collateralVaultAddress,
      PredictionMarket: predictionMarketAddress,
      MilestoneOracle: milestoneOracleAddress,
    },
  };

  const deploymentsDir = path.join(__dirname, '../deployments');
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir);
  }

  const fileName = `${hre.network.name}_${Date.now()}.json`;
  const filePath = path.join(deploymentsDir, fileName);
  fs.writeFileSync(filePath, JSON.stringify(deploymentInfo, null, 2));

  console.log('\n📄 Deployment info saved to:', filePath);

  // ─── Auto-update .env ────────────────────────────────────────────────────
  const envPath = path.join(__dirname, '../.env');
  let envContent = fs.existsSync(envPath) ? fs.readFileSync(envPath, 'utf8') : '';

  const setEnvVar = (content, key, value) => {
    const regex = new RegExp(`^${key}=.*$`, 'm');
    if (regex.test(content)) {
      return content.replace(regex, `${key}=${value}`);
    }
    return content + `\n${key}=${value}`;
  };

  envContent = setEnvVar(envContent, 'VITE_TRUSTLAUNCH_ADDRESS', trustLaunchAddress);
  envContent = setEnvVar(envContent, 'VITE_COLLATERAL_VAULT_ADDRESS', collateralVaultAddress);
  envContent = setEnvVar(envContent, 'VITE_PREDICTION_MARKET_ADDRESS', predictionMarketAddress);
  envContent = setEnvVar(envContent, 'VITE_MILESTONE_ORACLE_ADDRESS', milestoneOracleAddress);

  fs.writeFileSync(envPath, envContent);
  console.log('\n✅ .env updated automatically with contract addresses!');
  // ─────────────────────────────────────────────────────────────────────────

  console.log('\n✨ Deployment Summary:');
  console.log('═══════════════════════════════════════════════════════════');
  console.log('📍 Network:', hre.network.name);
  console.log('🏗️  TrustLaunch:       ', trustLaunchAddress);
  console.log('🔒 CollateralVault:   ', collateralVaultAddress);
  console.log('🎯 PredictionMarket:  ', predictionMarketAddress);
  console.log('✅ MilestoneOracle:   ', milestoneOracleAddress);
  console.log('═══════════════════════════════════════════════════════════');

  console.log('\n🎉 Deployment complete! .env updated automatically.');
  console.log('   Restart your dev server (npm run dev) and the app is live on-chain!\n');

  // Optional: Verify on BSCScan
  if (hre.network.name !== 'hardhat' && hre.network.name !== 'localhost') {
    console.log('⏳ Waiting 60 seconds before verification...');
    await new Promise((resolve) => setTimeout(resolve, 60000));

    console.log('\n🔍 Verifying contracts on BSCScan...');

    try {
      console.log('  - Verifying CollateralVault...');
      await hre.run('verify:verify', {
        address: collateralVaultAddress,
        constructorArguments: [tempAddress],
      });

      console.log('  - Verifying PredictionMarket...');
      await hre.run('verify:verify', {
        address: predictionMarketAddress,
        constructorArguments: [tempAddress],
      });

      console.log('  - Verifying MilestoneOracle...');
      await hre.run('verify:verify', {
        address: milestoneOracleAddress,
        constructorArguments: [tempAddress],
      });

      console.log('  - Verifying TrustLaunch...');
      await hre.run('verify:verify', {
        address: trustLaunchAddress,
        constructorArguments: [collateralVaultAddress, predictionMarketAddress, milestoneOracleAddress],
      });

      console.log('\n✅ All contracts verified on BSCScan!');
    } catch (error) {
      console.log('\n⚠️  Verification failed:', error.message);
      console.log('You can verify manually later using:');
      console.log(`npx hardhat verify --network ${hre.network.name} <CONTRACT_ADDRESS> <CONSTRUCTOR_ARGS>`);
    }
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('\n❌ Deployment failed:', error);
    process.exit(1);
  });
