import React from 'react';
import { Pip, PipMood } from './Pip';

interface OwlyMascotProps {
  message?: string;
  size?: 'sm' | 'md' | 'lg' | 'hero';
  mood?: 'happy' | 'thinking' | 'celebrate' | 'speaking' | 'oops' | 'diving' | 'cheering';
  className?: string;
}

// Redirects legacy Owly references directly to Pip the Penguin Explorer
export const OwlyMascot: React.FC<OwlyMascotProps> = ({
  message,
  size = 'md',
  mood = 'happy',
  className = '',
}) => {
  let mappedMood: PipMood = 'happy';
  if (mood === 'celebrate' || mood === 'cheering') mappedMood = 'cheering';
  else if (mood === 'thinking') mappedMood = 'thinking';
  else if (mood === 'oops') mappedMood = 'oops';
  else if (mood === 'diving') mappedMood = 'diving';
  else if (mood === 'speaking') mappedMood = 'happy';

  return (
    <Pip
      message={message}
      size={size}
      mood={mappedMood}
      className={className}
    />
  );
};
