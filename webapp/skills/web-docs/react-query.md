# React Query (TanStack Query)

React Query is a powerful data fetching and caching library. Use it for all server state management.

## Basic Query

```tsx
import { useQuery } from "@tanstack/react-query"

function UserProfile({ userId }: { userId: string }) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["user", userId],
    queryFn: () => fetch(`/api/users/${userId}`).then(res => res.json()),
  })

  if (isLoading) return <div>Loading...</div>
  if (error) return <div>Error: {error.message}</div>

  return <div>Hello, {data.name}</div>
}
```

## Query with Options

```tsx
const { data, isLoading, error, refetch } = useQuery({
  queryKey: ["posts"],
  queryFn: fetchPosts,
  staleTime: 5 * 60 * 1000,     // Data is fresh for 5 minutes
  gcTime: 30 * 60 * 1000,       // Cache for 30 minutes (formerly cacheTime)
  refetchOnWindowFocus: false,   // Don't refetch on tab focus
  enabled: !!userId,             // Only run if userId exists
  retry: 3,                      // Retry failed requests 3 times
  refetchInterval: 10000,        // Poll every 10 seconds
})
```

## Mutations

```tsx
import { useMutation, useQueryClient } from "@tanstack/react-query"

function CreatePost() {
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: (newPost: { title: string; body: string }) =>
      fetch("/api/posts", {
        method: "POST",
        body: JSON.stringify(newPost),
      }).then(res => res.json()),
    onSuccess: () => {
      // Invalidate and refetch posts list
      queryClient.invalidateQueries({ queryKey: ["posts"] })
    },
    onError: (error) => {
      console.error("Failed to create post:", error)
    },
  })

  const handleSubmit = (data: { title: string; body: string }) => {
    mutation.mutate(data)
  }

  return (
    <form onSubmit={handleSubmit}>
      {mutation.isPending && <span>Saving...</span>}
      {mutation.isError && <span>Error: {mutation.error.message}</span>}
      {mutation.isSuccess && <span>Post created!</span>}
    </form>
  )
}
```

## Dependent Queries

```tsx
// Query that depends on another query's result
function UserPosts({ userId }: { userId: string }) {
  const userQuery = useQuery({
    queryKey: ["user", userId],
    queryFn: () => fetchUser(userId),
  })

  const postsQuery = useQuery({
    queryKey: ["posts", userId],
    queryFn: () => fetchPostsByUser(userId),
    enabled: !!userQuery.data, // Only fetch when user data exists
  })
}
```

## Parallel Queries

```tsx
import { useQueries } from "@tanstack/react-query"

function Dashboard() {
  const results = useQueries({
    queries: [
      { queryKey: ["users"], queryFn: fetchUsers },
      { queryKey: ["posts"], queryFn: fetchPosts },
      { queryKey: ["comments"], queryFn: fetchComments },
    ],
  })

  const isLoading = results.some(r => r.isLoading)
  const [users, posts, comments] = results.map(r => r.data)
}
```

## Optimistic Updates

```tsx
const mutation = useMutation({
  mutationFn: updateTodo,
  onMutate: async (newTodo) => {
    // Cancel outgoing refetches
    await queryClient.cancelQueries({ queryKey: ["todos"] })

    // Snapshot previous value
    const previousTodos = queryClient.getQueryData(["todos"])

    // Optimistically update
    queryClient.setQueryData(["todos"], (old: Todo[]) =>
      old.map(todo => todo.id === newTodo.id ? newTodo : todo)
    )

    // Return context for rollback
    return { previousTodos }
  },
  onError: (err, newTodo, context) => {
    // Rollback on error
    queryClient.setQueryData(["todos"], context?.previousTodos)
  },
  onSettled: () => {
    // Refetch after error or success
    queryClient.invalidateQueries({ queryKey: ["todos"] })
  },
})
```

## Infinite Queries (Pagination)

```tsx
import { useInfiniteQuery } from "@tanstack/react-query"

function InfinitePosts() {
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ["posts"],
    queryFn: ({ pageParam = 1 }) =>
      fetch(`/api/posts?page=${pageParam}`).then(res => res.json()),
    getNextPageParam: (lastPage, pages) => lastPage.nextPage ?? undefined,
    initialPageParam: 1,
  })

  return (
    <div>
      {data?.pages.map((page, i) => (
        <div key={i}>
          {page.posts.map(post => <PostCard key={post.id} post={post} />)}
        </div>
      ))}
      <button
        onClick={() => fetchNextPage()}
        disabled={!hasNextPage || isFetchingNextPage}
      >
        {isFetchingNextPage ? "Loading..." : hasNextPage ? "Load More" : "No more posts"}
      </button>
    </div>
  )
}
```

## Prefetching

```tsx
const queryClient = useQueryClient()

// Prefetch on hover
<Link
  to={`/users/${userId}`}
  onMouseEnter={() => {
    queryClient.prefetchQuery({
      queryKey: ["user", userId],
      queryFn: () => fetchUser(userId),
    })
  }}
>
  View User
</Link>
```

## Query Keys Best Practices

```tsx
// Use arrays for hierarchical keys
["todos"]                    // All todos
["todos", "list"]            // Todo list
["todos", "detail", todoId]  // Specific todo
["todos", { status: "done" }] // Filtered todos

// Invalidate related queries
queryClient.invalidateQueries({ queryKey: ["todos"] }) // Invalidates all todo queries
```

## Loading & Error States with Skeleton

```tsx
import { Skeleton } from "@/components/ui/skeleton"

function PostList() {
  const { data, isLoading, error } = useQuery({
    queryKey: ["posts"],
    queryFn: fetchPosts,
  })

  if (isLoading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>{error.message}</AlertDescription>
      </Alert>
    )
  }

  return data.map(post => <PostCard key={post.id} post={post} />)
}
```
