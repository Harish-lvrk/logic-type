"use client";

import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

interface Lesson {
    id: string;
    title: string;
    slug: string;
    content: string;
}

export default function Dashboard() {
    const { user } = useAuth();
    const router = useRouter();
    const [lessons, setLessons] = useState<Lesson[]>([]);

    useEffect(() => {
        if (!localStorage.getItem('token')) router.push('/auth/login');

        fetch('http://localhost:4000/lessons')
            .then(res => res.json())
            .then(data => setLessons(data))
            .catch(err => console.error(err));
    }, [router]);

    return (
        <div className="min-h-screen bg-bgDark text-white p-8">
            <header className="flex justify-between items-center mb-10">
                <h1 className="text-3xl font-bold text-primary">Typing Guru Pro</h1>
                <div className="flex items-center gap-4">
                    <span>Welcome, {user?.name || 'Guest'}</span>
                    <button className="text-sm border border-secondary px-3 py-1 rounded hover:bg-white/10"
                        onClick={() => { localStorage.clear(); window.location.href = '/auth/login'; }}>
                        Logout
                    </button>
                </div>
            </header>

            <main>
                <h2 className="text-xl mb-6 text-gray-400">Available Lessons</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {lessons.length === 0 ? <p className="text-gray-500">Loading lessons...</p> : lessons.map(lesson => (
                        <div key={lesson.id}
                            className="p-6 bg-gray-800 rounded-lg border border-gray-700 hover:border-primary cursor-pointer transition"
                            onClick={() => router.push(`/lesson/${lesson.slug}`)}>
                            <h3 className="text-lg font-bold mb-2">{lesson.title}</h3>
                            <p className="text-gray-500 text-sm truncate">{lesson.content.substring(0, 100)}...</p>
                        </div>
                    ))}
                </div>
            </main>
        </div>
    );
}
