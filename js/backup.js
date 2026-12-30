// ==================== BACKUP SYSTEM ====================
function showBackup() {
    var L = APP.language;
    document.getElementById('pageContent').innerHTML = [
        '<div class="card">',
            '<h2>'+(L==='en'?'Backup & Restore':'ব্যাকআপ ও রিস্টোর')+'</h2>',
            
            '<div style="display: grid; gap: 20px; margin-top: 20px;">',
                '<div class="card" style="background: var(--gradient-1); color: white;">',
                    '<h3>&#x1F4BE; '+(L==='en'?'Local JSON Backup':'লোকাল JSON ব্যাকআপ')+'</h3>',
                    '<p>'+(L==='en'?'Download all your data in JSON format':'আপনার সমস্ত ডাটা JSON ফরম্যাটে ডাউনলোড করুন')+'</p>',
                    '<button class="btn" style="background: white; color: var(--primary);" onclick="backupToJSON()">'+(L==='en'?'Download JSON':'JSON ডাউনলোড')+'</button>',
                '</div>',
                
                '<div class="card" style="background: var(--gradient-2); color: white;">',
                    '<h3>&#x1F4E6; '+(L==='en'?'ZIP Backup':'জিপ ব্যাকআপ')+'</h3>',
                    '<p>'+(L==='en'?'Create a compressed ZIP backup':'কমপ্রেসড জিপ ফরম্যাটে ব্যাকআপ নিন')+'</p>',
                    '<button class="btn" style="background: white; color: var(--primary);" onclick="backupToZip()">'+(L==='en'?'Download ZIP':'জিপ ডাউনলোড')+'</button>',
                '</div>',
                
                '<div class="card" style="background: var(--gradient-3); color: white;">',
                    '<h3>&#x1F4C2; '+(L==='en'?'Restore Data':'ডাটা রিস্টোর')+'</h3>',
                    '<p>'+(L==='en'?'Restore data from a previous JSON backup':'পূর্ববর্তী JSON ব্যাকআপ থেকে ডাটা ফিরিয়ে আনুন')+'</p>',
                    '<input type="file" id="restoreFile" accept=".json" style="display: none;" onchange="restoreFromJSON(event)">',
                    '<button class="btn" style="background: white; color: var(--primary);" onclick="document.getElementById(\'restoreFile\').click()">'+(L==='en'?'Select File':'ফাইল সিলেক্ট করুন')+'</button>',
                    '<p style="margin-top: 10px; font-size: 12px;">&#x26A0;&#xFE0F; '+(L==='en'?'Restore will overwrite current data':'রিস্টোর করলে বর্তমান ডাটা ওভাররাইট হয়ে যাবে')+'</p>',
                '</div>',
                
                '<div class="card" style="background: var(--gradient-4); color: white;">',
                    '<h3>&#x2601;&#xFE0F; '+(L==='en'?'Cloud Backup':'ক্লাউড ব্যাকআপ')+'</h3>',
                    '<p>'+(L==='en'?'Cloud storage backup (coming soon)':'ক্লাউড স্টোরেজে ব্যাকআপ (শীঘ্রই আসছে)')+'</p>',
                    '<button class="btn" style="background: white; color: var(--primary); margin: 5px;" disabled>&#x1F4F1; Google Drive</button>',
                    '<button class="btn" style="background: white; color: var(--primary); margin: 5px;" disabled>&#x1F4F1; Dropbox</button>',
                '</div>',
            '</div>',
            
            '<div style="margin-top: 40px; padding-top: 20px; border-top: 3px solid var(--danger);">',
                '<h2 style="color: var(--danger);">&#x26A0;&#xFE0F; '+(L==='en'?'Danger Zone':'ডেঞ্জার জোন')+'</h2>',
                
                '<div class="card" style="background: #fff5f5; border: 2px solid var(--danger); margin-top: 20px;">',
                    '<div style="display: flex; align-items: center; gap: 15px; flex-wrap: wrap;">',
                        '<div style="flex: 1;">',
                            '<h3 style="color: var(--danger); margin-bottom: 10px;">&#x1F5D1;&#xFE0F; '+(L==='en'?'Delete All Data':'সমস্ত ডাটা মুছে ফেলুন')+'</h3>',
                            '<p style="color: #666; margin-bottom: 10px;">'+(L==='en'?'This will permanently delete all meters, transactions, settings, rent, expenses and backup data.':'এই অপারেশন আপনার সমস্ত মিটার, ট্রানজেকশন, সেটিংস, ভাড়া, খরচ এবং ব্যাকআপ ডাটা স্থায়ীভাবে মুছে ফেলবে।')+'</p>',
                        '</div>',
                        '<button class="btn btn-danger" onclick="showClearDataConfirmation()" style="white-space: nowrap;">&#x1F5D1;&#xFE0F; '+(L==='en'?'Clear All':'সব ক্লিয়ার করুন')+'</button>',
                    '</div>',
                '</div>',
                
                '<div class="card" style="background: #fff8e1; border: 2px solid var(--warning); margin-top: 15px;">',
                    '<div style="display: flex; align-items: center; gap: 15px; flex-wrap: wrap;">',
                        '<div style="flex: 1;">',
                            '<h3 style="color: var(--warning); margin-bottom: 10px;">&#x1F504; '+(L==='en'?'Clear Only Transactions':'শুধু ট্রানজেকশন ক্লিয়ার করুন')+'</h3>',
                            '<p style="color: #666;">'+(L==='en'?'Remove all transactions of the current meter only.':'শুধুমাত্র বর্তমান মিটারের সব ট্রানজেকশন মুছে ফেলুন।')+'</p>',
                        '</div>',
                        '<button class="btn" style="background: var(--warning); color: white; white-space: nowrap;" onclick="clearCurrentMeterTransactions()">&#x1F504; '+(L==='en'?'Clear Transactions':'ট্রানজেকশন ক্লিয়ার')+'</button>',
                    '</div>',
                '</div>',
            '</div>',
        '</div>',
    ].join('');
}

