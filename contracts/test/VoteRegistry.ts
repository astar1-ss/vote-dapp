import { expect } from 'chai'
import { ethers } from 'hardhat'
import { loadFixture, time } from '@nomicfoundation/hardhat-network-helpers'
import type { HardhatEthersSigner } from '@nomicfoundation/hardhat-ethers/signers'
import { VoteRegistry__factory } from '../typechain-types'
import type { VoteRegistry } from '../typechain-types'

const ZERO_ADDRESS = '0x0000000000000000000000000000000000000000'

describe('VoteRegistry', () => {
  async function deployFixture(): Promise<{
    contract: VoteRegistry
    admin: HardhatEthersSigner
    voter1: HardhatEthersSigner
    voter2: HardhatEthersSigner
  }> {
    const signers = await ethers.getSigners()
    if (signers.length < 3) {
      throw new Error('Hardhat network must expose at least three signers for tests')
    }
    const [admin, voter1, voter2] = signers as [HardhatEthersSigner, HardhatEthersSigner, HardhatEthersSigner]
    const factory = new VoteRegistry__factory(admin)
    const contract = await factory.deploy()
    await contract.waitForDeployment()

    return { contract, admin, voter1, voter2 }
  }

  it('sets deployer as admin', async () => {
    const { contract, admin } = await loadFixture(deployFixture)
    expect(await contract.admin()).to.equal(admin.address)
  })

  it('allows admin to add candidates and voters, voters can vote once', async () => {
    const { contract, admin, voter1, voter2 } = await loadFixture(deployFixture)

    await expect(contract.connect(admin).addCandidate('Alice')).to.emit(contract, 'CandidateAdded')
    await expect(contract.connect(admin).addCandidate('Bob')).to.emit(contract, 'CandidateAdded')

    await expect(contract.connect(admin).registerVoter(voter1.address)).to.emit(contract, 'VoterRegistered')
    await expect(contract.connect(admin).registerVoter(voter2.address)).to.emit(contract, 'VoterRegistered')

    await expect(contract.connect(voter1).vote(1)).to.emit(contract, 'VoteCast').withArgs(voter1.address, 1)
    await expect(contract.connect(voter2).vote(2)).to.emit(contract, 'VoteCast').withArgs(voter2.address, 2)

    const candidate1 = await contract.getCandidate(1)
    const candidate2 = await contract.getCandidate(2)

    expect(candidate1.voteCount).to.equal(1n)
    expect(candidate2.voteCount).to.equal(1n)
  })

  it('prevents duplicate voting and unregistered users', async () => {
    const { contract, admin, voter1, voter2 } = await loadFixture(deployFixture)
    await contract.connect(admin).addCandidate('Alice')
    await contract.connect(admin).registerVoter(voter1.address)

    await contract.connect(voter1).vote(1)
    await expect(contract.connect(voter1).vote(1)).to.be.revertedWithCustomError(contract, 'AlreadyVoted')
    await expect(contract.connect(voter2).vote(1)).to.be.revertedWithCustomError(contract, 'NotRegistered')
  })

  it('enforces election window', async () => {
    const { contract, admin, voter1, voter2 } = await loadFixture(deployFixture)
    await contract.connect(admin).addCandidate('Alice')
    await contract.connect(admin).registerVoter(voter1.address)
    await contract.connect(admin).registerVoter(voter2.address)

    const now = await time.latest()
    await contract.connect(admin).setElectionWindow(now + 100, now + 200)

    await expect(contract.connect(voter1).vote(1)).to.be.revertedWithCustomError(contract, 'ElectionNotOpened')

    await time.increaseTo(now + 150)
    await expect(contract.connect(voter1).vote(1)).to.emit(contract, 'VoteCast')

    await time.increaseTo(now + 250)
    await expect(contract.connect(voter2).vote(1)).to.be.revertedWithCustomError(contract, 'ElectionClosed')
  })

  it('rejects zero address voters and unknown candidates', async () => {
    const { contract, admin, voter1 } = await loadFixture(deployFixture)
    await contract.connect(admin).addCandidate('Alice')
    await expect(contract.connect(admin).registerVoter(ZERO_ADDRESS)).to.be.revertedWith('Invalid address')
    await contract.connect(admin).registerVoter(voter1.address)
    await expect(contract.connect(voter1).vote(99)).to.be.revertedWithCustomError(contract, 'UnknownCandidate')
  })
})
