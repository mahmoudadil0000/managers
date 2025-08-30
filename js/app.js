
let currentUserEmail = '';

// Check for saved login state on page load
window.addEventListener('DOMContentLoaded', function() {
    const savedUser = localStorage.getItem('currentUser');
    const savedRole = localStorage.getItem('userRole');

    if (savedUser && savedRole) {
        currentUserEmail = savedUser;
        showWelcomeScreen(savedRole);
    }
});

async function login() {
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
        const userCredential = await window.firebaseAuth2.signInWithEmailAndPassword(window.firebaseAuth, email, password);
        const user = userCredential.user;
        
        let role = 'user';
        
        // Check if user is admin
        if (email === window.ADMIN_EMAIL) {
            role = 'admin';
        } else {
            // Check if user is manager
            const { collection, query, where, getDocs } = window.firebaseCollections;
            const managerQuery = query(collection(window.firebaseDb, 'managers'), where('email', '==', email));
            const managerSnapshot = await getDocs(managerQuery);
            
            if (!managerSnapshot.empty) {
                role = 'manager';
            } else {
                // If user is not admin or manager, sign them out and deny access
                await window.firebaseAuth2.signOut(window.firebaseAuth);
                throw new Error('Access denied. Only administrators and managers can sign in.');
            }
        }

        currentUserEmail = email;
        localStorage.setItem('currentUser', email);
        localStorage.setItem('userRole', role);
        
        showWelcomeScreen(role);

    } catch (error) {
        alert('Invalid credentials or access denied');
    }
}

function showWelcomeScreen(role) {
    document.getElementById('login-form').classList.add('hidden');
    document.getElementById('welcome').classList.remove('hidden');
    document.getElementById('welcome-message').textContent = `Welcome ${role}!`;

    if (role === 'admin') {
        document.getElementById('admin-panel').classList.remove('hidden');
        loadUsers();
        loadVIPCodes();
    } else if (role === 'manager') {
        document.getElementById('manager-panel').classList.remove('hidden');
        loadManagerVIPCodes();
    }
}

async function loadUsers() {
    try {
        const { collection, getDocs } = window.firebaseCollections;
        
        // Load users
        const usersSnapshot = await getDocs(collection(window.firebaseDb, 'users'));
        const users = [];
        usersSnapshot.forEach((doc) => {
            users.push({ id: doc.id, ...doc.data() });
        });

        // Load managers
        const managersSnapshot = await getDocs(collection(window.firebaseDb, 'managers'));
        const managers = [];
        managersSnapshot.forEach((doc) => {
            managers.push({ id: doc.id, ...doc.data() });
        });

        const usersList = document.getElementById('users-list');
        const managersList = document.getElementById('managers-list');
        const managerSelect = document.getElementById('manager-select');

        usersList.innerHTML = users.map(user => 
            `<div>
                <span>${user['الايميل'] || user.email || 'No email'} - ${user['الاسم الكامل'] || user.name || 'No name'}</span>
                <button onclick="promoteUser('${user['الايميل'] || user.email}', '${user['الاسم الكامل'] || user.name}')">Make Manager</button>
            </div>`
        ).join('');

        managersList.innerHTML = managers.map(manager => 
            `<div class="code-item">
                <strong>${manager.name}</strong> - ${manager.email}
                <button onclick="previewManagerCodes('${manager.email}', '${manager.name}')" style="margin-left: 10px; background: #007bff; color: white; padding: 5px 10px; border: none; cursor: pointer;">Preview</button>
                <br><small>Promoted: ${new Date(manager.promotedAt).toLocaleString()}</small>
            </div>`
        ).join('');

        managerSelect.innerHTML = '<option value="">Save to Library</option>' + 
            managers.map(manager => 
                `<option value="${manager.email}">${manager.name} (${manager.email})</option>`
            ).join('');
            
    } catch (error) {
        console.error('Error loading users:', error);
    }
}

async function promoteUser(email, name) {
    try {
        const { collection, addDoc } = window.firebaseCollections;
        
        await addDoc(collection(window.firebaseDb, 'managers'), {
            email: email,
            name: name,
            promotedAt: new Date().toISOString(),
            promotedBy: window.ADMIN_EMAIL
        });
        
        alert(`User ${email} promoted to manager`);
        await loadUsers();
    } catch (error) {
        alert('Error promoting user');
    }
}

