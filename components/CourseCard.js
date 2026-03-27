'use client';

function formatDate(value) {
  return new Date(value).toLocaleDateString();
}

export default function CourseCard({
  course,
  commissionPercent = 10,
  owned = false,
  mine = false,
  purchasing = false,
  onPurchase,
}) {
  const creatorName = course?.creator?.name || (mine ? 'You' : 'Unknown creator');
  const creatorCollege = course?.creator?.college || '';
  const creatorShare = course.price - Math.floor((course.price * commissionPercent) / 100);

  return (
    <article className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm transition-transform duration-300 hover:-translate-y-1 hover:shadow-xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gray-500 leading-relaxed">Course</p>
          <h3 className="mt-2 text-xl font-semibold text-gray-900">{course.title}</h3>
        </div>
        <div className="rounded-2xl bg-gray-900 px-4 py-3 text-right text-white">
          <p className="text-xs uppercase tracking-[0.18em] text-gray-300">Price</p>
          <p className="text-lg font-semibold">{course.price} tokens</p>
        </div>
      </div>

      <p className="mt-4 text-sm leading-6 text-gray-600">
        {course.description || 'No description provided yet.'}
      </p>

      <div className="mt-5 grid gap-3 rounded-2xl bg-gray-50 p-4 text-sm text-gray-600 sm:grid-cols-2 leading-relaxed">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-gray-500 leading-relaxed">Creator</p>
          <p className="mt-1 font-medium text-gray-900">{creatorName}</p>
          {creatorCollege ? <p className="text-xs text-gray-500 leading-relaxed">{creatorCollege}</p> : null}
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-gray-500 leading-relaxed">Creator payout</p>
          <p className="mt-1 font-medium text-gray-900">{creatorShare} tokens</p>
          <p className="text-xs text-gray-500 leading-relaxed">after {commissionPercent}% commission</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-gray-500 leading-relaxed">Published</p>
          <p className="mt-1 font-medium text-gray-900">{formatDate(course.created_at)}</p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-gray-500 leading-relaxed">Status</p>
          <p className="mt-1 font-medium text-gray-900">
            {mine ? 'Owned by you' : owned ? 'Purchased' : 'Available'}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={() => onPurchase?.(course.id)}
        disabled={mine || owned || purchasing}
        className="mt-5 w-full rounded-2xl bg-gray-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-gray-800 disabled:cursor-not-allowed disabled:bg-gray-300"
      >
        {mine ? 'Your course' : owned ? 'Purchased' : purchasing ? 'Processing...' : 'Buy course'}
      </button>
    </article>
  );
}
