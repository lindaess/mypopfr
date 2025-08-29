/**
 * Visual progress indicator component for multi-step processes.
 * 
 * This component displays a horizontal progress bar that visually represents
 * the current step in a multi-step workflow. It renders a series of connected
 * progress segments where completed steps are highlighted with the primary color
 * and remaining steps are shown in a neutral gray color.
 * 
 * The component is designed to provide users with clear visual feedback about
 * their progress through multi-step forms, wizards, or any sequential process.
 * It automatically calculates segment widths based on the total number of steps
 * and highlights the appropriate number of segments based on the current step.
 * 
 * @component
 * @param {Object} props - Component props
 * @param {number} props.stepNumber - Current step number (1-based indexing)
 * @param {Array} props.steps - Array of step identifiers or labels
 * @example
 * <StepProgress stepNumber={2} steps={['Setup', 'Configuration', 'Review', 'Complete']} />
 */
import React from 'react'
import Colors from './Colors'

const StepProgress = (props) => {
  const { stepNumber, steps } = props
  return (
    <div style={{ display: 'flex', width: '80%', justifyContent: 'center' }}>
      {
        steps.map((step, index) => {
          return (
            <div
              key={index}
              style={{
                width: `${100/steps.length}%`,
                height: '5px',
                padding: '0 0.2rem'
              }}
            >
              <div
                style={{
                  width: '100%',
                  height: '100%',
                  borderRadius: '8px',
                  backgroundColor: index > stepNumber-1 ? '#F3F3F3' : Colors.primary,
                }}
              />
            </div>
          )
        })
      }
    </div>
  )
}

export default StepProgress