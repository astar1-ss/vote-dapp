import { ethers } from 'hardhat'

async function main() {
  console.log('🚀 Deploying VoteRegistry contract...')

  const [deployer] = await ethers.getSigners()
  console.log('📝 Deploying with account:', deployer.address)

  const balance = await ethers.provider.getBalance(deployer.address)
  console.log('💰 Account balance:', ethers.formatEther(balance), 'ETH')

  // Deploy VoteRegistry
  const VoteRegistry = await ethers.getContractFactory('VoteRegistry')
  const voteRegistry = await VoteRegistry.deploy()
  await voteRegistry.waitForDeployment()

  const contractAddress = await voteRegistry.getAddress()
  console.log('✅ VoteRegistry deployed to:', contractAddress)
  console.log('👤 Admin address:', deployer.address)

  // Save deployment info
  console.log('\n📋 Add this to your .env file:')
  console.log(`VITE_CONTRACT_ADDRESS=${contractAddress}`)

  console.log('\n✨ Deployment complete!')
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error('❌ Deployment failed:', error)
    process.exit(1)
  })
