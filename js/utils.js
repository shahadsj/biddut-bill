function formatToBengaliNumerals(num) {
    if (num === undefined || num === null) return '';
    var L = (typeof APP !== 'undefined' && APP.language) ? APP.language : 'bn';
    if (L === 'en') return String(num);
    var bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
    return String(num).replace(/[0-9]/g, function(d) {
        return bnDigits[d];
    });
}

// ==================== BENGALI TO ENGLISH NUMERAL CONVERTER ====================
function convertBengaliToEnglishNumerals(str) {
    if (str === undefined || str === null) return '';
    var bnToEn = { '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9' };
    return String(str).replace(/[০-৯]/g, function(d) {
        return bnToEn[d] || d;
    });
}

// ==================== BENGALI TO ENGLISH TRANSLITERATOR ====================
var bnNameMap = {
    // Titles & Honorifics
    'এমডি.': 'Md.', 'এমডি': 'Md.', 'মোঃ': 'Md.', 'মো:': 'Md.', 'মো.': 'Md.',
    'মুহাম্মদ': 'Muhammad', 'মোহাম্মদ': 'Mohammad',
    'জনাব': 'Mr.', 'জনাবা': 'Mrs.',
    'বেগম': 'Begum', 'খান': 'Khan', 'আক্তার': 'Akter', 'খাতুন': 'Khatun',
    'চৌধুরী': 'Chowdhury', 'মিয়া': 'Miah', 'মোল্লা': 'Molla', 'শেখ': 'Sheikh', 'সৈয়দ': 'Syed',
    
    // Common Given / Family Names
    'মশিউর': 'Mashiur', 'রহমান': 'Rahman', 'হাবিবুর': 'Habibur', 'মকসুদা': 'Maksuda',
    'আব্দুল': 'Abdul', 'মালেক': 'Malek', 'সিদ্দিক': 'Siddek', 'আবু বক্কর': 'Abu Bakkar',
    'আবু': 'Abu', 'বক্কর': 'Bakkar', 'শাহেদ': 'Shahed', 'হাসান': 'Hasan',
    'হোসেন': 'Hossain', 'আলী': 'Ali', 'আহমেদ': 'Ahmed', 'করিম': 'Karim',
    'রফিক': 'Rafiq', 'শফিক': 'Shafiq', 'শরীফ': 'Sharif', 'সাকিব': 'Sakib',
    'তানভীর': 'Tanvir', 'ফারুক': 'Faruk', 'তারেক': 'Tarek', 'কামাল': 'Kamal',
    'জামাল': 'Jamal', 'আলম': 'Alam', 'জাহাঙ্গীর': 'Jahangir', 'ফাতেমা': 'Fatema',
    'আয়েশা': 'Ayesha', 'নাসরিন': 'Nasrin', 'সালমা': 'Salma', 'রুমানা': 'Rumana',
    'শাবানা': 'Shabana', 'ইয়াসমিন': 'Yasmin', 'রোজী': 'Rozy', 'নাহার': 'Nahar',
    'জাহান': 'Jahan', 'কবির': 'Kabir', 'মাহমুদ': 'Mahmud', 'রাশেদ': 'Rashed',
    'সাইফুল': 'Saiful', 'ইসলাম': 'Islam', 'শহিদুল': 'Shahidul', 'মনিরুল': 'Monirul',
    'আরিফ': 'Arif', 'নাজমুল': 'Nazmul', 'জাকির': 'Zakir', 'মাসুম': 'Masum',
    'ইমরান': 'Imran', 'সোহেল': 'Sohel', 'রুবেল': 'Rubel', 'সুমন': 'Sumon',
    
    // Common Meter / Place Labels
    'বাড়ি': 'Home', 'বাসা': 'Home', 'দোকান': 'Shop', 'অফিস': 'Office',
    'ফ্ল্যাট': 'Flat', 'তলা': 'Floor', 'মিটার': 'Meter',
    '১ম': '1st', '২য়': '2nd', '২য়': '2nd', '৩য়': '3rd', '৩য়': '3rd', '৪র্থ': '4th', '৫ম': '5th',
    'ভাড়াটিয়া': 'Tenant', 'ভাড়া': 'Rent'
};

function phoneticBengaliToEnglish(word) {
    if (!/[\u0980-\u09FF]/.test(word)) return word;
    var vowels = { 'অ':'o','আ':'a','ই':'i','ঈ':'i','উ':'u','ঊ':'u','ঋ':'ri','এ':'e','ঐ':'oi','ও':'o','ঔ':'ou' };
    var kars = { 'া':'a','ি':'i','ী':'i','ু':'u','ূ':'u','ৃ':'ri','ে':'e','ৈ':'oi','ো':'o','ৌ':'ou','্':'' };
    var consonants = {
        'ক':'k','খ':'kh','গ':'g','ঘ':'gh','ঙ':'ng','চ':'ch','ছ':'chh','জ':'j','ঝ':'jh','ঞ':'n',
        'ট':'t','ঠ':'th','ড':'d','ঢ':'dh','ণ':'n','ত':'t','থ':'th','দ':'d','ধ':'dh','ন':'n',
        'প':'p','ফ':'f','ব':'b','ভ':'bh','ম':'m','য':'j','র':'r','ল':'l','শ':'sh','ষ':'sh','স':'s','হ':'h',
        'ড়':'r','ঢ়':'rh','য়':'y','ৎ':'t','ং':'ng','ঃ':'h','ঁ':''
    };
    var res = '';
    for (var i = 0; i < word.length; i++) {
        var ch = word[i];
        var next = word[i + 1];
        if (vowels[ch]) {
            res += vowels[ch];
        } else if (consonants[ch]) {
            var c = consonants[ch];
            if (next && kars[next] !== undefined) {
                res += c + kars[next];
                i++;
            } else if (next === '্') {
                res += c;
                i++;
            } else {
                res += c + (i === word.length - 1 ? '' : 'a');
            }
        } else if (kars[ch]) {
            res += kars[ch];
        } else {
            res += ch;
        }
    }
    return res.charAt(0).toUpperCase() + res.slice(1);
}

function transliterateBnToEn(text) {
    if (!text || typeof text !== 'string') return text || '';
    if (!/[\u0980-\u09FF]/.test(text)) return text;
    var words = text.split(/(\s+)/);
    var translatedWords = words.map(function(word) {
        var clean = word.trim();
        if (!clean) return word;
        var hasDot = clean.endsWith('.');
        var base = hasDot ? clean.slice(0, -1) : clean;
        if (bnNameMap[clean]) {
            return bnNameMap[clean];
        } else if (bnNameMap[base]) {
            var val = bnNameMap[base];
            return (hasDot && !val.endsWith('.')) ? val + '.' : val;
        } else {
            return phoneticBengaliToEnglish(clean);
        }
    });
    return translatedWords.join('');
}

// ==================== UNIFIED METER DISPLAY NAME ====================
function getMeterDisplayName(meter) {
    if (!meter) return 'Unknown';
    var L = (typeof APP !== 'undefined' && APP.language) ? APP.language : 'bn';
    if (L === 'en') {
        if (meter.name && !/[\u0980-\u09FF]/.test(meter.name)) {
            return meter.name;
        }
        var nameToConvert = meter.name || meter.nameBn || 'Unknown';
        return transliterateBnToEn(nameToConvert);
    }
    return meter.nameBn || meter.name || 'Unknown';
}

function escapeHtml(s) {
    if (!s) return "";
    return s.replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/'/g, "&#039;").replace(/"/g, "&quot;");
}

function __(k) {
    var l = APP.language || "bn";
    return APP.translations && APP.translations[l] && APP.translations[l][k] ? APP.translations[l][k] : 
           APP.translations && APP.translations["bn"] && APP.translations["bn"][k] ? APP.translations["bn"][k] : k;
}

