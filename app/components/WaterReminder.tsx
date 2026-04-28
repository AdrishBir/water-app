"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import WaterBottle from "./WaterBottle";

const TOTAL_SECONDS = 40 * 60; // 40 minutes

function getTodayKey() {
  return new Date().toISOString().slice(0, 10); // "YYYY-MM-DD"
}

function formatTimeLeft(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function WaterReminder() {
  const [secondsLeft, setSecondsLeft] = useState(TOTAL_SECONDS);
  const [drinkCount, setDrinkCount] = useState(0);
  const [showMessage, setShowMessage] = useState(false);
  const [isFlashing, setIsFlashing] = useState(false);
  const [isFull, setIsFull] = useState(false);
  const messageTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hasNotifiedRef = useRef(false);

  // Restore drink count from localStorage on mount
  useEffect(() => {
    const key = getTodayKey();
    const stored = localStorage.getItem(`waterCount_${key}`);
    if (stored) setDrinkCount(parseInt(stored, 10));
  }, []);

  // Persist drink count to localStorage
  useEffect(() => {
    const key = getTodayKey();
    localStorage.setItem(`waterCount_${key}`, String(drinkCount));
  }, [drinkCount]);

  // Countdown timer
  useEffect(() => {
    if (isFull) return;

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isFull]);

  // Detect when timer hits zero
  useEffect(() => {
    if (secondsLeft === 0 && !hasNotifiedRef.current) {
      hasNotifiedRef.current = true;
      setIsFull(true);
      setIsFlashing(true);

      // Stop flashing after 8 seconds (gentle pulses)
      setTimeout(() => setIsFlashing(false), 8000);

      // Browser notification (if permission granted)
      if (typeof window !== "undefined" && "Notification" in window) {
        if (Notification.permission === "granted") {
          new Notification("Time to drink water!", {
            body: "Your 40 minutes are up. Stay hydrated!",
            icon: "/favicon.ico",
          });
        }
      }
    }
  }, [secondsLeft]);

  const handleDrank = useCallback(() => {
    // Reset timer
    setSecondsLeft(TOTAL_SECONDS);
    setIsFull(false);
    setIsFlashing(false);
    hasNotifiedRef.current = false;

    // Increment counter
    setDrinkCount((c) => c + 1);

    // Show motivational message
    setShowMessage(true);
    if (messageTimerRef.current) clearTimeout(messageTimerRef.current);
    messageTimerRef.current = setTimeout(() => setShowMessage(false), 4000);
  }, []);

  // Request notification permission on first interaction
  const requestNotification = useCallback(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      if (Notification.permission === "default") {
        Notification.requestPermission();
      }
    }
  }, []);

  const fillPercent = ((TOTAL_SECONDS - secondsLeft) / TOTAL_SECONDS) * 100;

  return (
    <div
      className={`
        min-h-screen flex flex-col items-center justify-start
        bg-gradient-to-b from-sky-50 to-white
        transition-all duration-300
        ${isFlashing ? "animate-flash" : ""}
      `}
      onClick={requestNotification}
    >
      {/* Flash overlay */}
      {isFlashing && (
        <div
          className="pointer-events-none fixed inset-0 z-10 animate-flash-overlay"
          aria-hidden="true"
        />
      )}

      {/* Header */}
      <header className="w-full max-w-md px-6 pt-10 pb-4 flex flex-col items-center gap-1">
        <h1 className="text-2xl font-semibold text-sky-700 tracking-tight">
          Hydration Reminder
        </h1>
        <p className="text-sm text-sky-400">Stay healthy, drink water regularly</p>
      </header>

      {/* Drink counter */}
      <div className="flex items-center gap-2 bg-white border border-sky-100 shadow-sm rounded-2xl px-6 py-3 mb-6">
        <span className="text-sky-400 text-xl select-none">💧</span>
        <span className="text-sky-700 font-medium text-base">
          Today:{" "}
          <span className="font-bold text-sky-600 text-lg">{drinkCount}</span>
          <span className="text-sky-400 font-normal text-sm ml-1">
            {drinkCount === 1 ? "glass" : "glasses"}
          </span>
        </span>
      </div>

      {/* Bottle */}
      <div className="relative flex flex-col items-center">
        <WaterBottle fillPercent={fillPercent} isFull={isFull} />

        {/* Status label below the bottle */}
        <div className="mt-3 text-center">
          {isFull ? (
            <p className="text-sky-600 font-semibold text-base animate-pulse">
              Time to drink water!
            </p>
          ) : (
            <p className="text-sky-400 text-sm tabular-nums">
              Next reminder in{" "}
              <span className="font-semibold text-sky-600">
                {formatTimeLeft(secondsLeft)}
              </span>
            </p>
          )}
        </div>
      </div>

      {/* Motivational message */}
      <div
        className={`
          mt-5 px-6 py-3 rounded-2xl bg-sky-100 text-sky-700 font-medium text-sm text-center
          transition-all duration-500 shadow-sm
          ${showMessage ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2 pointer-events-none"}
        `}
        aria-live="polite"
      >
        Great job! Next reminder in 40 min.
        <br />
        <span className="text-sky-400 font-normal text-xs">Keep it up — your body thanks you!</span>
      </div>

      {/* Drink button */}
      <button
        onClick={handleDrank}
        className={`
          mt-8 px-8 py-4 rounded-2xl font-semibold text-white text-base
          shadow-md transition-all duration-200 active:scale-95 select-none
          ${isFull
            ? "bg-sky-500 hover:bg-sky-600 shadow-sky-200 scale-105 animate-bounce-subtle"
            : "bg-sky-400 hover:bg-sky-500 shadow-sky-100"
          }
          focus:outline-none focus:ring-2 focus:ring-sky-300 focus:ring-offset-2
        `}
      >
        I drank water!
      </button>

      {/* Progress bar (subtle, below button) */}
      <div className="mt-8 w-full max-w-xs px-4">
        <div className="flex justify-between text-xs text-sky-300 mb-1">
          <span>Progress</span>
          <span>{Math.round(fillPercent)}%</span>
        </div>
        <div className="h-2 rounded-full bg-sky-100 overflow-hidden">
          <div
            className="h-full rounded-full bg-sky-400 transition-all duration-1000"
            style={{ width: `${fillPercent}%` }}
          />
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-auto pt-12 pb-6 text-xs text-sky-200 text-center">
        Reminders every 40 minutes
      </footer>
    </div>
  );
}
