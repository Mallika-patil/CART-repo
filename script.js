// Cart management
let cart = JSON.parse(localStorage.getItem('ecoCart')) || [];

// Mobile menu toggle
function toggleMenu() {
    const menu = document.getElementById('nav-menu');
    if (menu) menu.classList.toggle('active');
}

// Update cart count in navbar
function updateCartCount() {
    const countEl = document.getElementById('cartCount');
    if (countEl) {
        const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
        countEl.textContent = totalItems;
        countEl.style.display = totalItems > 0 ? 'inline' : 'none';
    }
}

// Add to cart
function addToCart(productName, price) {
    const existingItem = cart.find(item => item.name === productName);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ name: productName, price: price, quantity: 1 });
    }
    
    localStorage.setItem('ecoCart', JSON.stringify(cart));
    updateCartCount();
    showNotification(`${productName} added to cart! 🛒 (${cart.reduce((sum, item) => sum + item.quantity, 0)} items)`);
}

// Show cart summary
function showCartSummary() {
    const cartEl = document.getElementById('cartSummary');
    const itemsList = document.getElementById('cartItemsList');
    const totalEl = document.getElementById('cartTotal');
    const emptyCart = document.getElementById('emptyCart');
    
    if (cartEl && itemsList && totalEl) {
        if (cart.length === 0) {
            cartEl.style.display = 'none';
            if (emptyCart) emptyCart.style.display = 'block';
            return;
        }
        
        cartEl.style.display = 'block';
        if (emptyCart) emptyCart.style.display = 'none';
        itemsList.innerHTML = '';
        
        let total = 0;
        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            const li = document.createElement('div');
            li.className = 'cart-item';
            li.innerHTML = `
                <span>${item.name} <strong>x${item.quantity}</strong></span>
                <span><strong>₹${itemTotal.toLocaleString()}</strong></span>
                <button onclick="removeFromCart('${item.name}')" style="background:#d32f2f;color:white;border:none;padding:5px 10px;border-radius:5px;font-size:0.8em;cursor:pointer;margin-left:10px;">Remove</button>
            `;
            itemsList.appendChild(li);
        });
        
        totalEl.textContent = `Total: ₹${total.toLocaleString()} (incl. carbon offset)`;
    }
}

// Remove from cart
function removeFromCart(productName) {
    cart = cart.filter(item => item.name !== productName);
    localStorage.setItem('ecoCart', JSON.stringify(cart));
    updateCartCount();
    showCartSummary();
    showNotification('Item removed from cart! 🗑️');
}

// Calculate total from cart
function calculateCartTotal() {
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const totalEl = document.getElementById('total');
    if (totalEl) {
        if (total === 0) {
            totalEl.innerHTML = '🛒 Your cart is empty';
            totalEl.style.color = '#666';
        } else {
            totalEl.innerHTML = `🌿 Cart Total: ₹${total.toLocaleString()}<br><small>Incl. carbon offset & GST</small>`;
            totalEl.style.color = '#2e7d32';
        }
    }
    return total;
}



// Clear cart
function clearCart() {
    cart = [];
    localStorage.removeItem('ecoCart');
    updateCartCount();
    showCartSummary();
    showNotification('Cart cleared! 🧹');
}

// Notification system
function showNotification(message) {
    // Remove existing notifications
    document.querySelectorAll('.notification').forEach(n => n.remove());
    
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.style.cssText = `
        position: fixed; top: 120px; right: 20px; 
        background: linear-gradient(135deg, #4caf50, #66bb6a); 
        color: white; padding: 15px 25px; border-radius: 25px; 
        box-shadow: 0 10px 30px rgba(76,175,80,0.4); 
        z-index: 2000; font-weight: bold;
        animation: slideIn 0.4s ease-out;
        max-width: 300px; text-align: center;
    `;
    notification.innerHTML = `${message}`;
    document.body.appendChild(notification);
    
    // Add slide in animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-in forwards';
    }, 2500);
    
    setTimeout(() => {
        if (notification.parentNode) notification.remove();
    }, 3000);
}

