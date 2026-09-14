'use client';

import { Check } from 'lucide-react';
import {
  Stepper,
  StepperIndicator,
  StepperItem,
  StepperNav,
  StepperSeparator,
} from '@/src/shared/components/ui/stepper';
import { cn } from '@/src/shared/lib/utils';

const TOTAL_STEPS = 4;

interface RegisterStepperProps {
  currentStep: number;
}

export default function RegisterStepper({ currentStep }: RegisterStepperProps) {
  return (
    <Stepper value={currentStep} className="my-6">
      <StepperNav>
        {Array.from({ length: TOTAL_STEPS }, (_, index) => {
          const step = index + 1;
          const isCompleted = step < currentStep;
          const isActive = step === currentStep;

          return (
            <StepperItem key={step} step={step} completed={isCompleted}>
              {step !== 1 && (
                <StepperSeparator
                  position="prev"
                  className={step <= currentStep ? 'bg-ds-primary' : 'bg-ds-border-soft'}
                />
              )}

              <StepperIndicator
                className={cn(
                  'size-10 text-base font-semibold transition-colors',
                  isActive && 'bg-ds-primary text-ds-text-inverse ring-4 ring-ds-primary-faint',
                  isCompleted && 'bg-ds-primary text-ds-text-inverse',
                  !isActive && !isCompleted && 'bg-ds-muted text-ds-text-muted'
                )}
              >
                {isCompleted ? <Check className="size-5" /> : step}
              </StepperIndicator>

              {step !== TOTAL_STEPS && (
                <StepperSeparator
                  position="next"
                  className={step < currentStep ? 'bg-ds-primary' : 'bg-ds-border-soft'}
                />
              )}
            </StepperItem>
          );
        })}
      </StepperNav>
    </Stepper>
  );
}