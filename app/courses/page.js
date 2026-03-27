'use client';

import { useEffect, useMemo, useState } from 'react';
import { Search, Filter, BookOpen, DollarSign, Users } from 'lucide-react';
import CourseCard from '../../components/CourseCard';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Badge from '../../components/ui/Badge';
import Loader from '../../components/ui/Loader';
import { getCurrentUser } from '../../lib/supabase/auth';
import { getCurrentUserProfile } from '../../lib/supabase/profile';
import {
  listCourses,
  listMyPurchases,
  purchaseCourse,
  getPlatformSettings,
  subscribeToCourseChanges,
} from '../../lib/supabase/courses';
import { supabase } from '../../lib/supabase';

export default function CoursesPage() {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [courses, setCourses] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [purchasingId, setPurchasingId] = useState(null);
  const [message, setMessage] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const loadData = async () => {
    try {
      const [coursesData, purchasesData, settingsData, profileData] = await Promise.all([
        listCourses(),
        listMyPurchases(),
        getPlatformSettings(),
        getCurrentUserProfile(),
      ]);

      setCourses(coursesData);
      setPurchases(purchasesData);
      setSettings(settingsData);
      setProfile(profileData);
    } catch (error) {
      console.error('Courses page error:', error);
      setMessage({ type: 'error', text: error.message || 'Failed to load courses.' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let channel;

    async function initialize() {
      try {
        const sessionUser = await getCurrentUser();
        setUser(sessionUser);

        await loadData();

        if (sessionUser) {
          channel = subscribeToCourseChanges(sessionUser.id, () => {
            loadData().catch((error) => console.error('Realtime refresh failed:', error));
          });
        }
      } catch (error) {
        console.error('Courses page error:', error);
        setMessage({ type: 'error', text: error.message || 'Failed to load courses.' });
        setLoading(false);
      }
    }

    initialize();

    return () => {
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, []);

  const purchasedCourseIds = useMemo(
    () => new Set((purchases ?? []).map((purchase) => purchase.course_id)),
    [purchases]
  );

  const filteredCourses = useMemo(() => {
    return courses.filter(course => {
      const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           course.description.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = selectedCategory === 'all' || course.category === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [courses, searchTerm, selectedCategory]);

  const categories = useMemo(() => {
    const cats = ['all', ...new Set(courses.map(course => course.category).filter(Boolean))];
    return cats;
  }, [courses]);

  const handlePurchase = async (courseId) => {
    if (!user) {
      setMessage({ type: 'error', text: 'Sign in before purchasing a course.' });
      return;
    }

    setPurchasingId(courseId);
    setMessage(null);
    try {
      await purchaseCourse(courseId);
      await loadData();
      setMessage({ type: 'success', text: 'Course purchased successfully. Funds moved into escrow.' });
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'Purchase failed.' });
    } finally {
      setPurchasingId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="text-center">
        <Badge variant="secondary" className="mb-4">Course Marketplace</Badge>
        <h1 className="text-4xl font-bold text-gray-900 mb-4 tracking-tight">
          Discover Amazing Courses
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
          Learn new skills from expert creators in our community-driven marketplace
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="p-6 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-indigo-100 rounded-xl mb-4">
            <DollarSign className="h-6 w-6 text-indigo-600" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 tracking-tight">{user?.tokens ?? 0}</h3>
          <p className="text-gray-600 leading-relaxed">Your Tokens</p>
        </Card>

        <Card className="p-6 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-emerald-100 rounded-xl mb-4">
            <BookOpen className="h-6 w-6 text-emerald-600" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 tracking-tight">{courses?.length ?? 0}</h3>
          <p className="text-gray-600 leading-relaxed">Available Courses</p>
        </Card>

        <Card className="p-6 text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-purple-100 rounded-xl mb-4">
            <Users className="h-6 w-6 text-purple-600" />
          </div>
          <h3 className="text-2xl font-bold text-gray-900 tracking-tight">{settings?.commission_percent ?? 10}%</h3>
          <p className="text-gray-600 leading-relaxed">Platform Fee</p>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card className="p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <Input
              type="text"
              placeholder="Search courses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              icon={<Search className="h-4 w-4" />}
            />
          </div>
          <div className="flex gap-2">
            {categories.map(category => (
              <Button
                key={category}
                variant={selectedCategory === category ? "primary" : "secondary"}
                size="sm"
                onClick={() => setSelectedCategory(category)}
              >
                {category === 'all' ? 'All Categories' : category}
              </Button>
            ))}
          </div>
        </div>
      </Card>

      {/* Messages */}
      {message && (
        <Card className={`p-4 ${message.type === 'success' ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'}`}>
          <p className={`text-sm ${message.type === 'success' ? 'text-emerald-700' : 'text-red-700'}`}>
            {message.text}
          </p>
        </Card>
      )}

      {/* Courses Grid */}
      {loading ? (
        <div className="space-y-6">
          <Loader />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="p-6">
                <div className="animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
                  <div className="h-20 bg-gray-200 rounded mb-4"></div>
                  <div className="h-8 bg-gray-200 rounded"></div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      ) : filteredCourses.length === 0 ? (
        <Card className="p-12 text-center">
          <BookOpen className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            {courses.length === 0 ? 'No courses available' : 'No courses found'}
          </h3>
          <p className="text-gray-600 mb-6 leading-relaxed">
            {courses.length === 0
              ? 'Be the first to create a course and share your knowledge!'
              : 'Try adjusting your search or filters to find what you\'re looking for.'
            }
          </p>
          {courses.length === 0 && (
            <Button asChild>
              <a href="/creator">Create First Course</a>
            </Button>
          )}
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredCourses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              commissionPercent={settings?.commission_percent ?? 10}
              owned={purchasedCourseIds.has(course.id)}
              mine={course.creator_id === user?.id}
              purchasing={purchasingId === course.id}
              onPurchase={handlePurchase}
            />
          ))}
        </div>
      )}
    </div>
  );
}