// form validation anf feedback saving
function validateForm(event) {
    event.preventDefault();
    let isValid = true;
    
    // Reset errors
    document.querySelectorAll('.error').forEach(el => el.style.display = 'none');
    
    // Name Validation
    const name = document.getElementById('name')?.value.trim();
    if (!name || name.length < 2) {
        document.getElementById('nameError').style.display = 'block';
        isValid = false;
    }
    
    // Email Validation
    const email = document.getElementById('email')?.value;
    if (!email) {
        document.getElementById('emailError').style.display = 'block';
        isValid = false;
    } else {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            document.getElementById('emailError').style.display = 'block';
            isValid = false;
        }
    }

    // MOBILE NUMBER VALIDATION ADDED 
    const mobile = document.getElementById('mobile')?.value.trim();
    const mobileRegex = /^[6-9]\d{9}$/; // Indian mobile number pattern

    if (!mobile || !mobileRegex.test(mobile)) {
        document.getElementById('mobileError').style.display = 'block';
        isValid = false;
    }
    
    
    // Message Validation
    const message = document.getElementById('message')?.value.trim();
    if (!message || message.length < 10) {
        document.getElementById('messageError').style.display = 'block';
        isValid = false;
    }
    
    // If All Valid, Save Data
    if (isValid) {
        const feedback = {
            id: Date.now(),
            name: name,
            email: email,
            mobile: mobile, 
            rating: document.getElementById('rating')?.value || 'N/A',
            message: message,
            timestamp: new Date().toLocaleString('en-IN', { 
                timeZone: 'Asia/Kolkata',
                weekday: 'short', 
                year: 'numeric', 
                month: 'short', 
                day: 'numeric', 
                hour: '2-digit', 
                minute: '2-digit' 
            })
        };
        
        let feedbacks = JSON.parse(localStorage.getItem('ecoFeedbacks')) || [];
        feedbacks.unshift(feedback);
        localStorage.setItem('ecoFeedbacks', JSON.stringify(feedbacks.slice(0, 100)));
        
        const successMsg = document.getElementById('successMsg');
        if (successMsg) {
            successMsg.innerHTML = `✅ Thank you <strong>${name}!</strong><br>Your feedback is saved. 🌿`;
            successMsg.style.display = 'block';
            setTimeout(() => {
                document.getElementById('feedbackForm')?.reset();
                successMsg.style.display = 'none';
            }, 5000);
        }
        
        showNotification('Feedback saved successfully! 📝');
    }
    // saveToNotepad(feedback);

    return false;
}


// View all feedbacks
function viewFeedbacks() {
    const feedbacks = JSON.parse(localStorage.getItem('ecoFeedbacks')) || [];
    const list = document.getElementById('feedbackList');
    
    if (!list) return;
    
    if (feedbacks.length === 0) {
        list.innerHTML = '<div style="text-align:center;padding:30px;color:#666;">📭 No feedback saved yet.</div>';
    } else {
        list.innerHTML = feedbacks.map(fb => `
            <div style="background:white;padding:20px;margin:15px 0;border-radius:15px;box-shadow:0 5px 20px rgba(0,0,0,0.1);border-left:5px solid #4caf50;">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                    <h4 style="color:#2e7d32;margin:0;">${fb.name}</h4>
                    <span style="background:#e8f5e8;padding:5px 12px;border-radius:20px;font-size:0.9em;color:#2e7d32;">${fb.rating}⭐</span>
                </div>
                <p style="margin:10px 0;color:#555;">${fb.message}</p>
                <small style="color:#888;">${fb.timestamp} | ${fb.email}</small>
                <button onclick="deleteFeedback(${fb.id})" style="float:right;background:#d32f2f;color:white;border:none;padding:5px 12px;border-radius:5px;font-size:0.8em;cursor:pointer;margin-top:10px;">Delete</button>
            </div>
        `).join('');
    }
    
    list.style.display = 'block';
    showNotification(`${feedbacks.length} feedbacks found! 📋`);
}

// Delete specific feedback
function deleteFeedback(id) {
    let feedbacks = JSON.parse(localStorage.getItem('ecoFeedbacks')) || [];
    feedbacks = feedbacks.filter(fb => fb.id !== id);
    localStorage.setItem('ecoFeedbacks', JSON.stringify(feedbacks));
    viewFeedbacks();
    showNotification('Feedback deleted! 🗑️');
}

// Product selector for old calculator (backward compatibility)
function updateQuantityOptions() {
    const quantity = document.getElementById('quantity');
    if (quantity) {
        quantity.innerHTML = '<option value="1">1</option><option value="2">2</option><option value="3">3</option><option value="5">5</option><option value="10">10</option>';
    }
}

function calculateTotal() { // Legacy function
    calculateCartTotal();
}
// Clear form + show thank you message
document.getElementById("quickClearBtn").addEventListener("click", function() {
    document.getElementById("feedbackForm")?.reset(); // Clears all fields
    const msg = document.getElementById("quickThankYou");
    msg.innerHTML = "🎉 Thank you! The form has been cleared successfully. 🌿";
    msg.style.display = "block";

    // Optional fade-out after 4 seconds
    setTimeout(() => {
        msg.style.display = "none";
    }, 4000);
});

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    
    // Mobile menu
    const toggle = document.querySelector('.menu-toggle');
    if (toggle) {
        toggle.addEventListener('click', toggleMenu);
    }

    // Show cart summary if elements exist
    showCartSummary();
    
    // Smooth scrolling for anchor links
    document.querySelectorAll('nav a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
    // Send data to backend Notepad file
function saveToNotepad(feedback){
    fetch("http://localhost:5000/saveToNotepad", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(feedback)
    })
    .then(res => res.text())
    .then(msg => {
        document.getElementById("notepadMsg").innerText = msg;
        document.getElementById("notepadMsg").style.display = "block";
    })
    .catch(() => alert("❌ Couldn't connect to notepad backend"));
}


    // Auto-show feedbacks on contact page
    if (document.getElementById('viewFeedbackBtn')) {
        viewFeedbacks();
    }
});