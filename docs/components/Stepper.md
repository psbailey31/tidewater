# Stepper

Progress through a multi-step flow, like a setup wizard.

## Example

```tsx
import { useState } from "react";
import { Stepper } from "@psbailey/tidewater";

export function StepperExample() {
  const [step, setStep] = useState(1);
  return <Stepper steps={["Trigger", "Steps", "Review"]} current={step} onGo={setStep} />;
}
```

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `current` (required) | `number` | – | Index of the current step. |
| `steps` (required) | `string[]` | – | Step names in order. |
| `onGo` | `((i: number) => void)` | – | Called with a step index when a step is clicked. Omit to make it display only. |
