
const STORAGE_KEYS = {
  QUEUE: 'quickline_mock_queue',
  CURRENT_SERVING: 'quickline_mock_current_serving',
  TICKET_COUNTER: 'quickline_mock_ticket_counter'
};
const TIMESLOT_KEY = 'quickline_mock_timeslot_capacity';

const getFromStorage = (key, defaultValue) => {
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch {
    return defaultValue;
  }
};

const setToStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error('Failed to save to localStorage:', error);
  }
};

const getMockQueue = () => getFromStorage(STORAGE_KEYS.QUEUE, []);
const setMockQueue = (queue) => setToStorage(STORAGE_KEYS.QUEUE, queue);
const getMockCurrentServing = () => getFromStorage(STORAGE_KEYS.CURRENT_SERVING, null);
const setMockCurrentServing = (serving) => setToStorage(STORAGE_KEYS.CURRENT_SERVING, serving);
const getTicketCounter = () => getFromStorage(STORAGE_KEYS.TICKET_COUNTER, 1);
const setTicketCounter = (counter) => setToStorage(STORAGE_KEYS.TICKET_COUNTER, counter);
const getTimeslotCapacity = () => getFromStorage(TIMESLOT_KEY, {});
const setTimeslotCapacity = (obj) => setToStorage(TIMESLOT_KEY, obj);

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const mockQueueService = {
  joinQueue: async (userData) => {
    await delay(1000);
    
    const counter = getTicketCounter();
    const ticket = {
      id: `TKT${String(counter).padStart(3, '0')}`,
      name: userData.name,
      phone: userData.phone,
      appliance: userData.appliance || 'General Appliance',
      issue: userData.issue || 'Not specified',
      timeslot: userData.timeslot || 'Anytime',
      estimatedPrice: userData.estimatedPrice || null,
      otp: Math.random().toString().slice(2, 8),
      createdAt: new Date().toISOString(),
      status: 'waiting'
    };
    
    const queue = getMockQueue();
    queue.push(ticket);
    setMockQueue(queue);
    setTicketCounter(counter + 1);

    // Track timeslot usage
    if (ticket.timeslot) {
      const capacity = getTimeslotCapacity();
      capacity[ticket.timeslot] = (capacity[ticket.timeslot] || 0) + 1;
      setTimeslotCapacity(capacity);
    }
    
    return { ticket };
  },

  getTicketStatus: async (ticketId) => {
    await delay(500);
    
    const queue = getMockQueue();
    const currentServing = getMockCurrentServing();
    const ticket = queue.find(t => t.id === ticketId) || 
                  (currentServing && currentServing.id === ticketId ? currentServing : null);
    
    if (!ticket) {
      throw new Error('Ticket not found');
    }
    
    return { ticket };
  },

  getQueue: async () => {
    await delay(500);
    return { 
      queue: getMockQueue(), 
      currentServing: getMockCurrentServing() 
    };
  },

  getAvailableTimeslots: async () => {
    await delay(300);
    const slots = [
      'Morning (8am-11am)',
      'Midday (11am-2pm)',
      'Afternoon (2pm-5pm)',
      'Evening (5pm-8pm)'
    ];
    // sample capacity per slot (max 5 bookings per slot)
    const capacity = getTimeslotCapacity();
    const maxPerSlot = 5;
    return {
      slots: slots.map(s => ({
        slot: s,
        booked: capacity[s] || 0,
        available: Math.max(0, maxPerSlot - (capacity[s] || 0)),
        full: (capacity[s] || 0) >= maxPerSlot
      }))
    };
  },

  verifyTicket: async (ticketId, otp) => {
    await delay(800);
    
    const queue = getMockQueue();
    const currentServing = getMockCurrentServing();
    
    const ticket = queue.find(t => t.id === ticketId) || 
                  (currentServing && currentServing.id === ticketId ? currentServing : null);
    
    if (!ticket || ticket.otp !== otp) {
      throw new Error('Invalid ticket or OTP');
    }
    
    return { success: true };
  },

  serveNext: async () => {
    await delay(800);
    
    const queue = getMockQueue();
    if (queue.length === 0) {
      throw new Error('No tickets in queue');
    }
    
    const nextTicket = queue.shift();
    nextTicket.servedAt = new Date().toISOString();
    
    setMockQueue(queue);
    setMockCurrentServing(nextTicket);
    
    return { 
      currentServing: nextTicket,
      queue: queue 
    };
  },

  getCurrentServing: async () => {
    await delay(300);
    return { currentServing: getMockCurrentServing() };
  },
};

export const mockAuthService = {
  login: async (credentials) => {
    await delay(1000);
    
    if (credentials.username === 'admin' && credentials.password === 'admin123') {
      return { token: 'mock-jwt-token-12345' };
    }
    
    throw new Error('Invalid credentials');
  },

  logout: async () => {
    await delay(300);
    return { success: true };
  },

  verifyToken: async () => {
    await delay(300);
    return { valid: true };
  },
};