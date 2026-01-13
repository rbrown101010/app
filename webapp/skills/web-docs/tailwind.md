# Tailwind CSS

Tailwind is a utility-first CSS framework. All styling in this project uses Tailwind classes.

## Responsive Design

Breakpoints: `sm` (640px), `md` (768px), `lg` (1024px), `xl` (1280px), `2xl` (1536px)

```tsx
// Mobile-first approach
<div className="w-full md:w-1/2 lg:w-1/3">
  Responsive width
</div>

<div className="flex flex-col md:flex-row">
  Stack on mobile, row on desktop
</div>

<div className="text-sm md:text-base lg:text-lg">
  Responsive text
</div>

<div className="hidden md:block">
  Hidden on mobile
</div>

<div className="md:hidden">
  Visible only on mobile
</div>
```

## Layout

### Flexbox
```tsx
<div className="flex items-center justify-between">
  <span>Left</span>
  <span>Right</span>
</div>

<div className="flex flex-col gap-4">
  <div>Item 1</div>
  <div>Item 2</div>
</div>

// Common flex patterns
"flex items-center"           // Vertical center
"flex justify-center"         // Horizontal center
"flex items-center justify-center"  // Both centered
"flex-1"                      // Grow to fill
"flex-shrink-0"              // Don't shrink
```

### Grid
```tsx
<div className="grid grid-cols-3 gap-4">
  <div>1</div>
  <div>2</div>
  <div>3</div>
</div>

<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
  Responsive grid
</div>

// Span columns
<div className="col-span-2">Takes 2 columns</div>
<div className="col-span-full">Full width</div>
```

## Spacing

```tsx
// Padding
"p-4"      // All sides (1rem)
"px-4"     // Horizontal
"py-4"     // Vertical
"pt-4"     // Top only
"p-0"      // None

// Margin
"m-4"      // All sides
"mx-auto"  // Center horizontally
"mt-8"     // Top margin
"-mt-4"    // Negative margin

// Gap (for flex/grid)
"gap-4"    // All gaps
"gap-x-4"  // Horizontal gap
"gap-y-2"  // Vertical gap

// Space between children
"space-y-4"  // Vertical spacing
"space-x-2"  // Horizontal spacing
```

## Typography

```tsx
// Font size
"text-xs"    // 12px
"text-sm"    // 14px
"text-base"  // 16px
"text-lg"    // 18px
"text-xl"    // 20px
"text-2xl"   // 24px
"text-3xl"   // 30px

// Font weight
"font-normal"   // 400
"font-medium"   // 500
"font-semibold" // 600
"font-bold"     // 700

// Text alignment
"text-left"
"text-center"
"text-right"

// Line height
"leading-tight"   // 1.25
"leading-normal"  // 1.5
"leading-loose"   // 2

// Text color
"text-gray-500"
"text-blue-600"
"text-white"

// Truncate
"truncate"              // Single line ellipsis
"line-clamp-2"          // 2 line clamp
"whitespace-nowrap"     // No wrap
```

## Colors

```tsx
// Background
"bg-white"
"bg-gray-100"
"bg-blue-500"
"bg-transparent"
"bg-black/50"  // 50% opacity

// Text
"text-gray-900"
"text-blue-600"
"text-white"

// Border
"border-gray-200"
"border-blue-500"

// Dark mode
"bg-white dark:bg-gray-900"
"text-gray-900 dark:text-white"
```

## Borders & Shadows

```tsx
// Borders
"border"           // 1px all sides
"border-2"         // 2px all sides
"border-t"         // Top only
"border-none"      // Remove border
"rounded"          // Small radius
"rounded-md"       // Medium radius
"rounded-lg"       // Large radius
"rounded-full"     // Circular
"rounded-none"     // No radius

// Shadows
"shadow-sm"
"shadow"
"shadow-md"
"shadow-lg"
"shadow-xl"
"shadow-2xl"
"shadow-none"
```

## Sizing

```tsx
// Width
"w-full"       // 100%
"w-1/2"        // 50%
"w-64"         // 16rem
"w-screen"     // 100vw
"w-fit"        // fit-content
"max-w-md"     // max-width constraint
"min-w-0"      // min-width

// Height
"h-full"       // 100%
"h-screen"     // 100vh
"h-64"         // 16rem
"min-h-screen" // min 100vh
```

## States

```tsx
// Hover
"hover:bg-blue-600"
"hover:scale-105"
"hover:shadow-lg"

// Focus
"focus:outline-none"
"focus:ring-2"
"focus:ring-blue-500"

// Active
"active:scale-95"

// Disabled
"disabled:opacity-50"
"disabled:cursor-not-allowed"

// Group hover
<div className="group">
  <span className="group-hover:text-blue-500">Changes on parent hover</span>
</div>
```

## Transitions & Animation

```tsx
// Transitions
"transition"           // Default transition
"transition-all"       // All properties
"transition-colors"    // Color only
"transition-transform" // Transform only
"duration-200"         // 200ms
"duration-300"         // 300ms
"ease-in-out"          // Easing

// Common pattern
"transition-all duration-200 hover:scale-105"

// Built-in animations
"animate-spin"
"animate-ping"
"animate-pulse"
"animate-bounce"
```

## Positioning

```tsx
// Position
"relative"
"absolute"
"fixed"
"sticky"

// Placement
"inset-0"      // top/right/bottom/left: 0
"top-0"
"right-0"
"bottom-0"
"left-0"

// Z-index
"z-10"
"z-50"
"z-auto"

// Common overlay pattern
<div className="fixed inset-0 bg-black/50 z-50">
  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
    Centered modal
  </div>
</div>
```

## Glass / Blur Effects

```tsx
// Backdrop blur
"backdrop-blur-sm"
"backdrop-blur"
"backdrop-blur-lg"

// Glass card pattern
<div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-xl">
  Frosted glass
</div>
```

## Gradient

```tsx
// Background gradient
"bg-gradient-to-r from-blue-500 to-purple-500"
"bg-gradient-to-br from-pink-500 via-red-500 to-yellow-500"

// Text gradient
<span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
  Gradient text
</span>
```

## Overflow

```tsx
"overflow-hidden"
"overflow-auto"
"overflow-scroll"
"overflow-x-auto"    // Horizontal scroll
"overflow-y-hidden"  // Hide vertical overflow
```

## Using cn() Helper

```tsx
import { cn } from "@/lib/utils"

// Conditional classes
<button className={cn(
  "px-4 py-2 rounded",
  isActive && "bg-blue-500 text-white",
  isDisabled && "opacity-50 cursor-not-allowed"
)}>
  Button
</button>

// Merging with props
function Card({ className, ...props }) {
  return (
    <div className={cn("rounded-lg border p-4", className)} {...props} />
  )
}
```
