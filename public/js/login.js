async function login() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
        const response = await fetch('/api/auth', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const result = await response.json();

        if (result.success) {
            currentUserEmail = email;

            // Save login state to localStorage
            localStorage.setItem('currentUser', email);
            localStorage.setItem('userRole', result.role);

            document.getElementById('login-form').style.display = 'none';
            document.getElementById('welcome').style.display = 'block';
            document.getElementById('welcome-message').textContent = result.message.replace(/^Login\s*/, '');

            if (result.role === 'admin') {
                document.getElementById('admin-panel').style.display = 'block';
                await loadUsers();
                await loadVIPCodes();
            } else if (result.role === 'manager') {
                document.getElementById('manager-panel').style.display = 'block';
                await loadManagerVIPCodes();
            }
        } else {
            alert(result.message);
        }
    } catch (error) {
        alert('Login failed');
    }
}

let currentUserEmail = '';

// Check for saved login state on page load
window.addEventListener('DOMContentLoaded', function() {
    const savedUser = localStorage.getItem('currentUser');
    const savedRole = localStorage.getItem('userRole');

    if (savedUser && savedRole) {
        currentUserEmail = savedUser;
        document.getElementById('login-form').style.display = 'none';
        document.getElementById('welcome').style.display = 'block';
        document.getElementById('welcome-message').textContent = `Welcome back, ${savedRole}!`;

        if (savedRole === 'admin') {
            document.getElementById('admin-panel').style.display = 'block';
            loadUsers();
            loadVIPCodes();
        } else if (savedRole === 'manager') {
            document.getElementById('manager-panel').style.display = 'block';
            loadManagerVIPCodes();
        }
    }
});

async function loadUsers() {
    try {
        const response = await fetch('/api/admin/users');
        const data = await response.json();

        const usersList = document.getElementById('users-list');
        const managersList = document.getElementById('managers-list');
        const managerSelect = document.getElementById('manager-select');

        usersList.innerHTML = data.users.map(user => 
            `<div>
                <span>${user['الايميل'] || user.email || 'No email'} - ${user['الاسم الكامل'] || user.name || 'No name'}</span>
                <button onclick="promoteUser('${user['الايميل'] || user.email}', '${user['الاسم الكامل'] || user.name}')">Make Manager</button>
            </div>`
        ).join('');

        managersList.innerHTML = data.managers.map(manager => 
            `<div style="border: 1px solid #ccc; padding: 10px; margin: 5px 0;">
                <strong>${manager.name}</strong> - ${manager.email}
                <button onclick="previewManagerCodes('${manager.email}', '${manager.name}')" style="margin-left: 10px; background: #007bff; color: white; padding: 5px 10px; border: none; cursor: pointer;">Preview</button>
                <button onclick="loginAsManager('${manager.email}')" style="margin-left: 10px; background: #28a745; color: white; padding: 5px 10px; border: none; cursor: pointer;">Login</button>
                <br><small>Promoted: ${new Date(manager.promotedAt).toLocaleString()}</small>
            </div>`
        ).join('');

        managerSelect.innerHTML = '<option value="">Save to Library</option>' + 
            data.managers.map(manager => 
                `<option value="${manager.email}">${manager.name} (${manager.email})</option>`
            ).join('');
    } catch (error) {
        console.error('Error loading users:', error);
    }
}

async function promoteUser(email, name) {
    try {
        const response = await fetch('/api/admin/promote', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userEmail: email, userName: name })
        });

        const result = await response.json();
        alert(result.message);

        if (result.success) {
            await loadUsers();
        }
    } catch (error) {
        alert('Error promoting user');
    }
}

async function generateVIPCode() {
    const assignedTo = document.getElementById('manager-select').value;

    try {
        const response = await fetch('/api/admin/generate-vip-code', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ assignedTo: assignedTo || null })
        });

        const result = await response.json();

        if (result.success) {
            document.getElementById('vip-code-display').innerHTML = 
                `<strong>${result.message}</strong><br><small>Code: ${result.code}</small>`;
            await loadVIPCodes();
        } else {
            alert(result.message);
        }
    } catch (error) {
        alert('Error generating VIP code');
    }
}

async function loadVIPCodes() {
    try {
        const response = await fetch('/api/admin/vip-codes');
        const data = await response.json();

        if (data.success) {
            const vipCodesList = document.getElementById('vip-codes-list');

            vipCodesList.innerHTML = data.codes.map(code => {
                const status = code.expired ? 'Expired' : (code.used ? 'Used' : 'Available');
                const statusColor = code.expired ? 'red' : (code.used ? 'orange' : 'green');
                const usedInfo = code.used ? ` by ${code.usedBy}` : '';
                const assignedInfo = code.assignedTo ? ` (Assigned to ${code.assignedTo})` : ' (In Library)';

                return `<div style="border: 1px solid #ccc; padding: 10px; margin: 5px 0;">
                    <strong>Code: ${code.code}</strong>
                    <span style="color: ${statusColor}">[${status}${usedInfo}]</span>
                    ${assignedInfo}<br>
                    <small>Created: ${new Date(code.createdAt).toLocaleString()}</small>
                    ${!code.assignedTo && !code.used && !code.expired ? 
                        `<br><select id="send-to-${code.id}">
                            <option value="">Select Manager</option>
                            ${data.managers.map(m => `<option value="${m.email}">${m.name}</option>`).join('')}
                        </select>
                        <button onclick="sendVIPCode('${code.id}')">Send</button>` : ''}
                    ${!code.used && !code.expired ? 
                        `<button onclick="expireVIPCode('${code.id}')" style="margin-left: 10px; background: red; color: white;">Expire</button>` : ''}
                </div>`;
            }).join('');
        }
    } catch (error) {
        console.error('Error loading VIP codes:', error);
    }
}

