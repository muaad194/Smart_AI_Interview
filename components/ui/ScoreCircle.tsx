import React from 'react';
import { cn } from '@/lib/utils';

interface ScoreCircleProps {
  score: number;
  maxScore?: number;
  className?: string;
}

export default function ScoreCircle({ score, maxScore = 100, className }: ScoreCircleProps) {
  const percentage = (score / maxScore) * 100;

  let colorClass = "text-red-600";
  if (percentage >= 80) {
    colorClass = "text-green-500";
  } else if (percentage >= 60) {
    colorClass = "text-lime-500";
  } else if (percentage >= 40) {
    colorClass = "text-yellow-500";
  } else if (percentage >= 20) {
    colorClass = "text-orange-500";
  }

  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  // Calculate the stroke dash offset based on the score percentage
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className={cn("relative flex items-center justify-center w-16 h-16 min-w-16", className)}>
      <svg className="absolute w-full h-full transform -rotate-90">
        <circle
          cx="32"
          cy="32"
          r={radius}
          className="text-dark-300"
          strokeWidth="6"
          stroke="currentColor"
          fill="transparent"
        />
        <circle
          cx="32"
          cy="32"
          r={radius}
          className={colorClass}
          strokeWidth="6"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          stroke="currentColor"
          fill="transparent"
          style={{ transition: "stroke-dashoffset 0.5s ease-in-out" }}
        />
      </svg>
      <span className="text-sm font-bold absolute">{score}</span>
    </div>
  );
}
