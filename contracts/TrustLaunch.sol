// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

interface ICollateralVault {
    function lockCollateral(uint256 projectId, address founder, uint256 targetRaise) external payable;
    function releaseToFounder(uint256 projectId) external;
    function distributeToInvestors(uint256 projectId, address[] calldata investors, uint256[] calldata amounts) external;
}

interface IPredictionMarket {
    function openVote(uint256 projectId) external;
    function closeVote(uint256 projectId, uint8 finalOutcome) external;
    function getConfidenceScore(uint256 projectId) external view returns (uint256);
}

interface IMilestoneOracle {
    function createMilestone(uint256 projectId, string calldata description, uint256 unlockPercentage, uint256 targetDate) external;
    function getMilestone(uint256 projectId, uint256 milestoneId) external view returns (
        uint256, uint256, string memory, uint256, uint256, uint8, string memory, uint256, uint256, uint256, uint256
    );
}

interface IKYCRegistry {
    function meetsLevel(address subject, uint8 minLevel) external view returns (bool);
    function getLevel(address subject) external view returns (uint8);
}

interface IFounderCreditScore {
    function recordMilestone(address founder, bool onTime, bool missed) external;
    function recordProjectOutcome(
        address founder,
        bool    success,
        uint256 raised,
        uint256 collateral,
        bool    slashed,
        uint256 numInvestors,
        uint256 satisfiedCount
    ) external;
    function recordPredictionResult(address founder, bool won) external;
    function updateKYCLevel(address founder, uint8 level) external;
    function getScore(address founder) external view returns (uint256);
}

/**
 * @title TrustLaunch
 * @notice Main contract for rug-pull-proof token launchpad
 * @dev Orchestrates project creation, investments, milestone-based fund releases
 */