async function sendVIPCode(codeId) {
    const selectElement = document.getElementById(`send-to-${codeId}`);
    const managerEmail = selectElement.value;

    if (!managerEmail) {
        alert('Please select a manager');
        return;
    }

    try {
        const response = await fetch('/api/admin/send-vip-code', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ codeId, managerEmail })
        });

        const result = await response.json();
        alert(result.message);

        if (result.success) {
            await loadVIPCodes();
        }
    } catch (error) {
        alert('Error sending VIP code');
    }
}

async function expireVIPCode(codeId) {
    if (!confirm('Are you sure you want to expire this VIP code?')) {
        return;
    }

    try {
        const response = await fetch('/api/admin/expire-vip-code', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ codeId })
        });

        const result = await response.json();
        alert(result.message);

        if (result.success) {
            await loadVIPCodes();
        }
    } catch (error) {
        alert('Error expiring VIP code');
    }
}

async function loadManagerVIPCodes() {
    try {
        const response = await fetch(`/api/manager/my-vip-codes?managerEmail=${encodeURIComponent(currentUserEmail)}`);
        const data = await response.json();

        if (data.success) {
            const managerVipCodes = document.getElementById('manager-vip-codes');

            managerVipCodes.innerHTML = data.codes.map(code => {
                const status = code.expired ? 'Expired' : (code.used ? 'Used' : 'Available');
                const statusColor = code.expired ? 'red' : (code.used ? 'orange' : 'green');
                const usedInfo = code.used ? ` by ${code.usedBy}` : '';

                return `<div style="border: 1px solid #ccc; padding: 10px; margin: 5px 0;">
                    <strong>Code: ${code.code}</strong>
                    <span style="color: ${statusColor}">[${status}${usedInfo}]</span><br>
                    <small>Received: ${code.sentAt ? new Date(code.sentAt).toLocaleString() : 'N/A'}</small>
                </div>`;
            }).join('') || '<p>No VIP codes assigned to you.</p>';
        }
    } catch (error) {
        console.error('Error loading manager VIP codes:', error);
    }
}

async function previewManagerCodes(managerEmail, managerName) {
    try {
        const response = await fetch(`/api/manager/my-vip-codes?managerEmail=${encodeURIComponent(managerEmail)}`);
        const data = await response.json();

        if (data.success) {
            const modalContent = document.createElement('div');
            modalContent.innerHTML = `
                <h2>${managerName}'s VIP Codes</h2>
                ${data.codes.map(code => {
                    const status = code.expired ? 'Expired' : (code.used ? 'Used' : 'Available');
                    const statusColor = code.expired ? 'red' : (code.used ? 'orange' : 'green');
                    const usedInfo = code.used ? ` by ${code.usedBy}` : '';

                    return `<div style="border: 1px solid #ccc; padding: 10px; margin: 5px 0;">
                        <strong>Code: ${code.code}</strong>
                        <span style="color: ${statusColor}">[${status}${usedInfo}]</span><br>
                        <small>Received: ${code.sentAt ? new Date(code.sentAt).toLocaleString() : 'N/A'}</small>
                    </div>`;
                }).join('') || '<p>No VIP codes assigned.</p>'}
            `;

            // Display modal (you'll need to implement modal styling and display logic)
            alert(`Preview for ${managerName}:\n${data.codes.map(code => `${code.code} [${code.used ? 'Used' : 'Available'}]`).join('\n')}`);
        } else {
            alert(`Error loading VIP codes for ${managerName}`);
        }
    } catch (error) {
        console.error('Error loading manager VIP codes for preview:', error);
        alert('An error occurred while fetching preview data.');
    }
}

let checkedUserData = null;

