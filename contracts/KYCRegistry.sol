// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;


import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title KYCRegistry
 * @notice Privacy-preserving on-chain KYC/identity registry for TrustLaunch
 * @dev
 *  Stores ZERO personally identifiable information on-chain.
 *  KYC providers submit a keccak256(salt + documentHash) attestation.
 *  Anyone can verify "this address holds at least level N KYC" without
 *  learning who the person is — compatible with ZK-proof front-ends.
 *
 *  KYC Levels:
 *    0  NONE         — no verification
 *    1  EMAIL        — email + wallet signed proof
 *    2  BASIC_ID     — national ID / passport hash attested by provider
 *    3  ADVANCED     — liveness check + ID (video KYC, ready for regulated markets)
 *    4  INSTITUTIONAL — legal entity + directors KYC (VC / institution grade)
 *
 *  Multiple authorised KYC providers can attest independently.
 *  The registry stores the HIGHEST attested level for each address.
 *  Revocation is supported — providers can revoke their own attestation.
 */
contract KYCRegistry is Ownable {

    // ─────────────────────────────────────────────────────────────
    // Types
    // ─────────────────────────────────────────────────────────────

    struct Attestation {
        address provider;       // KYC provider that submitted this
        uint8   level;          // KYC level attested
        bytes32 commitmentHash; // keccak256(salt ++ docHash) — no PII
        uint256 issuedAt;
        uint256 expiresAt;      // 0 = no expiry
        bool    revoked;
        string  jurisdiction;   // ISO 3166-1 alpha-2 country code, e.g. "IN", "US"
    }

    struct KYCProfile {
        uint8   level;              // highest active, non-expired level
        uint256 lastUpdatedAt;
        bool    sanctionsCleared;   // OFAC / UN sanctions screened
        uint256 attestationCount;
    }

    // ─────────────────────────────────────────────────────────────
    // State
    // ─────────────────────────────────────────────────────────────

    /// Authorised KYC providers (e.g. Sumsub, Onfido, internal team)
    mapping(address => bool)   public kycProviders;
    mapping(address => string) public providerNames;

    /// user → KYC profile
    mapping(address => KYCProfile) public profiles;

    /// user → list of attestations
    mapping(address => Attestation[]) private _attestations;

    /// user → commitmentHash → index (1-based to detect absence)
    mapping(address => mapping(bytes32 => uint256)) private _attestationIndex;

    /// Contracts allowed to read and subscribe to KYC events
    mapping(address => bool) public authorizedReaders;

    // ─────────────────────────────────────────────────────────────
    // Events
    // ─────────────────────────────────────────────────────────────

    event ProviderAdded(address indexed provider, string name);
    event ProviderRemoved(address indexed provider);
    event KYCAttested(address indexed subject, address indexed provider, uint8 level, string jurisdiction, uint256 expiresAt);
    event KYCRevoked(address indexed subject, address indexed provider, bytes32 commitmentHash);
    event KYCLevelUpdated(address indexed subject, uint8 newLevel);
    event SanctionsClearanceUpdated(address indexed subject, bool cleared);

    // ─────────────────────────────────────────────────────────────
    // Admin
    // ─────────────────────────────────────────────────────────────

    function addProvider(address provider, string calldata name) external onlyOwner {
        kycProviders[provider] = true;
        providerNames[provider] = name;
        emit ProviderAdded(provider, name);
    }

    function removeProvider(address provider) external onlyOwner {
        kycProviders[provider] = false;
        emit ProviderRemoved(provider);
    }

    function setSanctionsClearance(address subject, bool cleared) external onlyOwner {
        profiles[subject].sanctionsCleared = cleared;
        emit SanctionsClearanceUpdated(subject, cleared);
    }

    // ─────────────────────────────────────────────────────────────
    // Provider Actions
    // ─────────────────────────────────────────────────────────────

    /**
     * @notice Submit a KYC attestation for a wallet address
     * @param subject        The wallet being verified
     * @param level          KYC level being attested (1-4)
     * @param commitmentHash keccak256(providerSalt ++ documentHash) — NO PII
     * @param expiresAt      Unix timestamp expiry, or 0 for no expiry
     * @param jurisdiction   ISO 3166-1 alpha-2 (e.g. "IN", "SG", "US")
     */
    function attest(
        address subject,
        uint8   level,
        bytes32 commitmentHash,
        uint256 expiresAt,
        string  calldata jurisdiction
    ) external {
        require(kycProviders[msg.sender], "Not an authorised KYC provider");
        require(level >= 1 && level <= 4, "Invalid KYC level");
        require(subject != address(0), "Invalid subject");
        require(commitmentHash != bytes32(0), "Empty commitment");
        if (expiresAt != 0) require(expiresAt > block.timestamp, "Expiry in the past");

        uint256 idx = _attestationIndex[subject][commitmentHash];
        if (idx > 0) {
            // Update existing attestation from same provider
            Attestation storage a = _attestations[subject][idx - 1];
            require(a.provider == msg.sender, "Commitment belongs to different provider");
            a.level        = level;
            a.issuedAt     = block.timestamp;
            a.expiresAt    = expiresAt;
            a.revoked      = false;
            a.jurisdiction = jurisdiction;
        } else {
            _attestations[subject].push(Attestation({
                provider:       msg.sender,
                level:          level,
                commitmentHash: commitmentHash,
                issuedAt:       block.timestamp,
                expiresAt:      expiresAt,
                revoked:        false,
                jurisdiction:   jurisdiction
            }));
            _attestationIndex[subject][commitmentHash] = _attestations[subject].length;
        }

        _recalculateLevel(subject);
        emit KYCAttested(subject, msg.sender, level, jurisdiction, expiresAt);
    }

    /**
     * @notice Revoke a specific attestation (commitment). Only the issuing provider.
     */
    function revoke(address subject, bytes32 commitmentHash) external {
        require(kycProviders[msg.sender], "Not an authorised KYC provider");
        uint256 idx = _attestationIndex[subject][commitmentHash];
        require(idx > 0, "Attestation not found");
        Attestation storage a = _attestations[subject][idx - 1];
        require(a.provider == msg.sender, "Not the attesting provider");
        a.revoked = true;
        _recalculateLevel(subject);
        emit KYCRevoked(subject, msg.sender, commitmentHash);
    }

    // ─────────────────────────────────────────────────────────────
    // View Functions
    // ─────────────────────────────────────────────────────────────

    /// @notice Returns the current effective KYC level for an address
    function getLevel(address subject) external view returns (uint8) {
        return profiles[subject].level;
    }

    /// @notice Check if address meets a minimum KYC threshold
    function meetsLevel(address subject, uint8 minLevel) external view returns (bool) {
        return profiles[subject].level >= minLevel && profiles[subject].sanctionsCleared;
    }

    /// @notice Returns the full KYC profile
    function getProfile(address subject) external view returns (
        uint8   level,
        bool    sanctionsCleared,
        uint256 lastUpdatedAt,
        uint256 attestationCount
    ) {
        KYCProfile storage p = profiles[subject];
        return (p.level, p.sanctionsCleared, p.lastUpdatedAt, p.attestationCount);
    }

    /// @notice Return all attestations for a subject (for auditing)
    function getAttestations(address subject) external view returns (Attestation[] memory) {
        return _attestations[subject];
    }

    /// @notice Returns a human-readable label for a KYC level
    function levelLabel(uint8 level) external pure returns (string memory) {
        if (level == 4) return "INSTITUTIONAL";
        if (level == 3) return "ADVANCED";
        if (level == 2) return "BASIC_ID";
        if (level == 1) return "EMAIL";
        return "NONE";
    }

    // ─────────────────────────────────────────────────────────────
    // Internal
    // ─────────────────────────────────────────────────────────────

    function _recalculateLevel(address subject) internal {
        uint8 highest = 0;
        Attestation[] storage atts = _attestations[subject];
        for (uint256 i = 0; i < atts.length; i++) {
            Attestation storage a = atts[i];
            if (a.revoked) continue;
            if (a.expiresAt != 0 && a.expiresAt <= block.timestamp) continue;
            if (a.level > highest) highest = a.level;
        }
        profiles[subject].level          = highest;
        profiles[subject].lastUpdatedAt  = block.timestamp;
        profiles[subject].attestationCount = atts.length;
        emit KYCLevelUpdated(subject, highest);
    }
}