// ==================== BACKUP TO JSON ====================
function backupToJSON() {
    var L = APP.language;
    try {
        // Make sure all meter data is properly structured
        var metersDataCopy = {};
        for (var meterId in APP.metersData) {
            if (APP.metersData.hasOwnProperty(meterId)) {
                var md = APP.metersData[meterId];
                metersDataCopy[meterId] = {
                    transactions: md.transactions || [],
                    monthlyRecharges: md.monthlyRecharges || [],
                    currentBalance: md.currentBalance || 0,
                    totalRecharge: md.totalRecharge || 0,
                    totalExpended: md.totalExpended || 0,
                    lastDemandChargeMonth: md.lastDemandChargeMonth || "",
                    initialBalance: md.initialBalance || 0,
                    meterInfo: md.meterInfo || null,
                    lastUpdated: md.lastUpdated || new Date().toISOString()
                };
            }
        }
        
        // ✅ রেন্ট ডাটা সংগ্রহ
        var rentDataCopy = null;
        if (APP.rentData) {
            rentDataCopy = {
                records: APP.rentData.records || [],
                totalRent: APP.rentData.totalRent || 0,
                totalService: APP.rentData.totalService || 0,
                totalParking: APP.rentData.totalParking || 0,
                totalOverall: APP.rentData.totalOverall || 0
            };
        }
        
        // ✅ এক্সপেন্স ডাটা সংগ্রহ (ইউজার ভিত্তিক)
        var expenseDataCopy = null;
        if (APP.currentUser) {
            var userId = APP.currentUser.id || APP.currentUser.email || 'default';
            var key = 'expenseData_' + userId;
            if (APP[key]) {
                expenseDataCopy = {
                    records: APP[key].records || [],
                    totalBazar: APP[key].totalBazar || 0,
                    totalGas: APP[key].totalGas || 0,
                    totalInternet: APP[key].totalInternet || 0,
                    totalMobile: APP[key].totalMobile || 0,
                    totalElectricity: APP[key].totalElectricity || 0,
                    totalWater: APP[key].totalWater || 0,
                    totalGrocery: APP[key].totalGrocery || 0,
                    totalOther: APP[key].totalOther || 0,
                    totalOverall: APP[key].totalOverall || 0
                };
            }
        }
        
        var backupData = {
            meters: JSON.parse(JSON.stringify(APP.meters)),
            metersData: metersDataCopy,
            activeMeterId: APP.activeMeterId,
            settings: JSON.parse(JSON.stringify(APP.settings)),
            tariffRates: JSON.parse(JSON.stringify(APP.tariffRates)),
            savingsGoal: APP.savingsGoal || 0,
            badges: APP.badges || [],
            language: APP.language || 'bn',
            // ✅ রেন্ট ও এক্সপেন্স যোগ করা হলো
            rentData: rentDataCopy,
            expenseData: expenseDataCopy,
            timestamp: new Date().toISOString(),
            type: "manual_backup",
            version: "2.1"
        };
        
        var jsonString = JSON.stringify(backupData, null, 2);
        var blob = new Blob([jsonString], { type: 'application/json' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = L==='en' ? 'electricity_bill_backup_' + new Date().toISOString().split('T')[0] + '.json' : 'বিদ্যুৎ_বিল_ব্যাকআপ_' + new Date().toISOString().split('T')[0] + '.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast(L==='en'?'Backup downloaded successfully':'ব্যাকআপ সফলভাবে ডাউনলোড হয়েছে', 'success');
    } catch (error) {
        console.error('Backup error:', error);
        showToast((L==='en'?'Backup failed: ':'ব্যাকআপ ব্যর্থ: ') + error.message, 'error');
    }
}

// ==================== RESTORE FROM JSON ====================
function restoreFromJSON(event) {
    var L = APP.language;
    var file = event.target.files[0];
    if (!file) return;
    
    var reader = new FileReader();
    reader.onload = function(e) {
        try {
            var backup = JSON.parse(e.target.result);
            
            if (!backup.metersData && !backup.meters) {
                showToast(L==='en'?'Invalid backup file':'অবৈধ ব্যাকআপ ফাইল', 'error');
                return;
            }
            
            if (!confirm(L==='en'?'Warning! Restore will overwrite all current data. Continue?':'সতর্কতা! রিস্টোর করলে বর্তমান সমস্ত ডাটা ওভাররাইট হয়ে যাবে। কি চালিয়ে যাবেন?')) {
                event.target.value = '';
                return;
            }
            
            // Clear existing data
            APP.meters = [];
            APP.metersData = {};
            APP.activeMeterId = null;
            
            // ✅ রেন্ট ও এক্সপেন্স ক্লিয়ার
            if (APP.rentData) {
                APP.rentData = { records: [], totalRent: 0, totalService: 0, totalParking: 0, totalOverall: 0 };
            }
            if (APP.currentUser) {
                var userId = APP.currentUser.id || APP.currentUser.email || 'default';
                var key = 'expenseData_' + userId;
                if (APP[key]) {
                    APP[key] = { records: [], totalBazar: 0, totalGas: 0, totalInternet: 0, totalMobile: 0, totalElectricity: 0, totalWater: 0, totalGrocery: 0, totalOther: 0, totalOverall: 0 };
                }
            }
            
            // Restore meters
            if (backup.meters && Array.isArray(backup.meters)) {
                APP.meters = JSON.parse(JSON.stringify(backup.meters));
            }
            
            // Restore meters data
            if (backup.metersData) {
                for (var meterId in backup.metersData) {
                    if (backup.metersData.hasOwnProperty(meterId)) {
                        var md = backup.metersData[meterId];
                        APP.metersData[meterId] = {
                            transactions: md.transactions || [],
                            monthlyRecharges: md.monthlyRecharges || [],
                            currentBalance: md.currentBalance || 0,
                            totalRecharge: md.totalRecharge || 0,
                            totalExpended: md.totalExpended || 0,
                            lastDemandChargeMonth: md.lastDemandChargeMonth || "",
                            initialBalance: md.initialBalance || 0,
                            meterInfo: md.meterInfo || null,
                            lastUpdated: md.lastUpdated || new Date().toISOString()
                        };
                    }
                }
            }
            
            // ✅ রেন্ট ডাটা রিস্টোর
            if (backup.rentData) {
                APP.rentData = {
                    records: backup.rentData.records || [],
                    totalRent: backup.rentData.totalRent || 0,
                    totalService: backup.rentData.totalService || 0,
                    totalParking: backup.rentData.totalParking || 0,
                    totalOverall: backup.rentData.totalOverall || 0
                };
                console.log('✅ Rent data restored:', APP.rentData.records.length, 'records');
            }
            
            // ✅ এক্সপেন্স ডাটা রিস্টোর
            if (backup.expenseData && APP.currentUser) {
                var userId = APP.currentUser.id || APP.currentUser.email || 'default';
                var key = 'expenseData_' + userId;
                APP[key] = {
                    records: backup.expenseData.records || [],
                    totalBazar: backup.expenseData.totalBazar || 0,
                    totalGas: backup.expenseData.totalGas || 0,
                    totalInternet: backup.expenseData.totalInternet || 0,
                    totalMobile: backup.expenseData.totalMobile || 0,
                    totalElectricity: backup.expenseData.totalElectricity || 0,
                    totalWater: backup.expenseData.totalWater || 0,
                    totalGrocery: backup.expenseData.totalGrocery || 0,
                    totalOther: backup.expenseData.totalOther || 0,
                    totalOverall: backup.expenseData.totalOverall || 0
                };
                console.log('✅ Expense data restored:', APP[key].records.length, 'records');
            }
            
            // Set active meter
            if (backup.activeMeterId && APP.meters.find(function(m){return m.id===backup.activeMeterId;})) {
                APP.activeMeterId = backup.activeMeterId;
                localStorage.setItem('biddut_activeMeterId', backup.activeMeterId);
            } else if (APP.meters.length > 0) {
                APP.activeMeterId = APP.meters[0].id;
                localStorage.setItem('biddut_activeMeterId', APP.activeMeterId);
            }
            
            // Restore settings
            if (backup.settings) APP.settings = Object.assign({}, APP.settings, backup.settings);
            if (backup.tariffRates) APP.tariffRates = JSON.parse(JSON.stringify(backup.tariffRates));
            if (backup.language) APP.language = backup.language;
            if (backup.savingsGoal !== undefined) APP.savingsGoal = backup.savingsGoal || 0;
            if (backup.badges) APP.badges = backup.badges || [];
            
            // Save to Firebase
            if (typeof saveAllToCloud === 'function') {
                saveAllToCloud().then(function() {
                    console.log('☁️ Data restored and saved to Firebase');
                }).catch(function(err) {
                    console.warn('Backup cloud save failed:', err);
                });
            }
            
            // Apply settings
            if (typeof applySettings === 'function') {
                applySettings();
            }
            
            // Update UI
            if (typeof updateAllSidebarTexts === 'function') {
                updateAllSidebarTexts();
            }
            if (typeof updateSidebarUserInfo === 'function') {
                updateSidebarUserInfo();
            }
            
            // Check badges
            if (typeof checkBadges === 'function') {
                checkBadges();
            }
            
            var totalTransactions = 0;
            for (var mid in APP.metersData) {
                if (APP.metersData.hasOwnProperty(mid)) {
                    totalTransactions += APP.metersData[mid].transactions.length;
                }
            }
            
            var msg = L==='en' ? 
                'Data restored successfully! ' + APP.meters.length + ' meters, ' + totalTransactions + ' transactions.' :
                'ডাটা সফলভাবে রিস্টোর হয়েছে! ' + APP.meters.length + 'টি মিটার, ' + totalTransactions + 'টি ট্রানজেকশন।';
            
            if (APP.rentData && APP.rentData.records && APP.rentData.records.length > 0) {
                msg += L==='en' ? ' Rent: ' + APP.rentData.records.length + ' records.' : ' ভাড়া: ' + APP.rentData.records.length + 'টি রেকর্ড।';
            }
            if (APP.currentUser) {
                var userId = APP.currentUser.id || APP.currentUser.email || 'default';
                var key = 'expenseData_' + userId;
                if (APP[key] && APP[key].records && APP[key].records.length > 0) {
                    msg += L==='en' ? ' Expenses: ' + APP[key].records.length + ' records.' : ' খরচ: ' + APP[key].records.length + 'টি রেকর্ড।';
                }
            }
            
            showToast(msg, 'success');
            event.target.value = '';
            
            setTimeout(function() {
                navigateTo('dashboard');
            }, 500);
            
        } catch (error) {
            console.error('Restore error:', error);
            showToast(L==='en'?'Restore failed: ':'রিস্টোর ব্যর্থ: ' + error.message, 'error');
            event.target.value = '';
        }
    };
    
    reader.onerror = function() {
        showToast(L==='en'?'Failed to read file':'ফাইল পড়তে ব্যর্থ', 'error');
        event.target.value = '';
    };
    
    reader.readAsText(file);
}

// ==================== BACKUP TO ZIP ====================
function backupToZip() {
    var L = APP.language;
    try {
        if (typeof JSZip === 'undefined') {
            showToast(L==='en'?'JSZip library not loaded. Please check internet connection.':'JSZip লাইব্রেরি লোড হয়নি। ইন্টারনেট কানেকশন চেক করুন।', 'error');
            return;
        }
        
        var zip = new JSZip();
        
        // ✅ রেন্ট ডাটা সংগ্রহ
        var rentDataCopy = null;
        if (APP.rentData) {
            rentDataCopy = {
                records: APP.rentData.records || [],
                totalRent: APP.rentData.totalRent || 0,
                totalService: APP.rentData.totalService || 0,
                totalParking: APP.rentData.totalParking || 0,
                totalOverall: APP.rentData.totalOverall || 0
            };
        }
        
        // ✅ এক্সপেন্স ডাটা সংগ্রহ
        var expenseDataCopy = null;
        if (APP.currentUser) {
            var userId = APP.currentUser.id || APP.currentUser.email || 'default';
            var key = 'expenseData_' + userId;
            if (APP[key]) {
                expenseDataCopy = {
                    records: APP[key].records || [],
                    totalBazar: APP[key].totalBazar || 0,
                    totalGas: APP[key].totalGas || 0,
                    totalInternet: APP[key].totalInternet || 0,
                    totalMobile: APP[key].totalMobile || 0,
                    totalElectricity: APP[key].totalElectricity || 0,
                    totalWater: APP[key].totalWater || 0,
                    totalGrocery: APP[key].totalGrocery || 0,
                    totalOther: APP[key].totalOther || 0,
                    totalOverall: APP[key].totalOverall || 0
                };
            }
        }
        
        var backupData = {
            meters: JSON.parse(JSON.stringify(APP.meters)),
            metersData: JSON.parse(JSON.stringify(APP.metersData)),
            activeMeterId: APP.activeMeterId,
            settings: JSON.parse(JSON.stringify(APP.settings)),
            tariffRates: JSON.parse(JSON.stringify(APP.tariffRates)),
            savingsGoal: APP.savingsGoal || 0,
            badges: APP.badges || [],
            language: APP.language || 'bn',
            rentData: rentDataCopy,
            expenseData: expenseDataCopy,
            timestamp: new Date().toISOString(),
            type: "zip_backup",
            version: "2.1"
        };
        
        zip.file('data.json', JSON.stringify(backupData, null, 2));
        
        var readmeText = L==='en' ? 
            'Electricity Bill Management System Backup\n' +
            'Date: ' + new Date().toLocaleString('en-US') + '\n' +
            'Version: 2.1\n\n' +
            'Includes: Meters, Transactions, Rent, Expenses\n\n' +
            'Restore Instructions:\n' +
            '1. Extract ZIP file\n' +
            '2. Use data.json to restore\n' +
            '3. Go to Backup page and select the JSON file' :
            'বিদ্যুৎ বিল ম্যানেজমেন্ট সিস্টেম ব্যাকআপ\n' +
            'তারিখ: ' + new Date().toLocaleString('bn-BD') + '\n' +
            'ভার্সন: 2.1\n\n' +
            'অন্তর্ভুক্ত: মিটার, ট্রানজেকশন, ভাড়া, খরচ\n\n' +
            'রিস্টোর করার নিয়ম:\n' +
            '১. জিপ ফাইল এক্সট্রাক্ট করুন\n' +
            '২. data.json ফাইল ব্যবহার করে রিস্টোর করুন\n' +
            '৩. ব্যাকআপ পেজে গিয়ে JSON ফাইল সিলেক্ট করুন';
        
        zip.file('README.txt', readmeText);
        
        zip.generateAsync({ type: 'blob' }).then(function(content) {
            var url = URL.createObjectURL(content);
            var a = document.createElement('a');
            a.href = url;
            a.download = L==='en' ? 'electricity_bill_zip_'+new Date().toISOString().split('T')[0]+'.zip' : 'বিদ্যুৎ_বিল_জিপ_'+new Date().toISOString().split('T')[0]+'.zip';
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            showToast(L==='en'?'ZIP backup downloaded':'জিপ ব্যাকআপ ডাউনলোড হয়েছে', 'success');
        }).catch(function(error) {
            console.error('ZIP generation error:', error);
            showToast((L==='en'?'ZIP backup failed: ':'জিপ ব্যাকআপ ব্যর্থ: ')+error.message, 'error');
        });
    } catch (error) {
        console.error('ZIP backup error:', error);
        showToast((L==='en'?'ZIP backup failed: ':'জিপ ব্যাকআপ ব্যর্থ: ')+error.message, 'error');
    }
}

// ==================== CLEAR ALL DATA ====================
function showClearDataConfirmation() {
    var L = APP.language;
    document.getElementById('modalContent').innerHTML = [
        '<h2>&#x26A0;&#xFE0F; '+(L==='en'?'Delete All Data':'সমস্ত ডাটা মুছে ফেলুন')+'</h2>',
        '<div style="background: #ffeaa7; padding: 15px; border-radius: 10px; margin: 20px 0; border-left: 4px solid #fdcb6e;">',
            '<p style="color: #d63031; font-weight: bold;">&#x1F534; '+(L==='en'?'Warning!':'সতর্কতা!')+'</p>',
            '<p>'+(L==='en'?'This will permanently delete all meters, transactions, settings, rent, and expenses!':'এই অপারেশন আপনার সমস্ত মিটার, ট্রানজেকশন, সেটিংস, ভাড়া ও খরচের ডাটা চিরতরে মুছে ফেলবে!')+'</p>',
        '</div>',
        '<div class="form-group">',
            '<label>'+(L==='en'?'Type "DELETE" or "ডিলিট" to confirm:':'নিশ্চিত করতে "DELETE" বা "ডিলিট" লিখুন:')+'</label>',
            '<input type="text" class="form-control" id="confirmText" placeholder="'+(L==='en'?'Type DELETE':'DELETE বা ডিলিট লিখুন')+'" autocomplete="off" style="font-size: 16px;">',
        '</div>',
        '<div style="margin: 15px 0;">',
            '<label style="display: flex; align-items: center; gap: 8px; cursor: pointer; color: var(--danger); font-weight: 600;">',
                '<input type="checkbox" id="instantConfirmCheck" onchange="toggleClearBtnByCheck(this.checked)">',
                '<span>'+(L==='en'?'I confirm deleting all data permanently':'হ্যাঁ, আমি সব ডাটা স্থায়ীভাবে মুছে ফেলতে সম্মত')+'</span>',
            '</label>',
        '</div>',
        '<div style="display: flex; gap: 10px; margin-top: 20px;">',
            '<button class="btn btn-danger" onclick="clearAllData()" id="clearDataBtn" disabled style="opacity: 0.5;">&#x1F5D1;&#xFE0F; '+(L==='en'?'Delete All Data':'সব ডাটা মুছুন')+'</button>',
            '<button class="btn btn-outline" onclick="closeModal()">'+(L==='en'?'Cancel':'বাতিল')+'</button>',
        '</div>',
    ].join('');
    
    setTimeout(function() {
        var confirmInput = document.getElementById('confirmText');
        var clearBtn = document.getElementById('clearDataBtn');
        if (confirmInput && clearBtn) {
            confirmInput.addEventListener('input', function(e) {
                var val = (e.target.value || '').trim().toLowerCase();
                if (val === 'delete' || val === 'ডিলিট') {
                    clearBtn.disabled = false;
                    clearBtn.style.opacity = '1';
                    clearBtn.style.cursor = 'pointer';
                } else {
                    var chk = document.getElementById('instantConfirmCheck');
                    if (!chk || !chk.checked) {
                        clearBtn.disabled = true;
                        clearBtn.style.opacity = '0.5';
                        clearBtn.style.cursor = 'default';
                    }
                }
            });
            confirmInput.focus();
        }
    }, 100);
    document.getElementById('modal').classList.add('active');
}

function toggleClearBtnByCheck(checked) {
    var clearBtn = document.getElementById('clearDataBtn');
    if (!clearBtn) return;
    if (checked) {
        clearBtn.disabled = false;
        clearBtn.style.opacity = '1';
        clearBtn.style.cursor = 'pointer';
    } else {
        var confirmInput = document.getElementById('confirmText');
        var val = confirmInput ? (confirmInput.value || '').trim().toLowerCase() : '';
        if (val !== 'delete' && val !== 'ডিলিট') {
            clearBtn.disabled = true;
            clearBtn.style.opacity = '0.5';
            clearBtn.style.cursor = 'default';
        }
    }
}

function clearAllData() {
    var L = APP.language;
    var confirmText = document.getElementById('confirmText');
    var chk = document.getElementById('instantConfirmCheck');
    var val = confirmText ? (confirmText.value || '').trim().toLowerCase() : '';
    var isConfirmed = (val === 'delete' || val === 'ডিলিট') || (chk && chk.checked);

    if (!isConfirmed) {
        showToast(L==='en'?'Please type DELETE or check the box':'"DELETE" লিখুন অথবা বক্সে টিক দিন', 'error');
        return;
    }
    
    if (!confirm(L==='en'?'Final confirmation! Delete all data?':'শেষবার নিশ্চিত করুন! সমস্ত ডাটা মুছে ফেলবেন?')) return;
    
    try {
        // Clear all local app memory
        APP.meters = [];
        APP.metersData = {};
        APP.activeMeterId = null;
        
        // Clear rent & expense
        APP.rentData = { records: [], totalRent: 0, totalService: 0, totalParking: 0, totalOverall: 0 };
        if (APP.currentUser) {
            var userId = APP.currentUser.id || APP.currentUser.email || 'default';
            var key = 'expenseData_' + userId;
            APP[key] = { records: [], totalBazar: 0, totalGas: 0, totalInternet: 0, totalMobile: 0, totalElectricity: 0, totalWater: 0, totalGrocery: 0, totalOther: 0, totalOverall: 0 };
        }
        
        APP.settings = {
            vatRate: 5,
            rebateRate: 1,
            sanctionedLoad: 7,
            sanctionedTaka: 42,
            demandCharge: 294,
            darkMode: false,
            highContrast: false,
            fontSize: 14,
            autoBackupTime: '02:00',
            retentionDays: 30
        };
        APP.tariffRates = [
            { range: [0, 50], rate: 4.63, name: "Lifeline" },
            { range: [51, 75], rate: 5.26, name: "1st Slab" },
            { range: [76, 200], rate: 8.50, name: "2nd Slab" },
            { range: [201, 300], rate: 9.10, name: "3rd Slab" },
            { range: [301, 400], rate: 9.62, name: "4th Slab" },
            { range: [401, 600], rate: 15.01, name: "5th Slab" },
            { range: [601, null], rate: 17.35, name: "6th Slab" }
        ];
        APP.savingsGoal = 0;
        APP.badges = [];

        // Clear local storage completely
        try {
            localStorage.removeItem('biddut_activeMeterId');
            localStorage.removeItem('biddut_meters');
            localStorage.removeItem('biddut_metersData');
        } catch(e) {}
        
        // Clear cloud Firebase permanently
        if (typeof database !== 'undefined' && database && APP.currentUser) {
            var userEmail = APP.currentUser.email.replace(/[.#$\/\[\]]/g, '_');
            database.ref('users/' + userEmail + '/meters').set(null).catch(function(e){ console.warn(e); });
            database.ref('users/' + userEmail + '/app').set({
                meters: [],
                activeMeterId: '',
                settings: APP.settings,
                rentData: { records: [], totalRent: 0, totalService: 0, totalParking: 0, totalOverall: 0 },
                expenseData: { records: [], totalOverall: 0 }
            }).catch(function(e){ console.warn(e); });
        }
        
        closeModal();
        showToast(L==='en'?'All data cleared successfully!':'সমস্ত ডাটা সফলভাবে মুছে ফেলা হয়েছে!', 'success');
        setTimeout(function() {
            navigateTo('meters');
        }, 400);
    } catch (error) {
        console.error('Clear data error:', error);
        showToast((L==='en'?'Failed: ':'ব্যর্থ: ')+error.message, 'error');
        closeModal();
    }
}

// ==================== CLEAR CURRENT METER TRANSACTIONS ====================
function clearCurrentMeterTransactions() {
    var L = APP.language;
    if (!APP.activeMeterId) {
        showToast(L==='en'?'No meter selected':'কোন মিটার সিলেক্ট করা নেই', 'error');
        return;
    }
    
    var meter = APP.meters.find(function(m) {
        return m.id === APP.activeMeterId;
    });
    if (!meter) return;
    
    var mName = (typeof getMeterDisplayName === 'function') ? getMeterDisplayName(meter) : meter.name;
    if (!confirm(L==='en'?'Clear all transactions of "'+mName+'"?':'"'+mName+'" মিটারের সব ট্রানজেকশন মুছে ফেলবেন?')) return;
    
    try {
        if (APP.metersData[APP.activeMeterId]) {
            APP.metersData[APP.activeMeterId].transactions = [];
            APP.metersData[APP.activeMeterId].currentBalance = 0;
            APP.metersData[APP.activeMeterId].totalRecharge = 0;
            APP.metersData[APP.activeMeterId].totalExpended = 0;
            APP.metersData[APP.activeMeterId].monthlyRecharges = [];
            APP.metersData[APP.activeMeterId].lastUpdated = new Date().toISOString();
            
            saveData();
            if (typeof syncAllToCloud === 'function') {
                syncAllToCloud();
            }
            
            showToast(L==='en'?'Transactions cleared':'ট্রানজেকশন ক্লিয়ার হয়েছে', 'success');
            navigateTo('dashboard');
        }
    } catch (error) {
        console.error('Clear transactions error:', error);
        showToast((L==='en'?'Failed: ':'ব্যর্থ: ')+error.message, 'error');
    }
}

// ==================== SAVE TO FIREBASE ====================
function saveToFirebase() {
    if (typeof database === "undefined" || !database) {
        console.warn("Firebase not available, saving locally only");
        return;
    }
    
    if (!APP.currentUser) {
        console.warn("No user logged in");
        return;
    }
    
    var userEmail = APP.currentUser.email.replace(/[.#$\/\[\]]/g, '_');
    var deviceId = getDeviceId ? getDeviceId() : 'device_' + Date.now();
    var timestamp = firebase.database.ServerValue.TIMESTAMP;
    
    // Prepare meters data for cloud
    var metersDataForCloud = {};
    for (var meterId in APP.metersData) {
        if (APP.metersData.hasOwnProperty(meterId)) {
            var md = APP.metersData[meterId];
            metersDataForCloud[meterId.replace(/[.#$\/\[\]]/g, '_')] = {
                meterInfo: md.meterInfo || null,
                transactions: md.transactions || [],
                monthlyRecharges: md.monthlyRecharges || [],
                currentBalance: md.currentBalance || 0,
                totalRecharge: md.totalRecharge || 0,
                totalExpended: md.totalExpended || 0,
                lastDemandChargeMonth: md.lastDemandChargeMonth || "",
                initialBalance: md.initialBalance || 0,
                lastModifiedBy: APP.currentUser.email,
                lastModifiedDevice: deviceId,
                lastModifiedAt: timestamp
            };
        }
    }
    
    // 1. App data save
    var appRef = database.ref('users/' + userEmail + '/app');
    appRef.update({
        activeMeterId: APP.activeMeterId || '',
        settings: APP.settings,
        tariffRates: APP.tariffRates,
        savingsGoal: APP.savingsGoal || 0,
        badges: APP.badges || [],
        language: APP.language || 'bn',
        meters: APP.meters,
        rentData: APP.rentData || null,
        expenseData: APP.currentUser ? APP['expenseData_' + (APP.currentUser.id || APP.currentUser.email || 'default')] : null,
        lastModifiedBy: APP.currentUser.email,
        lastModifiedDevice: deviceId,
        lastModifiedAt: timestamp
    }).catch(function(error) {
        console.error('App save error:', error);
    });
    
    // 2. Meters data save
    var metersRef = database.ref('users/' + userEmail + '/meters');
    metersRef.update(metersDataForCloud).catch(function(error) {
        console.error('Meters save error:', error);
    });
    
    console.log('☁️ Data saved to Firebase successfully');
}