contract TrustLaunch is ReentrancyGuard, Pausable, Ownable {
    /// @notice Minimum investment amount
    uint256 public constant MIN_INVESTMENT = 0.1 ether;

    /// @notice Maximum investment amount
    uint256 public constant MAX_INVESTMENT = 1000 ether;

    /// @notice Platform fee percentage (2%)
    uint256 public constant PLATFORM_FEE = 2;

    /// @notice Project status
    enum ProjectStatus {
        ACTIVE,
        FUNDED,
        COMPLETED,
        FAILED,
        CANCELLED
    }

    /// @notice Project information
    struct Project {
        uint256 id;
        address founder;
        string name;
        string category;
        uint256 targetRaise;
        uint256 raisedAmount;
        uint256 createdAt;
        uint256 deadline;
        uint256 collateralAmount;
        ProjectStatus status;
        uint256 milestoneCount;
        uint256 completedMilestones;
        uint256 releasedFunds;
    }

    /// @notice Investment information
    struct Investment {
        address investor;
        uint256 amount;
        uint256 investedAt;
        bool refunded;
    }

    /// @notice Counter for project IDs
    uint256 public projectCounter;

    /// @notice Mapping from project ID to project info
    mapping(uint256 => Project) public projects;

    /// @notice Mapping from project ID to investor address to investment amount
    mapping(uint256 => mapping(address => uint256)) public investments;

    /// @notice Mapping from project ID to array of investor addresses
    mapping(uint256 => address[]) public projectInvestors;

    /// @notice Total platform fees collected
    uint256 public platformFeesCollected;

    /// @notice External contracts
    ICollateralVault public collateralVault;
    IPredictionMarket public predictionMarket;
    IMilestoneOracle public milestoneOracle;
    IKYCRegistry public kycRegistry;
    IFounderCreditScore public founderCreditScore;

    /// @notice Minimum KYC level required to create a project (2 = BasicID)
    uint8 public minKYCLevel = 2;

    // Events
    event ProjectCreated(uint256 indexed projectId, address indexed founder, string name, uint256 targetRaise);
    event InvestmentMade(uint256 indexed projectId, address indexed investor, uint256 amount);
    event MilestoneCompleted(uint256 indexed projectId, uint256 milestoneId, uint256 fundsReleased);
    event ProjectCompleted(uint256 indexed projectId);
    event ProjectFailed(uint256 indexed projectId);
    event RefundIssued(uint256 indexed projectId, address indexed investor, uint256 amount);
    event PlatformFeeWithdrawn(address indexed owner, uint256 amount);
    event MinKYCLevelUpdated(uint8 oldLevel, uint8 newLevel);

    // Errors
    error KYCLevelInsufficient();
    error InvalidTargetRaise();
    error InvalidDeadline();
    error InsufficientCollateral();
    error InvalidInvestmentAmount();
    error ProjectNotActive();
    error ProjectAlreadyFunded();
    error DeadlinePassed();
    error NotFounder();
    error NoInvestment();
    error AlreadyRefunded();
    error TransferFailed();
    error InvalidMilestoneCount();

    /**
     * @notice Initialize the contract with external contract addresses
     * @param _collateralVault      Address of CollateralVault contract
     * @param _predictionMarket     Address of PredictionMarket contract
     * @param _milestoneOracle      Address of MilestoneOracle contract
     * @param _kycRegistry          Address of KYCRegistry contract
     * @param _founderCreditScore   Address of FounderCreditScore contract
     */
    constructor(
        address _collateralVault,
        address _predictionMarket,
        address _milestoneOracle,
        address _kycRegistry,
        address _founderCreditScore
    ) {
        collateralVault    = ICollateralVault(_collateralVault);
        predictionMarket   = IPredictionMarket(_predictionMarket);
        milestoneOracle    = IMilestoneOracle(_milestoneOracle);
        kycRegistry        = IKYCRegistry(_kycRegistry);
        founderCreditScore = IFounderCreditScore(_founderCreditScore);
    }

    /**
     * @notice Owner can update the minimum KYC level required to launch a project
     */
    function setMinKYCLevel(uint8 level) external onlyOwner {
        require(level <= 4, "Invalid KYC level");
        emit MinKYCLevelUpdated(minKYCLevel, level);
        minKYCLevel = level;
    }

    /**
     * @notice Create a new project with locked collateral
     * @param name Project name
     * @param category Project category
     * @param targetRaise Fundraising target
     * @param duration Fundraising duration in days
     * @param milestoneDescriptions Array of milestone descriptions
     * @param unlockPercentages Array of unlock percentages per milestone
     * @param targetDates Array of target dates per milestone
     */
    function createProject(
        string calldata name,
        string calldata category,
        uint256 targetRaise,
        uint256 duration,
        string[] calldata milestoneDescriptions,
        uint256[] calldata unlockPercentages,
        uint256[] calldata targetDates
    ) external payable nonReentrant whenNotPaused {
        if (targetRaise == 0) revert InvalidTargetRaise();
        if (duration == 0) revert InvalidDeadline();
        if (milestoneDescriptions.length == 0) revert InvalidMilestoneCount();

        // Enforce KYC requirement
        if (!kycRegistry.meetsLevel(msg.sender, minKYCLevel)) revert KYCLevelInsufficient();
        if (milestoneDescriptions.length != unlockPercentages.length || 
            milestoneDescriptions.length != targetDates.length) revert InvalidMilestoneCount();

        // Verify total unlock percentage equals 100%
        uint256 totalPercentage = 0;
        for (uint256 i = 0; i < unlockPercentages.length; i++) {
            totalPercentage += unlockPercentages[i];
        }
        if (totalPercentage != 100) revert InvalidMilestoneCount();

        // Calculate required collateral (20% of target)
        uint256 requiredCollateral = (targetRaise * 20) / 100;
        if (msg.value < requiredCollateral) revert InsufficientCollateral();

        uint256 projectId = projectCounter++;
        uint256 deadline = block.timestamp + (duration * 1 days);

        // Create project
        projects[projectId] = Project({
            id: projectId,
            founder: msg.sender,
            name: name,
            category: category,
            targetRaise: targetRaise,
            raisedAmount: 0,
            createdAt: block.timestamp,
            deadline: deadline,
            collateralAmount: msg.value,
            status: ProjectStatus.ACTIVE,
            milestoneCount: milestoneDescriptions.length,
            completedMilestones: 0,
            releasedFunds: 0
        });

        // Lock collateral
        collateralVault.lockCollateral{value: msg.value}(projectId, msg.sender, targetRaise);

        // Create milestones
        for (uint256 i = 0; i < milestoneDescriptions.length; i++) {
            milestoneOracle.createMilestone(
                projectId,
                milestoneDescriptions[i],
                unlockPercentages[i],
                targetDates[i]
            );
        }

        // Open prediction market
        predictionMarket.openVote(projectId);

        emit ProjectCreated(projectId, msg.sender, name, targetRaise);
    }

    /**
     * @notice Invest in a project
     * @param projectId Project identifier
     */
    function invest(uint256 projectId) external payable nonReentrant whenNotPaused {
        Project storage project = projects[projectId];

        if (project.status != ProjectStatus.ACTIVE) revert ProjectNotActive();
        if (block.timestamp > project.deadline) revert DeadlinePassed();
        if (msg.value < MIN_INVESTMENT || msg.value > MAX_INVESTMENT) revert InvalidInvestmentAmount();

        // Record investment
        if (investments[projectId][msg.sender] == 0) {
            projectInvestors[projectId].push(msg.sender);
        }
        investments[projectId][msg.sender] += msg.value;
        project.raisedAmount += msg.value;

        // Check if target reached
        if (project.raisedAmount >= project.targetRaise) {
            project.status = ProjectStatus.FUNDED;
        }

        emit InvestmentMade(projectId, msg.sender, msg.value);
    }

    /**
     * @notice Release funds when milestone is approved
     * @param projectId Project identifier
     * @param milestoneId Milestone identifier
     */
    function releaseFunds(uint256 projectId, uint256 milestoneId) external nonReentrant {
        Project storage project = projects[projectId];

        if (msg.sender != project.founder) revert NotFounder();
        if (project.status != ProjectStatus.FUNDED && project.status != ProjectStatus.ACTIVE) {
            revert ProjectNotActive();
        }

        // Get milestone status from oracle
        (, , , uint256 unlockPercentage, , uint8 status, , , , , ) = milestoneOracle.getMilestone(projectId, milestoneId);

        // Status 2 = APPROVED
        if (status != 2) revert ProjectNotActive();

        // Calculate funds to release
        uint256 fundsToRelease = (project.raisedAmount * unlockPercentage) / 100;
        uint256 platformFee = (fundsToRelease * PLATFORM_FEE) / 100;
        uint256 founderAmount = fundsToRelease - platformFee;

        project.releasedFunds += fundsToRelease;
        project.completedMilestones++;
        platformFeesCollected += platformFee;

        // Transfer funds to founder
        (bool success, ) = project.founder.call{value: founderAmount}("");
        if (!success) revert TransferFailed();

        emit MilestoneCompleted(projectId, milestoneId, founderAmount);

        // Update founder credit score — milestone completed on time heuristic
        bool onTime = true; // oracle already validated; treat as on-time
        founderCreditScore.recordMilestone(project.founder, onTime, false);

        // Check if all milestones completed
        if (project.completedMilestones == project.milestoneCount) {
            project.status = ProjectStatus.COMPLETED;
            collateralVault.releaseToFounder(projectId);

            // Full project success — record outcome in credit system
            founderCreditScore.recordProjectOutcome(
                project.founder,
                true,
                project.raisedAmount,
                project.collateralAmount,
                false,
                projectInvestors[projectId].length,
                projectInvestors[projectId].length // treat all as satisfied on full completion
            );

            emit ProjectCompleted(projectId);
        }
    }

    /**
     * @notice Trigger refund if project fails
     * @param projectId Project identifier
     */
    function triggerRefund(uint256 projectId) external nonReentrant {
        Project storage project = projects[projectId];

        // Project can be marked as failed if deadline passed without reaching target
        // or if milestones are repeatedly rejected
        bool deadlineFailed = block.timestamp > project.deadline && project.raisedAmount < project.targetRaise;

        if (!deadlineFailed) revert ProjectNotActive();

        project.status = ProjectStatus.FAILED;

        // Refund all investors
        address[] memory investors = projectInvestors[projectId];
        uint256[] memory amounts = new uint256[](investors.length);

        for (uint256 i = 0; i < investors.length; i++) {
            uint256 amount = investments[projectId][investors[i]];
            if (amount > 0) {
                amounts[i] = amount;
                investments[projectId][investors[i]] = 0; // zero out before transfer prevents re-entry
                
                (bool success, ) = investors[i].call{value: amount}("");
                if (!success) revert TransferFailed();
                
                emit RefundIssued(projectId, investors[i], amount);
            }
        }

        // Distribute collateral to investors as compensation
        collateralVault.distributeToInvestors(projectId, investors, amounts);

        // Record failed project outcome — collateral was slashed
        founderCreditScore.recordProjectOutcome(
            project.founder,
            false,
            project.raisedAmount,
            project.collateralAmount,
            true,
            investors.length,
            0 // no satisfied investors on failure
        );

        emit ProjectFailed(projectId);
    }

    /**
     * @notice Get project information
     * @param projectId Project identifier
     * @return Project struct
     */
    function getProject(uint256 projectId) external view returns (Project memory) {
        return projects[projectId];
    }

    /**
     * @notice Get investor's investment in a project
     * @param projectId Project identifier
     * @param investor Investor address
     * @return Investment amount
     */
    function getInvestment(uint256 projectId, address investor) external view returns (uint256) {
        return investments[projectId][investor];
    }

    /**
     * @notice Get all investors for a project
     * @param projectId Project identifier
     * @return Array of investor addresses
     */
    function getProjectInvestors(uint256 projectId) external view returns (address[] memory) {
        return projectInvestors[projectId];
    }

    /**
     * @notice Withdraw platform fees
     */
    function withdrawPlatformFees() external onlyOwner {
        uint256 amount = platformFeesCollected;
        platformFeesCollected = 0;

        (bool success, ) = owner().call{value: amount}("");
        if (!success) revert TransferFailed();

        emit PlatformFeeWithdrawn(owner(), amount);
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