// ==================== UTILITY FUNCTIONS ====================
function calculateBalance(meterId) {
    var meterData = APP.metersData[meterId];
    if (!meterData) return 0;
    return meterData.currentBalance || 0;
}

function getTotalRecharge(meterId) {
    var meterData = APP.metersData[meterId];
    if (!meterData) return 0;
    return meterData.totalRecharge || 0;
}

function getTotalExpense(meterId) {
    var meterData = APP.metersData[meterId];
    if (!meterData) return 0;
    return meterData.totalExpended || 0;
}

function getLastExpense(meterId) {
    var meterData = APP.metersData[meterId];
    if (!meterData || !meterData.transactions) return 0;
    var bills = meterData.transactions
        .filter(function(t) { return t.type === 'electricity_bill' || t.type === 'bill'; })
        .sort(function(a, b) {
            if (typeof compareTxChronological === 'function') return compareTxChronological(b, a);
            return parseTxDate(b.date || b.timestamp) - parseTxDate(a.date || a.timestamp);
        });
    return bills.length > 0 ? bills[0].amount : 0;
}

function getRecentTransactions(meterId, count) {
    var meterData = APP.metersData[meterId];
    if (!meterData || !meterData.transactions) return [];
    return meterData.transactions
        .slice()
        .sort(function(a, b) {
            if (typeof compareTxChronological === 'function') return compareTxChronological(b, a);
            return parseTxDate(b.date || b.timestamp) - parseTxDate(a.date || a.timestamp);
        })
        .slice(0, count || 5);
}

function calculateBillFromUnits(units) {
    var total = 0;
    var remaining = units;
    var tariffRates = APP.tariffRates || [];
    for (var i = 0; i < tariffRates.length; i++) {
        var slab = tariffRates[i];
        var min = slab.range[0], max = slab.range[1];
        var slabUnits = (max === null || max === undefined) ? remaining : Math.min(remaining, max - min + 1);
        if (slabUnits > 0) { total += slabUnits * slab.rate; remaining -= slabUnits; }
        if (remaining <= 0) break;
    }
    return total + (APP.settings.demandCharge || 0);
}

function calculateUnitsFromTaka(taka) {
    var demandCharge = APP.settings.demandCharge || 0;
    var usableTaka = Math.max(0, taka - demandCharge);
    if (usableTaka <= 0) return 0;
    var tariffRates = APP.tariffRates || [];
    var units = 0;
    var remainingTaka = usableTaka;
    for (var i = 0; i < tariffRates.length; i++) {
        var slab = tariffRates[i];
        var min = slab.range[0], max = slab.range[1];
        var maxUnitsInSlab = (max === null || max === undefined) ? Infinity : max - min + 1;
        var costForFullSlab = maxUnitsInSlab === Infinity ? Infinity : maxUnitsInSlab * slab.rate;
        var takaForThisSlab = Math.min(remainingTaka, costForFullSlab);
        units += takaForThisSlab / slab.rate;
        remainingTaka -= takaForThisSlab;
        if (remainingTaka <= 0) break;
    }
    return units;
}

// ==================== DATE FORMATTING HELPERS ====================
// Format: DD/MMM/YYYY (e.g. 11/Nov/2026)

function parseTxDate(dateInput) {
    if (!dateInput) return new Date();
    if (dateInput instanceof Date) return dateInput;
    try {
        var str = String(dateInput).trim();
        // Check ISO format YYYY-MM-DD
        if (str.indexOf('T') !== -1 || (str.indexOf('-') !== -1 && str.split('-').length === 3)) {
            var parts = str.split('T')[0].split('-');
            if (parts.length === 3) {
                var y = Number.parseInt(typeof convertBanglaToEnglish === 'function' ? convertBanglaToEnglish(parts[0].trim()) : parts[0].trim(), 10);
                var m = Number.parseInt(typeof convertBanglaToEnglish === 'function' ? convertBanglaToEnglish(parts[1].trim()) : parts[1].trim(), 10);
                var d = Number.parseInt(typeof convertBanglaToEnglish === 'function' ? convertBanglaToEnglish(parts[2].trim()) : parts[2].trim(), 10);
                if (!Number.isNaN(y) && !Number.isNaN(m) && !Number.isNaN(d)) {
                    return new Date(y, m - 1, d);
                }
            }
            var dObj = new Date(str);
            if (!Number.isNaN(dObj.getTime())) return dObj;
        }
        
        // Month name map for both English & Bangla
        var monthNameMap = {
            'jan': 0, 'feb': 1, 'mar': 2, 'apr': 3, 'may': 4, 'jun': 5,
            'jul': 6, 'aug': 7, 'sep': 8, 'oct': 9, 'nov': 10, 'dec': 11,
            'january': 0, 'february': 1, 'march': 2, 'april': 3, 'june': 5,
            'july': 6, 'august': 7, 'september': 8, 'october': 9, 'november': 10, 'december': 11,
            'জানু': 0, 'ফেব্রু': 1, 'মার্চ': 2, 'এপ্রিল': 3, 'মে': 4, 'জুন': 5,
            'জুলাই': 6, 'আগস্ট': 7, 'সেপ্টে': 8, 'অক্টো': 9, 'নভে': 10, 'নবে': 10, 'ডিসে': 11,
            'জানুয়ারি': 0, 'ফেব্রুয়ারি': 1, 'সেপ্টেম্বর': 8, 'অক্টোবর': 9, 'নভেম্বর': 10, 'ডিসেম্বর': 11
        };

        // Check slash format: DD/MM/YYYY or DD/MMM/YYYY or MM/DD/YYYY
        if (str.indexOf('/') !== -1) {
            var parts = str.split('/');
            if (parts.length === 3) {
                var p0 = typeof convertBanglaToEnglish === 'function' ? convertBanglaToEnglish(parts[0].trim()) : parts[0].trim();
                var p1 = typeof convertBanglaToEnglish === 'function' ? convertBanglaToEnglish(parts[1].trim()) : parts[1].trim();
                var p2 = typeof convertBanglaToEnglish === 'function' ? convertBanglaToEnglish(parts[2].trim()) : parts[2].trim();
                
                var year = Number.parseInt(p2, 10);
                if (Number.isNaN(year) || year < 100) year = new Date().getFullYear();

                var month = -1;
                var p1Lower = p1.toLowerCase();
                if (monthNameMap[p1Lower] !== undefined) {
                    month = monthNameMap[p1Lower];
                } else {
                    var mNum = Number.parseInt(p1, 10);
                    if (!Number.isNaN(mNum) && mNum >= 1 && mNum <= 12) {
                        month = mNum - 1;
                    }
                }

                var day = Number.parseInt(p0, 10);
                if (month !== -1 && !Number.isNaN(day) && !Number.isNaN(year)) {
                    return new Date(year, month, day);
                }

                // If p0 was month name: MMM/DD/YYYY
                var p0Lower = p0.toLowerCase();
                if (monthNameMap[p0Lower] !== undefined) {
                    month = monthNameMap[p0Lower];
                    day = Number.parseInt(p1, 10);
                    if (!Number.isNaN(day) && !Number.isNaN(year)) {
                        return new Date(year, month, day);
                    }
                }
            }
        }

        var parsed = new Date(str);
        if (!Number.isNaN(parsed.getTime())) return parsed;
    } catch (e) {}
    return new Date();
}

function formatAppDate(dateInput) {
    if (!dateInput) return '-';
    var d;
    if (dateInput instanceof Date) {
        d = dateInput;
    } else {
        d = parseTxDate(dateInput);
    }
    if (!d || Number.isNaN(d.getTime())) return String(dateInput);

    var day = String(d.getDate()).padStart(2, '0');
    var year = d.getFullYear();
    var monthIdx = d.getMonth();

    var enMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    var monthStr = enMonths[monthIdx] || 'Jan';

    return day + '/' + monthStr + '/' + year;
}