async function generateVIPCode() {
    const assignedTo = document.getElementById('manager-select').value;

    try {
        const { collection, addDoc } = window.firebaseCollections;
        
        const code = 'VIP-' + Math.random().toString(36).substring(2, 15);
        
        await addDoc(collection(window.firebaseDb, 'vipcodes'), {
            code: code,
            createdAt: new Date().toISOString(),
            createdBy: window.ADMIN_EMAIL,
            assignedTo: assignedTo || null,
            sentAt: assignedTo ? new Date().toISOString() : null,
            used: false,
            expired: false
        });

        document.getElementById('vip-code-display').innerHTML = 
            `<strong>${assignedTo ? `VIP code generated and sent to ${assignedTo}` : 'VIP code generated and saved to library'}</strong><br><small>Code: ${code}</small>`;
        
        await loadVIPCodes();
    } catch (error) {
        alert('Error generating VIP code');
    }
}

async function loadVIPCodes() {
    try {
        const { collection, getDocs, orderBy, query } = window.firebaseCollections;
        
        const vipCodesQuery = query(collection(window.firebaseDb, 'vipcodes'), orderBy('createdAt', 'desc'));
        const vipCodesSnapshot = await getDocs(vipCodesQuery);
        const codes = [];
        vipCodesSnapshot.forEach((doc) => {
            codes.push({ id: doc.id, ...doc.data() });
        });

        // Load managers for dropdown
        const managersSnapshot = await getDocs(collection(window.firebaseDb, 'managers'));
        const managers = [];
        managersSnapshot.forEach((doc) => {
            managers.push({ id: doc.id, ...doc.data() });
        });

        const vipCodesList = document.getElementById('vip-codes-list');

        vipCodesList.innerHTML = codes.map(code => {
            const status = code.expired ? 'Expired' : (code.used ? 'Used' : 'Available');
            const statusColor = code.expired ? 'red' : (code.used ? 'orange' : 'green');
            const usedInfo = code.used ? ` by ${code.usedBy}` : '';
            const assignedInfo = code.assignedTo ? ` (Assigned to ${code.assignedTo})` : ' (In Library)';

            return `<div class="code-item">
                <strong>Code: ${code.code}</strong>
                <span style="color: ${statusColor}">[${status}${usedInfo}]</span>
                ${assignedInfo}<br>
                <small>Created: ${new Date(code.createdAt).toLocaleString()}</small>
                ${!code.assignedTo && !code.used && !code.expired ? 
                    `<br><select id="send-to-${code.id}">
                        <option value="">Select Manager</option>
                        ${managers.map(m => `<option value="${m.email}">${m.name}</option>`).join('')}
                    </select>
                    <button onclick="sendVIPCode('${code.id}')">Send</button>` : ''}
                ${!code.used && !code.expired ? 
                    `<button onclick="expireVIPCode('${code.id}')" style="margin-left: 10px; background: red; color: white;">Expire</button>` : ''}
            </div>`;
        }).join('');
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
        const { doc, updateDoc } = window.firebaseCollections;
        
        await updateDoc(doc(window.firebaseDb, 'vipcodes', codeId), {
            assignedTo: managerEmail,
            sentAt: new Date().toISOString()
        });

        alert(`VIP code sent to ${managerEmail}`);
        await loadVIPCodes();
    } catch (error) {
        alert('Error sending VIP code');
    }
}

async function expireVIPCode(codeId) {
    if (!confirm('Are you sure you want to expire this VIP code?')) {
        return;
    }

    try {
        const { doc, updateDoc } = window.firebaseCollections;
        
        await updateDoc(doc(window.firebaseDb, 'vipcodes', codeId), {
            expired: true,
            expiredAt: new Date().toISOString()
        });

        alert('VIP code expired successfully');
        await loadVIPCodes();
    } catch (error) {
        alert('Error expiring VIP code');
    }
}

async function loadManagerVIPCodes() {
    try {
        const { collection, query, where, getDocs } = window.firebaseCollections;
        
        const managerCodesQuery = query(
            collection(window.firebaseDb, 'vipcodes'), 
            where('assignedTo', '==', currentUserEmail)
        );
        const codesSnapshot = await getDocs(managerCodesQuery);
        const codes = [];
        codesSnapshot.forEach((doc) => {
            codes.push({ id: doc.id, ...doc.data() });
        });

        const managerVipCodes = document.getElementById('manager-vip-codes');

        managerVipCodes.innerHTML = codes.map(code => {
            const status = code.expired ? 'Expired' : (code.used ? 'Used' : 'Available');
            const statusColor = code.expired ? 'red' : (code.used ? 'orange' : 'green');
            const usedInfo = code.used ? ` by ${code.usedBy}` : '';

            return `<div class="code-item">
                <strong>Code: ${code.code}</strong>
                <span style="color: ${statusColor}">[${status}${usedInfo}]</span><br>
                <small>Received: ${code.sentAt ? new Date(code.sentAt).toLocaleString() : 'N/A'}</small>
            </div>`;
        }).join('') || '<p>No VIP codes assigned to you.</p>';
    } catch (error) {
        console.error('Error loading manager VIP codes:', error);
    }
}

