const STORAGE_KEY = 'group_expense_demo_db_v1';
const SESSION_KEY = 'group_expense_demo_user_id';

function buildSeedDb() {
  return {
    nextIds: {
      users: 2,
      events: 3,
      participants: 7,
      expenses: 4,
      expense_splits: 10,
      activities: 6,
    },
    users: [
      {
        id: 1,
        name: 'Demo User',
        email: 'demo@example.com',
        password: 'password',
        phone: '9876543210',
        created_at: '2026-11-20 10:00:00',
      },
    ],
    events: [
      {
        id: 1,
        user_id: 1,
        event_name: 'Goa Weekend Trip',
        description: 'Beach stay, scooter rentals, and coastal dinners with friends.',
        event_date: '2026-11-15',
        location: 'North Goa',
        created_at: '2026-11-10 09:30:00',
      },
      {
        id: 2,
        user_id: 1,
        event_name: 'Team Offsite Dinner',
        description: 'Quarterly celebration dinner and cab sharing.',
        event_date: '2026-11-22',
        location: 'Indiranagar, Bengaluru',
        created_at: '2026-11-18 18:15:00',
      },
    ],
    participants: [
      { id: 1, event_id: 1, name: 'Demo User', email: 'demo@example.com', phone: '9876543210', created_at: '2026-11-10 09:35:00' },
      { id: 2, event_id: 1, name: 'Aarav Sharma', email: 'aarav@example.com', phone: '9820011223', created_at: '2026-11-10 09:36:00' },
      { id: 3, event_id: 1, name: 'Priya Nair', email: 'priya@example.com', phone: '9811122334', created_at: '2026-11-10 09:37:00' },
      { id: 4, event_id: 2, name: 'Demo User', email: 'demo@example.com', phone: '9876543210', created_at: '2026-11-18 18:20:00' },
      { id: 5, event_id: 2, name: 'Rohan Verma', email: 'rohan@example.com', phone: '9845098450', created_at: '2026-11-18 18:21:00' },
      { id: 6, event_id: 2, name: 'Meera Iyer', email: 'meera@example.com', phone: '9880077665', created_at: '2026-11-18 18:22:00' },
    ],
    expenses: [
      {
        id: 1,
        event_id: 1,
        title: 'Beach Villa Stay',
        description: '2 nights villa booking near Anjuna.',
        amount: 9000,
        payer_participant_id: 1,
        split_type: 'equal',
        expense_date: '2026-11-15',
        created_at: '2026-11-15 14:00:00',
      },
      {
        id: 2,
        event_id: 1,
        title: 'Scooter Rental & Fuel',
        description: '3 scooters rented for the weekend.',
        amount: 2400,
        payer_participant_id: 2,
        split_type: 'individual',
        expense_date: '2026-11-16',
        created_at: '2026-11-16 11:20:00',
      },
      {
        id: 3,
        event_id: 2,
        title: 'Dinner & Drinks',
        description: 'Main course and beverages.',
        amount: 3600,
        payer_participant_id: 4,
        split_type: 'equal',
        expense_date: '2026-11-22',
        created_at: '2026-11-22 21:45:00',
      },
    ],
    expense_splits: [
      { id: 1, expense_id: 1, participant_id: 1, share_amount: 3000 },
      { id: 2, expense_id: 1, participant_id: 2, share_amount: 3000 },
      { id: 3, expense_id: 1, participant_id: 3, share_amount: 3000 },
      { id: 4, expense_id: 2, participant_id: 1, share_amount: 900 },
      { id: 5, expense_id: 2, participant_id: 2, share_amount: 900 },
      { id: 6, expense_id: 2, participant_id: 3, share_amount: 600 },
      { id: 7, expense_id: 3, participant_id: 4, share_amount: 1200 },
      { id: 8, expense_id: 3, participant_id: 5, share_amount: 1200 },
      { id: 9, expense_id: 3, participant_id: 6, share_amount: 1200 },
    ],
    activities: [
      { id: 1, user_id: 1, event_id: 1, event_name: 'Goa Weekend Trip', activity_type: 'event_created', description: 'Event Goa Weekend Trip created', created_at: '2026-11-10 09:30:00' },
      { id: 2, user_id: 1, event_id: 1, event_name: 'Goa Weekend Trip', activity_type: 'expense_added', description: 'Expense Beach Villa Stay added', created_at: '2026-11-15 14:00:00' },
      { id: 3, user_id: 1, event_id: 1, event_name: 'Goa Weekend Trip', activity_type: 'expense_added', description: 'Expense Scooter Rental & Fuel added', created_at: '2026-11-16 11:20:00' },
      { id: 4, user_id: 1, event_id: 2, event_name: 'Team Offsite Dinner', activity_type: 'event_created', description: 'Event Team Offsite Dinner created', created_at: '2026-11-18 18:15:00' },
      { id: 5, user_id: 1, event_id: 2, event_name: 'Team Offsite Dinner', activity_type: 'expense_added', description: 'Expense Dinner & Drinks added', created_at: '2026-11-22 21:45:00' },
    ],
  };
}

function loadDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = buildSeedDb();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    return JSON.parse(raw);
  } catch {
    return buildSeedDb();
  }
}

function saveDb(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

function nowTimestamp() {
  return new Date().toISOString().replace('T', ' ').slice(0, 19);
}

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    created_at: user.created_at,
  };
}

function requireSessionUser(db) {
  const userId = Number(localStorage.getItem(SESSION_KEY) || 0);
  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    throw new Error('Authentication required.');
  }
  return user;
}

function computeBalances(db, eventId) {
  const participants = db.participants.filter((p) => p.event_id === eventId);
  const eventExpenses = db.expenses.filter((e) => e.event_id === eventId);
  const expenseIds = new Set(eventExpenses.map((e) => e.id));
  const eventSplits = db.expense_splits.filter((s) => expenseIds.has(s.expense_id));

  return participants.map((p) => {
    const paid = eventExpenses
      .filter((e) => e.payer_participant_id === p.id)
      .reduce((sum, e) => sum + Number(e.amount), 0);
    const share = eventSplits
      .filter((s) => s.participant_id === p.id)
      .reduce((sum, s) => sum + Number(s.share_amount), 0);

    return {
      id: p.id,
      name: p.name,
      email: p.email || '',
      phone: p.phone || '',
      total_paid: Number(paid.toFixed(2)),
      total_share: Number(share.toFixed(2)),
      balance: Number((paid - share).toFixed(2)),
    };
  });
}

function computeSettlement(db, eventId) {
  const balances = computeBalances(db, eventId);
  const debtors = [];
  const creditors = [];

  for (const entry of balances) {
    if (entry.balance < -0.0001) {
      debtors.push({ participant_id: entry.id, name: entry.name, amount: Math.abs(entry.balance) });
    } else if (entry.balance > 0.0001) {
      creditors.push({ participant_id: entry.id, name: entry.name, amount: entry.balance });
    }
  }

  const transactions = [];
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];
    const amount = Math.min(debtor.amount, creditor.amount);

    if (amount > 0.005) {
      transactions.push({
        from: debtor.name,
        to: creditor.name,
        amount: Number(amount.toFixed(2)),
      });
    }

    debtor.amount -= amount;
    creditor.amount -= amount;

    if (debtor.amount <= 0.0001) i += 1;
    if (creditor.amount <= 0.0001) j += 1;
  }

  return { balances, transactions };
}

function pushActivity(db, userId, eventId, activityType, description) {
  const event = db.events.find((e) => e.id === eventId);
  const id = db.nextIds.activities++;
  db.activities.unshift({
    id,
    user_id: userId,
    event_id: eventId,
    event_name: event ? event.event_name : null,
    activity_type: activityType,
    description,
    created_at: nowTimestamp(),
  });
}