function getMonthlySummary(meterId) {
    var summary = {};
    try {
        var meterData = (typeof getMeterData === 'function') ? getMeterData(meterId) : (APP.metersData ? APP.metersData[meterId] : null);
        if (!meterData || !meterData.transactions) return summary;
        
        var transactions = meterData.transactions || [];
        var tariffRates = APP.tariffRates || [];
        
        // মাস অনুযায়ী গ্রুপিং
        var monthlyData = {};
        
        for (var i = 0; i < transactions.length; i++) {
            var t = transactions[i];
            if (!t) continue;
            var date = parseTxDate(t.date || t.timestamp);
            
            var monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
            var banglaMonths = ['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর'];
            var monthIndex = date.getMonth();
            var year = date.getFullYear();
            var monthKey = year + '-' + String(monthIndex + 1).padStart(2, '0');
            var displayMonth = banglaMonths[monthIndex] + ' ' + year;
            
            if (!monthlyData[monthKey]) {
                monthlyData[monthKey] = {
                    displayMonth: displayMonth,
                    transactions: [],
                    rechargeTotal: 0,
                    rechargeCount: 0,
                    billTotal: 0,
                    billCount: 0,
                    totalUnits: 0
                };
            }
            
            monthlyData[monthKey].transactions.push(t);
            
            if (t.type === 'recharge') {
                monthlyData[monthKey].rechargeTotal += (Number(t.amount) || 0);
                monthlyData[monthKey].rechargeCount++;
            } else if (t.type === 'electricity_bill' || t.type === 'bill') {
                monthlyData[monthKey].billTotal += (Number(t.amount) || 0);
                monthlyData[monthKey].billCount++;
                monthlyData[monthKey].totalUnits += (Number(t.units) || 0);
            }
        }
        
        // প্রতিটি মাসের জন্য স্ল্যাব ডিস্ট্রিবিউশন করুন
        var sortedKeys = Object.keys(monthlyData).sort(function(a, b) { return a.localeCompare(b); });
        
        for (var m = 0; m < sortedKeys.length; m++) {
            var key = sortedKeys[m];
            var data = monthlyData[key];
            var totalUnits = data.totalUnits || 0;
            var remainingUnits = totalUnits;
            
            var slabData = {};
            var slabCost = {};
            var slabRates = {};
            
            // ✅ সঠিক স্ল্যাব ডিস্ট্রিবিউশন (Lifeline ৫০ ইউনিট)
            for (var s = 0; s < tariffRates.length; s++) {
                if (remainingUnits <= 0) break;
                
                var slab = tariffRates[s] || {};
                var min = 0;
                var max = Infinity;
                if (slab.range) {
                    min = Number(slab.range[0] !== undefined ? slab.range[0] : (slab.range['0'] !== undefined ? slab.range['0'] : 0)) || 0;
                    var rawMax = slab.range[1] !== undefined ? slab.range[1] : slab.range['1'];
                    max = (rawMax === null || rawMax === undefined) ? Infinity : Number(rawMax);
                } else {
                    min = Number(slab.min) || 0;
                    max = (slab.max === null || slab.max === undefined) ? Infinity : Number(slab.max);
                }
                var rate = Number(slab.rate) || 0;
                
                var maxUnitsInSlab = (max === null || max === undefined || !Number.isFinite(max)) ? Infinity : max - min + 1;
                var unitsInThisSlab = Math.min(remainingUnits, maxUnitsInSlab);
                
                // ✅ বিশেষ চেক: Lifeline স্ল্যাব ৫০ ইউনিটের বেশি হবে না
                var slabName = slab.name || '';
                if (slabName === 'Lifeline' || 
                    slabName === 'Lifeline (0-50)' || 
                    slabName === 'Lifeline (০-৫০)' ||
                    slabName.indexOf('Lifeline') !== -1) {
                    unitsInThisSlab = Math.min(unitsInThisSlab, 50);
                }
                
                slabData[slab.name || ('Slab ' + (s + 1))] = unitsInThisSlab;
                slabRates[slab.name || ('Slab ' + (s + 1))] = rate;
                slabCost[slab.name || ('Slab ' + (s + 1))] = unitsInThisSlab * rate;
                
                remainingUnits -= unitsInThisSlab;
            }
            
            // Month end balance from latest transaction in this month
            var monthTx = data.transactions || [];
            var lastTxInMonth = monthTx.length > 0 ? monthTx[monthTx.length - 1] : null;
            var monthEndBalance = (lastTxInMonth && lastTxInMonth.balanceAfter !== undefined && lastTxInMonth.balanceAfter !== null) 
                ? Number(lastTxInMonth.balanceAfter) 
                : null;
            
            // Net recharge considering deductions (Demand Charge, VAT, Rebate)
            var netRechargeTotal = 0;
            var totalDemandDeducted = 0;
            var totalVatDeducted = 0;
            var totalRebateCredited = 0;
            monthTx.forEach(function(tx) {
                if (tx.type === 'recharge' || tx.deductions) {
                    if (tx.deductions) {
                        netRechargeTotal += (Number(tx.deductions.netAmount) || 0);
                        totalDemandDeducted += (Number(tx.deductions.demandCharge) || 0);
                        totalVatDeducted += (Number(tx.deductions.vat) || 0);
                        totalRebateCredited += (Number(tx.deductions.rebate) || 0);
                    } else {
                        netRechargeTotal += (Number(tx.amount) || 0);
                    }
                }
            });

            if (monthEndBalance === null) {
                monthEndBalance = Math.round((netRechargeTotal - data.billTotal) * 100) / 100;
            }

            // summary-তে যোগ করুন
            summary[key] = {
                displayMonth: data.displayMonth,
                recharge: data.rechargeTotal,
                netRecharge: netRechargeTotal,
                bill: data.billTotal,
                demandCharge: totalDemandDeducted,
                vat: totalVatDeducted,
                rebate: totalRebateCredited,
                balance: monthEndBalance,
                endBalance: monthEndBalance,
                units: data.totalUnits,
                billCount: data.billCount,
                rechargeCount: data.rechargeCount,
                slabData: slabData,
                slabRates: slabRates,
                slabCost: slabCost,
                sortKey: key
            };
        }
    } catch(err) {
        console.error('getMonthlySummary error:', err);
    }
    
    return summary;
}

// ==================== TOAST NOTIFICATION (STACK VERSION + DEDUPLICATED) ====================
var _lastToastMsg = '';
var _lastToastTime = 0;

function showToast(message, type) {
    if (!message) return;
    
    // ✅ ডুপ্লিকেট নোটিফিকেশন বন্ধ (৩ সেকেন্ডের মধ্যে একই মেসেজ আবার আসবে না)
    var now = Date.now();
    if (message === _lastToastMsg && (now - _lastToastTime) < 2500) {
        return;
    }
    
    var container = document.getElementById('toastContainer');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toastContainer';
        document.body.appendChild(container);
    }
    
    // DOM-এ ইতিমধ্যে একই মেসেজ সক্রিয় থাকলে নতুন করে যোগ করবেন না
    var existingToasts = container.querySelectorAll('.toast');
    for (var i = 0; i < existingToasts.length; i++) {
        if (existingToasts[i].textContent.replace('✕', '').trim() === message.trim()) {
            return;
        }
    }
    
    _lastToastMsg = message;
    _lastToastTime = now;
    
    var toast = document.createElement('div');
    toast.className = 'toast';
    
    var colors = {
        success: '#27ae60',
        error: '#e74c3c',
        warning: '#f39c12',
        info: '#3498db'
    };
    
    toast.style.background = colors[type] || colors.info;
    toast.style.color = 'white';
    toast.style.padding = '12px 20px';
    toast.style.borderRadius = '10px';
    toast.style.marginBottom = '8px';
    toast.style.boxShadow = '0 4px 20px rgba(0,0,0,0.2)';
    toast.style.animation = 'slideInRight 0.3s ease';
    toast.style.position = 'relative';
    toast.style.paddingRight = '35px';
    toast.textContent = message;
    
    // Close button
    var closeBtn = document.createElement('span');
    closeBtn.textContent = '✕';
    closeBtn.style.cssText = `
        position: absolute;
        right: 10px;
        top: 50%;
        transform: translateY(-50%);
        cursor: pointer;
        opacity: 0.7;
        font-size: 16px;
        padding: 2px 6px;
        border-radius: 50%;
        transition: all 0.2s ease;
    `;
    closeBtn.onmouseover = function() { this.style.opacity = '1'; };
    closeBtn.onmouseout = function() { this.style.opacity = '0.7'; };
    closeBtn.onclick = function() {
        removeToast(toast);
    };
    toast.appendChild(closeBtn);
    
    container.appendChild(toast);
    
    // Auto remove after 3 seconds
    var timeout = setTimeout(function() {
        removeToast(toast);
    }, 3000);
    
    // Pause on hover
    toast.onmouseenter = function() { clearTimeout(timeout); };
    toast.onmouseleave = function() {
        timeout = setTimeout(function() {
            removeToast(toast);
        }, 2000);
    };
}

