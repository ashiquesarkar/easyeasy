// SPDX-License-Identifier: MIT
pragma solidity ^0.8.34;

// ═══════════════════════════════════════════════════════════════
//  COMPILE SETTINGS (Remix → Settings cog → Compiler)
//    Compiler:  0.8.34
//    Optimizer: ENABLED  ←  toggle ON
//    Runs:      200
//
//  Custom errors below replace all revert strings (~4,600 bytes
//  saved), which alone brings the factory under the 24,576-byte
//  EIP-170 limit. The optimizer adds further headroom.
// ═══════════════════════════════════════════════════════════════

// ─────────────────────────────────────────────────────────────
//  Minimal IERC20 — inline, no external imports needed.
// ─────────────────────────────────────────────────────────────
interface IERC20 {
    function transfer(address to, uint256 amount) external returns (bool);
    function approve(address spender, uint256 amount) external returns (bool);
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
    function allowance(address owner, address spender) external view returns (uint256);
}

// =============================================================
//
//   ███████╗███████╗███████╗███████╗██╗ ██████╗ ███╗  ██╗
//   ██╔════╝██╔════╝██╔════╝██╔════╝██║██╔═══██╗████╗ ██║
//   ███████╗█████╗  ███████╗███████╗██║██║   ██║██╔██╗██║
//   ╚════██║██╔══╝  ╚════██║╚════██║██║██║   ██║██║╚████║
//   ███████║███████╗███████║███████║██║╚██████╔╝██║ ╚███║
//   ╚══════╝╚══════╝╚══════╝╚══════╝╚═╝ ╚═════╝ ╚═╝  ╚══╝
//
//   W A L L E T   D E X   —   v 1 . 2 . 0
//
// =============================================================

// ═══════════════════════════════════════════════════════════════
//  Custom Errors  —  file-level declarations
//
//  BEFORE:  require(cond, "SessionWallet: long error string");
//           → stores ~38–53 bytes of string in bytecode EACH
//  AFTER:   if (!cond) revert SW_SomeError();
//           → stores only 4-byte selector EACH
//
//  Total savings vs original revert strings: ~4,600 bytes.
//  This removes the EIP-170 "exceeds 24,576 bytes" warning.
//
//  SW_  prefix = SessionWallet
//  SWF_ prefix = SessionWalletFactory
// ═══════════════════════════════════════════════════════════════

// ── SessionWallet errors ──────────────────────────────────────
error SW_NotOwner();
error SW_NotOwnerOrOperator();
error SW_ZeroAddress();
error SW_ZeroAmount();
error SW_SameOperator();
error SW_OperatorEqualsOwner();
error SW_UnlimitedApproval();
error SW_InvalidSelector();
error SW_InvalidRecipient();
error SW_CalldataTooShort();
error SW_SwapDataTooShort();
error SW_InsufficientETH();
error SW_InsufficientWETH();
error SW_InsufficientToken();
error SW_TransferFailed();
error SW_ApproveFailed();
error SW_ApproveResetFailed();
error SW_WrapFailed();
error SW_UnwrapFailed();
error SW_SwapFailed();
error SW_SameTokens();
error SW_InvalidFee();

// ── SessionWalletFactory errors ───────────────────────────────
error SWF_NotFactoryOwner();
error SWF_NotPendingOwner();
error SWF_ZeroAddress();
error SWF_SameOperator();
error SWF_AlreadyOwner();
error SWF_WalletExists();
error SWF_DeployFailed();
error SWF_NoPendingTransfer();
error SWF_NoETH();
error SWF_InsufficientETH();
error SWF_RescueFailed();

// =============================================================
//  CONTRACT 1 of 2 — SessionWallet
//  Deployed per-user via CREATE2 from SessionWalletFactory.
// =============================================================

/**
 * @title  SessionWallet
 * @notice Minimal smart-contract wallet for one user, built for DEX session trading.
 *         Owner has full custody; operator (backend hot wallet) may execute swaps
 *         and approve tokens on the owner's behalf — nothing more.
 * @dev    No proxy, no upgradeability — intentionally simple and auditable.
 *         Deployed deterministically via CREATE2 from SessionWalletFactory.
 *
 * Version: 1.2.0
 * Security fixes: BUG-01..BUG-08, MED-02, LOW-02, LOW-03.
 * Size fixes:     All revert strings → custom errors (~4,600 bytes saved).
 *                 testSwapWETHtoUSDC removed (use swapExact instead).
 *                 Unused onlyOperator modifier removed.
 */
