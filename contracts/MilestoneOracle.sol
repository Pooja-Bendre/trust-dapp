// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;


import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title MilestoneOracle
 * @notice Verifies milestone completion and triggers fund releases
 * @dev Founders submit proofs, oracles verify, and funds are released upon approval
 */
contract MilestoneOracle is ReentrancyGuard, Ownable {
    /// @notice Minimum number of oracle approvals required
    uint256 public constant MIN_APPROVALS = 2;

    /// @notice Milestone status
    enum MilestoneStatus {
        PENDING,
        SUBMITTED,
        APPROVED,
        REJECTED
    }

    /// @notice Milestone information
    struct Milestone {
        uint256 projectId;
        uint256 milestoneId;
        string description;
        uint256 unlockPercentage;
        uint256 targetDate;
        MilestoneStatus status;
        string proofURI;
        uint256 submittedAt;
        uint256 approvedAt;
        uint256 approvalCount;
        uint256 rejectionCount;
    }

    /// @notice Oracle information
    struct Oracle {
        address addr;
        bool isActive;
        uint256 approvedCount;
        uint256 rejectedCount;
    }

    /// @notice Mapping from project ID to milestone ID to milestone info
    mapping(uint256 => mapping(uint256 => Milestone)) public milestones;

    /// @notice Mapping from project ID to milestone count
    mapping(uint256 => uint256) public milestoneCounts;

    /// @notice Mapping of oracle addresses
    mapping(address => Oracle) public oracles;

    /// @notice List of active oracle addresses
    address[] public oracleList;

    /// @notice Mapping from project ID to milestone ID to oracle address to vote
    mapping(uint256 => mapping(uint256 => mapping(address => bool))) public oracleVotes;

    /// @notice Address of the main TrustLaunch contract
    address public trustLaunchContract;

    // Events
    event MilestoneCreated(uint256 indexed projectId, uint256 milestoneId, string description);
    event ProofSubmitted(uint256 indexed projectId, uint256 milestoneId, string proofURI);
    event MilestoneApproved(uint256 indexed projectId, uint256 milestoneId, address indexed oracle);
    event MilestoneRejected(uint256 indexed projectId, uint256 milestoneId, address indexed oracle);
    event MilestoneFinalized(uint256 indexed projectId, uint256 milestoneId, MilestoneStatus status);
    event OracleAdded(address indexed oracle);
    event OracleRemoved(address indexed oracle);

    // Errors
    error MilestoneNotFound();
    error MilestoneAlreadySubmitted();
    error MilestoneNotSubmitted();
    error MilestoneAlreadyFinalized();
    error OracleAlreadyVoted();
    error NotOracle();
    error Unauthorized();
    error InvalidPercentage();

    /// @notice Restrict function to TrustLaunch contract only
    modifier onlyTrustLaunch() {
        if (msg.sender != trustLaunchContract) revert Unauthorized();
        _;
    }

    /// @notice Restrict function to active oracles only
    modifier onlyOracle() {
        if (!oracles[msg.sender].isActive) revert NotOracle();
        _;
    }

    /**
     * @notice Initialize the contract
     * @param _trustLaunchContract Address of the main TrustLaunch contract
     */
    constructor(address _trustLaunchContract) {
        trustLaunchContract = _trustLaunchContract;
    }

    /**
     * @notice Create a new milestone for a project
     * @param projectId Project identifier
     * @param description Milestone description
     * @param unlockPercentage Percentage of funds to unlock
     * @param targetDate Target completion date
     */
    function createMilestone(
        uint256 projectId,
        string calldata description,
        uint256 unlockPercentage,
        uint256 targetDate
    ) external onlyTrustLaunch {
        if (unlockPercentage == 0 || unlockPercentage > 100) revert InvalidPercentage();

        uint256 milestoneId = milestoneCounts[projectId];
        milestoneCounts[projectId]++;

        milestones[projectId][milestoneId] = Milestone({
            projectId: projectId,
            milestoneId: milestoneId,
            description: description,
            unlockPercentage: unlockPercentage,
            targetDate: targetDate,
            status: MilestoneStatus.PENDING,
            proofURI: "",
            submittedAt: 0,
            approvedAt: 0,
            approvalCount: 0,
            rejectionCount: 0
        });

        emit MilestoneCreated(projectId, milestoneId, description);
    }

    /**
     * @notice Submit proof of milestone completion
     * @param projectId Project identifier
     * @param milestoneId Milestone identifier
     * @param proofURI URI to proof document (IPFS hash)
     */
    function submitProof(
        uint256 projectId,
        uint256 milestoneId,
        string calldata proofURI
    ) external onlyTrustLaunch {
        Milestone storage milestone = milestones[projectId][milestoneId];

        if (milestone.projectId == 0) revert MilestoneNotFound();
        if (milestone.status != MilestoneStatus.PENDING) revert MilestoneAlreadySubmitted();

        milestone.status = MilestoneStatus.SUBMITTED;
        milestone.proofURI = proofURI;
        milestone.submittedAt = block.timestamp;

        emit ProofSubmitted(projectId, milestoneId, proofURI);
    }

    /**
     * @notice Verify and approve a milestone
     * @param projectId Project identifier
     * @param milestoneId Milestone identifier
     */
    function verifyProof(uint256 projectId, uint256 milestoneId) external onlyOracle {
        Milestone storage milestone = milestones[projectId][milestoneId];

        if (milestone.status != MilestoneStatus.SUBMITTED) revert MilestoneNotSubmitted();
        if (oracleVotes[projectId][milestoneId][msg.sender]) revert OracleAlreadyVoted();

        oracleVotes[projectId][milestoneId][msg.sender] = true;
        milestone.approvalCount++;
        oracles[msg.sender].approvedCount++;

        emit MilestoneApproved(projectId, milestoneId, msg.sender);

        // Auto-finalize if enough approvals
        if (milestone.approvalCount >= MIN_APPROVALS) {
            milestone.status = MilestoneStatus.APPROVED;
            milestone.approvedAt = block.timestamp;
            emit MilestoneFinalized(projectId, milestoneId, MilestoneStatus.APPROVED);
        }
    }

    /**
     * @notice Reject a milestone proof
     * @param projectId Project identifier
     * @param milestoneId Milestone identifier
     */
    function rejectProof(uint256 projectId, uint256 milestoneId) external onlyOracle {
        Milestone storage milestone = milestones[projectId][milestoneId];

        if (milestone.status != MilestoneStatus.SUBMITTED) revert MilestoneNotSubmitted();
        if (oracleVotes[projectId][milestoneId][msg.sender]) revert OracleAlreadyVoted();

        oracleVotes[projectId][milestoneId][msg.sender] = true;
        milestone.rejectionCount++;
        oracles[msg.sender].rejectedCount++;

        emit MilestoneRejected(projectId, milestoneId, msg.sender);

        // Auto-finalize if enough rejections
        if (milestone.rejectionCount >= MIN_APPROVALS) {
            milestone.status = MilestoneStatus.REJECTED;
            emit MilestoneFinalized(projectId, milestoneId, MilestoneStatus.REJECTED);
        }
    }

    /**
     * @notice Get milestone information
     * @param projectId Project identifier
     * @param milestoneId Milestone identifier
     * @return Milestone struct
     */
    function getMilestone(uint256 projectId, uint256 milestoneId) external view returns (Milestone memory) {
        return milestones[projectId][milestoneId];
    }

    /**
     * @notice Get all milestones for a project
     * @param projectId Project identifier
     * @return Array of milestones
     */
    function getProjectMilestones(uint256 projectId) external view returns (Milestone[] memory) {
        uint256 count = milestoneCounts[projectId];
        Milestone[] memory projectMilestones = new Milestone[](count);

        for (uint256 i = 0; i < count; i++) {
            projectMilestones[i] = milestones[projectId][i];
        }

        return projectMilestones;
    }

    /**
     * @notice Add a new oracle
     * @param oracle Address of the oracle
     */
    function addOracle(address oracle) external onlyOwner {
        if (!oracles[oracle].isActive) {
            oracles[oracle] = Oracle({
                addr: oracle,
                isActive: true,
                approvedCount: 0,
                rejectedCount: 0
            });
            oracleList.push(oracle);
            emit OracleAdded(oracle);
        }
    }

    /**
     * @notice Remove an oracle
     * @param oracle Address of the oracle
     */
    function removeOracle(address oracle) external onlyOwner {
        oracles[oracle].isActive = false;
        emit OracleRemoved(oracle);
    }

    /**
     * @notice Get all active oracles
     * @return Array of oracle addresses
     */
    function getActiveOracles() external view returns (address[] memory) {
        uint256 activeCount = 0;
        for (uint256 i = 0; i < oracleList.length; i++) {
            if (oracles[oracleList[i]].isActive) {
                activeCount++;
            }
        }

        address[] memory activeOracles = new address[](activeCount);
        uint256 index = 0;
        for (uint256 i = 0; i < oracleList.length; i++) {
            if (oracles[oracleList[i]].isActive) {
                activeOracles[index] = oracleList[i];
                index++;
            }
        }

        return activeOracles;
    }

    /**
     * @notice Update TrustLaunch contract address
     * @param _trustLaunchContract New contract address
     */
    function setTrustLaunchContract(address _trustLaunchContract) external onlyOwner {
        trustLaunchContract = _trustLaunchContract;
    }
}
