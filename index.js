/* ==========================================================================
   1. DATABASE SETUP (LOCAL STORAGE)
   ========================================================================== */
let usersList = JSON.parse(localStorage.getItem('registeredUsers')) || [];
let transactionsList = JSON.parse(localStorage.getItem('allTransactions')) || [];


/* ==========================================================================
   2. LOGIN SCREEN LOGIC (.page1)
   ========================================================================== */
let loginForm = document.querySelector(".page1 form");
let usernameInput = document.querySelector('#login-username');
let passwordInput = document.querySelector('#login-password');

loginForm.addEventListener('submit', function(event) {
    event.preventDefault(); // Page reload hone se rokta hai
    
    if (usernameInput.value === "" || passwordInput.value === "") {
        alert("कृपया यूजरनेम और पासवर्ड दोनों भरें!");
    } else {
        let foundUser = usersList.find(function(user) {
            return user.username === usernameInput.value && user.password === passwordInput.value;
        });
        
        if (foundUser) {
            let allUserNames = document.querySelectorAll('.user-name');
            allUserNames.forEach(function(element) {
                element.innerText = foundUser.username;
            });

            let profileNameInput = document.querySelector('#profile-name');
            if (profileNameInput) {
                profileNameInput.value = foundUser.username;
            }

            // Table, cards, aur graphs ko load karna
            updateDashboard();

            document.querySelector('.page1').style.display = 'none';
            document.querySelector('.sidebar').style.display = 'flex';
            document.querySelector('.main-content').style.display = 'grid';
            
        } else {
            alert("यूजर नहीं मिला! कृपया पहले रजिस्टर करें।");
        }
    } 
}); 

let goToRegisterBtn = document.querySelector('.page1 .headf p:last-child');
goToRegisterBtn.addEventListener('click', function() {
    document.querySelector('.page1').style.display = 'none';
    document.querySelector('.page2').style.display = 'block';
});


/* ==========================================================================
   3. REGISTER SCREEN LOGIC (.page2)
   ========================================================================== */
let registerForm = document.querySelector('.page2 form');
let regUsernameInput = document.querySelector('#register-username');
let regPasswordInput = document.querySelector('#register-password');

registerForm.addEventListener('submit', function(event) {
    event.preventDefault(); 
    
    if (regUsernameInput.value === "" || regPasswordInput.value === "") {
        alert("कृपया रजिस्ट्रेशन के लिए यूजरनेम and पासवर्ड दोनों भरें!");
    } else {
        let isUserExist = usersList.find(function(user) {
            return user.username === regUsernameInput.value;
        });

        if (isUserExist) {
            alert("यह यूजरनेम पहले से बुक है! कृपया दूसरा नाम सोचें।");
        } else {
            usersList.push({ username: regUsernameInput.value, password: regPasswordInput.value });
            localStorage.setItem('registeredUsers', JSON.stringify(usersList));
            alert("रजिस्ट्रेशन सफल रहा! अब आप लॉगिन कर सकते हैं।");
            
            document.querySelector('.page2').style.display = 'none';
            document.querySelector('.page1').style.display = 'block';
        }
    }
});

let goToLoginBtn = document.querySelector('.page2 .headf p:last-child');
goToLoginBtn.addEventListener('click', function() {
    document.querySelector('.page2').style.display = 'none';
    document.querySelector('.page1').style.display = 'block';
});


/* ==========================================================================
   4. SIDEBAR NAVIGATION LOGIC (Dashboard vs Settings)
   ========================================================================== */
const dashboardMenu = document.querySelector('.dashboard-menu-item');
const settingsMenu = document.querySelector('.settings-menu-item');
const mainContentPanel = document.querySelector('.main-content');
const settingsContentPanel = document.querySelector('.settings-content');

settingsMenu.addEventListener('click', function() {
    mainContentPanel.style.display = 'none';       
    settingsContentPanel.style.display = 'block';   
});

dashboardMenu.addEventListener('click', function() {
    settingsContentPanel.style.display = 'none';   
    mainContentPanel.style.display = 'grid';       
});


/* ==========================================================================
   5. LOGOUT LOGICa
   ========================================================================== */
let logoutButtons = document.querySelectorAll('.logout-btn');
logoutButtons.forEach(function(button) {
    button.addEventListener('click', function() {
        document.querySelector('.sidebar').style.display = 'none';
        document.querySelector('.main-content').style.display = 'none';
        document.querySelector('.settings-content').style.display = 'none';
        
        usernameInput.value = "";
        passwordInput.value = "";
        
        document.querySelector('.page1').style.display = 'block';
    });
});
/* ==========================================================================
   6. TRANSACTION POP-UP MODAL ON/OFF LOGIC
   ========================================================================== */
const addTransactionBtn = document.querySelector('.add-transaction-btn');
const closeModalBtn = document.querySelector('#closeModalBtn');
const transactionModal = document.querySelector('#transactionModal');

addTransactionBtn.addEventListener('click', function() {
    transactionModal.style.display = 'flex'; 
});

closeModalBtn.addEventListener('click', function() {
    transactionModal.style.display = 'none'; 
});


/* ==========================================================================
   7. TRANSACTION SAVE LOGIC
   ========================================================================== */
const transactionForm = document.querySelector('#transactionForm');
const transDescInput = document.querySelector('#trans-desc');
const transAmountInput = document.querySelector('#trans-amount');
const transCategorySelect = document.querySelector('#trans-category');

const transactionTableBody = document.querySelector('.data-table tbody');
const incomeBar = document.querySelector('.bar-income');
const expenseBar = document.querySelector('.bar-expense');