contract SessionWallet {

    // ─────────────────────────────────────────────
    //  Constants
    // ─────────────────────────────────────────────

    string public constant VERSION = "1.2.0";

    /// @dev exactInputSingle((address,address,uint24,address,uint256,uint256,uint160))
    bytes4 private constant SEL_EXACT_INPUT_SINGLE  = 0x04e45aaf;

    /// @dev exactInput((bytes,address,uint256,uint256))
    bytes4 private constant SEL_EXACT_INPUT         = 0xb858183f;

    /// @dev exactOutputSingle((address,address,uint24,address,uint256,uint256,uint160))
    bytes4 private constant SEL_EXACT_OUTPUT_SINGLE = 0x5023b4df;

    /// @dev exactOutput((bytes,address,uint256,uint256))
    bytes4 private constant SEL_EXACT_OUTPUT        = 0x09b81346;

    /// @notice WETH9 — same address on Base Mainnet and Base Sepolia.
    address private constant WETH = 0x4200000000000000000000000000000000000006;

    // ─────────────────────────────────────────────
    //  Immutable state
    // ─────────────────────────────────────────────

    /// @notice User's EOA. Set once at construction; cannot be changed.
    address public immutable owner;

    /// @notice Uniswap V3 SwapRouter02. Set once at construction; cannot be changed.
    address public immutable uniswapRouter;

    /// @notice Factory that deployed this wallet.
    address public immutable factory;

    // ─────────────────────────────────────────────
    //  Mutable state
    // ─────────────────────────────────────────────

    /// @notice Backend hot wallet — swap + approve rights only.
    ///         Must never equal owner. Updatable via updateOperator.
    address public operator;

    // ─────────────────────────────────────────────
    //  Events
    // ─────────────────────────────────────────────

    event Deposited(address indexed sender, uint256 amount);
    event SwapExecuted(address indexed caller, bytes swapData);
    event Withdrawn(address indexed to, uint256 amount);
    event TokenWithdrawn(address indexed token, address indexed to, uint256 amount);
    event OperatorUpdated(address indexed oldOperator, address indexed newOperator);

    // ─────────────────────────────────────────────
    //  Modifiers
    // ─────────────────────────────────────────────

    modifier onlyOwner() {
        if (msg.sender != owner) revert SW_NotOwner();
        _;
    }

    modifier onlyOwnerOrOperator() {
        if (msg.sender != owner && msg.sender != operator)
            revert SW_NotOwnerOrOperator();
        _;
    }

    // ─────────────────────────────────────────────
    //  Constructor
    // ─────────────────────────────────────────────

    /**
     * @param _owner         User EOA — full custody rights.
     * @param _operator      Backend hot wallet — swap + approve rights only.
     * @param _uniswapRouter Uniswap V3 SwapRouter02 address.
     * @param _factory       SessionWalletFactory that deployed this contract.
     */
    constructor(
        address _owner,
        address _operator,
        address _uniswapRouter,
        address _factory
    ) {
        if (_owner         == address(0)) revert SW_ZeroAddress();
        if (_operator      == address(0)) revert SW_ZeroAddress();
        if (_uniswapRouter == address(0)) revert SW_ZeroAddress();
        if (_factory       == address(0)) revert SW_ZeroAddress();
        if (_owner         == _operator)  revert SW_OperatorEqualsOwner();

        owner         = _owner;
        operator      = _operator;
        uniswapRouter = _uniswapRouter;
        factory       = _factory;
    }

    // ─────────────────────────────────────────────
    //  Receive ETH
    // ─────────────────────────────────────────────

    receive() external payable {
        emit Deposited(msg.sender, msg.value);
    }

    // ─────────────────────────────────────────────
    //  Token approval
    // ─────────────────────────────────────────────

    /**
     * @notice Approve the Uniswap router to spend a token from this wallet.
     * @dev    BUG-01: operator cannot grant unlimited (max) approval.
     * @param token  ERC-20 token to approve.
     * @param amount Allowance in token's native decimals.
     */
    function approveToken(address token, uint256 amount) external onlyOwnerOrOperator {
        if (token == address(0)) revert SW_ZeroAddress();
        if (msg.sender != owner && amount == type(uint256).max)
            revert SW_UnlimitedApproval();
        _safeApprove(token, uniswapRouter, amount);
    }

    // ─────────────────────────────────────────────
    //  Swap — raw calldata (backend / multi-hop)
    // ─────────────────────────────────────────────

    /**
     * @notice Forward raw swap calldata to Uniswap V3 SwapRouter02.
     * @dev    BUG-02: only IV3SwapRouter selectors accepted.
     *         BUG-08: recipient in calldata validated before forwarding.
     *         Use this for multi-hop paths or backend-generated calldata.
     * @param swapData ABI-encoded calldata for SwapRouter02.
     */
    function executeSwap(bytes calldata swapData) external onlyOwnerOrOperator {
        if (swapData.length < 4) revert SW_CalldataTooShort();

        bytes4 sel = bytes4(swapData[:4]);
        if (
            sel != SEL_EXACT_INPUT_SINGLE  &&
            sel != SEL_EXACT_INPUT         &&
            sel != SEL_EXACT_OUTPUT_SINGLE &&
            sel != SEL_EXACT_OUTPUT
        ) revert SW_InvalidSelector();

        _validateRecipient(sel, swapData);
        _callRouter(swapData);
    }

    // ─────────────────────────────────────────────
    //  Swap — individual params (Remix-friendly)
    // ─────────────────────────────────────────────

    /**
     * @notice Single-hop exact-input swap — no bytes encoding needed.
     * @dev    Builds exactInputSingle calldata internally.
     *         Auto-approves the router if allowance is insufficient.
     *         Tokens land in this wallet; call withdrawToken() to pull to owner EOA.
     *
     * Pre-conditions:
     *   • If tokenIn is WETH: call wrapETH(amountIn) first.
     *   • Wallet must hold at least amountIn of tokenIn.
     *
     * ─── Remix Examples ──────────────────────────────────────
     *  WETH → USDC (Base Sepolia):
     *    tokenIn:      0x4200000000000000000000000000000000000006
     *    tokenOut:     0x036CbD53842c5426634e7929541eC2318f3dCF7e
     *    fee:          3000
     *    amountIn:     500000000000000
     *    amountOutMin: 0
     *
     *  WETH → DAI (Base Mainnet):
     *    tokenIn:      0x4200000000000000000000000000000000000006
     *    tokenOut:     0x50c5725949A6F0c72E6C4a641F24049A917DB0Cb
     *    fee:          3000
     *    amountIn:     500000000000000
     *    amountOutMin: 0
     * ─────────────────────────────────────────────────────────
     *
     * @param tokenIn       Token to sell.
     * @param tokenOut      Token to buy.
     * @param fee           Pool fee: 500 (0.05%), 3000 (0.3%), 10000 (1%).
     * @param amountIn      Exact amount of tokenIn to sell.
     * @param amountOutMin  Minimum tokenOut to receive (0 = no protection, testnet only).
     * @return amountOut    Actual tokenOut amount received.
     */
    function swapExact(
        address tokenIn,
        address tokenOut,
        uint24  fee,
        uint256 amountIn,
        uint256 amountOutMin
    ) external onlyOwnerOrOperator returns (uint256 amountOut) {
        if (tokenIn == address(0) || tokenOut == address(0)) revert SW_ZeroAddress();
        if (tokenIn == tokenOut)                             revert SW_SameTokens();
        if (amountIn == 0)                                   revert SW_ZeroAmount();
        if (fee != 500 && fee != 3000 && fee != 10000)       revert SW_InvalidFee();
        if (IERC20(tokenIn).balanceOf(address(this)) < amountIn)
            revert SW_InsufficientToken();

        // Auto-approve router if allowance is too low.
        if (IERC20(tokenIn).allowance(address(this), uniswapRouter) < amountIn) {
            _safeApprove(tokenIn, uniswapRouter, amountIn);
        }

        bytes memory data = abi.encodeWithSelector(
            SEL_EXACT_INPUT_SINGLE,
            tokenIn,       // tokenIn
            tokenOut,      // tokenOut
            fee,           // fee tier
            address(this), // recipient — tokens stay in this wallet
            amountIn,      // amountIn
            amountOutMin,  // amountOutMinimum
            uint160(0)     // sqrtPriceLimitX96 — no limit
        );

        bytes memory returnData = _callRouter(data);
        amountOut = abi.decode(returnData, (uint256));
    }

    // ─────────────────────────────────────────────
    //  ETH ↔ WETH helpers
    // ─────────────────────────────────────────────

    /**
     * @notice Wrap ETH → WETH inside this wallet (calls WETH.deposit).
     * @param amount Wei to wrap.
     */
    function wrapETH(uint256 amount) external onlyOwnerOrOperator {
        if (amount == 0)                    revert SW_ZeroAmount();
        if (address(this).balance < amount) revert SW_InsufficientETH();
        (bool ok,) = WETH.call{value: amount}(abi.encodeWithSignature("deposit()"));
        if (!ok) revert SW_WrapFailed();
    }

    /**
     * @notice Unwrap WETH → ETH inside this wallet (calls WETH.withdraw).
     * @param amount WETH amount (18 decimals) to unwrap.
     */
    function unwrapWETH(uint256 amount) external onlyOwnerOrOperator {
        if (amount == 0) revert SW_ZeroAmount();
        if (IERC20(WETH).balanceOf(address(this)) < amount)
            revert SW_InsufficientWETH();
        (bool ok,) = WETH.call(abi.encodeWithSignature("withdraw(uint256)", amount));
        if (!ok) revert SW_UnwrapFailed();
    }

    // ─────────────────────────────────────────────
    //  Owner-only withdrawals
    // ─────────────────────────────────────────────

    /**
     * @notice Withdraw ETH to owner's address.
     * @dev    LOW-02: event emitted after transfer, not before.
     * @param amount Wei to withdraw.
     */
    function withdrawETH(uint256 amount) external onlyOwner {
        if (amount == 0)                    revert SW_ZeroAmount();
        if (address(this).balance < amount) revert SW_InsufficientETH();
        (bool ok,) = owner.call{value: amount}("");
        if (!ok) revert SW_TransferFailed();
        emit Withdrawn(owner, amount);
    }

    /**
     * @notice Withdraw an ERC-20 token to owner's address.
     * @dev    BUG-03: explicit balance check for a clear revert.
     * @param token  ERC-20 contract address.
     * @param amount Token amount (native decimals).
     */
    function withdrawToken(address token, uint256 amount) external onlyOwner {
        if (token == address(0))                             revert SW_ZeroAddress();
        if (amount == 0)                                     revert SW_ZeroAmount();
        if (IERC20(token).balanceOf(address(this)) < amount) revert SW_InsufficientToken();
        _safeTransfer(token, owner, amount);
        emit TokenWithdrawn(token, owner, amount);
    }

    // ─────────────────────────────────────────────
    //  View helpers
    // ─────────────────────────────────────────────

    /// @notice ETH balance of this wallet.
    function getETHBalance() external view returns (uint256) {
        return address(this).balance;
    }

    /// @notice ERC-20 balance of this wallet for a given token.
    function getTokenBalance(address token) external view returns (uint256) {
        return IERC20(token).balanceOf(address(this));
    }

    // ─────────────────────────────────────────────
    //  Admin
    // ─────────────────────────────────────────────

    /**
     * @notice Replace the operator address.
     * @dev    BUG-04: new operator cannot equal owner.
     *         BUG-05: same-value guard prevents misleading event.
     * @param newOperator New backend hot wallet address.
     */
    function updateOperator(address newOperator) external onlyOwner {
        if (newOperator == address(0)) revert SW_ZeroAddress();
        if (newOperator == owner)      revert SW_OperatorEqualsOwner();
        if (newOperator == operator)   revert SW_SameOperator();
        emit OperatorUpdated(operator, newOperator);
        operator = newOperator;
    }

    // ─────────────────────────────────────────────
    //  Private helpers
    // ─────────────────────────────────────────────

    /**
     * @dev Call the Uniswap router, bubble up any revert, emit SwapExecuted.
     *      Shared by executeSwap() and swapExact() to avoid bytecode duplication.
     */
    function _callRouter(bytes memory data) private returns (bytes memory returnData) {
        bool ok;
        (ok, returnData) = uniswapRouter.call(data);
        if (!ok) {
            if (returnData.length > 0) {
                assembly {
                    let sz := mload(returnData)
                    revert(add(32, returnData), sz)
                }
            }
            revert SW_SwapFailed();
        }
        emit SwapExecuted(msg.sender, data);
    }

    /**
     * @dev BUG-08 — Validate the recipient field from swap calldata.
     *      Recipient must be address(this) or owner — nothing else.
     *
     *      SINGLE-HOP layout (after 4-byte selector):
     *        word 0 [0  –31 ] tokenIn
     *        word 1 [32 –63 ] tokenOut
     *        word 2 [64 –95 ] fee
     *        word 3 [96 –127] recipient  ← offset 100 from swapData[0]
     *        min length: 132 bytes
     *
     *      MULTI-HOP layout (after 4-byte selector):
     *        word 0 [0  –31 ] ptr to params
     *        word 1 [32 –63 ] ptr to path
     *        word 2 [64 –95 ] recipient  ← offset 68 from swapData[0]
     *        min length: 100 bytes
     */
    function _validateRecipient(bytes4 sel, bytes calldata swapData) private view {
        address recipient;

        if (sel == SEL_EXACT_INPUT_SINGLE || sel == SEL_EXACT_OUTPUT_SINGLE) {
            if (swapData.length < 132) revert SW_SwapDataTooShort();
            bytes32 slot;
            assembly { slot := calldataload(add(swapData.offset, 100)) }
            recipient = address(uint160(uint256(slot)));
        } else {
            if (swapData.length < 100) revert SW_SwapDataTooShort();
            bytes32 slot;
            assembly { slot := calldataload(add(swapData.offset, 68)) }
            recipient = address(uint160(uint256(slot)));
        }

        if (recipient != address(this) && recipient != owner)
            revert SW_InvalidRecipient();
    }

    /**
     * @dev Safe transfer — handles non-standard tokens (e.g. USDT omits bool return).
     */
    function _safeTransfer(address token, address to, uint256 amount) private {
        (bool ok, bytes memory data) = token.call(
            abi.encodeWithSelector(IERC20.transfer.selector, to, amount)
        );
        if (!ok || (data.length != 0 && !abi.decode(data, (bool))))
            revert SW_TransferFailed();
    }

    /**
     * @dev Safe approve — handles non-standard tokens (e.g. USDT requires reset to 0).
     *      BUG-06: reset-to-zero call is skipped when allowance is already 0.
     */
    function _safeApprove(address token, address spender, uint256 amount) private {
        if (amount > 0) {
            uint256 cur = IERC20(token).allowance(address(this), spender);
            if (cur > 0) {
                (bool s, bytes memory d) = token.call(
                    abi.encodeWithSelector(IERC20.approve.selector, spender, 0)
                );
                if (!s || (d.length != 0 && !abi.decode(d, (bool))))
                    revert SW_ApproveResetFailed();
            }
        }
        (bool ok, bytes memory data) = token.call(
            abi.encodeWithSelector(IERC20.approve.selector, spender, amount)
        );
        if (!ok || (data.length != 0 && !abi.decode(data, (bool))))
            revert SW_ApproveFailed();
    }
}


