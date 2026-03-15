// SPDX-License-Identifier: MIT

pragma solidity ^0.8.19;

import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/security/Pausable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title CollateralVault
 * @notice Manages founder collateral for investor protection
 * @dev Collateral is locked when project is created and released upon milestone completion
 */
contract CollateralVault is ReentrancyGuard, Pausable, Ownable {
    /// @notice Minimum collateral percentage (20% of target raise)
    uint256 public constant MIN_COLLATERAL_PERCENTAGE = 20;

    /// @notice Collateral information for each project
    struct Collateral {
        address founder;
        uint256 amount;
        uint256 lockedAt;
        uint256 targetRaise;
        bool isLocked;
        bool isReleased;
    }

    /// @notice Mapping from project ID to collateral info
    mapping(uint256 => Collateral) public collaterals;

    /// @notice Address of the main TrustLaunch contract
    address public trustLaunchContract;

    // Events
    event CollateralLocked(uint256 indexed projectId, address indexed founder, uint256 amount);
    event CollateralReleased(uint256 indexed projectId, address indexed founder, uint256 amount);
    event CollateralDistributed(uint256 indexed projectId, uint256 amount, uint256 investorCount);

    // Errors
    error InsufficientCollateral();
    error CollateralAlreadyLocked();
    error CollateralNotLocked();
    error CollateralAlreadyReleased();
    error Unauthorized();
    error TransferFailed();
    error InvalidAmount();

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
     * @notice Lock collateral for a new project
     * @param projectId Unique project identifier
     * @param founder Address of the project founder
     * @param targetRaise Target fundraising amount
     */
    function lockCollateral(
        uint256 projectId,
        address founder,
        uint256 targetRaise
    ) external payable whenNotPaused onlyTrustLaunch {
        if (collaterals[projectId].isLocked) revert CollateralAlreadyLocked();

        uint256 requiredCollateral = (targetRaise * MIN_COLLATERAL_PERCENTAGE) / 100;
        if (msg.value < requiredCollateral) revert InsufficientCollateral();

        collaterals[projectId] = Collateral({
            founder: founder,
            amount: msg.value,
            lockedAt: block.timestamp,
            targetRaise: targetRaise,
            isLocked: true,
            isReleased: false
        });

        emit CollateralLocked(projectId, founder, msg.value);
    }

    /**
     * @notice Release collateral to founder upon successful project completion
     * @param projectId Project identifier
     */
    function releaseToFounder(uint256 projectId) external nonReentrant onlyTrustLaunch {
        Collateral storage collateral = collaterals[projectId];

        if (!collateral.isLocked) revert CollateralNotLocked();
        if (collateral.isReleased) revert CollateralAlreadyReleased();

        collateral.isReleased = true;
        uint256 amount = collateral.amount;

        (bool success, ) = collateral.founder.call{value: amount}("");
        if (!success) revert TransferFailed();

        emit CollateralReleased(projectId, collateral.founder, amount);
    }

    /**
     * @notice Distribute collateral to investors if project fails
     * @param projectId Project identifier
     * @param investors Array of investor addresses
     * @param amounts Array of refund amounts
     */
    function distributeToInvestors(
        uint256 projectId,
        address[] calldata investors,
        uint256[] calldata amounts
    ) external nonReentrant onlyTrustLaunch {
        Collateral storage collateral = collaterals[projectId];

        if (!collateral.isLocked) revert CollateralNotLocked();
        if (collateral.isReleased) revert CollateralAlreadyReleased();
        if (investors.length != amounts.length) revert InvalidAmount();

        collateral.isReleased = true;
        uint256 totalDistributed = 0;

        for (uint256 i = 0; i < investors.length; i++) {
            if (amounts[i] > 0) {
                totalDistributed += amounts[i];
                (bool success, ) = investors[i].call{value: amounts[i]}("");
                if (!success) revert TransferFailed();
            }
        }

        emit CollateralDistributed(projectId, totalDistributed, investors.length);
    }

    /**
     * @notice Get collateral information for a project
     * @param projectId Project identifier
     * @return Collateral struct
     */
    function getCollateral(uint256 projectId) external view returns (Collateral memory) {
        return collaterals[projectId];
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
