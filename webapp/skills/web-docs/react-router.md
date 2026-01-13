# React Router v6

React Router is the standard routing library for React. This project uses v6 with the `BrowserRouter`.

## Basic Setup

Routes are defined in `src/App.tsx`:
```tsx
import { BrowserRouter, Routes, Route } from "react-router-dom"
import Index from "./pages/Index"
import About from "./pages/About"
import NotFound from "./pages/NotFound"

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Index />} />
        <Route path="/about" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  )
}
```

## Navigation

### Link Component
```tsx
import { Link } from "react-router-dom"

<Link to="/">Home</Link>
<Link to="/about">About</Link>
<Link to="/users/123">User Profile</Link>
```

### NavLink (with active styling)
```tsx
import { NavLink } from "react-router-dom"

<NavLink
  to="/about"
  className={({ isActive }) => isActive ? "text-blue-500 font-bold" : "text-gray-500"}
>
  About
</NavLink>
```

### Programmatic Navigation
```tsx
import { useNavigate } from "react-router-dom"

function MyComponent() {
  const navigate = useNavigate()

  const handleClick = () => {
    navigate("/dashboard")        // Go to path
    navigate(-1)                  // Go back
    navigate(1)                   // Go forward
    navigate("/login", { replace: true })  // Replace history
    navigate("/results", { state: { query: "search" } })  // Pass state
  }
}
```

## URL Parameters

### Dynamic Routes
```tsx
// In App.tsx
<Route path="/users/:userId" element={<UserProfile />} />
<Route path="/posts/:postId/comments/:commentId" element={<Comment />} />
```

### Reading Parameters
```tsx
import { useParams } from "react-router-dom"

function UserProfile() {
  const { userId } = useParams()
  return <div>User ID: {userId}</div>
}
```

## Query Strings

```tsx
import { useSearchParams } from "react-router-dom"

function SearchResults() {
  const [searchParams, setSearchParams] = useSearchParams()

  // Read query params: /search?q=hello&page=1
  const query = searchParams.get("q")      // "hello"
  const page = searchParams.get("page")    // "1"

  // Update query params
  const updateSearch = (newQuery: string) => {
    setSearchParams({ q: newQuery, page: "1" })
  }

  return <div>Searching for: {query}</div>
}
```

## Nested Routes & Layouts

### Layout with Outlet
```tsx
// src/layouts/DashboardLayout.tsx
import { Outlet, Link } from "react-router-dom"

function DashboardLayout() {
  return (
    <div className="flex">
      <nav className="w-64 bg-gray-100">
        <Link to="/dashboard">Overview</Link>
        <Link to="/dashboard/settings">Settings</Link>
      </nav>
      <main className="flex-1 p-6">
        <Outlet /> {/* Child routes render here */}
      </main>
    </div>
  )
}
```

### Nested Route Config
```tsx
// In App.tsx
<Route path="/dashboard" element={<DashboardLayout />}>
  <Route index element={<DashboardOverview />} />
  <Route path="settings" element={<DashboardSettings />} />
  <Route path="users/:id" element={<UserDetail />} />
</Route>
```

## Protected Routes

```tsx
import { Navigate, useLocation } from "react-router-dom"

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuth() // Your auth hook
  const location = useLocation()

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />
  }

  return <>{children}</>
}

// Usage in App.tsx
<Route
  path="/dashboard"
  element={
    <ProtectedRoute>
      <Dashboard />
    </ProtectedRoute>
  }
/>
```

## Location State

### Passing State
```tsx
import { Link, useNavigate } from "react-router-dom"

// Via Link
<Link to="/checkout" state={{ cartItems: items }}>
  Checkout
</Link>

// Via navigate
navigate("/checkout", { state: { cartItems: items } })
```

### Reading State
```tsx
import { useLocation } from "react-router-dom"

function Checkout() {
  const location = useLocation()
  const { cartItems } = location.state || {}

  return <div>Items: {cartItems?.length}</div>
}
```

## Lazy Loading (Code Splitting)

```tsx
import { lazy, Suspense } from "react"
import { Skeleton } from "@/components/ui/skeleton"

const Dashboard = lazy(() => import("./pages/Dashboard"))
const Settings = lazy(() => import("./pages/Settings"))

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<Skeleton className="h-screen w-full" />}>
        <Routes>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/settings" element={<Settings />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
```

## Common Patterns

### Redirect After Action
```tsx
function CreatePost() {
  const navigate = useNavigate()

  const handleSubmit = async (data: FormData) => {
    const post = await createPost(data)
    navigate(`/posts/${post.id}`)
  }
}
```

### 404 Handling
```tsx
// Always put catch-all route last
<Routes>
  <Route path="/" element={<Home />} />
  <Route path="/about" element={<About />} />
  <Route path="*" element={<NotFound />} />
</Routes>
```

### Reading Current Path
```tsx
import { useLocation } from "react-router-dom"

function Breadcrumbs() {
  const location = useLocation()
  const pathSegments = location.pathname.split("/").filter(Boolean)

  return (
    <nav>
      {pathSegments.map((segment, index) => (
        <span key={index}>/ {segment}</span>
      ))}
    </nav>
  )
}
```