// =============================================================
//  CONTRACT 2 of 2 — SessionWalletFactory
//  Deploys SessionWallet contracts deterministically via CREATE2.
//  type(SessionWallet).creationCode is correctly embedded because
//  both contracts live in the same compilation unit.
// =============================================================

/**
 * @title  SessionWalletFactory
 * @notice Deploys one SessionWallet per user EOA via CREATE2.
 * @dev    No OpenZeppelin dependencies — pure Solidity only.
 *
 * Version: 1.2.0
 * Security fixes: BUG-05, BUG-07, MED-01, LOW-01, INFO-01..03.
 * Size fixes:     All revert strings → custom errors.
 */
contract SessionWalletFactory {

    // ─────────────────────────────────────────────
    //  Constants
    // ─────────────────────────────────────────────

    string public constant VERSION = "1.2.0";

    // ─────────────────────────────────────────────
    //  State
    // ─────────────────────────────────────────────

    /// @notice Factory administrator.
    address public factoryOwner;

    /// @notice Pending nominee for two-step ownership transfer.
    address public pendingFactoryOwner;

    /// @notice Uniswap V3 SwapRouter02. Immutable — set once at construction.
    address public immutable uniswapRouter;

    /// @notice Backend hot wallet forwarded to newly deployed wallets.
    ///         Changing this does NOT update already-deployed wallets.
    address public operator;

    /// @notice user EOA => their SessionWallet address.
    mapping(address => address) public wallets;

    /// @notice All wallets deployed by this factory, in deployment order.
    address[] public allWallets;

    // ─────────────────────────────────────────────
    //  Events
    // ─────────────────────────────────────────────

    event WalletCreated(address indexed user, address indexed wallet);
    event OperatorUpdated(address indexed oldOperator, address indexed newOperator);
    event OwnershipTransferInitiated(address indexed currentOwner, address indexed pendingOwner);
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);
    event OwnershipTransferCancelled(address indexed cancelledPendingOwner);

    // ─────────────────────────────────────────────
    //  Modifier
    // ─────────────────────────────────────────────

    modifier onlyFactoryOwner() {
        if (msg.sender != factoryOwner) revert SWF_NotFactoryOwner();
        _;
    }

    // ─────────────────────────────────────────────
    //  Constructor
    // ─────────────────────────────────────────────

    /**
     * @param _operator      Backend hot wallet for new wallets.
     * @param _uniswapRouter Uniswap V3 SwapRouter02 address.
     */
    constructor(address _operator, address _uniswapRouter) {
        if (_operator      == address(0)) revert SWF_ZeroAddress();
        if (_uniswapRouter == address(0)) revert SWF_ZeroAddress();
        factoryOwner  = msg.sender;
        operator      = _operator;
        uniswapRouter = _uniswapRouter;
    }

    // ─────────────────────────────────────────────
    //  Fallback — reject accidental ETH
    // ─────────────────────────────────────────────

    fallback() external payable { revert SWF_NoETH(); }
    receive()  external payable { revert SWF_NoETH(); }

    // ─────────────────────────────────────────────
    //  Wallet management
    // ─────────────────────────────────────────────

    /**
     * @notice Deploy a new SessionWallet for msg.sender.
     * @dev    Reverts if caller already has a wallet.
     */
    function createWallet() external returns (address walletAddress) {
        if (wallets[msg.sender] != address(0)) revert SWF_WalletExists();
        walletAddress = _deployWallet(msg.sender);
    }

    /**
     * @notice Return caller's existing SessionWallet, or deploy one if none exists.
     */
    function getOrCreateWallet() external returns (address walletAddress) {
        walletAddress = wallets[msg.sender];
        if (walletAddress == address(0)) {
            walletAddress = _deployWallet(msg.sender);
        }
    }

    /**
     * @notice Return the SessionWallet for `user`, or address(0) if not deployed.
     */
    function getWallet(address user) external view returns (address) {
        return wallets[user];
    }

    /**
     * @notice Compute the CREATE2 address for `user` with a fixed operator snapshot.
     * @dev    MED-01: use operatorSnapshot to avoid race condition if operator rotates
     *         between prediction and deployment.
     *
     *         Workflow:
     *           1. Read factory.operator() off-chain.
     *           2. computeWalletAddress(user, thatOperator) — lock the prediction.
     *           3. Optionally pre-fund the returned address.
     *           4. createWallet() — deploys to the same address if operator unchanged.
     *
     * @param user              EOA to predict for.
     * @param operatorSnapshot  Operator value to bake into initCode hash.
     */
    function computeWalletAddress(
        address user,
        address operatorSnapshot
    ) external view returns (address predicted) {
        predicted = _computeAddress(user, operatorSnapshot);
    }

    /**
     * @notice Convenience: compute CREATE2 address using the live operator.
     * @dev    WARNING — subject to operator-rotation race condition.
     *         Safe for read-only tooling; do NOT pre-fund based on this result.
     */
    function computeWalletAddressCurrent(address user) external view returns (address predicted) {
        predicted = _computeAddress(user, operator);
    }

    /// @notice Total wallets deployed by this factory.
    function totalWallets() external view returns (uint256) {
        return allWallets.length;
    }

    /**
     * @notice Paginated read of the allWallets array.
     * @dev    INFO-01: avoids RPC response-size limits for large deployments.
     * @param offset Start index (0-based).
     * @param limit  Max entries to return.
     */
    function getWalletsPaginated(
        uint256 offset,
        uint256 limit
    ) external view returns (address[] memory page) {
        uint256 total = allWallets.length;
        if (offset >= total) return new address[](0);

        uint256 end = offset + limit;
        if (end > total) end = total;

        page = new address[](end - offset);
        for (uint256 i = offset; i < end; i++) {
            page[i - offset] = allWallets[i];
        }
    }

    // ─────────────────────────────────────────────
    //  Factory administration
    // ─────────────────────────────────────────────

    /**
     * @notice Update the operator forwarded to future wallet deployments.
     * @dev    Does NOT update already-deployed wallets.
     */
    function updateOperator(address newOperator) external onlyFactoryOwner {
        if (newOperator == address(0)) revert SWF_ZeroAddress();
        if (newOperator == operator)   revert SWF_SameOperator();
        emit OperatorUpdated(operator, newOperator);
        operator = newOperator;
    }

    // ─────────────────────────────────────────────
    //  Two-step ownership transfer
    // ─────────────────────────────────────────────

    /**
     * @notice Nominate a new factory owner. Transfers only after nominee accepts.
     * @dev    BUG-07: two-step pattern prevents accidental ownership loss.
     */
    function transferOwnership(address newOwner) external onlyFactoryOwner {
        if (newOwner == address(0))   revert SWF_ZeroAddress();
        if (newOwner == factoryOwner) revert SWF_AlreadyOwner();
        pendingFactoryOwner = newOwner;
        emit OwnershipTransferInitiated(factoryOwner, newOwner);
    }

    /**
     * @notice Complete ownership transfer. Must be called by the nominated address.
     */
    function acceptOwnership() external {
        if (msg.sender != pendingFactoryOwner) revert SWF_NotPendingOwner();
        address prev    = factoryOwner;
        factoryOwner        = msg.sender;
        pendingFactoryOwner = address(0);
        emit OwnershipTransferred(prev, msg.sender);
    }

    /**
     * @notice Cancel a pending ownership nomination.
     * @dev    LOW-01: lets current owner revoke a mistaken nomination.
     */
    function cancelOwnershipTransfer() external onlyFactoryOwner {
        if (pendingFactoryOwner == address(0)) revert SWF_NoPendingTransfer();
        address cancelled   = pendingFactoryOwner;
        pendingFactoryOwner = address(0);
        emit OwnershipTransferCancelled(cancelled);
    }

    // ─────────────────────────────────────────────
    //  ETH rescue
    // ─────────────────────────────────────────────

    /**
     * @notice Rescue ETH that arrived via selfdestruct or other edge cases.
     * @dev    INFO-03: companion to the revert fallback/receive above.
     */
    function rescueETH(address to, uint256 amount) external onlyFactoryOwner {
        if (to == address(0))               revert SWF_ZeroAddress();
        if (address(this).balance < amount) revert SWF_InsufficientETH();
        (bool ok,) = to.call{value: amount}("");
        if (!ok) revert SWF_RescueFailed();
    }

    // ─────────────────────────────────────────────
    //  Internal helpers
    // ─────────────────────────────────────────────

    /**
     * @dev Deploy a SessionWallet via CREATE2, register it, emit WalletCreated.
     *      type(SessionWallet).creationCode is resolved at compile time because
     *      both contracts are in the same file — no flattener issue possible.
     */
    function _deployWallet(address user) internal returns (address walletAddress) {
        bytes32 salt = keccak256(abi.encodePacked(user));

        SessionWallet wallet = new SessionWallet{salt: salt}(
            user,
            operator,
            uniswapRouter,
            address(this)
        );

        walletAddress = address(wallet);
        if (walletAddress == address(0)) revert SWF_DeployFailed();

        wallets[user] = walletAddress;
        allWallets.push(walletAddress);

        emit WalletCreated(user, walletAddress);
    }

    /**
     * @dev Shared CREATE2 address computation logic.
     */
    function _computeAddress(
        address user,
        address operatorForCalc
    ) internal view returns (address predicted) {
        bytes32 salt = keccak256(abi.encodePacked(user));

        bytes memory initCode = abi.encodePacked(
            type(SessionWallet).creationCode,
            abi.encode(user, operatorForCalc, uniswapRouter, address(this))
        );

        bytes32 initCodeHash = keccak256(initCode);

        predicted = address(
            uint160(
                uint256(
                    keccak256(
                        abi.encodePacked(
                            bytes1(0xff),
                            address(this),
                            salt,
                            initCodeHash
                        )
                    )
                )
            )
        );
    }
}
