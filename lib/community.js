import Community from '../models/Community';
import User from '../models/User';

export const COMMUNITY_THRESHOLD = 100;

export const normalizeCollegeName = (collegeName = '') =>
  collegeName.trim().replace(/\s+/g, ' ');

const studentRoleFilter = {
  $or: [{ role: 'student' }, { role: { $exists: false } }, { role: null }],
};

export async function getStudentCountByCollege(collegeName) {
  const normalizedCollegeName = normalizeCollegeName(collegeName);

  if (!normalizedCollegeName) {
    return 0;
  }

  return User.countDocuments({
    $and: [
      {
        $or: [
          { collegeName: normalizedCollegeName },
          { college: normalizedCollegeName },
        ],
      },
      studentRoleFilter,
    ],
  });
}

export async function checkCreateAndAssignCommunity({ userId, collegeName }) {
  const normalizedCollegeName = normalizeCollegeName(collegeName);

  if (!userId || !normalizedCollegeName) {
    return {
      unlocked: false,
      studentCount: 0,
      threshold: COMMUNITY_THRESHOLD,
      community: null,
    };
  }

  const studentCount = await getStudentCountByCollege(normalizedCollegeName);

  if (studentCount < COMMUNITY_THRESHOLD) {
    return {
      unlocked: false,
      studentCount,
      threshold: COMMUNITY_THRESHOLD,
      community: null,
    };
  }

  const community = await Community.findOneAndUpdate(
    { collegeName: normalizedCollegeName },
    {
      $setOnInsert: {
        name: `${normalizedCollegeName} Community`,
        collegeName: normalizedCollegeName,
        members: [],
        totalMembers: 0,
      },
    },
    {
      new: true,
      upsert: true,
    }
  );

  await Community.updateOne(
    {
      _id: community._id,
      members: { $ne: userId },
    },
    {
      $addToSet: { members: userId },
      $inc: { totalMembers: 1 },
    }
  );

  const updatedCommunity = await Community.findById(community._id).select(
    'name collegeName totalMembers createdAt'
  );

  return {
    unlocked: true,
    studentCount,
    threshold: COMMUNITY_THRESHOLD,
    community: updatedCommunity,
  };
}