transactionForm.addEventListener('submit', function(event) {
    event.preventDefault(); 

    if (transDescInput.value === "" || transAmountInput.value === "") {
        alert("कृपया सभी बॉक्स भरें!");
        return;
    }

    let newTransaction = {
        id: Date.now(),
        date: new Date().toLocaleDateString(),
        description: transDescInput.value,
        amount: parseFloat(transAmountInput.value),
        category: transCategorySelect.value
    };

    transactionsList.push(newTransaction);
    localStorage.setItem('allTransactions', JSON.stringify(transactionsList));

    alert("ट्रांजैक्शन सफलतापूर्वक जुड़ गया!");

    updateDashboard();

    transactionForm.reset();
    transactionModal.style.display = 'none';
});


/* ==========================================================================
   8. DASHBOARD REFRESH LOGIC (Table, Chart, Cards, Delete & Scale Update)
   ========================================================================== */
// 🔥 DIRECT FIX: Yahan classes ka jhanjhat khatam karke direct h3 select kiya hai
const currentBalanceCard = document.querySelector('.current-balance h3');
const totalIncomeCard = document.querySelector('.total-income h3');
const totalExpenseCard = document.querySelector('.total-expense h3');
const totalTransactionsCard = document.querySelector('.total-transactions h3');

function updateDashboard() {
    transactionTableBody.innerHTML = ""; 

    if (totalTransactionsCard) {
        totalTransactionsCard.innerText = transactionsList.length;
    }

    const scaleSpans = document.querySelectorAll('.y-axis-labels span');

    if (transactionsList.length === 0) {
        transactionTableBody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: #a0aec0; padding: 3rem 0;">No transactions available.</td></tr>`;
        incomeBar.style.height = "0%";
        expenseBar.style.height = "0%";
        if (currentBalanceCard) currentBalanceCard.innerText = "$0.00";
        if (totalIncomeCard) totalIncomeCard.innerText = "$0.00";
        if (totalExpenseCard) totalExpenseCard.innerText = "$0.00";

        if (scaleSpans.length > 0) {
            for(let i = 0; i < scaleSpans.length - 1; i++) {
                scaleSpans[i].innerText = "";
            }
            scaleSpans[scaleSpans.length - 1].innerText = "0";
        }
        return;
    }

    let totalIncome = 0;
    let totalExpense = 0;

    transactionsList.forEach(function(trans) {
        if (trans.category === 'income') {
            totalIncome += trans.amount;
        } else {
            totalExpense += trans.amount;
        }

        let row = `
            <tr>
                <td>${trans.date}</td>
                <td>${trans.description}</td>
                <td style="color: ${trans.category === 'income' ? '#38a169' : '#e53e3e'}; font-weight: bold; text-transform: uppercase;">
                    ${trans.category}
                </td>
                <td style="font-weight: bold;">
                    ${trans.category === 'income' ? '+' : '-'}$${trans.amount.toFixed(2)}
                </td>
                <td>
                    <button class="row-delete-btn" data-id="${trans.id}" style="background: none; border: none; cursor: pointer; font-size: 1.4rem;">🗑️</button>
                </td>
            </tr>
        `;
        transactionTableBody.innerHTML += row;
    });

    let currentBalance = totalIncome - totalExpense;
    if (totalIncomeCard) totalIncomeCard.innerText = `$${totalIncome.toFixed(2)}`;
    if (totalExpenseCard) totalExpenseCard.innerText = `$${totalExpense.toFixed(2)}`;
    if (currentBalanceCard) {
        currentBalanceCard.innerText = `${currentBalance < 0 ? '-' : ''}$${Math.abs(currentBalance).toFixed(2)}`;
    }

    let maxAmount = Math.max(totalIncome, totalExpense);

    if (maxAmount > 0) {
        let incomePercentage = (totalIncome / maxAmount) * 100;
        let expensePercentage = (totalExpense / maxAmount) * 100;

        incomeBar.style.height = incomePercentage + "%";
        expenseBar.style.height = expensePercentage + "%";

        if (scaleSpans.length === 9) {
            let step = maxAmount / 8; 
            for (let i = 0; i < 9; i++) {
                let value = maxAmount - (i * step);
                scaleSpans[i].innerText = value.toFixed(0); 
            }
        }
    } else {
        incomeBar.style.height = "0%";
        expenseBar.style.height = "0%";
    }

    activateDeleteButtons();
}

function activateDeleteButtons() {
    const deleteButtons = document.querySelectorAll('.row-delete-btn');
    
    deleteButtons.forEach(function(button) {
        button.addEventListener('click', function() {
            let targetId = parseFloat(button.getAttribute('data-id'));
            
            transactionsList = transactionsList.filter(function(trans) {
                return trans.id !== targetId;
            });
            
            localStorage.setItem('allTransactions', JSON.stringify(transactionsList));
            updateDashboard();
        });
    });
}


/* ==========================================================================
   9. RESET DATA & DARK MODE LOGIC
   ========================================================================== */
const resetBtn = document.querySelector('.reset-btn');

if (resetBtn) {
    resetBtn.addEventListener('click', function() {
        let confirmAction = confirm("क्या आप सच में सारा ट्रांजैक्शन डेटा डिलीट करना चाहते हैं?");
        if (confirmAction) {
            transactionsList = []; 
            localStorage.removeItem('allTransactions'); 
            updateDashboard(); 
            alert("सारा डेटा सफलतापूर्वक डिलीट कर दिया गया है!");
        }
    });
}

const darkModeToggle = document.querySelector('.switch input');

darkModeToggle.addEventListener('change', function() {
    if (darkModeToggle.checked) {
        document.body.classList.add('dark-theme'); 
    } else {
        document.body.classList.remove('dark-theme'); 
    }
});
