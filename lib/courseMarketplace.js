const MOCK_USER = {
  id: 'user-1',
  email: 'aarav@xchango.dev',
  user_metadata: { full_name: 'Aarav Mehta', name: 'Aarav Mehta' },
};

const MOCK_COURSES = [
  {
    id: 'course-1',
    title: 'Designing Better Dashboards',
    description: 'A practical guide to spacing, hierarchy, and clean visual systems.',
    price: 24,
    creator_id: 'user-2',
    creator: { id: 'user-2', name: 'Sarah Kim', college: 'State University' },
    created_at: '2026-03-20T11:00:00Z',
  },
  {
    id: 'course-2',
    title: 'React Fundamentals for Builders',
    description: 'Learn component architecture, props, state, and reusable UI patterns.',
    price: 18,
    creator_id: 'user-3',
    creator: { id: 'user-3', name: 'Alex Johnson', college: 'Tech Institute' },
    created_at: '2026-03-22T14:00:00Z',
  },
];

const MOCK_PURCHASES = [
  {
    id: 'purchase-1',
    course_id: 'course-1',
    user_id: 'user-1',
    buyer_id: 'user-1',
    created_at: '2026-03-24T10:15:00Z',
    course: MOCK_COURSES[0],
  },
];

const MOCK_ESCROWS = [
  {
    id: 'escrow-1',
    buyer_id: 'user-1',
    creator_id: 'user-2',
    gross_amount: 24,
    commission_amount: 2,
    creator_amount: 22,
    status: 'held',
    created_at: '2026-03-24T10:15:00Z',
    course: { id: 'course-1', title: 'Designing Better Dashboards' },
  },
];

const MOCK_REFUNDS = [
  {
    id: 'refund-1',
    escrow_id: 'escrow-1',
    buyer_id: 'user-1',
    reason: 'Submitted as sample UI data',
    status: 'pending',
    created_at: '2026-03-25T09:30:00Z',
  },
];

const MOCK_PROFILE = {
  id: 'user-1',
  name: 'Aarav Mehta',
  tokens: 135,
  trust_score: 92,
  completed_courses: 4,
};

export async function getSupabaseSessionUser() {
  return MOCK_USER;
}

export async function ensureMarketplaceProfile(userId) {
  return userId;
}

export async function fetchMarketplaceSnapshot() {
  return {
    profile: MOCK_PROFILE,
    courses: MOCK_COURSES,
    purchases: MOCK_PURCHASES,
    escrows: MOCK_ESCROWS,
    refunds: MOCK_REFUNDS,
    settings: { commission_percent: 10 },
  };
}

export async function fetchCoursesWithCreators() {
  return MOCK_COURSES;
}

export async function fetchPurchasedCourses() {
  return MOCK_PURCHASES;
}

export async function fetchWalletTransactions() {
  return [
    { id: 'wallet-1', amount: -24, reason: 'Purchased Designing Better Dashboards', created_at: '2026-03-24T10:15:00Z' },
    { id: 'wallet-2', amount: 35, reason: 'Mentorship payout', created_at: '2026-03-26T08:00:00Z' },
  ];
}

export async function fetchEscrowTransactions() {
  return MOCK_ESCROWS;
}

export async function createMarketplaceCourse({ title, description, price, creatorId }) {
  const nextCourse = {
    id: `course-${Date.now()}`,
    title,
    description,
    price,
    creator_id: creatorId,
    creator: { id: creatorId, name: 'Aarav Mehta', college: 'State University' },
    created_at: new Date().toISOString(),
  };
  MOCK_COURSES.unshift(nextCourse);
  return nextCourse;
}

export async function purchaseMarketplaceCourse(courseId) {
  const course = MOCK_COURSES.find((item) => item.id === courseId);
  if (course && !MOCK_PURCHASES.find((item) => item.course_id === courseId)) {
    MOCK_PURCHASES.unshift({
      id: `purchase-${Date.now()}`,
      course_id: courseId,
      user_id: 'user-1',
      buyer_id: 'user-1',
      created_at: new Date().toISOString(),
      course,
    });
  }
  return true;
}

export async function requestMarketplaceRefund(escrowId, reason) {
  MOCK_REFUNDS.unshift({
    id: `refund-${Date.now()}`,
    escrow_id: escrowId,
    buyer_id: 'user-1',
    reason,
    status: 'pending',
    created_at: new Date().toISOString(),
  });
  return true;
}

export function subscribeToMarketplace(_userId, _onChange) {
  return null;
}
