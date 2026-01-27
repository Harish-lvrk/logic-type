"use client";

import { useState, useEffect, useCallback, useRef } from 'react';

export interface TypingMetrics {
    wpm: number;
    netWpm: number;
    accuracy: number;
    errors: number;
    typed: number;
    duration: number; // seconds
}

export function useTypingEngine(targetText: string) {
    const [typed, setTyped] = useState("");
    const [startTime, setStartTime] = useState<number | null>(null);
    const [endTime, setEndTime] = useState<number | null>(null);
    const [errors, setErrors] = useState(0);
    const [cursor, setCursor] = useState(0);
    const [metrics, setMetrics] = useState<TypingMetrics>({
        wpm: 0, netWpm: 0, accuracy: 100, errors: 0, typed: 0, duration: 0
    });

    const timerRef = useRef<NodeJS.Timeout | null>(null);

    const calculateMetrics = useCallback(() => {
        if (!startTime) return;
        const now = endTime || Date.now();
        const durationMin = (now - startTime) / 60000;

        // Standard WPM: usually (chars / 5) / minutes
        const grossWpm = durationMin > 0 ? (typed.length / 5) / durationMin : 0;
        const netWpm = Math.max(0, grossWpm - (errors / durationMin));
        const accuracy = typed.length > 0
            ? Math.max(0, ((typed.length - errors) / typed.length) * 100)
            : 100;

        setMetrics({
            wpm: Math.round(grossWpm),
            netWpm: Math.round(netWpm),
            accuracy: Math.round(accuracy),
            errors,
            typed: typed.length,
            duration: Math.round((now - startTime) / 1000)
        });
    }, [startTime, endTime, typed.length, errors]);

    // Timer loop
    useEffect(() => {
        if (startTime && !endTime) {
            timerRef.current = setInterval(calculateMetrics, 1000);
        }
        return () => clearInterval(timerRef.current!);
    }, [startTime, endTime, calculateMetrics]);

    const handleKeyDown = useCallback((e: KeyboardEvent) => {
        if (endTime) return; // Finished

        // Ignore modifiers
        if (e.key === 'Shift' || e.key === 'Control' || e.key === 'Alt' || e.metaKey) return;

        if (!startTime) setStartTime(Date.now());

        if (e.key === 'Backspace') {
            if (cursor > 0) {
                setTyped(prev => prev.slice(0, -1));
                setCursor(prev => prev - 1);
            }
            return;
        }

        if (e.key.length === 1) {
            // Logic: Only accept input if we aren't past the end?
            // Or allow overtyping? Typing.com usually stops at end.
            if (cursor >= targetText.length) {
                // Finished?
                if (!endTime) setEndTime(Date.now());
                return;
            }

            const expected = targetText[cursor];
            if (e.key !== expected) {
                setErrors(prev => prev + 1);
            }

            setTyped(prev => prev + e.key);
            setCursor(prev => prev + 1);

            if (cursor + 1 === targetText.length) {
                setEndTime(Date.now());
            }
        }
    }, [cursor, endTime, startTime, targetText]);

    // Bind listener
    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handleKeyDown]);

    return { typed, cursor, metrics, targetText, isFinished: !!endTime };
}