export const demoStore = {
  getSessionUser() {
    const db = loadDb();
    const userId = Number(localStorage.getItem(SESSION_KEY) || 0);
    const user = db.users.find((u) => u.id === userId);
    return { user: user ? sanitizeUser(user) : null };
  },

  login({ email, password }) {
    const db = loadDb();
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail || !password) {
      throw new Error('Email and password are required.');
    }
    const user = db.users.find((u) => u.email.toLowerCase() === cleanEmail && u.password === password);
    if (!user) {
      throw new Error('Invalid login credentials.');
    }
    localStorage.setItem(SESSION_KEY, String(user.id));
    return { message: 'Login successful.', user: sanitizeUser(user) };
  },

  loginAsDefaultDemo() {
    const db = loadDb();
    const user = db.users[0];
    localStorage.setItem(SESSION_KEY, String(user.id));
    return { message: 'Signed in with Demo account.', user: sanitizeUser(user) };
  },

  register({ name, email, phone, password, confirm_password }) {
    const db = loadDb();
    const cleanName = (name || '').trim();
    const cleanEmail = (email || '').trim();
    const cleanPhone = (phone || '').trim();

    if (!cleanName || !cleanEmail || !password || !confirm_password) {
      throw new Error('All required fields must be filled.');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      throw new Error('Please enter a valid email address.');
    }
    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters long.');
    }
    if (password !== confirm_password) {
      throw new Error('Passwords do not match.');
    }
    if (db.users.some((u) => u.email.toLowerCase() === cleanEmail.toLowerCase())) {
      throw new Error('This email is already registered.');
    }

    const id = db.nextIds.users++;
    db.users.push({
      id,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      password,
      created_at: nowTimestamp(),
    });
    saveDb(db);
    return { message: 'Registration successful. Please login.' };
  },

  logout() {
    localStorage.removeItem(SESSION_KEY);
    return { message: 'Logged out successfully.' };
  },

  getDashboard() {
    const db = loadDb();
    const user = requireSessionUser(db);
    const userEvents = db.events
      .filter((e) => e.user_id === user.id)
      .sort((a, b) => (b.event_date + b.created_at).localeCompare(a.event_date + a.created_at));

    let totalParticipants = 0;
    let totalExpenses = 0;
    let pendingAmount = 0;

    const enrichedEvents = userEvents.map((event) => {
      const participants = db.participants.filter((p) => p.event_id === event.id);
      const expenses = db.expenses.filter((e) => e.event_id === event.id);
      const totalExpense = expenses.reduce((sum, e) => sum + Number(e.amount), 0);
      const balances = computeBalances(db, event.id);
      totalParticipants += participants.length;
      totalExpenses += expenses.length;
      for (const b of balances) {
        if (b.balance > 0) pendingAmount += b.balance;
      }

      return {
        ...event,
        participants_count: participants.length,
        expenses_count: expenses.length,
        total_expense: Number(totalExpense.toFixed(2)),
      };
    });

    const recentActivities = db.activities
      .filter((a) => a.user_id === user.id)
      .slice(0, 10);

    return {
      stats: {
        total_events: userEvents.length,
        total_participants: totalParticipants,
        total_expenses: totalExpenses,
        pending_amount: Number(pendingAmount.toFixed(2)),
      },
      recent_events: enrichedEvents.slice(0, 5),
      recent_activities: recentActivities,
    };
  },

  listEvents() {
    const db = loadDb();
    const user = requireSessionUser(db);
    const events = db.events
      .filter((e) => e.user_id === user.id)
      .sort((a, b) => (b.event_date + b.created_at).localeCompare(a.event_date + a.created_at))
      .map((event) => ({
        ...event,
        participants_count: db.participants.filter((p) => p.event_id === event.id).length,
        total_expense: db.expenses
          .filter((e) => e.event_id === event.id)
          .reduce((sum, e) => sum + Number(e.amount), 0),
      }));
    return { events };
  },

  getEventDetails(eventId) {
    const db = loadDb();
    const user = requireSessionUser(db);
    const id = Number(eventId);
    const event = db.events.find((e) => e.id === id && e.user_id === user.id);
    if (!event) throw new Error('You do not have access to this event.');

    const participants = db.participants.filter((p) => p.event_id === id);
    const participantMap = Object.fromEntries(participants.map((p) => [p.id, p.name]));
    const expenses = db.expenses
      .filter((e) => e.event_id === id)
      .sort((a, b) => (b.expense_date + b.created_at).localeCompare(a.expense_date + a.created_at))
      .map((e) => ({
        ...e,
        payer_name: participantMap[e.payer_participant_id] || 'Unknown',
      }));
    const settlement = computeSettlement(db, id);
    const totalExpense = expenses.reduce((sum, e) => sum + Number(e.amount), 0);
    const amountOwed = settlement.balances.reduce((sum, b) => sum + Number(b.total_share), 0);

    return {
      event,
      participants_count: participants.length,
      expenses_count: expenses.length,
      total_expense: Number(totalExpense.toFixed(2)),
      amount_paid: Number(totalExpense.toFixed(2)),
      amount_owed: Number(amountOwed.toFixed(2)),
      balances: settlement.balances,
      transactions: settlement.transactions,
      expenses,
    };
  },

  createEvent({ event_name, description, event_date, location }) {
    const db = loadDb();
    const user = requireSessionUser(db);
    const name = (event_name || '').trim();
    const date = (event_date || '').trim();
    if (!name || !date) throw new Error('Event name and event date are required.');

    const id = db.nextIds.events++;
    const event = {
      id,
      user_id: user.id,
      event_name: name,
      description: (description || '').trim(),
      event_date: date,
      location: (location || '').trim(),
      created_at: nowTimestamp(),
    };
    db.events.push(event);
    pushActivity(db, user.id, id, 'event_created', `Event ${name} created`);
    saveDb(db);
    return { message: 'Event created successfully.', event };
  },

  updateEvent(eventId, { event_name, description, event_date, location }) {
    const db = loadDb();
    const user = requireSessionUser(db);
    const id = Number(eventId);
    const event = db.events.find((e) => e.id === id && e.user_id === user.id);
    if (!event) throw new Error('You do not have access to this event.');

    const name = (event_name || '').trim();
    const date = (event_date || '').trim();
    if (!name || !date) throw new Error('Event name and date are required.');

    event.event_name = name;
    event.description = (description || '').trim();
    event.event_date = date;
    event.location = (location || '').trim();
    saveDb(db);
    return { message: 'Event updated successfully.', event };
  },

  deleteEvent(eventId) {
    const db = loadDb();
    const user = requireSessionUser(db);
    const id = Number(eventId);
    const idx = db.events.findIndex((e) => e.id === id && e.user_id === user.id);
    if (idx === -1) throw new Error('You do not have access to this event.');

    db.events.splice(idx, 1);
    const removedExpenseIds = new Set(db.expenses.filter((e) => e.event_id === id).map((e) => e.id));
    db.participants = db.participants.filter((p) => p.event_id !== id);
    db.expenses = db.expenses.filter((e) => e.event_id !== id);
    db.expense_splits = db.expense_splits.filter((s) => !removedExpenseIds.has(s.expense_id));
    db.activities = db.activities.filter((a) => a.event_id !== id);
    saveDb(db);
    return { message: 'Event deleted successfully.' };
  },

  listParticipants(eventId) {
    const db = loadDb();
    const user = requireSessionUser(db);
    const id = Number(eventId);
    const event = db.events.find((e) => e.id === id && e.user_id === user.id);
    if (!event) throw new Error('You do not have access to this event.');

    return {
      event,
      participants: computeBalances(db, id),
    };
  },

  addParticipant(eventId, { name, email, phone }) {
    const db = loadDb();
    const user = requireSessionUser(db);
    const eid = Number(eventId);
    const event = db.events.find((e) => e.id === eid && e.user_id === user.id);
    if (!event) throw new Error('You do not have access to this event.');

    const cleanName = (name || '').trim();
    const cleanEmail = (email || '').trim();
    const cleanPhone = (phone || '').trim();
    if (!cleanName) throw new Error('Participant name is required.');

    if (cleanEmail && db.participants.some((p) => p.event_id === eid && (p.email || '').toLowerCase() === cleanEmail.toLowerCase())) {
      throw new Error('This participant email already exists for this event.');
    }

    const participant = {
      id: db.nextIds.participants++,
      event_id: eid,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      created_at: nowTimestamp(),
    };
    db.participants.push(participant);
    pushActivity(db, user.id, eid, 'participant_added', `Participant ${cleanName} added`);
    saveDb(db);
    return { message: 'Participant added successfully.', participant };
  },

  removeParticipant(eventId, participantId) {
    const db = loadDb();
    const user = requireSessionUser(db);
    const eid = Number(eventId);
    const pid = Number(participantId);
    const event = db.events.find((e) => e.id === eid && e.user_id === user.id);
    if (!event) throw new Error('You do not have access to this participant.');

    const idx = db.participants.findIndex((p) => p.id === pid && p.event_id === eid);
    if (idx === -1) throw new Error('Participant not found.');

    const eventExpenses = db.expenses.filter((e) => e.event_id === eid);
    const expenseIds = new Set(eventExpenses.map((e) => e.id));
    const isInvolved = eventExpenses.some((e) => e.payer_participant_id === pid)
      || db.expense_splits.some((s) => expenseIds.has(s.expense_id) && s.participant_id === pid);

    if (isInvolved) {
      throw new Error('This participant cannot be removed because they are already associated with an expense.');
    }

    db.participants.splice(idx, 1);
    pushActivity(db, user.id, eid, 'participant_removed', 'Participant removed');
    saveDb(db);
    return { message: 'Participant removed successfully.' };
  },

  listExpenses(eventId) {
    const db = loadDb();
    const user = requireSessionUser(db);
    const eid = Number(eventId);
    const event = db.events.find((e) => e.id === eid && e.user_id === user.id);
    if (!event) throw new Error('You do not have access to this event.');

    const participants = db.participants.filter((p) => p.event_id === eid);
    const pMap = Object.fromEntries(participants.map((p) => [p.id, p.name]));
    const expenses = db.expenses
      .filter((e) => e.event_id === eid)
      .sort((a, b) => (b.expense_date + b.created_at).localeCompare(a.expense_date + a.created_at))
      .map((e) => ({
        ...e,
        payer_name: pMap[e.payer_participant_id] || 'Unknown',
      }));
    const totalExpense = expenses.reduce((sum, e) => sum + Number(e.amount), 0);

    return {
      event,
      total_expense: Number(totalExpense.toFixed(2)),
      participants,
      expenses,
    };
  },

  getExpenseDetails(expenseId) {
    const db = loadDb();
    const user = requireSessionUser(db);
    const id = Number(expenseId);
    const expense = db.expenses.find((e) => e.id === id);
    if (!expense) throw new Error('Expense not found.');

    const event = db.events.find((e) => e.id === expense.event_id && e.user_id === user.id);
    if (!event) throw new Error('You do not have access to this expense.');

    const participants = db.participants.filter((p) => p.event_id === event.id);
    const pMap = Object.fromEntries(participants.map((p) => [p.id, p.name]));
    const splits = db.expense_splits
      .filter((s) => s.expense_id === id)
      .map((s) => ({
        ...s,
        name: pMap[s.participant_id] || 'Unknown',
      }))
      .sort((a, b) => a.name.localeCompare(b.name));

    return {
      expense: {
        ...expense,
        event_name: event.event_name,
        payer_name: pMap[expense.payer_participant_id] || 'Unknown',
      },
      splits,
      participants,
    };
  },

  createExpense(eventId, payload) {
    const db = loadDb();
    const user = requireSessionUser(db);
    const eid = Number(eventId);
    const event = db.events.find((e) => e.id === eid && e.user_id === user.id);
    if (!event) throw new Error('You do not have access to this event.');

    const computed = validateDemoExpense(db, eid, payload);
    const newId = db.nextIds.expenses++;
    db.expenses.push({
      id: newId,
      event_id: eid,
      title: computed.title,
      description: computed.description,
      amount: computed.amount,
      payer_participant_id: computed.payer_participant_id,
      split_type: computed.split_type,
      expense_date: computed.expense_date,
      created_at: nowTimestamp(),
    });

    for (const [pid, share] of computed.entries) {
      db.expense_splits.push({
        id: db.nextIds.expense_splits++,
        expense_id: newId,
        participant_id: pid,
        share_amount: Number(share.toFixed(2)),
      });
    }

    pushActivity(db, user.id, eid, 'expense_added', `Expense ${computed.title} added`);
    saveDb(db);
    return { message: 'Expense added successfully.', id: newId };
  },

  updateExpense(expenseId, payload) {
    const db = loadDb();
    const user = requireSessionUser(db);
    const id = Number(expenseId);
    const expense = db.expenses.find((e) => e.id === id);
    if (!expense) throw new Error('Expense not found.');

    const event = db.events.find((e) => e.id === expense.event_id && e.user_id === user.id);
    if (!event) throw new Error('You do not have access to this expense.');

    const computed = validateDemoExpense(db, event.id, payload);
    expense.title = computed.title;
    expense.description = computed.description;
    expense.amount = computed.amount;
    expense.payer_participant_id = computed.payer_participant_id;
    expense.split_type = computed.split_type;
    expense.expense_date = computed.expense_date;

    db.expense_splits = db.expense_splits.filter((s) => s.expense_id !== id);
    for (const [pid, share] of computed.entries) {
      db.expense_splits.push({
        id: db.nextIds.expense_splits++,
        expense_id: id,
        participant_id: pid,
        share_amount: Number(share.toFixed(2)),
      });
    }

    pushActivity(db, user.id, event.id, 'expense_updated', `Expense ${computed.title} updated`);
    saveDb(db);
    return { message: 'Expense updated successfully.' };
  },

  deleteExpense(expenseId) {
    const db = loadDb();
    const user = requireSessionUser(db);
    const id = Number(expenseId);
    const idx = db.expenses.findIndex((e) => e.id === id);
    if (idx === -1) throw new Error('Expense not found.');

    const expense = db.expenses[idx];
    const event = db.events.find((e) => e.id === expense.event_id && e.user_id === user.id);
    if (!event) throw new Error('You do not have access to this expense.');

    db.expenses.splice(idx, 1);
    db.expense_splits = db.expense_splits.filter((s) => s.expense_id !== id);
    pushActivity(db, user.id, event.id, 'expense_deleted', 'Expense deleted');
    saveDb(db);
    return { message: 'Expense deleted successfully.', event_id: event.id };
  },

  getSettlement(eventId) {
    const db = loadDb();
    const user = requireSessionUser(db);
    const eid = Number(eventId);
    const event = db.events.find((e) => e.id === eid && e.user_id === user.id);
    if (!event) throw new Error('You do not have access to this event.');

    const settlement = computeSettlement(db, eid);
    const totalExpense = db.expenses
      .filter((e) => e.event_id === eid)
      .reduce((sum, e) => sum + Number(e.amount), 0);

    return {
      event,
      total_expense: Number(totalExpense.toFixed(2)),
      balances: settlement.balances,
      transactions: settlement.transactions,
    };
  },

  updateProfile({ name, phone, current_password, new_password, confirm_password }) {
    const db = loadDb();
    const user = requireSessionUser(db);
    const cleanName = (name || '').trim();
    const cleanPhone = (phone || '').trim();
    if (!cleanName) throw new Error('Name is required.');

    if (new_password) {
      if (new_password.length < 6) {
        throw new Error('New password must be at least 6 characters long.');
      }
      if (new_password !== confirm_password) {
        throw new Error('New passwords do not match.');
      }
      if (!current_password || current_password !== user.password) {
        throw new Error('Current password is incorrect.');
      }
      user.password = new_password;
    }

    user.name = cleanName;
    user.phone = cleanPhone;
    saveDb(db);
    return { message: 'Profile updated successfully.', user: sanitizeUser(user) };
  },
};

