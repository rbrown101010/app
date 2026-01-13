# Recharts

Recharts is a charting library built on D3. Use it for data visualization.

## Line Chart

```tsx
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"

const data = [
  { name: "Jan", sales: 4000, revenue: 2400 },
  { name: "Feb", sales: 3000, revenue: 1398 },
  { name: "Mar", sales: 2000, revenue: 9800 },
  { name: "Apr", sales: 2780, revenue: 3908 },
  { name: "May", sales: 1890, revenue: 4800 },
]

function SalesChart() {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Line type="monotone" dataKey="sales" stroke="#8884d8" />
        <Line type="monotone" dataKey="revenue" stroke="#82ca9d" />
      </LineChart>
    </ResponsiveContainer>
  )
}
```

## Bar Chart

```tsx
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts"

const data = [
  { name: "Mon", visits: 4000 },
  { name: "Tue", visits: 3000 },
  { name: "Wed", visits: 2000 },
  { name: "Thu", visits: 2780 },
  { name: "Fri", visits: 1890 },
]

function VisitsChart() {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Bar dataKey="visits" fill="#8884d8" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
```

## Area Chart

```tsx
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts"

function GradientAreaChart() {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={data}>
        <defs>
          <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8} />
            <stop offset="95%" stopColor="#8884d8" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Area
          type="monotone"
          dataKey="value"
          stroke="#8884d8"
          fillOpacity={1}
          fill="url(#colorValue)"
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
```

## Pie Chart

```tsx
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts"

const data = [
  { name: "Desktop", value: 400 },
  { name: "Mobile", value: 300 },
  { name: "Tablet", value: 200 },
]

const COLORS = ["#0088FE", "#00C49F", "#FFBB28"]

function DeviceChart() {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={100}
          dataKey="value"
          label
        >
          {data.map((entry, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  )
}
```

## Donut Chart

```tsx
<Pie
  data={data}
  cx="50%"
  cy="50%"
  innerRadius={60}  // Add inner radius for donut
  outerRadius={100}
  dataKey="value"
/>
```

## Stacked Bar Chart

```tsx
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"

const data = [
  { name: "Q1", product: 4000, service: 2400 },
  { name: "Q2", product: 3000, service: 1398 },
  { name: "Q3", product: 2000, service: 9800 },
  { name: "Q4", product: 2780, service: 3908 },
]

function StackedBarChart() {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Bar dataKey="product" stackId="a" fill="#8884d8" />
        <Bar dataKey="service" stackId="a" fill="#82ca9d" />
      </BarChart>
    </ResponsiveContainer>
  )
}
```

## Custom Tooltip

```tsx
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white p-3 border rounded-lg shadow-lg">
        <p className="font-semibold">{label}</p>
        {payload.map((item: any, index: number) => (
          <p key={index} style={{ color: item.color }}>
            {item.name}: {item.value}
          </p>
        ))}
      </div>
    )
  }
  return null
}

<Tooltip content={<CustomTooltip />} />
```

## Responsive Container

Always wrap charts in ResponsiveContainer for responsive sizing:

```tsx
<ResponsiveContainer width="100%" height={300}>
  {/* Chart goes here */}
</ResponsiveContainer>

// Or with aspect ratio
<ResponsiveContainer width="100%" aspect={16 / 9}>
  {/* Chart goes here */}
</ResponsiveContainer>
```

## Styling Tips

```tsx
// Remove axis lines
<XAxis axisLine={false} tickLine={false} />
<YAxis axisLine={false} tickLine={false} />

// Custom tick formatting
<YAxis tickFormatter={(value) => `$${value}`} />
<XAxis tickFormatter={(value) => value.slice(0, 3)} />

// Hide grid
<CartesianGrid stroke="transparent" />

// Dashed grid
<CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />

// Rounded bar corners
<Bar radius={[8, 8, 0, 0]} />

// Smooth line
<Line type="monotone" />

// Straight line
<Line type="linear" />

// Step line
<Line type="step" />
```

## Animated Charts

Charts animate by default. To customize:

```tsx
<Line
  isAnimationActive={true}
  animationDuration={1000}
  animationEasing="ease-in-out"
/>

<Bar
  animationBegin={0}
  animationDuration={1500}
/>
```

## Integration with shadcn/ui Card

```tsx
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"

function ChartCard() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Sales Overview</CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data}>
            {/* Chart content */}
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}
```