function removeToast(toast) {
    if (!toast || !toast.parentNode) return;
    toast.style.animation = 'slideOutRight 0.3s ease forwards';
    setTimeout(function() {
        if (toast.parentNode) {
            toast.parentNode.removeChild(toast);
        }
    }, 300);
}

function getRandomColor() {
    var colors = ['#667eea','#764ba2','#f093fb','#f5576c','#4facfe','#00f2fe','#43e97b','#38f9d7'];
    return colors[Math.floor(Math.random() * colors.length)];
}

// ==================== BADGE SYSTEM ====================

function getBadgeText(key, lang) {
    var L = lang || APP.language || 'bn';
    var badges = {
        '500_plus': { bn: '🏆 ৫০০+ বিল', en: '🏆 500+ Bills' },
        '200_plus': { bn: '🥇 ২০০+ বিল', en: '🥇 200+ Bills' },
        '100_plus': { bn: '💎 ১০০টি বিল', en: '💎 100 Bills' },
        '50_plus': { bn: '🌟 ৫০টি বিল', en: '🌟 50 Bills' },
        '25_plus': { bn: '🎯 ২৫টি বিল', en: '🎯 25 Bills' },
        '10_plus': { bn: '🎖️ ১০টি বিল', en: '🎖️ 10 Bills' },
        '5_plus': { bn: '⭐ ৫টি বিল', en: '⭐ 5 Bills' },
        'first': { bn: '🌱 প্রথম বিল', en: '🌱 First Bill' },
        'recharge_50k': { bn: '💰 ৫০,০০০+ রিচার্জ', en: '💰 50,000+ Recharge' },
        'recharge_10k': { bn: '💵 ১০,০০০+ রিচার্জ', en: '💵 10,000+ Recharge' },
        'recharge_5k': { bn: '🪙 ৫,০০০+ রিচার্জ', en: '🪙 5,000+ Recharge' },
        'recharge_1k': { bn: '💸 ১,০০০+ রিচার্জ', en: '💸 1,000+ Recharge' },
        'expense_50k': { bn: '📊 ৫০,০০০+ খরচ', en: '📊 50,000+ Expense' },
        'expense_10k': { bn: '📈 ১০,০০০+ খরচ', en: '📈 10,000+ Expense' },
        'meters_5': { bn: '🔌 ৫+ মিটার', en: '🔌 5+ Meters' },
        'meters_2': { bn: '⚡ একাধিক মিটার', en: '⚡ Multiple Meters' }
    };
    var b = badges[key];
    return b ? b[L] : key;
}

// ==================== CHECK BADGES ====================
function checkBadges(notify) {
    if (!APP.badges) APP.badges = [];
    
    var allTransactions = [];
    var totalRechargeAmount = 0;
    var totalExpendedAmount = 0;
    
    for (var meterId in APP.metersData) {
        if (APP.metersData.hasOwnProperty(meterId)) {
            var md = APP.metersData[meterId];
            if (md.transactions) {
                allTransactions = allTransactions.concat(md.transactions);
                totalRechargeAmount += md.totalRecharge || 0;
                totalExpendedAmount += md.totalExpended || 0;
            }
        }
    }
    
    var transactionCount = allTransactions.length;
    var meterCount = APP.meters ? APP.meters.length : 0;
    
    function hasBadge(key) {
        var bBn = getBadgeText(key, 'bn');
        var bEn = getBadgeText(key, 'en');
        return APP.badges.some(function(b) {
            return b === key || b === bBn || b === bEn;
        });
    }
    
    var newBadgeEarned = false;
    var badgesToAdd = [];
    
    if (transactionCount >= 1 && !hasBadge('first')) { badgesToAdd.push('first'); }
    if (transactionCount >= 5 && !hasBadge('5_plus')) { badgesToAdd.push('5_plus'); }
    if (transactionCount >= 10 && !hasBadge('10_plus')) { badgesToAdd.push('10_plus'); }
    if (transactionCount >= 25 && !hasBadge('25_plus')) { badgesToAdd.push('25_plus'); }
    if (transactionCount >= 50 && !hasBadge('50_plus')) { badgesToAdd.push('50_plus'); }
    if (transactionCount >= 100 && !hasBadge('100_plus')) { badgesToAdd.push('100_plus'); }
    if (transactionCount >= 200 && !hasBadge('200_plus')) { badgesToAdd.push('200_plus'); }
    if (transactionCount >= 500 && !hasBadge('500_plus')) { badgesToAdd.push('500_plus'); }
    
    if (totalRechargeAmount >= 1000 && !hasBadge('recharge_1k')) { badgesToAdd.push('recharge_1k'); }
    if (totalRechargeAmount >= 5000 && !hasBadge('recharge_5k')) { badgesToAdd.push('recharge_5k'); }
    if (totalRechargeAmount >= 10000 && !hasBadge('recharge_10k')) { badgesToAdd.push('recharge_10k'); }
    if (totalRechargeAmount >= 50000 && !hasBadge('recharge_50k')) { badgesToAdd.push('recharge_50k'); }
    
    if (totalExpendedAmount >= 10000 && !hasBadge('expense_10k')) { badgesToAdd.push('expense_10k'); }
    if (totalExpendedAmount >= 50000 && !hasBadge('expense_50k')) { badgesToAdd.push('expense_50k'); }
    
    if (meterCount >= 2 && !hasBadge('meters_2')) { badgesToAdd.push('meters_2'); }
    if (meterCount >= 5 && !hasBadge('meters_5')) { badgesToAdd.push('meters_5'); }
    
    if (badgesToAdd.length > 0) {
        newBadgeEarned = true;
        badgesToAdd.forEach(function(k) {
            APP.badges.push(getBadgeText(k));
        });
    }
    
    // Only notify if explicitly requested (e.g. during manual action)
    if (newBadgeEarned && notify === true) {
        showToast(APP.language === 'en' ? '🎉 New badge earned!' : '🎉 নতুন ব্যাজ অর্জিত!', 'success');
        saveData();
    }
    
    console.log('🏅 Total badges:', APP.badges.length);
    return APP.badges;
}

function checkBadgesOnLoad() {
    return checkBadges(false);
}

function switchMeter(meterId) {
    if (APP.activeMeterId === meterId) return;
    APP.activeMeterId = meterId;
    saveData();
    if (APP.currentPage === 'dashboard') showDashboard();
    else navigateTo('dashboard');
}

// ==================== MISSING FUNCTIONS ====================

