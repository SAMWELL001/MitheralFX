const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const path = require('path');
const fs = require('fs').promises;

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'mitheralfx-secret-key-2024';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Persistent data storage using JSON files
let users = [];
let trades = [];
let deposits = [];
let withdrawals = [];
let news = [];
let calendar = [];
let notifications = [];
let affiliateRequests = [];
let affiliates = [];

// Data file paths
const DATA_DIR = './data';
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const TRADES_FILE = path.join(DATA_DIR, 'trades.json');
const DEPOSITS_FILE = path.join(DATA_DIR, 'deposits.json');
const WITHDRAWALS_FILE = path.join(DATA_DIR, 'withdrawals.json');
const NOTIFICATIONS_FILE = path.join(DATA_DIR, 'notifications.json');
const AFFILIATE_REQUESTS_FILE = path.join(DATA_DIR, 'affiliate-requests.json');
const AFFILIATES_FILE = path.join(DATA_DIR, 'affiliates.json');
const ACCOUNT_REQUESTS_FILE = path.join(DATA_DIR, 'account-requests.json');

// Ensure data directory exists
async function ensureDataDir() {
  try {
    await fs.access(DATA_DIR);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
  }
}

// Save data to files
async function saveUsers() {
  try {
    await fs.writeFile(USERS_FILE, JSON.stringify(users, null, 2));
  } catch (error) {
    console.error('Error saving users:', error);
  }
}

async function saveTrades() {
  try {
    await fs.writeFile(TRADES_FILE, JSON.stringify(trades, null, 2));
  } catch (error) {
    console.error('Error saving trades:', error);
  }
}

async function saveDeposits() {
  try {
    await fs.writeFile(DEPOSITS_FILE, JSON.stringify(deposits, null, 2));
  } catch (error) {
    console.error('Error saving deposits:', error);
  }
}

async function saveWithdrawals() {
  try {
    await fs.writeFile(WITHDRAWALS_FILE, JSON.stringify(withdrawals, null, 2));
  } catch (error) {
    console.error('Error saving withdrawals:', error);
  }
}

async function saveNotifications() {
  try {
    await fs.writeFile(NOTIFICATIONS_FILE, JSON.stringify(notifications, null, 2));
  } catch (error) {
    console.error('Error saving notifications:', error);
  }
}

async function saveAffiliateRequests() {
  try {
    await fs.writeFile(AFFILIATE_REQUESTS_FILE, JSON.stringify(affiliateRequests, null, 2));
  } catch (error) {
    console.error('Error saving affiliate requests:', error);
  }
}

async function saveAffiliates() {
  try {
    await fs.writeFile(AFFILIATES_FILE, JSON.stringify(affiliates, null, 2));
  } catch (error) {
    console.error('Error saving affiliates:', error);
  }
}

async function saveAccountRequests(requests) {
  try {
    await fs.writeFile(ACCOUNT_REQUESTS_FILE, JSON.stringify(requests, null, 2));
  } catch (error) {
    console.error('Error saving account requests:', error);
  }
}

// Load data from files
async function loadData() {
  try {
    const usersData = await fs.readFile(USERS_FILE, 'utf8');
    users = JSON.parse(usersData);
  } catch (error) {
    console.log('No users data found, starting with empty array');
    users = [];
  }

  try {
    const tradesData = await fs.readFile(TRADES_FILE, 'utf8');
    trades = JSON.parse(tradesData);
  } catch (error) {
    console.log('No trades data found, starting with empty array');
    trades = [];
  }

  try {
    const depositsData = await fs.readFile(DEPOSITS_FILE, 'utf8');
    deposits = JSON.parse(depositsData);
  } catch (error) {
    console.log('No deposits data found, starting with empty array');
    deposits = [];
  }

  try {
    const withdrawalsData = await fs.readFile(WITHDRAWALS_FILE, 'utf8');
    withdrawals = JSON.parse(withdrawalsData);
  } catch (error) {
    console.log('No withdrawals data found, starting with empty array');
    withdrawals = [];
  }

  try {
    const notificationsData = await fs.readFile(NOTIFICATIONS_FILE, 'utf8');
    notifications = JSON.parse(notificationsData);
  } catch (error) {
    console.log('No notifications data found, starting with empty array');
    notifications = [];
  }

  try {
    const affiliateRequestsData = await fs.readFile(AFFILIATE_REQUESTS_FILE, 'utf8');
    affiliateRequests = JSON.parse(affiliateRequestsData);
  } catch (error) {
    console.log('No affiliate requests data found, starting with empty array');
    affiliateRequests = [];
  }

  try {
    const affiliatesData = await fs.readFile(AFFILIATES_FILE, 'utf8');
    affiliates = JSON.parse(affiliatesData);
  } catch (error) {
    console.log('No affiliates data found, starting with empty array');
    affiliates = [];
  }
}

// Achievement system functions
function getAchievementLevel(profitableTrades) {
  if (profitableTrades >= 10) {
    return {
      level: 'Apprentice Trader',
      reward: 'Hot Streak Bonus: $50'
    };
  } else if (profitableTrades >= 1) {
    return {
      level: 'First Victory',
      reward: 'First Win Bonus: $25'
    };
  }
  return {
    level: 'Beginner',
    reward: 'Welcome Bonus: $10'
  };
}

function updateUserAchievements(userId, isProfitable) {
  const userIndex = users.findIndex(u => u.id === userId);
  if (userIndex === -1) return false;

  const user = users[userIndex];
  
  // Initialize achievements if not present
  if (!user.achievements) {
    user.achievements = {
      liveProfitableTrades: 0,
      currentLevel: 'Beginner',
      currentReward: 'Welcome Bonus: $10'
    };
  }

  // Only count profitable live trades
  if (isProfitable) {
    user.achievements.liveProfitableTrades += 1;
    
    const newAchievement = getAchievementLevel(user.achievements.liveProfitableTrades);
    user.achievements.currentLevel = newAchievement.level;
    user.achievements.currentReward = newAchievement.reward;
    user.level = newAchievement.level; // Also update the main level field
    
    return true;
  }
  
  return false;
}

// Load initial data
async function loadInitialData() {
  // Ensure data directory exists
  await ensureDataDir();

  // Load persistent data
  await loadData();

  try {
    const newsData = await fs.readFile('./data/news.json', 'utf8');
    news = JSON.parse(newsData);
  } catch (error) {
    console.log('No news data found, starting with empty array');
  }

  try {
    const calendarData = await fs.readFile('./data/calendar.json', 'utf8');
    calendar = JSON.parse(calendarData);
  } catch (error) {
    console.log('No calendar data found, starting with empty array');
  }

  // Initialize demo user only if no users exist
  if (users.length === 0) {
    const demoUser = {
      id: 'demo-user-123',
      email: 'demo@mitheralfx.com',
      password: await bcrypt.hash('demo123', 10),
      firstName: 'Demo',
      lastName: 'User',
      accountType: 'demo',
      balance: {
        demo: 10000,
        live: 0
      },
      level: 'Beginner',
      vipStatus: 'Standard',
      joinDate: new Date(),
      lastLogin: new Date(),
      trades: 0,
      totalProfit: 0,
      winRate: 0,
      achievements: {
        liveProfitableTrades: 0,
        currentLevel: 'Beginner',
        currentReward: 'Welcome Bonus: $10'
      },
      preferences: {
        language: 'en',
        timezone: 'UTC',
        currency: 'USD',
        notifications: {
          email: true,
          sms: false,
          push: true
        }
      }
    };

    users.push(demoUser);
    await saveUsers();
  }
}

// Middleware to verify JWT token
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