async function previewManagerCodes(managerEmail, managerName) {
    try {
        const { collection, query, where, getDocs } = window.firebaseCollections;
        
        const managerCodesQuery = query(
            collection(window.firebaseDb, 'vipcodes'), 
            where('assignedTo', '==', managerEmail)
        );
        const codesSnapshot = await getDocs(managerCodesQuery);
        const codes = [];
        codesSnapshot.forEach((doc) => {
            codes.push({ id: doc.id, ...doc.data() });
        });

        const preview = codes.map(code => {
            let status = 'Available';
            if (code.expired) {
                status = 'Expired';
            } else if (code.used) {
                status = 'Used';
            }
            
            const createdDate = new Date(code.createdAt).toLocaleDateString('en-CA'); // YYYY/MM/DD format
            return `${code.code} [${status}] - Produced: ${createdDate}`;
        }).join('\n');
        
        alert(`Preview for ${managerName}:\n${preview || 'No VIP codes assigned.'}`);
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
        const { collection, query, where, getDocs } = window.firebaseCollections;
        
        const userQuery = query(collection(window.firebaseDb, 'users'), where('الايميل', '==', email));
        const userSnapshot = await getDocs(userQuery);
        
        if (!userSnapshot.empty) {
            const userData = userSnapshot.docs[0].data();
            const hasVip = userData.vipStatus === true;
            
            if (hasVip) {
                messageDiv.innerHTML = '<span style="color: orange;">المستخدم موجود ولديه VIP بالفعل</span>';
            } else {
                checkedUserData = { email: email, name: userData['الاسم الكامل'] || email };
                document.getElementById('confirmed-user-email').textContent = email;
                document.getElementById('step1-check-email').classList.add('hidden');
                document.getElementById('step2-vip-activation').classList.remove('hidden');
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
    document.getElementById('step1-check-email').classList.remove('hidden');
    document.getElementById('step2-vip-activation').classList.add('hidden');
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
        const { collection, query, where, getDocs, doc, updateDoc } = window.firebaseCollections;
        
        // Check if VIP code exists and is valid
        const vipQuery = query(collection(window.firebaseDb, 'vipcodes'), where('code', '==', code));
        const vipSnapshot = await getDocs(vipQuery);
        
        if (vipSnapshot.empty) {
            throw new Error('كود VIP غير موجود');
        }
        
        const vipDoc = vipSnapshot.docs[0];
        const vipData = vipDoc.data();
        
        if (vipData.used) {
            throw new Error('كود VIP مستخدم بالفعل');
        }
        
        if (vipData.expired) {
            throw new Error('كود VIP منتهي الصلاحية');
        }
        
        if (vipData.assignedTo && vipData.assignedTo !== currentUserEmail) {
            throw new Error('كود VIP غير مخصص لك');
        }

        // Update VIP code as used
        await updateDoc(doc(window.firebaseDb, 'vipcodes', vipDoc.id), {
            used: true,
            usedAt: new Date().toISOString(),
            usedBy: checkedUserData.email,
            usedByManager: currentUserEmail
        });

        // Update user VIP status
        const userQuery = query(collection(window.firebaseDb, 'users'), where('الايميل', '==', checkedUserData.email));
        const userSnapshot = await getDocs(userQuery);
        
        if (!userSnapshot.empty) {
            const userDoc = userSnapshot.docs[0];
            await updateDoc(doc(window.firebaseDb, 'users', userDoc.id), {
                vipStatus: true,
                vipActivatedAt: new Date().toISOString(),
                vipActivatedBy: currentUserEmail
            });
        }

        messageDiv.innerHTML = '<span style="color: green;">تم تفعيل VIP بنجاح</span>';
        document.getElementById('vip-code').value = '';
        await loadManagerVIPCodes();

        setTimeout(() => {
            goBackToStep1();
        }, 2000);

    } catch (error) {
        messageDiv.innerHTML = `<span style="color: red;">${error.message}</span>`;
    }
}

function toggleUsersSection() {
    const usersSection = document.getElementById('users-section');
    const toggleIcon = document.getElementById('users-toggle-icon');
    
    if (usersSection.classList.contains('hidden')) {
        usersSection.classList.remove('hidden');
        toggleIcon.textContent = '▼';
    } else {
        usersSection.classList.add('hidden');
        toggleIcon.textContent = '▶';
    }
}

function logout() {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('userRole');

    document.getElementById('login-form').classList.remove('hidden');
    document.getElementById('welcome').classList.add('hidden');
    document.getElementById('admin-panel').classList.add('hidden');
    document.getElementById('manager-panel').classList.add('hidden');
    document.getElementById('email').value = '';
    document.getElementById('password').value = '';

    currentUserEmail = '';
}
