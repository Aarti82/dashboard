# Next.js Admin Dashboard

A modern, responsive admin dashboard built with **Next.js 14**, **Material-UI (MUI)**, and **Zustand** for state management. This application demonstrates best practices for building a full-featured admin panel with authentication, data management, and performance optimizations.

![Next.js](https://img.shields.io/badge/Next.js-14-black)
![MUI](https://img.shields.io/badge/MUI-5.15-blue)
![Zustand](https://img.shields.io/badge/Zustand-4.5-orange)

## 🚀 Features

### Authentication
- Secure login with DummyJSON Auth API
- JWT token management with Zustand
- Protected routes with automatic redirects
- Session persistence via localStorage

### Users Management
- Paginated user list with responsive table/card views
- Real-time search functionality
- Detailed user profiles with comprehensive information
- Configurable items per page

### Products Catalog
- Grid layout with product cards
- Search and category filtering
- Pagination support
- Detailed product pages with:
  - Image gallery/carousel
  - Specifications
  - Reviews
  - Pricing with discounts

### UI/UX
- Fully responsive design (mobile-first)
- Material-UI components throughout
- Loading skeletons for better UX
- Error handling and user feedback
- Clean, modern aesthetic

### Performance Optimizations
- `React.memo` for component memoization
- `useCallback` and `useMemo` hooks
- Debounced search inputs
- API-side pagination
- Client-side caching with TTL

## 📁 Project Structure

```
src/
├── app/
│   ├── login/
│   │   └── page.jsx          # Login page
│   ├── dashboard/
│   │   └── page.jsx          # Dashboard with stats
│   ├── users/
│   │   ├── page.jsx          # Users list
│   │   └── [id]/page.jsx     # User detail
│   ├── products/
│   │   ├── page.jsx          # Products list
│   │   └── [id]/page.jsx     # Product detail
│   ├── layout.jsx            # Root layout with theme
│   └── page.jsx              # Root redirect
│
├── store/
│   ├── authStore.js          # Authentication state
│   ├── userStore.js          # Users data & caching
│   └── productStore.js       # Products data & caching
│
├── components/
│   ├── ProtectedRoute.jsx    # Auth guard component
│   ├── Navbar.jsx            # Navigation bar
│   ├── UserTable.jsx         # Users table/cards
│   └── ProductCard.jsx       # Product card
│
├── services/
│   └── api.js                # API service layer
│
└── hooks/
    └── useDebounce.js        # Debounce hook
```

## 🛠️ Installation

### Prerequisites
- Node.js 18.17 or later
- npm, yarn, or pnpm

### Setup

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/nextjs-admin-dashboard.git
cd nextjs-admin-dashboard
```

2. **Install dependencies**
```bash
npm install
# or
yarn install
# or
pnpm install
```

3. **Run the development server**
```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

4. **Open your browser**
Navigate to [http://localhost:3000](http://localhost:3000)

## 🔐 Demo Credentials

Use these credentials from DummyJSON to test the application:

| Username | Password |
|----------|----------|
| emilys   | emilyspass |

## 🏗️ State Management with Zustand

### Why Zustand?

Zustand was chosen over other state management solutions for several reasons:

1. **Simplicity**: Minimal boilerplate compared to Redux - no actions, reducers, providers, or middleware required.

2. **Small Bundle Size**: ~1KB vs Redux's ~7KB, making it ideal for performance-conscious applications.

3. **Built-in Async Support**: Async actions work out of the box without additional middleware like redux-thunk or redux-saga.

4. **TypeScript Friendly**: Excellent type inference with minimal configuration.

5. **Persistence Made Easy**: Simple localStorage integration with the persist middleware.

6. **Perfect for Small-Medium Apps**: Provides all necessary features without the complexity overhead of larger solutions.

### Store Architecture

```javascript
// Example: authStore.js
const useAuthStore = create(
  persist(
    (set, get) => ({
      // State
      user: null,
      token: null,
      isAuthenticated: false,
      
      // Actions
      login: async (username, password) => { /* ... */ },
      logout: () => { /* ... */ },
    }),
    { name: 'auth-storage' }
  )
);
```

## 💾 Caching Strategy

### Why Caching?

1. **Reduced API Calls**: Prevents redundant requests when navigating back to previously viewed pages.

2. **Improved Performance**: Instant data display from cache while fetching updates.

3. **Better UX**: Smoother navigation without loading spinners for cached data.

4. **Reduced Server Load**: Fewer requests means less strain on the API server.

### Implementation

- **List Cache**: Keyed by pagination and filter parameters (`page_limit_search_category`)
- **Detail Cache**: Keyed by entity ID
- **TTL (Time-To-Live)**: 5 minutes for lists, 10 minutes for details
- **Cache Invalidation**: Manual clear option and automatic expiry

```javascript
// Cache key generation
const cacheKey = `${page}_${limit}_${search}_${category}`;

// Cache validity check
const isCacheValid = (timestamp, ttl = 5 * 60 * 1000) => {
  return timestamp && (Date.now() - timestamp) < ttl;
};
```

## ⚡ Performance Optimizations

### React.memo
Components that receive stable props are wrapped with `React.memo` to prevent unnecessary re-renders:
- `UserTableRow`
- `ProductCard`
- `Navbar`
- `ImageGallery`

### useCallback & useMemo
- Event handlers are memoized with `useCallback`
- Computed values are cached with `useMemo`
- Prevents child component re-renders

### Debounced Search
Search inputs use debouncing (500ms delay) to:
- Reduce API calls during typing
- Improve performance
- Provide smoother UX

### API-Side Pagination
- Uses `limit` and `skip` parameters
- Never loads entire datasets
- Reduces initial load time
- Smaller response payloads

## 🌐 API Reference

This project uses [DummyJSON](https://dummyjson.com/) API:

| Endpoint | Description |
|----------|-------------|
| POST `/auth/login` | User authentication |
| GET `/users?limit=10&skip=0` | Paginated users |
| GET `/users/search?q=...` | Search users |
| GET `/users/{id}` | User details |
| GET `/products?limit=10&skip=0` | Paginated products |
| GET `/products/search?q=...` | Search products |
| GET `/products/category/{name}` | Products by category |
| GET `/products/{id}` | Product details |
| GET `/products/categories` | All categories |

## 📱 Responsive Design

The application is fully responsive with breakpoints:

| Breakpoint | Width | Layout Changes |
|------------|-------|----------------|
| xs | 0-599px | Single column, card views |
| sm | 600-899px | 2-column grids |
| md | 900-1199px | Desktop navigation, tables |
| lg | 1200px+ | Full desktop experience |

## 🧪 Running Tests

```bash
npm run test
# or
yarn test
```

## 📦 Build for Production

```bash
npm run build
npm start
# or
yarn build
yarn start
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- [DummyJSON](https://dummyjson.com/) for the free API
- [Material-UI](https://mui.com/) for the component library
- [Zustand](https://github.com/pmndrs/zustand) for state management
- [Next.js](https://nextjs.org/) for the framework