async function checkUserEmail() {
    const email = document.getElementById('check-email').value;
    const messageDiv = document.getElementById('user-check-message');

    if (!email) {
        messageDiv.innerHTML = '<span style="color: red;">يرجى إدخال البريد الإلكتروني</span>';
        return;
    }

    try {
        const response = await fetch('/api/manager/check-user', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userEmail: email })
        });

        const result = await response.json();

        if (result.success && result.exists) {
            if (result.hasVip) {
                messageDiv.innerHTML = '<span style="color: orange;">المستخدم موجود ولديه VIP بالفعل</span>';
            } else {
                // User exists and doesn't have VIP - proceed to step 2
                checkedUserData = { email: email, name: result.user['الاسم الكامل'] || email };
                document.getElementById('confirmed-user-email').textContent = email;
                document.getElementById('step1-check-email').style.display = 'none';
                document.getElementById('step2-vip-activation').style.display = 'block';
                messageDiv.innerHTML = '';
            }
        } else {
            messageDiv.innerHTML = '<span style="color: red;">المستخدم غير موجود</span>';
        }
    } catch (error) {
        messageDiv.innerHTML = '<span style="color: red;">خطأ في فحص المستخدم</span>';
        console.error('Error checking user:', error);
    }
}

function goBackToStep1() {
    document.getElementById('step1-check-email').style.display = 'block';
    document.getElementById('step2-vip-activation').style.display = 'none';
    document.getElementById('user-check-message').innerHTML = '';
    document.getElementById('vip-activation-message').innerHTML = '';
    document.getElementById('vip-code').value = '';
    checkedUserData = null;
}

async function activateVIP() {
    const code = document.getElementById('vip-code').value;
    const messageDiv = document.getElementById('vip-activation-message');

    if (!code) {
        messageDiv.innerHTML = '<span style="color: red;">يرجى إدخال كود VIP</span>';
        return;
    }

    if (!checkedUserData) {
        messageDiv.innerHTML = '<span style="color: red;">خطأ: بيانات المستخدم غير موجودة</span>';
        return;
    }

    try {
        const response = await fetch('/api/manager/use-vip-code', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                code, 
                userEmail: checkedUserData.email, 
                userName: checkedUserData.name, 
                managerEmail: currentUserEmail 
            })
        });

        const result = await response.json();

        if (result.success) {
            messageDiv.innerHTML = '<span style="color: green;">تم تفعيل VIP بنجاح</span>';
            document.getElementById('vip-code').value = '';
            await loadManagerVIPCodes();

            // Reset to step 1 after successful activation
            setTimeout(() => {
                goBackToStep1();
            }, 2000);
        } else {
            messageDiv.innerHTML = `<span style="color: red;">${result.message}</span>`;
        }
    } catch (error) {
        messageDiv.innerHTML = '<span style="color: red;">خطأ في تفعيل VIP</span>';
        console.error('Error activating VIP:', error);
    }
}

// Keep the old function for backward compatibility (if needed elsewhere)
async function useVIPCode() {
    const code = document.getElementById('vip-code').value;
    const email = document.getElementById('vip-email').value;
    const name = document.getElementById('vip-name').value;

    if (!code || !email || !name) {
        alert('Please fill in all fields');
        return;
    }

    try {
        const response = await fetch('/api/manager/use-vip-code', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ code, userEmail: email, userName: name, managerEmail: currentUserEmail })
        });

        const result = await response.json();
        alert(result.message);

        if (result.success) {
            document.getElementById('vip-code').value = '';
            document.getElementById('vip-email').value = '';
            document.getElementById('vip-name').value = '';
            await loadManagerVIPCodes();
        }
    } catch (error) {
        alert('Error using VIP code');
    }
}

function toggleUsersSection() {
    const usersSection = document.getElementById('users-section');
    const toggleIcon = document.getElementById('users-toggle-icon');
    
    if (usersSection.style.display === 'none') {
        usersSection.style.display = 'block';
        toggleIcon.textContent = '▼';
    } else {
        usersSection.style.display = 'none';
        toggleIcon.textContent = '▶';
    }
}

async function loginAsManager(managerEmail) {
    try {
        const response = await fetch('/api/auth', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: managerEmail, password: '000000' })
        });

        const result = await response.json();

        if (result.success && result.role === 'manager') {
            currentUserEmail = managerEmail;

            // Save login state to localStorage
            localStorage.setItem('currentUser', managerEmail);
            localStorage.setItem('userRole', 'manager');

            // Hide admin panel and show manager panel
            document.getElementById('admin-panel').style.display = 'none';
            document.getElementById('manager-panel').style.display = 'block';
            document.getElementById('welcome-message').textContent = `Logged in as Manager: ${managerEmail}`;

            await loadManagerVIPCodes();
            
            alert(`Successfully logged in as ${managerEmail}`);
        } else {
            alert('Failed to login as manager');
        }
    } catch (error) {
        alert('Login failed');
        console.error('Error logging in as manager:', error);
    }
}

function logout() {
    // Clear localStorage
    localStorage.removeItem('currentUser');
    localStorage.removeItem('userRole');

    // Reset UI
    document.getElementById('login-form').style.display = 'block';
    document.getElementById('welcome').style.display = 'none';
    document.getElementById('admin-panel').style.display = 'none';
    document.getElementById('manager-panel').style.display = 'none';
    document.getElementById('email').value = '';
    document.getElementById('password').value = '';

    // Clear current user
    currentUserEmail = '';
}
