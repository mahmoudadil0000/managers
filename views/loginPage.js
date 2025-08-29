function getLoginPageHTML() {
  return `
    <!DOCTYPE html>
    <html>
    <head>
        <title>Login Platform</title>
    </head>
    <body>
        <h2>Login</h2>
        <div id="login-form">
            <input type="email" id="email" placeholder="Email" required>
            <input type="password" id="password" placeholder="Password" required>
            <button onclick="login()">Login</button>
        </div>

        <div id="welcome" style="display:none;">
            <h3 id="welcome-message"></h3>
            <button onclick="logout()">Logout</button>
        </div>

        <div id="admin-panel" style="display:none;">
            <h3 onclick="toggleUsersSection()" style="cursor: pointer; user-select: none;">
                Admin Panel - All Users 
                <span id="users-toggle-icon">▼</span>
            </h3>
            <div id="users-section" style="display: block;">
                <div id="users-list"></div>
                <h4>Managers</h4>
                <div id="managers-list"></div>
            </div>
            <hr>
            <h4>VIP Code Management</h4>
            <div>
                <select id="manager-select">
                    <option value="">Save to Library</option>
                </select>
                <button onclick="generateVIPCode()">Generate VIP Code</button>
            </div>
            <div id="vip-code-display" style="margin-top: 10px;"></div>
            <hr>
            <h4>VIP Code Library</h4>
            <button onclick="loadVIPCodes()">Refresh Library</button>
            <div id="vip-codes-list" style="margin-top: 10px;"></div>
        </div>

        <div id="manager-panel" style="display:none;">
            <h3>Manager Panel - Grant VIP Status</h3>
            <!-- Step 1: Check User Email -->
            <div id="step1-check-email">
                <input type="email" id="check-email" placeholder="أدخل البريد الإلكتروني للمستخدم" required>
                <button onclick="checkUserEmail()">فحص المستخدم</button>
                <div id="user-check-message" style="margin-top: 10px; color: red;"></div>
            </div>

            <!-- Step 2: VIP Activation (Hidden by default) -->
            <div id="step2-vip-activation" style="display: none;">
                <button onclick="goBackToStep1()" style="background: #6c757d; color: white; margin-bottom: 10px;">رجوع</button>
                <p>المستخدم: <span id="confirmed-user-email"></span></p>
                <input type="text" id="vip-code" placeholder="أدخل كود VIP" required>
                <button onclick="activateVIP()">تفعيل VIP</button>
                <div id="vip-activation-message" style="margin-top: 10px;"></div>
            </div>

            <hr>
            <h4>My VIP Codes</h4>
            <button onclick="loadManagerVIPCodes()">Refresh My Codes</button>
            <div id="manager-vip-codes" style="margin-top: 10px;"></div>
        </div>

        <script type="module" src="/js/firebase-config.js"></script>
        <script src="/js/login.js"></script>
    </body>
    </html>
  `;
}

module.exports = { getLoginPageHTML };