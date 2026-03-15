// SPDX-License-Identifier: MIT

pragma solidity ^0.8.19;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

/**
 * @title FounderCreditScore
 * @notice On-chain credit scoring system for startup founders on TrustLaunch
 * @dev Calculates a 300-850 FICO-style credit score from verifiable on-chain history.
 *      Score is composited from five weighted dimensions:
 *        - Milestone Adherence   (30%) — tracked from MilestoneOracle
 *        - Collateral Integrity  (20%) — how much above minimum the founder locked
 *        - Investor Satisfaction (25%) — refund rate & successful project exits
 *        - KYC Level             (15%) — from KYCRegistry
 *        - Community Confidence  (10%) — prediction-market win rate
 *
 *      Credit Tiers (visible to investors):
 *        PLATINUM  750 – 850  — elite, top-tier founders
 *        GOLD      650 – 749  — strong track record
 *        SILVER    550 – 649  — developing history
 *        BRONZE    450 – 549  — new but verified
 *        UNRATED     0 – 449  — insufficient history or disqualified
 */
contract FounderCreditScore is Ownable, ReentrancyGuard {

    // ─────────────────────────────────────────────────────────────
    // Constants
    // ─────────────────────────────────────────────────────────────

    uint256 public constant BASE_SCORE        = 300;
    uint256 public constant MAX_SCORE         = 850;
    uint256 public constant SCORE_RANGE       = 550; // 850 - 300

    /// Dimension weights (must sum to 100)
    uint256 public constant W_MILESTONES      = 30;
    uint256 public constant W_COLLATERAL      = 20;
    uint256 public constant W_INVESTOR_SAT    = 25;
    uint256 public constant W_KYC             = 15;
    uint256 public constant W_COMMUNITY       = 10;

    /// Score decay per 180-day period of inactivity (in raw score points)
    uint256 public constant DECAY_RATE        = 15;
    uint256 public constant DECAY_PERIOD      = 180 days;

    // ─────────────────────────────────────────────────────────────
    // Enums
    // ─────────────────────────────────────────────────────────────

    enum CreditTier { UNRATED, BRONZE, SILVER, GOLD, PLATINUM }

    // ─────────────────────────────────────────────────────────────
    // Structs
    // ─────────────────────────────────────────────────────────────

    /**
     * @notice Raw on-chain data points used to compute the credit score
     */
    struct CreditData {
        // Milestone Adherence
        uint256 milestonesTotal;
        uint256 milestonesOnTime;
        uint256 milestonesLate;
        uint256 milestonesMissed;

        // Collateral Integrity
        uint256 totalRaised;          // cumulative BNB raised across all projects
        uint256 totalCollateral;      // cumulative collateral locked (must be ≥ 20% of raise)
        uint256 collateralSlashed;    // collateral forfeited due to failure

        // Investor Satisfaction
        uint256 projectsLaunched;
        uint256 projectsCompleted;    // all milestones hit, investors happy
        uint256 projectsFailed;       // rug-protected failure (investors refunded)
        uint256 totalInvestors;
        uint256 satisfiedInvestors;   // chose not to claim refund / rated positively

        // KYC Level (0-4, imported from KYCRegistry)
        uint8 kycLevel;

        // Community Confidence
        uint256 predictionMarketsTotal;
        uint256 predictionMarketsWon;  // market resolved in project's favor

        // Metadata
        uint256 firstProjectAt;       // unix timestamp — "credit age"
        uint256 lastActivityAt;       // unix timestamp — for decay calculation
        uint256 rawScore;             // cached computed score (recomputed on every update)
        bool exists;
    }

    // ─────────────────────────────────────────────────────────────
    // State
    // ─────────────────────────────────────────────────────────────

    /// @notice founder address → credit data
    mapping(address => CreditData) public creditData;

    /// @notice Addresses authorised to write credit events (TrustLaunch, Oracle)
    mapping(address => bool) public authorizedWriters;

    // ─────────────────────────────────────────────────────────────
    // Events
    // ─────────────────────────────────────────────────────────────

    event CreditScoreUpdated(address indexed founder, uint256 oldScore, uint256 newScore, CreditTier tier);
    event MilestoneRecorded(address indexed founder, bool onTime, uint256 newScore);
    event ProjectOutcomeRecorded(address indexed founder, bool success, uint256 newScore);
    event CollateralEventRecorded(address indexed founder, uint256 collateral, bool slashed);
    event KYCLevelUpdated(address indexed founder, uint8 kycLevel, uint256 newScore);
    event WriterAuthorized(address indexed writer, bool status);

    // ─────────────────────────────────────────────────────────────
    // Modifiers
    // ─────────────────────────────────────────────────────────────

    modifier onlyWriter() {
        require(authorizedWriters[msg.sender] || msg.sender == owner(), "Not an authorized writer");
        _;
    }

    // ─────────────────────────────────────────────────────────────
    // Admin
    // ─────────────────────────────────────────────────────────────

    function setWriter(address writer, bool status) external onlyOwner {
        authorizedWriters[writer] = status;
        emit WriterAuthorized(writer, status);
    }

    // ─────────────────────────────────────────────────────────────
    // Write Functions (called by TrustLaunch / MilestoneOracle)
    // ─────────────────────────────────────────────────────────────

    /**
     * @notice Called when a founder completes or misses a milestone
     * @param founder Founder address
     * @param onTime  true = completed on/before targetDate
     * @param missed  true = deadline passed with no completion (counts heavier)
     */
    function recordMilestone(address founder, bool onTime, bool missed) external onlyWriter {
        _ensureProfile(founder);
        CreditData storage d = creditData[founder];

        d.milestonesTotal += 1;
        if (missed) {
            d.milestonesMissed += 1;
        } else if (onTime) {
            d.milestonesOnTime += 1;
        } else {
            d.milestonesLate += 1;
        }

        _refreshScore(founder);
        emit MilestoneRecorded(founder, onTime, d.rawScore);
    }

    /**
     * @notice Called when a project exits (completed or failed)
     * @param founder           Founder address
     * @param success           Whether all milestones were achieved
     * @param raised            Total BNB raised in this project
     * @param collateral        Collateral locked by founder
     * @param slashed           Whether collateral was seized
     * @param numInvestors      Total investors
     * @param satisfiedCount    Investors who did NOT claim refund  
     */
    function recordProjectOutcome(
        address founder,
        bool    success,
        uint256 raised,
        uint256 collateral,
        bool    slashed,
        uint256 numInvestors,
        uint256 satisfiedCount
    ) external onlyWriter {
        _ensureProfile(founder);
        CreditData storage d = creditData[founder];

        d.projectsLaunched  += 1;
        d.totalRaised       += raised;
        d.totalCollateral   += collateral;
        d.totalInvestors    += numInvestors;
        d.satisfiedInvestors += satisfiedCount;

        if (success) {
            d.projectsCompleted += 1;
        } else {
            d.projectsFailed += 1;
            if (slashed) d.collateralSlashed += collateral;
        }

        _refreshScore(founder);
        emit ProjectOutcomeRecorded(founder, success, d.rawScore);
        emit CollateralEventRecorded(founder, collateral, slashed);
    }

    /**
     * @notice Called when a prediction market resolves for the founder's project
     */
    function recordPredictionResult(address founder, bool won) external onlyWriter {
        _ensureProfile(founder);
        CreditData storage d = creditData[founder];
        d.predictionMarketsTotal += 1;
        if (won) d.predictionMarketsWon += 1;
        _refreshScore(founder);
    }

    /**
     * @notice Called by KYCRegistry when a founder's KYC level changes
     */
    function updateKYCLevel(address founder, uint8 level) external onlyWriter {
        _ensureProfile(founder);
        creditData[founder].kycLevel = level;
        _refreshScore(founder);
        emit KYCLevelUpdated(founder, level, creditData[founder].rawScore);
    }

    // ─────────────────────────────────────────────────────────────
    // View Functions
    // ─────────────────────────────────────────────────────────────

    /**
     * @notice Returns the current credit score for a founder, applying decay
     */
    function getScore(address founder) external view returns (uint256 score) {
        if (!creditData[founder].exists) return BASE_SCORE;
        score = _applyDecay(founder, creditData[founder].rawScore);
    }

    /**
     * @notice Returns the CreditTier enum for a founder
     */
    function getTier(address founder) external view returns (CreditTier) {
        uint256 score = this.getScore(founder);
        return _tier(score);
    }

    /**
     * @notice Returns the full credit breakdown for display purposes
     */
    function getCreditBreakdown(address founder) external view returns (
        uint256 score,
        CreditTier tier,
        uint256 milestoneScore,
        uint256 collateralScore,
        uint256 investorSatScore,
        uint256 kycScore,
        uint256 communityScore,
        string memory tierLabel
    ) {
        CreditData storage d = creditData[founder];
        if (!d.exists) {
            return (BASE_SCORE, CreditTier.UNRATED, 0, 0, 0, 0, 0, "UNRATED");
        }
        score            = _applyDecay(founder, d.rawScore);
        tier             = _tier(score);
        milestoneScore   = _scoreMilestones(d)   * W_MILESTONES   / 100;
        collateralScore  = _scoreCollateral(d)   * W_COLLATERAL   / 100;
        investorSatScore = _scoreInvestorSat(d)  * W_INVESTOR_SAT / 100;
        kycScore         = _scoreKYC(d)           * W_KYC          / 100;
        communityScore   = _scoreCommunity(d)    * W_COMMUNITY    / 100;
        tierLabel        = _tierLabel(tier);
    }

    // ─────────────────────────────────────────────────────────────
    // Internal — Score Computation
    // ─────────────────────────────────────────────────────────────

    function _refreshScore(address founder) internal {
        CreditData storage d = creditData[founder];
        uint256 oldScore = d.rawScore;

        uint256 composite =
            _scoreMilestones(d)   * W_MILESTONES   +
            _scoreCollateral(d)   * W_COLLATERAL   +
            _scoreInvestorSat(d)  * W_INVESTOR_SAT +
            _scoreKYC(d)          * W_KYC          +
            _scoreCommunity(d)    * W_COMMUNITY;
        // composite is 0-100 * 100 (weighted sum)
        composite = composite / 100;

        // Map 0-100 → BASE_SCORE..MAX_SCORE
        d.rawScore = BASE_SCORE + (composite * SCORE_RANGE / 100);
        if (d.rawScore > MAX_SCORE) d.rawScore = MAX_SCORE;

        d.lastActivityAt = block.timestamp;
        if (d.firstProjectAt == 0) d.firstProjectAt = block.timestamp;

        emit CreditScoreUpdated(founder, oldScore, d.rawScore, _tier(d.rawScore));
    }

    /// Returns 0-100 for milestone adherence
    function _scoreMilestones(CreditData storage d) internal view returns (uint256) {
        if (d.milestonesTotal == 0) return 50; // neutral start
        uint256 score = (d.milestonesOnTime * 100 + d.milestonesLate * 60)
                         / d.milestonesTotal;
        // Penalise missed (not just late) heavily
        uint256 missedPenalty = d.milestonesMissed * 20;
        score = score > missedPenalty ? score - missedPenalty : 0;
        return _cap(score, 100);
    }

    /// Returns 0-100 for collateral integrity
    function _scoreCollateral(CreditData storage d) internal view returns (uint256) {
        if (d.totalRaised == 0) return 50;
        // Any slashed collateral tanks the score
        if (d.collateralSlashed > 0) return 10;
        // Reward over-collateralisation
        uint256 ratio = d.totalCollateral * 100 / d.totalRaised;
        // 20% = min required = 40 points; 50%+ = 100 points
        if (ratio >= 50) return 100;
        if (ratio >= 20) return 40 + (ratio - 20) * 2;
        return ratio * 2; // below minimum floor
    }

    /// Returns 0-100 for investor satisfaction
    function _scoreInvestorSat(CreditData storage d) internal view returns (uint256) {
        if (d.projectsLaunched == 0) return 50;
        uint256 successRate = d.projectsCompleted * 100 / d.projectsLaunched;
        uint256 satRate = d.totalInvestors > 0
            ? d.satisfiedInvestors * 100 / d.totalInvestors
            : 50;
        return (successRate * 60 + satRate * 40) / 100;
    }

    /// Returns 0-100 based on KYC level
    function _scoreKYC(CreditData storage d) internal pure returns (uint256) {
        // Level 0=0pts  1=25pts(email)  2=50pts(ID)  3=80pts(full KYC)  4=100pts(institutional)
        uint8[5] memory kycPoints = [0, 25, 50, 80, 100];
        if (d.kycLevel >= 4) return 100;
        return kycPoints[d.kycLevel];
    }

    /// Returns 0-100 for community confidence
    function _scoreCommunity(CreditData storage d) internal view returns (uint256) {
        if (d.predictionMarketsTotal == 0) return 50;
        return d.predictionMarketsWon * 100 / d.predictionMarketsTotal;
    }

    function _applyDecay(address founder, uint256 cachedScore) internal view returns (uint256) {
        CreditData storage d = creditData[founder];
        if (d.lastActivityAt == 0) return cachedScore;
        uint256 elapsed = block.timestamp - d.lastActivityAt;
        uint256 periods = elapsed / DECAY_PERIOD;
        uint256 decay   = periods * DECAY_RATE;
        return cachedScore > (BASE_SCORE + decay) ? cachedScore - decay : BASE_SCORE;
    }

    function _ensureProfile(address founder) internal {
        if (!creditData[founder].exists) {
            creditData[founder].exists = true;
            creditData[founder].rawScore = BASE_SCORE;
            creditData[founder].firstProjectAt = block.timestamp;
            creditData[founder].lastActivityAt = block.timestamp;
        }
    }

    function _tier(uint256 score) internal pure returns (CreditTier) {
        if (score >= 750) return CreditTier.PLATINUM;
        if (score >= 650) return CreditTier.GOLD;
        if (score >= 550) return CreditTier.SILVER;
        if (score >= 450) return CreditTier.BRONZE;
        return CreditTier.UNRATED;
    }

    function _tierLabel(CreditTier t) internal pure returns (string memory) {
        if (t == CreditTier.PLATINUM) return "PLATINUM";
        if (t == CreditTier.GOLD)     return "GOLD";
        if (t == CreditTier.SILVER)   return "SILVER";
        if (t == CreditTier.BRONZE)   return "BRONZE";
        return "UNRATED";
    }

    function _cap(uint256 v, uint256 max) internal pure returns (uint256) {
        return v > max ? max : v;
    }
}
