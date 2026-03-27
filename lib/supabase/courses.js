const MOCK_COURSES = [
  {
    id: 'course-1',
    title: 'Designing Better Dashboards',
    description: 'A practical guide to structure, spacing, hierarchy, and UI polish for modern web apps.',
    category: 'Design',
    creator_id: 'user-2',
    creator: { id: 'user-2', name: 'Sarah Kim', college: 'State University' },
    price: 24,
  },
  {
    id: 'course-2',
    title: 'React Fundamentals for Builders',
    description: 'From components to state management, learn how to ship a clean React UI quickly.',
    category: 'Programming',
    creator_id: 'user-3',
    creator: { id: 'user-3', name: 'Alex Johnson', college: 'Tech Institute' },
    price: 18,
  },
];

const MOCK_PURCHASES = [{ id: 'purchase-1', course_id: 'course-1', buyer_id: 'user-1' }];

export async function listCourses() {
  return MOCK_COURSES;
}

export async function listMyPurchases() {
  return MOCK_PURCHASES;
}

export async function purchaseCourse(courseId) {
  if (!MOCK_PURCHASES.find((item) => item.course_id === courseId)) {
    MOCK_PURCHASES.push({ id: `purchase-${Date.now()}`, course_id: courseId, buyer_id: 'user-1' });
  }
}

export async function getPlatformSettings() {
  return { commission_percent: 10 };
}

export function subscribeToCourseChanges(_userId, _callback) {
  return null;
}