function validateDemoExpense(db, eventId, payload) {
  const title = (payload.title || '').trim();
  const description = (payload.description || '').trim();
  const amount = Number(payload.amount || 0);
  const expenseDate = (payload.expense_date || '').trim();
  const payerId = Number(payload.payer_participant_id || 0);
  const splitType = payload.split_type === 'individual' ? 'individual' : 'equal';
  const participants = db.participants.filter((p) => p.event_id === eventId);
  const validIds = new Set(participants.map((p) => p.id));

  if (!title || !expenseDate || payerId <= 0 || amount <= 0) {
    throw new Error('Expense title, date, payer and amount are required.');
  }
  if (!validIds.has(payerId)) {
    throw new Error('Invalid payer selected.');
  }

  const entries = [];
  if (splitType === 'equal') {
    const selected = Array.from(new Set((payload.participant_ids || []).map(Number).filter((id) => validIds.has(id))));
    if (selected.length === 0) {
      throw new Error('Select at least one participant for the expense.');
    }
    const share = amount / selected.length;
    for (const pid of selected) {
      entries.push([pid, share]);
    }
  } else {
    const splits = Array.isArray(payload.splits) ? payload.splits : [];
    if (splits.length === 0) {
      throw new Error('Select at least one participant for the expense.');
    }
    let sum = 0;
    for (const row of splits) {
      const pid = Number(row.participant_id);
      const val = Number(row.share_amount || 0);
      if (!validIds.has(pid)) throw new Error('Please select valid participants.');
      if (val < 0) throw new Error('Individual share values cannot be negative.');
      entries.push([pid, val]);
      sum += val;
    }
    if (Math.abs(sum - amount) > 0.01) {
      throw new Error('Individual split total must equal the expense amount.');
    }
  }

  return {
    title,
    description,
    amount,
    expense_date: expenseDate,
    payer_participant_id: payerId,
    split_type: splitType,
    entries,
  };
}