function applySettings() {
    if (APP.settings.fontSize) {
        document.documentElement.style.setProperty('--font-size', APP.settings.fontSize + 'px');
    }
    
    if (APP.settings.darkMode) {
        document.body.classList.add('dark-mode');
    } else {
        document.body.classList.remove('dark-mode');
    }
    
    if (APP.settings.highContrast) {
        document.body.classList.add('high-contrast');
    } else {
        document.body.classList.remove('high-contrast');
    }
}

function getActiveMeterData() {
    var data = getMeterData(APP.activeMeterId);
    if (!data) {
        data = {
            transactions: [],
            monthlyRecharges: [],
            currentBalance: 0,
            totalRecharge: 0,
            totalExpended: 0
        };
        if (APP.activeMeterId) {
            APP.metersData[APP.activeMeterId] = data;
        }
    }
    if (data.transactions && !Array.isArray(data.transactions)) {
        data.transactions = Object.values(data.transactions);
    }
    return data;
}

function updateActiveMeterData(data) {
    if (!APP.activeMeterId) return;
    APP.metersData[APP.activeMeterId] = data;
    
    // Also sync to matching meter id and meterNumber
    var meter = (APP.meters || []).find(function(m) { 
        return m.id === APP.activeMeterId || m.meterNumber === APP.activeMeterId || m.meterNo === APP.activeMeterId;
    });
    if (meter) {
        if (meter.id) APP.metersData[meter.id] = data;
        if (meter.meterNumber) APP.metersData[meter.meterNumber] = data;
        if (meter.meterNo) APP.metersData[meter.meterNo] = data;
    }
    
    try {
        localStorage.setItem('biddut_metersData', JSON.stringify(APP.metersData));
        if (APP.activeMeterId) localStorage.setItem('biddut_activeMeterId', APP.activeMeterId);
    } catch(e) {}
    
    saveData();
}

function getMeterData(meterId) {
    if (!meterId && APP.activeMeterId) meterId = APP.activeMeterId;
    if (!meterId) return null;
    if (!APP.metersData) APP.metersData = {};
    
    // Find matching meter object in APP.meters
    var meter = (APP.meters || []).find(function(m) { 
        return m.id === meterId || m.meterNumber === meterId || m.meterNo === meterId;
    });

    var data = null;

    // 1. Direct lookup by meterId
    if (APP.metersData[meterId]) {
        data = APP.metersData[meterId];
    }
    // 2. Lookup by meter's id, meterNumber, meterNo if found
    else if (meter) {
        if (meter.id && APP.metersData[meter.id]) data = APP.metersData[meter.id];
        else if (meter.meterNumber && APP.metersData[meter.meterNumber]) data = APP.metersData[meter.meterNumber];
        else if (meter.meterNo && APP.metersData[meter.meterNo]) data = APP.metersData[meter.meterNo];
    }
    
    // 3. Search inside APP.metersData objects for matching meterInfo
    if (!data) {
        for (var k in APP.metersData) {
            if (APP.metersData.hasOwnProperty(k)) {
                var md = APP.metersData[k];
                if (md && md.meterInfo) {
                    if (md.meterInfo.id === meterId || md.meterInfo.meterNumber === meterId || md.meterInfo.meterNo === meterId ||
                        (meter && (md.meterInfo.id === meter.id || md.meterInfo.meterNumber === meter.meterNumber))) {
                        data = md;
                        break;
                    }
                }
            }
        }
    }
    
    // 4. If this meter has no data record yet, create a clean empty record for THIS specific meter
    if (!data) {
        data = {
            transactions: [],
            monthlyRecharges: [],
            currentBalance: 0,
            totalRecharge: 0,
            totalExpended: 0,
            meterInfo: meter || { id: meterId, name: 'Meter', meterNumber: meterId },
            lastUpdated: new Date().toISOString()
        };
        APP.metersData[meterId] = data;
        if (meter && meter.id && meter.id !== meterId) APP.metersData[meter.id] = data;
        if (meter && meter.meterNumber && meter.meterNumber !== meterId) APP.metersData[meter.meterNumber] = data;
    }
    
    if (data.transactions && !Array.isArray(data.transactions)) {
        data.transactions = Object.values(data.transactions);
    }
    
    return data;
}

