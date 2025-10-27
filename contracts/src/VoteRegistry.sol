// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title VoteRegistry - Simple on-chain voting for a single election.
/// @notice Admin registers voters and candidates. Each registered voter can cast exactly one vote.
contract VoteRegistry {
    struct Candidate {
        uint256 id;
        string name;
        uint256 voteCount;
    }

    address public immutable admin;
    uint256 public electionStart;
    uint256 public electionEnd;

    mapping(uint256 => Candidate) private _candidates;
    uint256 private _candidateCount;

    mapping(address => bool) public isVoter;
    mapping(address => bool) public hasVoted;

    event CandidateAdded(uint256 indexed id, string name);
    event VoterRegistered(address indexed voter);
    event VoteCast(address indexed voter, uint256 indexed candidateId);
    event ElectionWindowUpdated(uint256 startTimestamp, uint256 endTimestamp);

    error NotAdmin();
    error InvalidWindow();
    error UnknownCandidate(uint256 candidateId);
    error NotRegistered();
    error AlreadyVoted();
    error ElectionClosed();
    error ElectionNotOpened();

    modifier onlyAdmin() {
        if (msg.sender != admin) revert NotAdmin();
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    /// @notice Configure the voting window. Both timestamps can be zero for "always open".
    function setElectionWindow(uint256 startTimestamp, uint256 endTimestamp) external onlyAdmin {
        if (endTimestamp != 0 && endTimestamp <= startTimestamp && startTimestamp != 0) {
            revert InvalidWindow();
        }
        electionStart = startTimestamp;
        electionEnd = endTimestamp;
        emit ElectionWindowUpdated(startTimestamp, endTimestamp);
    }

    /// @notice Admin adds a candidate.
    function addCandidate(string calldata name) external onlyAdmin returns (uint256) {
        require(bytes(name).length > 0, "Name required");
        uint256 candidateId = ++_candidateCount;
        _candidates[candidateId] = Candidate({id: candidateId, name: name, voteCount: 0});
        emit CandidateAdded(candidateId, name);
        return candidateId;
    }

    /// @notice Admin registers a voter wallet address.
    function registerVoter(address voter) external onlyAdmin {
        require(voter != address(0), "Invalid address");
        if (!isVoter[voter]) {
            isVoter[voter] = true;
            emit VoterRegistered(voter);
        }
    }

    /// @notice Cast a vote for a candidate.
    function vote(uint256 candidateId) external {
        if (!isVoter[msg.sender]) revert NotRegistered();
        if (hasVoted[msg.sender]) revert AlreadyVoted();
        Candidate storage candidate = _candidates[candidateId];
        if (candidate.id == 0) revert UnknownCandidate(candidateId);

        if (electionStart != 0 && block.timestamp < electionStart) revert ElectionNotOpened();
        if (electionEnd != 0 && block.timestamp > electionEnd) revert ElectionClosed();

        hasVoted[msg.sender] = true;
        candidate.voteCount += 1;

        emit VoteCast(msg.sender, candidateId);
    }

    function getCandidate(uint256 candidateId) external view returns (Candidate memory) {
        Candidate memory info = _candidates[candidateId];
        if (info.id == 0) revert UnknownCandidate(candidateId);
        return info;
    }

    function candidateCount() external view returns (uint256) {
        return _candidateCount;
    }
}
