// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title PredictionMarket
 * @notice Community-driven prediction market for project success
 * @dev Users stake tokens to vote YES or NO on project outcomes
 */
contract PredictionMarket is ReentrancyGuard, Pausable, Ownable {
    /// @notice Minimum stake amount for voting
    uint256 public constant MIN_STAKE = 0.01 ether;

    /// @notice Maximum stake amount for voting
    uint256 public constant MAX_STAKE = 100 ether;

    /// @notice Voting duration (30 days)
    uint256 public constant VOTING_DURATION = 30 days;

    /// @notice Vote options
    enum VoteOption {
        YES,
        NO
    }

    /// @notice Vote information for each project
    struct Vote {
        uint256 projectId;
        uint256 yesVotes;
        uint256 noVotes;
        uint256 totalStaked;
        uint256 startTime;
        uint256 endTime;
        bool isActive;
        bool isResolved;
        VoteOption outcome;
    }

    /// @notice User vote information
    struct UserVote {
        VoteOption option;
        uint256 amount;
        bool claimed;
    }

    /// @notice Mapping from project ID to vote info
    mapping(uint256 => Vote) public votes;

    /// @notice Mapping from project ID to user address to user vote
    mapping(uint256 => mapping(address => UserVote)) public userVotes;

    /// @notice Address of the main TrustLaunch contract
    address public trustLaunchContract;

    // Events
    event VoteOpened(uint256 indexed projectId, uint256 startTime, uint256 endTime);
    event VoteCast(uint256 indexed projectId, address indexed voter, VoteOption option, uint256 amount);
    event VoteClosed(uint256 indexed projectId, VoteOption outcome, uint256 yesVotes, uint256 noVotes);
    event RewardClaimed(uint256 indexed projectId, address indexed user, uint256 amount);

    // Errors
    error VoteAlreadyActive();
    error VoteNotActive();
    error VoteAlreadyResolved();
    error VoteNotEnded();
    error InvalidStakeAmount();
    error AlreadyVoted();
    error NoRewardToClaim();
    error TransferFailed();
    error Unauthorized();

    /// @notice Restrict function to TrustLaunch contract only
    modifier onlyTrustLaunch() {
        if (msg.sender != trustLaunchContract) revert Unauthorized();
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
     * @notice Open a new vote for a project
     * @param projectId Unique project identifier
     */
    function openVote(uint256 projectId) external whenNotPaused onlyTrustLaunch {
        if (votes[projectId].isActive) revert VoteAlreadyActive();

        uint256 endTime = block.timestamp + VOTING_DURATION;

        votes[projectId] = Vote({
            projectId: projectId,
            yesVotes: 0,
            noVotes: 0,
            totalStaked: 0,
            startTime: block.timestamp,
            endTime: endTime,
            isActive: true,
            isResolved: false,
            outcome: VoteOption.YES
        });

        emit VoteOpened(projectId, block.timestamp, endTime);
    }

    /**
     * @notice Cast a vote on a project
     * @param projectId Project identifier
     * @param option Vote option (YES or NO)
     */
    function castVote(uint256 projectId, VoteOption option) external payable nonReentrant whenNotPaused {
        Vote storage vote = votes[projectId];

        if (!vote.isActive) revert VoteNotActive();
        if (block.timestamp > vote.endTime) revert VoteNotActive();
        if (msg.value < MIN_STAKE || msg.value > MAX_STAKE) revert InvalidStakeAmount();
        if (userVotes[projectId][msg.sender].amount > 0) revert AlreadyVoted();

        // Record user vote
        userVotes[projectId][msg.sender] = UserVote({
            option: option,
            amount: msg.value,
            claimed: false
        });

        // Update vote totals
        if (option == VoteOption.YES) {
            vote.yesVotes += msg.value;
        } else {
            vote.noVotes += msg.value;
        }
        vote.totalStaked += msg.value;

        emit VoteCast(projectId, msg.sender, option, msg.value);
    }

    /**
     * @notice Close voting and determine outcome
     * @param projectId Project identifier
     * @param finalOutcome The actual outcome (YES if successful, NO if failed)
     */
    function closeVote(uint256 projectId, VoteOption finalOutcome) external onlyTrustLaunch {
        Vote storage vote = votes[projectId];

        if (!vote.isActive) revert VoteNotActive();
        if (vote.isResolved) revert VoteAlreadyResolved();
        if (block.timestamp < vote.endTime) revert VoteNotEnded();

        vote.isActive = false;
        vote.isResolved = true;
        vote.outcome = finalOutcome;

        emit VoteClosed(projectId, finalOutcome, vote.yesVotes, vote.noVotes);
    }

    /**
     * @notice Claim rewards if voted correctly
     * @param projectId Project identifier
     */
    function claimReward(uint256 projectId) external nonReentrant {
        Vote storage vote = votes[projectId];
        UserVote storage userVote = userVotes[projectId][msg.sender];

        if (!vote.isResolved) revert VoteNotEnded();
        if (userVote.amount == 0 || userVote.claimed) revert NoRewardToClaim();

        // Check if user voted correctly
        bool votedCorrectly = userVote.option == vote.outcome;
        if (!votedCorrectly) {
            userVote.claimed = true;
            return; // No reward for incorrect vote
        }

        // Calculate reward
        uint256 winningPool = vote.outcome == VoteOption.YES ? vote.yesVotes : vote.noVotes;
        uint256 losingPool = vote.outcome == VoteOption.YES ? vote.noVotes : vote.yesVotes;

        // Reward = original stake + proportional share of losing pool
        uint256 reward = userVote.amount;
        if (winningPool > 0) {
            reward += (userVote.amount * losingPool) / winningPool;
        }

        userVote.claimed = true;

        (bool success, ) = msg.sender.call{value: reward}("");
        if (!success) revert TransferFailed();

        emit RewardClaimed(projectId, msg.sender, reward);
    }

    /**
     * @notice Get confidence score (percentage YES votes)
     * @param projectId Project identifier
     * @return Confidence score (0-100)
     */
    function getConfidenceScore(uint256 projectId) external view returns (uint256) {
        Vote storage vote = votes[projectId];

        if (vote.totalStaked == 0) return 50; // Default to 50% if no votes

        return (vote.yesVotes * 100) / vote.totalStaked;
    }

    /**
     * @notice Get vote information for a project
     * @param projectId Project identifier
     * @return Vote struct
     */
    function getVote(uint256 projectId) external view returns (Vote memory) {
        return votes[projectId];
    }

    /**
     * @notice Get user's vote for a project
     * @param projectId Project identifier
     * @param user User address
     * @return UserVote struct
     */
    function getUserVote(uint256 projectId, address user) external view returns (UserVote memory) {
        return userVotes[projectId][user];
    }

    /**
     * @notice Update TrustLaunch contract address
     * @param _trustLaunchContract New contract address
     */
    function setTrustLaunchContract(address _trustLaunchContract) external onlyOwner {
        trustLaunchContract = _trustLaunchContract;
    }

    /**
     * @notice Pause contract operations
     */
    function pause() external onlyOwner {
        _pause();
    }

    /**
     * @notice Unpause contract operations
     */
    function unpause() external onlyOwner {
        _unpause();
    }

    /**
     * @notice Fallback function to receive BNB
     */
    receive() external payable {}
}