// ==================== ACTIVITY LOG ====================
function logActivity(type, details) {
    if (!APP.currentUser) return;
    
    var log = {
        type: type,
        userName: APP.currentUser.name || 'User',
        userEmail: APP.currentUser.email || '',
        userId: APP.currentUser.id || '',
        details: details || '',
        timestamp: Date.now(),
        deviceInfo: {
            platform: navigator.platform || 'Unknown',
            language: navigator.language || 'Unknown',
            userAgent: navigator.userAgent || 'Unknown'
        }
    };
    
    if (typeof database !== "undefined" && database && APP.currentUser) {
        var userEmail = APP.currentUser.email.replace(/[.#$\/\[\]]/g, '_');
        var ref = database.ref('users/' + userEmail + '/activities');
        ref.push(log).catch(function(err) {
            console.warn('Activity log save error:', err);
        });
    }
    
    var logs = JSON.parse(localStorage.getItem('activity_logs') || '[]');
    logs.push(log);
    if (logs.length > 1000) logs = logs.slice(-500);
    localStorage.setItem('activity_logs', JSON.stringify(logs));
}

function getActivityLogs(type, limit) {
    var logs = JSON.parse(localStorage.getItem('activity_logs') || '[]');
    
    if (type && type !== 'all') {
        logs = logs.filter(function(log) { return log.type === type; });
    }
    
    logs.sort(function(a, b) { return b.timestamp - a.timestamp; });
    
    if (limit) {
        logs = logs.slice(0, limit);
    }
    
    return logs;
}

// ==================== SAVE DATA ====================
function saveData() {
    try {
        if (APP.metersData) {
            localStorage.setItem('biddut_metersData', JSON.stringify(APP.metersData));
        }
        if (APP.meters) {
            localStorage.setItem('biddut_meters', JSON.stringify(APP.meters));
        }
        if (APP.activeMeterId) {
            localStorage.setItem('biddut_activeMeterId', APP.activeMeterId);
        }
    } catch(e) {}

    if (typeof saveAllToCloud === 'function') {
        saveAllToCloud().catch(function(error) {
            console.warn('⚠️ Save to Firebase failed:', error);
        });
    } else {
        console.warn('⚠️ saveAllToCloud function not available');
    }
}

// ==================== LANGUAGE TOGGLE ====================
function toggleLanguage() {
    if (APP.language === 'bn') {
        APP.language = 'en';
    } else {
        APP.language = 'bn';
    }
    
    saveData();
    updateAllSidebarTexts();
    updateSidebarUserInfo();
    
    var currentPage = APP.currentPage || 'dashboard';
    navigateTo(currentPage);
    
    var msg = APP.language === 'en' ? '🌐 Language changed to English' : '🌐 ভাষা পরিবর্তন করে বাংলা করা হয়েছে';
    showToast(msg, 'success');
}

function updateAllSidebarTexts() {
    var L = APP.language || 'bn';
    var translations = APP.translations[L] || APP.translations.bn;
    
    var headerLangLabel = document.getElementById('headerLangLabel');
    if (headerLangLabel) {
        headerLangLabel.textContent = (L === 'bn' ? 'English' : 'বাংলা');
    }
    var headerLangBtn = document.querySelector('.header-lang-btn');
    if (headerLangBtn) {
        headerLangBtn.setAttribute('title', L === 'bn' ? 'English এ পরিবর্তন করুন' : 'বাংলায় পরিবর্তন করুন');
    }

    document.querySelectorAll('.lang-toggle-btn').forEach(function(btn) {
        var spanLast = btn.querySelector('span:last-child');
        if (spanLast) {
            spanLast.textContent = (L === 'bn' ? 'English' : 'বাংলা');
        }
    });

    var brandTitle = document.querySelector('.header-brand-title');
    if (brandTitle) {
        brandTitle.textContent = (L === 'en' ? 'Biddut Bill' : 'বিদ্যুৎ বিল');
    }
    var sidebarTitle = document.querySelector('.sidebar-brand span');
    if (sidebarTitle) {
        sidebarTitle.textContent = (L === 'en' ? 'Biddut Bill' : 'বিদ্যুৎ বিল');
    }

    document.querySelectorAll('.nav-text[data-key]').forEach(function(el) {
        var key = el.getAttribute('data-key');
        if (translations[key]) {
            el.textContent = translations[key];
        }
    });
    
    var roleEl = document.getElementById('sidebarUserRole');
    if (roleEl && APP.currentUser) {
        roleEl.textContent = APP.currentUser.role === 'admin' ? 
            (L === 'en' ? 'Admin' : 'অ্যাডমিন') : 
            (L === 'en' ? 'User' : 'ইউজার');
    }
}

// ==================== SLAB BASED UNIT & RATE DETAILS ====================
function calculateSlabDetailsFromAmount(amount, currentBalance, meterId, targetDate) {
    var diffAmount = Math.abs(amount - currentBalance);
    if (diffAmount <= 0) {
        return { totalUnits: 0, slabsUsed: [], slabNames: '', rateTexts: '' };
    }
    
    var meterData = APP.metersData ? APP.metersData[meterId] : null;
    var transactions = (meterData && meterData.transactions) ? meterData.transactions : [];
    
    var refDate = targetDate ? parseTxDate(targetDate) : new Date();
    if (!refDate || Number.isNaN(refDate.getTime())) refDate = new Date();
    var currentMonth = refDate.getFullYear() + '-' + String(refDate.getMonth() + 1).padStart(2, '0');
    
    var usedUnitsThisMonth = 0;
    for (var i = 0; i < transactions.length; i++) {
        var t = transactions[i];
        if (t.type === 'electricity_bill' || t.type === 'bill') {
            var tDate = parseTxDate(t.date || t.timestamp);
            if (!tDate || Number.isNaN(tDate.getTime())) continue;
            var tMonth = tDate.getFullYear() + '-' + String(tDate.getMonth() + 1).padStart(2, '0');
            if (tMonth === currentMonth) {
                usedUnitsThisMonth += (t.units || 0);
            }
        }
    }
    
    var tariffRates = APP.tariffRates || [];
    var remainingTaka = diffAmount;
    var totalUnits = 0;
    var usedUnits = usedUnitsThisMonth;
    var slabsUsed = [];
    var L = APP.language || 'bn';
    
    for (var i = 0; i < tariffRates.length; i++) {
        if (remainingTaka <= 0) break;
        
        var slab = tariffRates[i];
        var min = slab.range[0];
        var max = slab.range[1];
        var rate = slab.rate;
        
        var maxUnitsInSlab = (max === null || max === undefined) ? Infinity : max - min + 1;
        var usedInThisSlab = Math.max(0, Math.min(usedUnits - min + 1, maxUnitsInSlab));
        var remainingInThisSlab = maxUnitsInSlab - usedInThisSlab;
        
        if (remainingInThisSlab <= 0) continue;
        
        var costForRemainingUnits = remainingInThisSlab * rate;
        var takaInThisSlab = Math.min(remainingTaka, costForRemainingUnits);
        var unitsInThisSlab = takaInThisSlab / rate;
        
        if (unitsInThisSlab > 0) {
            var rangeStr = (max === null || max === undefined) ? (min + '+') : (min + '-' + max);
            var slabDisplay = slab.name;
            if (L === 'bn') {
                if (slab.name === 'Lifeline') slabDisplay = 'লাইফলাইন';
                else if (slab.name === '1st Slab') slabDisplay = '১ম স্ল্যাব';
                else if (slab.name === '2nd Slab') slabDisplay = '২য় স্ল্যাব';
                else if (slab.name === '3rd Slab') slabDisplay = '৩য় স্ল্যাব';
                else if (slab.name === '4th Slab') slabDisplay = '৪র্থ স্ল্যাব';
                else if (slab.name === '5th Slab') slabDisplay = '৫ম স্ল্যাব';
                else if (slab.name === '6th Slab') slabDisplay = '৬ষ্ঠ স্ল্যাব';
            }
            slabsUsed.push({
                name: slabDisplay,
                range: rangeStr,
                rate: rate,
                units: Math.round(unitsInThisSlab * 100) / 100,
                cost: Math.round(takaInThisSlab * 100) / 100
            });
        }
        
        totalUnits += unitsInThisSlab;
        remainingTaka -= takaInThisSlab;
        usedUnits += unitsInThisSlab;
    }
    
    totalUnits = Math.round(totalUnits * 100) / 100;
    
    var slabNames = slabsUsed.map(function(s) { return s.name + ' (' + s.range + ' kWh)'; }).join(' + ');
    var rateTexts = slabsUsed.map(function(s) { return '৳ ' + s.rate.toFixed(2) + '/ইউনিট'; }).join(', ');
    
    return {
        totalUnits: totalUnits,
        slabsUsed: slabsUsed,
        slabNames: slabNames || (L === 'en' ? 'Lifeline (0-50 kWh)' : 'লাইফলাইন (০-৫০ kWh)'),
        rateTexts: rateTexts || (L === 'en' ? '৳ 4.63/Unit' : '৳ ৪.৬৩/ইউনিট')
    };
}

// ==================== SLAB BASED UNIT CALCULATOR ====================
function calculateUnitsFromAmount(amount, currentBalance, meterId, targetDate) {
    var details = calculateSlabDetailsFromAmount(amount, currentBalance, meterId, targetDate);
    return details.totalUnits;
}

// ==================== TRANSLATION HELPER ====================
function __(key) {
    var L = APP.language || 'bn';
    var translations = APP.translations[L] || APP.translations.bn;
    return translations[key] || key;
}

// ==================== EXPENSE DATA HELPERS ====================
function cloneExpenseData(src) {
    var s = (src && typeof src === 'object') ? src : {};
    return {
        records: Array.isArray(s.records) ? s.records : [],
        totalBazar: s.totalBazar || 0,
        totalGas: s.totalGas || 0,
        totalInternet: s.totalInternet || 0,
        totalMobile: s.totalMobile || 0,
        totalElectricity: s.totalElectricity || 0,
        totalWater: s.totalWater || 0,
        totalGrocery: s.totalGrocery || 0,
        totalOther: s.totalOther || 0,
        totalOverall: s.totalOverall || 0
    };
}

// ==================== EFFECTIVE REBATE RATE HELPER ====================
function getEffectiveRebateRate() {
    var rate = (typeof APP !== 'undefined' && APP.settings) ? Number(APP.settings.rebateRate) : 0;
    if (!rate || Math.abs(rate - 0.85) < 0.005 || Math.abs(rate - 0.6) < 0.005) {
        return 1;
    }
    return rate;
}

// ==================== ACTIVE METER BILLING RATES HELPER ====================
function getActiveMeterBillingConfig() {
    var activeMeter = (APP.meters || []).find(function(m) { return m.id === APP.activeMeterId; });
    return {
        vatRate: (APP.settings && APP.settings.vatRate) || 5,
        rebateRate: (activeMeter && activeMeter.rebateRate !== undefined && activeMeter.rebateRate !== '')
            ? Number(activeMeter.rebateRate)
            : getEffectiveRebateRate(),
        demandCharge: (activeMeter && activeMeter.demandCharge !== undefined && activeMeter.demandCharge !== '')
            ? Number(activeMeter.demandCharge)
            : ((APP.settings && APP.settings.demandCharge) || 210),
        meterRentCharge: (activeMeter && activeMeter.meterRent !== undefined && activeMeter.meterRent !== '')
            ? Number(activeMeter.meterRent)
            : 0
    };
}

// ==================== TRANSACTION SLAB PROGRESS MAP ====================
function getSlabRemainingForUnits(unitsVal, tariffRates) {
    var rates = (tariffRates && tariffRates.length > 0) ? tariffRates : [
        { range: [0, 50], rate: 4.63, name: "Lifeline" },
        { range: [51, 75], rate: 5.26, name: "1st Slab" },
        { range: [76, 200], rate: 8.50, name: "2nd Slab" },
        { range: [201, 300], rate: 9.10, name: "3rd Slab" },
        { range: [301, 400], rate: 9.62, name: "4th Slab" },
        { range: [401, 600], rate: 15.01, name: "5th Slab" },
        { range: [601, null], rate: 17.35, name: "6th Slab" }
    ];
    var u = Math.max(0, Number(unitsVal) || 0);
    for (var i = 0; i < rates.length; i++) {
        var s = rates[i];
        var max = s.range ? s.range[1] : null;
        if (max === null || max === undefined) {
            return { remaining: null, unlimited: true, slabMax: null };
        }
        if (u <= max) {
            return { remaining: Math.max(0, Math.round((max - u) * 100) / 100), unlimited: false, slabMax: max };
        }
    }
    return { remaining: null, unlimited: true, slabMax: null };
}

function getTransactionSlabProgressMap(transactions, tariffRates) {
    var map = {};
    if (!Array.isArray(transactions) || transactions.length === 0) return map;

    var sorted = transactions.slice().sort(function(a, b) {
        if (typeof compareTxChronological === 'function') {
            return compareTxChronological(a, b);
        }
        var dA = parseTxDate(a.date || a.timestamp);
        var dB = parseTxDate(b.date || b.timestamp);
        var diff = dA.getTime() - dB.getTime();
        if (diff !== 0) return diff;
        var tsA = a.timestamp ? new Date(a.timestamp).getTime() : 0;
        var tsB = b.timestamp ? new Date(b.timestamp).getTime() : 0;
        return tsA - tsB;
    });

    var monthlyUnits = {};
    for (var i = 0; i < sorted.length; i++) {
        var t = sorted[i];
        if (!t || (t.type !== 'electricity_bill' && t.type !== 'bill')) continue;
        var d = parseTxDate(t.date || t.timestamp);
        if (!d || Number.isNaN(d.getTime())) continue;
        var monthKey = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');

        var usedBefore = monthlyUnits[monthKey] || 0;
        var txUnits = Math.max(0, Number(t.units) || 0);
        var usedAfter = Math.round((usedBefore + txUnits) * 100) / 100;
        monthlyUnits[monthKey] = usedAfter;

        var beforeInfo = getSlabRemainingForUnits(usedBefore, tariffRates);
        var afterInfo = getSlabRemainingForUnits(usedAfter, tariffRates);

        if (t.id !== undefined && t.id !== null) {
            map[String(t.id)] = {
                beforeLeft: beforeInfo.remaining,
                afterLeft: afterInfo.remaining,
                slabMax: afterInfo.slabMax,
                beforeUnlimited: beforeInfo.unlimited,
                afterUnlimited: afterInfo.unlimited,
                monthUsedAfter: usedAfter
            };
        }
    }
    return map;
}

// ==================== TRANSACTION DESCRIPTION FORMATTER ====================
function formatTxDescription(desc, tx, slabProgress) {
    if (!desc || desc === '-') return '-';
    // দশমিক ক্লিন করুন
    desc = desc.replace(/(\d{1,12})\.(\d{2})\d{1,15}/g, '$1.$2');
    
    var L = (typeof APP !== 'undefined' && APP.language) ? APP.language : 'bn';
    
    // অটো-এনরিচ: যদি পুরোনো বিল ট্রানজেকশনে স্ল্যাব ও রেট না থাকে তবে তা স্বয়ংক্রিয়ভাবে স্ল্যাব ডিটেক্ট করে যুক্ত করুন
    if (desc.indexOf('|') === -1 && (desc.indexOf('খরচ') !== -1 || desc.indexOf('Expense') !== -1 || (tx && (tx.type === 'bill' || tx.type === 'electricity_bill')))) {
        var amt = (tx && tx.amount) ? tx.amount : 0;
        var u = (tx && tx.units) ? tx.units : 0;
        if (!u) {
            var m = desc.match(/Units:\s*([\d.]+)/i);
            if (m) u = Number.parseFloat(m[1]) || 0;
        }
        if (!amt) {
            var m2 = desc.match(/-\s*([\d.]+)\s*টাকা/);
            if (m2) amt = Number.parseFloat(m2[1]) || 0;
        }
        
        if (u > 0 && amt > 0) {
            var calculatedRate = amt / u;
            var matchedSlab = L === 'en' ? 'Lifeline (0-50 kWh)' : 'লাইফলাইন (০-৫০ kWh)';
            var tariffRates = APP.tariffRates || [];
            for (var i = 0; i < tariffRates.length; i++) {
                var s = tariffRates[i];
                if (Math.abs(s.rate - calculatedRate) < 0.15) {
                    var rangeStr = s.range[1] ? (s.range[0] + '-' + s.range[1]) : (s.range[0] + '+');
                    var sName = L === 'en' ? (s.name || s.nameBn) : (s.nameBn || s.name);
                    matchedSlab = sName + ' (' + rangeStr + ' kWh)';
                    calculatedRate = s.rate;
                    break;
                }
            }
            
            var newBalMatch = desc.match(/(?:নতুন ব্যালেন্স|New Balance|ব্যালেন্স|Balance):\s*([\d.]+)/i);
            var newBal = newBalMatch ? newBalMatch[1] : (tx && tx.balanceAfter ? tx.balanceAfter.toFixed(2) : '');
            var dateMatch = desc.match(/(\d{1,2}\/[A-Za-z\u0980-\u09FF]+\/\d{4})|(\d{1,2}\/\d{1,2}\/\d{4})|(\d{4}-\d{2}-\d{2})/);
            var dateStr = dateMatch ? formatAppDate(dateMatch[0]) : '';
            
            if (L === 'en') {
                desc = '📊 Electricity Bill - ' + amt.toFixed(2) + ' Tk | ⚡ Units: ' + u.toFixed(2) + ' kWh | 🏷️ Slab: ' + matchedSlab + ' | 💲 Rate: ৳ ' + calculatedRate.toFixed(2) + '/Unit' + (newBal ? ' | 💰 New Balance: ' + newBal + ' Tk' : '') + (dateStr ? ' | 📅 ' + dateStr : '');
            } else {
                desc = '📊 বিদ্যুৎ বিল - ' + amt.toFixed(2) + ' টাকা | ⚡ ইউনিট: ' + u.toFixed(2) + ' kWh | 🏷️ স্ল্যাব: ' + matchedSlab + ' | 💲 রেট: ৳ ' + calculatedRate.toFixed(2) + '/ইউনিট' + (newBal ? ' | 💰 নতুন ব্যালেন্স: ' + newBal + ' টাকা' : '') + (dateStr ? ' | 📅 ' + dateStr : '');
            }
        }
    }
    
    // ভাষা অনুযায়ী বিবরণীর শব্দ ও সংখ্যা রূপান্তর করুন
    if (L === 'en') {
        desc = convertBengaliToEnglishNumerals(desc);
        desc = desc
            .replace(/বিদ্যুৎ বিল/g, 'Electricity Bill')
            .replace(/মাসিক রিচার্জ/g, 'Monthly Recharge')
            .replace(/মিটার ভাড়া|মিটার ভাড়া/g, 'Meter Rent')
            .replace(/ডিমান্ড চার্জ/g, 'Demand Charge')
            .replace(/ভ্যাট/g, 'VAT')
            .replace(/রিবেট/g, 'Rebate')
            .replace(/\(ছাড়\)|\(ছাড়\)/g, '(Discount)')
            .replace(/নেট/g, 'Net')
            .replace(/নতুন ব্যালেন্স/g, 'New Balance')
            .replace(/ব্যালেন্স/g, 'Balance')
            .replace(/\/ইউনিট/g, '/Unit')
            .replace(/ইউনিট/g, 'Units')
            .replace(/স্ল্যাব/g, 'Slab')
            .replace(/লাইফলাইন/g, 'Lifeline')
            .replace(/১ম স্ল্যাব/g, '1st Slab')
            .replace(/২য় স্ল্যাব|২য় স্ল্যাব/g, '2nd Slab')
            .replace(/৩য় স্ল্যাব|৩য় স্ল্যাব/g, '3rd Slab')
            .replace(/৪র্থ স্ল্যাব/g, '4th Slab')
            .replace(/৫ম স্ল্যাব/g, '5th Slab')
            .replace(/৬ষ্ঠ স্ল্যাব/g, '6th Slab')
            .replace(/রেট/g, 'Rate')
            .replace(/\bটাকা\b/g, 'Tk');
    } else {
        desc = desc
            .replace(/Electricity Bill/gi, 'বিদ্যুৎ বিল')
            .replace(/Monthly Recharge/gi, 'মাসিক রিচার্জ')
            .replace(/Meter Rent/gi, 'মিটার ভাড়া')
            .replace(/Demand Charge/gi, 'ডিমান্ড চার্জ')
            .replace(/VAT/gi, 'ভ্যাট')
            .replace(/Rebate/gi, 'রিবেট')
            .replace(/\(Discount\)/gi, '(ছাড়)')
            .replace(/\bNet\b/gi, 'নেট')
            .replace(/New Balance/gi, 'নতুন ব্যালেন্স')
            .replace(/\bBalance\b/gi, 'ব্যালেন্স')
            .replace(/\/Unit/gi, '/ইউনিট')
            .replace(/\bUnits\b/gi, 'ইউনিট')
            .replace(/\bSlab\b/gi, 'স্ল্যাব')
            .replace(/Lifeline/gi, 'লাইফলাইন')
            .replace(/1st Slab/gi, '১ম স্ল্যাব')
            .replace(/2nd Slab/gi, '২য় স্ল্যাব')
            .replace(/3rd Slab/gi, '৩য় স্ল্যাব')
            .replace(/4th Slab/gi, '৪র্থ স্ল্যাব')
            .replace(/5th Slab/gi, '৫ম স্ল্যাব')
            .replace(/6th Slab/gi, '৬ষ্ঠ স্ল্যাব')
            .replace(/\bRate\b/gi, 'রেট')
            .replace(/\bTk\b/gi, 'টাকা');
    }
    
    // পাইপ '|' বিভাজক থাকলে ব্যাজ/চিপ হিসেবে সাজান
    if (desc.indexOf('|') !== -1) {
        var parts = desc.split('|').map(function(p) { return p.trim(); }).filter(Boolean);
        var chipElements = parts.map(function(part) {
            var chipClass = 'tx-chip';
            if (part.indexOf('মাসিক রিচার্জ') !== -1 || part.indexOf('Monthly Recharge') !== -1) {
                chipClass += ' tx-chip-primary';
            } else if (part.indexOf('বিদ্যুৎ বিল') !== -1 || part.indexOf('Electricity Bill') !== -1 || part.indexOf('বিল') !== -1 || part.indexOf('Bill') !== -1 || part.indexOf('খরচ') !== -1 || part.indexOf('Expense') !== -1) {
                chipClass += ' tx-chip-orange';
            } else if (part.indexOf('ডিমান্ড চার্জ') !== -1 || part.indexOf('Demand Charge') !== -1 || part.indexOf('মিটার ভাড়া') !== -1 || part.indexOf('Meter Rent') !== -1) {
                chipClass += ' tx-chip-orange';
            } else if (part.indexOf('ভ্যাট') !== -1 || part.indexOf('VAT') !== -1) {
                chipClass += ' tx-chip-pink';
            } else if (part.indexOf('রিবেট') !== -1 || part.indexOf('Rebate') !== -1) {
                chipClass += ' tx-chip-green';
            } else if (part.indexOf('নেট') !== -1 || part.indexOf('Net') !== -1) {
                chipClass += ' tx-chip-purple';
            } else if (part.indexOf('স্ল্যাব') !== -1 || part.indexOf('Slab') !== -1) {
                chipClass += ' tx-chip-green';
            } else if (part.indexOf('রেট') !== -1 || part.indexOf('Rate') !== -1) {
                chipClass += ' tx-chip-purple';
            } else if (part.indexOf('ইউনিট') !== -1 || part.indexOf('Units') !== -1) {
                chipClass += ' tx-chip-cyan';
            } else if (part.indexOf('ব্যালেন্স') !== -1 || part.indexOf('Balance') !== -1) {
                chipClass += ' tx-chip-primary';
            } else if (part.indexOf('📅') !== -1) {
                chipClass += ' tx-chip-slate';
                var rawPartDate = part.replace('📅', '').trim();
                var formattedPartDate = formatAppDate(rawPartDate);
                if (formattedPartDate && formattedPartDate !== '-') {
                    part = '📅 ' + formattedPartDate;
                }
            }
            return { isDate: part.indexOf('📅') !== -1, html: '<span class="' + chipClass + '">' + part + '</span>' };
        });

        if (slabProgress && tx && (tx.type === 'electricity_bill' || tx.type === 'bill')) {
            var usedNumStr = (slabProgress.monthUsedAfter !== undefined ? slabProgress.monthUsedAfter : 0).toFixed(2);
            var slabChipText = '';
            if (slabProgress.afterUnlimited || !slabProgress.slabMax) {
                slabChipText = L === 'en'
                    ? ('⏳ Used: ' + usedNumStr + ' kWh')
                    : ('⏳ ব্যবহৃত: ' + (typeof convertEnglishToBangla === 'function' ? convertEnglishToBangla(usedNumStr) : usedNumStr) + ' kWh');
            } else {
                var maxStr = String(slabProgress.slabMax);
                var leftStr = (slabProgress.afterLeft !== null ? slabProgress.afterLeft : 0).toFixed(2);
                if (L === 'en') {
                    slabChipText = '⏳ Used: ' + usedNumStr + '/' + maxStr + ' (Left: ' + leftStr + ' kWh)';
                } else {
                    var bnNums = typeof convertEnglishToBangla === 'function'
                        ? convertEnglishToBangla(usedNumStr + '/' + maxStr)
                        : (usedNumStr + '/' + maxStr);
                    var bnLeft = typeof convertEnglishToBangla === 'function'
                        ? convertEnglishToBangla(leftStr)
                        : leftStr;
                    slabChipText = '⏳ ব্যবহৃত: ' + bnNums + ' (বাকি: ' + bnLeft + ' kWh)';
                }
            }
            var slabChipObj = {
                isDate: false,
                html: '<span class="tx-chip tx-chip-slab-left" title="' + (L === 'en' ? 'Cumulative monthly units / slab limit (remaining units in slab)' : 'চলতি মাসের মোট ব্যবহার / স্ল্যাব সীমা (বাকি ইউনিট)') + '">' + slabChipText + '</span>'
            };
            var dateIdx = -1;
            for (var ci = 0; ci < chipElements.length; ci++) {
                if (chipElements[ci].isDate) { dateIdx = ci; break; }
            }
            if (dateIdx !== -1) {
                chipElements.splice(dateIdx, 0, slabChipObj);
            } else {
                chipElements.push(slabChipObj);
            }
        }

        var chipsHtml = chipElements.map(function(c) { return c.html; }).join(' ');
        return '<div class="tx-desc-chips">' + chipsHtml + '</div>';
    }
    
    return '<span class="tx-desc-text">' + desc + '</span>';
}

