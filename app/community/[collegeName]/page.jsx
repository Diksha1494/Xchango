'use client';

import { useEffect, useMemo, useState } from 'react';

export default function CommunityPage({ params }) {
  const decodedCollegeName = useMemo(
    () => decodeURIComponent(params.collegeName || ''),
    [params.collegeName]
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [details, setDetails] = useState(null);
  const [membersData, setMembersData] = useState(null);

  useEffect(() => {
    const loadCommunity = async () => {
      setLoading(true);
      setError('');

      try {
        const encodedCollege = encodeURIComponent(decodedCollegeName);

        const [detailsRes, membersRes] = await Promise.all([
          fetch(`/api/community/${encodedCollege}`),
          fetch(`/api/community/members/${encodedCollege}`),
        ]);

        const detailsJson = await detailsRes.json();
        const membersJson = await membersRes.json();

        if (!detailsRes.ok) {
          throw new Error(detailsJson.error || 'Failed to load community details');
        }

        if (!membersRes.ok) {
          throw new Error(membersJson.error || 'Failed to load community members');
        }

        setDetails(detailsJson);
        setMembersData(membersJson);
      } catch (err) {
        setError(err.message || 'Something went wrong');
      } finally {
        setLoading(false);
      }
    };

    if (decodedCollegeName) {
      loadCommunity();
    } else {
      setLoading(false);
      setError('Invalid college name');
    }
  }, [decodedCollegeName]);

  if (loading) {
    return (
      <div className="min-h-screen p-6">
        <div className="max-w-4xl mx-auto glass-effect rounded-2xl p-8">
          <p className="text-gray-700">Loading community...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen p-6">
        <div className="max-w-4xl mx-auto bg-red-50 border-2 border-red-200 text-red-700 rounded-2xl p-6">
          {error}
        </div>
      </div>
    );
  }

  const unlocked = details?.unlocked;
  const threshold = details?.threshold ?? 100;
  const studentCount = details?.studentCount ?? 0;
  const community = details?.community;
  const members = membersData?.members ?? [];

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="glass-effect rounded-2xl p-8">
          <h1 className="text-3xl font-display font-bold text-gray-800 mb-2 tracking-tight">
            {community?.name || `${decodedCollegeName} Community`}
          </h1>
          <p className="text-gray-600 leading-relaxed">
            Community Unlocked at {threshold} Students
          </p>
        </div>

        {!unlocked ? (
          <div className="bg-yellow-50 border-2 border-yellow-200 text-yellow-800 rounded-2xl p-6">
            Community will unlock when {threshold} students join from your college.
            <div className="mt-2 text-sm">
              Current student count: {studentCount}
            </div>
          </div>
        ) : (
          <>
            <div className="glass-effect rounded-2xl p-6">
              <div className="text-gray-600 text-sm leading-relaxed">Total Members</div>
              <div className="text-4xl font-bold gradient-text mt-1 tracking-tight">
                {community?.totalMembers ?? membersData?.totalMembers ?? 0}
              </div>
            </div>

            <div className="glass-effect rounded-2xl p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4 tracking-tight">Members</h2>

              {members.length === 0 ? (
                <p className="text-gray-600 leading-relaxed">No members yet.</p>
              ) : (
                <div className="space-y-3">
                  {members.map((member) => (
                    <div
                      key={member._id}
                      className="bg-white/70 border border-gray-200 rounded-lg px-4 py-3"
                    >
                      <div className="font-semibold text-gray-800">{member.name}</div>
                      <div className="text-sm text-gray-600 leading-relaxed">{member.email}</div>
                      <div className="text-sm text-gray-500 leading-relaxed">
                        {member.collegeName || member.college}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

