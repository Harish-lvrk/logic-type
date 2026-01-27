"use client";

import { useTypingEngine } from '@/hooks/useTypingEngine';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';

interface Lesson {
    id: string;
    title: string;
    content: string;
    slug: string;
}

function TypingSession({ lesson, token }: { lesson: Lesson, token: string | null }) {
    const { typed, cursor, metrics, targetText, isFinished } = useTypingEngine(lesson.content);
    const router = useRouter();
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        if (isFinished && !saved && token) {
            setSaved(true);
            fetch('http://localhost:4000/attempts', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    lessonId: lesson.id,
                    wpm: metrics.wpm,
                    accuracy: metrics.accuracy,
                    duration: metrics.duration
                })
            })
                .then(() => {
                    // Determine qualification? Just alert for now or redirect
                    alert(`Lesson Complete! WPM: ${metrics.wpm}, Accuracy: ${metrics.accuracy}%`);
                    router.push('/dashboard');
                })
                .catch(console.error);
        }
    }, [isFinished, saved, token, lesson.id, metrics, router]);

    return (
        <div className="w-full max-w-4xl">
            <div className="flex justify-between items-center mb-6">
                <button onClick={() => router.push('/dashboard')} className="text-gray-400 hover:text-white">
                    ← Back
                </button>
                <h2 className="text-xl font-bold text-primary">Lesson: {lesson.title}</h2>
            </div>

            <div className="grid grid-cols-4 gap-4 mb-8 bg-gray-800 p-4 rounded-lg">
                <div className="text-center">
                    <div className="text-sm text-gray-400">WPM</div>
                    <div className="text-2xl font-bold text-primary">{metrics.wpm}</div>
                </div>
                <div className="text-center">
                    <div className="text-sm text-gray-400">Acc</div>
                    <div className="text-2xl font-bold">{metrics.accuracy}%</div>
                </div>
                <div className="text-center">
                    <div className="text-sm text-gray-400">Net WPM</div>
                    <div className="text-2xl font-bold">{metrics.netWpm}</div>
                </div>
                <div className="text-center">
                    <div className="text-sm text-gray-400">Duration</div>
                    <div className="text-2xl font-bold">{metrics.duration}s</div>
                </div>
            </div>

            <div className="relative bg-gray-900 p-8 rounded-xl font-mono text-2xl leading-relaxed tracking-wide shadow-2xl border border-gray-700 min-h-[200px] outline-none" tabIndex={0} autoFocus>
                <div className="absolute inset-0 p-8 pointer-events-none whitespace-pre-wrap break-all">
                    {targetText.split('').map((char, i) => {
                        let className = "opacity-50 text-gray-500";
                        if (i < cursor) {
                            className = char === typed[i] ? "text-white" : "text-red-500 bg-red-500/20";
                        }
                        if (i === cursor) className += " border-b-2 border-primary animate-pulse";
                        return <span key={i} className={className}>{char}</span>;
                    })}
                </div>
            </div>
            <p className="mt-4 text-center text-gray-500 text-sm">Typing starts automatically...</p>
        </div>
    );
}

export default function LessonPage({ params }: { params: Promise<{ slug: string }> }) {
    const [slug, setSlug] = useState<string>('');
    const [lesson, setLesson] = useState<Lesson | null>(null);
    const { token } = useAuth();
    const router = useRouter();

    useEffect(() => {
        params.then(p => setSlug(p.slug));
    }, [params]);

    useEffect(() => {
        if (!slug) return;
        fetch(`http://localhost:4000/lessons/${slug}`)
            .then(res => {
                if (!res.ok) throw new Error('Lesson not found');
                return res.json();
            })
            .then(data => setLesson(data))
            .catch(err => {
                console.error(err);
                router.push('/dashboard');
            });
    }, [slug, router]);

    if (!lesson) return <div className="min-h-screen bg-bgDark text-white flex items-center justify-center">Loading...</div>;

    return (
        <div className="min-h-screen bg-bgDark text-white flex flex-col items-center justify-center p-8">
            <TypingSession lesson={lesson} token={token} />
        </div>
    );
}
