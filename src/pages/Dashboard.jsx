
import { useEffect, useState } from 'react';
import { logoutUser } from '../utils/auth';

const HISTORY_KEY = 'pw_reviews';
const ACTIVITY_KEY = 'dppe_activities';
const PERMISSIONS_KEY = 'dppe_permission_decisions';

export default function Dashboard() {
    const [user, setUser] = useState(null);

    const [stats, setStats] = useState({
        scenarios: 0,
        reviews: 0,
        permissions: 0,
        progress: 0,
    });

    const [activities, setActivities] = useState([]);
    const [reviewHistory, setReviewHistory] = useState([]);
    const [expandedReview, setExpandedReview] = useState(null);

    // Logout current user
    const handleLogout = () => {
        logoutUser();
        window.location.href = '/';
    };

    useEffect(() => {
        document.title = 'Dashboard - DPPE';

        // Check login
        const savedUser = localStorage.getItem('dppe_user');

        if (!savedUser) {
            window.location.href = '/login';
            return;
        }

        try {
            const currentUser = JSON.parse(savedUser);

            if (!currentUser || !currentUser.email) {
                window.location.href = '/login';
                return;
            }

            setUser(currentUser);

            const email = currentUser.email.toLowerCase();

            // GET USER REVIEWS
            const allReviews = JSON.parse(
                localStorage.getItem(HISTORY_KEY) || '[]'
            );

            const userReviews = Array.isArray(allReviews)
                ? allReviews.filter(
                    (review) =>
                        review.userEmail?.toLowerCase() === email
                )
                : [];

            // GET USER ACTIVITIES
            const allActivities = JSON.parse(
                localStorage.getItem(ACTIVITY_KEY) || '[]'
            );

            const userActivities = Array.isArray(allActivities)
                ? allActivities.filter(
                    (activity) =>
                        activity.userEmail?.toLowerCase() === email
                )
                : [];

            // COUNT UNIQUE EXPLORED SCENARIOS
            const exploredScenarios = new Set(
                userActivities
                    .filter(
                        (activity) =>
                            activity.type === 'scenario' &&
                            activity.appId !== undefined
                    )
                    .map((activity) => String(activity.appId))
            ).size;

            // GET USER PERMISSION DECISIONS
            const allPermissions = JSON.parse(
                localStorage.getItem(PERMISSIONS_KEY) || '[]'
            );

            const userPermissions = Array.isArray(allPermissions)
                ? allPermissions.filter(
                    (permission) =>
                        permission.userEmail?.toLowerCase() === email
                )
                : [];

            // COUNT UNIQUE PERMISSIONS
            const permissionCount = userPermissions.length;

            // CALCULATE LEARNING PROGRESS
            const progress = Math.min(
                100,
                Math.round(
                    (
                        (exploredScenarios +
                            userReviews.length +
                            permissionCount) / 17
                    ) * 100
                )
            );

            setStats({
                scenarios: exploredScenarios,
                reviews: userReviews.length,
                permissions: permissionCount,
                progress,
            });

            // LATEST 5 ACTIVITIES FIRST
            const latestActivities = [...userActivities]
                .sort(
                    (a, b) =>
                        new Date(b.timestamp || 0) -
                        new Date(a.timestamp || 0)
                )
                .slice(0, 5);

            setActivities(latestActivities);

            // LATEST 10 REVIEWS FIRST
            const latestReviews = [...userReviews]
                .sort(
                    (a, b) =>
                        Number(b.id || 0) - Number(a.id || 0)
                )
                .slice(0, 10);

            setReviewHistory(latestReviews);

        } catch (error) {
            console.error('Unable to load dashboard data:', error);
        }
    }, []);

    if (!user) {
        return null;
    }

    // FORMAT ACTIVITY DATE AND TIME
    const formatActivityDate = (timestamp) => {
        if (!timestamp) return '';

        const date = new Date(timestamp);

        if (Number.isNaN(date.getTime())) return '';

        return date.toLocaleString('en-MY', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const statCards = [
        {
            title: 'Scenarios Explored',
            value: stats.scenarios,
            description: 'Applications explored',
            icon: '📂',
        },
        {
            title: 'Reviews Completed',
            value: stats.reviews,
            description: 'Your completed reviews',
            icon: '📋',
        },
        {
            title: 'Permissions Reviewed',
            value: stats.permissions,
            description: 'Permission decisions made',
            icon: '🛡️',
        },
        {
            title: 'Learning Progress',
            value: `${stats.progress}%`,
            description: 'Overall completion',
            icon: '📖',
        },
    ];

    return (
        <div className="min-h-screen bg-[#F8FAFC] px-4 py-6 text-slate-800 md:px-8">

            <div className="mx-auto flex max-w-7xl flex-col gap-7">

                {/* WELCOME BANNER */}
                <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#800F35] to-[#4B1028] p-6 text-white shadow-lg md:p-8">

                    <div className="absolute -right-12 -top-16 h-56 w-56 rounded-full border-[30px] border-white/10" />
                    <div className="absolute -bottom-24 right-32 h-48 w-48 rounded-full bg-white/5" />

                    <div className="relative z-10 max-w-2xl">

                        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-xs font-medium text-pink-100">
                            ✨ YOUR PERSONAL DASHBOARD
                        </div>

                        <h1 className="text-2xl font-bold md:text-3xl">
                            Welcome back, {user.name}!
                        </h1>

                        <p className="mt-3 max-w-lg text-sm leading-relaxed text-pink-100 md:text-base">
                            Ready to continue your privacy learning journey?
                            Explore scenarios and discover how applications
                            request access to your personal information.
                        </p>

                        <div className="mt-6 flex flex-wrap gap-3">

                            <a
                                href="/apps"
                                className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-[#800F35] shadow-sm transition hover:bg-pink-50"
                            >
                                Explore Scenarios →
                            </a>

                            <button
                                onClick={handleLogout}
                                className="inline-flex items-center gap-2 rounded-lg border border-white/50 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                            >
                                Logout →
                            </button>

                        </div>
                    </div>
                </section>

                {/* STATISTICS */}
                <section>

                    <div className="mb-4">
                        <h2 className="text-lg font-bold">
                            Your Overview
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            A summary of your learning activities.
                        </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">

                        {statCards.map((stat) => (
                            <div
                                key={stat.title}
                                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                            >

                                <div className="flex items-center justify-between">

                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#800F35]/10 text-2xl">
                                        {stat.icon}
                                    </div>

                                    <span className="text-xs font-medium text-slate-400">
                                        MY ACTIVITY
                                    </span>

                                </div>

                                <h3 className="mt-5 text-3xl font-bold">
                                    {stat.value}
                                </h3>

                                <p className="mt-1 text-sm font-semibold">
                                    {stat.title}
                                </p>

                                <p className="mt-1 text-xs text-slate-500">
                                    {stat.description}
                                </p>

                            </div>
                        ))}

                    </div>
                </section>

                {/* REVIEW HISTORY */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">

                    <div className="mb-5 flex items-center gap-3">

                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#800F35]/10 text-xl">
                            📋
                        </div>

                        <div>
                            <h2 className="font-bold">
                                Review History
                            </h2>

                            <p className="text-xs text-slate-500">
                                Your latest 10 saved permission reviews.
                            </p>
                        </div>

                    </div>

                    {reviewHistory.length === 0 ? (

                        <div className="flex min-h-36 flex-col items-center justify-center text-center">

                            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-2xl">
                                📝
                            </div>

                            <p className="mt-4 font-semibold">
                                No review history yet
                            </p>

                            <p className="mt-1 text-sm text-slate-500">
                                Your saved permission reviews will appear here.
                            </p>

                            <a
                                href="/apps"
                                className="mt-4 rounded-lg bg-[#800F35] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#650C2A]"
                            >
                                Explore Applications →
                            </a>

                        </div>

                    ) : (

                        <div className="space-y-4">

                            {reviewHistory.map((review, index) => {
                                const reviewId = review.id || index;
                                const isExpanded = expandedReview === reviewId;

                                return (
                                    <div
                                        key={reviewId}
                                        className="rounded-xl border border-slate-200 bg-slate-50 p-4"
                                    >

                                        <div className="flex flex-wrap items-center justify-between gap-3">

                                            <div>
                                                <h3 className="font-bold text-slate-800">
                                                    {review.appName}
                                                </h3>

                                                <p className="mt-1 text-xs text-slate-500">
                                                    📅 {review.savedAt}
                                                </p>
                                            </div>

                                            <span className="rounded-full bg-[#800F35]/10 px-3 py-1.5 text-sm font-bold text-[#800F35]">
                                                Score: {review.score}/{review.total}
                                            </span>

                                        </div>

                                        {/* PERMISSION DROPDOWN */}
                                        <div className="mt-4">

                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setExpandedReview(
                                                        isExpanded ? null : reviewId
                                                    )
                                                }
                                                className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white p-3 text-sm font-semibold text-[#800F35] transition hover:bg-pink-50"
                                            >

                                                <span>
                                                    {isExpanded
                                                        ? 'Hide Permissions'
                                                        : 'View Permissions'}
                                                </span>

                                                <span>
                                                    {isExpanded ? '▲' : '▼'}
                                                </span>

                                            </button>

                                            {isExpanded && (
                                                <div className="mt-3 space-y-2">

                                                    {review.choices?.map((item, itemIndex) => (

                                                        <div
                                                            key={itemIndex}
                                                            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white p-3"
                                                        >

                                                            <span className="text-sm font-medium text-slate-700">
                                                                {item.label}
                                                            </span>

                                                            <span
                                                                className={`rounded-full px-3 py-1 text-xs font-bold ${
                                                                    String(item.choice).toLowerCase() === 'allow'
                                                                        ? 'bg-green-100 text-green-700'
                                                                        : 'bg-red-100 text-red-700'
                                                                }`}
                                                            >
                                                                {item.choice}
                                                            </span>

                                                        </div>

                                                    ))}

                                                </div>
                                            )}

                                        </div>

                                    </div>
                                );
                            })}

                        </div>

                    )}

                </section>

                {/* QUICK ACTIONS */}
                <section>

                    <div className="mb-4">
                        <h2 className="text-lg font-bold">
                            Quick Actions
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Continue exploring DPPE features.
                        </p>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">

                        <a
                            href="/apps"
                            className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-[#800F35]/50 hover:shadow-md"
                        >

                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#800F35]/10 text-2xl">
                                📂
                            </div>

                            <div className="min-w-0 flex-1">
                                <h3 className="font-semibold">
                                    Explore Scenarios
                                </h3>

                                <p className="mt-1 text-sm text-slate-500">
                                    Discover application permission requests.
                                </p>
                            </div>

                            <span className="text-xl text-slate-400 transition group-hover:translate-x-1">
                                →
                            </span>

                        </a>

                        <a
                            href="/my-reviews"
                            className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-[#800F35]/50 hover:shadow-md"
                        >

                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-pink-100 text-2xl">
                                📋
                            </div>

                            <div className="min-w-0 flex-1">
                                <h3 className="font-semibold">
                                    My Reviews
                                </h3>

                                <p className="mt-1 text-sm text-slate-500">
                                    View your saved permission reviews.
                                </p>
                            </div>

                            <span className="text-xl text-slate-400 transition group-hover:translate-x-1">
                                →
                            </span>

                        </a>

                    </div>
                </section>

                {/* RECENT ACTIVITY */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">

                    <div className="flex items-center gap-3">

                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#800F35]/10 text-xl">
                            🕒
                        </div>

                        <div>
                            <h2 className="font-bold">
                                Recent Activity
                            </h2>

                            <p className="text-xs text-slate-500">
                                Keep track of your latest activities.
                            </p>
                        </div>

                    </div>

                    {activities.length === 0 ? (

                        <div className="flex min-h-36 flex-col items-center justify-center text-center">

                            <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-2xl">
                                📋
                            </div>

                            <p className="mt-4 font-semibold">
                                No activity yet
                            </p>

                            <p className="mt-1 max-w-sm text-sm text-slate-500">
                                Your recent scenario explorations and permission
                                reviews will appear here.
                            </p>

                        </div>

                    ) : (

                        <div className="mt-5 space-y-3">

                            {activities.map((activity, index) => (

                                <div
                                    key={activity.id || index}
                                    className="flex items-center justify-between gap-3 rounded-xl bg-slate-50 p-4"
                                >

                                    <div className="min-w-0">

                                        <p className="font-semibold text-sm">
                                            {activity.action ||
                                                (activity.type === 'scenario'
                                                    ? 'Viewed Scenario'
                                                    : activity.type === 'review'
                                                        ? 'Submitted Review'
                                                        : 'Changed Permission')}
                                        </p>

                                        <p className="mt-1 text-sm text-slate-500">
                                            {activity.permission
                                                ? `${activity.appName} — ${activity.permission}: ${activity.choice}`
                                                : activity.score !== undefined
                                                    ? `${activity.appName} — Score: ${activity.score}/${activity.total}`
                                                    : activity.appName}
                                        </p>

                                    </div>

                                    <span className="shrink-0 text-right text-xs text-slate-400">
                                        {formatActivityDate(activity.timestamp)}
                                    </span>

                                </div>

                            ))}

                        </div>

                    )}

                </section>

                {/* FOOTER NOTE */}
                <p className="text-center text-xs text-slate-400">
                    Digital Privacy Permission Explorer (DPPE) · Learn.
                    Explore. Understand Your Privacy.
                </p>

            </div>
        </div>
    );
}