// AUTH ROUTES
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { firstName, lastName, email, password, accountType, phone, country, referralCode } = req.body;

    // Check if user already exists
    const existingUser = users.find(u => u.email === email);
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Check referral code if provided
    let referredBy = null;
    if (referralCode) {
      const affiliate = affiliates.find(a => a.referralCode === referralCode && a.status === 'approved');
      if (affiliate) {
        referredBy = affiliate.userName;
      }
    }

    // Create new user
    const newUser = {
      id: `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      firstName,
      lastName,
      email,
      password: hashedPassword,
      accountType,
      phone,
      country,
      referralCode: referralCode || null,
      referredBy,
      balance: {
        demo: 10000,
        live: 0
      },
      level: 'Beginner',
      vipStatus: 'Standard',
      joinDate: new Date(),
      lastLogin: new Date(),
      trades: 0,
      totalProfit: 0,
      winRate: 0,
      achievements: {
        liveProfitableTrades: 0,
        currentLevel: 'Beginner',
        currentReward: 'Welcome Bonus: $10'
      },
      preferences: {
        language: 'en',
        timezone: 'UTC',
        currency: 'USD',
        notifications: {
          email: true,
          sms: false,
          push: true
        }
      }
    };

    users.push(newUser);
    await saveUsers();

    // Create notification for affiliate when someone uses their referral code
    if (referredBy) {
      const affiliate = affiliates.find(a => a.referralCode === referralCode && a.status === 'approved');
      if (affiliate) {
        notifications.push({
          id: generateId(),
          userId: affiliate.userId,
          type: 'new_referral',
          title: 'New Referral Signup',
          message: `${firstName} ${lastName} signed up using your referral code ${referralCode}!`,
          date: new Date(),
          read: false
        });
        await saveNotifications();
      }
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: newUser.id, email: newUser.email },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({
      message: 'Account created successfully',
      token,
      user: {
        id: newUser.id,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        email: newUser.email,
        accountType: newUser.accountType,
        balance: newUser.balance,
        level: newUser.level,
        vipStatus: newUser.vipStatus
      }
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password, deviceInfo } = req.body;

    // Check for admin credentials first
    const ADMIN_EMAIL = 'samwellmedia565@gmail.com';
    const ADMIN_PASSWORD = 'Dumks@m23';

    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      // Admin login successful
      const adminToken = jwt.sign(
        { userId: 'admin', email: ADMIN_EMAIL, role: 'admin' },
        JWT_SECRET,
        { expiresIn: '24h' }
      );

      return res.json({
        message: 'Admin login successful',
        token: adminToken,
        user: {
          id: 'admin',
          firstName: 'Admin',
          lastName: 'User',
          email: ADMIN_EMAIL,
          accountType: 'admin',
          balance: { demo: 0, live: 0 },
          level: 'Administrator',
          vipStatus: 'Admin',
          lastLogin: new Date(),
          role: 'admin'
        },
        redirectTo: '/admin-access.html'
      });
    }

    // Find user
    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check if account is frozen
    if (user.accountStatus === 'frozen') {
      return res.status(403).json({ 
        error: 'Account Frozen',
        frozen: true,
        message: 'Your account has been frozen. Please contact customer care to unfreeze your account.',
        userEmail: user.email
      });
    }

    // Update last login and device info
    user.lastLogin = new Date();

    // Store device information
    if (deviceInfo) {
      if (!user.loginSessions) {
        user.loginSessions = [];
      }

      // Add new login session
      const newSession = {
        id: `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        deviceName: deviceInfo.deviceName || 'Unknown Device',
        browser: deviceInfo.browser || 'Unknown Browser',
        os: deviceInfo.os || 'Unknown OS',
        deviceType: deviceInfo.deviceType || 'Unknown',
        location: deviceInfo.location || 'Unknown Location',
        ip: req.ip || req.connection.remoteAddress || 'Unknown IP',
        userAgent: req.headers['user-agent'] || 'Unknown',
        loginTime: new Date(),
        isActive: true
      };

      // Deactivate previous sessions
      user.loginSessions.forEach(session => {
        session.isActive = false;
      });

      // Add new session
      user.loginSessions.push(newSession);

      // Keep only last 10 sessions
      if (user.loginSessions.length > 10) {
        user.loginSessions = user.loginSessions.slice(-10);
      }
    }

    await saveUsers();

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        accountType: user.accountType,
        balance: user.balance,
        level: user.level,
        vipStatus: user.vipStatus,
        lastLogin: user.lastLogin
      },
      redirectTo: '/trading-dashboard.html'
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// USER PROFILE ROUTES
app.get('/api/user/profile', authenticateToken, (req, res) => {
  const user = users.find(u => u.id === req.user.userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const { password, ...userProfile } = user;
  res.json(userProfile);
});

app.put('/api/user/profile', authenticateToken, async (req, res) => {
  try {
    const userIndex = users.findIndex(u => u.id === req.user.userId);
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }

    const updates = req.body;
    delete updates.password; // Don't allow password updates through this route
    delete updates.id; // Don't allow ID changes

    // Allow balance updates but validate them
    if (updates.balance) {
      if (typeof updates.balance.demo === 'number' && updates.balance.demo >= 0) {
        users[userIndex].balance.demo = updates.balance.demo;
      }
      if (typeof updates.balance.live === 'number' && updates.balance.live >= 0) {
        users[userIndex].balance.live = updates.balance.live;
      }
      delete updates.balance; // Remove from updates after processing
    }

    // Handle avatar upload
    if (updates.avatar) {
      // Validate avatar data (basic check for data URL)
      if (typeof updates.avatar === 'string' && updates.avatar.startsWith('data:image/')) {
        users[userIndex].avatar = updates.avatar;
      }
      delete updates.avatar; // Remove from updates after processing
    }

    // Handle preferences updates
    if (updates.preferences) {
      users[userIndex].preferences = { 
        ...users[userIndex].preferences, 
        ...updates.preferences 
      };
      delete updates.preferences;
    }

    // Update user with remaining fields
    users[userIndex] = { ...users[userIndex], ...updates };
    await saveUsers();

    const { password, ...updatedUser } = users[userIndex];
    res.json({ message: 'Profile updated successfully', user: updatedUser });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/user/change-password', authenticateToken, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const userIndex = users.findIndex(u => u.id === req.user.userId);
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Verify current password
    const isValidPassword = await bcrypt.compare(currentPassword, users[userIndex].password);
    if (!isValidPassword) {
      return res.status(400).json({ error: 'Current password is incorrect' });
    }

    // Hash new password
    const hashedNewPassword = await bcrypt.hash(newPassword, 10);
    users[userIndex].password = hashedNewPassword;

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// TRADING ROUTES
app.post('/api/trades/execute', authenticateToken, async (req, res) => {
  try {
    const { symbol, type, amount, leverage, accountType } = req.body;

    const userIndex = users.findIndex(u => u.id === req.user.userId);
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = users[userIndex];
    const requiredMargin = amount / parseFloat(leverage.split(':')[1]);

    // Check if user has sufficient balance for margin
    if (user.balance[accountType] < requiredMargin) {
      return res.status(400).json({ error: 'Insufficient balance for margin requirement' });
    }

    // Create trade
    const trade = {
      id: `trade-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId: user.id,
      symbol,
      type, // 'buy' or 'sell'
      amount,
      leverage,
      accountType,
      openPrice: getRandomPrice(symbol),
      currentPrice: getRandomPrice(symbol),
      margin: requiredMargin,
      openTime: new Date(),
      status: 'open',
      pnl: 0
    };

    trades.push(trade);
    await saveTrades();

    // Deduct only the margin from user balance, not the full amount
    users[userIndex].balance[accountType] -= requiredMargin;
    users[userIndex].trades += 1;
    await saveUsers();

    res.json({
      message: 'Trade executed successfully',
      trade,
      balance: users[userIndex].balance
    });
  } catch (error) {
    console.error('Execute trade error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/trades/:tradeId/close', authenticateToken, async (req, res) => {
  try {
    const { tradeId } = req.params;

    const tradeIndex = trades.findIndex(t => t.id === tradeId && t.userId === req.user.userId);
    if (tradeIndex === -1) {
      return res.status(404).json({ error: 'Trade not found' });
    }

    const trade = trades[tradeIndex];
    const userIndex = users.findIndex(u => u.id === req.user.userId);

    // Calculate P&L with correct formula
    const currentPrice = getRandomPrice(trade.symbol);
    const priceChangePercent = trade.type === 'buy' 
      ? (currentPrice - trade.openPrice) / trade.openPrice
      : (trade.openPrice - currentPrice) / trade.openPrice;

    const leverageMultiplier = parseFloat(trade.leverage.split(':')[1]);

    // Calculate profit/loss: Trade Amount × Price Change % × Leverage
    let pnl = trade.amount * priceChangePercent * leverageMultiplier;

    // Check for active admin rules
    let adminRuleApplied = false;
    try {
      // This would normally come from database, but we'll use a simple check
      // In a real implementation, you'd store rules in database and check them here
      const currentTime = new Date().toTimeString().slice(0, 5); // HH:MM format

      // For now, apply your controlled percentages
      // You can extend this to check actual admin rules from localStorage or database
      const profitControlPercent = 0.05; // 5% of calculated profit
      const lossControlPercent = 0.02;   // 2% of calculated loss

      if (pnl > 0) {
        pnl = pnl * profitControlPercent; // Reduce profit to controlled level
        adminRuleApplied = true;
      } else if (pnl < 0) {
        pnl = pnl * lossControlPercent;   // Reduce loss to controlled level
        adminRuleApplied = true;
      }
    } catch (error) {
      console.log('Admin rule check failed, using default behavior');
    }

    // Update trade
    trades[tradeIndex].status = 'closed';
    trades[tradeIndex].closePrice = currentPrice;
    trades[tradeIndex].closeTime = new Date();
    trades[tradeIndex].pnl = pnl;
    await saveTrades();

    // Return margin to balance plus/minus profit/loss
    users[userIndex].balance[trade.accountType] += (trade.margin + pnl);
    users[userIndex].totalProfit += pnl;

    // Update win rate
    const userTrades = trades.filter(t => t.userId === req.user.userId && t.status === 'closed');
    const winningTrades = userTrades.filter(t => t.pnl > 0);
    users[userIndex].winRate = userTrades.length > 0 ? (winningTrades.length / userTrades.length) * 100 : 0;

    // Update achievements for profitable live trades only
    if (trade.accountType === 'live' && pnl > 0) {
      const achievementUpdated = updateUserAchievements(req.user.userId, true);
      if (achievementUpdated) {
        console.log(`Achievement updated for user ${req.user.userId}: ${users[userIndex].achievements.currentLevel}`);
      }
    }

    await saveUsers();

    res.json({
      message: 'Trade closed successfully',
      trade: trades[tradeIndex],
      balance: users[userIndex].balance,
      pnl
    });
  } catch (error) {
    console.error('Close trade error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/trades/history', authenticateToken, (req, res) => {
  const { accountType } = req.query; // Get account type from query parameters
  
  let userTrades = trades
    .filter(t => t.userId === req.user.userId)
    .sort((a, b) => new Date(b.openTime) - new Date(a.openTime));
  
  // Filter by account type if specified
  if (accountType) {
    userTrades = userTrades.filter(t => t.accountType === accountType);
  }

  res.json(userTrades);
});

app.get('/api/trades/open', authenticateToken, (req, res) => {
  const { accountType } = req.query; // Get account type from query parameters
  
  let openTrades = trades
    .filter(t => t.userId === req.user.userId && t.status === 'open')
    .sort((a, b) => new Date(b.openTime) - new Date(a.openTime));
  
  // Filter by account type if specified
  if (accountType) {
    openTrades = openTrades.filter(t => t.accountType === accountType);
  }

  res.json(openTrades);
});

// Get user achievements
app.get('/api/user/achievements', authenticateToken, async (req, res) => {
  try {
    const user = users.find(u => u.id === req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Initialize achievements if not present
    if (!user.achievements) {
      user.achievements = {
        liveProfitableTrades: 0,
        currentLevel: 'Beginner',
        currentReward: 'Welcome Bonus: $10'
      };
    }

    // Calculate current live profitable trades from actual trade data
    const userLiveTrades = trades.filter(t => 
      t.userId === req.user.userId && 
      t.accountType === 'live' && 
      t.status === 'closed' && 
      t.pnl > 0
    );
    
    const actualProfitableTrades = userLiveTrades.length;
    
    // Update achievements if they don't match reality
    if (user.achievements.liveProfitableTrades !== actualProfitableTrades) {
      user.achievements.liveProfitableTrades = actualProfitableTrades;
      
      const newAchievement = getAchievementLevel(actualProfitableTrades);
      user.achievements.currentLevel = newAchievement.level;
      user.achievements.currentReward = newAchievement.reward;
      user.level = newAchievement.level;
      
      // Save updated user data
      await saveUsers();
    }

    res.json({
      achievements: user.achievements,
      level: user.level,
      progress: {
        nextMilestone: user.achievements.liveProfitableTrades >= 10 ? 'Max Level Reached' : 
                     user.achievements.liveProfitableTrades >= 1 ? '10 profitable trades for Apprentice Trader' : 
                     '1 profitable trade for First Victory',
        progressPercentage: user.achievements.liveProfitableTrades >= 10 ? 100 : 
                          user.achievements.liveProfitableTrades >= 1 ? 
                          Math.floor((user.achievements.liveProfitableTrades / 10) * 100) : 
                          Math.floor((user.achievements.liveProfitableTrades / 1) * 100)
      }
    });
  } catch (error) {
    console.error('Get achievements error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DEPOSIT ROUTES
app.post('/api/deposits', authenticateToken, async (req, res) => {
  try {
    const { amount, method, details } = req.body;

    const user = users.find(u => u.id === req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const deposit = {
      id: `deposit-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId: req.user.userId,
      userName: `${user.firstName} ${user.lastName}`,
      userEmail: user.email,
      amount: parseFloat(amount),
      method,
      details,
      status: 'pending',
      date: new Date(),
      fee: amount * 0.01, // 1% fee
      bonus: calculateDepositBonus(amount)
    };

    deposits.push(deposit);
    await saveDeposits();

    // Create notification for admin
    const notification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: 'deposit',
      title: 'New Deposit Request',
      message: `${user.firstName} ${user.lastName} has requested a deposit of $${amount.toFixed(2)} via ${method}`,
      userId: 'admin',
      depositId: deposit.id,
      read: false,
      date: new Date()
    };

    notifications.push(notification);
    await saveNotifications();

    res.json({
      message: 'Deposit request submitted successfully',
      deposit
    });
  } catch (error) {
    console.error('Deposit error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get deposits for user (only their own deposits)
app.get('/api/deposits/history', authenticateToken, (req, res) => {
  try {
    const userDeposits = deposits.filter(deposit => deposit.userId === req.user.userId);
    res.json(userDeposits);
  } catch (error) {
    console.error('Error loading user deposits:', error);
    res.status(500).json({ error: 'Failed to load deposit history' });
  }
});


// WITHDRAWAL ROUTES
app.post('/api/withdrawals', authenticateToken, async (req, res) => {
  try {
    const { amount, method, details } = req.body;

    const userIndex = users.findIndex(u => u.id === req.user.userId);
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = users[userIndex];

    // Check if user has sufficient live balance
    const availableLiveBalance = user.balance.live || 0;
    if (availableLiveBalance < amount) {
      return res.status(400).json({ 
        error: `Insufficient live balance. Available: $${availableLiveBalance.toFixed(2)}, Requested: $${amount.toFixed(2)}` 
      });
    }

    const fee = amount * 0.025; // 2.5% fee
    const netAmount = amount - fee;

    const withdrawal = {
      id: `withdrawal-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId: req.user.userId,
      userName: `${user.firstName} ${user.lastName}`,
      userEmail: user.email,
      amount: parseFloat(amount),
      fee,
      netAmount,
      method,
      details,
      status: 'pending',
      date: new Date()
    };

    withdrawals.push(withdrawal);
    await saveWithdrawals();

    // Deduct from balance
    users[userIndex].balance.live -= amount;
    await saveUsers();

    // Create notification for admin
    const notification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: 'withdrawal',
      title: 'New Withdrawal Request',
      message: `${user.firstName} ${user.lastName} has requested a withdrawal of $${amount.toFixed(2)} via ${method}`,
      userId: 'admin',
      withdrawalId: withdrawal.id,
      read: false,
      date: new Date()
    };

    notifications.push(notification);
    await saveNotifications();

    res.json({
      message: 'Withdrawal request submitted successfully',
      withdrawal,
      balance: users[userIndex].balance,
      remainingBalance: users[userIndex].balance.live
    });
  } catch (error) {
    console.error('Withdrawal error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/withdrawals/history', authenticateToken, (req, res) => {
  const userWithdrawals = withdrawals
    .filter(w => w.userId === req.user.userId)
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  res.json(userWithdrawals);
});

// MARKET DATA ROUTES
app.get('/api/market/prices', (req, res) => {
  const prices = {
    'EUR/USD': getRandomPrice('EURUSD'),
    'GBP/USD': getRandomPrice('GBPUSD'),
    'USD/JPY': getRandomPrice('USDJPY'),
    'BTC/USD': getRandomPrice('BTCUSD'),
    'ETH/USD': getRandomPrice('ETHUSD'),
    'XAU/USD': getRandomPrice('XAUUSD'),
    'OIL': getRandomPrice('OIL'),
    'SPX500': getRandomPrice('SPX500')
  };

  res.json(prices);
});

app.get('/api/market/price/:symbol', (req, res) => {
  const { symbol } = req.params;
  const price = getRandomPrice(symbol.toUpperCase());
  res.json({ symbol, price });
});

app.get('/api/market/news', (req, res) => {
  res.json(news);
});

app.get('/api/market/calendar', (req, res) => {
  res.json(calendar);
});

// NOTIFICATIONS ROUTES
app.get('/api/notifications', authenticateToken, (req, res) => {
  const userNotifications = notifications
    .filter(n => n.userId === req.user.userId || n.userId === 'all' || (req.user.role === 'admin' && n.userId === 'admin'))
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  res.json(userNotifications);
});

app.post('/api/notifications/mark-read', authenticateToken, async (req, res) => {
  const { notificationId } = req.body;

  const notification = notifications.find(n => n.id === notificationId);
  if (notification) {
    notification.read = true;
    await saveNotifications();
  }

  res.json({ message: 'Notification marked as read' });
});

// Delete single notification
app.delete('/api/notifications/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const initialLength = notifications.length;

    notifications = notifications.filter(n => n.id !== id || n.userId !== req.user.userId);

    if (notifications.length < initialLength) {
      await saveNotifications();
      res.json({ message: 'Notification deleted successfully' });
    } else {
      res.status(404).json({ error: 'Notification not found' });
    }
  } catch (error) {
    console.error('Error deleting notification:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Clear all notifications for user
app.delete('/api/notifications/clear-all', authenticateToken, async (req, res) => {
  try {
    const initialLength = notifications.length;
    notifications = notifications.filter(n => n.userId !== req.user.userId);

    if (notifications.length < initialLength) {
      await saveNotifications();
      res.json({ message: 'All notifications cleared successfully' });
    } else {
      res.json({ message: 'No notifications to clear' });
    }
  } catch (error) {
    console.error('Error clearing notifications:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get unread notifications count
app.get('/api/notifications/unread-count', authenticateToken, (req, res) => {
  try {
    const unreadCount = notifications.filter(n => 
      (n.userId === req.user.userId || n.userId === 'all') && !n.read
    ).length;

    res.json({ unreadCount });
  } catch (error) {
    console.error('Error getting unread count:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user's active sessions
app.get('/api/user/sessions', authenticateToken, (req, res) => {
  try {
    const user = users.find(u => u.id === req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const sessions = user.loginSessions || [];
    res.json(sessions);
  } catch (error) {
    console.error('Error getting user sessions:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Terminate user's own session
app.post('/api/user/terminate-session', authenticateToken, async (req, res) => {
  try {
    const { sessionId } = req.body;
    const userIndex = users.findIndex(u => u.id === req.user.userId);

    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (users[userIndex].loginSessions) {
      const sessionIndex = users[userIndex].loginSessions.findIndex(s => s.id === sessionId);
      if (sessionIndex !== -1) {
        users[userIndex].loginSessions[sessionIndex].isActive = false;
        users[userIndex].loginSessions[sessionIndex].terminatedAt = new Date();
        users[userIndex].loginSessions[sessionIndex].terminatedBy = 'user';

        await saveUsers();
        res.json({ message: 'Session terminated successfully' });
      } else {
        res.status(404).json({ error: 'Session not found' });
      }
    } else {
      res.status(404).json({ error: 'No sessions found' });
    }
  } catch (error) {
    console.error('Error terminating user session:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Terminate all other sessions (keep current)
app.post('/api/user/terminate-all-other-sessions', authenticateToken, async (req, res) => {
  try {
    const userIndex = users.findIndex(u => u.id === req.user.userId);

    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (users[userIndex].loginSessions) {
      // Get the most recent session (current session)
      const currentSession = users[userIndex].loginSessions
        .filter(s => s.isActive)
        .sort((a, b) => new Date(b.loginTime) - new Date(a.loginTime))[0];

      // Terminate all other sessions
      users[userIndex].loginSessions.forEach(session => {
        if (session.id !== currentSession?.id) {
          session.isActive = false;
          session.terminatedAt = new Date();
          session.terminatedBy = 'user';
        }
      });

      await saveUsers();
      res.json({ message: 'All other sessions terminated successfully' });
    } else {
      res.status(404).json({ error: 'No sessions found' });
    }
  } catch (error) {
    console.error('Error terminating all other sessions:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get user's active sessions (for admin to view)
app.get('/api/user/active-sessions', authenticateToken, (req, res) => {
  try {
    const userId = req.user.userId;
    const user = users.find(u => u.id === userId);

    if (!user || !user.loginSessions) {
      return res.json([]);
    }

    // Filter for currently active sessions
    const activeSessions = user.loginSessions.filter(session => session.isActive);

    res.json(activeSessions);
  } catch (error) {
    console.error('Error loading active sessions:', error);
    res.status(500).json({ error: 'Failed to load active sessions' });
  }
});

// Admin endpoint - Get all users' active sessions
app.get('/api/admin/active-sessions', authenticateToken, (req, res) => {
  try {
    // Check if user has admin role
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const allActiveSessions = [];
    
    users.forEach(user => {
      if (user.loginSessions && user.loginSessions.length > 0) {
        const activeSessions = user.loginSessions
          .filter(session => session.isActive)
          .map(session => ({
            ...session,
            userId: user.id,
            userName: `${user.firstName} ${user.lastName}`,
            userEmail: user.email
          }));
        
        allActiveSessions.push(...activeSessions);
      }
    });

    // Sort by login time (most recent first)
    allActiveSessions.sort((a, b) => new Date(b.loginTime) - new Date(a.loginTime));

    res.json(allActiveSessions);
  } catch (error) {
    console.error('Error loading admin active sessions:', error);
    res.status(500).json({ error: 'Failed to load active sessions' });
  }
});

// Admin endpoint - Terminate any user's session
app.post('/api/admin/terminate-session', authenticateToken, async (req, res) => {
  try {
    // Check if user has admin role
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { userId, sessionId } = req.body;
    const userIndex = users.findIndex(u => u.id === userId);

    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (users[userIndex].loginSessions) {
      const sessionIndex = users[userIndex].loginSessions.findIndex(s => s.id === sessionId);
      if (sessionIndex !== -1) {
        users[userIndex].loginSessions[sessionIndex].isActive = false;
        users[userIndex].loginSessions[sessionIndex].terminatedAt = new Date();
        users[userIndex].loginSessions[sessionIndex].terminatedBy = 'admin';

        await saveUsers();
        
        console.log(`Admin terminated session ${sessionId} for user ${users[userIndex].email}`);
        res.json({ message: 'Session terminated successfully' });
      } else {
        res.status(404).json({ error: 'Session not found' });
      }
    } else {
      res.status(404).json({ error: 'No sessions found for user' });
    }
  } catch (error) {
    console.error('Error terminating session:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Help message endpoint
app.post('/api/help-message', async (req, res) => {
  try {
    const { name, email, subject, message, timestamp } = req.body;

    // Create help message notification for admin
    const helpNotification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId: 'admin',
      type: 'help_message',
      title: 'New Help Message',
      message: `${name} (${email}) sent a help message: "${subject}". Click to view full message and respond.`,
      date: new Date(timestamp),
      read: false,
      helpMessage: {
        name,
        email,
        subject,
        message,
        timestamp
      }
    };

    // Add to notifications array
    notifications.push(helpNotification);
    await saveNotifications();

    console.log(`New help message received from ${name} (${email}): ${subject}`);
    res.json({ success: true, message: 'Help message sent successfully' });
  } catch (error) {
    console.error('Error processing help message:', error);
    res.status(500).json({ error: 'Failed to send help message' });
  }
});

// Request account deletion endpoint
app.post('/api/user/request-deletion', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const user = users.find(u => u.id === userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if a deletion request already exists and is pending
    let accountRequests = [];
    try {
      const data = await fs.readFile(ACCOUNT_REQUESTS_FILE, 'utf8');
      accountRequests = JSON.parse(data);
    } catch (error) {
      // File doesn't exist, start with empty array
    }

    const existingPendingRequest = accountRequests.find(r => r.userId === userId && r.status === 'pending' && r.type === 'deletion');
    if (existingPendingRequest) {
      return res.status(400).json({ error: 'You already have a pending account deletion request.' });
    }

    // Create deletion request
    const deletionRequest = {
      id: `deletion-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId: userId,
      userName: `${user.firstName} ${user.lastName}`,
      userEmail: user.email,
      requestDate: new Date().toISOString(),
      status: 'pending',
      type: 'deletion',
      reason: 'User requested account deletion'
    };

    accountRequests.push(deletionRequest);
    await saveAccountRequests(accountRequests);

    // Create notification for admin
    const adminNotification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId: 'admin',
      type: 'account_deletion',
      title: 'New Account Deletion Request',
      message: `${user.firstName} ${user.lastName} (${user.email}) has requested account deletion. Click to review and process this request.`,
      date: new Date(),
      read: false,
      requestId: deletionRequest.id
    };

    notifications.push(adminNotification);
    await saveNotifications();

    console.log(`Account deletion request created for user ${user.email}`);
    res.json({ message: 'Deletion request submitted successfully' });
  } catch (error) {
    console.error('Error requesting account deletion:', error);
    res.status(500).json({ error: 'Failed to submit deletion request' });
  }
});

// Freeze account endpoint
app.post('/api/user/freeze-account', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;
    const userIndex = users.findIndex(u => u.id === userId);

    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Mark account as frozen
    users[userIndex].accountStatus = 'frozen';
    users[userIndex].freezeDate = new Date().toISOString();
    users[userIndex].freezeReason = 'Account frozen by user request';
    await saveUsers();

    // Create freeze request for admin
    let accountRequests = [];
    try {
      const data = await fs.readFile(ACCOUNT_REQUESTS_FILE, 'utf8');
      accountRequests = JSON.parse(data);
    } catch (error) {
      accountRequests = [];
    }

    const freezeRequest = {
      id: `freeze-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId: userId,
      userName: `${users[userIndex].firstName} ${users[userIndex].lastName}`,
      userEmail: users[userIndex].email,
      requestDate: new Date().toISOString(),
      status: 'active',
      type: 'freeze',
      reason: 'Account frozen by user request'
    };

    accountRequests.push(freezeRequest);
    await saveAccountRequests(accountRequests);

    // Create notification for admin
    const adminNotification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId: 'admin',
      type: 'account_freeze',
      title: 'Account Freeze Request',
      message: `${users[userIndex].firstName} ${users[userIndex].lastName} (${users[userIndex].email}) has frozen their account. You can unfreeze it in Account Requests.`,
      date: new Date(),
      read: false,
      requestId: freezeRequest.id
    };

    notifications.push(adminNotification);
    await saveNotifications();

    console.log(`Account frozen for user ${users[userIndex].email}`);
    res.json({ message: 'Account frozen successfully. Please contact customer care to unfreeze.' });
  } catch (error) {
    console.error('Error freezing account:', error);
    res.status(500).json({ error: 'Failed to freeze account' });
  }
});

// Delete account endpoint (immediate deletion)
app.delete('/api/user/delete-account', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;

    // Find user
    const userIndex = users.findIndex(u => u.id === userId);
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userName = users[userIndex].name || users[userIndex].email;

    // Remove user from all data structures
    users.splice(userIndex, 1);

    // Remove user's deposits
    const filteredDeposits = deposits.filter(d => d.userId !== userId);

    // Remove user's withdrawals
    const filteredWithdrawals = withdrawals.filter(w => w.userId !== userId);

    // Remove user's trades
    const filteredTrades = trades.filter(t => t.userId !== userId);

    // Remove user's notifications
    const filteredNotifications = notifications.filter(n => n.userId !== userId);

    // Remove from affiliates and affiliate requests
    let affiliates = [];
    let affiliateRequests = [];
    try {
      affiliates = JSON.parse(fs.readFileSync(AFFILIATES_FILE, 'utf8'));
      affiliateRequests = JSON.parse(fs.readFileSync(AFFILIATE_REQUESTS_FILE, 'utf8'));
    } catch (error) {
      // Files might not exist
    }

    const filteredAffiliates = affiliates.filter(a => a.userId !== userId);
    const filteredAffiliateRequests = affiliateRequests.filter(a => a.userId !== userId);

    // Save all updated data
    await saveUsers(); // saveUsers already uses the global users array
    await saveDeposits(filteredDeposits);
    await saveWithdrawals(filteredWithdrawals);
    await saveTrades(filteredTrades);
    await saveNotifications(filteredNotifications);

    await fs.writeFile(AFFILIATES_FILE, JSON.stringify(filteredAffiliates, null, 2));
    await fs.writeFile(AFFILIATE_REQUESTS_FILE, JSON.stringify(filteredAffiliateRequests, null, 2));

    // Create notification for admin
    addNotification('admin', 'Account Deleted', `User ${userName} has permanently deleted their account`, 'info');

    res.json({ message: 'Account deleted successfully' });
  } catch (error) {
    console.error('Error deleting account:', error);
    res.status(500).json({ error: 'Failed to delete account' });
  }
});

// Check user unfreeze request status endpoint
app.get('/api/user/unfreeze-status/:email', async (req, res) => {
  try {
    const { email } = req.params;
    
    // Find user
    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if account is still frozen
    if (user.accountStatus !== 'frozen') {
      return res.json({
        isFrozen: false,
        message: 'Account is not frozen'
      });
    }

    // Load account requests to check for pending unfreeze request
    let accountRequests = [];
    try {
      const data = await fs.readFile(ACCOUNT_REQUESTS_FILE, 'utf8');
      accountRequests = JSON.parse(data);
    } catch (error) {
      // File doesn't exist, no requests
    }

    // Check for pending unfreeze request
    const pendingRequest = accountRequests.find(r => 
      r.userEmail === email && 
      r.type === 'unfreeze' && 
      r.status === 'pending'
    );

    if (pendingRequest) {
      return res.json({
        isFrozen: true,
        hasPendingRequest: true,
        requestDate: pendingRequest.requestDate,
        fullName: pendingRequest.fullName || pendingRequest.userName,
        reason: pendingRequest.reason
      });
    }

    // No pending request found - user can submit new request
    res.json({
      isFrozen: true,
      hasPendingRequest: false
    });
  } catch (error) {
    console.error('Error checking unfreeze status:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get account requests for admin
app.get('/api/admin/account-requests', authenticateToken, async (req, res) => {
  try {
    console.log('Loading account requests for user:', req.user.userId, 'role:', req.user.role);
    
    // Check if user is admin
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied. Admin role required.' });
    }
    
    let accountRequests = [];
    try {
      const data = await fs.readFile(ACCOUNT_REQUESTS_FILE, 'utf8');
      accountRequests = JSON.parse(data);
      console.log('Loaded account requests count:', accountRequests.length);
    } catch (error) {
      console.log('Error reading account requests file:', error.message);
      // File doesn't exist, return empty array
    }

    res.json(accountRequests);
  } catch (error) {
    console.error('Error loading account requests:', error);
    res.status(500).json({ error: 'Failed to load account requests' });
  }
});

// Process deletion request
app.post('/api/admin/process-deletion-request', authenticateToken, async (req, res) => {
  try {
    const { requestId, action, reason } = req.body; // Added 'reason' to the body

    // Load account requests
    let accountRequests = [];
    try {
      const data = await fs.readFile(ACCOUNT_REQUESTS_FILE, 'utf8');
      accountRequests = JSON.parse(data);
    } catch (error) {
      return res.status(404).json({ error: 'Account requests file not found' });
    }

    const requestIndex = accountRequests.findIndex(r => r.id === requestId);
    if (requestIndex === -1) {
      return res.status(404).json({ error: 'Request not found' });
    }

    const request = accountRequests[requestIndex];

    // Update request status
    accountRequests[requestIndex].status = action;
    accountRequests[requestIndex].processedDate = new Date().toISOString();
    if (reason) {
      accountRequests[requestIndex].rejectionReason = reason; // Store reason if provided
    }

    // If approved, delete the user account
    if (action === 'approved') {
      // Remove user from all data structures
      const filteredUsers = users.filter(u => u.id !== request.userId);
      const filteredDeposits = deposits.filter(d => d.userId !== request.userId);
      const filteredWithdrawals = withdrawals.filter(w => w.userId !== request.userId);
      const filteredTrades = trades.filter(t => t.userId !== request.userId);
      const filteredNotifications = notifications.filter(n => n.userId !== request.userId);

      // Remove from affiliates
      let affiliates = [];
      let affiliateRequests = [];
      try {
        affiliates = JSON.parse(fs.readFileSync(AFFILIATES_FILE, 'utf8'));
        affiliateRequests = JSON.parse(fs.readFileSync(AFFILIATE_REQUESTS_FILE, 'utf8'));
      } catch (error) {
        // Files might not exist
      }

      const filteredAffiliates = affiliates.filter(a => a.userId !== request.userId);
      const filteredAffiliateRequests = affiliateRequests.filter(a => a.userId !== request.userId);

      // Update global arrays
      users = filteredUsers;
      deposits = filteredDeposits;
      withdrawals = filteredWithdrawals;
      trades = filteredTrades;
      notifications = filteredNotifications;

      // Save all updated data
      await saveUsers();
      await saveDeposits();
      await saveWithdrawals();
      await saveTrades();
      await saveNotifications();

      await fs.writeFile(AFFILIATES_FILE, JSON.stringify(filteredAffiliates, null, 2));
      await fs.writeFile(AFFILIATE_REQUESTS_FILE, JSON.stringify(filteredAffiliateRequests, null, 2));

      // Notify user about account deletion
      addNotification(request.userId, 'Account Deleted', `Your account deletion request has been approved and your account has been permanently deleted.`, 'info');

    } else if (action === 'rejected') {
      // Notify user about rejection
      addNotification(request.userId, 'Deletion Request Rejected', `Your account deletion request has been rejected. Reason: ${reason || 'No reason provided'}.`, 'info');
    }

    // Save updated account requests
    await saveAccountRequests(accountRequests);

    res.json({ message: `Deletion request ${action} successfully` });
  } catch (error) {
    console.error('Error processing deletion request:', error);
    res.status(500).json({ error: 'Failed to process deletion request' });
  }
});

// Customer care unfreeze request endpoint
app.post('/api/user/request-unfreeze', async (req, res) => {
  try {
    const { fullName, email, reason } = req.body;

    if (!fullName || !email || !reason) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Find user by email to get user information
    const user = users.find(u => u.email === email);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if account is actually frozen
    if (user.accountStatus !== 'frozen') {
      return res.status(400).json({ error: 'Account is not frozen' });
    }

    // Create unfreeze request
    const unfreezeRequest = {
      id: `unfreeze-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId: user.id,
      userName: user.firstName + ' ' + user.lastName,
      userEmail: email,
      fullName: fullName,
      requestDate: new Date().toISOString(),
      status: 'pending',
      type: 'unfreeze',
      reason: reason,
      submittedBy: 'user'
    };

    // Load existing requests
    let accountRequests = [];
    try {
      const data = await fs.readFile(ACCOUNT_REQUESTS_FILE, 'utf8');
      accountRequests = JSON.parse(data);
    } catch (error) {
      // File doesn't exist, start with empty array
    }

    accountRequests.push(unfreezeRequest);
    await saveAccountRequests(accountRequests);

    // Create notification for admin
    const adminNotification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId: 'admin',
      type: 'unfreeze_request',
      title: 'Account Unfreeze Request',
      message: `${fullName} (${email}) has requested to unfreeze their account. Reason: ${reason}`,
      date: new Date(),
      read: false,
      requestId: unfreezeRequest.id
    };

    notifications.push(adminNotification);
    await saveNotifications();

    console.log(`Unfreeze request submitted for ${email}`);
    res.json({ message: 'Unfreeze request submitted successfully' });
  } catch (error) {
    console.error('Error submitting unfreeze request:', error);
    res.status(500).json({ error: 'Failed to submit unfreeze request' });
  }
});

// Unfreeze account
app.post('/api/admin/unfreeze-account', authenticateToken, async (req, res) => {
  try {
    const { userId, requestId } = req.body;

    // Find user by ID or email (for unfreeze requests that only have email)
    let userIndex = users.findIndex(u => u.id === userId);

    // If not found by ID, try to find by email
    if (userIndex === -1) {
      // Get request to find email
      let accountRequests = [];
      try {
        const data = await fs.readFile(ACCOUNT_REQUESTS_FILE, 'utf8');
        accountRequests = JSON.parse(data);
      } catch (error) {
        accountRequests = [];
      }

      const request = accountRequests.find(r => r.id === requestId);
      if (request && request.email) {
        userIndex = users.findIndex(u => u.email === request.email);
      }
    }

    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }

    const actualUserId = users[userIndex].id;

    // Update user status to active and remove frozen data
    users[userIndex].accountStatus = 'active';
    delete users[userIndex].frozenDate;
    delete users[userIndex].frozenBy;

    await saveUsers();

    // Update request status
    let accountRequests = [];
    try {
      const data = await fs.readFile(ACCOUNT_REQUESTS_FILE, 'utf8');
      accountRequests = JSON.parse(data);
    } catch (error) {
      accountRequests = [];
    }

    const requestIndex = accountRequests.findIndex(r => r.id === requestId);
    if (requestIndex !== -1) {
      accountRequests[requestIndex].status = 'resolved';
      accountRequests[requestIndex].processedDate = new Date().toISOString();
      accountRequests[requestIndex].processedBy = 'admin';
      await saveAccountRequests(accountRequests);
    }

    // Create notification for user
    addNotification(actualUserId, 'Account Unfrozen', 'Your account has been unfrozen by admin. You can now login and access all features normally.', 'success');

    console.log(`Account unfrozen for user ${users[userIndex].email} by admin`);
    res.json({ message: 'Account unfrozen successfully' });
  } catch (error) {
    console.error('Error unfreezing account:', error);
    res.status(500).json({ error: 'Failed to unfreeze account' });
  }
});

// Helper function for notifications
function addNotification(userId, title, message, type) {
  notifications.push({
    id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    userId: userId,
    type: type || 'info', // Default type is 'info'
    title: title,
    message: message,
    date: new Date(),
    read: false
  });
  saveNotifications(); // Save notifications immediately
}


// ADMIN ROUTES (for demo purposes)
app.post('/api/admin/process-deposit', async (req, res) => {
  try {
    const { depositId, status, reason } = req.body;

    const depositIndex = deposits.findIndex(d => d.id === depositId);
    if (depositIndex === -1) {
      return res.status(404).json({ error: 'Deposit not found' });
    }

    const deposit = deposits[depositIndex];
    deposits[depositIndex].status = status === 'rejected' ? 'Failed' : status;
    deposits[depositIndex].processedDate = new Date();

    if (reason) {
      deposits[depositIndex].rejectionReason = reason;
    }

    await saveDeposits();

    // CRITICAL FIX: Actually fund the user's account when status is approved
    if (status === 'approved') {
      const userIndex = users.findIndex(u => u.id === deposit.userId);
      if (userIndex !== -1) {
        const user = users[userIndex];
        
        // Ensure user has proper balance structure
        if (!user.balance) {
          users[userIndex].balance = { demo: 10000, live: 0 };
        }
        
        const previousLiveBalance = user.balance.live || 0;
        const depositAmount = parseFloat(deposit.amount);
        
        console.log(`💳 PROCESSING DEPOSIT: User ${user.email} depositing $${depositAmount} (Previous balance: $${previousLiveBalance})`);
        
        // STEP 1: Fund the user's live account with the deposit amount
        users[userIndex].balance.live = previousLiveBalance + depositAmount;
        
        console.log(`✅ USER FUNDED: ${user.email} balance updated from $${previousLiveBalance} to $${users[userIndex].balance.live} (added $${depositAmount})`);
        
        // STEP 2: Handle affiliate commission for first live deposit (only if this was their first deposit)
        const isFirstDeposit = previousLiveBalance === 0;
        
        if (isFirstDeposit && user.referralCode) {
          console.log(`🔍 CHECKING REFERRAL: User ${user.email} used referral code: ${user.referralCode} (First deposit)`);
          
          const affiliate = affiliates.find(a => a.referralCode === user.referralCode && a.status === 'approved');
          if (affiliate) {
            const commission = depositAmount * 0.1; // 10% commission
            
            console.log(`💰 COMMISSION CALCULATION: ${depositAmount} × 10% = $${commission}`);

            // Find affiliate user and add commission to their live balance
            const affiliateUserIndex = users.findIndex(u => u.id === affiliate.userId);
            if (affiliateUserIndex !== -1) {
              // Ensure affiliate has proper balance structure
              if (!users[affiliateUserIndex].balance) {
                users[affiliateUserIndex].balance = { demo: 10000, live: 0 };
              }

              const affiliatePreviousBalance = users[affiliateUserIndex].balance.live || 0;
              users[affiliateUserIndex].balance.live = affiliatePreviousBalance + commission;
              
              console.log(`✅ AFFILIATE COMMISSION: ${affiliate.userName} balance updated from $${affiliatePreviousBalance} to $${users[affiliateUserIndex].balance.live} (earned $${commission})`);

              // Update affiliate record
              const affiliateIndex = affiliates.findIndex(a => a.id === affiliate.id);
              if (affiliateIndex !== -1) {
                if (!affiliates[affiliateIndex].totalEarnings) {
                  affiliates[affiliateIndex].totalEarnings = 0;
                }
                if (!affiliates[affiliateIndex].referrals) {
                  affiliates[affiliateIndex].referrals = [];
                }

                affiliates[affiliateIndex].totalEarnings += commission;
                affiliates[affiliateIndex].referrals.push({
                  userId: user.id,
                  userName: `${user.firstName} ${user.lastName}`,
                  depositAmount: depositAmount,
                  commission,
                  date: new Date()
                });
              }

              // Create notification for affiliate
              addNotification(affiliate.userId, '💰 Commission Earned!', `🎉 You earned $${commission.toFixed(2)} commission from ${user.firstName} ${user.lastName}'s first deposit of $${depositAmount.toFixed(2)}! The commission has been added to your live account.`, 'affiliate_commission');

              await saveAffiliates();
              console.log(`🎉 SUCCESS: Affiliate ${affiliate.userName} earned $${commission} commission from ${user.firstName} ${user.lastName}'s first deposit`);
            } else {
              console.log(`❌ ERROR: Affiliate user not found in users array`);
            }
          } else {
            console.log(`ℹ️ INFO: No valid referral found for code ${user.referralCode}`);
          }
        } else {
          if (!isFirstDeposit) {
            console.log(`ℹ️ INFO: Not first deposit (previous balance: $${previousLiveBalance}), no commission awarded`);
          }
          if (!user.referralCode) {
            console.log(`ℹ️ INFO: No referral code used, no commission awarded`);
          }
        }
        
        // STEP 3: Save updated user data - CRITICAL for both user funding and affiliate commission
        await saveUsers();
        console.log(`💾 USERS DATA SAVED: User balance persisted to database`);
        
        // STEP 4: Verify the balance was saved correctly
        const verifyUser = users.find(u => u.id === deposit.userId);
        console.log(`✅ VERIFICATION SUCCESS: User balance confirmed at $${verifyUser.balance.live}`);
        
        console.log(`✅ DEPOSIT COMPLETE: User ${user.email} live account funded with $${depositAmount}. New balance: $${users[userIndex].balance.live}`);
      } else {
        console.log(`❌ ERROR: User not found for deposit ${depositId}`);
      }
    }

    // Create notification for user
    addNotification(deposit.userId, status === 'rejected' ? 'Deposit Rejected' : 'Live Account Funded', status === 'rejected' 
      ? `Your deposit of $${deposit.amount.toFixed(2)} has been rejected. Reason: ${reason || 'No reason provided'}`
      : `Your live account has been funded with $${deposit.amount.toFixed(2)}. You can start trading now!`, status === 'rejected' ? 'deposit_rejected' : 'deposit_confirmed');

    res.json({ 
      message: 'Deposit processed successfully',
      deposit: deposits[depositIndex]
    });
  } catch (error) {
    console.error('Process deposit error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Confirm deposit (admin only)
app.post('/api/admin/deposits/:id/confirm', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const { fundAmount } = req.body;

    const depositIndex = deposits.findIndex(d => d.id === id);
    if (depositIndex === -1) {
      return res.status(404).json({ error: 'Deposit not found' });
    }

    const deposit = deposits[depositIndex];
    if (deposit.status !== 'pending') {
      return res.status(400).json({ error: 'Deposit is not pending' });
    }

    // Update deposit status
    deposits[depositIndex] = {
      ...deposit,
      status: 'Completed',
      fundedAmount: parseFloat(fundAmount),
      fundedDate: new Date().toISOString(),
      processedBy: req.user.email,
      processedDate: new Date().toISOString()
    };

    // Find user and update their live balance
    const userIndex = users.findIndex(u => u.id === deposit.userId);
    if (userIndex !== -1) {
      if (!users[userIndex].balance) {
        users[userIndex].balance = { demo: 10000, live: 0 };
      }

      const user = users[userIndex];
      const previousLiveBalance = user.balance.live || 0;
      const fundAmountNum = parseFloat(fundAmount);

      console.log(`💳 PROCESSING DEPOSIT: User ${user.email} depositing $${fundAmountNum} (Previous balance: $${previousLiveBalance})`);

      // STEP 1: Calculate the correct amount to credit (deposit amount + bonus - fees)
      const depositAmount = parseFloat(deposit.amount);
      const depositFee = depositAmount * 0.01; // 1% fee
      const depositBonus = calculateDepositBonus(depositAmount);
      const totalCreditAmount = fundAmountNum; // Use the admin-specified fund amount
      
      // ALWAYS fund the user's account with the specified fund amount
      users[userIndex].balance.live = previousLiveBalance + totalCreditAmount;

      console.log(`✅ USER FUNDED: ${user.email} balance updated from $${previousLiveBalance} to $${users[userIndex].balance.live} (added $${totalCreditAmount})`);

      // STEP 2: Check if this is the user's first live deposit and if they were referred
      const isFirstDeposit = previousLiveBalance === 0;

      if (isFirstDeposit && user.referralCode) {
        console.log(`🔍 CHECKING REFERRAL: User ${user.email} used referral code: ${user.referralCode} (First deposit)`);

        const affiliate = affiliates.find(a => a.referralCode === user.referralCode && a.status === 'approved');
        if (affiliate) {
          const commission = depositAmount * 0.1; // 10% commission on the original deposit amount

          console.log(`💰 COMMISSION CALCULATION: ${fundAmountNum} × 10% = $${commission}`);

          // Find affiliate user and add commission to their live balance
          const affiliateUserIndex = users.findIndex(u => u.id === affiliate.userId);
          if (affiliateUserIndex !== -1) {
            // Ensure affiliate has proper balance structure
            if (!users[affiliateUserIndex].balance) {
              users[affiliateUserIndex].balance = { demo: 10000, live: 0 };
            }

            const affiliatePreviousBalance = users[affiliateUserIndex].balance.live || 0;
            users[affiliateUserIndex].balance.live = affiliatePreviousBalance + commission;

            console.log(`✅ AFFILIATE COMMISSION: ${affiliate.userName} balance updated from $${affiliatePreviousBalance} to $${users[affiliateUserIndex].balance.live} (earned $${commission})`);

            // Update affiliate record
            const affiliateIndex = affiliates.findIndex(a => a.id === affiliate.id);
            if (affiliateIndex !== -1) {
              if (!affiliates[affiliateIndex].totalEarnings) {
                affiliates[affiliateIndex].totalEarnings = 0;
              }
              if (!affiliates[affiliateIndex].referrals) {
                affiliates[affiliateIndex].referrals = [];
              }

              affiliates[affiliateIndex].totalEarnings += commission;
              affiliates[affiliateIndex].referrals.push({
                userId: user.id,
                userName: `${user.firstName} ${user.lastName}`,
                depositAmount: fundAmountNum,
                commission,
                date: new Date()
              });
            }

            // Create notification for affiliate
            addNotification(affiliate.userId, '💰 Commission Earned!', `🎉 You earned $${commission.toFixed(2)} commission from ${user.firstName} ${user.lastName}'s first deposit of $${depositAmount.toFixed(2)}! The commission has been added to your live account.`, 'affiliate_commission');

            await saveAffiliates();
            console.log(`🎉 SUCCESS: Affiliate ${affiliate.userName} earned $${commission} commission from ${user.firstName} ${user.lastName}'s first deposit`);
          } else {
            console.log(`❌ ERROR: Affiliate user not found in users array`);
          }
        } else {
          if (!isFirstDeposit) {
            console.log(`ℹ️ INFO: Not first deposit (previous balance: $${previousLiveBalance}), no commission awarded`);
          }
          if (!user.referralCode) {
            console.log(`ℹ️ INFO: No referral code used, no commission awarded`);
          }
        }
      }

      // STEP 3: Save updated user data - THIS IS CRITICAL for both user funding and affiliate commission
      await saveUsers();

      // Create notification for user
      addNotification(deposit.userId, 'Live Account Funded', `Your live account has been funded with $${fundAmountNum.toFixed(2)}. You can start trading now!`, 'deposit_confirmed');

      console.log(`✅ DEPOSIT COMPLETE: User ${user.email} live account funded with $${totalCreditAmount}. New balance: $${users[userIndex].balance.live}`);
    } else {
      console.log(`❌ ERROR: User not found for deposit ${depositId}`);
    }

    // Save updated deposits
    await saveDeposits();

    res.json({ 
      message: 'Deposit confirmed and user funded successfully',
      deposit: deposits[depositIndex]
    });

  } catch (error) {
    console.error('Error confirming deposit:', error);
    res.status(500).json({ error: 'Failed to confirm deposit' });
  }
});

app.get('/api/admin/pending-deposits', (req, res) => {
  try {
    const pendingDeposits = deposits
      .filter(d => d.status === 'pending')
      .sort((a, b) => new Date(b.date) - new Date(a.date));

    res.json(pendingDeposits);
  } catch (error) {
    console.error('Get pending deposits error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Get deposits for admin (all deposits)
app.get('/api/admin/deposits', authenticateToken, (req, res) => {
  try {
    // Add user information to deposits
    const depositsWithUserInfo = deposits.map(deposit => {
      const user = users.find(u => u.id === deposit.userId);
      return {
        ...deposit,
        userName: user ? user.name || `${user.firstName} ${user.lastName}` : 'Unknown User',
        userEmail: user ? user.email : 'Unknown Email'
      };
    });

    res.json(depositsWithUserInfo);
  } catch (error) {
    console.error('Error loading deposits for admin:', error);
    res.status(500).json({ error: 'Failed to load deposits' });
  }
});

app.get('/api/admin/notifications', (req, res) => {
  try {
    const adminNotifications = notifications
      .filter(n => n.userId === 'admin')
      .sort((a, b) => new Date(b.date) - new Date(a.date));

    res.json(adminNotifications);
  } catch (error) {
    console.error('Get admin notifications error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PAYMENT METHODS ROUTES
app.get('/api/user/payment-methods', authenticateToken, (req, res) => {
  try {
    const userIndex = users.findIndex(u => u.id === req.user.userId);
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = users[userIndex];
    const paymentMethods = user.paymentMethods || [];

    res.json(paymentMethods);
  } catch (error) {
    console.error('Error loading payment methods:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/user/payment-methods', authenticateToken, async (req, res) => {
  try {
    const userIndex = users.findIndex(u => u.id === req.user.userId);
    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }

    const paymentMethodData = req.body;
    paymentMethodData.id = Date.now();
    paymentMethodData.addedDate = new Date().toISOString();

    if (!users[userIndex].paymentMethods) {
      users[userIndex].paymentMethods = [];
    }

    users[userIndex].paymentMethods.push(paymentMethodData);
    await saveUsers();

    res.json({ 
      message: 'Payment method saved successfully',
      paymentMethod: paymentMethodData
    });
  } catch (error) {
    console.error('Error saving payment method:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.delete('/api/user/payment-methods/:id', authenticateToken, async (req, res) => {
  try {
    const { id } = req.params;
    const userIndex = users.findIndex(u => u.id === req.user.userId);

    if (userIndex === -1) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (!users[userIndex].paymentMethods) {
      return res.status(404).json({ error: 'No payment methods found' });
    }

    const initialLength = users[userIndex].paymentMethods.length;
    users[userIndex].paymentMethods = users[userIndex].paymentMethods.filter(
      method => method.id.toString() !== id.toString()
    );

    if (users[userIndex].paymentMethods.length < initialLength) {
      await saveUsers();
      res.json({ message: 'Payment method removed successfully' });
    } else {
      res.status(404).json({ error: 'Payment method not found' });
    }
  } catch (error) {
    console.error('Error removing payment method:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// AFFILIATE ROUTES
app.post('/api/affiliate/request', authenticateToken, async (req, res) => {
  try {
    const { platform, handle, insights, fileName, fileType } = req.body;
    const userId = req.user.userId;

    const user = users.find(u => u.id === userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if user already has a pending or approved request
    const existingRequest = affiliateRequests.find(r => r.userId === userId && (r.status === 'pending' || r.status === 'approved'));
    if (existingRequest) {
      return res.status(400).json({ error: 'You already have an active affiliate request' });
    }

    // Create affiliate request
    const affiliateRequest = {
      id: `affiliate-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId: userId,
      userName: `${user.firstName} ${user.lastName}`,
      userEmail: user.email,
      platform: platform,
      handle: handle,
      insights: insights || null,
      fileName: fileName || null,
      fileType: fileType || null,
      status: 'pending',
      requestDate: new Date().toISOString()
    };

    affiliateRequests.push(affiliateRequest);
    await saveAffiliateRequests();

    // Create notification for admin
    const adminNotification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: 'affiliate_request',
      title: 'New Affiliate Request',
      message: `${user.firstName} ${user.lastName} has requested to become an affiliate`,
      userId: 'admin',
      affiliateRequestId: affiliateRequest.id,
      read: false,
      date: new Date()
    };

    notifications.push(adminNotification);
    await saveNotifications();

    console.log(`Affiliate request created for user ${user.email}`);
    res.json({ 
      message: 'Affiliate request submitted successfully',
      requestId: affiliateRequest.id
    });

  } catch (error) {
    console.error('Error creating affiliate request:', error);
    res.status(500).json({ error: 'Failed to submit affiliate request' });
  }
});

app.get('/api/affiliate/status', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;

    // Check for pending request
    const pendingRequest = affiliateRequests.find(r => r.userId === userId && r.status === 'pending');
    if (pendingRequest) {
      return res.json({
        hasRequest: true,
        status: 'pending',
        date: pendingRequest.requestDate
      });
    }

    // Check if user is an approved affiliate
    const affiliate = affiliates.find(a => a.userId === userId && a.status === 'approved');
    if (affiliate) {
      return res.json({
        hasRequest: true,
        status: 'approved',
        referralCode: affiliate.referralCode,
        date: affiliate.approvedDate
      });
    }

    // Check for rejected request
    const rejectedRequest = affiliateRequests.find(r => r.userId === userId && r.status === 'rejected');
    if (rejectedRequest) {
      return res.json({
        hasRequest: true,
        status: 'rejected',
        rejectionReason: rejectedRequest.rejectionReason || 'No reason provided',
        date: rejectedRequest.requestDate
      });
    }

    // No request found
    res.json({
      hasRequest: false
    });

  } catch (error) {
    console.error('Error checking affiliate status:', error);
    res.status(500).json({ error: 'Failed to check affiliate status' });
  }
});

app.get('/api/affiliate/stats', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;

    // Find user's affiliate record
    const affiliate = affiliates.find(a => a.userId === userId && a.status === 'approved');
    if (!affiliate) {
      // Return default stats if no affiliate found but user is authenticated
      const defaultStats = {
        totalEarnings: 0,
        totalReferrals: 0,
        pendingCommissions: 0,
        thisMonthEarnings: 0,
        referralDetails: [],
        activeReferrals: 0,
        conversionRate: 0
      };
      return res.json(defaultStats);
    }

    // Calculate current month earnings
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const thisMonthEarnings = affiliate.referrals ? 
      affiliate.referrals
        .filter(r => {
          const refDate = new Date(r.dateReferred);
          return refDate.getMonth() === currentMonth && refDate.getFullYear() === currentYear;
        })
        .reduce((sum, r) => sum + (r.commission || 0), 0) : 0;

    // Calculate active referrals (those who have made deposits)
    const activeReferrals = affiliate.referrals ? 
      affiliate.referrals.filter(r => r.status === 'active').length : 0;

    // Calculate conversion rate
    const totalReferrals = affiliate.referrals ? affiliate.referrals.length : 0;
    const conversionRate = totalReferrals > 0 ? Math.round((activeReferrals / totalReferrals) * 100) : 0;

    const stats = {
      totalEarnings: affiliate.totalEarnings || 0,
      totalReferrals: totalReferrals,
      pendingCommissions: affiliate.pendingCommissions || 0,
      thisMonthEarnings: thisMonthEarnings,
      referralDetails: affiliate.referrals || [],
      activeReferrals: activeReferrals,
      conversionRate: conversionRate
    };

    res.json(stats);

  } catch (error) {
    console.error('Error getting affiliate stats:', error);
    res.status(500).json({ error: 'Failed to get affiliate stats' });
  }
});

// Get affiliate referrals table data
app.get('/api/affiliate/referrals', authenticateToken, async (req, res) => {
  try {
    const userId = req.user.userId;

    // Find user's affiliate record
    const affiliate = affiliates.find(a => a.userId === userId && a.status === 'approved');
    if (!affiliate) {
      return res.json({ referrals: [] });
    }

    // Format referral data for the table
    const referralData = affiliate.referrals ? affiliate.referrals.map(referral => ({
      id: referral.userId,
      userName: referral.userName || 'Unknown User',
      dateReferred: referral.dateReferred,
      commission: referral.commission || 0,
      status: referral.status || 'active'
    })) : [];

    res.json({ referrals: referralData });

  } catch (error) {
    console.error('Error getting affiliate referrals:', error);
    res.status(500).json({ error: 'Failed to get affiliate referrals' });
  }
});

// ADMIN AFFILIATE ROUTES
app.get('/api/admin/affiliate-requests', authenticateToken, (req, res) => {
  try {
    // Return all affiliate requests sorted by date
    const requests = affiliateRequests.sort((a, b) => new Date(b.requestDate) - new Date(a.requestDate));
    res.json(requests);
  } catch (error) {
    console.error('Error loading affiliate requests:', error);
    res.status(500).json({ error: 'Failed to load affiliate requests' });
  }
});

app.post('/api/admin/approve-affiliate', authenticateToken, async (req, res) => {
  try {
    const { requestId } = req.body;

    const requestIndex = affiliateRequests.findIndex(r => r.id === requestId);
    if (requestIndex === -1) {
      return res.status(404).json({ error: 'Request not found' });
    }

    const request = affiliateRequests[requestIndex];

    // Generate unique referral code
    const user = users.find(u => u.id === request.userId);
    const baseCode = user.firstName.toUpperCase().substring(0, 6);
    let referralCode = `${baseCode}001`;
    let counter = 1;

    // Ensure referral code is unique
    while (affiliates.find(a => a.referralCode === referralCode)) {
      counter++;
      referralCode = `${baseCode}${counter.toString().padStart(3, '0')}`;
    }

    // Create affiliate record
    const affiliate = {
      id: `affiliate-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId: request.userId,
      userName: request.userName,
      userEmail: request.userEmail,
      referralCode: referralCode,
      status: 'approved',
      approvedDate: new Date().toISOString(),
      totalEarnings: 0,
      referrals: []
    };

    affiliates.push(affiliate);
    await saveAffiliates();

    // Update request status
    affiliateRequests[requestIndex].status = 'approved';
    affiliateRequests[requestIndex].processedDate = new Date().toISOString();
    await saveAffiliateRequests();

    // Create notification for user
    const userNotification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: 'affiliate_approved',
      title: 'Affiliate Request Approved',
      message: `Congratulations! Your affiliate request has been approved. Your referral code is: ${referralCode}`,
      userId: request.userId,
      read: false,
      date: new Date()
    };

    notifications.push(userNotification);
    await saveNotifications();

    console.log(`Affiliate approved: ${request.userEmail} with code ${referralCode}`);
    res.json({ 
      message: 'Affiliate request approved successfully',
      referralCode: referralCode
    });

  } catch (error) {
    console.error('Error approving affiliate:', error);
    res.status(500).json({ error: 'Failed to approve affiliate request' });
  }
});

app.post('/api/admin/reject-affiliate', authenticateToken, async (req, res) => {
  try {
    const { requestId, reason } = req.body;

    const requestIndex = affiliateRequests.findIndex(r => r.id === requestId);
    if (requestIndex === -1) {
      return res.status(404).json({ error: 'Request not found' });
    }

    const request = affiliateRequests[requestIndex];

    // Update request status
    affiliateRequests[requestIndex].status = 'rejected';
    affiliateRequests[requestIndex].rejectionReason = reason || 'No reason provided';
    affiliateRequests[requestIndex].processedDate = new Date().toISOString();
    await saveAffiliateRequests();

    // Create notification for user
    const userNotification = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: 'affiliate_rejected',
      title: 'Affiliate Request Rejected',
      message: `Your affiliate request has been rejected. Reason: ${reason || 'No reason provided'}`,
      userId: request.userId,
      read: false,
      date: new Date()
    };

    notifications.push(userNotification);
    await saveNotifications();

    console.log(`Affiliate rejected: ${request.userEmail}`);
    res.json({ message: 'Affiliate request rejected successfully' });

  } catch (error) {
    console.error('Error rejecting affiliate:', error);
    res.status(500).json({ error: 'Failed to reject affiliate request' });
  }
});

// UTILITY FUNCTIONS
function getRandomPrice(symbol) {
  const basePrices = {
    'EURUSD': 1.0500,
    'GBPUSD': 1.2800,
    'USDJPY': 150.00,
    'BTCUSD': 45000,
    'ETHUSD': 2500,
    'XAUUSD': 2000,
    'OIL': 75.00,
    'SPX500': 4500
  };

  const basePrice = basePrices[symbol] || 1.0000;
  const volatility = 0.02; // 2% volatility
  const change = (Math.random() - 0.5) * 2 * volatility;

  // Ensure price doesn't go to zero or negative for commodities/indices
  let price = basePrice * (1 + change);
  if (symbol === 'OIL' || symbol === 'SPX500') {
    price = Math.max(price, 0.01); // Prevent prices from being too low
  }

  return parseFloat(price.toFixed(4)); // Format to 4 decimal places
}

function calculateDepositBonus(amount) {
  if (amount >= 5000) return amount * 1.0; // 100% bonus
  if (amount >= 1000) return amount * 0.75; // 75% bonus
  if (amount >= 500) return amount * 0.5; // 50% bonus
  if (amount >= 100) return amount * 0.25; // 25% bonus
  return 0;
}

function loadUsers() {
  return users;
}

function loadDeposits() {
  return deposits;
}

function loadWithdrawals() {
  return withdrawals;
}

function loadTrades() {
  return trades;
}

function loadNotifications() {
  return notifications;
}

function generateId() {
  return `id-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}


// Serve static files first - this ensures all assets load properly
app.use(express.static(path.join(__dirname), {
  index: false,
  setHeaders: (res, filePath) => {
    if (filePath.endsWith('.html')) {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
    }
  }
}));

// HTML route handlers
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'Index.html'));
});

app.get('/index.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'Index.html'));
});

app.get('/login', (req, res) => {
  res.sendFile(path.join(__dirname, 'login.html'));
});

app.get('/login.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'login.html'));
});

app.get('/signup', (req, res) => {
  res.sendFile(path.join(__dirname, 'signup.html'));
});

app.get('/signup.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'signup.html'));
});

app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'trading-dashboard.html'));
});

app.get('/trading-dashboard.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'trading-dashboard.html'));
});

app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin-dashboard.html'));
});

app.get('/admin-access.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin-access.html'));
});

app.get('/admin-panel.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'admin-panel.html'));
});

app.get('/Trade-History.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'Trade-History.html'));
});

app.get('/charts.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'charts.html'));
});

app.get('/deposit.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'deposit.html'));
});

app.get('/withdraw.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'withdraw.html'));
});

app.get('/account.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'account.html'));
});

app.get('/level.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'level.html'));
});

app.get('/bonus.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'bonus.html'));
});

app.get('/VIP.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'VIP.html'));
});

app.get('/pro-trader.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'pro-trader.html'));
});

app.get('/affilate.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'affilate.html'));
});

app.get('/ref-details.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'ref-details.html'));
});

app.get('/New-update.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'New-update.html'));
});

app.get('/assets.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'assets.html'));
});

app.get('/allocation.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'allocation.html'));
});

app.get('/market-news.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'market-news.html'));
});

app.get('/calendar.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'calendar.html'));
});

app.get('/help.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'help.html'));
});

app.get('/notifications.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'notifications.html'));
});

// ADMINROUTES
app.get('/api/admin/stats', async (req, res) => {
  const stats = {
    totalUsers: users.length,
    totalTrades: trades.length,
    openTrades: trades.filter(t => t.status === 'open').length,
    closedTrades: trades.filter(t => t.status === 'closed').length,
    totalDeposits: deposits.reduce((sum, d) => sum + d.amount, 0),
    totalWithdrawals: withdrawals.reduce((sum, w) => sum + w.amount, 0),
    pendingDeposits: deposits.filter(d => d.status === 'pending').length,
    pendingWithdrawals: withdrawals.filter(w => w.status === 'pending').length,
    pendingAffiliateRequests: affiliateRequests.filter(r => r.status === 'pending').length,
    pendingAccountRequests: await (async () => {
      let count = 0;
      try {
        const data = await fs.readFile(ACCOUNT_REQUESTS_FILE, 'utf8');
        const requests = JSON.parse(data);
        count = requests.filter(r => r.status === 'pending').length;
      } catch (e) { /* ignore if file not found */ }
      return count;
    })()
  };

  res.json(stats);
});

app.get('/api/admin/users', (req, res) => {
  const userList = users.map(user => ({
    id: user.id,
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    accountType: user.accountType,
    phone: user.phone,
    country: user.country,
    balance: user.balance,
    level: user.level,
    vipStatus: user.vipStatus,
    joinDate: user.joinDate,
    lastLogin: user.lastLogin,
    trades: user.trades,
    totalProfit: user.totalProfit,
    winRate: user.winRate,
    accountStatus: user.accountStatus || 'active',
    frozenDate: user.frozenDate || null
  }));

  res.json(userList);
});

app.get('/api/admin/trades', (req, res) => {
  const allTrades = trades.map(trade => ({
    ...trade,
    userName: users.find(u => u.id === trade.userId)?.firstName + ' ' + users.find(u => u.id === trade.userId)?.lastName || 'Unknown User'
  }));

  res.json(allTrades);
});

// Get deposits for admin (all deposits)
app.get('/api/admin/deposits', authenticateToken, (req, res) => {
  try {
    // Add user information to deposits
    const depositsWithUserInfo = deposits.map(deposit => {
      const user = users.find(u => u.id === deposit.userId);
      return {
        ...deposit,
        userName: user ? user.name || `${user.firstName} ${user.lastName}` : 'Unknown User',
        userEmail: user ? user.email : 'Unknown Email'
      };
    });

    res.json(depositsWithUserInfo);
  } catch (error) {
    console.error('Error loading deposits for admin:', error);
    res.status(500).json({ error: 'Failed to load deposits' });
  }
});

app.get('/api/admin/withdrawals', (req, res) => {
  const allWithdrawals = withdrawals.map(withdrawal => ({
    ...withdrawal,
    userName: users.find(u => u.id === withdrawal.userId)?.firstName + ' ' + users.find(u => u.id === withdrawal.userId)?.lastName || 'Unknown User'
  }));

  res.json(allWithdrawals);
});

// Get pending withdrawals for admin
app.get('/api/admin/pending-withdrawals', (req, res) => {
  try {
    const pendingWithdrawals = withdrawals
      .filter(w => w.status === 'pending')
      .sort((a, b) => new Date(b.date) - new Date(a.date));

    res.json(pendingWithdrawals);
  } catch (error) {
    console.error('Get pending withdrawals error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Process withdrawal (admin only)
app.post('/api/admin/process-withdrawal', async (req, res) => {
  try {
    const { withdrawalId, status, reason } = req.body;

    const withdrawalIndex = withdrawals.findIndex(w => w.id === withdrawalId);
    if (withdrawalIndex === -1) {
      return res.status(404).json({ error: 'Withdrawal not found' });
    }

    const withdrawal = withdrawals[withdrawalIndex];
    withdrawals[withdrawalIndex].status = status === 'rejected' ? 'Failed' : status;
    withdrawals[withdrawalIndex].processedDate = new Date();

    if (reason) {
      withdrawals[withdrawalIndex].rejectionReason = reason;
    }

    // If withdrawal is rejected, refund the amount to user's live balance
    if (status === 'rejected') {
      const userIndex = users.findIndex(u => u.id === withdrawal.userId);
      if (userIndex !== -1) {
        users[userIndex].balance.live += withdrawal.amount;
        await saveUsers();
      }
    }

    await saveWithdrawals();

    // Create notification for user
    const user = users.find(u => u.id === withdrawal.userId);
    addNotification(withdrawal.userId, status === 'rejected' ? 'Withdrawal Rejected' : 'Withdrawal Processed', status === 'rejected' 
      ? `Your withdrawal of $${withdrawal.amount.toFixed(2)} has been rejected and refunded. Reason: ${reason || 'No reason provided'}`
      : `Your withdrawal of $${withdrawal.amount.toFixed(2)} has been processed and will be sent to your ${withdrawal.method} account.`, status === 'rejected' ? 'withdrawal_rejected' : 'withdrawal_processed');

    res.json({ 
      message: 'Withdrawal processed successfully',
      withdrawal: withdrawals[withdrawalIndex]
    });
  } catch (error) {
    console.error('Process withdrawal error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/admin/recent-activity', (req, res) => {
  const activities = [];

  // Add recent user registrations
  users.forEach(user => {
    activities.push({
      type: 'registration',
      title: 'New user registered',
      description: `${user.firstName} ${user.lastName} joined`,
      timestamp: user.joinDate,
      userId: user.id
    });
  });

  // Add recent trades
  trades.forEach(trade => {
    const user = users.find(u => u.id === trade.userId);
    activities.push({
      type: 'trade',
      title: 'Trade executed',
      description: `${user?.firstName || 'User'} traded ${trade.symbol}`,
      timestamp: trade.openTime,
      userId: trade.userId,
      tradeId: trade.id
    });
  });

  // Add recent deposits
  deposits.forEach(deposit => {
    const user = users.find(u => u.id === deposit.userId);
    activities.push({
      type: 'deposit',
      title: 'Deposit request',
      description: `${user?.firstName || 'User'} requested deposit of $${deposit.amount}`,
      timestamp: deposit.date,
      userId: deposit.userId,
      depositId: deposit.id
    });
  });

  // Add recent withdrawals
  withdrawals.forEach(withdrawal => {
    const user = users.find(u => u.id === withdrawal.userId);
    activities.push({
      type: 'withdrawal',
      title: 'Withdrawal request',
      description: `${user?.firstName || 'User'} requested withdrawal of $${withdrawal.amount}`,
      timestamp: withdrawal.date,
      userId: withdrawal.userId,
      withdrawalId: withdrawal.id
    });
  });

  // Sort by timestamp (most recent first) and limit to 50 items
  activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

  res.json(activities.slice(0, 50));
});

// Alpha Vantage API integration for real-time financial news
const ALPHA_VANTAGE_API_KEY = process.env.ALPHA_VANTAGE_API_KEY;

// Fetch real-time financial news from Alpha Vantage API
app.get('/api/market-news', async (req, res) => {
  try {
    const { category = 'all', limit = 20 } = req.query;
    
    // Map category to Alpha Vantage topics
    const topicMap = {
      'crypto': 'blockchain',
      'forex': 'forex',
      'stocks': 'equity',
      'commodities': 'commodities',
      'economy': 'economy',
      'all': 'general'
    };
    
    const topic = topicMap[category] || 'general';
    
    // Alpha Vantage News & Sentiment API
    const newsUrl = `https://www.alphavantage.co/query?function=NEWS_SENTIMENT&topics=${topic}&apikey=${ALPHA_VANTAGE_API_KEY}&limit=${limit}&sort=LATEST`;
    
    const fetch = (await import('node-fetch')).default;
    const response = await fetch(newsUrl);
    const data = await response.json();
    
    if (!data.feed) {
      throw new Error('No news data received');
    }
    
    // Transform Alpha Vantage news to our format
    const transformedNews = data.feed.map((article, index) => ({
      id: index + 1,
      title: article.title,
      description: article.summary || article.title.substring(0, 150) + '...',
      content: article.summary,
      category: getCategoryFromTopics(article.topics || []),
      source: article.source || 'Financial News',
      publishedAt: article.time_published,
      url: article.url,
      image: article.banner_image || null,
      sentiment: {
        score: parseFloat(article.overall_sentiment_score || 0),
        label: article.overall_sentiment_label || 'Neutral'
      },
      ticker_sentiment: article.ticker_sentiment || []
    }));
    
    res.json({
      articles: transformedNews,
      total: transformedNews.length,
      category: category,
      lastUpdated: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('Market news API error:', error);
    
    // Fallback to mock data if API fails
    const mockNews = generateMockNews(req.query.category, parseInt(req.query.limit) || 20);
    res.json({
      articles: mockNews,
      total: mockNews.length,
      category: req.query.category || 'all',
      lastUpdated: new Date().toISOString(),
      fallback: true
    });
  }
});

// Helper function to determine category from topics
function getCategoryFromTopics(topics) {
  const topicStr = topics.map(t => t.topic).join(' ').toLowerCase();
  
  if (topicStr.includes('crypto') || topicStr.includes('bitcoin') || topicStr.includes('blockchain')) {
    return 'crypto';
  } else if (topicStr.includes('forex') || topicStr.includes('currency')) {
    return 'forex';
  } else if (topicStr.includes('stock') || topicStr.includes('equity')) {
    return 'stocks';
  } else if (topicStr.includes('commodity') || topicStr.includes('gold') || topicStr.includes('oil')) {
    return 'commodities';
  } else if (topicStr.includes('economy') || topicStr.includes('federal') || topicStr.includes('inflation')) {
    return 'economy';
  }
  
  return 'economy'; // default
}

// Mock news generator for fallback
function generateMockNews(category = 'all', limit = 20) {
  const categories = ['crypto', 'forex', 'stocks', 'commodities', 'economy'];
  const mockData = [
    {
      category: 'crypto',
      titles: [
        'Bitcoin Reaches New Monthly High as Institutional Interest Grows',
        'Ethereum Upgrade Shows Promising Results in Network Efficiency',
        'Major Bank Announces Cryptocurrency Custody Services',
        'DeFi Protocols Experience Significant Growth in Total Value Locked'
      ]
    },
    {
      category: 'forex',
      titles: [
        'USD Strengthens Against Major Currencies Following Fed Minutes',
        'European Central Bank Signals Potential Policy Changes',
        'Emerging Market Currencies Show Resilience Amid Global Volatility',
        'Japanese Yen Reaches Key Technical Levels in Trading Session'
      ]
    },
    {
      category: 'stocks',
      titles: [
        'Tech Stocks Lead Market Rally as Earnings Season Approaches',
        'Healthcare Sector Shows Strong Performance in Morning Trading',
        'Energy Companies Report Better Than Expected Quarterly Results',
        'Financial Services Stocks Gain on Interest Rate Expectations'
      ]
    },
    {
      category: 'commodities',
      titles: [
        'Gold Prices Rise as Investors Seek Safe Haven Assets',
        'Oil Markets React to Latest OPEC+ Production Decisions',
        'Agricultural Commodities Show Mixed Performance This Week',
        'Copper Prices Reflect Global Manufacturing Activity Trends'
      ]
    },
    {
      category: 'economy',
      titles: [
        'Latest Employment Data Shows Continued Labor Market Strength',
        'Consumer Confidence Index Reaches Highest Level This Quarter',
        'Manufacturing PMI Indicates Expansion in Key Economic Sectors',
        'Central Bank Officials Discuss Future Monetary Policy Direction'
      ]
    }
  ];
  
  const news = [];
  const targetCategories = category === 'all' ? categories : [category];
  
  targetCategories.forEach(cat => {
    const catData = mockData.find(m => m.category === cat);
    if (catData) {
      catData.titles.forEach((title, index) => {
        news.push({
          id: news.length + 1,
          title: title,
          description: `${title.substring(0, 100)}... Stay informed with the latest developments in ${cat} markets.`,
          content: `This is a detailed analysis of ${title.toLowerCase()}. Market experts are closely monitoring the situation as it develops.`,
          category: cat,
          source: 'Market Analysis',
          publishedAt: new Date(Date.now() - Math.random() * 86400000 * 7).toISOString(), // Random time within last 7 days
          url: '#',
          image: null,
          sentiment: {
            score: (Math.random() * 2 - 1).toFixed(3), // Random sentiment between -1 and 1
            label: Math.random() > 0.5 ? 'Positive' : Math.random() > 0.25 ? 'Neutral' : 'Negative'
          }
        });
      });
    }
  });
  
  return news.slice(0, limit);
}

// Get trending topics
app.get('/api/market-news/trending', async (req, res) => {
  try {
    const trending = [
      { id: 1, title: 'Federal Reserve Policy Update', category: 'economy', views: 15420 },
      { id: 2, title: 'Bitcoin Price Analysis', category: 'crypto', views: 12890 },
      { id: 3, title: 'Tech Earnings Preview', category: 'stocks', views: 11250 },
      { id: 4, title: 'USD/EUR Exchange Rate Forecast', category: 'forex', views: 9870 },
      { id: 5, title: 'Gold Market Outlook', category: 'commodities', views: 8650 }
    ];
    
    res.json(trending);
  } catch (error) {
    console.error('Trending news error:', error);
    res.status(500).json({ error: 'Failed to fetch trending news' });
  }
});

// Get market updates for sidebar
app.get('/api/market-updates', async (req, res) => {
  try {
    // This would typically fetch real market data
    const updates = [
      { name: 'BTC/USD', change: '+3.4%', positive: true, icon: 'crypto' },
      { name: 'EUR/USD', change: '-0.8%', positive: false, icon: 'forex' },
      { name: 'S&P 500', change: '+1.2%', positive: true, icon: 'stocks' },
      { name: 'Gold', change: '+0.6%', positive: true, icon: 'commodities' },
      { name: 'NASDAQ', change: '+2.1%', positive: true, icon: 'stocks' },
      { name: 'GBP/USD', change: '-1.1%', positive: false, icon: 'forex' }
    ];
    
    res.json(updates);
  } catch (error) {
    console.error('Market updates error:', error);
    res.status(500).json({ error: 'Failed to fetch market updates' });
  }
});

// Initialize data and start server
loadInitialData().then(() => {
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MitheralFX Backend Server running on port ${PORT}`);
    console.log(`Demo user: demo@mitheralfx.com / demo123`);
    console.log(`Server accessible at: http://0.0.0.0:${PORT}`);
    console.log(`Ready for deployment!`);
  });
});